"""
Ortak ölçüm fabrikaları ve analiz yardımcıları.

Birçok cihaz aynı tip ölçümü yapar (ör. R(T) hem transport istasyonunda, hem
PPMS'te, hem attoDRY'de, hem dilution fridge'de). Bu fonksiyonlar, aralıkları
cihaza göre ayarlanmış Measurement nesneleri üretir.
"""
from __future__ import annotations

import math

import numpy as np
from scipy import optimize

from ..core.model import Measurement, P, Ch
from ..core import physics as ph


# =========================================================================
# Analiz yardımcıları
# =========================================================================
def linfit(x, y):
    x, y = np.asarray(x), np.asarray(y)
    if len(x) < 2:
        return 0.0, 0.0, 0.0
    A = np.vstack([x, np.ones_like(x)]).T
    (m, c), res, *_ = np.linalg.lstsq(A, y, rcond=None)
    yfit = m * x + c
    ss = np.sum((y - y.mean()) ** 2) or 1
    r2 = 1 - np.sum((y - yfit) ** 2) / ss
    return float(m), float(c), float(r2)


def zero_crossings(x, y):
    x, y = np.asarray(x), np.asarray(y)
    s = np.sign(y)
    idx = np.where(np.diff(s) != 0)[0]
    out = []
    for i in idx:
        if y[i + 1] != y[i]:
            out.append(float(x[i] - y[i] * (x[i + 1] - x[i]) / (y[i + 1] - y[i])))
    return out


def fit_lorentz(x, y, deriv=False):
    """Lorentz (veya türevi) fit: dönüş (x0, hwhm, amp, offset)."""
    x, y = np.asarray(x), np.asarray(y)
    f = (lambda xx, x0, w, a, c: a * ph.dlorentz(xx, x0, abs(w)) + c) if deriv else \
        (lambda xx, x0, w, a, c: a * ph.lorentz(xx, x0, abs(w)) + c)
    c0 = float(np.median(y))
    if deriv:
        x0 = 0.5 * (x[np.argmax(y)] + x[np.argmin(y)])
        w0 = abs(x[np.argmax(y)] - x[np.argmin(y)]) * 0.87 + 1e-9
        a0 = (y.max() - y.min()) / 2
    else:
        k = int(np.argmax(np.abs(y - c0)))
        x0, a0 = x[k], y[k] - c0
        w0 = (x.max() - x.min()) / 20
    popt, _ = optimize.curve_fit(f, x, y, p0=[x0, w0, a0, c0], maxfev=20000)
    return float(popt[0]), abs(float(popt[1])), float(popt[2]), float(popt[3])


def branch_split(x):
    """Histerezis taramasını azalan ve artan kollara ayırır (indeks dizileri)."""
    x = np.asarray(x)
    k = int(np.argmin(x))
    return np.arange(0, k + 1), np.arange(k, len(x))


def loop_analysis(H, M, unit="Oe", yname="M"):
    H, M = np.asarray(H), np.asarray(M)
    # yüksek alan doğrusal arka planı (paramanyetik/diyamanyetik alt tabaka, Faraday)
    hi = np.abs(H) > 0.8 * np.max(np.abs(H))
    slope = 0.0
    if hi.sum() > 6:
        sp, _, _ = linfit(H[hi & (H > 0)], M[hi & (H > 0)]) if (hi & (H > 0)).sum() > 2 else (0, 0, 0)
        sn, _, _ = linfit(H[hi & (H < 0)], M[hi & (H < 0)]) if (hi & (H < 0)).sum() > 2 else (0, 0, 0)
        slope = 0.5 * (sp + sn)
    Mc = M - slope * H
    d, u = branch_split(H)
    hc_d = zero_crossings(H[d], Mc[d] - np.mean(Mc))
    hc_u = zero_crossings(H[u], Mc[u] - np.mean(Mc))
    Ms = 0.5 * (np.max(Mc) - np.min(Mc))
    out = [f"Doyum ({yname}s, arka plan çıkarılmış) = {Ms:.4g}",
           f"Yüksek alan eğimi (arka plan) = {slope:.4g} / {unit}"]
    if hc_d and hc_u:
        h1, h2 = hc_d[0], hc_u[-1]
        hc = 0.5 * (h2 - h1)
        heb = 0.5 * (h2 + h1)
        out.append(f"Koersivite Hc = {abs(hc):.4g} {unit}   (kollar: {h1:.4g}, {h2:.4g})")
        out.append(f"Değiş-tokuş kayması H_EB = {heb:.4g} {unit}")
        mr_d = np.interp(0, H[d][::-1], Mc[d][::-1]) if len(d) > 2 else float("nan")
        mr_u = np.interp(0, H[u], Mc[u]) if len(u) > 2 else float("nan")
        mr = 0.5 * (mr_d - mr_u)
        out.append(f"Kalıcı mıknatıslanma Mr = {mr:.4g}   →  Mr/Ms (karelik) = {mr / Ms if Ms else 0:.3f}")
    else:
        out.append("Sıfır geçişi bulunamadı (döngü kapanmamış ya da doyuma ulaşılmamış olabilir).")
    return "\n".join(out)


# =========================================================================
# Ortak parametre setleri
# =========================================================================
def p_noise(default=0.002, label="Gürültü seviyesi (göreli)"):
    return P("noise", label, default, "", min=0.0, max=1.0, group="Simülasyon",
             tip="Simülasyondaki rastgele gürültü genliği. Gerçek cihazda yok sayılır.")


def p_points(default=201, maximum=20001):
    return P("points", "Nokta sayısı", default, "", min=3, max=maximum, group="Tarama")


# =========================================================================
# 1) Histerezis döngüsü (MOKE / VSM / SQUID / AHE)
# =========================================================================
def mh_loop(key="loop", name="M–H histerezis döngüsü", Hmax=1000.0, Hlimit=20000.0,
            unit="Oe", ych=Ch("M", "Manyetik moment", "emu"), amp=1e-4, Hc=50.0,
            description="Alanı +Hmax → −Hmax → +Hmax tarayıp sinyali ölçer.",
            extra_params=None, extra_model=None, chi_default=0.0, notes=""):
    Hmax, Hlimit, amp, Hc = float(Hmax), float(Hlimit), float(amp), float(Hc)
    params = [
        P("Hmax", "Maksimum alan", Hmax, unit, min=0.0, max=Hlimit, group="Tarama",
          tip="Numunenin doyuma ulaştığından emin olun (düz bölge görülmeli)."),
        p_points(301),
        P("Hoffset", "Alan ofseti (ölçüm merkezi)", 0.0, unit, group="Tarama"),
        P("minor", "Minör döngü (Hmax'a doyurmadan)", False, group="Tarama",
          tip="İşaretliyse önce doyurulmaz, durum hafızası korunur."),
        P("amp", f"Sinyal genliği ({ych.label})", amp, ych.unit, group="Numune modeli"),
        P("Hc", "Koersivite (model)", Hc, unit, min=0.0, group="Numune modeli"),
        P("spread", "Anahtarlama alanı dağılımı (σ_ln)", 0.25, "", min=0.0, max=2.0, group="Numune modeli"),
        P("inter", "Etkileşim alanı dağılımı", 0.15 * Hc, unit, min=0.0, group="Numune modeli"),
        P("Heb", "Değiş-tokuş kayması (exchange bias)", 0.0, unit, group="Numune modeli"),
        P("sq", "Karelik (tersinmez oran)", 0.95, "", min=0.0, max=1.0, group="Numune modeli"),
        P("chi", "Doğrusal arka plan (para/diyamanyetik, Faraday)", chi_default, f"{ych.unit}/{unit}",
          group="Numune modeli"),
        P("drift", "Sinyal kayması (drift)", 0.0, f"{ych.unit}/nokta", group="Simülasyon"),
        p_noise(0.01),
    ] + (extra_params or [])

    def sweep(p):
        n = max(int(p["points"]) // 2, 2)
        return ph.sweep_loop(p["Hmax"], n) + p["Hoffset"]

    def setup(p, ctx):
        pr = ph.Preisach(max(p["Hc"], 1e-6), p["spread"], p["inter"] + 1e-9, 2500, ctx["rng"],
                         p["sq"], 0.0, Hk=max(3 * p["Hc"], 1e-3))
        ctx["state"]["pr"] = pr
        if not p["minor"]:
            pr.saturate(1)

    def model(H, p, ctx):
        scale = extra_model(H, p, ctx) if extra_model else 1.0
        m = ctx["state"]["pr"](H - p["Heb"])
        y = p["amp"] * scale * m + p["chi"] * H + p["drift"] * ctx["i"]
        y += ph.noise(ctx, p["noise"] * abs(p["amp"]))
        return {ych.key: y}

    def analyze(d, p):
        return loop_analysis(d["H"], d[ych.key], unit, ych.key)

    return Measurement(key, name, description, params, Ch("H", "Manyetik alan", unit), [ych],
                       sweep, model, setup, analyze, kind="ölçüm", notes=notes)


# =========================================================================
# 2) R(T) sıcaklık taraması
# =========================================================================
RT_MATERIALS = ["Metal (Bloch–Grüneisen)", "Metal + Kondo", "Süperiletken film", "Yarıiletken (aktivasyonlu)",
                "Ferromanyet (spin-dalga katkılı)", "Mott/VRH yalıtkan"]


def rt_sweep(key="rt", name="R(T) — direnç–sıcaklık", Tmin=2.0, Tmax=300.0, Tlo=1.8, Thi=400.0,
             description="Sıcaklığı sabit hızla tarayıp 4-uçlu direnci ölçer.", extra_ch=None):
    Tmin, Tmax, Tlo, Thi = float(Tmin), float(Tmax), float(Tlo), float(Thi)
    params = [
        P("T_start", "Başlangıç sıcaklığı", Tmax, "K", min=Tlo, max=Thi, group="Tarama"),
        P("T_end", "Bitiş sıcaklığı", Tmin, "K", min=Tlo, max=Thi, group="Tarama"),
        p_points(301),
        P("rate", "Tarama hızı", 2.0, "K/dk", min=0.01, max=20.0, group="Tarama",
          tip="Hızlı tarama numune–termometre arasında gecikmeye (termal lag) yol açar."),
        P("tau", "Termal gecikme sabiti", 20.0, "s", min=0.0, group="Tarama"),
        P("I", "Uyarma akımı", 10e-6, "A", min=1e-9, max=0.1, group="Elektrik",
          tip="Joule ısınmasını önlemek için düşük T'de akımı azaltın."),
        P("material", "Numune modeli", RT_MATERIALS[0], choices=RT_MATERIALS, group="Numune modeli"),
        P("rho0", "Kalıntı özdirenç ρ0", 5.0, "µΩ·cm", min=0.0, group="Numune modeli"),
        P("A", "Fonon katsayısı A", 40.0, "µΩ·cm", min=0.0, group="Numune modeli"),
        P("thetaD", "Debye sıcaklığı Θ_D", 240.0, "K", min=10.0, group="Numune modeli"),
        P("Tc", "Kritik sıcaklık Tc / T_K / Eg", 9.2, "K veya meV", min=0.0, group="Numune modeli"),
        P("L", "Voltaj ucu aralığı L", 1000.0, "µm", min=0.1, group="Geometri"),
        P("W", "Kanal genişliği W", 100.0, "µm", min=0.01, group="Geometri"),
        P("t", "Film kalınlığı t", 20.0, "nm", min=0.1, group="Geometri"),
        p_noise(0.0005),
    ]

    def sweep(p):
        return np.linspace(p["T_start"], p["T_end"], int(p["points"]))

    def setup(p, ctx):
        ctx["state"]["Ts"] = p["T_start"]
        n = int(p["points"])
        dT = abs(p["T_end"] - p["T_start"]) / max(n - 1, 1)
        ctx["state"]["dt"] = dT / (p["rate"] / 60.0)

    def rho_of_T(T, p):
        mat = p["material"]
        base = ph.bloch_gruneisen(T, p["rho0"], p["A"], p["thetaD"])
        if mat == "Metal + Kondo":
            return base + ph.kondo(T, 0.4, max(p["Tc"], 0.1))
        if mat == "Süperiletken film":
            return base * ph.sc_transition(T, p["Tc"], 0.05 + 0.01 * p["Tc"])
        if mat == "Yarıiletken (aktivasyonlu)":
            Eg = max(p["Tc"], 0.1) * 1e-3 * ph.e
            return p["rho0"] * math.exp(min(Eg / (2 * ph.kB * T), 60))
        if mat == "Ferromanyet (spin-dalga katkılı)":
            return base + 0.002 * p["A"] * T**2 / 100
        if mat == "Mott/VRH yalıtkan":
            T0 = max(p["Tc"], 1) * 1e3
            return p["rho0"] * math.exp(min((T0 / T) ** 0.25, 60))
        return base

    def model(Tset, p, ctx):
        st = ctx["state"]
        st["Ts"] = ph.thermal_relax(st["Ts"], Tset, st["dt"], p["tau"]) if p["tau"] > 0 else Tset
        T = st["Ts"]
        rho = rho_of_T(T, p)  # µΩ·cm
        R = rho * 1e-8 * (p["L"] * 1e-6) / ((p["W"] * 1e-6) * (p["t"] * 1e-9))
        R *= 1 + ph.noise(ctx, p["noise"])
        R += ph.noise(ctx, 2e-9 / p["I"])  # nanovoltmetre taban gürültüsü ~2 nV
        out = {"T": T, "R": R, "rho": R * (p["W"] * 1e-6) * (p["t"] * 1e-9) / (p["L"] * 1e-6) * 1e8,
               "V": R * p["I"]}
        return out

    def analyze(d, p):
        T, R = d["T"], d["R"]
        i300 = int(np.argmax(T))
        imin = int(np.argmin(T))
        lines = [f"R(Tmax={T[i300]:.1f} K) = {R[i300]:.5g} Ω,  R(Tmin={T[imin]:.2f} K) = {R[imin]:.5g} Ω"]
        if R[imin] > 0:
            lines.append(f"RRR = R({T[i300]:.0f}K)/R({T[imin]:.1f}K) = {R[i300] / R[imin]:.3f}")
        if p["material"] == "Süperiletken film":
            Rn = np.max(R[T < 3 * p["Tc"]]) if np.any(T < 3 * p["Tc"]) else np.max(R)
            o = np.argsort(T)
            Ts, Rs = T[o], R[o]
            for frac in (0.9, 0.5, 0.1):
                k = np.where(Rs > frac * Rn)[0]
                if len(k):
                    lines.append(f"T_c({int(frac * 100)}% Rn) ≈ {Ts[k[0]]:.3f} K")
        if p["tau"] > 0:
            lines.append(f"Not: termal gecikme τ={p['tau']} s, tarama hızı {p['rate']} K/dk → "
                         f"gecikme ≈ {p['rate'] / 60 * p['tau']:.3f} K. Isıtma/soğutma eğrileri arasında "
                         f"histerezis görürseniz hızı azaltın.")
        return "\n".join(lines)

    chans = [Ch("R", "Direnç", "Ω"), Ch("rho", "Özdirenç", "µΩ·cm"), Ch("V", "Voltaj", "V")] + (extra_ch or [])
    return Measurement(key, name, description, params, Ch("T", "Sıcaklık", "K"), chans,
                       sweep, model, setup, analyze, plot_y=["R"], point_delay=0.003)


# =========================================================================
# 3) Manyetotransport R(B): MR + Hall, farklı malzeme modelleri
# =========================================================================
MR_MODELS = ["Ferromanyet ince film (AMR+AHE, düzlem içi)", "PMA ferromanyet (AHE döngüsü)",
             "Metal / yarımetal (OMR + SdH)", "Topolojik yalıtkan (WAL + SdH)",
             "2DEG (kuantum Hall)", "Süperiletken (Hc2)", "Ağır metal/FM (SMR)"]


def rh_sweep(key="rh", name="R(B) — magnetodirenç ve Hall", Bmax=9.0, Blimit=14.0,
             description="Alanı tarayıp boyuna (Rxx) ve enine (Rxy) direnci aynı anda ölçer.",
             T_default=2.0, Tlo=0.01, Thi=400.0, model_default=None):
    Bmax, Blimit, T_default = float(Bmax), float(Blimit), float(T_default)
    params = [
        P("Bmax", "Maksimum alan", Bmax, "T", min=0.0, max=Blimit, group="Tarama"),
        p_points(401),
        P("mode", "Tarama tipi", "Döngü (+B→−B→+B)", choices=["Döngü (+B→−B→+B)", "Tek yön (−B→+B)", "0→+B"],
          group="Tarama"),
        P("T", "Numune sıcaklığı", T_default, "K", min=Tlo, max=Thi, group="Ortam"),
        P("angle", "Alan açısı (θ_H, düzlemden)", 90.0, "°", min=-360.0, max=360.0, group="Ortam",
          tip="90° = numune düzlemine dik (Hall geometrisi), 0° = düzlem içi, akıma paralel."),
        P("I", "Uyarma akımı", 1e-6, "A", min=1e-10, max=0.1, group="Elektrik"),
        P("model", "Numune modeli", model_default or MR_MODELS[2], choices=MR_MODELS, group="Numune modeli"),
        P("R0", "Sıfır alan Rxx", 100.0, "Ω", min=1e-6, group="Numune modeli"),
        P("n", "Taşıyıcı yoğunluğu n", 3e11 if (model_default or "").startswith("2DEG") else 1e19,
          "cm⁻³ (2DEG modelinde cm⁻²)", min=1e6, group="Numune modeli"),
        P("mu", "Hareketlilik µ", 3e5 if (model_default or "").startswith("2DEG") else 1000.0, "cm²/Vs", min=0.0,
          group="Numune modeli"),
        P("t", "Kalınlık", 20.0, "nm", min=0.1, group="Numune modeli"),
        P("carrier", "Baskın taşıyıcı", "elektron (n-tipi)", choices=["elektron (n-tipi)", "boşluk (p-tipi)"], group="Numune modeli"),
        P("F", "SdH frekansı F", 20.0, "T", min=0.0, group="Numune modeli"),
        P("mstar", "Efektif kütle m*/me", 0.1, "", min=0.001, group="Numune modeli"),
        P("Bphi", "Faz-koherans alanı Bφ", 0.05, "T", min=1e-4, group="Numune modeli"),
        P("Rahe", "Anomal Hall genliği", 1.0, "Ω", group="Numune modeli"),
        P("Hk", "Anizotropi/doyum alanı", 0.3, "T", min=1e-4, group="Numune modeli"),
        P("dR", "AMR / SMR genliği ΔR", 0.5, "Ω", group="Numune modeli"),
        P("Tc", "Tc (süperiletken)", 7.0, "K", min=0.0, group="Numune modeli"),
        P("Hc2", "Hc2(0)", 3.0, "T", min=0.0, group="Numune modeli"),
        P("misalign", "Hall ucu kayması (Rxx karışımı)", 0.01, "", group="Numune modeli",
          tip="Gerçek Hall barlarında uçlar tam karşılıklı olmaz; Rxy'ye Rxx sızar. Antisimetrizasyon bunu temizler."),
        p_noise(0.0005),
    ]

    def sweep(p):
        n = int(p["points"])
        if p["mode"].startswith("Döngü"):
            return ph.sweep_loop(p["Bmax"], max(n // 2, 2))
        if p["mode"].startswith("Tek"):
            return np.linspace(-p["Bmax"], p["Bmax"], n)
        return np.linspace(0, p["Bmax"], n)

    def setup(p, ctx):
        Hk = p["Hk"]
        ctx["state"]["sw"] = ph.StonerWohlfarth(Hk, 0.0, 0.0)
        pr = ph.Preisach(max(0.3 * Hk, 1e-4), 0.2, 0.03 * Hk, 2000, ctx["rng"], 1.0)
        pr.saturate(1)
        ctx["state"]["pr"] = pr

    def model(B, p, ctx):
        mdl = p["model"]
        R0, T = p["R0"], p["T"]
        th = math.radians(p["angle"])
        Bz, Bx = B * math.sin(th), B * math.cos(th)
        mu = p["mu"] * 1e-4  # m²/Vs
        t = p["t"] * 1e-9
        if mdl.startswith("2DEG"):
            n2d = p["n"] * 1e4  # cm⁻² → m⁻²
        else:
            n2d = p["n"] * 1e6 * t
        qsign = -1.0 if p["carrier"].startswith("elektron") else 1.0
        RH_ord = qsign * Bz / (n2d * ph.e) if n2d > 0 else 0.0
        Rxx, Rxy = R0, RH_ord
        if mdl.startswith("Ferromanyet"):
            sw = ctx["state"]["sw"]
            thM = sw.theta(B, p["angle"]) if True else 0
            mz = math.sin(thM)
            mx = math.cos(thM)
            Rxx = R0 + p["dR"] * mx**2 + 0.002 * R0 * abs(B) * 0.01
            Rxy = RH_ord + p["Rahe"] * mz
        elif mdl.startswith("PMA"):
            mz = ctx["state"]["pr"](Bz)
            Rxy = RH_ord + p["Rahe"] * mz
            Rxx = R0 * (1 - 0.0005 * abs(Bz))
        elif mdl.startswith("Metal"):
            Rxx = R0 * (1 + (mu * B) ** 2) * (1 + 0.02 * ph.lifshitz_kosevich(B, T, p["F"], p["mstar"], max(mu * 3, 0.01)))
        elif mdl.startswith("Topolojik"):
            G0 = ph.e**2 / (math.pi * ph.h)
            sigma0 = 1 / R0
            ds = ph.hln_correction(Bz, p["Bphi"] * (1 + T / 10), -0.5) * G0
            Rxx = 1 / (sigma0 + ds) * (1 + 0.01 * ph.lifshitz_kosevich(B, T, p["F"], p["mstar"], max(mu * 2, 0.01)))
            Rxx *= 1 + 0.02 * (mu * B) ** 2
        elif mdl.startswith("2DEG"):
            rxy, rxx = ph.quantum_hall(Bz, n2d, 0.1, T)
            if abs(Bz) < 0.3:
                rxy = abs(Bz) / (n2d * ph.e)
            Rxy = qsign * math.copysign(rxy, Bz)
            Rxx = R0 * (0.05 + rxx) if abs(Bz) > 0.3 else R0 * (1 + 0.1 * (mu * Bz) ** 2)
        elif mdl.startswith("Süperiletken"):
            Bc2 = p["Hc2"] * max(1 - (T / max(p["Tc"], 1e-3)) ** 2, 0)
            Rxx = R0 * ph.sc_transition(abs(B), Bc2, 0.05 * p["Hc2"] + 1e-3) if T < p["Tc"] else R0
        elif mdl.startswith("Ağır"):
            sw = ctx["state"]["sw"]
            thM = sw.theta(B, p["angle"])
            my = math.sin(thM)
            Rxx = R0 - p["dR"] * my**2
            Rxy = RH_ord + 0.3 * p["Rahe"] * math.sin(thM) * 0.2
        Rxy_meas = Rxy + p["misalign"] * Rxx
        Rxx *= 1 + ph.noise(ctx, p["noise"])
        Rxy_meas += ph.noise(ctx, p["noise"] * max(abs(Rxy), 1e-3 * R0) + 1e-9 / p["I"])
        return {"Rxx": Rxx, "Rxy": Rxy_meas, "MR": (Rxx / R0 - 1) * 100, "Vxx": Rxx * p["I"], "Vxy": Rxy_meas * p["I"]}

    def analyze(d, p):
        B, Rxx, Rxy = d["B"], d["Rxx"], d["Rxy"]
        lines = []
        # antisimetrizasyon: Rxy_A(B) = [Rxy(B) − Rxy(−B)]/2 ; simetrizasyon Rxx_S
        Bs = np.linspace(-np.max(np.abs(B)), np.max(np.abs(B)), 201)
        if np.min(B) < 0 < np.max(B):
            o = np.argsort(B)
            ry = np.interp(Bs, B[o], Rxy[o])
            rA = 0.5 * (ry - ry[::-1])
            rS = 0.5 * (ry + ry[::-1])
            hi = np.abs(Bs) > 0.6 * np.max(Bs)
            m, c, r2 = linfit(Bs[hi], rA[hi])
            if r2 < 0.9 or abs(math.sin(math.radians(p["angle"]))) < 0.05:
                lines.append(f"Hall eğimi güvenilir değil (R²={r2:.3f}, alan açısı {p['angle']}°): alanın dik bileşeni yok/küçük — n ve µ hesaplanmadı.")
                m = 0
            if m != 0:
                t = p["t"] * 1e-9
                n3 = 1 / (m * ph.e * t) * 1e-6
                n2 = 1 / (m * ph.e) * 1e-4
                typ = "elektron (n-tipi)" if m < 0 else "boşluk (p-tipi)"
                lines.append(f"Hall katsayısı (yüksek alan, antisimetrize) dRxy/dB = {m:.5g} Ω/T  (R²={r2:.4f})")
                lines.append(f"Taşıyıcı: {typ};  n_2D = {abs(n2):.4g} cm⁻²  |  n_3D = {abs(n3):.4g} cm⁻³")
                rs = np.interp(0, B[o], Rxx[o]) * 1.0
                mu_h = abs(m) / rs * 1e4 if rs else 0
                lines.append(f"Hall hareketliliği µ_H ≈ |R_H|/R_xx(0) (kare geometri varsayımı) = {mu_h:.4g} cm²/Vs")
                if abs(c) > 1e-6:
                    lines.append(f"Sıfıra ekstrapolasyon (anomal Hall katkısı) R_AHE ≈ {c:.4g} Ω")
            lines.append(f"Rxy'deki simetrik bileşen (uç kayması kaynaklı) maks: {np.max(np.abs(rS)):.4g} Ω")
        r0 = Rxx[np.argmin(np.abs(B))]
        lines.append(f"MR(Bmax) = {(Rxx[np.argmax(np.abs(B))] / r0 - 1) * 100:.4g} %")
        if p["model"].startswith("2DEG"):
            lines.append(f"Kuantum Hall platoları: RK/ν, RK = h/e² = {ph.RK:.3f} Ω  (ν=1,2,3,4: "
                         + ", ".join(f"{ph.RK / k:.2f}" for k in range(1, 5)) + " Ω)")
        return "\n".join(lines)

    return Measurement(key, name, description, params, Ch("B", "Manyetik alan", "T"),
                       [Ch("Rxx", "Boyuna direnç Rxx", "Ω"), Ch("Rxy", "Hall direnci Rxy", "Ω"),
                        Ch("MR", "Magnetodirenç", "%"), Ch("Vxx", "Vxx", "V"), Ch("Vxy", "Vxy", "V")],
                       sweep, model, setup, analyze, plot_y=["Rxx", "Rxy"], point_delay=0.003)


# =========================================================================
# 4) Açı taraması: AMR / PHE / SMR / USMR (Stoner–Wohlfarth)
# =========================================================================
def angle_sweep(key="angle", name="Açısal magnetotransport (AMR/PHE/SMR)", Blimit=9.0,
                description="Sabit alanda numuneyi (veya alanı) döndürüp Rxx ve Rxy'yi ölçer."):
    params = [
        P("B", "Sabit alan", 0.05, "T", min=0.0, max=Blimit, group="Tarama"),
        P("a_start", "Başlangıç açısı", 0.0, "°", group="Tarama"),
        P("a_end", "Bitiş açısı", 360.0, "°", group="Tarama"),
        p_points(361),
        P("plane", "Dönme düzlemi", "xy (düzlem içi)", choices=["xy (düzlem içi)", "xz", "yz"], group="Tarama",
          tip="xy: AMR+PHE; yz: SMR (AMR yok); xz: AMR+SMR karışık — SMR/AMR ayrımı için üç düzlemin hepsini ölçün."),
        P("I", "Uyarma akımı", 100e-6, "A", min=1e-9, group="Elektrik"),
        P("R0", "R⊥ (taban direnç)", 200.0, "Ω", group="Numune modeli"),
        P("dAMR", "AMR genliği ΔR_AMR", 1.0, "Ω", group="Numune modeli"),
        P("dSMR", "SMR genliği ΔR_SMR", 0.2, "Ω", group="Numune modeli"),
        P("geom", "Hall/boyuna oranı (W/L)", 0.2, "", group="Numune modeli"),
        P("HK", "Düzlem içi anizotropi alanı H_K", 0.002, "T", min=1e-6, group="Numune modeli"),
        P("easy", "Kolay eksen yönü", 0.0, "°", group="Numune modeli"),
        p_noise(0.0002),
    ]

    def sweep(p):
        return np.linspace(p["a_start"], p["a_end"], int(p["points"]))

    def setup(p, ctx):
        ctx["state"]["sw"] = ph.StonerWohlfarth(p["HK"], p["easy"], p["a_start"])

    def model(a, p, ctx):
        plane = p["plane"][:2]
        if plane == "xy":
            th = ctx["state"]["sw"].theta(p["B"], a)
            mx, my, mz = math.cos(th), math.sin(th), 0.0
        elif plane == "xz":
            r = math.radians(a)
            mx, my, mz = math.cos(r), 0.0, math.sin(r)
        else:
            r = math.radians(a)
            mx, my, mz = 0.0, math.cos(r), math.sin(r)
        Rxx = p["R0"] + p["dAMR"] * mx**2 - p["dSMR"] * my**2
        Rxy = p["geom"] * (p["dAMR"] + p["dSMR"]) * mx * my
        Rxx += ph.noise(ctx, p["noise"] * p["R0"])
        Rxy += ph.noise(ctx, p["noise"] * p["R0"] * 0.1)
        return {"Rxx": Rxx, "Rxy": Rxy, "phiM": math.degrees(math.atan2(my, mx))}

    def analyze(d, p):
        a, Rxx, Rxy = np.radians(d["angle"]), d["Rxx"], d["Rxy"]
        A = np.vstack([np.ones_like(a), np.cos(2 * a), np.sin(2 * a)]).T
        c, *_ = np.linalg.lstsq(A, Rxx, rcond=None)
        c2, *_ = np.linalg.lstsq(A, Rxy, rcond=None)
        amp = 2 * math.hypot(c[1], c[2])
        amp2 = 2 * math.hypot(c2[1], c2[2])
        return (f"Rxx = {c[0]:.5g} + {c[1]:.4g}·cos2φ + {c[2]:.4g}·sin2φ  →  ΔR_xx = {amp:.4g} Ω "
                f"(ΔR/R = {amp / c[0] * 100:.4g} %)\n"
                f"Rxy (PHE) ≈ {c2[0]:.4g} + {c2[1]:.4g}·cos2φ + {c2[2]:.4g}·sin2φ  →  ΔR_PHE = {amp2:.4g} Ω\n"
                f"İpucu: B ≫ H_K değilse M alanı tam takip etmez; eğri sin2φ'den sapar (SW modeli bunu gösterir).")

    return Measurement(key, name, description, params, Ch("angle", "Açı", "°"),
                       [Ch("Rxx", "Rxx", "Ω"), Ch("Rxy", "Rxy (PHE)", "Ω"), Ch("phiM", "M açısı", "°")],
                       sweep, model, setup, analyze, plot_y=["Rxx", "Rxy"], point_delay=0.003)


# =========================================================================
# 5) I–V karakteristiği
# =========================================================================
IV_MODELS = ["Ohmik direnç", "p-n diyot (Shockley)", "Tünel eklem (Simmons, MTJ)", "Josephson eklemi (RSJ)",
             "Süperiletken nanotel (histerezisli)", "Schottky kontak"]


def iv_sweep(key="iv", name="I–V karakteristiği", Imax=1e-3, description="Akım (veya gerilim) tarayıp gerilimi ölçer."):
    params = [
        P("src", "Kaynak modu", "Akım kaynağı", choices=["Akım kaynağı", "Gerilim kaynağı"], group="Tarama"),
        P("Smax", "Maksimum kaynak değeri", Imax, "A veya V", group="Tarama"),
        p_points(401),
        P("bidir", "Çift yönlü tarama (histerezis kontrolü)", True, group="Tarama"),
        P("compl", "Uyum (compliance) sınırı", 10.0, "V veya A", min=0, group="Elektrik",
          tip="Kaynak bu değeri aşmaz — numuneyi korur. MTJ için ~0.5 V, nanotel için ~1 V önerilir."),
        P("model", "Cihaz modeli", IV_MODELS[0], choices=IV_MODELS, group="Numune modeli"),
        P("R", "Direnç / Rn / R_P", 100.0, "Ω", min=1e-6, group="Numune modeli"),
        P("Ic", "Ic / Is (doyum akımı)", 1e-4, "A", min=0.0, group="Numune modeli"),
        P("T", "Sıcaklık", 300.0, "K", min=0.01, group="Numune modeli"),
        P("barrier", "Bariyer yüksekliği φ / TMR oranı", 1.0, "eV veya %", group="Numune modeli"),
        P("state", "MTJ durumu", "P (paralel)", choices=["P (paralel)", "AP (antiparalel)"], group="Numune modeli"),
        p_noise(0.001),
    ]

    def sweep(p):
        n = int(p["points"])
        s = p["Smax"]
        if p["bidir"]:
            q = max(n // 4, 2)
            return np.concatenate([np.linspace(0, s, q), np.linspace(s, -s, 2 * q)[1:], np.linspace(-s, 0, q)[1:]])
        return np.linspace(-s, s, n)

    def setup(p, ctx):
        ctx["state"]["sc"] = True  # nanotel süperiletken durumda başlar

    def device_V(I, p, ctx):
        mdl = p["model"]
        R = p["R"]
        if mdl == "Ohmik direnç":
            return I * R
        if mdl.startswith("p-n"):
            Vt = ph.kB * p["T"] / ph.e
            return 1.5 * Vt * math.log(max(I / max(p["Ic"], 1e-15) + 1, 1e-30)) + I * R * 0.01 if I > -p["Ic"] * 0.999 else -50
        if mdl.startswith("Tünel"):
            R_ = R * (1 + p["barrier"] / 100) if p["state"].startswith("AP") else R
            # Simmons/Brinkman: G(V) = G0(1 + (V/V0)²) → V(I) çözümü (Newton)
            V0 = 0.4 * max(p["barrier"] / 100 if p["state"].startswith("AP") else 1.0, 0.3)
            V = I * R_
            for _ in range(30):
                f = V / R_ * (1 + V**2 / (3 * V0**2)) - I
                df = (1 + V**2 / V0**2) / R_
                V -= f / df
            return V
        if mdl.startswith("Josephson"):
            return ph.rsj_voltage(I, p["Ic"] * (1 - (p["T"] / 9.2) ** 2 if p["T"] < 9.2 else 0), R)
        if mdl.startswith("Süperiletken nanotel"):
            Ir = 0.3 * p["Ic"]  # geri dönüş akımı (Joule ısınmalı sıcak nokta)
            st = ctx["state"]
            if st["sc"] and abs(I) > p["Ic"]:
                st["sc"] = False
            elif not st["sc"] and abs(I) < Ir:
                st["sc"] = True
            return 0.0 if st["sc"] else I * R
        if mdl.startswith("Schottky"):
            Vt = ph.kB * p["T"] / ph.e
            Is = p["Ic"]
            return 1.1 * Vt * math.asinh(I / (2 * max(Is, 1e-15))) * 2 + I * R * 0.05
        return I * R

    def model(s, p, ctx):
        if p["src"] == "Akım kaynağı":
            I = s
            V = device_V(I, p, ctx)
            if abs(V) > p["compl"]:
                V = math.copysign(p["compl"], V)
        else:
            V = s
            # gerilim kaynağı: I(V)'yi bisection ile çöz
            lo, hi = -1.0, 1.0
            for _ in range(80):
                mid = 0.5 * (lo + hi)
                if device_V(mid, p, ctx) < V:
                    lo = mid
                else:
                    hi = mid
            I = 0.5 * (lo + hi)
            if abs(I) > p["compl"]:
                I = math.copysign(p["compl"], I)
        V += ph.noise(ctx, p["noise"] * max(abs(V), 1e-6))
        return {"I": I, "V": V, "dVdI": V / I if abs(I) > 1e-15 else float("nan")}

    def analyze(d, p):
        I, V = d["I"], d["V"]
        small = np.abs(I) < 0.2 * np.max(np.abs(I))
        m, c, r2 = linfit(I[small], V[small]) if small.sum() > 3 else (0, 0, 0)
        out = [f"Sıfır civarı diferansiyel direnç dV/dI = {m:.5g} Ω  (R²={r2:.4f})"]
        if p["model"].startswith(("Josephson", "Süperiletken")):
            sc = np.abs(V) < 1e-7
            if sc.any():
                out.append(f"Kritik akım (V≈0 bölgesinin sınırı) Ic ≈ {np.max(np.abs(I[sc])):.4g} A")
        if p["model"].startswith("Tünel"):
            out.append("TMR = (R_AP − R_P)/R_P; iki durumu ayrı ayrı ölçüp karşılaştırın.")
        return "\n".join(out)

    return Measurement(key, name, description, params, Ch("S", "Kaynak değeri", "A/V"),
                       [Ch("I", "Akım", "A"), Ch("V", "Gerilim", "V"), Ch("dVdI", "V/I", "Ω")],
                       sweep, model, setup, analyze, plot_y=["V"], point_delay=0.002)


# =========================================================================
# 6) Genel zaman serisi (prosesler: biriktirme, aşındırma, tavlama…)
# =========================================================================
def time_process(key, name, description, params, channels, model, duration_key="duration",
                 dt_key="dt", analyze=None, setup=None, kind="proses", plot_y=None, notes="", logy=False):
    def sweep(p):
        n = int(max(p[duration_key] / max(p[dt_key], 1e-6), 2)) + 1
        n = min(n, 20001)
        return np.linspace(0, p[duration_key], n)
    return Measurement(key, name, description, params, Ch("t", "Zaman", "s"), channels, sweep, model,
                       setup, analyze, plot_y=plot_y, kind=kind, point_delay=0.002, notes=notes, logy=logy)


# =========================================================================
# 7) 2B raster harita fabrikası
# =========================================================================
def p_raster(x_len=10.0, y_len=10.0, n=64, unit="µm", group="Tarama"):
    return [P("x0", "X başlangıç", 0.0, unit, group=group), P("x1", "X bitiş", float(x_len), unit, group=group),
            P("nx", "X piksel sayısı", n, "", min=4, max=1024, group=group),
            P("y0", "Y başlangıç", 0.0, unit, group=group), P("y1", "Y bitiş", float(y_len), unit, group=group),
            P("ny", "Y piksel (satır) sayısı", n, "", min=2, max=1024, group=group,
              tip="Toplam nokta = nx × ny. Hızlı önizleme için 32×32 ile başlayın.")]


def raster(key, name, description, params, x, y, channels, model, analyze=None, setup=None, plot_y=None, kind="ölçüm", notes=""):
    """x hızlı (satır içi), y yavaş (satır) tarama ekseni olan 2B ölçüm. model(x, p, ctx) içinde y = ctx['y']."""
    return Measurement(key, name, description, params, x, channels,
                       lambda p: np.linspace(p["x0"], p["x1"], int(p["nx"])), model, setup, analyze,
                       plot_y=plot_y, kind=kind, point_delay=0.0003, notes=notes, y=y,
                       sweep_y=lambda p: np.linspace(p["y0"], p["y1"], int(p["ny"])))


def grid(d, p, key):
    """Kaydedilen raster kanalını (ny, nx) diziye çevirir (eksik satırlar atılır)."""
    nx = int(p["nx"])
    z = np.asarray(d[key], float)
    ny = len(z) // nx
    return z[: ny * nx].reshape(ny, nx)


def plane_level(Z):
    ny, nx = Z.shape
    yy, xx = np.mgrid[0:ny, 0:nx]
    A = np.column_stack([xx.ravel(), yy.ravel(), np.ones(Z.size)])
    c, *_ = np.linalg.lstsq(A, Z.ravel(), rcond=None)
    return Z - (A @ c).reshape(Z.shape), c


def radial_period(Z, pixel):
    """Görüntünün radyal ortalamalı güç spektrumundan baskın periyot."""
    F = np.abs(np.fft.fftshift(np.fft.fft2(Z - Z.mean()))) ** 2
    ny, nx = Z.shape
    ky, kx = np.mgrid[-ny // 2:ny - ny // 2, -nx // 2:nx - nx // 2]
    k = np.hypot(kx / nx, ky / ny)
    bins = np.linspace(0, 0.5, 60)
    idx = np.digitize(k.ravel(), bins)
    prof = np.array([F.ravel()[idx == i].mean() if np.any(idx == i) else 0 for i in range(1, len(bins))])
    prof[:2] = 0
    kk = 0.5 * (bins[1:] + bins[:-1])
    j = int(np.argmax(prof))
    return pixel / kk[j] if kk[j] > 0 else float("nan")
