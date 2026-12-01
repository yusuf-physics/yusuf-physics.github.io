"""Mikrodalga ve spin dinamiği: VNA (S-parametre, rezonatör, VNA-FMR), ESR, ST-FMR / spin pompalama."""
import math

import numpy as np
from scipy import optimize

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, fit_lorentz


# =============================================================================
# VNA
# =============================================================================
def _sp_model(f, p, ctx):
    fh = f * 1e9
    L = p["length"] * 1e-3
    eps = p["eps_eff"]
    beta = 2 * math.pi * fh * math.sqrt(eps) / ph.c_light
    alpha = p["loss_db"] / 8.686 * math.sqrt(f) / 1e-3 * 1e-3  # Np/m, ∝ √f (deri etkisi)
    Z0, Zl = 50.0, p["Z"]
    G = (Zl - Z0) / (Zl + Z0)
    gl = (alpha + 1j * beta) * L
    # iki uyumsuz arayüz arasında çoklu yansıma (Fabry–Perot)
    t = (1 - G**2) * np.exp(-gl) / (1 - G**2 * np.exp(-2 * gl))
    r = G * (1 - np.exp(-2 * gl)) / (1 - G**2 * np.exp(-2 * gl))
    if not p["calibrated"]:
        cable = 10 ** (-p["cable_db"] * math.sqrt(f / 10) / 20) * np.exp(-1j * 2 * math.pi * fh * 3e-9)
        t, r = t * cable, r * cable**2 + 0.05 * np.exp(-1j * fh * 1e-9)
    nf = 10 ** (p["noise_floor"] / 20) * math.sqrt(p["ifbw"] / 1e3)  # gürültü genliği ∝ √IFBW
    t += (ctx["rng"].normal() + 1j * ctx["rng"].normal()) * nf
    r += (ctx["rng"].normal() + 1j * ctx["rng"].normal()) * nf
    st = ctx["state"]
    ph21 = float(np.angle(t))
    gd = 0.0
    if "prev" in st:
        dphi = np.unwrap([st["prev"], ph21])[1] - st["prev"]
        gd = -dphi / (2 * math.pi * (f - st["pf"]) * 1e9) * 1e9 if f != st["pf"] else 0.0
    st["prev"], st["pf"] = ph21, f
    return {"S21_dB": 20 * math.log10(abs(t)), "S21_ph": math.degrees(ph21), "S11_dB": 20 * math.log10(abs(r) + 1e-12),
            "gd": gd}


vna_sp = Measurement(
    "sparam", "S-parametre taraması (iletim hattı / DUT)",
    "S11 ve S21'in genlik/faz ölçümü; grup gecikmesi, empedans uyumsuzluğu dalgalanmaları, kayıp.",
    [P("f0", "Başlangıç frekansı", 0.1, "GHz", min=1e-5, group="Tarama"), P("f1", "Bitiş frekansı", 20.0, "GHz", max=67, group="Tarama"),
     p_points(1601, 100001), P("power", "Kaynak gücü", -10.0, "dBm", min=-90, max=10, group="Kaynak"),
     P("ifbw", "IF bant genişliği", 1000.0, "Hz", min=1, max=1e6, group="Alıcı",
       tip="Düşük IFBW → düşük gürültü tabanı, yavaş tarama (süre ∝ 1/IFBW)."),
     P("calibrated", "SOLT kalibrasyonu uygulanmış", True, group="Kalibrasyon"),
     P("cable_db", "Kablo kaybı (10 GHz)", 3.0, "dB", group="Kalibrasyon"),
     P("length", "DUT hat uzunluğu", 10.0, "mm", group="DUT modeli"), P("eps_eff", "Etkin dielektrik sabiti", 6.0, "", group="DUT modeli"),
     P("Z", "DUT karakteristik empedansı", 55.0, "Ω", group="DUT modeli"), P("loss_db", "Kayıp @1GHz", 0.05, "dB/mm", group="DUT modeli"),
     P("noise_floor", "Gürültü tabanı (1 kHz IFBW)", -100.0, "dB", group="Alıcı")],
    Ch("f", "Frekans", "GHz"), [Ch("S21_dB", "|S21|", "dB"), Ch("S21_ph", "∠S21", "°"), Ch("S11_dB", "|S11|", "dB"), Ch("gd", "Grup gecikmesi", "ns")],
    lambda p: np.linspace(p["f0"], p["f1"], int(p["points"])), _sp_model, None,
    lambda d, p: (f"Ortalama |S21| = {np.mean(d['S21_dB']):.2f} dB, en kötü dönüş kaybı |S11|max = {np.max(d['S11_dB']):.1f} dB\n"
                  f"Ortalama grup gecikmesi = {np.median(d['gd']):.4f} ns  (teori L√ε/c = {p['length'] * 1e-3 * math.sqrt(p['eps_eff']) / ph.c_light * 1e9:.4f} ns)\n"
                  f"S11 dalgalanma periyodu Δf ≈ c/(2L√ε) = {ph.c_light / (2 * p['length'] * 1e-3 * math.sqrt(p['eps_eff'])) / 1e9:.2f} GHz"),
    plot_y=["S21_dB", "S11_dB"], point_delay=0.0005)


def _res_model(f, p, ctx):
    Pin = 10 ** ((p["power"] - p["atten"]) / 10) * 1e-3          # numunedeki güç (W)
    wr = 2 * math.pi * p["fr"] * 1e9
    x = ph.h * p["fr"] * 1e9 / (2 * ph.kB * p["T"])
    Ql, n_ph = p["Qc"], 0.0
    for _ in range(20):  # ⟨n⟩ = 2Ql²P/(Qc ħ ω²) ile Q_i(n) öz-tutarlı çözüm
        n_ph = 2 * Ql**2 * Pin / (p["Qc"] * ph.hbar * wr**2)
        invQtls = p["FdTLS"] * math.tanh(x) / math.sqrt(1 + n_ph / p["nc"])
        Qi = 1 / (invQtls + 1 / p["Qother"])
        Ql = 1 / (1 / Qi + 1 / p["Qc"])
    S = ph.resonator_s21(np.array([f]), p["fr"], Ql, p["Qc"], p["phi"], 1.0, p["tau"])[0]
    S += (ctx["rng"].normal() + 1j * ctx["rng"].normal()) * 10 ** (p["noise_floor"] / 20)
    return {"mag_dB": 20 * math.log10(abs(S)), "I": S.real, "Q": S.imag, "phase": math.degrees(np.angle(S)), "nph": n_ph, "Qi_true": Qi}


def _res_an(d, p):
    f, m = d["f"], 10 ** (d["mag_dB"] / 20)
    smin = float(np.min(m))
    f0 = float(f[np.argmin(m)])
    half = (1 + smin**2) / 2
    lvl = math.sqrt(half)
    idx = np.where(m < lvl)[0]
    if len(idx) < 2:
        return "Rezonans çözülemedi (nokta yoğunluğunu artırın)."
    fw = f[idx[-1]] - f[idx[0]]
    Ql = f0 / fw
    Qc = Ql / (1 - smin)
    Qi = Ql / smin
    return (f"f_r = {f0:.6f} GHz,  FWHM = {fw * 1e6:.2f} kHz\n"
            f"Q_l = {Ql:.4g},  Q_c = Q_l/(1−S21min) = {Qc:.4g},  Q_i = Q_l/S21min = {Qi:.4g}\n"
            f"(Model Q_i = {np.mean(d['Qi_true']):.4g}; ortalama foton sayısı ⟨n⟩ ≈ {np.mean(d['nph']):.3g})\n"
            "Hassas fit için çember fiti (Probst 2015, 'resonator_tools') önerilir: empedans uyumsuzluğu φ asimetrisini düzeltir.\n"
            "TLS kaybı: düşük güçte Q_i düşer, ⟨n⟩ ≫ n_c'de doyar. Gücü 'Parametre döngüsü' ile tarayın.")


vna_res = Measurement(
    "resonator", "Süperiletken rezonatör (çentik) — Q_i, Q_c, TLS",
    "Besleme hattına kapasitif bağlı λ/4 rezonatörün S21 çukuru; iç ve bağlaşma kalite faktörleri; güç ve sıcaklık bağımlılığı (TLS).",
    [P("fc", "Merkez frekans", 6.0, "GHz", group="Tarama"), P("span", "Açıklık", 2.0, "MHz", group="Tarama"), p_points(1001),
     P("power", "VNA gücü", -20.0, "dBm", min=-90, max=10, group="Kaynak"), P("atten", "Toplam hat zayıflatması", 70.0, "dB", group="Kaynak"),
     P("T", "MXC sıcaklığı", 0.02, "K", min=0.005, max=1.5, group="Ortam"),
     P("fr", "Rezonans frekansı", 6.0001, "GHz", group="DUT modeli"), P("Qc", "Bağlaşma Q_c", 2e5, "", group="DUT modeli"),
     P("FdTLS", "TLS kayıp tanjantı F·δ_TLS", 3e-6, "", group="DUT modeli"), P("nc", "Kritik foton sayısı n_c", 10.0, "", group="DUT modeli"),
     P("Qother", "Diğer kayıplar Q_other", 2e6, "", group="DUT modeli"), P("phi", "Empedans asimetri açısı φ", 0.1, "rad", group="DUT modeli"),
     P("tau", "Kablo gecikmesi τ", 0.0, "ns", group="DUT modeli"), P("noise_floor", "Gürültü", -50.0, "dB", group="Simülasyon")],
    Ch("f", "Frekans", "GHz"), [Ch("mag_dB", "|S21|", "dB"), Ch("I", "Re S21", ""), Ch("Q", "Im S21", ""), Ch("phase", "∠S21", "°"),
                                Ch("nph", "⟨n⟩ foton", ""), Ch("Qi_true", "Q_i (model)", "")],
    lambda p: np.linspace(p["fc"] - p["span"] / 2e3, p["fc"] + p["span"] / 2e3, int(p["points"])), _res_model, None, _res_an,
    plot_y=["mag_dB"], point_delay=0.001)


def _fmr_field(H, p, ctx):
    Hr = ph.kittel_hres_ip(p["f"], p["Meff"], p["g"])
    dH = ph.fmr_linewidth(p["f"], p["alpha"], p["dH0"], p["g"])
    L = ph.lorentz(H, Hr, dH)
    disp = (H - Hr) * dH / ((H - Hr) ** 2 + dH**2)
    dS = -p["depth"] * L + p["mix"] * p["depth"] * disp
    return {"dS21": dS + ph.noise(ctx, p["noise"] * p["depth"]), "Hres": Hr, "dH": dH}


def _fmr_field_an(d, p):
    x0, w, a, c = fit_lorentz(d["H"], d["dS21"])
    return f"Rezonans alanı H_r = {x0:.2f} Oe, HWHM ΔH = {w:.2f} Oe (FWHM {2 * w:.2f} Oe)  @ {p['f']} GHz"


vna_fmr = Measurement(
    "fmr_field", "VNA-FMR: alan taraması (sabit f)",
    "Film eş düzlemsel dalga kılavuzu (CPW) üzerinde; S21'deki emilim çukuru alanın fonksiyonu.",
    [P("H0", "Başlangıç alanı", 0.0, "Oe", group="Tarama"), P("H1", "Bitiş alanı", 3000.0, "Oe", group="Tarama"), p_points(601),
     P("f", "Mikrodalga frekansı", 10.0, "GHz", min=0.1, max=67, group="Kaynak"),
     P("Meff", "4πM_eff", 10000.0, "Oe", group="Numune modeli"), P("g", "g faktörü", 2.1, "", group="Numune modeli"),
     P("alpha", "Gilbert sönümü α", 0.008, "", group="Numune modeli"), P("dH0", "İnhomojen genişleme ΔH0", 5.0, "Oe", group="Numune modeli"),
     P("depth", "Emilim derinliği", 0.01, "dB", group="Numune modeli"), P("mix", "Dispersif karışım", 0.2, "", group="Numune modeli"), p_noise(0.02)],
    Ch("H", "Alan", "Oe"), [Ch("dS21", "ΔS21", "dB"), Ch("Hres", "H_r (model)", "Oe"), Ch("dH", "ΔH (model)", "Oe")],
    lambda p: np.linspace(p["H0"], p["H1"], int(p["points"])), _fmr_field, None, _fmr_field_an, plot_y=["dS21"])


def _kittel_model(f, p, ctx):
    Hr = ph.kittel_hres_ip(f, p["Meff"], p["g"]) + ph.noise(ctx, p["sigH"])
    dH = ph.fmr_linewidth(f, p["alpha"], p["dH0"], p["g"]) + ph.noise(ctx, p["sigH"] * 0.5)
    return {"Hres": Hr, "dH": dH}


def _kittel_an(d, p):
    f, Hr, dH = d["f"], d["Hres"], d["dH"]
    fun = lambda H, Meff, g: ph.GAMMA_GHZ_PER_KOE * g / 2 / 1000 * np.sqrt(np.maximum(H * (H + Meff), 0))
    (Meff, g), _ = optimize.curve_fit(fun, Hr, f, p0=[8000, 2.0])
    gp = ph.GAMMA_GHZ_PER_KOE * g / 2 / 1000
    s, c, r2 = linfit(f, dH)
    return (f"Kittel fit: 4πM_eff = {Meff:.0f} Oe (µ0M_eff = {Meff / 1e4:.3f} T), g = {g:.4f}  → γ/2π = {gp * 1e3:.3f} GHz/kOe\n"
            f"Çizgi genişliği: ΔH = ΔH0 + (α/γ')f → α = {s * gp:.5f}, ΔH0 = {c:.2f} Oe (R²={r2:.4f})\n"
            f"Yüzey anizotropisi: 4πM_eff = 4πM_s − 2K_s/(M_s t) → farklı kalınlıklarla K_s bulunur.\n"
            f"Spin pompalama: α(FM/HM) − α(FM) = Δα = gµB g↑↓/(4π M_s t_FM) → spin karışma iletkenliği g↑↓.")


vna_kittel = Measurement(
    "kittel", "VNA-FMR: Kittel & sönüm taraması (f–H_r, ΔH)",
    "Her frekansta otomatik alan taraması + Lorentz fiti; Kittel bağıntısı ve Gilbert sönümü çıkarılır.",
    [P("f0", "Min. frekans", 4.0, "GHz", group="Tarama"), P("f1", "Maks. frekans", 30.0, "GHz", max=67, group="Tarama"), p_points(14, 200),
     P("Meff", "4πM_eff", 10000.0, "Oe", group="Numune modeli"), P("g", "g faktörü", 2.1, "", group="Numune modeli"),
     P("alpha", "Gilbert sönümü α", 0.008, "", group="Numune modeli"), P("dH0", "ΔH0", 5.0, "Oe", group="Numune modeli"),
     P("sigH", "Fit belirsizliği", 0.5, "Oe", group="Simülasyon")],
    Ch("f", "Frekans", "GHz"), [Ch("Hres", "Rezonans alanı", "Oe"), Ch("dH", "HWHM çizgi genişliği", "Oe")],
    lambda p: np.linspace(p["f0"], p["f1"], int(p["points"])), _kittel_model, None, _kittel_an, plot_y=["Hres"], point_delay=0.05)

register(Instrument(
    key="vna", name="Vektör Ağ Analizörü (VNA) — S-parametre, rezonatör, FMR", icon="📡",
    categories=["olcum", "kriyo"],
    models="Keysight PNA-X N5245B / E5071C ENA, Rohde & Schwarz ZNA/ZNB, Copper Mountain; Anritsu VectorStar",
    summary="Kompleks saçılma parametrelerini (S11, S21, …) 10 MHz–67 GHz aralığında ölçer: mikrodalga bileşenler, süperiletken rezonatörler, geniş bant FMR.",
    physics=r"""
# VNA — Fizik ve Ölçüm Teorisi

## 1. Saçılma parametreleri
N kapılı bir ağda gelen dalga a_i ve yansıyan/iletilen dalga b_i (güç dalgaları, √W) arasında: **b = S·a**.
```
   S11 = b1/a1 |a2=0  (giriş yansıması)      S21 = b2/a1 |a2=0  (ileri iletim)
   Γ = (Z_L − Z0)/(Z_L + Z0),  VSWR = (1+|Γ|)/(1−|Γ|),  Dönüş kaybı RL = −20 log|Γ|
```
Pasif ve kayıpsız ağda S üniter: |S11|² + |S21|² = 1. Fazdan **grup gecikmesi** τ_g = −dφ/dω.

## 2. Donanım mimarisi
Sentezlenmiş kaynak → **yönlü kuplörler** (gelen/yansıyan ayrımı) → referans ve test alıcıları (heterodin: IF'e indirgenir, tipik 10 kHz–MHz) → ADC.
IF bant genişliği (IFBW) gürültü tabanını belirler: N ∝ k_B T · IFBW → IFBW'yi 10 kat azaltmak tabanı 10 dB düşürür, tarama 10 kat yavaşlar.

## 3. Kalibrasyon (vektör hata düzeltme)
Ölçülen S, kablo ve konnektörlerin sistematik hatalarıyla bozulur. **12 terimli hata modeli** (2 kapı):
yönlülük E_D, kaynak uyumu E_S, yansıma izleme E_R, yük uyumu E_L, iletim izleme E_T, izolasyon E_X (ileri+geri).
- **SOLT**: Short–Open–Load–Thru standartları (koaksiyel; standart tanımları kalibrasyon kitinden).
- **TRL**: Thru–Reflect–Line (çip üzeri ve dalga kılavuzu için en doğrusu; standart tanımına daha az bağlı).
- Çip üzeri problarda kalibrasyon düzlemi prob uçlarına taşınır (ISS — impedance standard substrate).
- Kriyojenik ölçümlerde soğuk kalibrasyon zordur: oda T'de kalibre + **de-embedding** veya kriyojenik kalibrasyon anahtarları.

## 4. Süperiletken rezonatörler
Çentik (notch) tipi: S21(f) = a e^{iα} e^{−2πifτ} [1 − (Q_l/|Q_c|) e^{iφ} / (1 + 2iQ_l(f/f_r − 1))]
1/Q_l = 1/Q_i + Re(1/Q_c). Karmaşık düzlemde S21 bir **çember** çizer (çember fiti → Q_i, Q_c).
**TLS (iki seviyeli sistemler)** kaybı: 1/Q_TLS = F δ⁰ tanh(hf/2k_BT) / √(1 + ⟨n⟩/n_c) → düşük güç ve düşük T'de baskın.
Kinetik endüktans: f_r(T) kayması Mattis–Bardeen ile; δf/f = −(α_k/2)·δL_k/L_k.
Ortalama foton sayısı: ⟨n⟩ = 2 Q_l² P_in / (Q_c ħ ω_r²).

## 5. VNA-FMR
Film, CPW sinyal hattı üzerine yüzü aşağı konur. Mikrodalga alanı h_rf ⟂ H. Rezonansta enerji emilir → S21'de çukur.
Düzlem içi Kittel: f = (γ/2π)√(H(H + 4πM_eff)); dik: f = (γ/2π)(H − 4πM_eff).
Çizgi genişliği ΔH(f) = ΔH0 + (2π α/γ)f → **Gilbert sönümü**. İki manyon saçılması düzlem içinde doğrusal olmayan ΔH(f) yaratır; dik geometri temizdir.
Alan modülasyonlu + lock-in ile ölçülen sinyal Lorentz türevidir (ESR gibi).
""",
    components=[("Sentezlenmiş kaynak (YIG/DDS)", "Düşük faz gürültülü sürekli dalga; güç seviyesi kontrolü (ALC)."),
                ("Yönlü kuplörler / köprüler", "Gelen ve yansıyan dalgayı ayırır; yönlülük ölçüm doğruluğunun sınırıdır."),
                ("Referans ve test alıcıları (karıştırıcı + IF)", "Heterodin dönüşüm; genlik ve fazı aynı anda ölçer."),
                ("Kalibrasyon kiti / e-cal modülü", "SOLT/TRL standartları; elektronik kalibrasyon modülü hızlı ve tekrarlanabilir."),
                ("Faz kararlı test kabloları", "Esnetildiğinde faz değişimi minimum olmalı; kalibrasyondan sonra kablo hareket ettirilmemeli."),
                ("Eş düzlemsel dalga kılavuzu (CPW) / rezonatör çipi", "FMR ve rezonatör ölçümleri için DUT."),
                ("Bias-tee", "RF hatta DC bias ekler (ST-FMR, varaktör)."),
                ("Kriyojenik zayıflatıcı ve yükselteç zinciri", "mK ölçümlerinde termal gürültü bastırma ve HEMT ile yükseltme.")],
    manual=r"""
# VNA — Kullanım
1. Cihazı ≥ 30–60 dk ısıtın (faz kararlılığı). Konnektörleri tork anahtarıyla bağlayın (SMA 0.56 N·m, 2.92/2.4 mm 0.9 N·m).
2. Frekans aralığı, nokta sayısı, IFBW, güç ve ortalama ayarlayın (kalibrasyon bu ayarlarla yapılmalı!).
3. **Kalibrasyon**: kalibrasyon düzleminde SOLT (veya TRL) standartlarını sırayla bağlayın; bitince bir thru ile doğrulayın (|S21| ≈ 0 dB, faz ≈ 0).
4. DUT'u bağlayın, kabloları hareket ettirmeyin. S-parametreleri kaydedin (Touchstone .s2p veya bu arayüzün CSV'si).
5. **Rezonatör**: önce geniş tarama ile rezonansı bulun, sonra dar açıklık (FWHM'nin ~10 katı) ve yüksek nokta yoğunluğu. Gücü −20 dB adımlarla tarayın (TLS).
6. **FMR**: sabit f'de alan taraması veya sabit H'de frekans taraması; arka planı rezonans dışındaki alanda alınmış referansla bölün (ΔS21 = S21(H)/S21(H_ref)).
7. Kapanış: çıkış gücünü kapatın (RF OFF), konnektörlere koruyucu kapak takın.
""",
    troubleshooting=[("Kalibrasyon sonrası |S21| > 0 dB veya dalgalı", "Kablo hareket etti, yanlış kal-kit tanımı, gevşek konnektör.", "Kalibrasyonu tekrarlayın; doğru kal-kit dosyası; tork anahtarı."),
                     ("Gürültülü veri", "IFBW yüksek, güç düşük.", "IFBW'yi azaltın, ortalama alın, gücü (doyum olmadan) artırın."),
                     ("Rezonans asimetrik (Fano)", "Empedans uyumsuzluğu, kutu modları, parazitik yollar.", "Çember fitinde φ parametresini kullanın; kutu modlarını Eccosorb ile bastırın."),
                     ("Rezonatör frekansı zamanla kayıyor", "TLS spektral difüzyonu, sıcaklık dalgalanması, akı gürültüsü (SQUID'li).", "Sıcaklık stabilitesi, manyetik kalkan; çoklu taramayla izleme."),
                     ("FMR sinyali görünmüyor", "Numune CPW ile zayıf kuplaj, yanlış alan aralığı.", "Numuneyi doğrudan sinyal hattına yerleştirin; Kittel ile beklenen H_r'yi hesaplayın; lock-in + alan modülasyonu.")],
    limits=["Frekans: modele göre 9 kHz–67 GHz (genişletici ile 1.1 THz).", "Maks. giriş gücü tipik +27 dBm hasar eşiği; alıcı sıkışması ~+10 dBm.",
            "Dinamik aralık ~120–140 dB (IFBW 10 Hz).", "Konnektör tipleri: N, SMA (18 GHz), 3.5 mm (26.5), 2.92 mm (40), 2.4 mm (50), 1.85 mm (67)."],
    safety=["ESD: kapı girişleri statiğe duyarlı — topraklı bileklik, konnektörü bağlamadan önce kablo merkez iletkenini deşarj edin.",
            "Yüksek güçlü yükselteçlerle çalışırken zayıflatıcı kullanın; alıcı girişlerini aşırı güçten koruyun."],
    maintenance=["Konnektör ölçer (gauge) ile pin derinliği kontrolü.", "Yıllık fabrika kalibrasyonu.", "Konnektörleri izopropil alkol + köpük çubukla temizleyin."],
    references=["D. M. Pozar, 'Microwave Engineering', 4. baskı", "S. Probst et al., Rev. Sci. Instrum. 86, 024706 (2015) — rezonatör fiti",
                "C. Kittel, Phys. Rev. 73, 155 (1948)", "J. Zmuidzinas, Annu. Rev. Condens. Matter Phys. 3, 169 (2012)",
                "Keysight AN 1287-3 'Applying Error Correction to Network Analyzer Measurements'"],
    measurements=[vna_sp, vna_res, vna_fmr, vna_kittel],
))


# =============================================================================
# ESR
# =============================================================================
ESR_SPECIES = {
    "DPPH (serbest radikal, g=2.0036)": (2.0036, 0.0, 1, 1.5),
    "TEMPO nitroksit (14N, I=1, a_N≈16 G)": (2.0060, 16.0, 3, 0.8),
    "Mn²⁺ / MgO (55Mn, I=5/2, A≈87 G)": (2.0010, 87.0, 6, 1.2),
    "Cu²⁺ (63Cu, I=3/2, A∥≈150 G)": (2.10, 150.0, 4, 8.0),
    "E′ merkezi (SiO2 kusuru, g=2.0005)": (2.0005, 0.0, 1, 0.3),
    "Si:P donor (31P, I=1/2, A=42 G)": (1.9985, 42.0, 2, 0.5),
}


def _esr_model(B, p, ctx):
    g, A, n, w = ESR_SPECIES[p["species"]]
    w = w * p["width_scale"]
    Bres = ph.h * p["f"] * 1e9 / (g * ph.muB) * 1e4  # G
    mod = p["Bmod"]
    w_eff = math.sqrt(w**2 + (0.5 * mod) ** 2) if mod > w else w  # aşırı modülasyon genişlemesi
    sat = math.sqrt(p["P"]) / (1 + p["P"] / p["P12"]) ** 0.5
    curie = 300 / p["T"]
    s = 0.0
    for k in range(n):
        mI = (n - 1) / 2 - k
        s += ph.dlorentz(B, Bres - A * mI, w_eff)
    sig = p["N"] * curie * sat * min(mod, w) * s / n
    return {"dchi": sig + ph.noise(ctx, p["noise"] * p["N"] * 0.05 / math.sqrt(p["tc"] / 10)), "Bres": Bres}


def _esr_an(d, p):
    g, A, n, w = ESR_SPECIES[p["species"]]
    B, y = d["B"], d["dchi"]
    zc = []
    s = np.sign(y)
    for i in np.where(np.diff(s) != 0)[0]:
        if abs(y[i]) + abs(y[i + 1]) > 0.2 * np.ptp(y):
            zc.append(B[i] - y[i] * (B[i + 1] - B[i]) / (y[i + 1] - y[i]))
    out = []
    if zc:
        Bc = float(np.mean(zc))
        gg = ph.h * p["f"] * 1e9 / (ph.muB * Bc * 1e-4)
        out.append(f"Merkez alan B0 = {Bc:.2f} G → g = hν/(µB B0) = {gg:.5f}")
        if len(zc) > 1:
            out.append(f"{len(zc)} çizgi bulundu; ortalama aralık (aşırı ince yapı) = {np.mean(np.diff(sorted(zc))):.2f} G → 2nI+1 kuralı")
    k1, k2 = int(np.argmax(y)), int(np.argmin(y))
    out.append(f"Tepe-tepe genişlik ΔB_pp = {abs(B[k2] - B[k1]):.3f} G (Lorentz: ΔB_pp = 2/√3 · HWHM)")
    out.append("Spin sayısı: çift integral ∬ sinyal; bilinen standarda (DPPH, ultramarin) oranlayın. Q faktörü ve dolum faktörünü eşitleyin.")
    return "\n".join(out)


esr_cw = Measurement(
    "cw", "CW-ESR spektrumu (alan taraması, alan modülasyonu)",
    "Sabit mikrodalga frekansında (X-band ~9.4 GHz) alan taranır; 100 kHz alan modülasyonu ile birinci türev sinyal.",
    [P("Bc", "Merkez alan", 3360.0, "G", group="Tarama"), P("sw", "Tarama genişliği", 200.0, "G", group="Tarama"), p_points(1024),
     P("f", "Mikrodalga frekansı", 9.4, "GHz", group="Mikrodalga", tip="X-band 9–10 GHz, Q-band 34 GHz, W-band 94 GHz."),
     P("P", "Mikrodalga gücü", 2.0, "mW", min=1e-4, max=200, group="Mikrodalga"),
     P("Bmod", "Modülasyon genliği", 0.5, "G", min=0.001, max=30, group="Modülasyon",
       tip="Çizgi genişliğinin ~1/3'ü kadar seçin; fazlası çizgiyi genişletir ve bozar."),
     P("tc", "Zaman sabiti", 10.0, "ms", group="Modülasyon"), P("T", "Sıcaklık", 300.0, "K", min=2, group="Ortam"),
     P("species", "Numune (spin türü)", list(ESR_SPECIES)[0], choices=list(ESR_SPECIES), group="Numune modeli"),
     P("width_scale", "Çizgi genişliği çarpanı", 1.0, "", group="Numune modeli"),
     P("P12", "Doyum gücü P½", 20.0, "mW", group="Numune modeli"), P("N", "Spin sayısı (göreli)", 1.0, "", group="Numune modeli"), p_noise(0.01)],
    Ch("B", "Manyetik alan", "G"), [Ch("dchi", "dχ''/dB", "a.u."), Ch("Bres", "B_res (g'den)", "G")],
    lambda p: np.linspace(p["Bc"] - p["sw"] / 2, p["Bc"] + p["sw"] / 2, int(p["points"])), _esr_model, None, _esr_an, plot_y=["dchi"])


def _esr_sat(P_, p, ctx):
    I = math.sqrt(P_) / (1 + P_ / p["P12"]) ** (p["b"] / 2)
    return {"amp": I * (1 + ph.noise(ctx, 0.01)), "sqrtP": math.sqrt(P_)}


esr_sat = Measurement(
    "saturation", "Güç doyumu (P½ ve T1T2)",
    "Sinyal genliği √P ile doğrusal başlar, yüksek güçte doyar; P½ → spin-örgü relaksasyonu T1 bilgisi.",
    [P("P0", "Min. güç", 0.01, "mW", group="Tarama"), P("P1", "Maks. güç", 200.0, "mW", group="Tarama"), p_points(30, 300),
     P("P12", "P½", 5.0, "mW", group="Numune modeli"), P("b", "İnhomojenlik parametresi b (1: inhomojen, 3: homojen)", 1.5, "", group="Numune modeli")],
    Ch("P", "Mikrodalga gücü", "mW"), [Ch("amp", "Sinyal genliği", "a.u."), Ch("sqrtP", "√P", "√mW")],
    lambda p: np.geomspace(p["P0"], p["P1"], int(p["points"])), _esr_sat, None,
    lambda d, p: f"Maksimum sinyal gücü ≈ {d['P'][np.argmax(d['amp'])]:.2f} mW. Doğrusal bölgede (P ≪ P½) ölçüm yapın; γ²B1²T1T2 = 1 ↔ P½.",
    plot_y=["amp"])

register(Instrument(
    key="esr", name="ESR / EPR Spektrometresi", icon="🧬", categories=["olcum", "karakterizasyon"],
    models="Bruker EMXplus / ELEXSYS E500/E580 (X/Q/W-band, darbeli), JEOL JES-X3",
    summary="Elektron spin rezonansı: paramanyetik merkezlerin (radikaller, kusurlar, geçiş metali iyonları, donor spinleri) g-tensörü, aşırı ince yapı, spin sayısı ve relaksasyon süreleri.",
    physics=r"""
# ESR — Fizik

## Rezonans koşulu
Elektron spini S=1/2 manyetik alanda Zeeman yarılması: E = g µB B m_s. Mikrodalga fotonu bu iki seviye arasında geçiş yaptırır:
**h ν = g µB B0**.   X-band (9.4 GHz) serbest elektron (g = 2.0023) için B0 ≈ 3354 G.
g'nin 2.0023'ten sapması spin-yörünge etkileşmesini yansıtır (Δg ≈ −λ/Δ); anizotropik ise g tensörü (toz örneklerde g∥, g⟂ şekilleri).

## Aşırı ince yapı
Elektron spininin çekirdek spini I ile etkileşimi: H = A S·I → spektrum 2I+1 çizgiye yarılır, aralık A (Gauss).
N özdeş çekirdek: 2NI+1 çizgi, binom şiddet. Örn. nitroksit (14N, I=1) 3 çizgi; Mn²⁺ (I=5/2) 6 çizgi.

## Neden alan taraması ve türev?
Mikrodalga rezonatörü (TE102 veya silindirik TE011) yüksek Q ile sabit frekansta çalışır — frekans taramak yerine **alan taranır**.
Hassasiyet için **100 kHz alan modülasyonu** + lock-in: sinyal emilimin birinci türevi dχ''/dB olur. Modülasyon genliği çizgi genişliğini
aşarsa çizgi bozulur (aşırı modülasyon).

## Doyum ve relaksasyon
Mikrodalga alanı B1 arttıkça seviye nüfusları eşitlenir → sinyal doyar: S ∝ √P / (1 + γ²B1²T1T2)^{b/2}.
T1: spin–örgü, T2: spin–spin (çizgi genişliği ΔB = 1/(γT2) homojen için). Darbeli ESR (Hahn eko, inversion recovery) T1, T2'yi doğrudan ölçer.

## Hassasiyet
Tipik X-band: ~10¹⁰ spin/G. Sinyal ∝ Q · η (dolum faktörü) · χ'' · √P. Sulu numunelerde dielektrik kayıp Q'yu düşürür → düz hücre (flat cell).
Spin sayısı: sinyalin **çift integrali** standartla (DPPH, ultramarin, Cu-sülfat) karşılaştırılır; Curie yasası χ ∝ 1/T → düşük T'de sinyal artar.
""",
    components=[("Mikrodalga köprüsü (Gunn diyot / sentezleyici)", "Kaynak, zayıflatıcı, sirkülatör, dedektör diyotu; AFC ile frekans rezonatöre kilitli."),
                ("Rezonatör kavite (TE102 / TE011 / dielektrik)", "Yüksek Q (~3000–10000); numuneyi B1 maksimumu ve E1 minimumuna yerleştirir."),
                ("Elektromıknatıs + Hall alan kontrolcüsü", "0–1.5 T; ppm alan kararlılığı; NMR gaussmetre ile kalibrasyon."),
                ("Modülasyon bobinleri (100 kHz)", "Küçük AC alan; lock-in referansı."),
                ("Lock-in dedektör / sinyal kanalı", "Faz-duyarlı algılama, zaman sabiti, dönüşüm süresi."),
                ("Değişken sıcaklık (He akışlı kriyostat ESR900)", "4–300 K; düşük T'de Curie artışı ve relaksasyon değişimi."),
                ("Gonyometre", "Tek kristallerde g ve A tensörlerinin açısal bağımlılığı.")],
    manual=r"""
# ESR — Kullanım
1. Köprüyü ve mıknatısı açın, ısınma (≥30 dk). Soğutma suyu!
2. Numuneyi kuvars ESR tüpüne (Suprasil, ~4 mm) koyun, kavitenin merkezine yerleştirin.
3. **Tune modu**: düşük güçte (ör. 20 dB) kavite çukurunu (dip) bulun, frekansı ve iris (kuplaj) ile kritik kuplaja getirin; AFC kilidi.
4. Güç: doyumsuz bölge (önce güç doyumu ölçümü), modülasyon: çizgi genişliğinin ≤ 1/3'ü; faz: lock-in fazını sinyal maks. olacak şekilde.
5. Merkez alan ve tarama genişliğini g tahmininden hesaplayın: B0[G] = 714.48·ν[GHz]/g.
6. Ölçüm; gerekirse çok tarama ortalaması. Arka plan (boş tüp) çıkarılmalı.
7. Bitince gücü azaltın, alanı sıfırlayın, numuneyi çıkarın.
""",
    troubleshooting=[("Kavite çukuru bulunamıyor / tune edilemiyor", "Sulu/kayıplı numune Q'yu düşürdü, numune merkezde değil.", "Daha küçük numune, düz hücre; numuneyi E1 düğümüne yerleştirin."),
                     ("Çizgiler bozuk/genişlemiş", "Aşırı modülasyon veya doyum.", "Modülasyon genliğini ve gücü azaltın."),
                     ("Taban çizgisi eğimli", "Kavitede kirlilik/Fe izleri, diyamanyetik etkiler.", "Kaviteyi temizleyin; boş tüp arka planını çıkarın."),
                     ("AFC kilidi kayboluyor", "Sıcaklık değişimi, numune hareketi.", "Sistemi dengeleyin, numuneyi sabitleyin.")],
    limits=["X-band: alan 0–1.5 T, frekans ~9–10 GHz; hassasiyet ~10¹⁰ spin/G.", "Güç ≤ 200 mW (köprüye bağlı).", "Modülasyon ≤ 30 G (100 kHz)."],
    safety=["Mikrodalga kaçağı: kavite takılı değilken yüksek güç vermeyin.", "Elektromıknatıs soğutma suyu ve saçak alan uyarıları."],
    references=["J. A. Weil & J. R. Bolton, 'Electron Paramagnetic Resonance', 2. baskı (Wiley)", "Bruker EMX User Manual"],
    measurements=[esr_cw, esr_sat],
))


# =============================================================================
# ST-FMR / spin pompalama
# =============================================================================
def _stfmr(H, p, ctx):
    Hr = ph.kittel_hres_ip(p["f"], p["Meff"], p["g"])
    dH = ph.fmr_linewidth(p["f"], p["alpha"], p["dH0"], p["g"])
    Fs = dH**2 / ((H - Hr) ** 2 + dH**2)
    Fa = dH * (H - Hr) / ((H - Hr) ** 2 + dH**2)
    sign = math.copysign(1, H) if H != 0 else 1
    Vmix = sign * (p["S"] * Fs + p["A"] * Fa)
    Vsp = sign * p["Vsp"] * Fs
    return {"Vmix": Vmix + ph.noise(ctx, p["noise"] * abs(p["S"])), "Vsp": Vsp + ph.noise(ctx, p["noise"] * abs(p["Vsp"]) + 1e-9)}


def _stfmr_an(d, p):
    H, V = d["H"], d["Vmix"]
    m = H > 0
    fun = lambda x, S, A, Hr, w, c: (S * w**2 + A * w * (x - Hr)) / ((x - Hr) ** 2 + w**2) + c
    Hr0 = ph.kittel_hres_ip(p["f"], p["Meff"], p["g"])
    popt, _ = optimize.curve_fit(fun, H[m], V[m], p0=[V[m].max(), 0, Hr0, 30, 0], maxfev=20000)
    S, A, Hr, w, _ = popt
    Ms = p["Ms"] * 1e3  # A/m
    t, dnm = p["tFM"] * 1e-9, p["tHM"] * 1e-9
    xi = (S / A) * (ph.e * 4 * math.pi * 1e-7 * Ms * t * dnm / ph.hbar) * math.sqrt(1 + p["Meff"] / Hr) if A else float("nan")
    return (f"Fit: S = {S:.4g} V, A = {A:.4g} V, H_r = {Hr:.1f} Oe, ΔH = {abs(w):.1f} Oe\n"
            f"Spin-Hall verimi (Liu 2011): ξ = (S/A)(eµ0Ms t d/ħ)√(1+4πM_eff/H_r) = {xi:.4f}\n"
            "Not: alan benzeri tork (FL) ve Oersted katkıları A'ya girer; kalınlık serisiyle ayrıştırın. "
            "Spin pompalama + ISHE gerilimi de simetrik bileşene katkı verir (Vsp kanalı).")


stfmr = Measurement(
    "stfmr", "ST-FMR: karışım gerilimi Vmix(H)",
    "RF akım (bias-tee) HM/FM şeridine verilir; AMR × presesyon doğrultması DC gerilimi; simetrik/antisimetrik Lorentz ayrımı.",
    [P("H0", "Min. alan", -3000.0, "Oe", group="Tarama"), P("H1", "Maks. alan", 3000.0, "Oe", group="Tarama"), p_points(601),
     P("f", "RF frekansı", 8.0, "GHz", group="RF"), P("Prf", "RF gücü", 15.0, "dBm", max=25, group="RF"),
     P("angle", "Alan–akım açısı", 45.0, "°", group="Geometri", tip="Vmix ∝ sin2φ cosφ → 45° optimum."),
     P("S", "Simetrik genlik (DL tork)", 5e-6, "V", group="Numune modeli"), P("A", "Antisimetrik genlik (Oersted+FL)", 8e-6, "V", group="Numune modeli"),
     P("Vsp", "Spin pompalama ISHE", 2e-7, "V", group="Numune modeli"),
     P("Meff", "4πM_eff", 9000.0, "Oe", group="Numune modeli"), P("g", "g", 2.1, "", group="Numune modeli"),
     P("alpha", "α", 0.015, "", group="Numune modeli"), P("dH0", "ΔH0", 5.0, "Oe", group="Numune modeli"),
     P("Ms", "Ms", 800.0, "emu/cm³", group="Numune modeli"), P("tFM", "FM kalınlığı", 5.0, "nm", group="Numune modeli"),
     P("tHM", "HM kalınlığı", 6.0, "nm", group="Numune modeli"), p_noise(0.02)],
    Ch("H", "Alan", "Oe"), [Ch("Vmix", "V_mix", "V"), Ch("Vsp", "V_ISHE (spin pompalama)", "V")],
    lambda p: np.linspace(p["H0"], p["H1"], int(p["points"])), _stfmr, None, _stfmr_an, plot_y=["Vmix"])

register(Instrument(
    key="stfmr", name="ST-FMR / Spin Pompalama İstasyonu", icon="🌊", categories=["olcum"],
    models="RF sinyal jeneratörü (R&S SMB100A, Keysight MXG) + bias-tee + RF prob/CPW + lock-in (genlik modülasyonu) + elektromıknatıs",
    summary="Spin-transfer/spin-orbit tork FMR ve spin pompalama–ters spin Hall (ISHE) gerilimi ile spin Hall açısı ve sönüm ölçümü.",
    physics=r"""
# ST-FMR — Fizik
HM/FM şeritten I_rf cos ωt akar. Spin Hall etkisiyle HM'de oluşan spin akımı FM'ye tork uygular (τ_DL ∝ m × (σ × m)), Oersted alanı da
alan-benzeri tork yaratır. Rezonansta M presesyon yapar → AMR ile direnç R(t) = R0 + ΔR cos ωt. Doğrultma: **V_mix = ⟨I(t)R(t)⟩**:
```
   V_mix = S·F_s(H) + A·F_a(H),   F_s = ΔH²/((H−H_r)²+ΔH²),   F_a = ΔH(H−H_r)/((H−H_r)²+ΔH²)
   ξ_SH = (S/A)(e µ0 Ms t d/ħ)·√(1 + 4πM_eff/H_r)        (Liu et al., PRL 106, 036601, 2011)
```
**Spin pompalama**: presesyon yapan M, HM'ye spin akımı pompalar: j_s = (ħ/4π) g↑↓ (m × dm/dt). HM'de ISHE ile şarj akımına dönüşür:
V_ISHE ∝ θ_SH λ_sd tanh(d/2λ_sd) g↑↓ f sin²θ. Sönüm artışı Δα = gµB g↑↓/(4πMs t_FM).
Tuzak: termal etkiler (spin Seebeck, ANE), AMR doğrultmasının ISHE ile karışması → alan açısı bağımlılığı ile ayrıştırılır.
""",
    components=[("RF sinyal jeneratörü", "1–40 GHz; genlik modülasyonu (AM) ile lock-in referansı."),
                ("Bias-tee", "RF'i ve DC ölçüm hattını aynı uca bağlar; DC kapasitörü RF'i, indüktör DC'yi geçirir."),
                ("GSG RF prob / CPW kontak pedleri", "50 Ω kontak; empedans uyumsuzluğu numunedeki gerçek RF akımını değiştirir — kalibre edin."),
                ("Lock-in (AM frekansında)", "μV mertebesi V_mix'i ölçer."),
                ("Döner elektromıknatıs", "Alan açısı φ ile V_mix ∝ sin2φ cosφ simetrisi doğrulanır.")],
    manual="1. Numuneyi (HM/FM şerit, CPW pedli) yükleyin, RF probu indirin. 2. RF gücünü düşük başlatın (≤10 dBm), ısınmaya dikkat. 3. AM 1–10 kHz, lock-in fazı. 4. Alan açısı 45°'de alan taraması, birden çok frekansta tekrarlayın. 5. Fit: S, A → ξ. 6. Kittel + ΔH(f) → Meff, α.",
    troubleshooting=[("Sinyal yok", "RF prob teması, bias-tee DC kanalı açık devre.", "DC direnci ölçün; prob temasını kontrol edin."),
                     ("Simetrik/antisimetrik oranı frekansla değişiyor", "RF akım fazı/empedans, kapasitif kuplaj.", "Kalibrasyon; farklı kalınlıklarla seri ölçüm."),
                     ("Numune yanıyor", "RF gücü çok yüksek.", "Gücü azaltın; DC direnç değişimini izleyin (ısınma göstergesi).")],
    limits=["RF gücü numuneye göre ~10–20 dBm; ısınma R'yi değiştirir.", "Alan ±0.5–1 T (elektromıknatıs)."],
    safety=["RF çıkışı açıkken konnektör sökmeyin."],
    references=["L. Liu et al., PRL 106, 036601 (2011)", "Y. Tserkovnyak et al., PRL 88, 117601 (2002) — spin pompalama",
                "E. Saitoh et al., APL 88, 182509 (2006) — ISHE"],
    measurements=[stfmr],
))
