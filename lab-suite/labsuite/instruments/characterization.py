"""Yapısal ve kimyasal karakterizasyon: XRD/XRR, XPS, SEM/EDX, AFM/MFM."""
import math

import numpy as np
from scipy import optimize, signal

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, fit_lorentz
from .cryo import _mfm_model, _mfm_analyze

MATS = list(ph.XRAY_MATERIALS)

# =============================================================================
# XRR
# =============================================================================
def _layers(p):
    L = []
    for i in (1, 2, 3):
        if p[f"m{i}"] != "(yok)" and p[f"t{i}"] > 0:
            L.append((p[f"m{i}"], p[f"t{i}"], p[f"s{i}"]))
    L.append((p["sub"], 0.0, p["s_sub"]))
    return L


def _xrr_setup(p, ctx):
    tt = np.linspace(p["tt0"], p["tt1"], int(p["points"]))
    R = ph.parratt(tt / 2, _layers(p), p["lam"])
    # çözünürlük (Gauss konvolüsyonu)
    dx = tt[1] - tt[0]
    s = max(p["res"] / 2.355 / dx, 1e-6)
    k = np.arange(-int(4 * s) - 1, int(4 * s) + 2)
    ker = np.exp(-0.5 * (k / s) ** 2)
    R = np.convolve(R, ker / ker.sum(), mode="same")
    # ışın ayak izi (footprint): düşük açıda ışın numuneden taşar
    th = np.radians(tt / 2)
    foot = np.clip(p["L"] * np.sin(th) / (p["beam"] + 1e-9), 0, 1)
    ctx["state"]["R"] = dict(zip(np.round(tt, 9), R * foot))


def _xrr_model(tt, p, ctx):
    R = ctx["state"]["R"].get(round(tt, 9), 0.0)
    counts = R * p["I0"] * p["t_step"] + p["bg"] * p["t_step"]
    c = ctx["rng"].poisson(max(counts, 0)) / p["t_step"] / p["I0"]
    q = 4 * math.pi * math.sin(math.radians(tt / 2)) / p["lam"]
    return {"R": max(c, 1e-12), "q": q, "Rq4": max(c, 1e-12) * q**4}


def _xrr_an(d, p):
    tt, R, q = d["2theta"], d["R"], d["q"]
    out = []
    # kritik açı: R'nin %50'ye düştüğü yer
    head = max(len(R) // 6, 5)
    kmax = int(np.argmax(R[:head]))                      # ayak izi bölgesinden sonra plato tepesi
    k = np.where(R[kmax:] < 0.5 * R[kmax])[0]
    if len(k):
        thc = tt[kmax + k[0]] / 2
        de = math.radians(thc) ** 2 / 2
        out.append(f"Kritik açı θc ≈ {thc:.3f}° → δ ≈ {de:.3e}  (ρ_e ∝ δ: yoğunluk tahmini için malzeme Z/A gerekli)")
    m = (q > 0.06) & (q < np.max(q) * 0.9)
    if m.sum() > 64:
        qq = np.linspace(q[m].min(), q[m].max(), 2048)
        y = np.interp(qq, q[m], np.log10(d["Rq4"][m]))
        y = y - np.polyval(np.polyfit(qq, y, 3), qq)
        F = np.abs(np.fft.rfft(y * np.hanning(len(y)), n=16384))
        z = np.fft.rfftfreq(16384, qq[1] - qq[0]) * 2 * np.pi / 10  # nm
        sel = (z > 1.0) & (z < 300)
        pk, _ = signal.find_peaks(F[sel], prominence=np.max(F[sel]) * 0.08)
        thick = sorted(z[sel][pk][np.argsort(F[sel][pk])[::-1][:4]])
        out.append("Kiessig saçakları FFT kalınlıkları: " + ", ".join(f"{x:.2f} nm" for x in thick)
                   + "  (d = 2π/Δq; tek katman için Δθ ≈ λ/2d)")
    out.append("Model katmanları: " + " / ".join(f"{m_}({t:.1f} nm, σ={s:.2f})" for m_, t, s in _layers(p)[:-1]) + f" / {p['sub']}")
    out.append("Kesin değerler için Parratt fiti (GenX, refnx, Motofit) kullanın; bu arayüz aynı Parratt+Névot–Croce modelini simüle eder.")
    return "\n".join(out)


xrr_params = [P("tt0", "Başlangıç 2θ", 0.1, "°", min=0.0, group="Tarama"), P("tt1", "Bitiş 2θ", 8.0, "°", max=20, group="Tarama"),
              p_points(791, 20001), P("t_step", "Adım başı sayım süresi", 1.0, "s", min=0.01, group="Tarama"),
              P("lam", "Dalga boyu (Cu Kα1)", 1.5406, "Å", group="Kaynak"), P("I0", "Doğrudan ışın şiddeti", 1e8, "sayım/s", group="Kaynak"),
              P("res", "Açısal çözünürlük (FWHM)", 0.01, "°", group="Kaynak"), P("beam", "Işın yüksekliği", 0.05, "mm", group="Kaynak"),
              P("L", "Numune uzunluğu", 10.0, "mm", group="Kaynak"), P("bg", "Arka plan", 0.2, "sayım/s", group="Kaynak")]
for i, (m, t, s) in enumerate([("Pt", 5.0, 0.3), ("Co", 1.0, 0.3), ("Ta", 3.0, 0.4)], 1):
    xrr_params += [P(f"m{i}", f"Katman {i} malzemesi (üstten)", m, choices=["(yok)"] + MATS, group="Numune yığını"),
                   P(f"t{i}", f"Katman {i} kalınlığı", t, "nm", min=0, group="Numune yığını"),
                   P(f"s{i}", f"Katman {i} üst pürüzlülüğü", s, "nm", min=0, group="Numune yığını")]
xrr_params += [P("sub", "Alt tabaka", "Si", choices=MATS, group="Numune yığını"), P("s_sub", "Alt tabaka pürüzlülüğü", 0.3, "nm", group="Numune yığını")]

xrr = Measurement("xrr", "XRR — X-ışını yansıtıcılığı", "Küçük açıda speküler yansıma: kalınlık, yoğunluk, pürüzlülük (Parratt).",
                  xrr_params, Ch("2theta", "2θ", "°"), [Ch("R", "Yansıtıcılık", ""), Ch("q", "q_z", "Å⁻¹"), Ch("Rq4", "R·q⁴", "Å⁻⁴")],
                  lambda p: np.linspace(p["tt0"], p["tt1"], int(p["points"])), _xrr_model, _xrr_setup, _xrr_an, plot_y=["R"], logy=True,
                  point_delay=0.001)

# =============================================================================
# XRD θ–2θ
# =============================================================================
FILMS = {"Pt(111)": 2.2650, "Fe(110)": 2.0268, "Co(0002) hcp": 2.0350, "Cu(111)": 2.0871, "Au(111)": 2.3550, "W(110)": 2.2380,
         "MgO(002)": 2.1056, "Ni(111)": 2.0345, "YIG(444)": 1.7866, "Ta(110) α": 2.3375, "NbN(111)": 2.5370, "Nb(110)": 2.3337,
         "TiN(111)": 2.4490, "SrRuO3(002)pc": 1.9650, "LSMO(002)pc": 1.9400}
SUBS = {"Si(004)": 1.35775, "MgO(002)": 2.1056, "Al2O3(0006)": 2.1652, "SrTiO3(002)": 1.9525, "GGG(444)": 1.7871, "Si(111)": 3.1356}


def _xrd_setup(p, ctx):
    tt = np.linspace(p["tt0"], p["tt1"], int(p["points"]))
    I = np.zeros_like(tt)
    ds = SUBS[p["sub"]]
    for n in (1, 2, 3):
        t0 = ph.bragg_2theta(ds / n * (1 if p["sub"] != "Si(004)" else 1), p["lam"]) if n == 1 else ph.bragg_2theta(ds / n, p["lam"])
        if not math.isnan(t0):
            I += p["Isub"] / n**2 * ph.pvoigt(tt, t0, 0.01, 0.6)
            I += p["Isub"] * 0.5 / n**2 * ph.pvoigt(tt, t0 + 0.0025 * t0 / 2 * 0.1, 0.012, 0.6) * (1 if p["ka2"] else 0)
    df = FILMS[p["film"]] * (1 + p["strain"] / 100)
    N = max(int(round(p["t"] * 10 / df)), 1)
    for n in (1, 2):
        Lf = ph.laue_function(tt, df / 1.0, N, p["lam"]) if n == 1 else 0
        if n == 1:
            I += p["Ifilm"] * N / 50 * Lf
    # mozaik/inhomojen genişleme
    I += p["bg"] * (1 + 20 * np.exp(-tt / 8))
    ctx["state"]["I"] = dict(zip(np.round(tt, 9), I))


def _xrd_model(tt, p, ctx):
    I = ctx["state"]["I"].get(round(tt, 9), 0.0)
    return {"I": float(ctx["rng"].poisson(max(I * p["t_step"], 0))) / p["t_step"] + 1e-3}


def _xrd_an(d, p):
    tt, I = d["2theta"], d["I"]
    out = []
    df0 = FILMS[p["film"]] * (1 + p["strain"] / 100)
    t_exp = ph.bragg_2theta(df0, p["lam"])
    m = (tt > t_exp - 1.5) & (tt < t_exp + 1.5)
    if m.sum() > 10:
        k = int(np.argmax(np.where(m, I, 0)))
        tpk = tt[k]
        d_ = p["lam"] / (2 * math.sin(math.radians(tpk / 2)))
        half = I[k] / 2
        j = np.where(m & (I > half))[0]
        fw = tt[j[-1]] - tt[j[0]] if len(j) > 1 else float("nan")
        D = 0.9 * p["lam"] / (math.radians(fw) * math.cos(math.radians(tpk / 2))) / 10 if fw > 0 else float("nan")
        out.append(f"Film tepesi 2θ = {tpk:.3f}° → d = λ/(2 sinθ) = {d_:.4f} Å (bulk {FILMS[p['film']]:.4f} Å, gerinim ε = {(d_ / FILMS[p['film']] - 1) * 100:.3f} %)")
        out.append(f"FWHM = {fw:.3f}° → Scherrer kristalit (dik eşevreli) boyutu D = Kλ/(β cosθ) = {D:.1f} nm  (film kalınlığı {p['t']} nm)")
        # Laue saçakları: komşu minimumlar arası Δ(2θ) → kalınlık
        seg = m & (tt > tpk + 0.5 * fw)
        step = tt[1] - tt[0]
        ly = np.convolve(np.log10(I[seg] + 1e-3), np.ones(5) / 5, mode="same")
        mins, _ = signal.find_peaks(-ly, distance=max(int(0.6 * fw / step), 3), prominence=0.1)
        if len(mins) > 2:
            dtt = float(np.median(np.diff(tt[seg][mins])))
            tL = p["lam"] / (math.cos(math.radians(tpk / 2)) * math.radians(dtt)) / 10  # Δ(2θ) = λ/(t cosθ)
            out.append(f"Laue saçak aralığı Δ2θ = {dtt:.3f}° → eşevreli kalınlık t = λ/(cosθ·Δ2θ) = {tL:.2f} nm")
    out.append("Sıra (order) tepeleri ve bilinmeyen fazlar için ICDD/COD veritabanı ile eşleştirme yapın.")
    return "\n".join(out)


xrd = Measurement(
    "theta2theta", "XRD θ–2θ (dik/out-of-plane)",
    "Bragg koşulu: nλ = 2d sinθ; düzleme dik kafes parametresi, faz, Scherrer boyutu, Laue saçakları.",
    [P("tt0", "Başlangıç 2θ", 20.0, "°", min=1, group="Tarama"), P("tt1", "Bitiş 2θ", 100.0, "°", max=160, group="Tarama"),
     p_points(8001, 40001), P("t_step", "Adım başı süre", 0.5, "s", group="Tarama"),
     P("lam", "Dalga boyu (Cu Kα1)", 1.5406, "Å", group="Kaynak"), P("ka2", "Kα2 bileşeni (Ge monokromatörsüz)", False, group="Kaynak"),
     P("film", "Film yansıması", "Pt(111)", choices=list(FILMS), group="Numune modeli"), P("t", "Film kalınlığı", 20.0, "nm", group="Numune modeli"),
     P("strain", "Dik gerinim", 0.3, "%", group="Numune modeli"), P("sub", "Alt tabaka", "Al2O3(0006)", choices=list(SUBS), group="Numune modeli"),
     P("Ifilm", "Film şiddeti", 5e3, "sayım/s", group="Numune modeli"), P("Isub", "Alt tabaka şiddeti", 1e6, "sayım/s", group="Numune modeli"),
     P("bg", "Arka plan", 2.0, "sayım/s", group="Numune modeli")],
    Ch("2theta", "2θ", "°"), [Ch("I", "Şiddet", "sayım/s")],
    lambda p: np.linspace(p["tt0"], p["tt1"], int(p["points"])), _xrd_model, _xrd_setup, _xrd_an, plot_y=["I"], logy=True, point_delay=0.0003)


def _rock(om, p, ctx):
    I = p["I0"] * (p["eta"] * ph.lorentz(om, p["om0"], p["fwhm"] / 2) + (1 - p["eta"]) * ph.gauss(om, p["om0"], p["fwhm"] / 2.355))
    I += p["I0"] * 0.01 * ph.lorentz(om, p["om0"], p["fwhm"] * 10)  # dağınık (diffuse) kanat
    return {"I": float(ctx["rng"].poisson(max(I + p["bg"], 0)))}


rocking = Measurement(
    "rocking", "Salınım eğrisi (ω-tarama, rocking curve)",
    "2θ sabit, numune ω etrafında sallanır; FWHM → mozaiklik (kristal kalitesi).",
    [P("om0", "Merkez ω", 19.88, "°", group="Tarama"), P("span", "Açıklık", 2.0, "°", group="Tarama"), p_points(401),
     P("fwhm", "FWHM (model)", 0.05, "°", group="Numune modeli"), P("eta", "Lorentz oranı", 0.3, "", group="Numune modeli"),
     P("I0", "Tepe şiddeti", 1e4, "sayım", group="Numune modeli"), P("bg", "Arka plan", 5.0, "sayım", group="Numune modeli")],
    Ch("omega", "ω", "°"), [Ch("I", "Şiddet", "sayım")],
    lambda p: np.linspace(p["om0"] - p["span"] / 2, p["om0"] + p["span"] / 2, int(p["points"])), _rock, None,
    lambda d, p: (lambda r: f"Salınım eğrisi FWHM ≈ {2 * r[1]:.4f}° = {2 * r[1] * 3600:.0f} ark-saniye (mozaiklik); dislokasyon yoğunluğu ~ β²/(4.35 b²)")(fit_lorentz(d["omega"], d["I"])),
    plot_y=["I"], logy=True)


def _phi(phi, p, ctx):
    I = sum(ph.gauss(phi, p["phi0"] + k * 360 / p["fold"], p["w"] / 2.355) for k in range(-1, int(p["fold"]) + 1))
    I = p["I0"] * I + p["I0"] * p["random"] + p["bg"]
    return {"I": float(ctx["rng"].poisson(max(I, 0)))}


phiscan = Measurement(
    "phiscan", "φ-tarama (düzlem içi epitaksi)",
    "Asimetrik bir yansımada (χ eğik) numune normal etrafında 360° döndürülür; n-katlı simetri ve epitaksi ilişkisi.",
    [P("phi_a", "Başlangıç φ", 0.0, "°", group="Tarama"), P("phi_b", "Bitiş φ", 360.0, "°", group="Tarama"), p_points(721),
     P("fold", "Simetri katı (n)", 4, "", min=1, max=12, group="Numune modeli"), P("phi0", "İlk tepe φ", 45.0, "°", group="Numune modeli"),
     P("w", "Tepe genişliği", 1.0, "°", group="Numune modeli"), P("random", "Rastgele yönelimli oran", 0.002, "", group="Numune modeli"),
     P("I0", "Şiddet", 2e3, "sayım", group="Numune modeli"), P("bg", "Arka plan", 3.0, "sayım", group="Numune modeli")],
    Ch("phi", "φ", "°"), [Ch("I", "Şiddet", "sayım")],
    lambda p: np.linspace(p["phi_a"], p["phi_b"], int(p["points"])), _phi, None,
    lambda d, p: f"{int(p['fold'])} katlı simetri; film–alt tabaka tepe farkı epitaksi ilişkisini verir (ör. Fe(001)[110] ∥ MgO(001)[100]: 45°).",
    plot_y=["I"], logy=True)

register(Instrument(
    key="xrd", name="XRD / XRR Difraktometre", icon="💠", categories=["karakterizasyon", "metroloji"],
    models="Rigaku SmartLab, Bruker D8 Discover, Malvern Panalytical X'Pert³ MRD / Empyrean",
    summary="X-ışını kırınımı (faz, kafes parametresi, gerinim, kristal kalitesi, epitaksi) ve yansıtıcılığı (kalınlık, yoğunluk, arayüz pürüzlülüğü).",
    physics=r"""
# XRD / XRR — Fizik

## 1. X-ışını üretimi
Hızlandırılmış elektronlar (40 kV, 30–40 mA) Cu anoda çarpar: **frenleme ışıması** (sürekli) + **karakteristik çizgiler** (K kabuğu iyonlaşması,
L→K geçişi): Cu Kα1 = 1.54056 Å, Kα2 = 1.54439 Å (şiddet oranı ~2:1), Kβ = 1.39222 Å (Ni filtre ile bastırılır).
Ge(220) 2/4 sekmeli monokromatör yalnızca Kα1'i geçirir → yüksek çözünürlük (HRXRD).

## 2. Bragg ve Laue
Kristal düzlemleri arası d'den yansıyan dalgaların yol farkı: **nλ = 2d sinθ**. Kübik: d_hkl = a/√(h²+k²+l²).
Genel olarak kırınım koşulu (Laue): **k' − k = G** (ters örgü vektörü), Ewald küresi yapısı. Şiddet ∝ |F_hkl|²,
yapı faktörü F = Σ f_j exp(2πi(hx_j + ky_j + lz_j)) → sönme kuralları (bcc: h+k+l tek → 0).
- **Scherrer**: kristalit boyutu D = Kλ/(β cosθ), K ≈ 0.9; mikro-gerinim genişlemesi ε: β = 4ε tanθ (Williamson–Hall ayrımı).
- **Laue (kalınlık) saçakları**: N düzlemli ince filmde girişim fonksiyonu sin²(Nπ s d)/sin²(π s d) → yan saçaklar; aralık → tam kristal kalınlık.
  Saçakların görünmesi atomik düz arayüzlerin göstergesidir.
- **Salınım eğrisi (ω)**: mozaik dağılımı; epitaksiyel filmlerde FWHM ~0.01–0.1°.
- **φ-tarama**: düzlem içi yönelim ve epitaksi ilişkisi. **RSM (ters uzay haritası)**: q_x–q_z; asimetrik yansımalarla düzlem içi kafes (gerinimli/gevşemiş).

## 3. XRR
X-ışınları için kırılma indisi 1'den biraz küçüktür: **n = 1 − δ + iβ**, δ = r_e λ² ρ_e/2π (~10⁻⁵–10⁻⁶).
→ **Toplam dış yansıma**: θ < θc = √(2δ) (Si ~0.22°, Pt ~0.56° @ Cu Kα). θc'den elektron yoğunluğu (kütle yoğunluğu).
θ > θc'de R ∝ q⁻⁴ (Fresnel) düşer; ince filmin üst ve alt yüzeylerinden yansıyan dalgalar girişir → **Kiessig saçakları**:
Δq = 2π/d   (Δθ ≈ λ/2d). Pürüzlülük σ, yansıtıcılığı Névot–Croce faktörüyle düşürür: r → r·exp(−2 k_z,j k_z,j+1 σ²).
Çok katmanlı yığın **Parratt özyinelemesi** ile hesaplanır (bu arayüzde aynısı uygulanmıştır).
Ölçülebilir kalınlık ~1–200 nm; pürüzlülük < ~3 nm (aksi hâlde saçaklar söner).

## 4. Geometriler
- **Bragg–Brentano** (odaklayıcı, toz/polikristal) vs **paralel ışın** (Göbel aynası; ince film, XRR, HRXRD).
- **GIXRD** (sabit küçük geliş açısı, 2θ taraması): ince polikristal filmlerde alt tabaka sinyalini bastırır.
- Dedektör: sintilasyon (nokta), 1D/2D yarıiletken piksel (HyPix, PIXcel); 2D dedektörle tekstür ve kutup şekilleri.
""",
    components=[("X-ışını tüpü (Cu anot, 2–9 kW; dönen anot)", "Isı yönetimi su soğutmayla; odak boyutu (çizgi/nokta) çözünürlük ve şiddeti belirler."),
                ("Yüksek gerilim jeneratörü", "40–45 kV, 30–200 mA; yavaş rampalama tüp ömrünü uzatır."),
                ("Göbel aynası (çok katmanlı parabolik)", "Iraksak ışını paralel hale getirir ve Kβ'yı bastırır."),
                ("Ge(220) monokromatör / analizör kristali", "Yüksek çözünürlük (12 ark-saniye); şiddet kaybı."),
                ("Yarıklar (diverjans, alıcı, Soller)", "Işın boyutu ve açısal çözünürlük; XRR'de ince (0.05 mm) yarık."),
                ("Goniometre (θ/2θ, ω, χ, φ, x-y-z)", "Mikro-derece hassasiyetli dönme eksenleri; Euler beşiği."),
                ("Dedektör (sintilasyon / hibrit piksel)", "Doğrusal aralık sınırı: doğrudan ışında zayıflatıcı (Cu folyo) gerekir."),
                ("Zayıflatıcı (otomatik)", "Yüksek şiddetli bölgelerde dedektör doyumunu önler (XRR toplam yansıma bölgesi).")],
    manual=r"""
# XRD/XRR — Kullanım
1. Soğutma suyunu kontrol edin, jeneratörü açın; tüpü yavaşça (ör. 20 kV/5 mA → 40 kV/30 mA) ısıtın (uzun beklemeden sonra *aging*).
2. Optik konfigürasyon: XRR/HRXRD için paralel ışın + monokromatör; toz için Bragg–Brentano.
3. **Hizalama (XRR için kritik)**: doğrudan ışın 2θ=0 → z-tarama (numune ışının yarısını kesene kadar, yarı-kesim) → ω (rocking) tarama → tekrar z.
   Kristal filmlerde alt tabaka tepesine göre ω ve χ hizası.
4. XRR: 2θ = 0.1–8°, adım 0.005–0.01°; otomatik zayıflatıcı açık. θ–2θ: geniş tarama, sonra ilgi alanında yavaş tarama.
5. Arayüzde katman yığınını model olarak girip simülasyonu ölçümle karşılaştırın (ön fit tahmini).
6. Kapanış: gerilimi/akımı bekleme değerlerine indirin (ör. 20 kV/2 mA) veya kapatın; shutter kapalı.
""",
    troubleshooting=[("XRR'de saçaklar görünmüyor", "Pürüzlülük yüksek, kötü hizalama, film çok kalın (> 200 nm) ve çözünürlük yetersiz.", "Yarıkları daraltın, hizalamayı yenileyin; AFM ile pürüzlülük kontrolü."),
                     ("Kritik açı bölgesinde şiddet düşük/garip", "Işın ayak izi numuneden taşıyor (küçük numune).", "Daha ince yarık; footprint düzeltmesi; daha büyük numune."),
                     ("Tepe konumları kaymış", "Numune yüksekliği (z) hatası, sıfır hatası.", "Alt tabaka tepesini referans alın; z hizası."),
                     ("Dedektör doygun / tepe düzleşmiş", "Zayıflatıcı kapalı.", "Otomatik zayıflatıcıyı açın; şiddetin doğrusal aralıkta olduğunu kontrol edin."),
                     ("Tüp arızası / filaman", "Eskime, ani güç açma.", "Yavaş rampalama, ısınma prosedürü; tüp saatini izleyin.")],
    limits=["2θ aralığı ~ −3° … 160°; XRR ~0–10°.", "Tüp gücü 2–9 kW (dönen anot); maks. gerilim 45–60 kV.",
            "XRR ölçülebilir kalınlık ~1–200 nm; pürüzlülük < ~3 nm.", "Penetrasyon (Cu Kα): metallerde ~µm, XRR'de yüzey nm."],
    safety=["İyonlaştırıcı radyasyon: interlock'lu kabin; kapı açıkken shutter kapanır. Dozimetre (film/TLD) takın, interlock'u asla devre dışı bırakmayın.",
            "Yüksek gerilim jeneratörü: kapak açmayın; bakım yetkili personel.", "Berilyum pencere (tüp/dedektör) toksik: dokunmayın, kırılırsa yetkiliye bildirin."],
    maintenance=["Tüp aging programı (uzun beklemeden sonra).", "Soğutucu su iletkenliği ve akışı.", "Goniometre sıfır kalibrasyonu (Si standardı, NIST SRM 640)."],
    references=["B. D. Cullity & S. R. Stock, 'Elements of X-Ray Diffraction', 3. baskı", "L. G. Parratt, Phys. Rev. 95, 359 (1954)",
                "M. Birkholz, 'Thin Film Analysis by X-Ray Scattering' (Wiley, 2006)", "L. Névot & P. Croce, Rev. Phys. Appl. 15, 761 (1980)"],
    measurements=[xrr, xrd, rocking, phiscan],
))


# =============================================================================
# XPS
# =============================================================================
# (yörünge, BE eV, spin-yörünge yarılması eV, dallanma oranı, ASF, FWHM eV)
CORE = {
    "C": [("1s", 284.8, 0, 0, 0.296, 1.2)], "O": [("1s", 531.0, 0, 0, 0.711, 1.4)], "N": [("1s", 398.5, 0, 0, 0.477, 1.3)],
    "Si": [("2p", 99.3, 0.6, 0.5, 0.339, 0.9), ("2s", 150.5, 0, 0, 0.27, 2.0)], "Al": [("2p", 72.8, 0.4, 0.5, 0.185, 1.0)],
    "Ti": [("2p", 454.0, 6.1, 0.5, 1.8, 1.2)], "Fe": [("2p", 706.8, 13.1, 0.5, 2.957, 1.3), ("3p", 53.0, 0, 0, 0.42, 2.5)],
    "Co": [("2p", 778.2, 15.0, 0.5, 3.59, 1.3), ("3p", 59.0, 0, 0, 0.5, 2.5)], "Ni": [("2p", 852.6, 17.3, 0.5, 4.04, 1.3)],
    "Cu": [("2p", 932.6, 19.8, 0.5, 4.2, 1.2)], "Pt": [("4f", 71.1, 3.33, 0.75, 4.4, 1.0), ("4d", 314.6, 17.0, 0.67, 2.5, 3.0)],
    "Au": [("4f", 84.0, 3.67, 0.75, 4.95, 0.9)], "Ta": [("4f", 21.8, 1.91, 0.75, 2.6, 0.9), ("4d", 229.0, 11.8, 0.67, 2.0, 3.0)],
    "W": [("4f", 31.4, 2.18, 0.75, 2.75, 0.9)], "Mn": [("2p", 638.7, 11.2, 0.5, 2.42, 1.5)], "Mg": [("1s", 1303.0, 0, 0, 1.0, 1.5)],
    "Ru": [("3d", 280.0, 4.17, 0.67, 1.5, 1.0)], "Gd": [("4d", 142.0, 5.0, 0.67, 1.2, 3.0)], "Y": [("3d", 155.8, 2.05, 0.67, 1.87, 1.1)],
}
OXIDE_SHIFT = {"Si": 4.0, "Al": 1.8, "Ti": 4.8, "Fe": 3.9, "Co": 2.2, "Ni": 1.8, "Cu": 1.3, "Ta": 4.8, "W": 4.3, "Mn": 2.5, "Ru": 1.0}


def _parse_comp(s):
    out = {}
    for part in s.replace(";", ",").split(","):
        if ":" in part:
            k, v = part.split(":")
            if k.strip() in CORE:
                out[k.strip()] = float(v)
    tot = sum(out.values()) or 1
    return {k: v / tot for k, v in out.items()}


def _xps_lines(p):
    lines = []
    comp = _parse_comp(p["comp"])
    for el, frac in comp.items():
        for (orb, be, so, ratio, asf, fw) in CORE[el]:
            for chem, shift, w in (("metal", 0.0, 1 - p["ox"]), ("oksit", OXIDE_SHIFT.get(el, 0.0), p["ox"])):
                if w <= 0 or (chem == "oksit" and el not in OXIDE_SHIFT):
                    continue
                amp = frac * asf * w
                lines.append((be + shift, fw * (1.3 if chem == "oksit" else 1), amp, el, orb))
                if so > 0:
                    lines.append((be + shift + so, fw * (1.3 if chem == "oksit" else 1), amp * ratio, el, orb))
    return lines


def _xps_setup(p, ctx):
    be = np.linspace(p["be0"], p["be1"], int(p["points"]))
    I = np.zeros_like(be)
    shift = p["charge"]
    for (b, fw, a, el, orb) in _xps_lines(p):
        I += a * ph.pvoigt(be, b + shift, math.sqrt(fw**2 + p["dE"] ** 2), 0.3)
        I += a * 0.02 * np.where(be > b + shift + 5, np.exp(-(be - b - shift) / 80), 0)  # kayıp kuyruğu
    # Shirley arka planı (azalan BE'den artan BE'ye kümülatif)
    o = np.argsort(be)
    cum = np.cumsum(I[o])
    bg = np.empty_like(I)
    bg[o] = cum / max(cum[-1], 1e-12) * 0.3 * np.max(I)
    I = (I + bg) * p["I0"] + p["I0"] * 0.02 * (be / 1000) ** 0.5
    ctx["state"]["I"] = dict(zip(np.round(be, 6), I))


def _xps_model(be, p, ctx):
    I = ctx["state"]["I"].get(round(be, 6), 0.0) * p["dwell"] * p["sweeps"]
    return {"cps": float(ctx["rng"].poisson(max(I, 0))) / (p["dwell"] * p["sweeps"]), "KE": p["hv"] - be - p["wf"]}


def _xps_an(d, p):
    be, I = d["BE"], d["cps"]
    sm = np.convolve(I, np.ones(5) / 5, mode="same")
    pk, prop = signal.find_peaks(sm, prominence=np.max(sm) * 0.03, distance=5)
    order = np.argsort(prop["prominences"])[::-1][:12]
    exp = _xps_lines(p)
    rows = []
    for i in sorted(pk[order], key=lambda k: be[k]):
        b = be[i] - p["charge"]
        near = min(exp, key=lambda x: abs(x[0] - b)) if exp else None
        lab = f"{near[3]} {near[4]}" if near and abs(near[0] - b) < 3 else "?"
        rows.append(f"  BE = {be[i]:.2f} eV (yük düzeltmeli {b:.2f})  → {lab}")
    comp = _parse_comp(p["comp"])
    q = "\n".join(f"  {k}: {v * 100:.1f} at.%" for k, v in comp.items())
    return ("Bulunan tepeler:\n" + "\n".join(rows) +
            f"\nYük kayması düzeltmesi: C 1s = 284.8 eV referansı (uygulanan {p['charge']:+.2f} eV)\n"
            f"Nicel analiz (I_i/S_i)/Σ(I_j/S_j) — model bileşimi:\n{q}\n"
            "Not: Kimyasal durum ayrımı için yüksek çözünürlüklü bölge taraması (pass energy 20 eV) ve Shirley arka planlı tepe fiti yapın.")


xps = Measurement(
    "xps", "XPS spektrumu (genel tarama / yüksek çözünürlük)",
    "Fotoelektron kinetik enerjisi ölçülür; bağlanma enerjisi BE = hν − KE − φ. Element, kimyasal durum, bileşim.",
    [P("be0", "Min. BE", 0.0, "eV", group="Tarama"), P("be1", "Maks. BE", 1100.0, "eV", group="Tarama"), p_points(2201, 20001),
     P("dwell", "Kanal bekleme süresi", 0.05, "s", group="Tarama"), P("sweeps", "Tarama sayısı", 2, "", min=1, group="Tarama"),
     P("hv", "Kaynak", 1486.6, "eV", choices=[1486.6, 1253.6], group="Kaynak", tip="Al Kα (monokromatik) 1486.6 eV, Mg Kα 1253.6 eV"),
     P("pe", "Geçiş enerjisi (pass energy)", 100.0, "eV", choices=[10.0, 20.0, 50.0, 100.0, 160.0], group="Analizör",
       tip="Genel tarama 100–160 eV; yüksek çözünürlük 10–20 eV."),
     P("dE", "Enstrümantal çözünürlük", 1.0, "eV", group="Analizör"), P("wf", "Spektrometre iş fonksiyonu φ", 4.5, "eV", group="Analizör"),
     P("comp", "Bileşim (element:oran, …)", "Pt:25,Co:15,Ta:10,O:30,C:20", group="Numune modeli"),
     P("ox", "Oksitlenmiş oran", 0.3, "", min=0, max=1, group="Numune modeli"), P("charge", "Yüklenme kayması", 0.0, "eV", group="Numune modeli"),
     P("I0", "Şiddet ölçeği", 2e4, "cps", group="Numune modeli")],
    Ch("BE", "Bağlanma enerjisi", "eV"), [Ch("cps", "Şiddet", "sayım/s"), Ch("KE", "Kinetik enerji", "eV")],
    lambda p: np.linspace(p["be1"], p["be0"], int(p["points"])), _xps_model, _xps_setup, _xps_an, plot_y=["cps"], point_delay=0.0005)

register(Instrument(
    key="xps", name="XPS — X-ışını Fotoelektron Spektroskopisi", icon="⚛️", categories=["karakterizasyon"],
    models="Thermo Scientific K-Alpha / Nexsa, Kratos AXIS Supra, PHI VersaProbe, SPECS PHOIBOS",
    summary="Yüzeyin (üst 5–10 nm) element bileşimi ve kimyasal durumları (oksidasyon, bağ türü); derinlik profili (Ar⁺ / küme iyon aşındırma).",
    physics=r"""
# XPS — Fizik

## Fotoelektrik etki
Foton (hν) bir çekirdek elektronunu söker: **E_B = hν − E_K − φ_sp** (spektrometre iş fonksiyonu; numune ve spektrometre Fermi seviyeleri hizalı).
Her elementin çekirdek seviyeleri parmak izidir. **Kimyasal kayma**: atomun elektron yoğunluğu azaldıkça (oksidasyon) BE artar (Si⁰ 99.3 → Si⁴⁺ 103.3 eV).

## Yüzey hassasiyeti
Fotoelektronun inelastik ortalama serbest yolu λ (IMFP) ~1–3 nm (evrensel eğri). Sinyalin %95'i 3λ içinden gelir:
I(d) = I0 exp(−d/(λ cosθ)). **Açı çözümlü XPS (ARXPS)**: yüzeye yakın açılarda derinlik duyarlılığı artar → üst katman kalınlığı:
d = λ cosθ · ln(1 + (I_ox/I_met)·(I_met∞/I_ox∞)).

## Spektral özellikler
- **Spin-yörünge yarılması**: p, d, f seviyeleri ikili verir (2p3/2–2p1/2 oran 2:1; 3d5/2–3d3/2 3:2; 4f7/2–4f5/2 4:3).
- **Shake-up uydu tepeleri** (Cu²⁺, Ni²⁺ teşhisi), **çoklu yarılma** (Mn, Fe, Co oksitleri), **plazmon kayıpları**, **Auger tepeleri** (kaynak enerjisinden bağımsız KE).
- Arka plan: inelastik saçılan elektronlar → **Shirley** veya **Tougaard** arka planı.
- Asimetrik metal hat şekli (Doniach–Šunjić) — Fermi seviyesindeki elektron–boşluk uyarımları.

## Nicel analiz
Atomik oran: C_i = (I_i/S_i)/Σ(I_j/S_j), S: duyarlılık faktörü (Scofield kesiti × IMFP × analizör iletimi). Doğruluk ~%10–20.

## Yüklenme
Yalıtkan numunede pozitif yük birikir → tepeler yüksek BE'ye kayar. **Nötrleştirici (flood gun)** + C 1s = 284.8 eV referansı.

## Analizör
Yarı küresel analizör (CHA): elektronlar sabit geçiş enerjisine (E_p) yavaşlatılır → ΔE = E_p·(w/2R0). Düşük E_p: yüksek çözünürlük, düşük sinyal.
Algılama: MCP/channeltron dizisi. Monokromatik Al Kα (kuvars kristal Bragg yansıması) çizgi genişliğini 0.85 eV'den ~0.3 eV'ye indirir, uyduları kaldırır.
""",
    components=[("X-ışını kaynağı (monokromatik Al Kα)", "Rowland çemberi kuvars monokromatör; spot 30–400 µm."),
                ("Yarı küresel enerji analizörü (CHA)", "Elektrostatik yarıküreler; geçiş enerjisi çözünürlüğü belirler."),
                ("Elektrostatik lens sistemi", "Fotoelektronları toplar ve yavaşlatır; analiz alanı ve açısı."),
                ("Dedektör (MCP + delay-line / channeltron)", "Elektron sayımı; ölü zaman düzeltmesi."),
                ("UHV odası (< 10⁻⁹ mbar)", "Yüzey kontaminasyonunu ve elektron saçılmasını önler; iyon + TSP pompası."),
                ("Yük nötrleştirici (düşük enerjili e⁻ + Ar⁺)", "Yalıtkanlarda yüklenmeyi dengeler."),
                ("İyon tabancası (Ar⁺ monatomik / Ar küme GCIB)", "Yüzey temizliği ve derinlik profili; küme iyonlar organikler ve oksitlerde daha az hasar."),
                ("Yükleme kilidi (load lock)", "Ana odayı havalandırmadan numune transferi.")],
    manual=r"""
# XPS — Kullanım
1. Numuneyi iletken bant/klips ile tutucuya monte edin (yalıtkanlar için nötrleştirici gerekli). Eldivensiz dokunmayın (C, Na kontaminasyonu).
2. Load-lock'ta pompalayın (< 10⁻⁶ mbar), ana odaya transfer (< 10⁻⁸ mbar).
3. Numune yüksekliğini (z) sinyal maksimuma göre ayarlayın (eucentric).
4. **Genel tarama** (0–1100 eV, E_p = 100–160 eV, 1 eV adım) → elementleri tanımlayın.
5. **Yüksek çözünürlük** bölgeleri (E_p = 20 eV, 0.1 eV adım, çok tarama) → kimyasal durumlar.
6. Gerekirse Ar⁺ aşındırma ile derinlik profili (aşındırma hızı Ta2O5 standardıyla kalibre).
7. Analiz: C 1s = 284.8 eV yük düzeltmesi → Shirley arka planı → tepe fiti (GL hat şekli, spin-yörünge kısıtları).
""",
    troubleshooting=[("Tepeler beklenenden yüksek BE'de ve geniş", "Yüklenme.", "Nötrleştiriciyi açın/ayarlayın; iletken bant; ince Au kaplama referansı."),
                     ("Büyük C ve O sinyali", "Adventif karbon/su kontaminasyonu.", "Hafif Ar⁺ temizliği (dikkat: oksitleri indirger!) veya küme iyon."),
                     ("Oksit tepesi aşındırma sonrası metal oldu", "Ar⁺ ile tercihli püskürtme/indirgeme (Ta2O5 → TaOx).", "Küme iyon (GCIB) veya düşük enerjili iyon; ARXPS ile tahribatsız analiz."),
                     ("Sinyal düşük", "Numune yüksekliği yanlış, kaynak gücü düşük.", "z ayarı; spot ve güç ayarı."),
                     ("Vakum kötü", "Gaz çıkışı yapan numune (polimer, gözenekli).", "Load-lock'ta uzun pompalama; numune pişirme (bake).")],
    limits=["Analiz derinliği ~5–10 nm; algılama sınırı ~0.1–1 at.%.", "H ve He algılanamaz.", "Enerji çözünürlüğü ~0.3–0.5 eV (mono Al Kα).",
            "Uzamsal çözünürlük ~10–30 µm (görüntüleme XPS ~3 µm)."],
    safety=["X-ışını ve yüksek gerilim; interlock'lar.", "UHV: viewport'lara darbe yok; havalandırma sadece kuru N2 ile."],
    maintenance=["Analizör enerji ölçeği kalibrasyonu: Au 4f7/2 = 83.96, Ag 3d5/2 = 368.21, Cu 2p3/2 = 932.62 eV (ISO 15472).",
                 "Kaynak anot ömrü; iyon tabancası filaman değişimi.", "Periyodik sistem pişirmesi (bakeout)."],
    references=["J. F. Moulder et al., 'Handbook of X-ray Photoelectron Spectroscopy' (Physical Electronics)",
                "D. A. Shirley, Phys. Rev. B 5, 4709 (1972)", "NIST XPS Database (srdata.nist.gov/xps)", "M. P. Seah & W. A. Dench, SIA 1, 2 (1979) — IMFP"],
    measurements=[xps],
))


# =============================================================================
# SEM / EDX
# =============================================================================
XLINES = {"C": [(0.277, 1.0)], "N": [(0.392, 1.0)], "O": [(0.525, 1.0)], "Mg": [(1.254, 1.0)], "Al": [(1.487, 1.0)], "Si": [(1.740, 1.0)],
          "Ti": [(4.511, 1.0), (4.932, 0.15), (0.452, 0.3)], "Cr": [(5.415, 1.0), (5.947, 0.15)], "Fe": [(6.404, 1.0), (7.058, 0.15), (0.705, 0.2)],
          "Co": [(6.930, 1.0), (7.649, 0.15), (0.776, 0.2)], "Ni": [(7.478, 1.0), (8.265, 0.15), (0.851, 0.2)],
          "Cu": [(8.048, 1.0), (8.905, 0.15), (0.930, 0.3)], "Ga": [(9.251, 1.0), (1.098, 0.4)], "Ru": [(2.558, 1.0), (2.683, 0.4)],
          "Ta": [(1.710, 1.0), (8.146, 0.5)], "W": [(1.775, 1.0), (8.398, 0.5)], "Pt": [(2.048, 1.0), (9.442, 0.5)], "Au": [(2.123, 1.0), (9.713, 0.5)]}
EDGE = {"C": 0.284, "N": 0.41, "O": 0.543, "Mg": 1.305, "Al": 1.56, "Si": 1.839, "Ti": 4.966, "Cr": 5.989, "Fe": 7.112, "Co": 7.709,
        "Ni": 8.333, "Cu": 8.979, "Ga": 10.37, "Ru": 2.84, "Ta": 1.735, "W": 1.81, "Pt": 2.12, "Au": 2.2}
ZN = {"C": 6, "N": 7, "O": 8, "Mg": 12, "Al": 13, "Si": 14, "Ti": 22, "Cr": 24, "Fe": 26, "Co": 27, "Ni": 28, "Cu": 29, "Ga": 31, "Ru": 44,
      "Ta": 73, "W": 74, "Pt": 78, "Au": 79}


def _edx(E, p, ctx):
    comp = {}
    for part in p["comp"].split(","):
        if ":" in part:
            k, v = part.split(":")
            if k.strip() in XLINES:
                comp[k.strip()] = float(v)
    tot = sum(comp.values()) or 1
    Zbar = sum(ZN[k] * v / tot for k, v in comp.items())
    E0 = p["kV"]
    brems = p["beam"] * Zbar * max(E0 - E, 0) / max(E, 0.05) * 0.02
    absn = math.exp(-0.25 / max(E, 0.05) ** 3) if E > 0 else 0  # düşük enerjide pencere/öz-soğurma
    I = brems * absn
    F = 0.115 * 3.8e-3
    noise_fw = math.sqrt(max(0.127**2 - 2.355**2 * F * 5.895, 0))
    fwhm = math.sqrt(noise_fw**2 + 2.355**2 * F * E)
    for el, frac in comp.items():
        U = E0 / EDGE[el]
        if U <= 1:
            continue
        ion = (U - 1) ** 1.67  # aşırı gerilim
        for (El, rel) in XLINES[el]:
            I += p["beam"] * 300 * frac / tot * rel * ion * ph.gauss(E, El, fwhm / 2.355) * absn
    I *= p["live"]
    c = ctx["rng"].poisson(max(I, 0))
    return {"counts": float(c)}


def _edx_an(d, p):
    E, c = d["E"], d["counts"]
    pk, _ = signal.find_peaks(np.convolve(c, np.ones(5) / 5, "same"), prominence=max(np.max(c) * 0.02, 20), distance=8)
    out = []
    for i in pk[:20]:
        best = None
        for el, ls in XLINES.items():
            for (El, rel) in ls:
                if abs(El - E[i]) < 0.06 and (best is None or abs(El - E[i]) < best[1]):
                    best = (el, abs(El - E[i]), El)
        out.append(f"  {E[i]:.3f} keV → {best[0] + f' ({best[2]:.3f})' if best else '?'}")
    R = 0.0276 * 60 * p["kV"] ** 1.67 / (30**0.89 * 8.0)
    return ("Karakteristik tepeler:\n" + "\n".join(out) +
            f"\nUyarma hacmi (Kanaya–Okayama, Z~30, ρ~8 g/cm³): R ≈ {R:.2f} µm → ince filmlerde alt tabaka sinyali karışır; düşük kV kullanın.\n"
            "Çakışmalar: Ta Mα/Si Kα (1.71/1.74), W Mα/Si Kα, Ti Lα/N Kα, Pt Mα/Zr Lα — dikkatli tanımlayın.\n"
            "Aşırı gerilim U = E0/E_kenar ≥ 1.5–2 olmalı; ZAF düzeltmesi (atom no, soğurma, floresans) nicel analiz için şart.")


edx = Measurement(
    "edx", "EDX spektrumu",
    "Elektron demeti ile uyarılan karakteristik X-ışınları (SDD dedektörü); element tanımlama ve yarı-nicel bileşim.",
    [P("E0_", "Min. enerji", 0.1, "keV", group="Tarama"), P("E1_", "Maks. enerji", 12.0, "keV", group="Tarama"), p_points(2048, 8192),
     P("kV", "Hızlandırma gerilimi", 15.0, "kV", min=0.5, max=30, group="Demet"), P("beam", "Demet akımı", 1.0, "nA", min=0.001, max=100, group="Demet"),
     P("live", "Canlı süre", 60.0, "s", group="Dedektör"),
     P("comp", "Bileşim (element:oran)", "Si:40,O:30,Co:10,Pt:10,Ta:10", group="Numune modeli")],
    Ch("E", "Enerji", "keV"), [Ch("counts", "Sayım", "")],
    lambda p: np.linspace(p["E0_"], p["E1_"], int(p["points"])), _edx, None, _edx_an, plot_y=["counts"], logy=False, point_delay=0.0003)


def _range(E0, p, ctx):
    rho, Z, A = {"Si": (2.33, 14, 28.09), "Al": (2.70, 13, 26.98), "Fe": (7.87, 26, 55.85), "Cu": (8.96, 29, 63.55), "Au": (19.3, 79, 196.97),
                 "PMMA": (1.18, 3.6, 6.67), "Pt": (21.45, 78, 195.08)}[p["mat"]]
    R = 0.0276 * A * E0 ** 1.67 / (Z ** 0.89 * rho)
    eta = -0.0254 + 0.016 * Z - 1.86e-4 * Z**2 + 8.3e-7 * Z**3  # geri saçılma katsayısı
    dl = 1.226 / math.sqrt(E0 * 1e3 * (1 + 0.978e-6 * E0 * 1e3)) * 1e-9 * 1e9  # nm
    return {"R": R, "eta": eta, "lam": dl * 1e3}


sem_range = Measurement(
    "range", "Etkileşim hacmi ve kV seçimi",
    "Kanaya–Okayama elektron menzili, geri saçılma katsayısı ve de Broglie dalga boyunun hızlandırma gerilimine bağımlılığı.",
    [P("k0", "Min. kV", 0.5, "kV", min=0.1, group="Tarama"), P("k1", "Maks. kV", 30.0, "kV", group="Tarama"), p_points(60, 500),
     P("mat", "Malzeme", "Si", choices=["Si", "Al", "Fe", "Cu", "Au", "Pt", "PMMA"], group="Numune modeli")],
    Ch("kV", "Hızlandırma gerilimi", "kV"), [Ch("R", "Menzil", "µm"), Ch("eta", "Geri saçılma katsayısı η", ""), Ch("lam", "e⁻ dalga boyu", "pm")],
    lambda p: np.linspace(p["k0"], p["k1"], int(p["points"])), _range, None,
    lambda d, p: f"{p['mat']}: 1 kV'de R = {np.interp(1, d['kV'], d['R']) * 1e3:.0f} nm, 5 kV'de {np.interp(5, d['kV'], d['R']) * 1e3:.0f} nm, 20 kV'de {np.interp(20, d['kV'], d['R']):.2f} µm. "
                 "Yüzey detayı için düşük kV; EDX için U ≥ 2 sağlayacak kV.", plot_y=["R"], logy=True)

register(Instrument(
    key="sem", name="SEM / EDX (Taramalı Elektron Mikroskobu)", icon="🔬", categories=["karakterizasyon"],
    models="Zeiss GeminiSEM / Sigma, Thermo Fisher Apreo / Helios (FIB-SEM), JEOL JSM-IT800, Hitachi SU; Oxford Instruments Ultim Max EDX",
    summary="Nanometre çözünürlüklü yüzey görüntüleme (SE, BSE), element analizi (EDX), kristal yönelimi (EBSD); EBL sistemlerinin temeli.",
    physics=r"""
# SEM — Fizik

## Elektron optiği
Alan emisyon tabancası (Schottky ZrO/W) parlak, dar enerji yayılımlı (~0.5 eV) demet üretir. Elektromanyetik lensler (Lorentz kuvveti; odak uzaklığı ∝ E/B²)
demeti nm spota küçültür. Çözünürlüğü sınırlayan aberasyonlar: küresel (C_s α³), renk (C_c α ΔE/E), kırınım (0.61λ/α), kaynak boyutu.
λ(20 kV) = 8.6 pm — sınır kırınım değil aberasyonlardır.

## Numune–demet etkileşimi
- **İkincil elektronlar (SE, < 50 eV)**: kaçış derinliği ~1–10 nm → topografi kontrastı (kenar etkisi, eğim). Everhart–Thornley veya lens içi (InLens) dedektör.
- **Geri saçılan elektronlar (BSE)**: η(Z) atom numarasıyla artar → kompozisyon kontrastı; kanal kontrastı (kristal yönelim).
- **Karakteristik X-ışınları (EDX)**: Moseley yasası √ν ∝ (Z − σ). SDD dedektörü çözünürlüğü Mn Kα'da ~125–130 eV (Fano sınırı).
- **Etkileşim hacmi**: Kanaya–Okayama R = 0.0276 A E^1.67 / (Z^0.89 ρ) µm. Si'de 20 kV → ~4 µm (EDX uzamsal çözünürlüğü bu kadar kötü!).
- **Şarjlanma**: yalıtkanlarda; düşük kV (yük dengesi E2 noktası), Au/C kaplama veya düşük vakum (VP) modu.

## EBSD
Kikuchi desenlerinden kristal yönelimi; numune 70° eğik.
""",
    components=[("Elektron tabancası (Schottky FEG)", "Parlaklık ve kararlılık; UHV gerektirir (~10⁻⁹ mbar)."),
                ("Kondenser ve objektif lensler", "Demet akımı ve spot boyutu; çalışma mesafesi (WD) çözünürlüğü etkiler."),
                ("Tarama bobinleri", "Demeti raster tarar; büyütme = ekran/tarama alanı."),
                ("Stigmatör ve açıklık (aperture)", "Astigmatizma düzeltmesi; açıklık akım ve derinlik keskinliği."),
                ("SE (ETD, InLens) ve BSE dedektörleri", "Topografi ve kompozisyon kontrastı."),
                ("EDX (SDD) dedektörü", "Peltier soğutmalı silisyum sürüklenme dedektörü."),
                ("Numune tablası (5 eksen)", "x, y, z, eğim, dönme; eucentric yükseklik."),
                ("Vakum sistemi", "Turbo + iyon pompaları; load-lock.")],
    manual=r"""
# SEM — Kullanım
1. Numuneyi iletken bant/karbon bant ile stub'a monte edin; yalıtkansa kaplama (Au/Pd 5 nm veya C).
2. Odayı havalandırıp yükleyin, pompalayın. Yüksek gerilimi açın (yüzey: 1–5 kV, EDX: 10–20 kV).
3. Düşük büyütmede numuneyi bulun; WD ayarı (~4–10 mm), odak.
4. Yüksek büyütmede **odak → stigmatör x/y → açıklık hizası (wobble)** döngüsü.
5. Görüntü: tarama hızı/integrasyon (gürültü vs şarj/drift), parlaklık/kontrast.
6. EDX: canlı süre, ölü zaman %20–40; nokta/çizgi/harita.
7. Kapanış: HV kapalı, tabla ev konumu, havalandır → numuneyi çıkar → pompala.
""",
    troubleshooting=[("Görüntü parlak lekeler/kayıyor", "Şarjlanma.", "kV'yi düşürün, kaplama yapın, hızlı tarama + çerçeve ortalaması, VP modu."),
                     ("Keskin odak bulunamıyor", "Astigmatizma, açıklık hizasız, kirli açıklık.", "Stigmatör + wobble ile açıklık hizası; açıklık değişimi."),
                     ("Görüntüde karbon birikimi (koyu kare)", "Hidrokarbon kontaminasyonu.", "Plazma temizleme (numune ve oda); eldiven; uzun süre aynı yerde kalmayın."),
                     ("EDX tepeleri yanlış/kayık", "Enerji kalibrasyonu, yüksek ölü zaman (pile-up).", "Cu/Co standardı ile kalibrasyon; akımı düşürün.")],
    limits=["Çözünürlük ~0.8–1.5 nm (FEG, 15 kV), ~1.5–3 nm (1 kV).", "Gerilim 0.02–30 kV; akım pA–100 nA.", "EDX: Be (veya B) ve üzeri elementler; uzamsal çözünürlük ~µm (bulk)."],
    safety=["X-ışını sızıntısı yoktur (kapalı oda) ancak kapak modifikasyonu yapmayın.", "Kaplama cihazında Ar ve yüksek gerilim.", "Nanotozlar ve toksik numunelerde maske."],
    maintenance=["Açıklık değişimi/temizliği.", "Filaman/emisyon izleme (FEG ömrü ~yıllar).", "Plazma temizleyici ile oda temizliği."],
    references=["J. I. Goldstein et al., 'Scanning Electron Microscopy and X-Ray Microanalysis', 4. baskı (Springer, 2018)",
                "K. Kanaya & S. Okayama, J. Phys. D 5, 43 (1972)"],
    measurements=[edx, sem_range],
))


# =============================================================================
# AFM / MFM
# =============================================================================
def _afm_line(x, p, ctx):
    rng = ctx["rng"]
    st = ctx["state"]
    if "grains" not in st:
        n = 60
        st["grains"] = (rng.uniform(p["x0"], p["x1"], n), rng.normal(0, p["rq"], n), rng.uniform(0.02, 0.1, n))
    gx, gh, gw = st["grains"]
    z = float(np.sum(gh * np.exp(-((x - gx) / gw) ** 2)))
    if p["step"] > 0 and x > (p["x0"] + p["x1"]) / 2:
        z += p["step"]
    z += p["tilt"] * x
    # uç konvolüsyonu (basit: yükseklik farkını uç yarıçapına göre yumuşat) — yaklaşık
    z_meas = z + ph.noise(ctx, p["znoise"])
    return {"z": z_meas, "z_true": z}


def _afm_an(d, p):
    x, z = d["x"], d["z"]
    c = np.polyfit(x, z, 1)
    zf = z - np.polyval(c, x)
    out = [f"Düzlem (tilt) düzeltmesi: eğim = {c[0]:.3f} nm/µm"]
    if p["step"] > 0:
        mid = (p["x0"] + p["x1"]) / 2
        L = (x < mid - 0.1 * (p["x1"] - p["x0"]))
        R = (x > mid + 0.1 * (p["x1"] - p["x0"]))
        # basamaklı numunede eğimi iki taraftan ortak fit
        A = np.vstack([x, (x > mid).astype(float), np.ones_like(x)]).T
        cc, *_ = np.linalg.lstsq(A, z, rcond=None)
        out.append(f"Basamak yüksekliği = {cc[1]:.3f} nm (model {p['step']} nm)")
        zf = z - (cc[0] * x + cc[1] * (x > mid) + cc[2])
    out.append(f"Ra = {np.mean(np.abs(zf - zf.mean())):.3f} nm, Rq (RMS) = {np.std(zf):.3f} nm, Rz (tepe-çukur) = {np.ptp(zf):.2f} nm")
    return "\n".join(out)


afm_line = Measurement(
    "topo", "Topografi çizgi taraması + pürüzlülük",
    "Tapping (amplitüd modülasyonu) modunda yükseklik profili; eğim düzeltme, basamak yüksekliği, Ra/Rq.",
    [P("x0", "Başlangıç", 0.0, "µm", group="Tarama"), P("x1", "Bitiş", 5.0, "µm", max=100, group="Tarama"), p_points(512, 4096),
     P("rate", "Tarama hızı", 1.0, "Hz", min=0.05, max=10, group="Tarama"), P("setpoint", "Amplitüd set noktası", 0.8, "A/A0", min=0.1, max=0.99, group="Geri besleme"),
     P("rq", "Tane yüksekliği (RMS)", 0.4, "nm", group="Numune modeli"), P("step", "Basamak yüksekliği (0=yok)", 10.0, "nm", group="Numune modeli"),
     P("tilt", "Numune eğimi", 2.0, "nm/µm", group="Numune modeli"), P("znoise", "z gürültüsü", 0.05, "nm", group="Simülasyon")],
    Ch("x", "Konum", "µm"), [Ch("z", "Yükseklik", "nm"), Ch("z_true", "Gerçek yükseklik", "nm")],
    lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), _afm_line, None, _afm_an, plot_y=["z"])


def _fd(z, p, ctx):
    st = ctx["state"]
    k, R, E = p["k"], p["R"], p["E"] * 1e9
    approach = ctx["dir"] < 0
    F_adh = 4 * math.pi * R * 1e-9 * p["gamma"] * 1e-3  # DMT adezyon (N)
    if z >= 0:  # temas yok
        F = -p["H"] * 1e-20 * R * 1e-9 / (6 * max(z, 0.3) ** 2 * 1e-18) if approach else (-F_adh if st.get("stuck") else 0.0)
        if not approach and st.get("stuck") and k * z * 1e-9 > F_adh:
            st["stuck"] = False
            F = 0.0
    else:
        d = -z * 1e-9
        Estar = E / (1 - 0.3**2)
        F = 4 / 3 * Estar * math.sqrt(R * 1e-9) * d**1.5 - F_adh
        st["stuck"] = True
    defl = F / k
    return {"F": F * 1e9 + ph.noise(ctx, 0.02), "defl": defl * 1e9}


afm_fd = Measurement(
    "force", "Kuvvet–mesafe eğrisi (yaklaşma/geri çekme)",
    "Piezo z ile uç numuneye yaklaştırılıp geri çekilir; Hertz/DMT ile Young modülü ve adezyon kuvveti.",
    [P("zmax", "Yaklaşma başlangıcı", 20.0, "nm", group="Tarama"), P("zmin", "Maks. girinti", -5.0, "nm", group="Tarama"), p_points(400),
     P("k", "Yay sabiti", 2.0, "N/m", group="Kantilever", tip="Termal tune (eşbölüşüm: ½k⟨z²⟩ = ½k_BT) ile kalibre edin."),
     P("R", "Uç yarıçapı", 10.0, "nm", group="Kantilever"), P("E", "Numune Young modülü", 2.0, "GPa", group="Numune modeli"),
     P("gamma", "Yüzey enerjisi", 50.0, "mJ/m²", group="Numune modeli"), P("H", "Hamaker sabiti", 10.0, "×10⁻²⁰ J", group="Numune modeli")],
    Ch("z", "Uç–numune mesafesi", "nm"), [Ch("F", "Kuvvet", "nN"), Ch("defl", "Kantilever sapması", "nm")],
    lambda p: np.concatenate([np.linspace(p["zmax"], p["zmin"], int(p["points"]) // 2), np.linspace(p["zmin"], p["zmax"], int(p["points"]) // 2)]),
    _fd, None, lambda d, p: f"Adezyon kuvveti (geri çekmede min F) = {-np.min(d['F']):.2f} nN (DMT: 4πRγ = {4 * math.pi * p['R'] * p['gamma'] * 1e-3:.2f} nN)",
    plot_y=["F"])


def _tune(f, p, ctx):
    w, w0, Q = f, p["f0"], p["Q"]
    A = p["A0"] / math.sqrt((1 - (w / w0) ** 2) ** 2 + (w / (w0 * Q)) ** 2)
    phs = math.degrees(math.atan2(w / (w0 * Q), 1 - (w / w0) ** 2))
    return {"A": A + ph.noise(ctx, 0.002 * p["A0"] * Q), "phase": phs}


afm_tune = Measurement(
    "tune", "Kantilever rezonans ayarı (tune)",
    "Piezo ile kantilever sürülür, genlik ve faz frekansa karşı ölçülür; f0 ve Q.",
    [P("fa", "Min. frekans", 250.0, "kHz", group="Tarama"), P("fb", "Maks. frekans", 350.0, "kHz", group="Tarama"), p_points(800),
     P("f0", "Rezonans frekansı", 300.0, "kHz", group="Kantilever"), P("Q", "Kalite faktörü (havada)", 400.0, "", group="Kantilever",
       tip="Havada ~100–600, vakumda ~10⁴, sıvıda ~1–10."), P("A0", "Sürüş genliği", 0.05, "nm", group="Kantilever")],
    Ch("f", "Frekans", "kHz"), [Ch("A", "Genlik", "nm"), Ch("phase", "Faz", "°")],
    lambda p: np.linspace(p["fa"], p["fb"], int(p["points"])), _tune, None,
    lambda d, p: (lambda r: f"f0 = {r[0]:.3f} kHz, Q = f0/FWHM = {r[0] / (2 * r[1]):.0f}. Tapping sürüşü f0'ın biraz altında (%−5 genlik) seçilir.")(fit_lorentz(d["f"], d["A"])),
    plot_y=["A"])

afm_mfm = Measurement("mfm", "MFM (lift modu) faz taraması",
                      "Topografi + kaldırma yüksekliğinde manyetik kuvvet gradyanı (faz kayması).",
                      [P("x0", "Başlangıç", 0.0, "µm", group="Tarama"), P("x1", "Bitiş", 5.0, "µm", group="Tarama"), p_points(512),
                       P("lift", "Kaldırma yüksekliği", 0.03, "µm", min=0.005, group="Tarama"), P("T", "Sıcaklık", 300.0, "K", group="Ortam"),
                       P("period", "Domen periyodu", 0.3, "µm", group="Numune modeli"), P("sharp", "Duvar keskinliği", 3.0, "", group="Numune modeli"),
                       P("amp", "Faz genliği", 2.0, "°", group="Numune modeli"), P("rough", "Pürüzlülük", 1.0, "nm", group="Numune modeli"), p_noise(0.03)],
                      Ch("x", "Konum", "µm"), [Ch("phase", "MFM fazı", "°"), Ch("topo", "Topografi", "nm")],
                      lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), _mfm_model, None, _mfm_analyze, plot_y=["phase"])

register(Instrument(
    key="afm", name="AFM / MFM (Atomik Kuvvet Mikroskobu)", icon="📐", categories=["karakterizasyon", "metroloji"],
    models="Bruker Dimension Icon / FastScan, Park Systems NX10/NX20, Asylum Research Cypher/MFP-3D, NT-MDT",
    summary="Sub-nm dikey çözünürlüklü topografi, pürüzlülük, basamak yüksekliği, mekanik özellikler (kuvvet eğrileri), manyetik (MFM) ve elektriksel (KPFM, C-AFM) haritalar.",
    physics=r"""
# AFM — Fizik
Keskin uçlu esnek kantilever (k = 0.1–50 N/m) yüzey kuvvetleriyle eğilir; lazer + 4 kadranlı fotodiyot (optik kaldıraç) sapmayı pm düzeyinde ölçer.
Piezo tarayıcı ve **geri besleme döngüsü** (PID) seçilen sinyali (sapma veya genlik) sabit tutar; z piezosu gerilimi = topografi.

## Modlar
- **Kontak**: sapma sabit (sabit kuvvet). Sürtünme (LFM) ölçülebilir; yumuşak numunelerde hasar.
- **Tapping / amplitüd modülasyonu (AM)**: kantilever rezonansa yakın sürülür; etkileşimle genlik azalır (set noktası A/A0). Faz kontrastı enerji kaybını (malzeme farkı) gösterir.
- **Frekans modülasyonu (FM, nc-AFM)**: rezonans kayması Δf ≈ −(f0/2k)∂F/∂z; vakumda atomik çözünürlük (qPlus).
- **PeakForce / kuvvet hacmi**: her pikselde kuvvet eğrisi → modül, adezyon haritası.
- **MFM**: manyetik kaplı uç, lift modunda Δφ ∝ −∂F_z/∂z = −µ0 m ∂²H_z/∂z².
- **KPFM**: yüzey potansiyeli (iş fonksiyonu farkı) — AC bias ile elektrostatik kuvveti sıfırlayan DC gerilim.

## Kuvvetler
Van der Waals F = −HR/(6z²), Hertz temas F = (4/3)E*√R δ^{3/2}, DMT adezyon F_adh = 4πRγ, kılcal (nem) kuvvetler.
Kalibrasyon: optik kaldıraç duyarlılığı (sert yüzeyde kuvvet eğrisi eğimi, nm/V) ve **termal tune** ile k (eşbölüşüm: k = k_BT/⟨z²⟩).

## Görüntü artefaktları
Uç konvolüsyonu (genişlik ≈ 2√(2Rh)), piezo histerezisi ve sürünmesi (creep), termal drift, geri besleme kazancı (gölgeleme/salınım), uç çoklu temas (çift görüntü).
""",
    components=[("Kantilever + uç (Si, Si3N4, Co/Cr kaplı MFM)", "k ve f0 moda göre seçilir; uç yarıçapı 2–20 nm."),
                ("Lazer + 4 kadranlı fotodiyot", "Optik kaldıraç; dikey (topografi) ve yanal (sürtünme) sinyal."),
                ("Piezo tarayıcı (tüp veya esnek-yataklı)", "x-y tarama, z geri besleme; kapalı döngü sensörlerle doğrusallık."),
                ("Kontrolcü (DSP + PID + lock-in)", "Genlik/faz algılama ve geri besleme."),
                ("Titreşim ve akustik izolasyon", "Aktif masa + akustik kabin; sub-nm gürültü için şart."),
                ("Optik mikroskop", "Uç–numune hizalama.")],
    manual="1. Kantileveri takın, lazeri uç ucuna hizalayın, fotodiyotu sıfırlayın (SUM max, sapma 0). 2. Tune: f0 ve Q; sürüş genliği. 3. Yaklaşma (engage), set noktası ~0.8. 4. Kazançları (I, P) ayarlayın: trace/retrace üst üste binmeli. 5. Tarama boyutu, çözünürlük, hız (büyük alanda yavaş). 6. Görüntü işleme: düzlem/çizgi düzeltme (polinom), sonra analiz.",
    troubleshooting=[("Trace ve retrace farklı", "Geri besleme yetersiz, hız yüksek.", "I kazancını artırın, tarama hızını düşürün."),
                     ("Görüntüde tekrar eden desen (çift uç)", "Uç kırık/kirli.", "Ucu değiştirin; tip characterizer ile kontrol."),
                     ("Görüntüde çizgiler (streaks)", "Uç yüzeyden parçacık topluyor.", "Set noktasını düşürün (daha hafif), temiz numune."),
                     ("Görüntü kayıyor", "Termal drift, piezo creep.", "Isıl dengeye bekleyin, kapalı döngü tarayıcı.")],
    limits=["Tarama alanı ~90×90 µm, z aralığı ~5–15 µm.", "Dikey gürültü ~30–50 pm (iyi izolasyonla).", "Lateral çözünürlük uç yarıçapına bağlı (~nm)."],
    safety=["Lazer sınıfı 2/3R — lazer noktasına doğrudan bakmayın.", "Piezo yüksek gerilim (~150–400 V) kabloları."],
    references=["F. J. Giessibl, Rev. Mod. Phys. 75, 949 (2003)", "R. García & R. Pérez, Surf. Sci. Rep. 47, 197 (2002)"],
    measurements=[afm_line, afm_tune, afm_fd, afm_mfm],
))
