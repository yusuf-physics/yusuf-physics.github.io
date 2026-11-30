"""
Fizik modelleri — sanal cihazların ürettiği verinin kaynağı.

Buradaki her fonksiyon, gerçek cihazın ölçtüğü büyüklüğü fiziksel bir modelden
hesaplar. Böylece arayüzde gördüğünüz veriler "rastgele eğri" değil; parametreleri
değiştirdiğinizde gerçek deneydeki gibi davranır (koersivite, eşik akımı, Kiessig
saçakları, Kittel bağıntısı, Lifshitz–Kosevich, RSJ, Parratt...).

Birimler: aksi belirtilmedikçe SI veya laboratuvar birimleri (Oe, K, nm, GHz).
"""
from __future__ import annotations

from functools import lru_cache
import math

import numpy as np
from scipy import integrate, special

# ---- Sabitler --------------------------------------------------------------
kB = 1.380649e-23        # J/K
e = 1.602176634e-19      # C
h = 6.62607015e-34       # J s
hbar = h / (2 * math.pi)
me = 9.1093837e-31       # kg
muB = 9.2740100783e-24   # J/T
NA = 6.02214076e23
r_e = 2.8179403262e-15   # klasik elektron yarıçapı (m)
c_light = 299792458.0
GAMMA_GHZ_PER_KOE = 2.8  # serbest elektron gyromanyetik oranı γ/2π ≈ 2.8 GHz/kOe
RK = h / e**2            # von Klitzing sabiti 25812.807 Ω
KJ = 2 * e / h           # Josephson sabiti 483597.8 GHz/V


def noise(ctx, sigma):
    """Gauss gürültüsü (ctx içindeki RNG ile tekrarlanabilir)."""
    return float(ctx["rng"].normal(0.0, sigma)) if sigma > 0 else 0.0


# ---- Hat şekilleri ---------------------------------------------------------
def lorentz(x, x0, hwhm):
    return hwhm**2 / ((x - x0) ** 2 + hwhm**2)


def dlorentz(x, x0, hwhm):
    """Lorentz türevi (ESR / alan-modülasyonlu FMR sinyali), tepe değeri ±1'e normalize."""
    u = (x - x0) / hwhm
    return -u / (1 + u**2) ** 2 * (16 / (3 * math.sqrt(3)))


def gauss(x, x0, sigma):
    return np.exp(-0.5 * ((x - x0) / sigma) ** 2)


def pvoigt(x, x0, fwhm, eta=0.3):
    """Pseudo-Voigt: η·Lorentz + (1-η)·Gauss (XPS, XRD, Raman tepe şekli)."""
    return eta * lorentz(x, x0, fwhm / 2) + (1 - eta) * gauss(x, x0, fwhm / 2.3548)


def sweep_loop(maximum, n, start_negative=False):
    """+Hmax → -Hmax → +Hmax histerezis taraması."""
    a = np.linspace(maximum, -maximum, n)
    b = np.linspace(-maximum, maximum, n)[1:]
    s = np.concatenate([a, b])
    return -s if start_negative else s


# ---- Histerezis: Preisach modeli ------------------------------------------
class Preisach:
    """Klasik Preisach modeli.

    Malzeme, her biri iki durumlu (±1) çok sayıda 'histeron'dan oluşur. Her
    histeronun yukarı (α) ve aşağı (β) anahtarlama alanı vardır:
        α = Hu + Hc ,  β = Hu − Hc
    Hc (anahtarlama alanı) log-normal, Hu (etkileşim alanı) Gauss dağılımlıdır.
    Bu model, büyük döngüleri, minör döngüleri ve FORC eğrilerini doğal olarak
    üretir — çünkü sistem geçmişini (hafızasını) taşır.
    """

    def __init__(self, Hc=50.0, spread=0.25, interaction=10.0, n=3000, rng=None,
                 squareness=1.0, chi_rev=0.0, Hk=None):
        rng = rng or np.random.default_rng(0)
        hc = Hc * np.exp(rng.normal(0, spread, n))
        hu = rng.normal(0, interaction, n)
        self.alpha = hu + hc
        self.beta = hu - hc
        self.state = -np.ones(n)
        self.sq = squareness
        self.chi = chi_rev
        self.Hk = Hk or max(Hc * 5, 1.0)

    def saturate(self, sign=1):
        self.state[:] = sign

    def demagnetize(self, rng):
        self.state = rng.choice([-1.0, 1.0], self.state.size)

    def __call__(self, H):
        self.state[H >= self.alpha] = 1.0
        self.state[H <= self.beta] = -1.0
        irr = self.state.mean()
        rev = math.tanh(H / self.Hk)
        return self.sq * irr + (1 - self.sq) * rev + self.chi * H


# ---- Stoner–Wohlfarth (tek domen, eksenel anizotropi) ---------------------
class StonerWohlfarth:
    """Tek domenli parçacık: E/(K V) = sin²(θ−θe) − 2 h cos(θ−φH),  h = H/H_K.

    Mıknatıslanma yönü θ, önceki θ'dan başlayarak enerjinin yerel minimumuna
    'yokuş aşağı' takip edilir; bu, metastabil durumları ve dolayısıyla
    histerezisi fiziksel olarak doğru verir. AMR/PHE/AHE/MOKE açısal ölçümler
    bu θ'yı kullanır.
    """

    def __init__(self, HK, easy_deg=0.0, theta0_deg=0.0):
        self.HK = HK
        self.e = math.radians(easy_deg)
        self.grid = np.linspace(-math.pi, math.pi, 1441)[:-1]
        self.idx = int(np.argmin(np.abs(self.grid - math.radians(theta0_deg))))

    def theta(self, H, phiH_deg):
        h_ = H / self.HK if self.HK else 1e9
        phi = math.radians(phiH_deg)
        E = np.sin(self.grid - self.e) ** 2 - 2 * h_ * np.cos(self.grid - phi)
        n = E.size
        i = self.idx
        for _ in range(n):
            l, r = (i - 1) % n, (i + 1) % n
            if E[l] < E[i] and E[l] <= E[r]:
                i = l
            elif E[r] < E[i]:
                i = r
            else:
                break
        self.idx = i
        return float(self.grid[i])


# ---- Paramanyetizma --------------------------------------------------------
def brillouin(J, x):
    if abs(x) < 1e-6:
        return (J + 1) / (3 * J) * x
    a = (2 * J + 1) / (2 * J)
    b = 1 / (2 * J)
    return a / math.tanh(a * x) - b / math.tanh(b * x)


def langevin(x):
    return 1 / math.tanh(x) - 1 / x if abs(x) > 1e-6 else x / 3


# ---- Elektriksel direnç ----------------------------------------------------
@lru_cache(maxsize=20000)
def _bg_int(u):
    return integrate.quad(lambda x: x**5 / ((math.exp(x) - 1) * (1 - math.exp(-x))), 0, u, limit=100)[0]


def bloch_gruneisen(T, rho0, A, theta_D):
    """ρ(T) = ρ0 + A (T/Θ)^5 ∫0^{Θ/T} x^5 / [(e^x−1)(1−e^−x)] dx   (elektron-fonon saçılması)."""
    T = max(T, 1e-3)
    u = round(min(theta_D / T, 500.0), 3)
    return rho0 + A * (T / theta_D) ** 5 * _bg_int(u)


def kondo(T, cK, TK):
    """Kondo terimi: −c ln(T/TK) (manyetik safsızlık ile spin-flip saçılması), T≪TK'da doyar."""
    T = max(T, 1e-3)
    return -cK * math.log(math.sqrt(T**2 + (0.3 * TK) ** 2) / TK)


def sc_transition(T, Tc, width):
    """Süperiletken geçiş: 0..1 arası normal-durum oranı."""
    return 0.5 * (1 + math.tanh((T - Tc) / max(width, 1e-6)))


def rsj_voltage(I, Ic, Rn):
    """Aşırı sönümlü RSJ modeli: V = Rn·sign(I)·sqrt(I²−Ic²), |I|>Ic."""
    return math.copysign(Rn * math.sqrt(I * I - Ic * Ic), I) if abs(I) > Ic else 0.0


def shapiro_voltage(I, Ic, Rn, f_GHz, a):
    """Mikrodalga altında Josephson eklemi: V_n = n·h f/(2e) basamakları.

    n'inci basamağın akım genişliği ≈ 2·Ic·|J_n(a)| (Bessel); a = 2eV_ac/(h f).
    Basamaklar arası bölgede RSJ benzeri ohmik ara geçiş kullanılır.
    """
    V1 = f_GHz * 1e9 / KJ
    for n in range(-30, 31):
        Vn = n * V1
        In = Vn / Rn
        half = Ic * abs(special.jv(n, a))
        if abs(I - In) <= half:
            return Vn
    # basamak dışında: en yakın iki basamak arasında RSJ eğrisi
    n0 = math.floor(I * Rn / V1)
    lo_I = n0 * V1 / Rn + Ic * abs(special.jv(n0, a))
    hi_I = (n0 + 1) * V1 / Rn - Ic * abs(special.jv(n0 + 1, a))
    if hi_I <= lo_I:
        return (n0 + 0.5) * V1
    frac = (I - lo_I) / (hi_I - lo_I)
    frac = min(max(frac, 0), 1)
    return n0 * V1 + V1 * (frac ** 0.5 if frac < 1 else 1)


def hln_correction(B, Bphi, alpha=-0.5):
    """Hikami–Larkin–Nagaoka: Δσ(B) (e²/πh biriminde) — zayıf (anti)lokalizasyon."""
    B = abs(B) if abs(B) > 1e-6 else 1e-6
    x = Bphi / B
    return alpha * (special.digamma(0.5 + x) - math.log(x))


def lifshitz_kosevich(B, T, F, mstar, mu_q, phase=0.0):
    """Shubnikov–de Haas salınımı (normalize genlik).

    X = 2π² kB T m*/(ħ e B) ;  R_T = X/sinh X ; R_D = exp(−π/(μ_q B))
    Δρ/ρ ∝ R_T R_D cos(2π F/B + φ)
    """
    B = max(abs(B), 1e-3)
    X = 2 * math.pi**2 * kB * T * mstar * me / (hbar * e * B)
    if X > 700:            # sinh taşmasını önle: R_T → 2X·e^(−X) ≈ 0
        return 0.0
    RT = X / math.sinh(X) if X > 1e-6 else 1.0
    RD = math.exp(-min(math.pi / (mu_q * B), 700))
    return RT * RD * math.cos(2 * math.pi * F / B + phase)


def quantum_hall(B, n2d_m2, width_T=0.15, T=0.05):
    """Kuantum Hall: ρxy plato değerleri RK/ν, ρxx platolar arasında tepe yapar."""
    B = abs(B) + 1e-9
    nu = n2d_m2 * h / (e * B)  # doluluk çarpanı
    sm = width_T / B * 4 + T * 0.5
    k = np.arange(1, 60)
    steps = 0.5 * (1 + np.tanh((nu - k + 0.5) / max(sm, 1e-3) * 2))
    nu_eff = max(float(np.sum(steps)), 0.5)
    frac = nu - math.floor(nu)
    rxx = math.exp(-((frac - 0.5) ** 2) / (2 * (0.08 + sm * 0.2) ** 2)) * (1 / max(nu, 0.5))
    return RK / nu_eff, rxx


# ---- Termodinamik ----------------------------------------------------------
@lru_cache(maxsize=20000)
def _debye_int(u):
    # sayısal olarak kararlı biçim: x⁴eˣ/(eˣ−1)² = x⁴e⁻ˣ/(1−e⁻ˣ)²
    return integrate.quad(lambda x: x**4 * math.exp(-x) / (1 - math.exp(-x)) ** 2 if x > 1e-8 else x**2,
                          0, u, limit=100)[0]


def debye_cv(T, theta_D, natoms=1):
    """Debye ısı sığası (J/mol·K, mol atom başına)."""
    T = max(T, 1e-3)
    u = round(min(theta_D / T, 400.0), 3)
    return 9 * natoms * 8.314462618 * (T / theta_D) ** 3 * _debye_int(u)


# ---- Manyetizasyon dinamiği -----------------------------------------------
def kittel_ip(H_Oe, Meff_Oe, g=2.0):
    """Düzlem içi FMR: f = (gμB/h)·sqrt(H(H+4πMeff))  [GHz]."""
    gp = GAMMA_GHZ_PER_KOE * g / 2.0 / 1000.0  # GHz/Oe
    val = H_Oe * (H_Oe + Meff_Oe)
    return gp * math.sqrt(val) if val > 0 else 0.0


def kittel_oop(H_Oe, Meff_Oe, g=2.0):
    gp = GAMMA_GHZ_PER_KOE * g / 2.0 / 1000.0
    return max(gp * (H_Oe - Meff_Oe), 0.0)


def kittel_hres_ip(f_GHz, Meff_Oe, g=2.0):
    """Düzlem içi rezonans alanı (Kittel tersine çözüm)."""
    gp = GAMMA_GHZ_PER_KOE * g / 2.0 / 1000.0
    a = (f_GHz / gp) ** 2
    return 0.5 * (-Meff_Oe + math.sqrt(Meff_Oe**2 + 4 * a))


def fmr_linewidth(f_GHz, alpha, dH0, g=2.0):
    """HWHM çizgi genişliği: ΔH = ΔH0 + α·f/(γ/2π)  [Oe] (Gilbert sönümü)."""
    gp = GAMMA_GHZ_PER_KOE * g / 2.0 / 1000.0
    return dH0 + alpha * f_GHz / gp


def resonator_s21(f, fr, Ql, Qc_abs, phi=0.0, a=1.0, tau=0.0):
    """Çentik (notch) tipi rezonatör S21 — Probst ve ark. (2015) modeli."""
    return a * np.exp(-2j * np.pi * f * tau) * (1 - (Ql / Qc_abs) * np.exp(1j * phi) / (1 + 2j * Ql * (f / fr - 1)))


def domain_wall_creep(H, T, v0=1e3, Hdep=500.0, Tdep=3000.0):
    """Alan güdümlü domen duvarı sürünmesi: v = v0·exp[−(Tdep/T)(Hdep/H)^{1/4}]."""
    if H <= 0:
        return 0.0
    return v0 * math.exp(-(Tdep / T) * (Hdep / H) ** 0.25)


# ---- X-ışını ---------------------------------------------------------------
# (yoğunluk g/cm³, toplam Z, mol kütlesi, β/δ oranı)
XRAY_MATERIALS = {
    "Si": (2.33, 14, 28.09, 0.0045), "SiO2": (2.20, 30, 60.08, 0.004),
    "MgO": (3.58, 20, 40.30, 0.004), "Al2O3": (3.95, 50, 101.96, 0.005),
    "SrTiO3": (5.12, 84, 183.49, 0.03), "GGG": (7.08, 443, 1012.4, 0.06),
    "YIG": (5.17, 343, 737.9, 0.05), "Pt": (21.45, 78, 195.08, 0.09),
    "Ta": (16.6, 73, 180.95, 0.08), "W": (19.25, 74, 183.84, 0.08),
    "Au": (19.3, 79, 196.97, 0.09), "Cu": (8.96, 29, 63.55, 0.03),
    "Co": (8.90, 27, 58.93, 0.14), "Fe": (7.87, 26, 55.85, 0.13),
    "Ni": (8.90, 28, 58.69, 0.03), "Py(NiFe)": (8.70, 27.6, 57.5, 0.05),
    "CoFeB": (7.70, 22.5, 48.0, 0.11), "Ru": (12.37, 44, 101.07, 0.05),
    "Ti": (4.50, 22, 47.87, 0.07), "Cr": (7.19, 24, 52.00, 0.10),
    "Al": (2.70, 13, 26.98, 0.01), "Nb": (8.57, 41, 92.91, 0.04),
    "TaOx": (8.20, 113, 229.9, 0.06), "HfO2": (9.68, 88, 210.5, 0.06),
}


def sld_delta_beta(material, lam_A=1.5406):
    rho, Z, A, br = XRAY_MATERIALS[material]
    rho_e = rho * 1e6 * NA * Z / A          # elektron / m³
    lam = lam_A * 1e-10
    delta = r_e * lam**2 * rho_e / (2 * math.pi)
    return delta, delta * br


def parratt(theta_deg, layers, lam_A=1.5406):
    """Parratt özyinelemesi + Névot–Croce pürüzlülük.

    layers: [(malzeme, kalınlık_nm, pürüzlülük_nm), ...] üstten alta; son eleman
    alt tabakadır (kalınlığı yok sayılır). Hava üstte.
    """
    lam = lam_A * 1e-10
    k0 = 2 * math.pi / lam
    th = np.radians(np.atleast_1d(theta_deg))
    n = [1.0 + 0j]
    d = [0.0]
    sig = []
    for mat, thick, rough in layers:
        de, be = sld_delta_beta(mat, lam_A)
        n.append(1 - de + 1j * be)
        d.append(thick * 1e-9)
        sig.append(rough * 1e-9)
    cos2 = np.cos(th) ** 2
    kz = [k0 * np.sqrt(nj**2 - cos2 + 0j) for nj in n]
    R = np.zeros_like(th, dtype=complex)
    for j in range(len(n) - 2, -1, -1):
        r = (kz[j] - kz[j + 1]) / (kz[j] + kz[j + 1])
        r = r * np.exp(-2 * kz[j] * kz[j + 1] * sig[j] ** 2)
        if j + 1 == len(n) - 1:
            R = r
        else:
            ph = np.exp(2j * kz[j + 1] * d[j + 1])
            R = (r + R * ph) / (1 + r * R * ph)
    return np.abs(R) ** 2


def laue_function(two_theta_deg, d_A, N, lam_A=1.5406):
    """N düzlemden gelen girişim: sin²(Nπ s d)/sin²(π s d), s = 2 sinθ/λ — Laue saçakları."""
    s = 2 * np.sin(np.radians(two_theta_deg) / 2) / lam_A
    x = np.pi * s * d_A
    num = np.sin(N * x) ** 2
    den = np.sin(x) ** 2
    out = np.where(den < 1e-12, N**2, num / np.maximum(den, 1e-12))
    return out / N**2


def bragg_2theta(d_A, lam_A=1.5406, order=1):
    v = order * lam_A / (2 * d_A)
    return math.degrees(2 * math.asin(v)) if v < 1 else float("nan")


# ---- Optik -----------------------------------------------------------------
_SI_NK = np.array([  # λ(nm), n, k  (kristal Si, yaklaşık)
    [250, 1.69, 3.64], [300, 5.00, 4.20], [350, 5.48, 2.94], [400, 5.57, 0.39],
    [450, 4.67, 0.14], [500, 4.30, 0.073], [550, 4.08, 0.041], [600, 3.94, 0.025],
    [700, 3.78, 0.012], [800, 3.69, 0.006], [1000, 3.57, 0.0005], [1700, 3.47, 0.0]])


def si_nk(lam_nm):
    n = np.interp(lam_nm, _SI_NK[:, 0], _SI_NK[:, 1])
    k = np.interp(lam_nm, _SI_NK[:, 0], _SI_NK[:, 2])
    return n + 1j * k


def cauchy(lam_nm, A, B, C=0.0):
    lu = lam_nm / 1000.0
    return A + B / lu**2 + C / lu**4


def ellipsometry_psi_delta(lam_nm, aoi_deg, n_film, d_nm, n_sub):
    """Tek ince film / alt tabaka için Ψ, Δ (derece). ρ = rp/rs = tanΨ·e^{iΔ}."""
    n0 = 1.0
    th0 = math.radians(aoi_deg)
    s0 = n0 * math.sin(th0)
    c0 = math.cos(th0)
    c1 = np.sqrt(1 - (s0 / n_film) ** 2 + 0j)
    c2 = np.sqrt(1 - (s0 / n_sub) ** 2 + 0j)
    rp01 = (n_film * c0 - n0 * c1) / (n_film * c0 + n0 * c1)
    rs01 = (n0 * c0 - n_film * c1) / (n0 * c0 + n_film * c1)
    rp12 = (n_sub * c1 - n_film * c2) / (n_sub * c1 + n_film * c2)
    rs12 = (n_film * c1 - n_sub * c2) / (n_film * c1 + n_sub * c2)
    beta = 2 * math.pi * d_nm / lam_nm * n_film * c1
    ph = np.exp(-2j * beta)
    rp = (rp01 + rp12 * ph) / (1 + rp01 * rp12 * ph)
    rs = (rs01 + rs12 * ph) / (1 + rs01 * rs12 * ph)
    rho = rp / rs
    psi = np.degrees(np.arctan(np.abs(rho)))
    delta = np.degrees(np.angle(rho)) % 360
    return psi, delta


def thin_film_reflectance(lam_nm, n_film, d_nm, n_sub):
    """Dik gelişte tek film yansıması (lazer interferometrik bitiş noktası tespiti için)."""
    r01 = (1 - n_film) / (1 + n_film)
    r12 = (n_film - n_sub) / (n_film + n_sub)
    ph = np.exp(-2j * 2 * math.pi * n_film * d_nm / lam_nm)
    r = (r01 + r12 * ph) / (1 + r01 * r12 * ph)
    return float(np.abs(r) ** 2)


def varshni(T, Eg0, alpha=4.73e-4, beta=636.0):
    """Varshni: Eg(T) = Eg0 − αT²/(T+β)  [eV]."""
    return Eg0 - alpha * T**2 / (T + beta)


def planck_counts(lam_nm, T):
    lam = lam_nm * 1e-9
    return 1 / (lam**5 * (math.exp(min(h * c_light / (lam * kB * T), 700)) - 1))


# ---- Vakum / büyütme ------------------------------------------------------
# log10(P/Pa) = A − B/T  (yaklaşık buhar basıncı parametreleri)
VAPOR = {
    "Ga": (10.0, 13300), "Al": (10.6, 16400), "In": (9.8, 12100), "As4": (11.0, 6800),
    "Fe": (11.3, 21100), "Co": (11.4, 21800), "Mn": (11.2, 14100), "Ni": (11.3, 22200),
    "Bi": (9.7, 9900), "Sb": (9.5, 9900), "Se": (9.8, 4900), "Te": (9.9, 5900),
    "Er": (10.5, 15600), "Sr": (9.6, 8300), "Ti": (11.5, 23200), "Au": (10.7, 18900),
}


def vapor_pressure_Pa(element, T_K):
    A, B = VAPOR[element]
    return 10 ** (A - B / T_K)


def sauerbrey_dm(df_Hz, f0_Hz=6e6, area_cm2=1.0):
    """Sauerbrey: Δm = −Δf·A·sqrt(ρq μq)/(2 f0²)   [g]."""
    rho_q, mu_q = 2.648, 2.947e11  # g/cm³, g/(cm s²)
    return -df_Hz * area_cm2 * math.sqrt(rho_q * mu_q) / (2 * f0_Hz**2)


def sputter_yield(E_eV, Eth=30.0, Y0=1.0):
    """Basitleştirilmiş Bohdansky/Yamamura tipi verim: eşik üstünde ~(√E − √Eth)."""
    if E_eV <= Eth:
        return 0.0
    return Y0 * (math.sqrt(E_eV) - math.sqrt(Eth)) / (math.sqrt(500) - math.sqrt(Eth))


def thermal_relax(T_prev, T_set, dt, tau):
    return T_set + (T_prev - T_set) * math.exp(-dt / max(tau, 1e-9))
