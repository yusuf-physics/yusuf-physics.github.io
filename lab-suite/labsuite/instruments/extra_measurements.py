"""Mevcut cihazlara eklenen eksik ölçümler (ROADMAP C10–C22)."""
import dataclasses
import math

import numpy as np
from scipy import optimize, special, signal

from ..core.model import Measurement, P, Ch
from ..core.registry import extend
from ..core import physics as ph
from .common import p_noise, p_points, linfit, fit_lorentz, loop_analysis, rt_sweep, time_process
from .microwave import vna_fmr, vna_res
from .growth import TARGETS, _sputter_rate

np_lin = lambda a, b, n: np.linspace(a, b, int(n))


# =============================================================================
# C10 — attoDRY RF çubuğu
# =============================================================================
rf_fmr = dataclasses.replace(vna_fmr, key="rf_fmr", name="[RF çubuğu] FMR alan taraması (düşük T, süperiletken mıknatıs)",
                             params=[dataclasses.replace(p) for p in vna_fmr.params])
rf_res = dataclasses.replace(vna_res, key="rf_res", name="[RF çubuğu] Süperiletken rezonatör S21 (1.65 K)",
                             params=[dataclasses.replace(p, default=1.7) if p.key == "T" else dataclasses.replace(p) for p in vna_res.params])
for prm in rf_res.params:
    if prm.key == "T":
        prm.max = 300.0
extend("attodry2100", [rf_fmr, rf_res], physics=r"""
## RF/mikrodalga çubuğu
Yarı rijit koaksiyel hatlar (CuNi/BeCu dış iletken, düşük ısı iletimi; 4 K'de NbTi süperiletken koaks seçeneği) numune tutucudaki CPW/PCB'ye bağlanır.
Kablo kaybı sıcaklıkla değişir → **soğukta yeniden kalibrasyon** veya rezonans dışı referansa normalize etme (ΔS21 = S21(H)/S21(H_ref)).
FMR için: 9 T solenoid düzleme dik geometride dik Kittel f = γ'(H − 4πM_eff) ölçülür; düzlem içi için atto3DR ile numune yatırılır.
Rezonatörler için 1.65 K, Nb (Tc 9.2 K) ve NbN/TiN için yeterli; Al (Tc 1.2 K) için dilution fridge gerekir.
""", troubleshooting=[("RF çubuğunda S21 sıcaklıkla kayıyor", "Koaks kablo kaybı ve faz sıcaklığa bağlı.", "Soğuk referans ölçüm; rezonans dışı normalizasyon; termal dengeyi bekleyin.")])


# =============================================================================
# C11 — Transport: van der Pauw, termal transport, USMR, 1/f gürültü
# =============================================================================
VDP_CONF = ["R12,34", "R34,12", "R21,43", "R43,21", "R23,41", "R41,23", "R32,14", "R14,32"]


def _vdp_setup(p, ctx):
    Rs, r = p["Rs"], p["aniso"]
    # R_A/R_B = r olacak şekilde van der Pauw denklemini sağlayan R_A, R_B
    f = lambda RA: math.exp(-math.pi * RA / Rs) + math.exp(-math.pi * RA / r / Rs) - 1
    RA = optimize.brentq(f, 1e-9 * Rs, 10 * Rs)
    ctx["state"]["R"] = [RA] * 4 + [RA / r] * 4


def _vdp(k, p, ctx):
    R = ctx["state"]["R"][int(k) - 1]
    off = p["emf"] / p["I"] * (1 if int(k) % 2 else -1)  # ters akımda işaret değiştiren termal EMF
    return {"R": R * (1 + ph.noise(ctx, p["noise"])) + off}


def _vdp_an(d, p):
    R = d["R"]
    RA = np.mean(R[:4])
    RB = np.mean(R[4:])
    f = lambda Rs: math.exp(-math.pi * RA / Rs) + math.exp(-math.pi * RB / Rs) - 1
    Rs = optimize.brentq(f, 1e-6 * (RA + RB), 100 * (RA + RB))
    rec = max(abs(R[0] - R[1]), abs(R[4] - R[5])) / RA * 100
    return (f"R_A = {RA:.5g} Ω (yatay ortalama), R_B = {RB:.5g} Ω (dikey ortalama), R_A/R_B = {RA / RB:.3f}\n"
            f"van der Pauw çözümü: exp(−πR_A/R_s) + exp(−πR_B/R_s) = 1 → R_s = {Rs:.5g} Ω/□ (model {p['Rs']})\n"
            f"ρ = R_s·t = {Rs * p['t'] * 1e-7:.4g} Ω·cm  (t = {p['t']} nm)\n"
            f"Karşılıklılık (reciprocity) hatası = {rec:.2f} % — >%5 ise kontak boyutu/yerleşimi veya homojensizlik sorunu.\n"
            "Ters akım çiftlerinin ortalaması termal EMF'yi iptal eder. R_A/R_B > 2 ise numune şekli/kontaklar simetrik değildir (veya malzeme anizotrop).")


vdp = Measurement(
    "vdp", "van der Pauw levha direnci (8 konfigürasyon)",
    "Kenardaki 4 kontakta 4 döngüsel konfigürasyon × 2 akım yönü; van der Pauw denklemiyle R_s ve ρ; karşılıklılık kontrolü.",
    [P("I", "Akım", 1e-4, "A", min=1e-10, max=0.1, group="Elektrik"), P("Rs", "Levha direnci (model)", 50.0, "Ω/□", min=1e-4, group="Numune modeli"),
     P("aniso", "R_A/R_B oranı (geometri/anizotropi)", 1.2, "", min=0.05, max=20, group="Numune modeli"),
     P("t", "Kalınlık", 20.0, "nm", group="Numune modeli"), P("emf", "Termal EMF", 2e-6, "V", group="Numune modeli"), p_noise(0.001)],
    Ch("conf", "Konfigürasyon no", ""), [Ch("R", "Direnç", "Ω")], lambda p: np.arange(1, 9), _vdp, _vdp_setup, _vdp_an, plot_y=["R"])


def _ane_setup(p, ctx):
    pr = ph.Preisach(p["Hc"], 0.2, 0.1 * p["Hc"], 2000, ctx["rng"], 1.0)
    pr.saturate(1)
    ctx["state"]["pr"] = pr


def _ane(H, p, ctx):
    m = ctx["state"]["pr"](H)
    dT = p["P"] * p["Rth"]  # K
    L = p["L"] * 1e-3
    grad = dT / (p["tsub"] * 1e-3)  # dikey gradyan ∇T (K/m), alt tabaka kalınlığı boyunca
    V_ane = p["Sane"] * 1e-6 * grad * L * m          # V = S_ANE·∇T·L·m
    V_nernst = p["N"] * 1e-9 * grad * L * H / 1e4   # sıradan Nernst ∝ B
    V_seeb = p["S"] * 1e-6 * p["dTx"]               # düzlem içi gradyandan Seebeck ofseti
    V = V_ane + V_nernst + V_seeb
    return {"V": V + ph.noise(ctx, p["vn"]), "m": m}


def _ane_an(d, p):
    H, V = d["H"], d["V"]
    s = loop_analysis(H, V, "Oe", "V")
    Vs = 0.5 * (np.max(V) - np.min(V))
    grad = p["P"] * p["Rth"] / (p["tsub"] * 1e-3)
    return (s + f"\nANE katsayısı: S_ANE = V/(∇T·L) ≈ {Vs / (grad * p['L'] * 1e-3) * 1e6:.3f} µV/K (model {p['Sane']})\n"
            "Spin Seebeck (YIG/Pt) ve ANE aynı simetriye sahiptir; ayırmak için yalıtkan ferromanyet (YIG) ya da Cu ara katmanı ile kontrol numunesi.\n"
            "V ∝ ısıtıcı gücü P (∝ I²) olduğunu farklı güçlerde doğrulayın — termal kökenin kanıtı.")


ane = Measurement(
    "ane_sse", "Anomal Nernst / spin Seebeck gerilimi V(H)",
    "Çip üstü ısıtıcı (veya Peltier) ile dik sıcaklık gradyanı ∇T oluşturulur; düzlem içi alanda ∇T × M yönünde gerilim ölçülür.",
    [P("Hmax", "Maks. alan", 500.0, "Oe", group="Tarama"), p_points(301), P("P", "Isıtıcı gücü", 50.0, "mW", min=0, group="Isıtma"),
     P("Rth", "Isıl direnç (numune üstü–alt)", 0.1, "K/mW", group="Isıtma"), P("tsub", "Alt tabaka kalınlığı", 0.5, "mm", group="Isıtma"),
     P("dTx", "İstenmeyen düzlem içi ΔT", 0.05, "K", group="Isıtma"), P("L", "Gerilim uçları aralığı", 2.0, "mm", group="Geometri"),
     P("Sane", "ANE katsayısı (model)", 0.5, "µV/K", group="Numune modeli"), P("N", "Sıradan Nernst", 1.0, "nV/(K·T)", group="Numune modeli"),
     P("S", "Seebeck katsayısı", 5.0, "µV/K", group="Numune modeli"), P("Hc", "Koersivite", 30.0, "Oe", group="Numune modeli"),
     P("vn", "Voltmetre gürültüsü", 5e-9, "V", group="Simülasyon")],
    Ch("H", "Alan", "Oe"), [Ch("V", "Termal gerilim", "V"), Ch("m", "m (model)", "")],
    lambda p: ph.sweep_loop(p["Hmax"], max(int(p["points"]) // 2, 2)), _ane, _ane_setup, _ane_an, plot_y=["V"])


def _seebeck(Pw, p, ctx):
    dT = Pw * p["Rth"]
    V = -p["S"] * 1e-6 * dT + p["Voff"]
    return {"dT": dT * (1 + ph.noise(ctx, 0.005)), "V": V + ph.noise(ctx, p["vn"])}


seebeck = Measurement(
    "seebeck", "Seebeck katsayısı (ΔT taraması)",
    "Isıtıcı gücü artırılır; iki termometre (veya termokupl) ΔT'yi, voltmetre termogerilimi ölçer: S = −ΔV/ΔT.",
    [P("P0", "Min. güç", 0.0, "mW", group="Tarama"), P("P1", "Maks. güç", 20.0, "mW", group="Tarama"), p_points(21, 200),
     P("Rth", "Isıl direnç", 0.25, "K/mW", group="Isıtma"), P("S", "Seebeck katsayısı (model)", -12.0, "µV/K", group="Numune modeli"),
     P("Voff", "Bağlantı ofseti", 3e-7, "V", group="Numune modeli"), P("vn", "Gürültü", 3e-9, "V", group="Simülasyon")],
    Ch("P", "Isıtıcı gücü", "mW"), [Ch("dT", "ΔT", "K"), Ch("V", "Termogerilim", "V")],
    lambda p: np_lin(p["P0"], p["P1"], p["points"]), _seebeck, None,
    lambda d, p: (lambda m: f"S = −dV/dΔT = {-m[0] * 1e6:.3f} µV/K (R²={m[2]:.5f}); bağlantı tellerinin (Cu, Au) mutlak S değeri eklenmeli: S_numune = S_ölçülen + S_tel.\n"
                  f"Mott formülü (metal): S = −(π²k_B²T/3e)·∂lnσ/∂E|E_F → S'nin işareti baskın taşıyıcı tipini verir.")(linfit(d["dT"], d["V"])),
    plot_y=["V"])


def _usmr_setup(p, ctx):
    pr = ph.Preisach(p["Hc"], 0.2, 0.1 * p["Hc"], 2000, ctx["rng"], 1.0)
    pr.saturate(1)
    ctx["state"]["pr"] = pr


def _usmr(H, p, ctx):
    my = ctx["state"]["pr"](H)
    J = p["I"] / (p["W"] * 1e-6 * p["t"] * 1e-9)
    dR = p["k"] * J / 1e11 * my  # ΔR ∝ J·m_y (USMR, tek yönlü)
    R0 = p["R0"] - p["dSMR"] * my**2
    Rp = R0 + dR / 2 + ph.noise(ctx, p["noise"] * p["R0"])
    Rm = R0 - dR / 2 + ph.noise(ctx, p["noise"] * p["R0"])
    return {"Rp": Rp, "Rm": Rm, "dR": Rp - Rm, "my": my}


usmr = Measurement(
    "usmr", "Tek yönlü spin Hall magnetodirenci (USMR)",
    "HM/FM çift katmanda direnç akım yönüne ve m_y'ye bağlı: R(+I) − R(−I) ∝ J·m_y. Ayrıca 2ω harmonik ölçümle de alınır.",
    [P("Hmax", "Maks. y-alanı", 300.0, "Oe", group="Tarama"), p_points(201), P("I", "Akım genliği", 3e-3, "A", group="Elektrik"),
     P("W", "Şerit genişliği", 10.0, "µm", group="Geometri"), P("t", "Toplam kalınlık", 8.0, "nm", group="Geometri"),
     P("R0", "Direnç", 500.0, "Ω", group="Numune modeli"), P("k", "USMR genliği (J=10¹¹ A/m²'de)", 0.05, "Ω", group="Numune modeli"),
     P("dSMR", "SMR", 0.3, "Ω", group="Numune modeli"), P("Hc", "Koersivite", 20.0, "Oe", group="Numune modeli"), p_noise(1e-6)],
    Ch("H", "Alan (y)", "Oe"), [Ch("Rp", "R(+I)", "Ω"), Ch("Rm", "R(−I)", "Ω"), Ch("dR", "ΔR = R(+I) − R(−I)", "Ω"), Ch("my", "m_y", "")],
    lambda p: ph.sweep_loop(p["Hmax"], max(int(p["points"]) // 2, 2)), _usmr, _usmr_setup,
    lambda d, p: (f"ΔR_USMR (doyum farkı) = {0.5 * (np.max(d['dR']) - np.min(d['dR'])) * 1e3:.3f} mΩ; ΔR/R = {0.5 * (np.max(d['dR']) - np.min(d['dR'])) / p['R0'] * 1e6:.2f} ppm\n"
                  "USMR ∝ J (doğrusal) → akımı iki katına çıkarıp ΔR'nin iki katına çıktığını doğrulayın; Joule kaynaklı termal (ANE) katkı da ∝ J'dir ve ayrılmalıdır."),
    plot_y=["dR"])


def _noise1f(f, p, ctx):
    V = p["I"] * p["R"]
    SJ = 4 * ph.kB * p["T"] * p["R"]
    Sh = p["alphaH"] * V**2 / (p["Nc"] * f ** p["gamma"])
    Samp = p["en"] ** 2 * (1 + p["fc_amp"] / f)
    S = SJ + Sh + Samp
    S *= ctx["rng"].chisquare(2 * p["navg"]) / (2 * p["navg"])
    return {"S": S, "SJ": SJ, "f_S": f * S}


def _noise_an(d, p):
    f, S = d["f"], d["S"]
    m = f < 0.1 * np.max(f)
    k, c, r2 = linfit(np.log10(f[m]), np.log10(S[m]))
    Sw = np.median(S[f > 0.5 * np.max(f)])
    V = p["I"] * p["R"]
    a_est = (10 ** c) * p["Nc"] / V**2
    return (f"Düşük frekans eğimi: S ∝ f^{k:.2f} (1/f gürültü için ≈ −1)\n"
            f"Beyaz taban ≈ {Sw:.3g} V²/Hz (Johnson 4k_BTR = {4 * ph.kB * p['T'] * p['R']:.3g})\n"
            f"Hooge parametresi tahmini α_H = S_V·N·f/V² ≈ {a_est:.3g} (model {p['alphaH']})\n"
            "Ölçüm notu: yükselteç gürültüsünü (I=0) ayrıca ölçüp çıkarın; çapraz korelasyon (iki kanal) yükselteç gürültüsünü bastırır.")


noise1f = Measurement(
    "noise", "Gerilim gürültü spektrumu (1/f, Hooge, Johnson)",
    "Sabit akımda numune geriliminin güç spektral yoğunluğu (FFT/dinamik sinyal analizörü): 1/f (Hooge) + Johnson + yükselteç.",
    [P("f0", "Min. frekans", 0.1, "Hz", min=1e-3, group="Tarama"), P("f1", "Maks. frekans", 10000.0, "Hz", group="Tarama"), p_points(200),
     P("navg", "Spektrum ortalaması", 50, "", min=1, group="Ölçüm"), P("I", "Akım", 1e-4, "A", group="Elektrik"),
     P("R", "Direnç", 1000.0, "Ω", group="Numune modeli"), P("T", "Sıcaklık", 300.0, "K", group="Numune modeli"),
     P("alphaH", "Hooge parametresi α_H", 2e-3, "", group="Numune modeli"), P("Nc", "Taşıyıcı sayısı N", 1e9, "", group="Numune modeli"),
     P("gamma", "Spektral üs γ", 1.0, "", min=0.5, max=2, group="Numune modeli"),
     P("en", "Yükselteç gürültüsü", 4e-9, "V/√Hz", group="Ölçüm"), P("fc_amp", "Yükselteç 1/f köşe frekansı", 10.0, "Hz", group="Ölçüm")],
    Ch("f", "Frekans", "Hz"), [Ch("S", "S_V", "V²/Hz"), Ch("SJ", "Johnson tabanı", "V²/Hz"), Ch("f_S", "f·S_V", "V²")],
    lambda p: np.geomspace(p["f0"], p["f1"], int(p["points"])), _noise1f, None, _noise_an, plot_y=["S", "SJ"], logy=True)

extend("transport", [vdp, ane, seebeck, usmr, noise1f], physics=r"""
## van der Pauw yöntemi
Herhangi bir şekilli, homojen, deliksiz, kenarına 4 küçük kontak yapılmış ince numunede: exp(−πR_A/R_s) + exp(−πR_B/R_s) = 1.
R_A = R_{12,34} (akım 1→2, gerilim 4–3), R_B = R_{23,41}. Karşılıklılık (R_{12,34} = R_{34,12}) ölçüm kalitesinin testidir. Hall için R_{13,24}(+B) − R_{13,24}(−B).

## Termal transport ve spin kalorikronik etkiler
- **Seebeck**: E = S∇T; açık devre gerilimi V = −S ΔT. Ölçülen S her zaman tel malzemesine görelidir.
- **Anomal Nernst (ANE)**: ferromanyette E_ANE = S_ANE (∇T × m) — dik ∇T, düzlem içi m → düzlem içi gerilim; histerezisli.
- **Spin Seebeck (SSE)**: manyetik yalıtkan (YIG) ısıl gradyanla magnon akımı → Pt'de ISHE gerilimi. ANE ile aynı geometri ve simetri.
- **Sıradan Nernst**: ∝ B, taşıyıcı hareketliliği yüksek yarımetallerde büyük (Bi).
## USMR
Tek yönlü spin Hall magnetodirenci (Avci 2015): spin birikimi σ ile m'nin paralel/antiparalel olmasına bağlı arayüz saçılması → R(+I) ≠ R(−I), ΔR ∝ J·(m·σ).
## Gürültü spektroskopisi
Hooge bağıntısı S_V/V² = α_H/(N f^γ). 1/f gürültü kusur ve tuzak dinamiğini, Johnson gürültüsü (4k_BTR) mutlak sıcaklığı verir.
Telgraf gürültüsü (RTN) tek tuzaklarda Lorentz spektrumu verir.
""", troubleshooting=[("Termal gerilim ölçümünde büyük ofset", "Termal EMF, düzlem içi istenmeyen ΔT.", "Alan tersleme ile antisimetrik bileşeni alın; ısıtıcı simetrisi."),
                      ("Gürültü spektrumunda 50 Hz ve harmonikleri", "Şebeke paraziti, toprak döngüsü.", "Pil ile beslenen ön yükselteç, Faraday kafesi, tek nokta toprak."),
                      ("van der Pauw R_A/R_B çok büyük", "Kontaklar kenarda değil/büyük, numune homojen değil.", "Kontakları köşelere küçük yapın; yonca (cloverleaf) geometrisi.")])


# =============================================================================
# C12 — Dilution: Hahn eko, okuma doğruluğu, JJ anahtarlama, rezonatör f(T)
# =============================================================================
def _echo(t, p, ctx):
    Pe = 0.5 + 0.5 * p["F"] * math.exp(-((t / p["T2E"]) ** p["beta"]))
    sh = int(p["shots"])
    return {"Pe": ctx["rng"].binomial(sh, min(max(Pe, 0), 1)) / sh}


def _echo_an(d, p):
    fun = lambda x, A, T, b: 0.5 + A * np.exp(-(x / T) ** b)
    popt, _ = optimize.curve_fit(fun, d["t"], d["Pe"], p0=[0.45, p["T2E"], 1.2], bounds=([0, 1e-3, 0.5], [1, 1e4, 3]))
    return (f"T2E (Hahn eko) = {popt[1]:.2f} µs, zarf üssü β = {popt[2]:.2f}\n"
            "β ≈ 1: Markov (beyaz) gürültü; β ≈ 2–3: düşük frekanslı (1/f) akı/şarj gürültüsü. T2E > T2* ise yavaş gürültü baskın.\n"
            "CPMG (N π darbe) ile dinamik ayrıştırma: T2(N) ∝ N^{γ/(1+γ)} → gürültü spektrumu üssü γ.")


echo = Measurement("echo", "Hahn eko (T2E)", "π/2 – τ/2 – π – τ/2 – π/2: yavaş faz gürültüsünü yeniden odaklar.",
                   [P("tmax", "Maks. toplam bekleme", 60.0, "µs", group="Tarama"), p_points(121), P("T2E", "T2E (model)", 25.0, "µs", group="Model"),
                    P("beta", "Zarf üssü", 1.5, "", min=0.5, max=3, group="Model"), P("F", "Kontrast", 0.9, "", group="Model"),
                    P("shots", "Atış sayısı", 2000, "", group="Ölçüm")],
                   Ch("t", "Toplam serbest evrim", "µs"), [Ch("Pe", "P(|0⟩) sonrası eko", "")], lambda p: np_lin(0, p["tmax"], p["points"]), _echo, None, _echo_an,
                   plot_y=["Pe"])


def _readout(Ival, p, ctx):
    s = 1.0
    sep = p["snr"] * s
    g0 = ph.gauss(Ival, 0, s)
    g1 = ph.gauss(Ival, sep, s)
    decay = 1 - math.exp(-p["tint"] / p["T1"])        # okuma sırasında |1⟩ → |0⟩ relaksasyonu
    n0 = (1 - p["pth"]) * g0 + p["pth"] * g1
    n1 = (1 - decay) * g1 + decay * (0.5 * g0 + 0.5 * ph.gauss(Ival, sep / 2, s * 1.5))
    N = p["shots"] / (math.sqrt(2 * math.pi) * s) * (p["x1"] - p["x0"]) / p["points"]
    return {"h0": float(ctx["rng"].poisson(N * n0)), "h1": float(ctx["rng"].poisson(N * n1))}


def _readout_an(d, p):
    x, h0, h1 = d["I"], d["h0"], d["h1"]
    c0 = np.cumsum(h0) / max(h0.sum(), 1)
    c1 = np.cumsum(h1) / max(h1.sum(), 1)
    F = 1 - (1 - c0) - c1           # 1 − P(1|0) − P(0|1)
    k = int(np.argmax(F))
    return (f"Optimum eşik I_th = {x[k]:.3f} σ → P(1|0) = {(1 - c0[k]) * 100:.2f} %, P(0|1) = {c1[k] * 100:.2f} %\n"
            f"Atama doğruluğu F = 1 − [P(1|0)+P(0|1)]/2 = {1 - ((1 - c0[k]) + c1[k]) / 2:.4f}\n"
            f"Sınırlayıcılar: SNR = {p['snr']} (ayırma/σ — JPA/TWPA ile artar), okuma süresi/T1 = {p['tint'] / p['T1']:.3f} (okuma sırasında bozunma), termal nüfus {p['pth'] * 100:.1f} %.")


readout = Measurement("readout", "Tek atış okuma doğruluğu (IQ histogramı)",
                      "|0⟩ ve |1⟩ hazırlanıp her biri binlerce kez okunur; demodüle I kuadratür histogramları ve optimum eşik.",
                      [P("x0", "Min. I", -4.0, "σ", group="Tarama"), P("x1", "Maks. I", 8.0, "σ", group="Tarama"), p_points(241),
                       P("shots", "Durum başına atış", 20000, "", min=100, group="Ölçüm"), P("snr", "Ayırma / gürültü (SNR)", 4.0, "", min=0.1, group="Model"),
                       P("tint", "Okuma süresi", 1.0, "µs", group="Model"), P("T1", "T1", 40.0, "µs", group="Model"),
                       P("pth", "Termal uyarılma nüfusu", 0.01, "", min=0, max=0.5, group="Model")],
                      Ch("I", "I kuadratürü", "σ"), [Ch("h0", "Sayım |0⟩ hazırlanmış", ""), Ch("h1", "Sayım |1⟩ hazırlanmış", "")],
                      lambda p: np_lin(p["x0"], p["x1"], p["points"]), _readout, None, _readout_an, plot_y=["h0", "h1"])


def _jj_sw_setup(p, ctx):
    Ic = p["Ic"] * 1e-6
    EJ = ph.hbar * Ic / (2 * ph.e)
    wp0 = math.sqrt(2 * ph.e * Ic / (ph.hbar * p["C"] * 1e-15))
    Te = max(p["T"], p["Tesc_floor"])
    I = np.linspace(0.5, 0.9999, 4000) * Ic
    x = I / Ic
    dU = 4 * math.sqrt(2) / 3 * EJ * (1 - x) ** 1.5
    wp = wp0 * (1 - x**2) ** 0.25
    G = wp / (2 * math.pi) * np.exp(-np.minimum(dU / (ph.kB * Te), 700))
    rate = p["ramp"] * 1e-6  # A/s
    cum = np.cumsum(G) * (I[1] - I[0]) / rate
    Psw = 1 - np.exp(-cum)
    ctx["state"].update(I=I * 1e6, P=Psw, dP=np.gradient(Psw, I * 1e6))


def _jj_sw(Iu, p, ctx):
    st = ctx["state"]
    Pv = float(np.interp(Iu, st["I"], st["P"]))
    dP = float(np.interp(Iu, st["I"], st["dP"]))
    N = p["Nsw"]
    return {"P": ctx["rng"].binomial(int(N), min(max(Pv, 0), 1)) / N, "hist": float(ctx["rng"].poisson(max(dP * N * (p["x1"] - p["x0"]) / p["points"], 0)))}


def _jj_sw_an(d, p):
    I, h = d["I"], d["hist"]
    if h.sum() == 0:
        return "Anahtarlama aralık dışında — tarama aralığını Ic'ye yaklaştırın."
    mu = np.sum(I * h) / h.sum()
    sd = math.sqrt(np.sum((I - mu) ** 2 * h) / h.sum())
    Tcross = ph.hbar * math.sqrt(2 * ph.e * p["Ic"] * 1e-6 / (ph.hbar * p["C"] * 1e-15)) / (2 * math.pi * ph.kB)
    return (f"Ortalama anahtarlama akımı ⟨I_sw⟩ = {mu:.4f} µA (Ic = {p['Ic']} µA), dağılım genişliği σ = {sd * 1e3:.2f} nA\n"
            f"Termal kaçış: σ ∝ T^(2/3); makroskobik kuantum tünelleme (MQT) geçiş sıcaklığı T* ≈ ħω_p/(2πk_B) = {Tcross * 1e3:.0f} mK — "
            "T < T*'de σ sıcaklıktan bağımsız doyar (MQT). Kaçış sıcaklığı doyuyorsa filtreleme yetersiz olabilir.")


jj_sw = Measurement("jj_switch", "Josephson anahtarlama akımı dağılımı (kaçış / MQT)",
                    "Akım sabit hızla rampalanır, eklemin sıfır gerilimden kaçtığı akım binlerce kez kaydedilir: P_sw(I) ve histogram (Kramers + MQT).",
                    [P("x0", "Min. akım", 9.0, "µA", group="Tarama"), P("x1", "Maks. akım", 10.05, "µA", group="Tarama"), p_points(301),
                     P("ramp", "Rampa hızı dI/dt", 100.0, "µA/s", group="Ölçüm"), P("Nsw", "Anahtarlama sayısı", 10000, "", group="Ölçüm"),
                     P("Ic", "Kritik akım", 10.0, "µA", group="Model"), P("C", "Eklem kapasitansı", 500.0, "fF", group="Model"),
                     P("T", "Sıcaklık", 0.1, "K", min=0.005, group="Ortam"), P("Tesc_floor", "Kaçış sıcaklığı tabanı (MQT/filtreleme)", 0.05, "K", group="Model")],
                    Ch("I", "Bias akımı", "µA"), [Ch("P", "Anahtarlama olasılığı", ""), Ch("hist", "Histogram", "sayım")],
                    lambda p: np_lin(p["x0"], p["x1"], p["points"]), _jj_sw, _jj_sw_setup, _jj_sw_an, plot_y=["P", "hist"])


def _res_T(T, p, ctx):
    Tc = p["Tc"]
    D0 = 1.764 * ph.kB * Tc
    D = D0 * math.tanh(1.74 * math.sqrt(max(Tc / max(T, 1e-4) - 1, 0))) if T < Tc else 1e-30
    if T >= Tc:
        return {"fr": float("nan"), "Qi": float("nan"), "dff": float("nan")}
    Lk = 1 / ((D / D0) * math.tanh(D / (2 * ph.kB * T)))
    dff = -p["alpha"] / 2 * (Lk - 1)
    nqp = math.sqrt(2 * math.pi * ph.kB * T * D0) * math.exp(-D0 / (ph.kB * T))  # göreli
    invQ = 1 / p["Qi0"] + p["kqp"] * nqp / (ph.kB * Tc) * 1e2 + p["FdTLS"] * math.tanh(ph.h * p["f0"] * 1e9 / (2 * ph.kB * T))
    return {"fr": p["f0"] * (1 + dff) + ph.noise(ctx, 1e-7), "Qi": 1 / invQ * (1 + ph.noise(ctx, 0.01)), "dff": dff}


res_T = Measurement("res_T", "Rezonatör f_r(T) ve Q_i(T) — kinetik endüktans, kuasiparçacıklar",
                    "Sıcaklık taranarak rezonans frekansı (Mattis–Bardeen kinetik endüktansı) ve iç kalite faktörü (TLS + kuasiparçacık kaybı) izlenir.",
                    [P("T0", "Min. T", 0.02, "K", min=0.005, group="Tarama"), P("T1", "Maks. T", 0.6, "K", group="Tarama"), p_points(60, 500),
                     P("f0", "f_r(0)", 6.0, "GHz", group="Model"), P("Tc", "Tc (Al: 1.2 K)", 1.2, "K", group="Model"),
                     P("alpha", "Kinetik endüktans oranı α_k", 0.05, "", min=0, max=1, group="Model"), P("Qi0", "Doymuş Q_i", 2e6, "", group="Model"),
                     P("FdTLS", "TLS kaybı F·δ", 2e-6, "", group="Model"), P("kqp", "Kuasiparçacık kayıp ölçeği", 1.0, "", group="Model")],
                    Ch("T", "MXC sıcaklığı", "K"), [Ch("fr", "Rezonans frekansı", "GHz"), Ch("Qi", "Q_i", ""), Ch("dff", "δf/f", "")],
                    lambda p: np_lin(p["T0"], p["T1"], p["points"]), _res_T, None,
                    lambda d, p: (f"δf/f(T_maks) = {np.nanmin(d['dff']):.3e}; düşük T'de TLS nedeniyle f_r hafif artar (logaritmik), yüksek T'de kinetik endüktansla düşer.\n"
                                  "Mattis–Bardeen fiti ile Δ0 ve α_k bulunur; Q_i(T)'deki artış (TLS doyumu) ve düşüş (kuasiparçacık) ayrıştırılır."),
                    plot_y=["fr"])

extend("dilution", [echo, readout, jj_sw, res_T], physics=r"""
## Koherans ölçümleri (devam)
- **Hahn eko**: π darbesi faz birikimini tersine çevirir → statik/yavaş gürültü iptal olur; T2E ≥ T2*. CPMG/XY-n dizileriyle gürültü spektroskopisi.
- **Tek atış okuma**: dispersif okumada |0⟩ ve |1⟩ IQ düzleminde iki Gauss bulutu; ayrım SNR'si kuantum sınırlı yükselteçle (JPA/TWPA) artar.
  Hata kaynakları: bulut örtüşmesi, okuma sırasında T1 bozunması, termal nüfus (aktif sıfırlama ile azaltılır).
## Josephson kaçışı
Akımla eğilen cosinüs potansiyelinde faz parçacığı: ΔU = (4√2/3)E_J(1 − I/Ic)^{3/2}, ω_p = ω_p0(1 − (I/Ic)²)^{1/4}.
Termal kaçış Γ = (ω_p/2π) exp(−ΔU/k_BT); T* = ħω_p/(2πk_B) altında makroskobik kuantum tünelleme (MQT) baskın — ilk süperiletken kuantum
davranışı kanıtı (Martinis, Devoret, Clarke 1985; 2025 Nobel). Dağılım genişliğinin T ile doyması aynı zamanda elektron sıcaklığı/filtreleme testi.
## Kinetik endüktans
L_k = ħR_n/(πΔ)·1/tanh(Δ/2k_BT) → T arttıkça L_k artar, f_r düşer: δf/f = −(α_k/2)·δL_k/L_k. Düşük T'de TLS'nin dielektrik katkısı
f_r'yi logaritmik olarak hafifçe artırır (TLS izi).
""", troubleshooting=[("Okuma doğruluğu düşük", "Düşük SNR, JPA ayarsız, okuma gücü fazla (dispersif rejim dışı).", "JPA pompası/biası; okuma gücünü kritik fotonun altında tutun; okuma süresini T1'e göre optimize edin."),
                      ("Anahtarlama dağılımı beklenenden geniş", "Elektron sıcaklığı yüksek, akım gürültüsü.", "Filtreleme; düşük gürültülü rampa kaynağı; T taramasıyla kaçış sıcaklığını ölçün.")],
    references=["J. M. Martinis, M. H. Devoret, J. Clarke, PRB 35, 4682 (1987) — MQT", "J. Gao, PhD thesis, Caltech (2008) — rezonatör TLS"])


# =============================================================================
# C13 — PPMS: TTO termal transport + He-3
# =============================================================================
def _tto(T, p, ctx):
    # fonon ısıl iletkenliği: düşük T'de ∝ T³ (sınır saçılması), tepe sonrası ∝ 1/T (Umklapp) — basit interpolasyon
    kph = p["kpk"] * (T / p["Tpk"]) ** 3 / (1 + (T / p["Tpk"]) ** 4) * 2
    rho = ph.bloch_gruneisen(T, p["rho0"], p["A"], p["thetaD"]) * 1e-8  # Ω·m
    L0 = 2.44e-8
    kel = L0 * T / rho
    S = -p["S300"] * T / 300 + p["Sdrag"] * (T / 30) ** 3 * math.exp(-T / 30)  # difüzyon + fonon sürüklemesi
    k = kph + kel
    ZT = (S * 1e-6) ** 2 * T / (rho * k)
    return {"kappa": k * (1 + ph.noise(ctx, 0.01)), "kel": kel, "S": S + ph.noise(ctx, 0.05), "rho": rho * 1e8, "ZT": ZT}


tto = Measurement("tto", "Termal transport (TTO): κ(T), S(T), ρ(T), ZT",
                  "Tek uçlu ısıtıcı + iki termometre (Cernox) ile ısıl iletkenlik, Seebeck ve direnç aynı anda (sürekli tarama, ısıl dalga modeli).",
                  [P("T0", "Min. T", 2.0, "K", min=1.9, group="Tarama"), P("T1", "Maks. T", 300.0, "K", max=400, group="Tarama"), p_points(150),
                   P("kpk", "Fonon iletkenliği tepe değeri", 50.0, "W/m·K", group="Numune modeli"), P("Tpk", "Fonon tepe sıcaklığı", 20.0, "K", group="Numune modeli"),
                   P("rho0", "ρ0", 5.0, "µΩ·cm", group="Numune modeli"), P("A", "BG katsayısı", 40.0, "µΩ·cm", group="Numune modeli"),
                   P("thetaD", "Θ_D", 300.0, "K", group="Numune modeli"), P("S300", "|S|(300 K) (difüzyon)", 10.0, "µV/K", group="Numune modeli"),
                   P("Sdrag", "Fonon sürüklemesi genliği", 3.0, "µV/K", group="Numune modeli")],
                  Ch("T", "Sıcaklık", "K"), [Ch("kappa", "κ toplam", "W/m·K"), Ch("kel", "κ_el (Wiedemann–Franz)", "W/m·K"), Ch("S", "Seebeck", "µV/K"),
                                             Ch("rho", "ρ", "µΩ·cm"), Ch("ZT", "ZT", "")],
                  lambda p: np.geomspace(p["T0"], p["T1"], int(p["points"])), _tto, None,
                  lambda d, p: (f"κ tepe ≈ {np.max(d['kappa']):.2f} W/m·K @ {d['T'][np.argmax(d['kappa'])]:.1f} K; ZT(300 K) = {d['ZT'][-1]:.2e}\n"
                                "Wiedemann–Franz: κ_el = L0·T/ρ, L0 = 2.44×10⁻⁸ WΩ/K² → κ_ph = κ − κ_el. Radyasyon kaybı (∝T³) 200 K üstünde düzeltilmeli."),
                  plot_y=["kappa", "S"])
he3_rt = rt_sweep(key="rt_he3", name="He-3 opsiyonu: R(T) 0.35–10 K", Tmin=0.4, Tmax=10.0, Tlo=0.35, Thi=350.0)
for prm in he3_rt.params:
    if prm.key == "material":
        prm.default = "Süperiletken film"
    if prm.key == "Tc":
        prm.default = 1.2
    if prm.key == "I":
        prm.default = 1e-6
extend("ppms", [tto, he3_rt], physics=r"""
## TTO (Thermal Transport Option)
Numune iki ucundan tutturulur: bir uçta ısıtıcı, diğer uç soğuk banyo; iki Cernox termometre ΔT'yi ölçer. Sürekli modda ısıtıcı kare dalga
güçle sürülür, termal yanıt bir zaman sabitli modelle fit edilir → κ = P·L/(A·ΔT), aynı anda S = −ΔV/ΔT ve ρ.
Hatalar: radyasyon kaybı (∝ εσT³, yüksek T'de), tel ısı kaçağı, kötü termal kontak (gümüş epoksi kalitesi).
## He-3 opsiyonu
Kapalı He-3 kriyo pompası (sorpsiyon) ile 0.35 K; tutma süresi ısı yüküne bağlı (~saatler); kömür (charcoal) pompası ısıtılarak yeniden yoğuşturulur.
""")


# =============================================================================
# C14 — MOKE: vektör MOKE, Kerr spektroskopisi
# =============================================================================
def _vmoke_setup(p, ctx):
    ctx["state"]["sw"] = ph.StonerWohlfarth(p["HK"], 0.0, p["phi"])
    pr = ph.Preisach(p["HK"] * p["nucl"], 0.15, 0.05 * p["HK"], 1500, ctx["rng"], 1.0)
    pr.saturate(1)
    ctx["state"]["pr"] = pr


def _vmoke(H, p, ctx):
    th = ctx["state"]["sw"].theta(H, p["phi"])
    f = p["coh"]
    # kısmen tutarlı dönme (SW) + kısmen domen duvarı hareketi (yalnızca alan ekseni boyunca, m⟂ = 0)
    md = ctx["state"]["pr"](H)
    r = math.radians(p["phi"])
    mpar = f * math.cos(th - r) + (1 - f) * md
    mper = f * math.sin(th - r)
    return {"mpar": p["amp"] * mpar + ph.noise(ctx, p["noise"] * p["amp"]), "mper": p["amp"] * mper + ph.noise(ctx, p["noise"] * p["amp"]),
            "mabs": math.hypot(mpar, mper)}


vmoke = Measurement("vector", "Vektör MOKE: m∥(H) ve m⟂(H)",
                    "s ve p polarizasyon (veya iki dik geliş düzlemi) ölçümlerinin birleşimiyle alana paralel ve dik mıknatıslanma bileşenleri; tutarlı dönme vs domen duvarı.",
                    [P("Hmax", "Maks. alan", 200.0, "Oe", group="Tarama"), p_points(401), P("phi", "Alan – kolay eksen açısı", 30.0, "°", group="Tarama"),
                     P("HK", "Anizotropi alanı", 50.0, "Oe", group="Numune modeli"), P("coh", "Tutarlı dönme oranı", 0.6, "", min=0, max=1, group="Numune modeli",
                                                                                      tip="1: tam tek domen (SW), 0: tamamen domen duvarı ile ters dönme (m⟂ = 0)"),
                     P("nucl", "Çekirdeklenme alanı / H_K", 0.6, "", group="Numune modeli"), P("amp", "Kerr genliği", 0.1, "mrad", group="Numune modeli"), p_noise(0.01)],
                    Ch("H", "Alan", "Oe"), [Ch("mpar", "m∥ (boylamsal)", "mrad"), Ch("mper", "m⟂ (enine)", "mrad"), Ch("mabs", "|m| (normalize)", "")],
                    lambda p: ph.sweep_loop(p["Hmax"], max(int(p["points"]) // 2, 2)), _vmoke, _vmoke_setup,
                    lambda d, p: (f"Ters dönme sırasında min |m| = {np.min(d['mabs']):.3f} → |m| ≈ 1 tutarlı dönme, |m| ≪ 1 domen bölünmesi/duvar hareketi.\n"
                                  f"m⟂ işareti dönme yönünü (saat yönü/tersi) gösterir; kolay eksene yakın alanlarda dönme yönü rastgeleleşebilir."),
                    plot_y=["mpar", "mper"])


def _kspec(E, p, ctx):
    G = p["G"]
    phi = 0j
    for E0, A in ((p["E1"], 1.0), (p["E2"], -0.6)):
        phi += A * p["A"] * E / (E0**2 - E**2 - 1j * E * G)
    return {"thK": phi.real + ph.noise(ctx, 0.005 * p["A"]), "epsK": phi.imag + ph.noise(ctx, 0.005 * p["A"]), "lam": 1239.84 / E}


kspec = Measurement("kerr_spec", "Kerr spektroskopisi θK(E), εK(E)",
                    "Monokromatör ile dalga boyu taranır, doymuş ±M'de polar Kerr dönmesi ve eliptikliği; manyeto-optik geçişler (spin-yörünge).",
                    [P("E0_", "Min. foton enerjisi", 1.2, "eV", group="Tarama"), P("E1_", "Maks. foton enerjisi", 4.5, "eV", group="Tarama"), p_points(166),
                     P("E1", "Geçiş 1 enerjisi", 1.8, "eV", group="Numune modeli"), P("E2", "Geçiş 2 enerjisi", 3.8, "eV", group="Numune modeli"),
                     P("G", "Sönüm genişliği", 0.6, "eV", group="Numune modeli"), P("A", "Genlik", 1.5, "mrad·eV", group="Numune modeli")],
                    Ch("E", "Foton enerjisi", "eV"), [Ch("thK", "θK", "mrad"), Ch("epsK", "εK", "mrad"), Ch("lam", "Dalga boyu", "nm")],
                    lambda p: np_lin(p["E0_"], p["E1_"], p["points"]), _kspec, None,
                    lambda d, p: (f"θK maksimumu {d['E'][np.argmax(np.abs(d['thK']))]:.2f} eV'de; θK ve εK Kramers–Kronig ile bağlıdır (biri diğerinden hesaplanabilir).\n"
                                  "Spektral yapı, değiş-tokuş yarılmış bantlar arası geçişleri ve spin-yörünge gücünü yansıtır (Pt/Co arayüzünde ~4 eV civarı güçlenme)."),
                    plot_y=["thK", "epsK"])
extend("moke", [vmoke, kspec], physics=r"""
## Vektör MOKE
Boylamsal geometride s ve p polarizasyonlarının Kerr yanıtları m∥ ve m⟂'yi farklı ağırlıkla içerir (veya numune 90° döndürülerek iki geliş düzlemi):
θ_s = a·m∥ + b·m⟂, θ_p = −a·m∥ + b·m⟂ → toplam/fark ile ayrıştırılır. Ters dönme sırasında |m| korunuyorsa tutarlı dönme (SW), düşüyorsa domen oluşumu.
## Kerr spektroskopisi
Φ_K(ω) = −ε_xy/[(ε_xx − 1)√ε_xx]; spektrum köşegen dışı iletkenlik σ_xy(ω)'yi, dolayısıyla bant yapısındaki manyeto-optik geçişleri ölçer.
""")


# =============================================================================
# C15 — VSM: IRM / DCD / Henkel
# =============================================================================
def _henkel_setup(p, ctx):
    a = ph.Preisach(p["Hc"], p["spread"], p["inter"], 3000, np.random.default_rng(1), 1.0)
    a.demagnetize(np.random.default_rng(2))
    # AC demanyetizasyonu yaklaşık: simetrik dağılım için rastgele durumlar
    b = ph.Preisach(p["Hc"], p["spread"], p["inter"], 3000, np.random.default_rng(1), 1.0)
    b.saturate(1)
    ctx["state"].update(irm=a, dcd=b)


def _henkel(H, p, ctx):
    st = ctx["state"]
    a, b = st["irm"], st["dcd"]
    a(H)
    mr = a(0.0)
    b(-H)
    md = b(0.0)
    # demanyetize başlangıçta m_r ≈ 0 → doyumda 1; DCD: +1 → −1
    return {"Mr": p["amp"] * mr, "Md": p["amp"] * md, "dM": md - (1 - 2 * mr), "mr_n": mr, "md_n": md}


henkel = Measurement("henkel", "IRM / DCD remanans eğrileri ve Henkel (ΔM) grafiği",
                     "IRM: demanyetize durumdan artan alan uygula-kaldır-ölç. DCD: + doyumdan sonra artan ters alan. ΔM = m_d − (1 − 2m_r) etkileşim türünü verir.",
                     [P("H0", "Min. alan", 0.0, "Oe", group="Tarama"), P("H1", "Maks. alan", 400.0, "Oe", group="Tarama"), p_points(41, 400),
                      P("Hc", "Ortalama anahtarlama alanı", 100.0, "Oe", group="Numune modeli"), P("spread", "σ_ln", 0.35, "", group="Numune modeli"),
                      P("inter", "Etkileşim alanı dağılımı", 30.0, "Oe", group="Numune modeli"), P("amp", "Mr_sat", 1e-3, "emu", group="Numune modeli")],
                     Ch("H", "Uygulanan alan", "Oe"), [Ch("Mr", "IRM", "emu"), Ch("Md", "DCD", "emu"), Ch("dM", "ΔM (Henkel)", ""),
                                                      Ch("mr_n", "m_r (normalize)", ""), Ch("md_n", "m_d (normalize)", "")],
                     lambda p: np_lin(p["H0"], p["H1"], p["points"]), _henkel, _henkel_setup,
                     lambda d, p: (f"ΔM ortalaması = {np.mean(d['dM']):+.3f}; ΔM > 0: mıknatıslanmayı destekleyen (değiş-tokuş) etkileşim, ΔM < 0: demanyetize edici (dipolar).\n"
                                   f"Wohlfarth bağıntısı (etkileşimsiz): m_d = 1 − 2m_r. Remanans koersivitesi H_cr: m_d = 0 olduğu alan ≈ "
                                   f"{np.interp(0, d['md_n'][::-1], d['H'][::-1]) if np.min(d['md_n']) < 0 else float('nan'):.1f} Oe."),
                     plot_y=["mr_n", "md_n"], point_delay=0.01)
extend("vsm", [henkel], physics=r"""
## IRM, DCD ve Henkel grafiği
Remanans ölçümleri tersinir katkıyı dışlar: alan uygulanıp kaldırıldıktan sonra kalan moment ölçülür.
Etkileşimsiz tek eksenli parçacık topluluğu için Wohlfarth: m_d(H) = 1 − 2m_r(H). Sapma ΔM(H) = m_d − (1 − 2m_r) (Kelly–Henkel):
pozitif → değiş-tokuş benzeri (mıknatıslanan) etkileşim, negatif → dipolar (demanyetize edici) etkileşim. Kayıt ortamları ve nanoparçacık sistemlerinde standart.
""")


# =============================================================================
# C16 — VNA: TDR, frekans taramalı FMR
# =============================================================================
def _tdr(t, p, ctx):
    v = ph.c_light / math.sqrt(p["eps"])
    seg = [(0.0, 50.0), (2 * p["d1"] / 100 / v * 1e9, p["Z1"]), (2 * (p["d1"] + p["l1"]) / 100 / v * 1e9, 50.0),
           (2 * p["d2"] / 100 / v * 1e9, p["Zdut"]), (2 * (p["d2"] + p["ldut"]) / 100 / v * 1e9, 1e9 if p["end"] == "Açık devre" else (1e-3 if p["end"] == "Kısa devre" else 50.0))]
    tr = p["tr"] / 1000
    Z = 50.0
    for t0, Zs in seg:
        w = 0.5 * (1 + math.erf((t - t0) / (tr / 1.8)))
        Z = Z * (1 - w) + Zs * w if t0 > 0 else Zs
    rho = (Z - 50) / (Z + 50)
    return {"Z": Z * (1 + ph.noise(ctx, 0.002)), "rho": rho}


tdr = Measurement("tdr", "Zaman alanı reflektometri (TDR)",
                  "S11'in ters Fourier dönüşümüyle (veya basamak darbesiyle) hat boyunca empedans profili: konnektör, bağ teli, DUT ve süreksizliklerin konumu.",
                  [P("t0_", "Başlangıç", 0.0, "ns", group="Tarama"), P("t1_", "Bitiş", 3.0, "ns", group="Tarama"), p_points(600),
                   P("tr", "Yükselme süresi (bant genişliğiyle ~0.35/BW)", 30.0, "ps", group="Ölçüm"), P("eps", "Etkin dielektrik sabiti", 2.1, "", group="Hat"),
                   P("d1", "Süreksizlik 1 konumu", 5.0, "cm", group="Hat"), P("l1", "Süreksizlik 1 uzunluğu", 0.3, "cm", group="Hat"),
                   P("Z1", "Süreksizlik 1 empedansı (konnektör/bağ teli)", 70.0, "Ω", group="Hat"), P("d2", "DUT başlangıcı", 12.0, "cm", group="Hat"),
                   P("ldut", "DUT uzunluğu", 3.0, "cm", group="Hat"), P("Zdut", "DUT empedansı", 45.0, "Ω", group="Hat"),
                   P("end", "Hat sonu", "Açık devre", choices=["Açık devre", "Kısa devre", "50 Ω yük"], group="Hat")],
                  Ch("t", "Gidiş-dönüş süresi", "ns"), [Ch("Z", "Empedans", "Ω"), Ch("rho", "Yansıma katsayısı ρ", "")],
                  lambda p: np_lin(p["t0_"], p["t1_"], p["points"]), _tdr, None,
                  lambda d, p: (f"Konum = v·t/2, v = c/√ε_eff = {ph.c_light / math.sqrt(p['eps']) / 1e8:.2f}×10⁸ m/s. Uzamsal çözünürlük ≈ v·t_r/2 = {ph.c_light / math.sqrt(p['eps']) * p['tr'] * 1e-12 / 2 * 1000:.2f} mm\n"
                                f"Maks. empedans {np.max(np.minimum(d['Z'], 500)):.1f} Ω (endüktif: bağ teli/konnektör), min {np.min(d['Z']):.1f} Ω (kapasitif).\n"
                                "Bağ teli endüktansı L ≈ 1 nH/mm → TDR'de pozitif tepe; çoklu paralel bağ ile azaltılır."),
                  plot_y=["Z"])


def _fsw_fmr(f, p, ctx):
    fr = ph.kittel_ip(p["H"], p["Meff"], p["g"])
    gp = ph.GAMMA_GHZ_PER_KOE * p["g"] / 2 / 1000
    dH = ph.fmr_linewidth(f, p["alpha"], p["dH0"], p["g"])
    dfdH = gp * (2 * p["H"] + p["Meff"]) / (2 * math.sqrt(p["H"] * (p["H"] + p["Meff"])))
    df = dH * dfdH
    return {"dS21": -p["depth"] * ph.lorentz(f, fr, df) + ph.noise(ctx, p["noise"] * p["depth"])}


fsw = Measurement("fmr_freq", "VNA-FMR: frekans taraması (sabit alan)",
                  "Sabit alanda frekans taranır; rezonans f_r = Kittel(H), çizgi genişliği Δf = ΔH·(∂f/∂H).",
                  [P("f0", "Min. frekans", 2.0, "GHz", group="Tarama"), P("f1", "Maks. frekans", 20.0, "GHz", group="Tarama"), p_points(901),
                   P("H", "Sabit alan", 1000.0, "Oe", min=1, group="Ortam"), P("Meff", "4πM_eff", 10000.0, "Oe", group="Numune modeli"),
                   P("g", "g", 2.1, "", group="Numune modeli"), P("alpha", "α", 0.008, "", group="Numune modeli"), P("dH0", "ΔH0", 5.0, "Oe", group="Numune modeli"),
                   P("depth", "Emilim derinliği", 0.01, "dB", group="Numune modeli"), p_noise(0.02)],
                  Ch("f", "Frekans", "GHz"), [Ch("dS21", "ΔS21", "dB")], lambda p: np_lin(p["f0"], p["f1"], p["points"]), _fsw_fmr, None,
                  lambda d, p: (lambda r: f"f_r = {r[0]:.4f} GHz (Kittel {ph.kittel_ip(p['H'], p['Meff'], p['g']):.4f}), Δf (HWHM) = {r[1] * 1e3:.1f} MHz\n"
                                "Not: frekans taramasında kablo/CPW yanıtı da frekansla değişir → rezonans dışı alanda alınmış referansla bölün.")(fit_lorentz(d["f"], d["dS21"])),
                  plot_y=["dS21"])
extend("vna", [tdr, fsw], physics=r"""
## Zaman alanı (TDR)
Geniş bantlı S11(f), pencereleme (Kaiser) + ters FFT ile zaman alanına çevrilir: empedans profili Z(t) = Z0(1+ρ)/(1−ρ).
Çözünürlük bant genişliğiyle sınırlı (t_r ≈ 0.35–0.45/BW). **Zaman kapılama (gating)** ile konnektör yansımaları dışlanıp DUT'un yanıtı izole edilir.
""")


# =============================================================================
# C17 — ESR: darbeli (Hahn eko, inversion recovery), g-tensörü
# =============================================================================
def _esr_echo(t2, p, ctx):
    tau = t2 / 2
    fL = p["fn"]
    k = p["k_eseem"]
    w = 2 * math.pi * fL * tau
    eseem = 1 - k / 4 * (3 - 4 * math.cos(w) + math.cos(2 * w))   # zayıf bağlaşma, S=1/2, I=1/2 iki-darbe ESEEM
    E = p["A"] * math.exp(-((t2 / p["Tm"]) ** p["x"])) * eseem
    return {"echo": E + ph.noise(ctx, 0.01 * p["A"])}


esr_echo = Measurement("hahn", "Darbeli ESR: Hahn eko zayıflaması (T_m) + ESEEM",
                       "π/2 – τ – π – τ – eko: faz hafızası süresi T_m; yakın çekirdek spinleri Larmor frekansında modülasyon (ESEEM) yaratır.",
                       [P("t0", "Min. 2τ", 0.2, "µs", group="Tarama"), P("t1", "Maks. 2τ", 6.0, "µs", group="Tarama"), p_points(300),
                        P("Tm", "Faz hafızası süresi T_m", 1.5, "µs", group="Model"), P("x", "Gerilmiş üstel parametre", 1.2, "", group="Model"),
                        P("fn", "Çekirdek Larmor frekansı (¹H @0.35 T ≈ 14.9 MHz)", 14.9, "MHz", group="Model"), P("k_eseem", "ESEEM modülasyon derinliği", 0.2, "", min=0, max=1, group="Model"),
                        P("A", "Eko genliği", 1.0, "a.u.", group="Model")],
                       Ch("t", "2τ", "µs"), [Ch("echo", "Eko şiddeti", "a.u.")], lambda p: np_lin(p["t0"], p["t1"], p["points"]), _esr_echo, None,
                       lambda d, p: (lambda popt: f"T_m ≈ {popt[1]:.2f} µs (üstel zarf fiti). ESEEM FFT'si çekirdek frekanslarını verir (¹H, ²H, ¹⁴N) → yakın çevre spektroskopisi.")(
                           optimize.curve_fit(lambda t, A, T: A * np.exp(-t / T), d["t"], d["echo"], p0=[1, p["Tm"]], maxfev=10000)[0]),
                       plot_y=["echo"])


def _esr_ir(t, p, ctx):
    return {"echo": p["A"] * (1 - 2 * math.exp(-t / p["T1"])) + ph.noise(ctx, 0.01 * p["A"])}


esr_ir = Measurement("inv_rec", "Darbeli ESR: inversion recovery (T1)",
                     "π – T – π/2 – τ – π – τ – eko: ters çevrilmiş nüfusun dengeye dönüşü.",
                     [P("t1", "Maks. T", 200.0, "µs", group="Tarama"), p_points(150), P("T1", "T1 (model)", 40.0, "µs", group="Model"), P("A", "Genlik", 1.0, "a.u.", group="Model")],
                     Ch("t", "Bekleme T", "µs"), [Ch("echo", "Eko", "a.u.")], lambda p: np_lin(0.1, p["t1"], p["points"]), _esr_ir, None,
                     lambda d, p: (lambda popt: f"T1 = {popt[1]:.2f} µs; sıfır geçişi t₀ = T1·ln2 = {popt[1] * math.log(2):.2f} µs.\n"
                                   "Spektral difüzyon kısa T'de sahte hızlı bileşen ekleyebilir: saturation recovery ile karşılaştırın.")(
                         optimize.curve_fit(lambda t, A, T: A * (1 - 2 * np.exp(-t / T)), d["t"], d["echo"], p0=[1, p["T1"]])[0]), plot_y=["echo"])


def _gaxis(a, p, ctx):
    th = math.radians(a)
    g = math.sqrt(p["gpar"] ** 2 * math.cos(th) ** 2 + p["gper"] ** 2 * math.sin(th) ** 2)
    B = ph.h * p["f"] * 1e9 / (g * ph.muB) * 1e4
    return {"Bres": B + ph.noise(ctx, 0.2), "g": g}


esr_g = Measurement("g_angle", "g-tensörü: rezonans alanı – kristal açısı",
                    "Tek kristal gonyometrede döndürülür; eksenel g-tensörü için g(θ)² = g∥²cos²θ + g⟂²sin²θ.",
                    [P("a0", "Başlangıç açısı", 0.0, "°", group="Tarama"), P("a1", "Bitiş açısı", 180.0, "°", group="Tarama"), p_points(37),
                     P("f", "Frekans", 9.4, "GHz", group="Mikrodalga"), P("gpar", "g∥ (model)", 2.25, "", group="Model"), P("gper", "g⟂ (model)", 2.05, "", group="Model")],
                    Ch("angle", "Açı θ", "°"), [Ch("Bres", "Rezonans alanı", "G"), Ch("g", "g", "")], lambda p: np_lin(p["a0"], p["a1"], p["points"]), _gaxis, None,
                    lambda d, p: (lambda popt: f"Fit: g∥ = {abs(popt[0]):.4f}, g⟂ = {abs(popt[1]):.4f}  (Cu²⁺ d⁹: g∥ > g⟂ > 2.0023 → dx²−y² temel durumu)")(
                        optimize.curve_fit(lambda a, gp_, gq: ph.h * p["f"] * 1e9 / (np.sqrt(gp_**2 * np.cos(np.radians(a)) ** 2 + gq**2 * np.sin(np.radians(a)) ** 2) * ph.muB) * 1e4,
                                           d["angle"], d["Bres"], p0=[2.1, 2.1])[0]), plot_y=["Bres"])
extend("esr", [esr_echo, esr_ir, esr_g], physics=r"""
## Darbeli ESR
Yüksek güçlü (~1 kW TWT) ns mikrodalga darbeleri ile spin dinamiği doğrudan ölçülür: Hahn eko (T_m/T2), inversion/saturation recovery (T1),
ESEEM ve HYSCORE (çekirdek çevre), DEER/PELDOR (nm mesafe ölçümü). Rezonatör Q'su düşük (bant genişliği için) tutulur; ölü zaman ~100 ns.
## g-tensörü
Anizotropik spin-yörünge etkileşimi g'yi yöne bağlı yapar: H = µB B·g·S. Tek kristal açısal taramayla asal değerler; toz spektrumunda g∥, g⟂ basamakları.
""")


# =============================================================================
# C18 — XPS: derinlik profili, ARXPS, UPS
# =============================================================================
def _dp_setup(p, ctx):
    layers = []
    for part in p["stack"].split("/"):
        b = part.split()
        if len(b) >= 2:
            layers.append((b[0], float(b[1])))
    ctx["state"]["L"] = layers


def _dp(t, p, ctx):
    layers = ctx["state"]["L"]
    z = t * p["rate"] / 60
    sig = math.sqrt(p["dz0"] ** 2 + (0.1 * z) ** 2)  # derinlik çözünürlüğü derinlikle artar (pürüzlenme, karışma)
    els = sorted({e for m, _ in layers for e in m.split("+")} | {p["sub"]})
    conc = {e: 0.0 for e in els}
    top = 0.0
    bounds = []
    for m, th in layers:
        bounds.append((m, top, top + th))
        top += th
    bounds.append((p["sub"], top, 1e9))
    for m, a, b in bounds:
        w = 0.5 * (math.erf((z - a) / (math.sqrt(2) * sig)) - math.erf((z - b) / (math.sqrt(2) * sig)))
        parts = m.split("+")
        for e in parts:
            conc[e] += w / len(parts)
    s = sum(conc.values()) or 1
    return {f"c_{e}": 100 * v / s + ph.noise(ctx, 0.5) for e, v in conc.items()} | {"z": z}


def _dp_measure(p_default_stack="Ta+O 4 / Ta 5 / Co+Fe 2 / Pt 5", sub="Si"):
    els = sorted({e for part in p_default_stack.split("/") for e in part.split()[0].split("+")} | {sub})
    return Measurement("depth", "Derinlik profili (Ar⁺ aşındırma + XPS)",
                       "Döngüsel: iyon aşındırma → XPS bölge taramaları. Bileşim–derinlik; arayüz genişliği (derinlik çözünürlüğü).",
                       [P("t1", "Toplam aşındırma süresi", 400.0, "s", group="Tarama"), p_points(81, 1000), P("rate", "Aşındırma hızı (Ta2O5 eşdeğeri)", 3.0, "nm/dk", group="İyon"),
                        P("dz0", "Başlangıç derinlik çözünürlüğü", 0.8, "nm", group="İyon"),
                        P("stack", "Yığın (üstten; '+' karışım)", p_default_stack, group="Numune modeli", tip="Değiştirirseniz kanal listesi varsayılan elementlerle sınırlıdır."),
                        P("sub", "Alt tabaka elementi", sub, group="Numune modeli")],
                       Ch("t", "Aşındırma süresi", "s"), [Ch("z", "Derinlik", "nm")] + [Ch(f"c_{e}", f"{e}", "at.%") for e in els],
                       lambda p: np_lin(0, p["t1"], p["points"]), _dp, _dp_setup,
                       lambda d, p: ("Arayüz konumları: bileşimin %50'ye ulaştığı derinlikler; arayüz genişliği (%16–84) derinlik çözünürlüğünü verir.\n"
                                     "Tercihli püskürtme (oksitlerin indirgenmesi, O kaybı) ve iyon karışması nedeniyle bileşim yapaydır; küme iyonları (Ar_n⁺) hasarı azaltır."),
                       plot_y=[f"c_{e}" for e in els[:2]])


def _arxps(th, p, ctx):
    lam = p["lam"]
    c = math.cos(math.radians(th))
    I_ox = p["R_inf"] * (1 - math.exp(-p["d"] / (lam * c)))
    I_m = math.exp(-p["d"] / (lam * c))
    return {"ratio": I_ox / I_m * (1 + ph.noise(ctx, 0.01)), "Iox": I_ox, "Im": I_m}


def _arxps_an(d, p):
    th = np.radians(d["theta"])
    y = np.log(1 + d["ratio"] / p["R_inf"])
    m, c, r2 = linfit(1 / np.cos(th), y)
    return (f"ln(1 + R/R∞) = (d/λ)·(1/cosθ) → eğim d/λ = {m:.3f} → oksit kalınlığı d = {m * p['lam']:.3f} nm (model {p['d']} nm, R²={r2:.4f})\n"
            "λ (IMFP) değerini TPP-2M veya NIST veritabanından alın; elastik saçılma büyük açılarda (> 60°) bağıntıyı bozar.")


arxps = Measurement("arxps", "Açı çözümlü XPS (ARXPS): üst katman kalınlığı",
                    "Elektron çıkış açısı θ (normalden) değiştirilir; yüzeye yakın açılarda oksit/metal sinyal oranı artar.",
                    [P("a0", "Min. θ", 0.0, "°", group="Tarama"), P("a1", "Maks. θ", 70.0, "°", max=85, group="Tarama"), p_points(15, 100),
                     P("d", "Oksit kalınlığı (model)", 1.5, "nm", group="Numune modeli"), P("lam", "IMFP λ", 2.5, "nm", group="Numune modeli"),
                     P("R_inf", "Sonsuz kalın oran R∞ (ASF+yoğunluk)", 0.7, "", group="Numune modeli")],
                    Ch("theta", "Çıkış açısı θ", "°"), [Ch("ratio", "I_oksit/I_metal", ""), Ch("Iox", "I_oksit (normalize)", ""), Ch("Im", "I_metal (normalize)", "")],
                    lambda p: np_lin(p["a0"], p["a1"], p["points"]), _arxps, None, _arxps_an, plot_y=["ratio"])


def _ups(KE, p, ctx):
    hv = p["hv"]
    Ecut = p["phi"]                  # ikincil elektron kesimi (numune vakum seviyesi), bias ile kaydırılmış
    EF = hv                          # Fermi kenarı (KE ölçeği vakum seviyesine göre + iş fonksiyonu)
    kT = ph.kB * p["T"] / ph.e + p["res"]
    sec = p["A"] * math.exp(-(KE - Ecut) / 1.5) * (0.5 * (1 + math.erf((KE - Ecut) / 0.05))) if KE > Ecut - 0.5 else 0
    val = p["A"] * 0.02 * (1 / (1 + math.exp((KE - EF) / kT))) * (1 if KE > Ecut else 0)
    return {"I": float(ctx["rng"].poisson(max(sec + val, 0) * 50))}


def _ups_an(d, p):
    KE, I = d["KE"], d["I"]
    dI = np.gradient(np.convolve(I, np.ones(5) / 5, "same"), KE)
    k = int(np.argmax(dI[: len(dI) // 2]))
    Ecut = KE[k]
    m = KE > 0.7 * p["hv"]
    dF = np.gradient(np.convolve(I[m], np.ones(5) / 5, "same"), KE[m])
    EF = KE[m][int(np.argmin(dF))]
    W = EF - Ecut
    return (f"İkincil elektron kesimi E_cut ≈ {Ecut:.2f} eV, Fermi kenarı E_F ≈ {EF:.2f} eV (kinetik enerji ölçeği)\n"
            f"İş fonksiyonu φ = hν − (E_F − E_cut) = {p['hv'] - W:.2f} eV  (model {p['phi']} eV)\n"
            "Kesimi analizör iş fonksiyonundan ayırmak için numuneye −5…−10 V bias uygulanır. He I (21.22 eV) değerlik bandını ve HOMO'yu da verir.")


ups = Measurement("ups", "UPS: iş fonksiyonu ve değerlik bandı",
                  "He I (21.22 eV) ile fotoemisyon; ikincil elektron kesimi ve Fermi kenarından iş fonksiyonu.",
                  [P("ke0", "Min. KE", 3.0, "eV", group="Tarama"), P("ke1", "Maks. KE", 23.0, "eV", group="Tarama"), p_points(801),
                   P("hv", "Foton enerjisi", 21.22, "eV", choices=[21.22, 40.81], group="Kaynak"), P("phi", "İş fonksiyonu (model)", 4.8, "eV", group="Numune modeli"),
                   P("T", "Sıcaklık", 300.0, "K", group="Numune modeli"), P("res", "Enstrümantal çözünürlük", 0.05, "eV", group="Analizör"),
                   P("A", "Şiddet", 1000.0, "a.u.", group="Numune modeli")],
                  Ch("KE", "Kinetik enerji (+bias düzeltmeli)", "eV"), [Ch("I", "Sayım", "")], lambda p: np_lin(p["ke0"], p["ke1"], p["points"]), _ups, None, _ups_an,
                  plot_y=["I"], logy=True)
extend("xps", [_dp_measure(), arxps, ups], physics=r"""
## Derinlik profili
Ar⁺ (0.5–4 keV) ile katman katman aşındırma ve her adımda bölge taramaları. Derinlik çözünürlüğü Δz yüzey pürüzlenmesi, iyon karışması ve
IMFP ile sınırlı; derinlikle artar. Oksitlerde tercihli O püskürtmesi (Ta2O5 → TaOx) kimyasal durumu bozar → küme iyon (Ar_n⁺, GCIB) veya ARXPS.
## ARXPS
Yüzeye yakın çıkış açısında bilgi derinliği 3λcosθ'ya düşer. Üst katman kalınlığı: d = λ cosθ·ln(1 + (I_ox/I_met)/(I_ox∞/I_met∞)) (Strohmeier).
## UPS
He I/He II ışığı (21.22/40.8 eV) değerlik bandını yüksek çözünürlükle ölçer. İş fonksiyonu: φ = hν − W, W: ikincil kesim ile Fermi kenarı arası genişlik.
""")


# =============================================================================
# C19 — XRD: GIXRD
# =============================================================================
PT_PEAKS = [(2.265, 1.0), (1.962, 0.53), (1.387, 0.31), (1.183, 0.33), (1.133, 0.12)]


def _gixrd(tt, p, ctx):
    lam = 1.5406
    I = 0.0
    tex = p["texture"]
    for k, (dd, a) in enumerate(PT_PEAKS):
        t0 = ph.bragg_2theta(dd, lam)
        w = 0.9 * lam / (p["D"] * 10 * math.cos(math.radians(t0 / 2))) * 180 / math.pi
        aa = a * (tex if k == 0 else 1)
        I += aa * ph.pvoigt(tt, t0, w, 0.5)
    # alt tabaka katkısı geliş açısı kritik açının altındaysa bastırılır
    om = p["omega"]
    thc = 0.56
    pen = (1 / (4 * math.pi / lam * math.sqrt(max(thc**2 - om**2, 1e-6) * (math.pi / 180) ** 2)) / 10) if om < thc else p["t"] * 10
    sub = 0.0 if pen < p["t"] * 0.9 else 0.3 * ph.pvoigt(tt, 69.13, 0.05, 0.6)
    I = p["I0"] * I + p["I0"] * sub + p["bg"]
    return {"I": float(ctx["rng"].poisson(max(I, 0)))}


gixrd = Measurement("gixrd", "GIXRD (sabit küçük geliş açısı, 2θ taraması)",
                    "Geliş açısı ω ≈ 0.3–1° sabit; yalnız dedektör taranır → ince polikristal filmde kırınım, alt tabaka sinyali bastırılır.",
                    [P("tt0", "Başlangıç 2θ", 30.0, "°", group="Tarama"), P("tt1", "Bitiş 2θ", 90.0, "°", group="Tarama"), p_points(1201),
                     P("omega", "Geliş açısı ω", 0.5, "°", min=0.05, max=5, group="Geometri", tip="Kritik açının (Pt ~0.56°) altında: yalnız üst ~nm'ler (evanesan dalga)."),
                     P("t", "Film kalınlığı", 20.0, "nm", group="Numune modeli"), P("D", "Kristalit boyutu", 12.0, "nm", group="Numune modeli"),
                     P("texture", "(111) tekstür çarpanı", 1.0, "", min=0, group="Numune modeli", tip=">1: (111) yönelimli; 1: rastgele toz"),
                     P("I0", "Şiddet", 500.0, "sayım", group="Numune modeli"), P("bg", "Arka plan", 10.0, "sayım", group="Numune modeli")],
                    Ch("2theta", "2θ", "°"), [Ch("I", "Şiddet", "sayım")], lambda p: np_lin(p["tt0"], p["tt1"], p["points"]), _gixrd, None,
                    lambda d, p: ("Pt yansımaları (111) 39.8°, (200) 46.2°, (220) 67.5°, (311) 81.3°. Simetrik θ–2θ'de yalnız yüzeye paralel düzlemler görünür, GIXRD'de tüm yönelimler.\n"
                                  "Penetrasyon derinliği z = λ/(4π·Im√(ω² − 2δ + 2iβ)) — ω taramasıyla derinlik profili (fazların yüzey/arayüz dağılımı)."),
                    plot_y=["I"], logy=True)
extend("xrd", [gixrd])


# =============================================================================
# C20 — Lazer: PDH, otokorelasyon
# =============================================================================
def _pdh(df, p, ctx):
    FSR = p["FSR"] * 1e3  # MHz
    r = math.sqrt(1 - math.pi / p["finesse"])  # yaklaşık ayna yansıma genliği
    def F(w):
        ph_ = 2 * math.pi * w / FSR
        return r * (np.exp(1j * ph_) - 1) / (1 - r**2 * np.exp(1j * ph_))
    Om = p["fm"]
    e = 2 * math.sqrt(p["Pc"] * p["Ps"]) * (F(df) * np.conj(F(df + Om)) - np.conj(F(df)) * F(df - Om)).imag
    refl = abs(F(df)) ** 2
    return {"err": float(e) + ph.noise(ctx, p["noise"]), "R": float(refl)}


def _pdh_an(d, p):
    x, e = d["df"], d["err"]
    i0 = int(np.argmin(np.abs(x)))
    k = float(np.gradient(e, x)[i0])   # rezonanstaki eğim (ızgara çizgi genişliğinden kaba ise alt sınır)
    lw = p["FSR"] * 1e3 / p["finesse"]
    return (f"Kavite çizgi genişliği (FWHM) = FSR/F = {lw * 1e3:.1f} kHz; hata sinyali eğimi D = {k:.4g} /MHz (rezonansta)\n"
            f"Yan bantlar ±{p['fm']} MHz'de ikincil sıfır geçişleri verir; modülasyon frekansı ≫ çizgi genişliği olmalı (PDH koşulu).\n"
            "Kilit sonrası frekans gürültüsü ∝ (hata sinyali gürültüsü)/D → yüksek finesse ve optimum β (P_c/P_s ≈ 1/2) önemli.")


pdh = Measurement("pdh", "Pound–Drever–Hall (PDH) hata sinyali",
                  "Lazer EOM ile faz modüle edilir, referans kaviteden yansıma demodüle edilir; rezonansta işaret değiştiren hata sinyali frekans kilidi sağlar.",
                  [P("x0", "Min. ayar kayması", -30.0, "MHz", group="Tarama"), P("x1", "Maks. ayar kayması", 30.0, "MHz", group="Tarama"), p_points(1201),
                   P("FSR", "Serbest spektral aralık", 1.5, "GHz", group="Kavite"), P("finesse", "Finesse", 10000.0, "", min=10, group="Kavite"),
                   P("fm", "Modülasyon frekansı", 20.0, "MHz", group="Modülasyon"), P("Pc", "Taşıyıcı gücü", 1.0, "mW", group="Modülasyon"),
                   P("Ps", "Yan bant gücü", 0.3, "mW", group="Modülasyon"), p_noise(0.002)],
                  Ch("df", "Lazer – kavite ayar kayması", "MHz"), [Ch("err", "PDH hata sinyali", "a.u."), Ch("R", "Yansıma", "")],
                  lambda p: np_lin(p["x0"], p["x1"], p["points"]), _pdh, None, _pdh_an, plot_y=["err"])


def _ac(tau, p, ctx):
    w = p["tp"]
    if p["shape"] == "sech²":
        T = w / 1.7627
        x = tau / T
        G = 3 * (x * math.cosh(x) - math.sinh(x)) / (math.sinh(x) ** 3) if abs(x) > 1e-4 else 1.0
        if abs(x) > 300:
            G = 0.0
    else:
        G = math.exp(-((tau / (w * math.sqrt(2))) ** 2) * 4 * math.log(2))
    S = 1 + 2 * G if p["mode"] == "Arka planlı (çarpışmasız)" else G
    if p["mode"] == "İnterferometrik":
        S = 1 + 2 * G + 4 * math.sqrt(G) * math.cos(2 * math.pi * ph.c_light * tau * 1e-15 / (p["lam"] * 1e-9)) + G * math.cos(4 * math.pi * ph.c_light * tau * 1e-15 / (p["lam"] * 1e-9))
    return {"S": S * (1 + ph.noise(ctx, 0.01))}


def _ac_an(d, p):
    t, S = d["tau"], d["S"]
    base = np.min(S)
    if p["mode"] == "İnterferometrik":
        return "İnterferometrik otokorelasyon: tepe/taban oranı 8:1 (ideal). Zarfı alıp yoğunluk otokorelasyonu gibi analiz edin; saçakların kaybolması cıvıltı (chirp) göstergesi."
    half = base + (np.max(S) - base) / 2
    m = S > half
    fw = t[m].max() - t[m].min()
    k = 1.543 if p["shape"] == "sech²" else 1.414
    return f"Otokorelasyon FWHM = {fw:.1f} fs → darbe süresi τ_p = FWHM/{k} = {fw / k:.1f} fs ({p['shape']} varsayımı; model {p['tp']} fs)\nZaman–bant çarpımı: sech² için 0.315, Gauss için 0.441 (dönüşüm sınırlı)."


ac = Measurement("autocorr", "Darbe otokorelasyonu (fs lazer)",
                 "Darbe kendisiyle ikinci harmonik kristalinde (BBO) gecikmeli çakıştırılır; SHG sinyali – gecikme eğrisinden darbe süresi.",
                 [P("t0", "Min. gecikme", -500.0, "fs", group="Tarama"), P("t1", "Maks. gecikme", 500.0, "fs", group="Tarama"), p_points(1001),
                  P("tp", "Darbe FWHM (model)", 120.0, "fs", group="Model"), P("shape", "Darbe şekli", "sech²", choices=["sech²", "Gauss"], group="Model"),
                  P("mode", "Ölçüm tipi", "Arka plansız (çarpışmalı)", choices=["Arka plansız (çarpışmalı)", "Arka planlı (çarpışmasız)", "İnterferometrik"], group="Optik"),
                  P("lam", "Merkez dalga boyu", 800.0, "nm", group="Optik")],
                 Ch("tau", "Gecikme", "fs"), [Ch("S", "SHG sinyali", "a.u.")], lambda p: np_lin(p["t0"], p["t1"], p["points"]), _ac, None, _ac_an, plot_y=["S"])
extend("laser", [pdh, ac], physics=r"""
## Pound–Drever–Hall frekans kilitleme
Lazer EOM ile Ω'da faz modüle edilir: E = E0[J0(β)e^{iωt} + J1(β)(e^{i(ω+Ω)t} − e^{i(ω−Ω)t})]. Kaviteden yansıyan alan F(ω) ile çarpılır; fotodiyot Ω'da
demodüle edildiğinde ε = 2√(P_cP_s)·Im[F(ω)F*(ω+Ω) − F*(ω)F(ω−Ω)]. Rezonansta doğrusal ve işaret değiştiren hata sinyali → PID ile lazer akımı/piezo.
Hz-altı çizgi genişlikleri (optik saatler, metrolojide frekans standartları) bu yöntemle elde edilir.
## Ultrahızlı darbe ölçümü
Yoğunluk otokorelasyonu A(τ) = ∫I(t)I(t−τ)dt darbe şeklini varsayarak süreyi verir (dekonvolüsyon çarpanı sech²: 1.543, Gauss: 1.414).
Fazı (cıvıltı) da ölçmek için FROG veya SPIDER gerekir.
""")


# =============================================================================
# C21 — Litografi: geliştirme süresi, EBL dikiş, Heidelberg gri-ton
# =============================================================================
def _dev(t, p, ctx):
    # Mack dissolution modeli: R(m) = Rmax (a+1)(1−m)^n/(a+(1−m)^n) + Rmin, m: kalan inhibitör (doza bağlı)
    m = math.exp(-p["C"] * p["D"])
    n = p["n"]
    a = (n + 1) / (n - 1) * (1 - p["mth"]) ** n
    R = p["Rmax"] * (a + 1) * (1 - m) ** n / (a + (1 - m) ** n) + p["Rmin"]
    Rd = p["Rmin"]  # pozlanmamış (karanlık) bölge
    h = max(p["h0"] - R * t, 0)
    hd = max(p["h0"] - Rd * t, 0)
    return {"h": h + ph.noise(ctx, 2), "hdark": hd, "R": R}


def _dev_an(d, p):
    t, h = d["t"], d["h"]
    k = np.where(h < 5)[0]
    tc = t[k[0]] if len(k) else float("nan")
    loss = p["h0"] - np.interp(tc * 1.3 if np.isfinite(tc) else t[-1], t, d["hdark"])
    return (f"Temizleme süresi t_clear ≈ {tc:.1f} s (çözünme hızı {d['R'][0]:.1f} nm/s); %30 aşırı geliştirmede karanlık erozyon ≈ {loss:.0f} nm\n"
            "Mack modeli: R(m) = R_max(a+1)(1−m)ⁿ/[a+(1−m)ⁿ] + R_min. Yüksek n → yüksek kontrast. Geliştirici sıcaklığı ±1 °C, oranı ~%5 değiştirir.")


dev = Measurement("develop", "Geliştirme süresi testi (çözünme hızı)",
                  "Pozlanmış ve pozlanmamış bölgelerin kalınlığı geliştirme süresiyle (in-situ DRM veya ardışık daldırma) izlenir.",
                  [P("t1", "Maks. süre", 90.0, "s", group="Tarama"), p_points(91), P("D", "Doz", 120.0, "mJ/cm²", group="Pozlama"),
                   P("h0", "Rezist kalınlığı", 1300.0, "nm", group="Rezist modeli"), P("C", "Dill C parametresi", 0.012, "cm²/mJ", group="Rezist modeli"),
                   P("Rmax", "R_max", 100.0, "nm/s", group="Rezist modeli"), P("Rmin", "R_min (karanlık)", 0.1, "nm/s", group="Rezist modeli"),
                   P("n", "Mack n (seçicilik)", 5.0, "", min=1.1, group="Rezist modeli"), P("mth", "Eşik inhibitör m_th", 0.5, "", group="Rezist modeli")],
                  Ch("t", "Geliştirme süresi", "s"), [Ch("h", "Pozlanmış bölge kalınlığı", "nm"), Ch("hdark", "Pozlanmamış bölge kalınlığı", "nm"), Ch("R", "Çözünme hızı", "nm/s")],
                  lambda p: np_lin(0, p["t1"], p["points"]), _dev, None, _dev_an, plot_y=["h", "hdark"], kind="test")


def _stitch(k, p, ctx):
    n = int(k)
    # yazım alanı kalibrasyonu: kazanç (gain) ve dönme (rotation) hataları alan kenarında yer değiştirme yaratır
    L = p["wf"] * 1e3  # nm
    ex = p["gain"] * 1e-6 * L / 2 + p["rot"] * 1e-6 * L / 2
    dx = ex + ph.noise(ctx, p["stage"])
    dy = p["rot"] * 1e-6 * L / 2 + ph.noise(ctx, p["stage"])
    return {"dx": dx, "dy": dy, "d": math.hypot(dx, dy)}


stitch = Measurement("stitching", "Yazım alanı dikiş (stitching) testi",
                     "Komşu yazım alanları sınırında vernier/çizgi desenleriyle yer değiştirme ölçülür: kazanç, dönme ve tabla hataları.",
                     [P("nwf", "Ölçülen alan sınırı sayısı", 25, "", min=2, max=1000, group="Tarama"), P("wf", "Yazım alanı boyutu", 500.0, "µm", group="Tarama"),
                      P("gain", "Alan kazanç hatası", 20.0, "ppm", group="Model"), P("rot", "Alan dönme hatası", 10.0, "µrad", group="Model"),
                      P("stage", "Tabla konum gürültüsü (1σ)", 5.0, "nm", group="Model")],
                     Ch("n", "Sınır no", ""), [Ch("dx", "Δx", "nm"), Ch("dy", "Δy", "nm"), Ch("d", "|Δ|", "nm")],
                     lambda p: np.arange(1, int(p["nwf"]) + 1), _stitch, None,
                     lambda d, p: (f"Ortalama Δx = {np.mean(d['dx']):.1f} nm, Δy = {np.mean(d['dy']):.1f} nm (sistematik → yazım alanı kalibrasyonu ile düzeltilir)\n"
                                   f"|Δ| ortalama + 3σ = {np.mean(d['d']) + 3 * np.std(d['d']):.1f} nm (spesifikasyon tipik ≤ 20–35 nm)\n"
                                   "Sistematik ofset ∝ alan boyutu: kazanç/dönme kalibrasyonu (write-field alignment) eksik. Rastgele kısım: tabla/termal drift."),
                     plot_y=["dx", "dy"], kind="test")


def _gray(g, p, ctx):
    D = p["Dmax"] * g / 255
    gam = p["gamma"]
    D0 = p["D0"]
    depth = 0.0 if D <= D0 else min(p["h0"], p["h0"] * gam * math.log10(D / D0))
    return {"depth": depth + ph.noise(ctx, 5), "dose": D}


def _gray_an(d, p):
    g, z = d["gray"], d["depth"]
    target = np.linspace(0, np.max(z), 8)
    lut = [int(np.interp(t, z, g)) for t in target]
    return ("Gri seviye → derinlik eğrisi doğrusal değil (log doz kontrastı). Doğrusal profil için ters arama tablosu (LUT):\n  "
            + ", ".join(f"{t:.0f} nm→{l}" for t, l in zip(target, lut)) +
            "\nDüşük kontrastlı (γ < 1) kalın rezistler (AZ4562, AZ9260) gri-ton için tercih edilir; geliştirme süresi sabit tutulmalı.")


gray = Measurement("grayscale", "Gri-ton kalibrasyonu (gri seviye – derinlik)",
                   "0–255 gri seviyede pedler yazılır; geliştirme sonrası derinlikler profilometreyle ölçülüp LUT çıkarılır (mikrolens, kırınımlı optik).",
                   [p_points(32, 256), P("Dmax", "Maks. doz (255)", 600.0, "mJ/cm²", group="Pozlama"), P("h0", "Rezist kalınlığı", 6000.0, "nm", group="Rezist modeli"),
                    P("D0", "Eşik doz", 40.0, "mJ/cm²", group="Rezist modeli"), P("gamma", "Kontrast (düşük olmalı)", 0.8, "", group="Rezist modeli")],
                   Ch("gray", "Gri seviye", ""), [Ch("depth", "Derinlik", "nm"), Ch("dose", "Doz", "mJ/cm²")],
                   lambda p: np.linspace(0, 255, int(p["points"])), _gray, None, _gray_an, plot_y=["depth"], kind="test")
extend("mask_aligner", [dev])
extend("ebl", [stitch])
extend("heidelberg", [gray])


# =============================================================================
# C22 — Büyütme: co-sputter bileşim, çok katmanlı yığın reçetesi
# =============================================================================
def _cosp(PB, p, ctx):
    q = dict(p)
    q["target"] = p["tA"]
    RA, *_ = _sputter_rate(p["PA"], q)
    q["target"] = p["tB"]
    RB, *_ = _sputter_rate(max(PB, 1e-3), q) if PB > 0 else (0.0,)
    def atoms(t, R):
        Y, rho, M, _ = TARGETS[t]
        return R * rho / M
    nA, nB = atoms(p["tA"], RA), atoms(p["tB"], RB)
    xB = nB / (nA + nB) * 100
    return {"xB": xB * (1 + ph.noise(ctx, 0.005)), "rate": RA + RB, "RA": RA, "RB": RB}


cosp = Measurement("cosputter", "Co-sputter bileşim kalibrasyonu (iki hedef)",
                   "Hedef A gücü sabit, hedef B gücü taranır; her hedefin oranından atomik akılar ve alaşım bileşimi (at.%) hesaplanır.",
                   [P("P0", "Min. B gücü", 0.0, "W", group="Tarama"), P("P1", "Maks. B gücü", 200.0, "W", group="Tarama"), p_points(21),
                    P("tA", "Hedef A", "Co", choices=list(TARGETS), group="Hedefler"), P("PA", "A gücü", 100.0, "W", group="Hedefler"),
                    P("tB", "Hedef B", "Pt", choices=list(TARGETS), group="Hedefler"), P("mode", "Kaynak", "DC", choices=["DC", "RF"], group="Hedefler"),
                    P("pAr", "Ar basıncı", 3.0, "mTorr", group="Gaz"), P("d", "Mesafe", 12.0, "cm", group="Geometri")],
                   Ch("PB", "Hedef B gücü", "W"), [Ch("xB", "B içeriği", "at.%"), Ch("rate", "Toplam oran", "Å/s"), Ch("RA", "Oran A", "Å/s"), Ch("RB", "Oran B", "Å/s")],
                   lambda p: np_lin(p["P0"], p["P1"], p["points"]), _cosp, None,
                   lambda d, p: (f"%50 bileşim için B gücü ≈ {np.interp(50, d['xB'], d['PB']):.0f} W (A={p['PA']} W)\n"
                                 "Atomik akı J = R·ρ·N_A/M; tek hedef oranlarını ayrı ayrı XRR ile kalibre edin. Gerçek bileşimi EDX/XPS/RBS ile doğrulayın (tercihli yeniden püskürtme)."),
                   plot_y=["xB"], kind="test")


def _ml_setup(p, ctx):
    layers = []
    for part in p["stack"].split("/"):
        b = part.split()
        if len(b) >= 2 and b[0] in TARGETS:
            q = dict(p)
            q["target"] = b[0]
            q["mode"] = "RF" if not TARGETS[b[0]][3] else "DC"
            R, *_ = _sputter_rate(p["power"] if TARGETS[b[0]][3] else p["power_rf"], q)
            layers.append((b[0], float(b[1]), R / 10))  # nm/s
    ctx["state"]["L"] = layers
    sched, t = [], 0.0
    for m, th, r in layers:
        t += p["gap"]
        sched.append((m, t, t + th / r, r))
        t += th / r
    ctx["state"]["S"] = sched


def _ml(t, p, ctx):
    sched = ctx["state"]["S"]
    thk, idx = 0.0, -1
    for i, (m, a, b, r) in enumerate(sched):
        if t >= b:
            thk += (b - a) * r
        elif t >= a:
            thk += (t - a) * r
            idx = i
    return {"thk": thk, "layer": float(idx + 1), "shutter": 1.0 if idx >= 0 else 0.0}


def _ml_sweep(p):
    layers = []
    for part in p["stack"].split("/"):
        b = part.split()
        if len(b) >= 2 and b[0] in TARGETS:
            q = dict(p)
            q["target"] = b[0]
            q["mode"] = "RF" if not TARGETS[b[0]][3] else "DC"
            R, *_ = _sputter_rate(p["power"] if TARGETS[b[0]][3] else p["power_rf"], q)
            layers.append(float(b[1]) / (R / 10) + p["gap"])
    T = sum(layers) + 5
    return np.linspace(0, T, int(min(max(T / p["dt"], 2), 20000)))


def _ml_an(d, p):
    out = ["Katman | süre (s) | oran (Å/s)"]
    q = dict(p)
    tot = 0.0
    for part in p["stack"].split("/"):
        b = part.split()
        if len(b) >= 2 and b[0] in TARGETS:
            q["target"] = b[0]
            q["mode"] = "RF" if not TARGETS[b[0]][3] else "DC"
            R, *_ = _sputter_rate(p["power"] if TARGETS[b[0]][3] else p["power_rf"], q)
            out.append(f"  {b[0]:10s} {float(b[1]):6.2f} nm | {float(b[1]) * 10 / R:7.1f} s | {R:.3f}")
            tot += float(b[1]) * 10 / R
    return "\n".join(out) + f"\nToplam biriktirme süresi {tot:.0f} s (+ katman arası {p['gap']} s bekleme). Son kalınlık {d['thk'][-1]:.2f} nm.\n" \
        "Sub-nm katmanlarda (Co 0.8 nm, MgO 1 nm) shutter açılma/kapanma geçişi (~0.1–0.3 s) ve oran kararlılığı kritik: düşük güç + uzun süre tercih edin."


multilayer = Measurement("multilayer", "Çok katmanlı yığın reçetesi (otomatik shutter dizisi)",
                         "Yığın tanımından her katman için hedef, süre ve shutter sırası hesaplanıp proses çalıştırılır.",
                         [P("stack", "Yığın (alttan üste: malzeme kalınlık_nm / ...)", "Ta 3 / Pt 4 / Co 0.8 / MgO (RF) 2 / Ta 2", group="Reçete",
                            tip="Malzeme adları hedef listesindekiyle aynı olmalı (ör. 'MgO (RF)' iki kelimelidir: tırnaksız yazın — 'MgO' yerine 'MgO (RF)')."),
                          P("power", "DC güç", 50.0, "W", group="Hedef"), P("power_rf", "RF güç (yalıtkan)", 100.0, "W", group="Hedef"),
                          P("mode", "Varsayılan kaynak", "DC", choices=["DC", "RF"], group="Hedef"), P("pAr", "Ar basıncı", 3.0, "mTorr", group="Gaz"),
                          P("d", "Mesafe", 10.0, "cm", group="Geometri"), P("gap", "Katmanlar arası bekleme", 10.0, "s", group="Zamanlama"),
                          P("dt", "Kayıt aralığı", 0.5, "s", group="Zamanlama")],
                         Ch("t", "Zaman", "s"), [Ch("thk", "Toplam kalınlık", "nm"), Ch("layer", "Aktif katman no", ""), Ch("shutter", "Shutter", "")],
                         _ml_sweep, _ml, _ml_setup, _ml_an, plot_y=["thk", "layer"], kind="proses", point_delay=0.001)


def _ml_parse_fix(m):
    # "MgO (RF) 2" gibi boşluklu adları desteklemek için ayrıştırıcıyı sar
    import re
    def norm(s):
        out = []
        for part in s.split("/"):
            part = part.strip()
            mm = re.match(r"^(.*\S)\s+([0-9.]+)$", part)
            if mm:
                out.append(f"{mm.group(1).replace(' ', '_')} {mm.group(2)}")
        return " / ".join(out)
    for name in ("sweep", "model", "setup", "analyze"):
        f = getattr(m, name)
        def wrap(*a, _f=f):
            a = list(a)
            for i, v in enumerate(a):
                if isinstance(v, dict) and "stack" in v and "_normed" not in v:
                    v = dict(v)
                    v["stack"] = norm(v["stack"])
                    v["_normed"] = True
                    a[i] = v
            return _f(*a)
        setattr(m, name, wrap)
    return m


for _k in list(TARGETS):
    if " " in _k:
        TARGETS[_k.replace(" ", "_")] = TARGETS[_k]
_ml_parse_fix(multilayer)
extend("sputter", [cosp, multilayer], physics=r"""
## Co-sputter ve çok katmanlılar
İki (veya daha çok) konfokal hedef eşzamanlı çalıştırılarak alaşım bileşimi güç oranıyla ayarlanır: x_B = J_B/(J_A + J_B), J = R·ρ·N_A/M.
Döner alt tabaka homojenlik ve karışım için şarttır (aksi hâlde bileşim gradyanı — kombinatoryal kütüphaneler için bilinçli kullanılır).
Çok katmanlı spintronik yığınlarda (Ta/Pt/Co/MgO, Ta/CoFeB/MgO/CoFeB/Ta) her katman oranı ayrı kalibre edilir; reçete katman sırası + süre + shutter dizisidir.
""")
