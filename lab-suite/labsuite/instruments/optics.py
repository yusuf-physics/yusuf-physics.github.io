"""Optik: lazer kontrolcüleri (akım + TEC), Raman/PL mikro-spektroskopi, Brillouin ışık saçılması (BLS)."""
import math

import numpy as np
from scipy import optimize

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, fit_lorentz


# =============================================================================
# Lazer kontrolcüsü
# =============================================================================
def _ith(p):
    return p["Ith25"] * math.exp((p["T"] - 25) / p["T0"])


def _liv(I, p, ctx):
    Ith = _ith(p)
    eta = p["eta"] * math.exp(-(p["T"] - 25) / p["T1"])
    if I < Ith:
        P = 0.002 * p["eta"] * I * (I / Ith) ** 2  # kendiliğinden yayılım
    else:
        P = eta * (I - Ith) + 0.002 * p["eta"] * Ith
        P *= 1 - 0.5 * max(I - 0.8 * p["Imax"], 0) / p["Imax"]  # termal bükülme (rollover)
    if p["kink"] > 0 and I > p["kink"]:
        P *= 0.97  # mod sıçraması / kink
    Vf = p["V0"] + I * 1e-3 * p["Rs"]
    P = max(P, 0) * (1 + ph.noise(ctx, p["noise"]))
    return {"P": P, "V": Vf, "PCE": P / (Vf * I) * 100 if I > 0 else 0.0, "Ipd": P * p["resp"] * 1e3}


def _liv_an(d, p):
    I, P = d["I"], d["P"]
    m = P > 0.15 * np.max(P)
    m &= I < 0.8 * p["Imax"]
    s, c, r2 = linfit(I[m], P[m])
    Ith = -c / s if s else float("nan")
    dV = np.gradient(d["V"], I * 1e-3)
    return (f"Eşik akımı I_th = {Ith:.2f} mA (doğrusal ekstrapolasyon; model {_ith(p):.2f} mA)\n"
            f"Eğim verimi η_d = dP/dI = {s:.4f} W/A  → dış kuantum verimi η_ext = η_d·λ/(1.2398) = {s * p['wl'] / 1239.8:.3f}\n"
            f"Seri direnç dV/dI (yüksek akım) ≈ {np.median(dV[-20:]):.2f} Ω\n"
            f"Karakteristik sıcaklık T0: farklı T'lerde ölçüp ln(I_th) – T eğiminden T0 = 1/eğim bulunur.")


las_liv = Measurement(
    "liv", "L–I–V karakteristiği",
    "Sürüş akımı taranır; optik güç (fotodiyot/güç ölçer) ve ileri gerilim kaydedilir. Eşik, eğim verimi, seri direnç.",
    [P("Imax", "Maks. akım (yazılım sınırı)", 120.0, "mA", min=0, max=5000, group="Tarama",
       tip="Lazerin mutlak maksimum akımını (datasheet) ASLA aşmayın; kontrolcüde donanım sınırı (LIM) ayrıca ayarlanmalı."),
     p_points(241), P("T", "TEC set sıcaklığı", 25.0, "°C", min=5, max=60, group="TEC"),
     P("wl", "Dalga boyu", 780.0, "nm", group="Lazer modeli"), P("Ith25", "Eşik akımı @25°C", 30.0, "mA", group="Lazer modeli"),
     P("T0", "Karakteristik sıcaklık T0", 80.0, "K", group="Lazer modeli"), P("T1", "Verim sıcaklığı T1", 200.0, "K", group="Lazer modeli"),
     P("eta", "Eğim verimi", 0.8, "mW/mA", group="Lazer modeli"), P("V0", "Açılma gerilimi", 1.6, "V", group="Lazer modeli"),
     P("Rs", "Seri direnç", 4.0, "Ω", group="Lazer modeli"), P("kink", "Kink akımı (0=yok)", 0.0, "mA", group="Lazer modeli"),
     P("resp", "Fotodiyot duyarlılığı", 0.5, "A/W", group="Lazer modeli"), p_noise(0.003)],
    Ch("I", "Sürüş akımı", "mA"), [Ch("P", "Optik güç", "mW"), Ch("V", "İleri gerilim", "V"), Ch("PCE", "Güç dönüşüm verimi", "%"),
                                   Ch("Ipd", "Monitör PD akımı", "µA")],
    lambda p: np.linspace(0, p["Imax"], int(p["points"])), _liv, None, _liv_an, plot_y=["P"])


def _tune(T, p, ctx):
    lam_gain = p["wl"] + p["dl_gain"] * (T - 25)
    lam_cav = p["wl"] + p["dl_cav"] * (T - 25)
    FSR = p["wl"] ** 2 / (2 * p["ng"] * p["Lc"] * 1e6)  # nm
    # en yakın boyuna modu seç (kazanç tepesine en yakın)
    k = round((lam_gain - lam_cav) / FSR)
    lam = lam_cav + k * FSR
    return {"lam": lam + ph.noise(ctx, 0.0005), "mode": k, "FSR": FSR}


las_tune = Measurement(
    "tuning", "Sıcaklık ayarı ve mod sıçramaları λ(T)",
    "TEC sıcaklığı taranır; dalga ölçer ile λ kaydedilir. Kazanç kayması (~0.25 nm/K) ile kavite modu kayması (~0.07 nm/K) farkı mod sıçramalarına yol açar.",
    [P("T0", "Min. sıcaklık", 15.0, "°C", min=5, group="Tarama"), P("T1", "Maks. sıcaklık", 40.0, "°C", max=60, group="Tarama"), p_points(500),
     P("I", "Sabit akım", 80.0, "mA", group="Sürüş"), P("wl", "λ @25°C", 780.0, "nm", group="Lazer modeli"),
     P("dl_gain", "Kazanç tepesi kayması", 0.25, "nm/K", group="Lazer modeli"), P("dl_cav", "Kavite modu kayması", 0.065, "nm/K", group="Lazer modeli"),
     P("ng", "Grup kırılma indisi", 3.6, "", group="Lazer modeli"), P("Lc", "Kavite uzunluğu", 0.5, "mm", group="Lazer modeli")],
    Ch("T", "TEC sıcaklığı", "°C"), [Ch("lam", "Dalga boyu", "nm"), Ch("mode", "Mod numarası", ""), Ch("FSR", "Mod aralığı", "nm")],
    lambda p: np.linspace(p["T0"], p["T1"], int(p["points"])), _tune, None,
    lambda d, p: (f"Mod aralığı FSR = λ²/(2 n_g L) = {np.mean(d['FSR']):.4f} nm; mod sıçrama sayısı = {int(np.sum(np.abs(np.diff(d['mode'])) > 0))}\n"
                  f"Sürekli ayar eğimi ≈ {p['dl_cav']} nm/K. Mod sıçramasız ayar için ECDL (dış kaviteli) + piezo/akım ileri beslemesi kullanılır."),
    plot_y=["lam"])


def _tec(t, p, ctx):
    st = ctx["state"]
    if "T" not in st:
        st.update(T=p["Tstart"], integ=0.0, prev_e=0.0)
    dt = p["dt"]
    sp = p["Tset"]
    e_ = sp - st["T"]
    st["integ"] += e_ * dt
    der = (e_ - st["prev_e"]) / dt
    st["prev_e"] = e_
    u = p["Kp"] * e_ + p["Ki"] * st["integ"] + p["Kd"] * der
    u = max(min(u, p["Imax"]), -p["Imax"])
    # birinci dereceden termal model + Peltier ısı pompası
    Tamb = 25.0
    dT = (u * p["k_pelt"] - (st["T"] - Tamb) / p["Rth"]) / p["Cth"] * dt
    st["T"] += dT + ph.noise(ctx, 0.0005)
    return {"Tlas": st["T"], "Itec": u, "err": sp - st["T"]}


def _tec_an(d, p):
    T, t = d["Tlas"], d["t"]
    sgn = 1 if p["Tset"] >= p["Tstart"] else -1
    over = max(0.0, float(np.max(sgn * (T - p["Tset"]))))
    out = np.where(np.abs(T - p["Tset"]) > 0.01)[0]
    settle = t[out[-1]] if len(out) else 0.0
    tail = T[t > t[-1] - 10]
    return (f"Aşma (overshoot) = {over:.3f} K; ±10 mK içine oturma ≈ {settle:.1f} s; son 10 s std = {np.std(tail) * 1e3:.2f} mK\n"
            "Ziegler–Nichols: Ki=Kd=0 ile salınım başlayana dek Kp'yi artır → Ku, Tu; Kp=0.6Ku, Ki=1.2Ku/Tu, Kd=0.075·Ku·Tu.")


las_tec = Measurement(
    "tec_step", "TEC PID adım yanıtı",
    "Set sıcaklığı değiştirilir; PID kazançlarıyla aşma (overshoot), oturma süresi ve kararlı durum hatası incelenir.",
    [P("duration", "Süre", 120.0, "s", group="Tarama"), P("dt", "Örnekleme", 0.1, "s", group="Tarama"),
     P("Tstart", "Başlangıç T", 25.0, "°C", group="TEC"), P("Tset", "Hedef T", 20.0, "°C", min=5, max=60, group="TEC"),
     P("Kp", "P kazancı", 2.0, "A/K", group="PID"), P("Ki", "I kazancı", 0.2, "A/(K·s)", group="PID"), P("Kd", "D kazancı", 0.5, "A·s/K", group="PID"),
     P("Imax", "TEC akım sınırı", 1.5, "A", group="TEC"), P("k_pelt", "Peltier pompalama (−)", -1.0, "W/A", group="Termal model"),
     P("Rth", "Isıl direnç", 10.0, "K/W", group="Termal model"), P("Cth", "Isı sığası", 2.0, "J/K", group="Termal model")],
    Ch("t", "Zaman", "s"), [Ch("Tlas", "Lazer sıcaklığı", "°C"), Ch("Itec", "TEC akımı", "A"), Ch("err", "Hata", "K")],
    lambda p: np.arange(0, p["duration"], p["dt"]), _tec, None,
    lambda d, p: _tec_an(d, p),
    plot_y=["Tlas"])


def _stab(t, p, ctx):
    st = ctx["state"]
    st["rw"] = st.get("rw", 0.0) + ph.noise(ctx, p["rw"])
    drift = p["drift"] * t / 3600
    P = p["P0"] * (1 + ph.noise(ctx, p["white"]) + st["rw"] + drift + p["osc"] * math.sin(2 * math.pi * t / p["Tosc"]))
    return {"P": P}


def _allan(d, p):
    y = d["P"] / np.mean(d["P"])
    tau0 = p["dt"]
    out = []
    m = 1
    while m < len(y) // 4:
        n = len(y) // m
        ym = y[: n * m].reshape(n, m).mean(axis=1)
        adev = math.sqrt(0.5 * np.mean(np.diff(ym) ** 2))
        out.append((m * tau0, adev))
        m *= 2
    best = min(out, key=lambda x: x[1]) if out else (0, 0)
    tab = "\n".join(f"  τ = {t:8.2f} s   σ_A = {a:.3e}" for t, a in out)
    return (f"Allan sapması (göreli güç):\n{tab}\nEn iyi kararlılık σ_A = {best[1]:.2e} @ τ = {best[0]:.1f} s\n"
            "Eğim −½: beyaz gürültü, 0: titreşim (flicker) tabanı, +½: rastgele yürüyüş, +1: doğrusal drift.")


las_stab = Measurement(
    "stability", "Güç kararlılığı ve Allan sapması",
    "Uzun süreli güç kaydı; beyaz gürültü, rastgele yürüyüş ve drift'i Allan sapması ile ayırır.",
    [P("duration", "Süre", 3600.0, "s", group="Tarama"), P("dt", "Örnekleme", 1.0, "s", group="Tarama"),
     P("P0", "Ortalama güç", 10.0, "mW", group="Lazer modeli"), P("white", "Beyaz gürültü", 1e-3, "", group="Lazer modeli"),
     P("rw", "Rastgele yürüyüş adımı", 2e-5, "", group="Lazer modeli"), P("drift", "Drift", 1e-3, "1/saat", group="Lazer modeli"),
     P("osc", "Klima salınımı genliği", 5e-4, "", group="Lazer modeli"), P("Tosc", "Salınım periyodu", 900.0, "s", group="Lazer modeli")],
    Ch("t", "Zaman", "s"), [Ch("P", "Güç", "mW")], lambda p: np.arange(0, p["duration"], p["dt"]), _stab, None, _allan,
    plot_y=["P"], point_delay=0.0005)

register(Instrument(
    key="laser", name="Lazer Kontrolcüleri (diyot akım sürücüsü + TEC)", icon="🔴", categories=["optik", "olcum"],
    models="Thorlabs ITC4001 / CLD1015 / LDC205C + TED200C, Toptica DLC pro, Koheras/NKT, Newport 6000; ECDL; fs: Coherent Chameleon, Light Conversion Pharos",
    summary="Yarıiletken diyot lazerlerin düşük gürültülü akım sürüşü ve termoelektrik sıcaklık kontrolü; L–I–V, dalga boyu ayarı, kararlılık ölçümleri.",
    physics=r"""
# Lazer Diyotu ve Kontrolcü — Fizik

## 1. Yarıiletken lazer
p-n (çoklu kuantum kuyulu) aktif bölgeye akım enjeksiyonu → **nüfus terslenmesi**: elektron yarı-Fermi seviyeleri farkı > foton enerjisi (Bernard–Duraffourg).
Kavite: kırılmış yüzeyler (Fabry–Perot, R ≈ %30) veya DFB/DBR ızgara. Eşik koşulu: kazanç = kayıp:
```
   Γ g_th = α_i + (1/2L) ln(1/(R1 R2))
   P = η_i (hν/e)(I − I_th) · α_m/(α_i + α_m)      (eşik üstü)
```
- **Eşik akımı sıcaklığı**: I_th(T) = I_0 exp(T/T0); T0 ≈ 50–150 K (InGaAsP düşük, GaAs yüksek).
- **Dalga boyu**: kazanç tepesi ~0.25–0.3 nm/K, kavite modu (kırılma indisi) ~0.06–0.1 nm/K kayar → **mod sıçraması**.
  Boyuna mod aralığı Δλ = λ²/(2 n_g L).
- **Çizgi genişliği** (Schawlow–Townes–Henry): Δν = (v_g² hν n_sp α_m g)/(8π P)·(1 + α_H²), α_H: Henry faktörü (3–6).

## 2. Akım sürücüsü
Sabit akım (ACC) veya sabit güç (APC, monitör fotodiyot geri beslemesi). Kritik özellikler: **düşük gürültü** (< 1 µA rms),
**yumuşak başlatma (slow start)**, **akım sınırı (LIM)**, **ters gerilim koruması**, **ESD/geçici rejim koruması** (lazer diyotu ns'lik aşırı akımla ölür!).
Modülasyon girişi ile akım modülasyonu (frekans kilitleme, lock-in).

## 3. TEC (termoelektrik soğutucu)
Peltier etkisi: Q̇ = Π I = S T I (S: Seebeck katsayısı). Net soğutma: Q̇_c = S T_c I − ½ I² R − K ΔT.
PID kontrolü termistör (NTC, Steinhart–Hart: 1/T = A + B ln R + C ln³ R) veya AD590/Pt100 ile. Kararlılık mK seviyesi.
Lazer sıcaklığını 1 mK sabitlemek ≈ 0.25 pm (~100 MHz @780 nm) dalga boyu kararlılığı demektir.

## 4. Kararlılık metrikleri
- **RIN** (bağıl şiddet gürültüsü), dB/Hz
- **Allan sapması** σ_A(τ): farklı zaman ölçeklerinde gürültü türlerini ayırır (metroloji standardı).
""",
    components=[("Akım kaynağı (ACC/APC)", "Düşük gürültülü, sınırlı akım; modülasyon girişi (DC–MHz)."),
                ("TEC sürücü + PID", "Bipolar akım ile ısıtma/soğutma; termistör girişi."),
                ("Lazer montajı (TO-can/butterfly, LDM9T vb.)", "Isı emici, TEC, termistör ve koruyucu devre; pin konfigürasyonu (A/C ortak) doğru seçilmeli."),
                ("Monitör fotodiyot", "Arka yüzeyden çıkan ışığı ölçer; APC modunda geri besleme."),
                ("İnterlock ve anahtarlı kilit", "Güvenlik: kapı açılırsa lazer kapanır."),
                ("Dış kavite (ECDL) / izolatör", "Optik geri yansıma lazeri kararsızlaştırır; izolatör (≥ 35 dB) şart.")],
    manual=r"""
# Lazer Kontrolcüsü — Güvenli Başlatma
1. **Pin konfigürasyonunu** (AG/CG, LD anot/katot, PD) datasheet ile doğrulayın; ESD bilekliği takın.
2. Kontrolcüde **akım sınırı (LIM)** değerini lazerin mutlak maksimumunun altına ayarlayın (donanım potu).
3. TEC'i önce açın, hedef sıcaklığa ulaşmasını bekleyin (±0.01 K). TEC kapalıyken lazeri yüksek akımla sürmeyin.
4. Lazer çıkışını açın (soft start); akımı yavaşça eşiğe kadar artırın, güç ölçerle izleyin.
5. Arayüzde **L–I–V** ölçümünü Imax ≤ LIM ile çalıştırın. Mod sıçramalarını görmek için λ(T) taraması.
6. Kapanış: akımı sıfıra indir → lazer çıkışı kapat → TEC kapat.
""",
    troubleshooting=[("Lazer ışık vermiyor", "Ters bağlantı (pin), interlock açık, akım eşik altı.", "Pin konfigürasyonu; interlock; LD gerilimini ölçün (ileri gerilim ~1.5–2 V olmalı)."),
                     ("Eşik akımı zamanla artıyor", "Yüzey (facet) hasarı (COD), yaşlanma, aşırı sıcaklık.", "Gücü azaltın, optik geri yansımayı engelleyin; lazeri değiştirin."),
                     ("Güç dalgalı / mod sıçrıyor", "Optik geri besleme, sıcaklık kararsızlığı.", "Optik izolatör; TEC PID ayarı; akım/T çalışma noktası değiştirin."),
                     ("TEC salınım yapıyor", "PID kazançları yüksek.", "Kp'yi azaltın, Ki'yi düşürün; Ziegler–Nichols ile yeniden ayarlayın."),
                     ("TEC ısınıyor, soğutmuyor", "TEC polaritesi ters.", "TEC bağlantısını ters çevirin; sürücüde polarite ayarı.")],
    limits=["Diyot lazerin mutlak maksimum akımı ve ters gerilimi (tipik 2 V) asla aşılmamalı.", "TEC: ΔT_max ~60–70 K; çalışma 5–60 °C (yoğuşma: çiğ noktasının altına soğutmayın!).",
            "Akım sürücü sınırları: ITC4001 1 A, CLD1015 1.5 A."],
    safety=["Sınıf 3B/4 lazer: dalga boyuna uygun OD'li gözlük; IR lazerler görünmez — kızılötesi kart kullanın.",
            "Işın yolunu kapalı tutun, ışın sonlandırıcı (beam dump) kullanın.", "Yüksek güçte yanma/yangın riski: yanıcı malzemeleri uzaklaştırın."],
    maintenance=["Termistör kalibrasyonu (Steinhart–Hart katsayıları).", "Optik yüzey temizliği; fiber konnektör uç kontrolü (mikroskop)."],
    references=["L. A. Coldren, S. W. Corzine, M. Mašanović, 'Diode Lasers and Photonic Integrated Circuits' (Wiley)",
                "D. W. Allan, Proc. IEEE 54, 221 (1966) — Allan sapması", "Thorlabs ITC4000 Series Manual"],
    measurements=[las_liv, las_tune, las_tec, las_stab],
))


# =============================================================================
# Raman / PL mikro-spektroskopi
# =============================================================================
RAMAN = {
    "Si (100)": [(520.7, 3.0, 1.0)],
    "Grafen (tek katman)": [(1582, 14, 0.5), (2685, 30, 1.6)],
    "Grafen (kusurlu)": [(1350, 25, 0.4), (1585, 16, 0.5), (1620, 12, 0.1), (2690, 35, 0.7)],
    "MoS2 (tek katman)": [(385.0, 4.0, 1.0), (404.5, 5.0, 1.1)],
    "MoS2 (yığın)": [(383.0, 3.0, 1.0), (408.5, 3.5, 1.6)],
    "hBN": [(1366, 9, 1.0)],
    "Elmas": [(1332.5, 2.5, 1.0)],
    "WSe2 (tek katman)": [(250, 4, 1.0), (260, 5, 0.4)],
}


def _raman(w, p, ctx):
    T = p["T"] + p["heat"] * p["power"]
    I = 0.0
    for (w0, fw, a) in RAMAN[p["mat"]]:
        ws = w0 - 0.022 * (T - 295)  # anharmonik kayma (yaklaşık −0.022 cm⁻¹/K, Si)
        fw_ = fw * (1 + 0.002 * (T - 295))
        x = ph.h * ph.c_light * w0 * 100 / (ph.kB * T)
        nB = 1 / (math.exp(min(x, 700)) - 1)
        I += a * (nB + 1) * ph.lorentz(w, ws, fw_ / 2)          # Stokes
        I += a * nB * ph.lorentz(w, -ws, fw_ / 2)               # anti-Stokes
    I = I * p["A"] * p["power"] * p["t_int"] + p["bg"] * p["t_int"] * (1 + 2e-4 * abs(w))
    if abs(w) < 60:
        I += 1e5 * math.exp(-abs(w) / 8) * (0 if p["notch"] else 1)
    I = ctx["rng"].poisson(max(I, 0))
    return {"counts": float(I)}


def _raman_an(d, p):
    w, I = d["shift"], d["counts"]
    out = []
    for (w0, fw, a) in RAMAN[p["mat"]]:
        m = (w > w0 - 60) & (w < w0 + 60)
        if m.sum() > 8:
            try:
                x0, hw, amp, c = fit_lorentz(w[m], I[m])
                out.append(f"Tepe {w0:.1f} cm⁻¹ → ölçülen {x0:.2f} cm⁻¹, FWHM {2 * hw:.2f} cm⁻¹, genlik {amp:.0f}")
            except Exception:
                pass
    pk = RAMAN[p["mat"]][0][0]
    ms, ma = (w > pk - 15) & (w < pk + 15), (w < -pk + 15) & (w > -pk - 15)
    if ma.sum() > 3 and ms.sum() > 3:
        Is, Ia = I[ms].sum() - np.median(I) * ms.sum(), I[ma].sum() - np.median(I) * ma.sum()
        if Ia > 0 and Is > 0:
            T = ph.h * ph.c_light * pk * 100 / (ph.kB * math.log(Is / Ia))
            out.append(f"Stokes/anti-Stokes oranı → yerel sıcaklık T ≈ {T:.0f} K (lazer ısınması dahil)")
    if p["mat"].startswith("MoS2"):
        out.append("MoS2: A1g − E¹2g farkı ~18–19 cm⁻¹ → tek katman, ~25 cm⁻¹ → yığın.")
    if p["mat"].startswith("Grafen"):
        out.append("Grafen: I(2D)/I(G) > 2 ve tek Lorentz 2D → tek katman; I(D)/I(G) → kusur yoğunluğu (Tuinstra–Koenig: L_D ∝ (I_D/I_G)^−½).")
    return "\n".join(out)


raman = Measurement(
    "raman", "Raman spektrumu (Stokes + anti-Stokes)",
    "Lazerle uyarılan fononların inelastik saçılması; tepe konumu, genişliği ve Stokes/anti-Stokes oranıyla yerel sıcaklık.",
    [P("w0", "Min. kayma", -700.0, "cm⁻¹", group="Spektrometre"), P("w1", "Maks. kayma", 3000.0, "cm⁻¹", group="Spektrometre"), p_points(3700, 20000),
     P("grating", "Izgara", "1800 çizgi/mm", choices=["600 çizgi/mm", "1200 çizgi/mm", "1800 çizgi/mm", "2400 çizgi/mm"], group="Spektrometre"),
     P("t_int", "Pozlama süresi", 1.0, "s", group="Spektrometre"), P("notch", "Rayleigh çentik filtresi", True, group="Spektrometre",
       tip="Bragg çentik filtreleri (BNF) ±10 cm⁻¹'e kadar düşük frekans/anti-Stokes ölçümü sağlar."),
     P("lamL", "Lazer dalga boyu", 532.0, "nm", choices=None, group="Lazer"), P("power", "Lazer gücü", 1.0, "mW", min=0, max=50, group="Lazer",
       tip="2D malzemelerde > 1 mW ısınma/hasar yapabilir."),
     P("T", "Ortam sıcaklığı", 295.0, "K", group="Ortam"), P("mat", "Numune", list(RAMAN)[0], choices=list(RAMAN), group="Numune modeli"),
     P("heat", "Lazer ısınma katsayısı", 5.0, "K/mW", group="Numune modeli"), P("A", "Raman verimi", 3000.0, "sayım/mW/s", group="Numune modeli"),
     P("bg", "Floresans arka planı", 5.0, "sayım/s", group="Numune modeli")],
    Ch("shift", "Raman kayması", "cm⁻¹"), [Ch("counts", "Şiddet", "sayım")],
    lambda p: np.linspace(p["w0"], p["w1"], int(p["points"])), _raman, None, _raman_an, plot_y=["counts"], point_delay=0.0005)


def _plmap_T(T, p, ctx):
    Eg = ph.varshni(T, p["Eg0"], p["alpha"] * 1e-4, p["beta"])
    I = p["I0"] / (1 + p["C"] * math.exp(-p["Ea"] * 1e-3 * ph.e / (ph.kB * T)))  # Arrhenius termal söndürme
    return {"Epk": Eg + ph.noise(ctx, 2e-4), "Ipk": I * (1 + ph.noise(ctx, 0.02)), "lam": 1239.84 / Eg}


pl_T = Measurement(
    "pl_T", "Sıcaklığa bağlı PL: Varshni ve termal söndürme",
    "Her sıcaklıkta PL tepe enerjisi ve integral şiddet; Varshni bant aralığı ve Arrhenius aktivasyon enerjisi.",
    [P("T0", "Min. T", 4.0, "K", group="Tarama"), P("T1", "Maks. T", 300.0, "K", group="Tarama"), p_points(40, 500),
     P("Eg0", "Eg(0)", 1.519, "eV", group="Numune modeli", tip="GaAs: 1.519 eV, α=5.4e-4 eV/K, β=204 K"),
     P("alpha", "Varshni α", 5.4, "×10⁻⁴ eV/K", group="Numune modeli"), P("beta", "Varshni β", 204.0, "K", group="Numune modeli"),
     P("I0", "Düşük T şiddeti", 1e5, "sayım", group="Numune modeli"), P("C", "Söndürme ön çarpanı", 200.0, "", group="Numune modeli"),
     P("Ea", "Aktivasyon enerjisi", 25.0, "meV", group="Numune modeli")],
    Ch("T", "Sıcaklık", "K"), [Ch("Epk", "Tepe enerjisi", "eV"), Ch("Ipk", "İntegral şiddet", "sayım"), Ch("lam", "Tepe dalga boyu", "nm")],
    lambda p: np.linspace(p["T0"], p["T1"], int(p["points"])), _plmap_T, None,
    lambda d, p: (lambda popt: f"Varshni fit: Eg(0) = {popt[0]:.4f} eV, α = {popt[1] * 1e4:.3f}×10⁻⁴ eV/K, β = {popt[2]:.1f} K")(
        optimize.curve_fit(lambda T, E0, a, b: E0 - a * T**2 / (T + b), d["T"], d["Epk"], p0=[p["Eg0"], 5e-4, 200], maxfev=20000)[0]),
    plot_y=["Epk"])

register(Instrument(
    key="raman", name="Raman / PL Mikro-Spektroskopi", icon="🌈", categories=["optik", "karakterizasyon"],
    models="Horiba LabRAM HR Evolution, Renishaw inVia, WITec alpha300 R; Princeton Instruments / Andor spektrometre + CCD",
    summary="Konfokal mikroskop + spektrometre ile Raman (fonon, katman sayısı, gerilme, katkı, sıcaklık) ve fotolüminesans (bant aralığı, eksitonlar, kusurlar).",
    physics=r"""
# Raman ve PL — Fizik

## Raman saçılması
Gelen foton (ω_L) örgü titreşimi (fonon, ω_q) ile inelastik saçılır: **Stokes** ω_s = ω_L − ω_q (fonon yaratılır), **anti-Stokes** ω_L + ω_q (fonon soğurulur).
Klasik tablo: indüklenen dipol p = α(Q)E, polarizebilite α = α0 + (∂α/∂Q)Q → ω_L ± ω_q yan bantları. Kesit ∝ ω_s⁴ |∂α/∂Q|².
- Seçim kuralları: Raman tensörü ve polarizasyon geometrisi (Porto notasyonu, z(xx)z̄).
- Momentum korunumu: q ≈ 0 (Brillouin bölgesi merkezi) — ikinci dereceden süreçler (grafen 2D) çift rezonans ile bölgenin her yerinden.
- **Sıcaklık**: anti-Stokes/Stokes oranı = [(ω_L+ω)/(ω_L−ω)]⁴ exp(−ħω/k_BT) → temassız termometre; tepe kayması anharmonisite (Balkanski).
- **Gerilme**: Grüneisen parametresi ile tepe kayar (Si: −2 cm⁻¹/GPa civarı); **katkılama**: grafen G tepesi kayar ve daralır.
Raman kesiti çok küçüktür (~10⁻³⁰ cm²/sr): 10⁶–10⁸ gelen fotonda bir Raman fotonu → güçlü Rayleigh bastırma (çentik/kenar filtresi) zorunlu.

## Fotolüminesans
Bant aralığı üstü uyarma → taşıyıcılar gevşer (fs–ps) → ışımalı rekombinasyon. Eksiton bağlanma enerjisi (2D TMD'lerde ~0.3–0.5 eV), trion, biexciton, kusur bantları.
Varshni: Eg(T) = Eg(0) − αT²/(T+β). Termal söndürme (Arrhenius): I(T) = I0/[1 + C exp(−E_a/k_BT)].
Güç bağımlılığı I ∝ P^k: k≈1 eksiton, k≈2 biexciton, k<1 kusur doyumu.

## Spektral çözünürlük
Δλ ≈ λ/(m N) (ızgara) ve dispersiyon/piksel: 1800 çizgi/mm, 800 mm odak, 532 nm'de ~0.3 cm⁻¹/piksel. Yarık genişliği çözünürlük–sinyal dengesi.
Kalibrasyon: Si 520.7 cm⁻¹ ve Ne/Ar lamba çizgileri.
""",
    components=[("Uyarma lazerleri (325, 405, 532, 633, 785 nm)", "Rezonans Raman ve floresans kaçınma için farklı dalga boyları."),
                ("Konfokal mikroskop + objektifler", "Pinhole ile eksenel kesitleme; NA çözünürlük ve toplama verimini belirler."),
                ("Rayleigh filtresi (kenar/çentik, BNF)", "Elastik saçılmayı 10⁶–10⁸ bastırır; düşük dalga sayısı limitini belirler."),
                ("Spektrometre (Czerny–Turner) + ızgaralar", "Işığı dalga boyuna göre ayırır; ızgara çizgi yoğunluğu çözünürlük/aralık dengesi."),
                ("Soğutmalı CCD (−60…−120 °C)", "Düşük karanlık akım; kozmik ışın sıçramaları için çoklu pozlama ve filtre."),
                ("Motorlu XY tabla / piezo", "Raman/PL haritalama."), ("Polarizasyon optiği (λ/2, analizör)", "Seçim kuralları ve tensör analizi.")],
    manual="1. Lazeri ve CCD soğutmasını açın (CCD hedef T'ye ulaşsın). 2. Si referansı ile 520.7 cm⁻¹ kalibrasyonu. 3. Numuneyi odaklayın; düşük güçle başlayın. 4. Izgara, merkez dalga sayısı, yarık, pozlama ve birikim sayısını seçin. 5. Ölçüm, kozmik ışın giderme. 6. Isınma kontrolü: farklı güçlerde tepe kaymasını izleyin.",
    troubleshooting=[("Büyük floresans arka planı", "Numune floresansı, organik kirlilik.", "Daha uzun dalga boyu (785 nm) lazer; fotoağartma; arka plan polinom çıkarma."),
                     ("Tepeler kaymış", "Kalibrasyon kayması, lazer ısınması.", "Si ile yeniden kalibre edin; gücü azaltın."),
                     ("Sinyal zayıf", "Odak, yarık dar, düşük NA.", "Odak ayarı, pozlama artırma, daha yüksek NA objektif."),
                     ("Spektrumda keskin tek piksel sıçramaları", "Kozmik ışın.", "Çoklu pozlama + medyan filtre.")],
    limits=["Düşük dalga sayısı limiti ~10 cm⁻¹ (BNF) / ~50–100 cm⁻¹ (kenar filtre).", "Uzamsal çözünürlük ~0.5–1 µm.", "Lazer gücü numune hasar eşiğiyle sınırlı."],
    safety=["Lazer sınıfı 3B: gözlük; mikroskop okülerine lazer açıkken bakarken filtreli olduğundan emin olun."],
    references=["A. C. Ferrari & D. M. Basko, Nat. Nanotechnol. 8, 235 (2013) — grafen Raman", "P. Y. Yu & M. Cardona, 'Fundamentals of Semiconductors'"],
    measurements=[raman, pl_T],
))


# =============================================================================
# Brillouin ışık saçılması (BLS) — magnonlar
# =============================================================================
def _de_freq(k_um, p):
    gp = ph.GAMMA_GHZ_PER_KOE * p["g"] / 2 / 1000
    H, M = p["H"], p["Ms4pi"]
    kd = k_um * 1e6 * p["d"] * 1e-9
    return gp * math.sqrt(H * (H + M) + (M / 2) ** 2 * (1 - math.exp(-2 * kd)))


def _bls(f, p, ctx):
    fDE = _de_freq(p["k"], p)
    fpssw = ph.GAMMA_GHZ_PER_KOE * p["g"] / 2 / 1000 * math.sqrt(p["H"] * (p["H"] + p["Ms4pi"]))
    w = p["width"]
    I = p["A"] * (ph.lorentz(f, fDE, w) * p["asym"] + ph.lorentz(f, -fDE, w))
    I += 0.3 * p["A"] * (ph.lorentz(f, fpssw * 1.6, w) + ph.lorentz(f, -fpssw * 1.6, w))  # PSSW (n=1) modu, yaklaşık
    I += p["bg"]
    if abs(f) < 3:
        I += 1e4 * math.exp(-abs(f) / 0.3)
    return {"counts": float(ctx["rng"].poisson(max(I * p["t"], 0)))}


bls_spec = Measurement(
    "bls", "BLS spektrumu (magnon Stokes/anti-Stokes)",
    "Tandem Fabry–Perot interferometre ile GHz frekans kaymaları; Damon–Eshbach yüzey spin dalgası ve dik standing modlar.",
    [P("f0", "Min. frekans kayması", -30.0, "GHz", group="Tarama"), P("f1", "Maks. frekans kayması", 30.0, "GHz", group="Tarama"), p_points(600),
     P("t", "Kanal başı toplama", 1.0, "s", group="Ölçüm"), P("H", "Alan", 1000.0, "Oe", group="Ortam"),
     P("k", "Dalga vektörü k = 4π sinθ/λ", 11.8, "rad/µm", group="Geometri", tip="532 nm, θ=30° → k ≈ 11.8 rad/µm"),
     P("Ms4pi", "4πMs", 10000.0, "G", group="Numune modeli"), P("g", "g", 2.1, "", group="Numune modeli"), P("d", "Film kalınlığı", 30.0, "nm", group="Numune modeli"),
     P("width", "Çizgi genişliği", 0.4, "GHz", group="Numune modeli"), P("asym", "Stokes/anti-Stokes asimetrisi (DE yüzey modu)", 2.0, "", group="Numune modeli"),
     P("A", "Genlik", 100.0, "sayım/s", group="Numune modeli"), P("bg", "Karanlık sayım", 1.0, "sayım/s", group="Numune modeli")],
    Ch("f", "Frekans kayması", "GHz"), [Ch("counts", "Sayım", "")],
    lambda p: np.linspace(p["f0"], p["f1"], int(p["points"])), _bls, None,
    lambda d, p: (f"Beklenen DE frekansı (k={p['k']} rad/µm) = {_de_freq(p['k'], p):.3f} GHz\n"
                  "DE modu dispersiyonu: f = (γ/2π)√[H(H+4πMs) + (2πMs)²(1−e^(−2kd))]; k taraması ile Ms ve d doğrulanır.\n"
                  "Stokes/anti-Stokes asimetrisi DE modunun yüzey lokalizasyonundan (yönsüzlük, non-reciprocity) gelir."),
    plot_y=["counts"])

register(Instrument(
    key="bls", name="Brillouin Işık Saçılması (BLS) — magnon spektroskopisi", icon="✨", categories=["optik", "olcum"],
    models="JRS Scientific Instruments TFP-2 HC tandem Fabry–Perot; mikro-BLS (µ-BLS) kurulumları",
    summary="Spin dalgalarından (magnonlar) inelastik ışık saçılması ile GHz frekanslı uyarımların frekans, dalga vektörü ve uzay çözünürlüklü ölçümü.",
    physics=r"""
# BLS — Fizik
Foton–magnon saçılması: enerji ve momentum korunumu ħω_s = ħω_L ± ħω_m, k_s = k_L ± q. Geri saçılma geometrisinde düzlem içi aktarılan momentum
**q = (4π/λ) sinθ**. Frekans kaymaları GHz (10⁻⁵ λ) mertebesinde → ızgara değil, **çok geçişli tandem Fabry–Perot** interferometre (kontrast > 10¹⁰).
Magneto-optik bağlaşma nedeniyle saçılan ışığın polarizasyonu dönmüştür → çapraz polarizör fonon (Brillouin) saçılmasını bastırır.

Damon–Eshbach (DE) yüzey modu (k ⟂ M, düzlem içi):  f_DE = (γ/2π)√[H(H+4πMs) + (2πMs)²(1 − e^{−2kd})].
Dik duran spin dalgaları (PSSW): f_n = (γ/2π)√[(H + D k_n²)(H + 4πMs + D k_n²)], k_n = nπ/d → değiş-tokuş sertliği A = D Ms/2.
DMI (arayüz Dzyaloshinskii–Moriya): ±k modları arasında frekans farkı Δf = 2γ D_DMI k/(π Ms) → DMI sabiti ölçümü.
""",
    components=[("Tek modlu kararlı lazer (532 nm, DPSS)", "Dar çizgi genişliği (< 10 MHz) ve kararlı frekans gerekir."),
                ("Tandem Fabry–Perot (3+3 geçiş)", "İki etalon senkron taranır; serbest spektral aralık (FSR) ve finess ile çözünürlük."),
                ("Ayna aralığı kontrolü (piezo + stabilizasyon)", "Referans ışıkla sürekli hizalama (lock)."),
                ("Tek foton sayıcı (APD / PMT)", "Düşük karanlık sayım."), ("Elektromıknatıs + goniometre", "Alan ve geliş açısı (k) taraması.")],
    manual="1. Lazer ve TFP ısınması. 2. Referans kolu ile etalon hizalama ve stabilizasyon. 3. FSR seçimi (beklenen frekansın ~2 katı). 4. Geliş açısını k'ye göre ayarlayın. 5. Çapraz polarizasyon ile fononları bastırın. 6. Çoklu tarama birikimi.",
    troubleshooting=[("Sinyal çok düşük", "TFP hizası kaybolmuş, odak.", "Yeniden hizalama; daha yüksek NA (µ-BLS)."),
                     ("Merkezde dev tepe / dedektör doyumu", "Elastik ışık shutter'ı kapanmıyor.", "Elastik bölge için shutter/attenuator ayarı.")],
    limits=["Frekans aralığı ~1–1000 GHz (FSR ile).", "k aralığı ~0–25 rad/µm (geri saçılma)."],
    safety=["Sınıf 3B/4 lazer; ışın yolunu kapatın."],
    references=["S. O. Demokritov & B. Hillebrands, 'Spin Dynamics in Confined Magnetic Structures'",
                "T. Sebastian et al., Front. Phys. 3, 35 (2015) — µ-BLS"],
    measurements=[bls_spec],
))
