"""PPMS, VSM (oda sıcaklığı + düşük sıcaklık + fırın) ve SQUID-MPMS."""
import math

import numpy as np

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import mh_loop, rt_sweep, rh_sweep, angle_sweep, iv_sweep, p_noise, p_points, linfit, loop_analysis


# ---------------------------------------------------------------------------
# Sıcaklığa bağlı histerezis: Hc(T) ve Ms(T)
# ---------------------------------------------------------------------------
def with_temperature(meas, T_default=300.0, Tlo=1.8, Thi=400.0, Tc_default=900.0, TB_default=1200.0):
    meas.params += [
        P("T", "Numune sıcaklığı", T_default, "K", min=Tlo, max=Thi, group="Ortam"),
        P("Tc", "Curie sıcaklığı (model)", Tc_default, "K", min=1.0, group="Numune modeli"),
        P("TB", "Bloklanma sıcaklığı / Hc→0 (model)", TB_default, "K", min=1.0, group="Numune modeli",
          tip="Néel–Brown: Hc(T) = Hc0·[1 − (T/T_B)^½]"),
    ]
    orig_setup = meas.setup

    def setup(p, ctx):
        T = p["T"]
        ms = max(1 - (T / p["Tc"]) ** 1.5, 0.0) ** 0.5 if T < p["Tc"] else 0.0  # Bloch + ortalama alan yaklaşık
        p["amp"] = p["amp"] * ms
        p["Hc"] = p["Hc"] * max(1 - math.sqrt(min(T / p["TB"], 1.0)), 0.0) + 1e-6
        p["inter"] = p["inter"] * max(1 - math.sqrt(min(T / p["TB"], 1.0)), 0.05)
        if T >= p["Tc"]:
            p["chi"] = p["chi"] + 1e-8 / max(T - p["Tc"] + 1, 1)  # Curie–Weiss paramanyetik bölge
        orig_setup(p, ctx)
    meas.setup = setup
    return meas


# ---------------------------------------------------------------------------
# M(T): ZFC / FC, Curie–Weiss, ferromanyet
# ---------------------------------------------------------------------------
MT_MODELS = ["Süperparamanyetik nanoparçacık (ZFC/FC)", "Ferromanyet (Curie geçişi)", "Curie–Weiss paramanyet",
             "Antiferromanyet (Néel)", "Süperiletken (Meissner, diyamanyetik)"]


def mt_measure(Tlo=1.8, Thi=400.0):
    params = [
        P("T_start", "Başlangıç T", Tlo + 3, "K", min=Tlo, max=Thi, group="Tarama"),
        P("T_end", "Bitiş T", min(300.0, Thi), "K", min=Tlo, max=Thi, group="Tarama"), p_points(300),
        P("H", "Ölçüm alanı", 100.0, "Oe", group="Ortam"),
        P("protocol", "Protokol", "ZFC", choices=["ZFC", "FC (soğutma alanında)", "FCW (FC sonrası ısıtırken)"], group="Ortam",
          tip="ZFC: alansız soğut, alanı aç, ısıtarak ölç. FC: alan altında soğutarak ölç."),
        P("model", "Numune modeli", MT_MODELS[0], choices=MT_MODELS, group="Numune modeli"),
        P("Ms", "Doyum momenti", 1e-3, "emu", group="Numune modeli"),
        P("Tc", "Tc / T_N / θ_CW / ortalama T_B", 80.0, "K", group="Numune modeli"),
        P("sigma", "Hacim dağılımı σ_ln (nanoparçacık)", 0.4, "", min=0.01, max=2, group="Numune modeli"),
        P("dia", "Diyamanyetik arka plan (tutucu)", -1e-9, "emu/Oe", group="Numune modeli"), p_noise(0.003)]

    def sweep(p):
        return np.linspace(p["T_start"], p["T_end"], int(p["points"]))

    def setup(p, ctx):
        # log-normal hacim → bloklanma sıcaklık dağılımı
        tb = p["Tc"] * np.exp(ctx["rng"].normal(0, p["sigma"], 600))
        ctx["state"]["tb"] = tb

    def model(T, p, ctx):
        mdl = p["model"]
        H = p["H"]
        if mdl.startswith("Süperparamanyetik"):
            tb = ctx["state"]["tb"]
            mu_kT = 25 * tb / max(T, 0.1) * (H / 2000)  # µH/kT ∝ V/T  (T_B ∝ V)
            Lv = np.array([ph.langevin(x) if x < 50 else 1 - 1 / x for x in mu_kT])
            unblocked = T > tb
            if p["protocol"] == "ZFC":
                m = np.mean(np.where(unblocked, Lv, 0.0) * tb) / np.mean(tb)
            else:
                Lb = np.array([ph.langevin(25 * (H / 2000)) for _ in tb])
                m = np.mean(np.where(unblocked, Lv, Lb) * tb) / np.mean(tb)
            M = p["Ms"] * m
        elif mdl.startswith("Ferromanyet"):
            t = T / p["Tc"]
            M = p["Ms"] * (max(1 - t**2, 0) ** 0.36 if t < 1 else 0.02 / (t - 0.99))
            if p["protocol"] == "ZFC" and t < 0.6:
                M *= 0.5 + 0.5 * t / 0.6
        elif mdl.startswith("Curie"):
            # χ = C/(T − θ_CW); burada θ_CW = Tc parametresi (negatif → antiferromanyetik etkileşim)
            M = p["Ms"] * 10 * H / 1e4 / max(T - p["Tc"], 0.5)
        elif mdl.startswith("Antiferro"):
            TN = p["Tc"]
            chi_par = 1 / (T + TN) if T > TN else (1 / (2 * TN)) * (T / TN) ** 2 + 0.5 / (2 * TN)
            M = p["Ms"] * 50 * chi_par * H / 1e4
        else:  # süperiletken
            frac = 1 - ph.sc_transition(T, p["Tc"], 0.3)
            M = -p["Ms"] * frac * (H / 100) if p["protocol"] == "ZFC" else -0.25 * p["Ms"] * frac * (H / 100)
        M += p["dia"] * H + ph.noise(ctx, p["noise"] * p["Ms"])
        return {"M": M, "chi": M / H if H else 0.0, "invchi": H / M if M else float("nan")}

    def analyze(d, p):
        T, M = d["T"], d["M"]
        out = []
        if p["model"].startswith("Süperparamanyetik") and p["protocol"] == "ZFC":
            k = int(np.argmax(M))
            out.append(f"ZFC tepe sıcaklığı T_max ≈ {T[k]:.1f} K  (ortalama T_B ≈ T_max/1.5–2)")
            out.append("K_eff·V = 25 k_B T_B (τ_m = 100 s, τ0 = 10⁻⁹ s) → anizotropi sabiti tahmini.")
        dM = np.gradient(M, T)
        k = int(np.argmin(dM))
        out.append(f"En dik düşüş (dM/dT min) T ≈ {T[k]:.2f} K  → Tc/T_N/T_B göstergesi")
        hi = T > 0.7 * np.max(T)
        if p["model"].startswith("Curie") and hi.sum() > 5:
            m, c, r2 = linfit(T[hi], d["invchi"][hi])
            out.append(f"1/χ doğrusal fit: θ_CW = {-c / m:.2f} K, C = {1 / m:.4g} emu·K/Oe (R²={r2:.4f})")
        return "\n".join(out)

    return Measurement("mt", "M(T) — ZFC / FC / Curie–Weiss", "Sabit alanda sıcaklık taraması ile manyetik moment.",
                       params, Ch("T", "Sıcaklık", "K"),
                       [Ch("M", "Manyetik moment", "emu"), Ch("chi", "M/H", "emu/Oe"), Ch("invchi", "H/M", "Oe/emu")],
                       sweep, model, setup, analyze, plot_y=["M"])


# ---------------------------------------------------------------------------
# AC alınganlık χ'(T), χ''(T)
# ---------------------------------------------------------------------------
def acms_measure():
    params = [P("T_start", "Başlangıç T", 2.0, "K", min=1.8, group="Tarama"), P("T_end", "Bitiş T", 50.0, "K", group="Tarama"),
              p_points(250), P("Hac", "AC alan genliği", 10.0, "Oe", min=0.1, max=17, group="AC"),
              P("f", "Frekans", 1000.0, "Hz", min=10, max=10000, group="AC",
                tip="Spin camında frekans arttıkça tepe yukarı kayar (Vogel–Fulcher). Süperiletkende kayma yok."),
              P("Hdc", "DC alan", 0.0, "Oe", group="Ortam"),
              P("model", "Numune modeli", "Süperiletken", choices=["Süperiletken", "Spin camı", "Ferromanyet (Hopkinson tepesi)"], group="Numune modeli"),
              P("Tc", "Tc / T_f0", 9.2, "K", group="Numune modeli"), P("V", "Numune hacmi", 1e-3, "cm³", group="Numune modeli"), p_noise(0.003)]

    def model(T, p, ctx):
        mdl = p["model"]
        if mdl == "Süperiletken":
            Tc = p["Tc"] * (1 - (p["Hdc"] / 1e5))
            x = (T - Tc) / (0.02 * Tc + 0.002 * p["Hac"])
            chi1 = -(1 / (4 * math.pi)) * 0.5 * (1 - math.tanh(x))
            chi2 = 0.04 * math.exp(-x**2) * (p["Hac"] / 10) ** 0.5
        elif mdl == "Spin camı":
            Tf = p["Tc"] + 0.5 / max(math.log(1e12 / p["f"]), 1) * p["Tc"] * 0.3
            chi1 = 0.01 / (1 + ((T - Tf) / (0.12 * Tf)) ** 2) + 0.004 * Tf / max(T, 1)
            chi2 = 0.001 * math.exp(-((T - 0.95 * Tf) / (0.08 * Tf)) ** 2)
        else:
            chi1 = 0.05 * T / p["Tc"] / (1 + math.exp((T - p["Tc"]) / (0.02 * p["Tc"])))
            chi2 = 0.003 * math.exp(-((T - p["Tc"]) / (0.03 * p["Tc"])) ** 2)
        m1 = chi1 * p["V"] * p["Hac"] + ph.noise(ctx, p["noise"] * 1e-3 * p["V"] * p["Hac"])
        m2 = chi2 * p["V"] * p["Hac"] + ph.noise(ctx, p["noise"] * 1e-3 * p["V"] * p["Hac"])
        return {"m1": m1, "m2": m2, "chi1": m1 / (p["V"] * p["Hac"]), "chi2": m2 / (p["V"] * p["Hac"])}

    def analyze(d, p):
        T = d["T"]
        k = int(np.argmax(d["chi2"]))
        out = [f"χ'' tepe sıcaklığı = {T[k]:.3f} K"]
        if p["model"] == "Süperiletken":
            c = d["chi1"]
            full = np.min(c)
            out.append(f"Tam perdeleme χ'·4π = {full * 4 * math.pi:.3f} (−1 = tam Meissner; demanyetizasyon düzeltmesi gerekebilir)")
            k2 = np.where(c < 0.1 * full)[0]
            if len(k2):
                out.append(f"Başlangıç Tc (χ' %10) ≈ {T[k2].max():.3f} K")
        else:
            out.append("Spin camı testi: farklı f'lerde tepe kayması δT_f = ΔT_f/(T_f Δlog f) ~ 0.005–0.05 (kanonik spin camı).")
        return "\n".join(out)

    return Measurement("acms", "AC alınganlık χ'(T), χ''(T)", "Küçük AC alanla tersinir (χ') ve kayıp (χ'') bileşenler.",
                       params, Ch("T", "Sıcaklık", "K"),
                       [Ch("m1", "m' (eş fazlı)", "emu"), Ch("m2", "m'' (kayıp)", "emu"), Ch("chi1", "χ'", "emu/cm³Oe"), Ch("chi2", "χ''", "emu/cm³Oe")],
                       lambda p: np.linspace(p["T_start"], p["T_end"], int(p["points"])), model, None, analyze, plot_y=["chi1", "chi2"])


# ---------------------------------------------------------------------------
# Isı sığası (relaksasyon yöntemi)
# ---------------------------------------------------------------------------
def heatcap_measure():
    params = [P("T_start", "Başlangıç T", 2.0, "K", min=0.35, group="Tarama"), P("T_end", "Bitiş T", 30.0, "K", max=400, group="Tarama"),
              p_points(120, 2000), P("rise", "Sıcaklık yükselmesi ΔT/T", 2.0, "%", min=0.5, max=5, group="Ölçüm",
                                     tip="Relaksasyon darbesinde numune sıcaklığı artışı; %1–3 tipik."),
              P("n_mol", "Numune miktarı", 1e-4, "mol", group="Numune modeli"),
              P("gamma", "Sommerfeld katsayısı γ", 1.0, "mJ/mol·K²", group="Numune modeli"),
              P("thetaD", "Debye sıcaklığı", 300.0, "K", group="Numune modeli"),
              P("natoms", "Formül başına atom", 1, "", min=1, group="Numune modeli"),
              P("Tc", "Süperiletken Tc (0=yok)", 0.0, "K", min=0, group="Numune modeli"),
              P("schottky", "Schottky seviye aralığı Δ (0=yok)", 0.0, "K", min=0, group="Numune modeli"),
              P("addenda", "Platform+gres (addenda) C", 1e-7, "J/K", group="Numune modeli"), p_noise(0.005)]

    def model(T, p, ctx):
        g = p["gamma"] * 1e-3
        Cel = g * T
        if p["Tc"] > 0 and T < p["Tc"]:
            # BCS: Tc'de sıçrama C_es = 2.43 γTc, düşük T'de üstel ~exp(−Δ0/kT), Δ0 = 1.764 kTc
            Cel = 2.43 * g * p["Tc"] * math.exp(-1.764 * (p["Tc"] / T - 1))
        Cph = ph.debye_cv(T, p["thetaD"], p["natoms"])
        Cs = 0.0
        if p["schottky"] > 0:
            x = p["schottky"] / T
            Cs = 8.314 * x**2 * math.exp(x) / (1 + math.exp(x)) ** 2
        Cmol = (Cel + Cph + Cs) * (1 + ph.noise(ctx, p["noise"]))
        tau = (Cmol * p["n_mol"] + p["addenda"]) / (1e-6 * T)  # K_w ∝ T
        return {"C": Cmol, "CT": Cmol / T * 1e3, "T2": T**2, "tau": tau}

    def analyze(d, p):
        T, CT = d["T"], d["CT"]
        m = T < min(0.05 * p["thetaD"], 8)
        if p["Tc"] > 0:
            m &= T > 1.2 * p["Tc"]
        out = []
        if m.sum() > 4:
            b, gm, r2 = linfit(T[m] ** 2, CT[m])
            thd = (12 * math.pi**4 * p["natoms"] * 8.314 / (5 * b * 1e-3)) ** (1 / 3) if b > 0 else float("nan")
            out.append(f"Düşük T fit: C/T = γ + βT² → γ = {gm:.4g} mJ/mol·K², β = {b:.4g} mJ/mol·K⁴ (R²={r2:.4f})")
            out.append(f"Θ_D = (12π⁴ n R / 5β)^(1/3) = {thd:.1f} K")
        if p["Tc"] > 0:
            k = int(np.argmax(np.gradient(d["C"], T) * (T > 0.5 * p["Tc"])))
            out.append(f"Süperiletken sıçrama ≈ {T[k]:.3f} K; BCS: ΔC/(γTc) = 1.43")
        return "\n".join(out) or "Fit için düşük sıcaklık verisi yetersiz."

    return Measurement("hc", "Isı sığası C(T) (relaksasyon)", "Termal relaksasyon (2τ) yöntemi ile özgül ısı.", params,
                       Ch("T", "Sıcaklık", "K"),
                       [Ch("C", "Isı sığası", "J/mol·K"), Ch("CT", "C/T", "mJ/mol·K²"), Ch("T2", "T²", "K²"), Ch("tau", "Relaksasyon süresi", "s")],
                       lambda p: np.geomspace(p["T_start"], p["T_end"], int(p["points"])), model, None, analyze, plot_y=["C"])


# ---------------------------------------------------------------------------
# Tork magnetometrisi
# ---------------------------------------------------------------------------
def torque_measure():
    params = [P("H", "Alan", 10000.0, "Oe", group="Tarama"), P("a0", "Başlangıç açısı", 0.0, "°", group="Tarama"),
              P("a1", "Bitiş açısı", 360.0, "°", group="Tarama"), p_points(361),
              P("K", "Tek eksenli anizotropi K", 1e6, "erg/cm³", group="Numune modeli"),
              P("Ms", "Ms", 1400.0, "emu/cm³", group="Numune modeli"), P("V", "Hacim", 1e-9, "cm³", group="Numune modeli"), p_noise(0.003)]

    def setup(p, ctx):
        HK = 2 * p["K"] / p["Ms"]
        ctx["state"]["sw"] = ph.StonerWohlfarth(HK, 0.0, p["a0"])

    def model(a, p, ctx):
        th = ctx["state"]["sw"].theta(p["H"], a)
        tau = p["Ms"] * p["V"] * p["H"] * math.sin(th - math.radians(a))
        return {"tau": tau + ph.noise(ctx, p["noise"] * p["K"] * p["V"]), "thM": math.degrees(th)}

    def analyze(d, p):
        a = np.radians(d["angle"])
        A = np.vstack([np.sin(2 * a), np.cos(2 * a), np.ones_like(a)]).T
        c, *_ = np.linalg.lstsq(A, d["tau"], rcond=None)
        Keff = math.hypot(c[0], c[1]) / p["V"]
        return (f"τ(θ) ≈ {c[0]:.4g}·sin2θ + {c[1]:.4g}·cos2θ  → K_eff ≈ {Keff:.4g} erg/cm³ (yüksek alan limitinde K)\n"
                "Not: H < H_K iken M alanı takip etmez; testere dişi şekli ve histerezis görülür (dönme histerezisi).")

    return Measurement("torque", "Tork magnetometrisi τ(θ)", "Piezorezistif kantilever ile τ = m × B; manyetik anizotropi.",
                       params, Ch("angle", "Alan açısı", "°"), [Ch("tau", "Tork", "dyn·cm"), Ch("thM", "M açısı", "°")],
                       lambda p: np.linspace(p["a0"], p["a1"], int(p["points"])), model, setup, analyze, plot_y=["tau"])


ppms_vsm = with_temperature(mh_loop("vsm_mh", "VSM M–H döngüsü", Hmax=20000.0, Hlimit=90000.0, amp=1e-3, Hc=200.0,
                                   description="VSM opsiyonu: numune 40 Hz'de titreştirilir, algılama bobinlerinde indüklenen EMF ölçülür.",
                                   chi_default=-2e-10),
                            T_default=10.0, Tlo=1.8, Thi=400.0)

register(Instrument(
    key="ppms", name="PPMS (Quantum Design) — ETO, VSM, ACMS, Isı Sığası, Tork", icon="🧊",
    categories=["olcum", "kriyo"],
    models="Quantum Design PPMS DynaCool (9/14 T), PPMS Evercool, VersaLab (3 T)",
    summary=("Fiziksel Özellik Ölçüm Sistemi: 1.8–400 K (He-3 ile 0.35 K, dilüsyon ile 50 mK), ±9/14 T süperiletken mıknatıs. "
             "Elektriksel transport (ETO/DC direnç), VSM, AC alınganlık (ACMS-II), ısı sığası, tork magnetometrisi, döndürücü."),
    physics=r"""
# PPMS — Fizik ve Sistem Mimarisi

## 1. Kriyojenik yapı (DynaCool)
- **Darbe tüpü (pulse tube) kriyo-soğutucu**: Helyum gazının periyodik sıkıştırma/genleşmesi ile ~3 K. Hareketli soğuk parça yok → düşük titreşim.
- **Joule–Thomson / akış impedansı**: soğutulan He, iğne vanadan (impedans) genleşerek numune odasında 1.8 K'e iner. Sürekli çalışma 1.8 K'de mümkün.
- **Numune odası**: düşük basınçlı He takas gazı (~5–10 Torr) termal kontak sağlar. Isı sığası ve VSM gibi ölçümlerde **yüksek vakum** (cryopump) modu.
- **Süperiletken mıknatıs (NbTi)**: kalıcı mod değil, sürüş modunda (driven) çalışır. Kritik akım ve **quench** (ani normal duruma geçiş) sınırları vardır.

## 2. Süperiletken mıknatısta kalıntı alan (önemli!)
Mıknatıs büyük alana çıkıp sıfıra döndüğünde, NbTi filamanlarda **akı sabitlenmesi** nedeniyle **5–30 Oe kalıntı alan** kalır,
işareti son alan yönünün tersidir. Düşük alanlı ölçümlerde (ZFC, düşük koersiviteli numune) ciddi hata yaratır.
Çözüm: **Osilasyon modunda sıfırlama** (salınımlı azalan alan) veya "magnet reset" (quench ısıtıcı) + ultra-düşük alan opsiyonu ile kompanzasyon.
Pd referans numunesi ile kalıntı alan kalibrasyonu yapılır.

## 3. ETO / DC direnç
4-uçlu AC (ETO: 0.1 Hz–200 Hz, faz-duyarlı) veya DC akım tersleme. Puck üzerinde 3 kanal; Hall + Rxx eşzamanlı.

## 4. VSM opsiyonu
Numune, lineer motorla genlik ~2 mm, 40 Hz frekansta titreştirilir. Faraday: algılama bobinlerinde
**EMF = −dΦ/dt = m·G(z)·ω·A·cos ωt** (G: bobin geometri fonksiyonu). Lock-in ile algılanır. Duyarlılık ~10⁻⁶–10⁻⁷ emu.
Numune merkezleme (auto-tracking) kritiktir: merkez dışı numunede sinyal ve kalibrasyon hatalıdır.
**Moment birimleri**: 1 emu = 10⁻³ A·m². M (emu/cm³) = m/V; 4πM (G).

## 5. ACMS-II (AC alınganlık)
Küçük AC alan h_ac cos ωt; yanıt m(t) = χ' h cos ωt + χ'' h sin ωt.
- χ': perdeleme (Meissner) veya tersinir mıknatıslanma
- χ'': enerji kaybı (histerezis, girdap akımı, spin camı donması)
Süperiletken: χ' = −1/4π (cgs, demanyetizasyon düzeltmesi sonrası) → hacimsel süperiletken oranı.
**Spin camı**: χ' tepesi frekansa bağlı; Mydosh parametresi δT_f = ΔT_f/(T_f Δlog₁₀f). Vogel–Fulcher: f = f0 exp[−E_a/k(T_f − T0)].

## 6. Isı sığası (relaksasyon)
Numune, ince tellerle ısı banyosuna bağlı platformda (termal iletkenlik K_w). Isıtıcı darbesi P sonrası:
```
   C dT/dt = P − K_w (T − T_b)   →   T(t) = T_b + (P/K_w)(1 − e^{−t/τ}),   τ = C/K_w
```
Numune–platform kontağı kötü ise **2τ modeli** kullanılır. Ölçümden önce **addenda** (boş platform + Apiezon N gres) ölçülüp çıkarılır.
Analiz: C = γT + βT³ (+ Schottky, manyon, süperiletken sıçrama). Θ_D = (12π⁴nR/5β)^{1/3}. BCS: ΔC/γTc = 1.43.

## 7. Tork magnetometrisi
Piezorezistif kantilever (QD Tq-Mag): τ = m × B. Anizotropi enerjisi E(θ) için τ = −∂E/∂θ. Düzlem dışı anizotropi, de Haas–van Alphen
(dHvA) salınımları ve küçük kristallerde (µg) yüksek hassasiyet (~10⁻⁹ N·m).

## 8. Döndürücü (rotator)
Step motorla puck ekseni etrafında ±180°; açısal MR, AMR, Fermi yüzeyi ve anizotropi ölçümleri. Açı kalibrasyonu Hall sensörü ile yapılır.
""",
    components=[
        ("Darbe tüpü kriyo-soğutucu + He kompresörü", "Kuru (sıvı He gerektirmeyen) soğutma; kompresör su veya hava soğutmalı. Kompresör basıncı (statik/dinamik) izlenir."),
        ("Süperiletken mıknatıs (NbTi) + güç kaynağı", "±9/14 T; maks. tarama hızı ~100–200 Oe/s. Quench koruması diyot/rezistör ile."),
        ("Numune odası + takas gazı kontrolü", "He gazı ile termal kontak; flow/vent vanaları; yüksek vakum (cryopump) opsiyonu."),
        ("Sıcaklık kontrolü (platform + blok termometreleri)", "Cernox termometreler, iki ısıtıcı; 'Fast settle' / 'No overshoot' modları."),
        ("Puck (numune tutucu, 12 pin)", "Numuneyi bağlantı pedlerine taşır; puck kapağı radyasyon kalkanı görevindedir."),
        ("ETO modülü", "AC/DC akım kaynağı ve faz-duyarlı ölçüm; 2 kanal 4-uçlu."),
        ("VSM lineer motoru + algılama bobini (pick-up coil)", "40 Hz titreşim; birinci derece gradiyometre bobinleri."),
        ("ACMS-II bobin seti", "Sürücü bobin, karşılıklı (compensated) algılama bobinleri, kalibrasyon bobini."),
        ("Isı sığası puck'ı", "Safir platform, ısıtıcı ve termometre filmleri, 8 ince Au-Pd tel."),
        ("Döndürücü (rotator) ve tork kantileveri", "Açısal ölçümler; kantilever Wheatstone köprüsü ile okunur."),
        ("MultiVu yazılımı + sequence editörü", "Ölçüm dizileri; bu arayüz PyVISA/MultiPyVu ile entegre edilebilir."),
    ],
    manual=r"""
# PPMS — Kullanım Kılavuzu (DynaCool esas alınmıştır)

## Numune montajı
1. Puck'ı **ESD korumalı** zeminde, puck montaj istasyonunda hazırlayın. Numuneyi GE varnish veya Apiezon N ile yapıştırın.
2. Wire bond veya gümüş epoksi ile pin bağlantıları. Puck test istasyonunda (resistivity puck tester) kanal dirençlerini kontrol edin.
3. Alan yönünü not edin: puck düzlemi ⊥ alan (Hall geometrisi) standarttır; düzlem içi için yan montaj veya döndürücü.

## Yükleme
4. MultiVu'da **Vent** → kapak açılınca (300 K'de olduğundan emin olun) puck'ı yükleme çubuğu ile tabana yerleştirin, kilit pimlerine oturtun.
5. Çubuğu çıkarın, radyasyon tıpasını (baffle) takın, kapağı kapatın → **Purge/Seal** (3 kez pompala-doldur).
6. Sıcaklık ayarı: hedef T, hız (≤ 10 K/dk önerilir, 300→2 K arası ~1 saat).

## Mıknatıs
7. Alan ayarı: hedef, hız, **yaklaşım modu**: Linear / No overshoot / **Oscillate** (kalıntı alanı minimize etmek için sıfıra dönüşte).
8. Mıknatıs sıcaklığı veya "Magnet: Quench" durumu görülürse ölçümü durdurun, sistemin toparlanmasını bekleyin.

## Ölçümler
9. **ETO**: kanal seç, akım genliği, frekans (ör. 17.77 Hz), örnekleme süresi. Düşük T'de akımı azaltın.
10. **VSM**: VSM kafasını takın (oda sıcaklığında, vent sırasında). Numune çubuğunu (quartz/brass) yükleyin, *auto-touchdown* ve *centering* yapın.
11. **ACMS-II**: frekans, AC genlik; önce faz/kalibrasyon ölçümü.
12. **Isı sığası**: önce addenda (aynı gres miktarıyla boş platform), sonra numune. Yüksek vakum modu zorunlu.
13. Bu arayüzde dizi kurmak için: *Ortam değişkeni ayarla (T, H)* → *Bekle* → *Ölçüm* adımları veya *Parametre döngüsü*.

## Kapanış
14. Alanı **oscillate** ile 0'a, sıcaklığı 300 K'e getirin. Vent, puck'ı çıkarın, Purge/Seal ile odayı kapalı bırakın.
""",
    troubleshooting=[
        ("Sıcaklık 1.8 K'e inmiyor / dalgalanıyor", "Akış impedansı tıkanmış (buz/hava kontaminasyonu), kompresör sorunu, numune odasında hava.",
         "Purge/seal tekrarlayın; impedans ısıtıcısını çalıştırın (MultiVu 'Clear impedance'); kompresör basıncını kontrol edin."),
        ("Mıknatıs quench oldu", "Çok hızlı tarama, sıcak mıknatıs, soğutma sorunu.", "Mıknatıs sıcaklığı normale dönene kadar bekleyin; tarama hızını azaltın; tekrarlıyorsa QD servis."),
        ("Düşük alanda M(H) eğrisi kaymış/ZFC hatalı", "Süperiletken mıknatısta kalıntı (trapped) alan.", "Oscillate modunda sıfırlayın veya magnet reset; Pd standardı ile alanı kalibre edin."),
        ("VSM sinyali gürültülü/sıçramalı", "Numune merkezde değil, çubuk gevşek, titreşim.", "Auto-centering tekrar; çubuğu sıkın; titreşim izolasyonunu kontrol edin."),
        ("ETO: açık devre / 'compliance' hatası", "Puck pin teması, kopuk bağ.", "Puck tester ile kanalları ölçün; bağları yenileyin."),
        ("Isı sığası fitleri kötü (2τ fit hatası)", "Numune–platform teması zayıf, fazla gres, yüksek vakum yok.", "Gres miktarını azaltın, numuneyi bastırın, vakumu kontrol edin (< 0.01 mTorr)."),
        ("Puck sıkıştı / çıkmıyor", "Soğukken çıkarmaya çalışmak, buz.", "300 K'e ısıtın, vent sonrası nazikçe çıkarın; asla zorlamayın."),
    ],
    limits=[
        "Sıcaklık 1.8–400 K (He-3: 0.35 K; DR opsiyonu: 50 mK; VSM fırın: 1000 K).",
        "Alan ±9 T (14 T modeller); tarama hızı ≤ 200 Oe/s (yüksek alanda daha düşük).",
        "VSM: 10⁻⁶ emu duyarlılık; maks. moment ~40 emu; numune boyutu Ø < 6 mm.",
        "Isı sığası: numune 1–200 mg; ölçüm aralığı 1.8–400 K.",
        "Vent yalnızca 300 K civarında ve mıknatıs sıfırda yapılmalı.",
    ],
    safety=[
        "Mıknatıs yüksek alanda: 5 G çizgisi içinde kalp pili, manyetik takım yasak; ferromanyetik nesneler projektil olabilir.",
        "Quench sırasında He gazı tahliyesi olabilir (kuru sistemlerde sınırlı) — odanın havalandırması olmalı.",
        "Soğuk puck'a çıplak elle dokunmayın; nem yoğuşması ve kriyo yanığı.",
    ],
    maintenance=["Kompresör adsorber filtresini ~30.000 saatte değiştirin.", "Puck pinlerinin temizliği ve direnç testi.",
                 "Yıllık termometre kalibrasyon kontrolü (Pd/Ni standartları ile VSM moment kalibrasyonu)."],
    references=["Quantum Design PPMS DynaCool Hardware & Options Manuals", "J. C. Lashley et al., Cryogenics 43, 369 (2003) — relaksasyon ısı sığası",
                "J. A. Mydosh, 'Spin Glasses' (1993)", "QD Application Note 1500-011: 'Using PPMS Superconducting Magnets at Low Fields'"],
    measurements=[rt_sweep(Tmin=2.0, Tmax=300.0, Tlo=1.8, Thi=400.0), rh_sweep(Bmax=9.0, Blimit=14.0),
                  angle_sweep(Blimit=9.0), ppms_vsm, mt_measure(), acms_measure(), heatcap_measure(), torque_measure(),
                  iv_sweep()],
))


# =============================================================================
# VSM — oda sıcaklığı elektromıknatıs + düşük T kriyostat + fırın
# =============================================================================
def forc_measure():
    params = [P("Hsat", "Doyum alanı", 2000.0, "Oe", group="Tarama"), P("Hr_min", "En küçük dönüş alanı Hr", -300.0, "Oe", group="Tarama"),
              P("Hr_max", "En büyük dönüş alanı Hr", 300.0, "Oe", group="Tarama"), P("ncurves", "Eğri sayısı", 25, "", min=3, max=300, group="Tarama"),
              P("step", "Alan adımı", 15.0, "Oe", min=0.1, group="Tarama"),
              P("Hc", "Ortalama koersivite", 120.0, "Oe", group="Numune modeli"), P("spread", "σ_ln", 0.3, "", group="Numune modeli"),
              P("inter", "Etkileşim alanı dağılımı", 30.0, "Oe", group="Numune modeli"), P("amp", "Ms", 5e-3, "emu", group="Numune modeli"), p_noise(0.003)]

    def sweep(p):
        seq = []
        for Hr in np.linspace(p["Hr_max"], p["Hr_min"], int(p["ncurves"])):
            seq += list(np.arange(p["Hsat"], Hr, -p["step"] * 4))      # doyumdan Hr'ye hızlı dönüş
            seq += list(np.arange(Hr, p["Hsat"] + 1e-9, p["step"]))     # FORC kolu
        return np.array(seq)

    def setup(p, ctx):
        pr = ph.Preisach(p["Hc"], p["spread"], p["inter"], 4000, ctx["rng"], 1.0)
        pr.saturate(1)
        ctx["state"]["pr"] = pr
        ctx["state"]["Hr"] = None

    def model(H, p, ctx):
        st = ctx["state"]
        up = ctx["dir"] > 0
        if not up:
            st["Hr"] = H
        m = st["pr"](H)
        return {"M": p["amp"] * m + ph.noise(ctx, p["noise"] * p["amp"]), "Hr": st["Hr"] if st["Hr"] is not None else H,
                "branch": 1.0 if up else 0.0}

    def analyze(d, p):
        H, M, Hr, br = d["H"], d["M"], d["Hr"], d["branch"]
        # her FORC'un başlangıç noktası M(Hr): türevi anahtarlama alanı dağılımını (SFD) verir
        starts = np.where((np.diff(br) > 0))[0] + 1
        hr = H[starts]
        mr = M[starts]
        if len(hr) < 4:
            return "Yetersiz FORC eğrisi."
        o = np.argsort(hr)
        sfd = np.gradient(mr[o], hr[o])
        k = int(np.argmax(sfd))
        return (f"{len(hr)} FORC eğrisi kaydedildi.\n"
                f"Anahtarlama alanı dağılımı (dM(Hr)/dHr) tepe: H_sw ≈ {-hr[o][k]:.1f} Oe\n"
                "Tam FORC dağılımı: ρ(Hr,H) = −½ ∂²M/∂Hr∂H → (Hc,Hu) = ((H−Hr)/2,(H+Hr)/2) koordinatlarında çizin "
                "(FORCinel / doFORC yazılımları ile kaydedilen CSV doğrudan işlenebilir).")

    return Measurement("forc", "FORC (birinci dereceden dönüş eğrileri)",
                       "Doyumdan dönüş alanı Hr'ye inip tekrar doyuma çıkılarak eğri ailesi alınır; etkileşim ve koersivite dağılımı.",
                       params, Ch("H", "Alan", "Oe"), [Ch("M", "Moment", "emu"), Ch("Hr", "Dönüş alanı", "Oe"), Ch("branch", "Kol (1=FORC)", "")],
                       sweep, model, setup, analyze, plot_y=["M"], point_delay=0.001)


def angular_remanence():
    params = [P("a0", "Başlangıç açısı", 0.0, "°", group="Tarama"), P("a1", "Bitiş açısı", 360.0, "°", group="Tarama"), p_points(73, 1000),
              P("Hsat", "Doyurma alanı", 3000.0, "Oe", group="Ortam"), P("HK", "Anizotropi alanı", 300.0, "Oe", group="Numune modeli"),
              P("amp", "Ms", 1e-3, "emu", group="Numune modeli"), p_noise(0.005)]

    def model(a, p, ctx):
        sw = ph.StonerWohlfarth(p["HK"], 0.0, a)
        sw.theta(p["Hsat"], a)
        th = sw.theta(0.0, a)
        r = math.radians(a)
        mx = p["amp"] * math.cos(th - r)
        my = p["amp"] * math.sin(th - r)
        return {"Mr_par": mx + ph.noise(ctx, p["noise"] * p["amp"]), "Mr_perp": my + ph.noise(ctx, p["noise"] * p["amp"])}

    return Measurement("ang_rem", "Açısal remanans (vektör VSM)", "Her açıda doyur → alanı kaldır → paralel ve dik remanans bileşenleri.",
                       params, Ch("angle", "Açı", "°"), [Ch("Mr_par", "Mr ∥", "emu"), Ch("Mr_perp", "Mr ⟂", "emu")],
                       lambda p: np.linspace(p["a0"], p["a1"], int(p["points"])), model, None,
                       lambda d, p: f"Kolay eksen: Mr∥ maksimum açı ≈ {d['angle'][np.argmax(d['Mr_par'])]:.1f}°; Mr∥ ∝ |cos θ| (tek eksenli SW).",
                       plot_y=["Mr_par", "Mr_perp"])


vsm_rt = with_temperature(mh_loop("mh", "M–H histerezis döngüsü", Hmax=5000.0, Hlimit=30000.0, amp=2e-3, Hc=80.0,
                                  description="Elektromıknatıs ile alan taraması; titreşen numune ve algılama bobinleri.",
                                  chi_default=-5e-9), T_default=300.0, Tlo=4.2, Thi=1273.0)

register(Instrument(
    key="vsm", name="VSM — Titreşimli Numune Magnetometresi (oda T + düşük T + fırın)", icon="🧭",
    categories=["olcum", "kriyo"],
    models="Lake Shore 8600/7400 series VSM (elektromıknatıs ±2.2–3.1 T), opsiyon: kriyostat 4.2–475 K, fırın 300–1273 K; MicroSense EZ-VSM",
    summary=("Elektromıknatıslı VSM: mutlak manyetik moment (emu) ölçümü; M–H, M–T, FORC, açısal remanans. "
             "Oda sıcaklığında hızlı ve yüksek doğruluklu; kriyostat ile 4.2 K'e, fırınla 1000 °C'ye kadar."),
    physics=r"""
# VSM — Fizik

## 1. Ölçüm ilkesi (Foner, 1959)
Numune düzgün alanda sinüzoidal titreştirilir: z(t) = z0 + A sin ωt. Numunenin dipol alanının algılama bobinlerinden
geçen akısı zamanla değişir; Faraday yasası:
```
   ε(t) = −N dΦ/dt = m · G(r) · A ω cos ωt
```
G(r) bobin geometrisine bağlı duyarlılık fonksiyonudur; **eyer noktası (saddle point)** konumunda G, numune konumuna karşı
ikinci dereceden duyarsızdır → numune merkezleme bu noktaya yapılır. Lock-in ile ε'nin genliği ölçülür, kalibrasyon numunesi
(Ni küre, Pd silindir, YIG) ile emu'ya çevrilir.

## 2. Duyarlılık ve hatalar
- Duyarlılık: ~0.1–1 µemu (elektromıknatıs, 10 s ortalama). Gürültü kaynakları: titreşim kuplajı, mıknatıs akımı gürültüsü, sıcaklık driftleri.
- **Görüntü (image) etkisi**: elektromıknatısın demir kutupları numunenin görüntü dipolünü oluşturur → alana bağlı kalibrasyon; büyük alanda kutup doyumu ile değişir.
- **Numune şekli/boyutu**: kalibrasyon numunesinden farklı geometri → %1–5 hata (bobin geometri faktörü).
- **Demanyetizasyon**: ince film düzleme dik ölçümde H_int = H − 4πM·N, N≈1 → dik döngü eğik görünür; düzlem içi N≈0.
- **Arka plan**: alt tabaka (Si: diyamanyetik χ ≈ −1.8×10⁻⁷ emu/g·Oe ×kütle), tutucu, yapıştırıcı. Boş tutucuyu ayrıca ölçüp çıkarın.

## 3. Birimler
1 emu = 10⁻³ A·m²; Ms (emu/cm³) = m/(alan × kalınlık); 1 emu/cm³ = 10³ A/m; 4πMs (G) → µ0Ms (T) = 4πMs·10⁻⁴.
Py: Ms ≈ 800 emu/cm³, Co: 1400, Fe: 1714, YIG: 140.

## 4. FORC
Doyumdan bir Hr dönüş alanına inilip H ≥ Hr boyunca tekrar doyuma çıkılır. FORC dağılımı
ρ(Hr,H) = −½ ∂²M/∂Hr∂H, (Hc = (H−Hr)/2, Hu = (H+Hr)/2) koordinatlarında **Preisach dağılımına** karşılık gelir:
Hc ekseni koersivite dağılımı, Hu ekseni etkileşim alanı dağılımı. Kalıcı mıknatıs, kayıt ortamı ve nanoparçacıklarda
etkileşim/çekirdeklenme ayrımı yapar.

## 5. Yüksek ve düşük sıcaklık
Kriyostat (akışlı LHe/LN2 veya kapalı döngü) ile 4.2 K–475 K; **fırın** ile Ar ortamında 1273 K'e kadar → Curie sıcaklığı tayini
(M(T) eğrisinin dönüm noktası veya Arrott grafikleri M² vs H/M). Sıcaklık değiştikçe Hc(T) Néel–Brown: Hc = Hc0[1 − (T/T_B)^½].
""",
    components=[("Elektromıknatıs (ayarlanabilir kutup aralığı)", "Kutup aralığı ↓ → alan ↑ ama numune/kriyostat sığmaz. Su soğutmalı bobinler."),
                ("Bipolar güç kaynağı (±75 A tipik)", "Alanı sürer; kapalı döngü kontrol Hall probu ile."),
                ("Titreşim tahrik kafası (transducer)", "Hoparlör benzeri sürücü, 75–85 Hz, genlik ~1.5 mm; kapasitif referans ile genlik geri beslemesi."),
                ("Algılama (pick-up) bobinleri", "Kutup yüzlerine monte, ters sarımlı çiftler (gradiyometre) mıknatıs gürültüsünü bastırır."),
                ("Numune çubuğu ve tutucular", "Kuvars/PEEK/BN (fırın için); düşük ve iyi bilinen arka plan."),
                ("Gaussmetre (Hall probu)", "Kutup yüzünde alan ölçümü; düşük alan doğruluğu için ofset kalibrasyonu."),
                ("Kriyostat / fırın", "Kriyostatta He takas gazı; fırında Ar akışı (oksidasyonu önlemek için)."),
                ("Lock-in dedektör", "Titreşim referansına kilitli; moment sinyalini çıkarır.")],
    manual=r"""
# VSM — Kullanım
1. Soğutma suyunu açın, güç kaynağını açın; 30 dk ısınma (drift).
2. **Kalibrasyon**: Ni küre (ör. 6.92 emu @ 5 kOe, 298 K) ile moment kalibrasyonu; ölçülecek numuneye yakın geometrideki standart tercih edilir.
3. Boş tutucuyu ölçün (arka plan). Numuneyi tutucuya **non-manyetik** yapıştırıcı/teflon bant ile sabitleyin; açısını not edin.
4. Numuneyi takıp **merkezleme (saddle point)**: x, y, z eksenlerinde sinyal maks/min olacak noktaya getirin.
5. Ölçüm parametreleri: Hmax (doyumun 1.5–2 katı), adım (Hc yakınında küçük), ortalama süresi.
6. Arayüzde dizi: döngü, M–T için *Ortam değişkeni ayarla T* + *Bekle* + ölçüm. FORC için *FORC* ölçümünü seçin.
7. Sonrası: alanı sıfırla (gerekirse demanyetize), çubuğu çıkar, su soğutmasını 5 dk sonra kapat.
8. Analiz: arka plan eğimini çıkar → Ms hacmi ile normalize et (emu/cm³).
""",
    troubleshooting=[("Döngü kayık/asimetrik", "Numune merkezde değil, gaussmetre ofseti.", "Tekrar merkezleyin; probu sıfır alan odasında sıfırlayın."),
                     ("Büyük doğrusal eğim", "Alt tabaka diyamanyetizması / paramanyetik safsızlık.", "Yüksek alan eğimini çıkarın; boş alt tabaka ölçün."),
                     ("Gürültü yüksek", "Titreşim kuplajı (masa), gevşek çubuk, düşük ortalama.", "Çubuğu sıkın, masa izolasyonu, ortalama süresini artırın."),
                     ("Fırın ölçümünde numune oksitlendi", "Ar akışı yetersiz/sızıntı.", "Ar akışını ve sızdırmazlığı kontrol edin; Ta folyo oksijen tutucu."),
                     ("Moment kalibrasyonu tutarsız", "Numune boyutu standarttan çok farklı.", "Geometri düzeltme faktörü; benzer boyutlu standart kullanın.")],
    limits=["Alan: kutup aralığına göre ±1.5–3.1 T.", "Duyarlılık ~0.1–1 µemu.", "Kriyostat 4.2–475 K; fırın 1273 K (Ar ortamı).",
            "Numune boyutu genelde ≤ 5×5 mm (film)."],
    safety=["Elektromıknatıs saçak alanı; metal aletleri kutuplardan uzak tutun.", "Fırın sıcak: soğumadan numuneyi çıkarmayın.",
            "Su kaçağı olursa güç kaynağını derhal kapatın."],
    maintenance=["Ni standardı ile ayda bir kalibrasyon kontrolü.", "Titreşim kafası genlik kalibrasyonu.", "Soğutma suyu filtre kontrolü."],
    references=["S. Foner, Rev. Sci. Instrum. 30, 548 (1959)", "C. R. Pike et al., J. Appl. Phys. 85, 6660 (1999) — FORC",
                "Lake Shore 8600 Series VSM User Manual"],
    measurements=[vsm_rt, mt_measure(Tlo=4.2, Thi=1273.0), forc_measure(), angular_remanence()],
))


# =============================================================================
# SQUID-MPMS3
# =============================================================================
mpms_mh = with_temperature(mh_loop("mh", "M–H (DC/VSM modu)", Hmax=10000.0, Hlimit=70000.0, amp=1e-4, Hc=100.0,
                                   description="SQUID ile süperiletken mıknatısta moment ölçümü.", chi_default=-1e-10),
                           T_default=5.0, Tlo=1.8, Thi=400.0)

register(Instrument(
    key="mpms", name="SQUID Magnetometre (MPMS3)", icon="🌀", categories=["olcum", "kriyo"],
    models="Quantum Design MPMS3 (7 T), MPMS-XL; opsiyon: fırın (1000 K), He-3 (0.4 K), ultra düşük alan",
    summary="SQUID tabanlı en hassas DC magnetometri (~10⁻⁸ emu). Zayıf manyetik ince filmler, nanoparçacıklar, süperiletkenler, paramanyetler.",
    physics=r"""
# SQUID — Fizik

## Akı kuantumlaması ve Josephson etkisi
Süperiletken halka içindeki akı kuantumludur: Φ = nΦ0, **Φ0 = h/2e = 2.068×10⁻¹⁵ Wb**.
DC SQUID: iki Josephson eklemi içeren halka. Kritik akım akı ile periyodik modüle olur:
```
   Ic(Φ) = 2 I0 |cos(π Φ/Φ0)|
```
Sabit bias akımında SQUID gerilimi Φ0 periyotlu salınır. **Akı kilitli döngü (FLL)**: geri besleme bobini ile SQUID'deki akı sabit
tutulur, geri besleme akımı ölçülen akıyla orantılıdır → doğrusal ve geniş dinamik aralık.

## Akı transformatörü ve gradiyometre
Numune, SQUID'e doğrudan değil, süperiletken **algılama bobinleri** (2. derece gradiyometre: +1, −2, +1 sarım) ile bağlanır.
Düzgün alan ve düzgün gradyan iptal olur, sadece numune dipolü sinyal verir. Numune gradiyometreden geçirildiğinde (DC tarama)
SQUID gerilimi karakteristik bir dipol yanıt eğrisi çizer; buna dipol fit yapılarak moment bulunur.
**VSM modu (MPMS3)**: numune 14 Hz'de titreştirilir, lock-in → hızlı ve hassas (< 10⁻⁸ emu).

## Kritik tuzaklar
- **Kalıntı alan**: süperiletken mıknatısta 5–30 Oe; düşük alan ölçümlerinde Magnet Reset veya Oscillate modu (bkz. PPMS bölümü).
- **Numune tutucu arka planı**: çubuk (quartz/straw) ve yapıştırıcı (GE varnish, bant) küçük ama zayıf numunelerde baskın olabilir.
- **Dipol olmayan numune**: büyük numunelerde (>5 mm) dipol fit hatası; geometri düzeltme yazılımı (MPMS3 Sample Geometry Simulator).
- **Oksijen kontaminasyonu**: katı O2 antiferromanyetiktir (~43 K ve 54 K'de anomaliler) → purge yapılmazsa M(T)'de sahte tepeler!
""",
    components=[("DC SQUID + FLL elektroniği", "Akı → gerilim dönüştürücü; Φ0 altı çözünürlük."),
                ("2. derece gradiyometre algılama bobini", "Uzak kaynakları ve düzgün alanı iptal eder."),
                ("Süperiletken mıknatıs (7 T)", "Kalıntı alan ve quench sınırları; magnet reset ısıtıcısı."),
                ("Numune taşıma (lineer motor)", "DC taramada numuneyi bobinlerden geçirir; VSM modunda titreştirir."),
                ("SQUID kalkanı (süperiletken + µ-metal)", "Ortam alan gürültüsünü bastırır."),
                ("Sıcaklık kontrolü", "1.8–400 K; fırın opsiyonu 1000 K.")],
    manual="""
# MPMS3 — Kullanım
1. Numuneyi kuvars tutucu veya pipet (straw) içine yerleştirin; konumunu ölçüm çubuğundaki referanstan ölçün (66 mm offset gibi).
2. Vent → numune çubuğunu yerleştirin → **Purge** 3 kez (oksijeni uzaklaştırın!).
3. **Auto-tracking** / centering ölçümü. Moment düşükse VSM modu (genlik 2–5 mm, 14 Hz).
4. Düşük alan çalışması için önce **Magnet Reset** yapın; ZFC için alansız soğutun.
5. M–H: alan adımı, tarama hızı; M–T: ZFC → FC protokolleri, sıcaklık hızı ≤ 2 K/dk.
6. Analiz: boş tutucu arka planını çıkarın, kütle/hacim ile normalize edin.
""",
    troubleshooting=[("M(T)'de 40–55 K arası sahte tepeler", "Katı oksijen (hava sızıntısı).", "Purge tekrarlayın; numune odası sızıntı testi."),
                     ("Fit kalitesi (regression) düşük", "Numune merkezde değil, büyük numune.", "Yeniden merkezleme; geometri düzeltmesi."),
                     ("SQUID 'flux jump' / sıçramalar", "Hızlı alan değişimi, RF parazit.", "Alan değişiminden sonra bekleme, no-overshoot; RF kaynaklarını uzaklaştırın."),
                     ("Düşük alanda negatif/yanlış Hc", "Kalıntı mıknatıs alanı.", "Magnet reset; Pd standardı ile alan düzeltmesi.")],
    limits=["Duyarlılık ≤ 1×10⁻⁸ emu (VSM modu, H < 2500 Oe).", "Alan ±7 T; 1.8–400 K (fırın 1000 K).", "Numune çapı < 9 mm."],
    safety=["Yüksek alan mıknatısı: manyetik nesneler yasak.", "LHe dolumlu eski MPMS'lerde kriyojen güvenliği."],
    references=["J. Clarke & A. I. Braginski, 'The SQUID Handbook' (Wiley)", "M. Sawicki et al., Semicond. Sci. Technol. 26, 064006 (2011) — SQUID ile ince film tuzakları"],
    measurements=[mpms_mh, mt_measure(), acms_measure()],
))
