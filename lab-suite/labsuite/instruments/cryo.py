"""Kriyojenik sistemler: attocube attoDRY2100 (çubuk/insert portları) ve dilution refrigerator."""
import math

import numpy as np
from scipy import optimize

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import rt_sweep, rh_sweep, angle_sweep, iv_sweep, mh_loop, p_noise, p_points, linfit, fit_lorentz, MR_MODELS


def _prefix(m, tag):
    m.name = f"[{tag}] {m.name}"
    return m


# =============================================================================
# attoDRY2100
# =============================================================================
def _cool_model_atto(t, p, ctx):
    th = t / 3600.0
    T1 = 40 + 260 * math.exp(-th / 1.2)
    T2 = 2.9 + 297 * math.exp(-th / (1.6 * p["mass"]))
    Ts = max(T2 - 1.25, p["Tbase"]) if th > 4 else T2 + 3 * math.exp(-th / 2)
    Ts = p["Tbase"] + (Ts - p["Tbase"]) if Ts > p["Tbase"] else p["Tbase"]
    Tmag = 3.2 + 297 * math.exp(-th / (2.0 * p["mass"]))
    return {"T1": T1 + ph.noise(ctx, 0.05), "T2": T2 + ph.noise(ctx, 0.01), "Tsample": Ts + ph.noise(ctx, 0.002),
            "Tmag": Tmag, "P": 1e-6 * math.exp(-th / 2) + 1e-8}


atto_cool = Measurement(
    "cooldown", "[Sistem] Soğuma (cooldown) kaydı",
    "Darbe tüpü 1. ve 2. kademe, numune ve mıknatıs sıcaklıklarının zamanla kaydı.",
    [P("duration", "Süre", 12 * 3600.0, "s", group="Tarama"), P("dt", "Kayıt aralığı", 60.0, "s", group="Tarama"),
     P("mass", "Termal kütle çarpanı (insert+numune)", 1.0, "", min=0.3, max=5, group="Model"),
     P("Tbase", "Taban sıcaklık", 1.65, "K", min=1.5, max=4, group="Model")],
    Ch("t", "Zaman", "s"), [Ch("T1", "PT 1. kademe", "K"), Ch("T2", "PT 2. kademe", "K"), Ch("Tsample", "Numune", "K"),
                            Ch("Tmag", "Mıknatıs", "K"), Ch("P", "Numune odası basıncı", "mbar")],
    lambda p: np.arange(0, p["duration"], p["dt"]), _cool_model_atto, None,
    lambda d, p: (f"Numune < 4 K: {d['t'][np.argmax(d['Tsample'] < 4)] / 3600:.2f} saat;  "
                  f"Mıknatıs < 4.5 K (alan rampası serbest): {d['t'][np.argmax(d['Tmag'] < 4.5)] / 3600:.2f} saat"),
    plot_y=["T2", "Tsample", "Tmag"])


def _pl_model(lam, p, ctx):
    E = 1239.84 / lam
    Ex = ph.varshni(p["T"], p["E0"], 4.5e-4, 200.0)
    sat = p["power"] / (1 + p["power"] / p["Psat"])
    I = p["A"] * sat * ph.lorentz(E, Ex, p["width"] / 2 + 1e-4 * p["T"])
    I += 0.4 * p["A"] * sat * ph.lorentz(E, Ex - p["trion"], p["width"] / 1.5)
    I += 0.15 * p["A"] * p["power"] * ph.gauss(E, Ex - 0.12, 0.04)  # kusur bandı (lineer güç bağımlı)
    I += p["bg"]
    I = ctx["rng"].poisson(max(I * p["t_int"], 0)) / p["t_int"] if p["shot"] else I
    return {"counts": I + ph.noise(ctx, p["ccd_noise"]), "E": E}


atto_pl = Measurement(
    "cfm_pl", "[Konfokal çubuğu] Fotolüminesans spektrumu",
    "attoCFM: lazer fiberle getirilir, düşük T objektifiyle odaklanır, PL spektrometreye/CCD'ye iletilir.",
    [P("lam0", "Başlangıç dalga boyu", 680.0, "nm", group="Spektrometre"), P("lam1", "Bitiş dalga boyu", 800.0, "nm", group="Spektrometre"),
     p_points(1340), P("t_int", "Pozlama süresi", 1.0, "s", min=0.001, group="Spektrometre"),
     P("power", "Lazer gücü", 10.0, "µW", min=0, max=5000, group="Lazer"),
     P("T", "Sıcaklık", 4.0, "K", min=1.65, max=300, group="Ortam"),
     P("E0", "Eksiton enerjisi Eg(0)", 1.745, "eV", group="Numune modeli"),
     P("trion", "Trion bağlanma enerjisi", 0.03, "eV", group="Numune modeli"),
     P("width", "Çizgi genişliği (FWHM)", 0.006, "eV", group="Numune modeli"),
     P("Psat", "Doyum gücü", 200.0, "µW", group="Numune modeli"), P("A", "Parlaklık", 500.0, "sayım/s/µW", group="Numune modeli"),
     P("bg", "Arka plan", 20.0, "sayım/s", group="Numune modeli"), P("shot", "Poisson (shot) gürültüsü", True, group="Simülasyon"),
     P("ccd_noise", "CCD okuma gürültüsü", 3.0, "sayım", group="Simülasyon")],
    Ch("lam", "Dalga boyu", "nm"), [Ch("counts", "PL şiddeti", "sayım/s"), Ch("E", "Foton enerjisi", "eV")],
    lambda p: np.linspace(p["lam0"], p["lam1"], int(p["points"])), _pl_model, None,
    lambda d, p: (lambda r: f"Ana tepe: λ = {r[0]:.3f} nm  (E = {1239.84 / r[0]:.4f} eV), FWHM = {2 * r[1]:.3f} nm\n"
                  f"Varshni ile beklenen Eg({p['T']} K) = {ph.varshni(p['T'], p['E0'], 4.5e-4, 200):.4f} eV")(
        fit_lorentz(d["lam"], d["counts"])),
    plot_y=["counts"])


def _cfm_line(x, p, ctx):
    # bayrak (flake) kenarında PSF ile konvolüsyon: hata fonksiyonu
    w = 0.51 * p["lam"] / p["NA"] / 1000 / 2.355 * 2.355  # FWHM (µm)
    s = w / 2.355
    edge = 0.5 * (1 + math.erf((x - p["x_edge"]) / (math.sqrt(2) * s)))
    edge2 = 0.5 * (1 + math.erf((p["x_edge"] + p["flake_w"] - x) / (math.sqrt(2) * s)))
    I = p["bg"] + p["A"] * edge * edge2
    return {"I": I + ph.noise(ctx, p["noise"] * p["A"])}


atto_line = Measurement(
    "cfm_line", "[Konfokal çubuğu] Çizgi taraması (PL/yansıma haritası kesiti)",
    "Düşük sıcaklık piezo tarayıcı (ANSxy) ile numune üzerinde çizgi taraması; kenar yanıtından optik çözünürlük.",
    [P("x0", "Başlangıç", 0.0, "µm", group="Tarama"), P("x1", "Bitiş", 30.0, "µm", max=50, group="Tarama",
       tip="ANSxy100 tarayıcı: 4 K'de ~30×30 µm (oda T: 50×50 µm)."), p_points(301),
     P("lam", "Lazer dalga boyu", 532.0, "nm", group="Optik"), P("NA", "Objektif NA", 0.82, "", min=0.1, max=0.95, group="Optik"),
     P("x_edge", "Bayrak kenarı", 10.0, "µm", group="Numune modeli"), P("flake_w", "Bayrak genişliği", 8.0, "µm", group="Numune modeli"),
     P("A", "Sinyal", 1000.0, "sayım/s", group="Numune modeli"), P("bg", "Arka plan", 50.0, "sayım/s", group="Numune modeli"), p_noise(0.02)],
    Ch("x", "Konum", "µm"), [Ch("I", "Şiddet", "sayım/s")],
    lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), _cfm_line, None,
    lambda d, p: (lambda g: f"Kenar %10–90 genişliği = {g:.3f} µm → PSF FWHM ≈ {g / 1.087:.3f} µm (kırınım sınırı 0.51λ/NA = {0.51 * p['lam'] / p['NA'] / 1000:.3f} µm)")(
        (lambda x, y: float(np.interp(0.9, (y - y.min()) / np.ptp(y), x) - np.interp(0.1, (y - y.min()) / np.ptp(y), x)))(
            d["x"][d["x"] < p["x_edge"] + p["flake_w"] / 2], d["I"][d["x"] < p["x_edge"] + p["flake_w"] / 2])),
    plot_y=["I"])

atto_moke = _prefix(mh_loop("cfm_moke", "Düşük T polar MOKE döngüsü (süperiletken mıknatıs)", Hmax=5000.0, Hlimit=90000.0,
                            ych=Ch("kerr", "Kerr dönmesi", "µrad"), amp=200.0, Hc=800.0,
                            description="Konfokal çubuğa polarizasyon optiği eklenerek dik alanda polar MOKE (fiber-tabanlı Sagnac veya dengeli algılama)."),
                    "Konfokal çubuğu")


def _mfm_model(x, p, ctx):
    period = p["period"]
    ph_ = 2 * math.pi * x / period
    sq = math.tanh(p["sharp"] * math.sin(ph_))
    lift = p["lift"]
    dec = math.exp(-2 * math.pi * lift / period)  # alan bileşenleri üstel azalır (k = 2π/λ)
    phase = p["amp"] * dec * sq
    topo = p["rough"] * math.sin(2 * math.pi * x / 0.37) * 0.5 + p["rough"] * 0.5 * math.sin(2 * math.pi * x / 1.3)
    return {"phase": phase + 0.02 * topo + ph.noise(ctx, p["noise"]), "topo": topo + ph.noise(ctx, 0.05)}


def _mfm_analyze(d, p):
    x, y = d["x"], d["phase"] - np.mean(d["phase"])
    F = np.abs(np.fft.rfft(y))
    f = np.fft.rfftfreq(len(x), x[1] - x[0])
    k = int(np.argmax(F[1:]) + 1)
    return (f"Baskın domen periyodu (FFT) = {1 / f[k] * 1000:.1f} nm  (model {p['period'] * 1000:.0f} nm)\n"
            f"Kaldırma yüksekliği etkisi: genlik ∝ exp(−2π·h/λ) = {math.exp(-2 * math.pi * p['lift'] / p['period']):.3f}")


atto_mfm = Measurement(
    "mfm_line", "[AFM/MFM çubuğu] MFM faz çizgi taraması",
    "Manyetik uç, kaldırma (lift) modunda yüzeyden h yükseklikte; faz kayması Δφ ≈ −(Q/k)·∂F/∂z.",
    [P("x0", "Başlangıç", 0.0, "µm", group="Tarama"), P("x1", "Bitiş", 5.0, "µm", group="Tarama"), p_points(512),
     P("lift", "Kaldırma yüksekliği", 0.03, "µm", min=0.005, group="Tarama"), P("T", "Sıcaklık", 4.0, "K", group="Ortam"),
     P("period", "Domen periyodu (şerit)", 0.25, "µm", group="Numune modeli"), P("sharp", "Duvar keskinliği", 3.0, "", group="Numune modeli"),
     P("amp", "Faz genliği", 1.0, "°", group="Numune modeli"), P("rough", "Topografi pürüzlülüğü", 1.0, "nm", group="Numune modeli"), p_noise(0.03)],
    Ch("x", "Konum", "µm"), [Ch("phase", "MFM fazı", "°"), Ch("topo", "Topografi", "nm")],
    lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), _mfm_model, None, _mfm_analyze, plot_y=["phase"])


def _piezo_model(n, p, ctx):
    T = p["T"]
    step = p["step300"] * (0.2 + 0.8 * (T / 300) ** 0.8) * (p["V"] / 40) ** 1.5
    st = ctx["state"]
    st["x"] = st.get("x", 0.0) + step * (1 + ph.noise(ctx, 0.15)) * (1 if ctx["dir"] >= 0 else -0.92)
    return {"pos": st["x"], "step": step}


atto_piezo = Measurement(
    "positioner", "[Sistem] Piezo pozisyoner adım kalibrasyonu (ANPx/ANPz)",
    "Kayma-yapışma (stick-slip) pozisyonerin adım boyunun sıcaklık ve gerilime bağımlılığı; resistif enkoder okuması.",
    [P("nsteps", "Adım sayısı", 400, "", min=2, max=20000, group="Tarama"), P("V", "Adım gerilimi", 40.0, "V", min=0, max=70, group="Sürüş",
       tip="Oda T: ~30 V; 4 K: 40–60 V. Piezo katsayısı soğukta ~5 kat düşer."),
     P("f", "Adım frekansı", 500.0, "Hz", max=5000, group="Sürüş"), P("T", "Sıcaklık", 4.0, "K", min=1.6, max=300, group="Ortam"),
     P("step300", "Oda T adım boyu (40 V)", 0.05, "µm", group="Model")],
    Ch("n", "Adım", ""), [Ch("pos", "Konum", "µm"), Ch("step", "Ortalama adım", "µm")],
    lambda p: np.arange(int(p["nsteps"])), _piezo_model, None,
    lambda d, p: f"Ortalama adım = {np.mean(np.diff(d['pos'])) * 1000:.2f} nm  @ {p['T']} K, {p['V']} V", plot_y=["pos"])

register(Instrument(
    key="attodry2100", name="attocube attoDRY2100 (çubuk/insert portları)", icon="🧊",
    categories=["kriyo", "olcum", "optik"],
    models="attocube attoDRY2100 (1.65–300 K, 9 T solenoid veya 9/1/1 T vektör mıknatıs); insertler: transport (+atto3DR döndürücü), attoCFM konfokal, attoAFM/MFM, RF insert",
    summary=("Kuru (sıvı He'suz) darbe tüpü kriyostatı; numune odası He takas gazlı, değiştirilebilir ölçüm çubukları (insertler) ile "
             "aynı kriyostatta transport, konfokal optik (PL/Raman/MOKE), AFM/MFM ve mikrodalga ölçümleri. Titreşim izolasyonu ile nm kararlılık."),
    physics=r"""
# attoDRY2100 — Fizik ve Mimari

## 1. Darbe tüpü (pulse tube) soğutucu
Gifford–McMahon'dan farklı olarak soğuk uçta **hareketli piston yoktur**. Rotary vana ile kompresörden gelen He basınç dalgası
regeneratör ve darbe tüpüne gönderilir; tüp içindeki gaz "piston" gibi davranır, **faz kayması** (orifis + rezervuar) ile ısı sıcak uca pompalanır.
İki kademe: 1. kademe ~40 K (radyasyon kalkanı), 2. kademe ~3 K. Düşük titreşim ama ~1.4 Hz basınç salınımları vardır.

## 2. Takas gazı ile numune soğutma ve 1.65 K
Numune odası, 2. kademeye termal olarak bağlı ve düşük basınçta He gazı içerir (takas gazı). Ek bir **JT/pompalı He** devresiyle 1.65 K'e iner.
Takas gazı basıncı ısıl iletimi belirler: yüksek → hızlı soğuma; düşük → optik/AFM için daha az titreşim ve konveksiyon.
attocube'ün **titreşim ayırma** tasarımı: kriyo-soğutucu, numune odasından ayrık (tüp-içi-tüp ve esnek bağlantılar) → < 1 nm rms titreşim.

## 3. Süperiletken mıknatıs
9 T NbTi solenoid (veya vektör). Mıknatıs ancak sıcaklığı < ~4.5 K iken rampalanır; aksi hâlde **quench** riski.
Kalıcı mod anahtarı (persistent switch) ile akım devreden çıkarılabilir — sürüklenme ve gürültü azalır.

## 4. Piezo pozisyonerler (stick–slip)
Testere dişi gerilim: yavaş yükselişte piezo genişler ve tablayı sürtünmeyle taşır (stick), hızlı düşüşte ataletle kayar (slip).
Adım boyu soğukta küçülür (d33 düşer); 4 K'de tipik 10–50 nm. **Resistif enkoder** ile mutlak konum (~200 nm doğruluk).
Tarayıcılar (ANSxy) kayma olmadan sürekli ofset sağlar (4 K'de ~30 µm aralık).

## 5. Çubuk (insert) türleri ve yapılan ölçümler
| Çubuk | Ölçümler |
|---|---|
| **Transport** (24 DC hat, opsiyonel RF) | R(T), R(B), Hall, I–V; **atto3DR döndürücü** ile açısal MR |
| **Konfokal (attoCFM)** | PL, Raman, yansıma, polar MOKE, rezonant floresans; 2D haritalama |
| **AFM/MFM (attoAFM/MFM)** | Topografi, manyetik kuvvet (faz), KPFM; Si kantilever veya qPlus |
| **RF/mikrodalga** | Koaksiyel hatlarla FMR, rezonatör S21 (VNA ile) |

## 6. Konfokal optiğin fiziği
Tek mod fiber, nokta kaynak/nokta dedektör (pinhole) görevi görür → eksenel kesitleme. Lateral çözünürlük ~0.51λ/NA,
eksenel ~0.88λ/(n − √(n² − NA²)). Düşük T apokromatik objektif (NA 0.82). Kromatik odak kayması nedeniyle pompa ve PL dalga boyları
farklıysa toplama verimi düşer.

## 7. MFM
Manyetik kaplı uç, iki geçiş (lift mode): 1. geçiş topografi, 2. geçiş h yükseklikte manyetik etkileşim. Rezonans kayması
Δf ≈ −(f0/2k)·∂F/∂z, faz Δφ ≈ −(Q/k)·∂F/∂z. Kaçak alanın k-uzayı bileşenleri exp(−k h) ile söner → küçük domenler için düşük lift.
""",
    components=[("Darbe tüpü kriyo-soğutucu + kompresör", "2 kademe (40 K / 3 K); su veya hava soğutmalı kompresör (~7–9 kW)."),
                ("Numune odası (Ø 50 mm bore) + takas gazı vanası", "He gazı ile termal kontak; basınç ayarı soğuma hızı/titreşim dengesi."),
                ("9 T süperiletken mıknatıs + güç kaynağı", "Rampa hızı sınırı (ör. 0.01 T/s yüksek alanda); kalıcı mod anahtarı."),
                ("Sıcaklık kontrolcüsü (attoDRY yazılımı / LakeShore)", "Cernox termometre + ısıtıcı; numune ve mıknatıs ayrı izlenir."),
                ("Ölçüm çubukları (insertler)", "Transport, konfokal, AFM/MFM, RF; her biri farklı kablolama ve optik."),
                ("ANP pozisyonerler + ANC300/ANC350 kontrolcü", "XYZ stick-slip; resistif enkoder; ANSxy tarayıcı."),
                ("atto3DR döndürücü", "Numuneyi alan içinde 360° döndürür; açı enkoderi."),
                ("Fiber optik + optik kafa (CFM)", "Uyarma/toplama kolları, dikroik ayna, polarizasyon optiği."),
                ("Titreşim izolasyonu", "Ayrık destek çerçevesi, esnek bağlantılar, aktif/pasif sönümleyiciler.")],
    manual=r"""
# attoDRY2100 — Kullanım
## Insert yükleme
1. Sistem oda sıcaklığında ve mıknatıs 0 T'de olmalı. Numune odası He ile hafif aşırı basınçta (kontaminasyonu önler).
2. Numuneyi insertin numune tablasına monte edin (transport: chip carrier + wire bond; CFM: iletken bant/gümüş pasta, numune yüzeyi odak düzleminde).
3. Insert'i yavaşça indirin, O-ring contayı oturtun. Kabloları (DC, fiber, RF) bağlayın.
4. Numune odasını pompalayın → He ile 2–3 kez yıkayın (purge) → takas gazı basıncını ayarlayın (ör. 5–20 mbar soğuma için).

## Soğutma
5. Kompresör soğutma suyunu kontrol edin, kompresörü ve soğutucuyu başlatın. **Soğuma kaydı** ölçümüyle sıcaklıkları izleyin.
6. Mıknatıs < 4.5 K ve numune kararlı olana kadar bekleyin (~6–12 saat, insert kütlesine bağlı).
7. Optik/AFM için: hedef T'de takas gazını azaltın (titreşim/konveksiyon), pozisyonerlerle numuneyi bulun.

## Ölçüm
8. Arayüzde ilgili çubuğun ölçümünü seçin ([Transport çubuğu], [Konfokal çubuğu], [AFM/MFM çubuğu]).
9. Mıknatıs rampası: rampa hızını sistem sınırında tutun; yüksek alandan sıfıra inerken kalıntı alan oluşur.
10. Pozisyonerler: soğukta gerilimi artırın (40–60 V), frekansı düşük tutun (ısı yükü ∝ f·C·V²).

## Isıtma ve insert çıkarma
11. Mıknatısı 0 T'ye getirin. Isıtıcı ile 300 K'e ısıtın (takas gazı açık). **Soğukken insert çıkarmayın** (nem/buz!).
12. Oda sıcaklığında He aşırı basıncında insert'i çıkarın.
""",
    troubleshooting=[("Numune 1.65 K'e inmiyor", "Takas gazı basıncı yanlış, insert ısı yükü (kablo, fiber, pozisyoner sürüşü), kontaminasyon.",
                      "Basıncı optimize edin; pozisyoner/ısıtıcıyı kapatın; purge tekrarı; kompresör basınçlarını kontrol edin."),
                     ("Mıknatıs quench", "Mıknatıs > 4.5 K iken rampa, hızlı rampa.", "Sıcaklık oturmasını bekleyin; rampa hızını azaltın."),
                     ("Pozisyoner hareket etmiyor (soğuk)", "Gerilim düşük, kablo kısa devresi, kapasitans değişimi.", "Kapasitansı ölçün (ANC350); gerilimi artırın; frekansı düşürün."),
                     ("Konfokal sinyal zamanla düşüyor", "Termal drift ile odak kayması, buz birikimi (objektif üzerinde).", "Z odak otomatik takip; numune odası vakum/He saflığı."),
                     ("AFM görüntüsünde 1.4 Hz salınım", "Darbe tüpü basınç salınımı kuplajı.", "Takas gazını azaltın; tarama hızını PT frekansıyla senkronize etmeyin; titreşim izolasyonunu kontrol edin."),
                     ("Transport ölçümünde gürültü", "Toprak döngüsü (kompresör/pompa), RF parazit.", "Tek nokta toprak; filtreli breakout box; kompresörü ayrı faza bağlayın.")],
    limits=["Sıcaklık 1.65–300 K (opsiyonel 1.65–375 K ısıtılmış insertler).", "Mıknatıs ±9 T (vektör: 9/1/1 T); rampa ancak T_mıknatıs < 4.5 K.",
            "Numune odası Ø 50 mm; insert başına kablolama sınırlı (24 DC hat tipik).", "Pozisyoner aralığı ~5 mm; tarayıcı 4 K'de ~30×30 µm.",
            "Optik güç: numunede > 1 mW lokal ısınmaya yol açabilir (düşük T'de ısıl iletkenlik düşer)."],
    safety=["9 T mıknatıs saçak alanı: 5 G çizgisini işaretleyin.", "Kompresör yüksek basınçlı He (~20 bar): hatları sistem çalışırken sökmeyin.",
            "Lazer güvenliği (konfokal): fiber bağlantısı açıkken lazeri kapatın."],
    maintenance=["Kompresör adsorber: ~20.000 saat.", "Rotary vana motoru bakımı (PT): üretici takvimi.", "O-ring contaları ve insert konnektörlerini kontrol edin."],
    references=["attocube attoDRY2100 User Manual", "R. Radebaugh, 'Pulse tube cryocoolers', Proc. Inst. Refrig. (2000)",
                "U. Hartmann, 'Magnetic force microscopy', Annu. Rev. Mater. Sci. 29, 53 (1999)"],
    measurements=[atto_cool,
                  _prefix(rt_sweep(Tmin=1.7, Tmax=300.0, Tlo=1.65, Thi=300.0), "Transport çubuğu"),
                  _prefix(rh_sweep(Bmax=9.0, Blimit=9.0, T_default=2.0, Tlo=1.65, Thi=300.0), "Transport çubuğu"),
                  _prefix(angle_sweep(Blimit=9.0), "Transport + atto3DR"),
                  _prefix(iv_sweep(), "Transport çubuğu"),
                  atto_pl, atto_line, atto_moke, atto_mfm, atto_piezo],
))


# =============================================================================
# Dilution refrigerator
# =============================================================================
def _dr_cool(t, p, ctx):
    h_ = t / 3600.0
    tc = p["t_pc"]
    T50 = 45 + 255 * math.exp(-h_ / (tc * 0.25))
    T4 = 3.2 + 297 * math.exp(-h_ / (tc * 0.35))
    pre = 3.5 + 297 * math.exp(-h_ / (tc * 0.38))
    if h_ < tc:
        Tst = Tmx = pre
        P_still = 0.0
    else:
        dt = h_ - tc
        Tst = 0.7 + (pre - 0.7) * math.exp(-dt / 0.5)
        Tmx = p["Tbase"] + (pre - p["Tbase"]) * math.exp(-dt / 0.6)
        P_still = 0.4
    return {"T50K": T50, "T4K": T4, "Tstill": Tst, "Tmxc": Tmx + ph.noise(ctx, 1e-5), "Pstill": P_still}


dr_cool = Measurement(
    "cooldown", "Soğuma (cooldown) izleme",
    "Ön soğutma (PT) → yoğuşma (condensation) → dolaşım; 50K, 4K, still ve mikser plakası sıcaklıkları.",
    [P("duration", "Süre", 36 * 3600.0, "s", group="Tarama"), P("dt", "Kayıt aralığı", 120.0, "s", group="Tarama"),
     P("t_pc", "Ön soğutma süresi", 22.0, "saat", min=5, max=100, group="Model"),
     P("Tbase", "Taban sıcaklık", 0.008, "K", min=0.005, max=0.1, group="Model")],
    Ch("t", "Zaman", "s"), [Ch("T50K", "50K plaka", "K"), Ch("T4K", "4K plaka", "K"), Ch("Tstill", "Still", "K"),
                            Ch("Tmxc", "Mikser (MXC)", "K"), Ch("Pstill", "Still ısıtıcı", "mW")],
    lambda p: np.arange(0, p["duration"], p["dt"]), _dr_cool, None,
    lambda d, p: f"MXC < 20 mK: {d['t'][np.argmax(d['Tmxc'] < 0.02)] / 3600:.1f} saat" if np.any(d["Tmxc"] < 0.02) else "Taban sıcaklığa ulaşılmadı.",
    plot_y=["T4K", "Tstill", "Tmxc"])


def _dr_cp(P_uW, p, ctx):
    n = p["ndot"] * 1e-3  # mol/s
    T = math.sqrt((P_uW * 1e-6 + p["Qpar"] * 1e-9) / (84 * n))  # taban sıcaklık parazit yükten gelir
    return {"Tmxc": T * (1 + ph.noise(ctx, 0.002)), "T2": T**2}


def _dr_cp_an(d, p):
    m, c, r2 = linfit(d["T2"], d["P"] * 1e-6)
    ndot = m / 84
    return (f"P = 84·ṅ·T² fit: ṅ = {ndot * 1e3:.3f} mmol/s (R²={r2:.4f})\n"
            f"Soğutma gücü @100 mK ≈ {84 * ndot * 0.01 * 1e6 - p['Qpar'] / 1e3:.1f} µW,  @20 mK ≈ {84 * ndot * 4e-4 * 1e6 - p['Qpar'] / 1e3:.2f} µW\n"
            f"Sıfır güç ekstrapolasyonu → parazit ısı yükü ≈ {-c * 1e6:.2f} µW → taban T = {np.sqrt(max(-c, 0) / (84 * ndot)) * 1e3:.1f} mK")


dr_cp = Measurement(
    "coolpower", "Soğutma gücü testi (MXC ısıtıcı)",
    "Mikser plakası ısıtıcı gücünü artırıp denge sıcaklığını ölçer; Q̇ = ṅ(95T_mc² − 11T_in²) ≈ 84ṅT².",
    [P("Pmax", "Maks. ısıtıcı gücü", 500.0, "µW", min=1, max=5000, group="Tarama"), p_points(25, 500),
     P("ndot", "He-3 dolaşım hızı ṅ", 0.6, "mmol/s", min=0.01, group="Model"),
     P("Qpar", "Parazit ısı yükü (taban T'yi belirler)", 3000.0, "nW", group="Model",
       tip="T_taban = √(Q_par/84ṅ). 3 µW, ṅ=0.6 mmol/s → ~7.7 mK.")],
    Ch("P", "Isıtıcı gücü", "µW"), [Ch("Tmxc", "MXC sıcaklığı", "K"), Ch("T2", "T²", "K²")],
    lambda p: np.linspace(0, p["Pmax"], int(p["points"])), _dr_cp, None, _dr_cp_an, plot_y=["Tmxc"], point_delay=0.02)


def _cbt(V_uV, p, ctx):
    Te = (p["T"] ** 5 + p["Tsat"] ** 5) ** 0.2
    N = p["N"]
    x = ph.e * V_uV * 1e-6 / (N * ph.kB * Te)
    g = 1.0
    if abs(x) > 1e-6:
        g_ = (x * math.sinh(x) - 4 * math.sinh(x / 2) ** 2) / (8 * math.sinh(x / 2) ** 4)
    else:
        g_ = 1 / 6
    Ec = ph.e**2 / p["C"] * 1e15  # J (C fF)
    dG = (Ec / (ph.kB * Te)) * g_
    G = 1 - dG
    return {"G": G * (1 + ph.noise(ctx, 1e-4)), "Te": Te}


def _cbt_an(d, p):
    V, G = d["V"], d["G"]
    depth = 1 - np.min(G)
    half = 1 - depth / 2
    Vh = np.interp(half, G[V > 0], V[V > 0]) if np.any(V > 0) else float("nan")
    T = ph.e * 2 * Vh * 1e-6 / (5.439 * p["N"] * ph.kB)
    return (f"Dip derinliği ΔG/G_T = {depth:.4f}\n"
            f"Yarı genişlik V½ = {2 * Vh:.2f} µV → birincil termometri: T = eV½/(5.439·N·k_B) = {T * 1e3:.2f} mK\n"
            f"(Model: T_e = (T⁵ + T_sat⁵)^(1/5) = {np.mean(d['Te']) * 1e3:.2f} mK — elektron-fonon ayrışması)")


dr_cbt = Measurement(
    "cbt", "Coulomb blokaj termometrisi (CBT, birincil)",
    "N tünel eklemli dizide iletkenlik düşüşünün yarı genişliği V½ = 5.439 N k_B T/e — kalibrasyonsuz (birincil) termometre.",
    [P("Vmax", "Maks. bias", 400.0, "µV", group="Tarama"), p_points(301), P("T", "Mikser sıcaklığı", 0.02, "K", min=0.005, group="Ortam"),
     P("Tsat", "Elektron sıcaklığı doyumu", 0.012, "K", group="Model",
       tip="Filtreleme ve termalizasyon kötü ise elektronlar fononlardan sıcak kalır."),
     P("N", "Seri eklem sayısı", 33, "", min=2, group="Model"), P("C", "Ada kapasitansı", 500.0, "fF", group="Model")],
    Ch("V", "Bias gerilimi", "µV"), [Ch("G", "G/G_T", ""), Ch("Te", "Elektron sıcaklığı", "K")],
    lambda p: np.linspace(-p["Vmax"], p["Vmax"], int(p["points"])), _cbt, None, _cbt_an, plot_y=["G"])


def _jnt(T, p, ctx):
    Te = (T**5 + p["Tsat"] ** 5) ** 0.2
    S = 4 * ph.kB * Te * p["R"] + p["amp_noise"] ** 2
    nav = p["navg"]
    S_meas = S * (1 + ctx["rng"].normal(0, 1 / math.sqrt(nav)))
    return {"S": S_meas, "Tn": (S_meas - p["amp_noise"] ** 2) / (4 * ph.kB * p["R"])}


dr_jnt = Measurement(
    "jnt", "Johnson gürültü termometrisi",
    "Direncin termal gürültü spektral yoğunluğu S_V = 4k_BTR; SQUID veya kriyojenik yükselteçle okunur — birincil termometre.",
    [P("T0", "Min. sıcaklık", 0.01, "K", min=0.005, group="Tarama"), P("T1", "Maks. sıcaklık", 1.0, "K", group="Tarama"), p_points(40, 500),
     P("R", "Gürültü direnci", 1e-3, "Ω", group="Model"), P("Tsat", "Doyum sıcaklığı", 0.008, "K", group="Model"),
     P("amp_noise", "Yükselteç gürültüsü", 1e-13, "V/√Hz", group="Model"), P("navg", "Ortalama sayısı", 2000, "", min=1, group="Ölçüm")],
    Ch("T", "MXC sıcaklığı (RuOx)", "K"), [Ch("S", "S_V", "V²/Hz"), Ch("Tn", "Gürültü sıcaklığı", "K")],
    lambda p: np.geomspace(p["T0"], p["T1"], int(p["points"])), _jnt, None,
    lambda d, p: (lambda m: f"S_V–T eğimi: {m[0]:.4g} V²/Hz/K (teori 4k_BR = {4 * ph.kB * p['R']:.4g})")(linfit(d["T"][d["T"] > 0.05], d["S"][d["T"] > 0.05])),
    plot_y=["Tn"])


def _cb_dot(Vg, p, ctx):
    Ec = ph.e**2 / (p["Csig"] * 1e-18) / ph.e * 1e3  # meV
    alpha = p["Cg"] / p["Csig"]
    period = ph.e / (p["Cg"] * 1e-18) * 1e3  # mV
    Te = max(p["T"], 0.005)
    G = 0.0
    for n in range(-5, 30):
        Vn = (n + 0.5) * period
        d = alpha * (Vg - Vn) * 1e-3 * ph.e / (2 * ph.kB * Te)
        G += p["Gmax"] / math.cosh(max(min(d, 300), -300)) ** 2
    return {"G": G + ph.noise(ctx, 0.002 * p["Gmax"]), "Ec": Ec}


dr_dot = Measurement(
    "cb_dot", "Kuantum nokta: Coulomb blokaj salınımları",
    "Kapı taraması ile tek elektron tünelleme tepeleri; tepe genişliği 3.5k_BT/(eα) (termal genişleme rejimi).",
    [P("Vmin", "Min. Vg", 0.0, "mV", group="Tarama"), P("Vmax", "Maks. Vg", 200.0, "mV", group="Tarama"), p_points(2001, 50000),
     P("T", "Elektron sıcaklığı", 0.05, "K", min=0.005, group="Ortam"), P("Cg", "Kapı kapasitansı", 4.0, "aF", group="Model"),
     P("Csig", "Toplam kapasitans C_Σ", 40.0, "aF", group="Model"), P("Gmax", "Tepe iletkenliği", 0.1, "e²/h", group="Model")],
    Ch("Vg", "Kapı gerilimi", "mV"), [Ch("G", "İletkenlik", "e²/h"), Ch("Ec", "Şarj enerjisi", "meV")],
    lambda p: np.linspace(p["Vmin"], p["Vmax"], int(p["points"])), _cb_dot, None,
    lambda d, p: (f"Tepe periyodu ΔVg = e/Cg = {ph.e / (p['Cg'] * 1e-18) * 1e3:.2f} mV; E_C = e²/C_Σ = {np.mean(d['Ec']):.3f} meV; "
                  f"kaldıraç kolu α = Cg/C_Σ = {p['Cg'] / p['Csig']:.3f}"), plot_y=["G"])


def _shapiro(I_uA, p, ctx):
    V = ph.shapiro_voltage(I_uA * 1e-6, p["Ic"] * 1e-6, p["Rn"], p["f"], p["a"])
    return {"V": V * 1e6 + ph.noise(ctx, 0.01), "n": V / (p["f"] * 1e9 / ph.KJ)}


dr_shapiro = Measurement(
    "shapiro", "Shapiro basamakları (Josephson gerilim standardı)",
    "Mikrodalga altında Josephson ekleminde nicemlenmiş gerilim basamakları V_n = n·f/K_J, K_J = 2e/h.",
    [P("Imax", "Maks. akım", 60.0, "µA", group="Tarama"), p_points(1201), P("f", "Mikrodalga frekansı", 10.0, "GHz", group="Mikrodalga"),
     P("a", "Normalize RF genliği 2eV_ac/hf", 1.8, "", min=0, max=20, group="Mikrodalga",
       tip="n'inci basamak genişliği ∝ |J_n(a)| — RF gücünü taramak Bessel desenini verir."),
     P("Ic", "Kritik akım", 20.0, "µA", group="Model"), P("Rn", "Normal direnç", 2.0, "Ω", group="Model")],
    Ch("I", "Bias akımı", "µA"), [Ch("V", "Gerilim", "µV"), Ch("n", "Basamak no", "")],
    lambda p: np.linspace(-p["Imax"], p["Imax"], int(p["points"])), _shapiro, None,
    lambda d, p: f"Basamak yüksekliği hf/2e = {p['f'] * 1e9 / ph.KJ * 1e6:.4f} µV  (K_J = 483597.848 GHz/V tam değer)", plot_y=["V"])


# ---- Süperiletken qubit ölçümleri -------------------------------------------
def _qspec(f, p, ctx):
    w = p["linewidth"] / 2 * math.sqrt(1 + p["drive"] ** 2)  # güç genişlemesi
    exc = 0.5 * p["drive"] ** 2 / (1 + p["drive"] ** 2) * ph.lorentz(f, p["f01"], w) * 2
    exc += 0.15 * p["drive"] ** 3 * ph.lorentz(f, p["f01"] - p["anh"] / 2, w / 2)  # iki-foton 02/2 geçişi
    phase = p["chi_disp"] * exc
    return {"phase": phase + ph.noise(ctx, p["noise"]), "Pe": exc}


q_spec = Measurement(
    "qubit_spec", "Qubit iki-ton spektroskopisi",
    "Okuma rezonatörü dispersif durumda izlenirken ikinci ton taranır; f01 ve (yüksek güçte) f02/2 geçişleri.",
    [P("f0", "Başlangıç", 4.8, "GHz", group="Tarama"), P("f1", "Bitiş", 5.2, "GHz", group="Tarama"), p_points(801),
     P("drive", "Sürüş (Rabi frekansı/Γ)", 1.0, "", min=0, group="Sürüş"),
     P("f01", "Qubit frekansı f01", 5.05, "GHz", group="Model"), P("anh", "Anharmoniklik α", 0.22, "GHz", group="Model"),
     P("linewidth", "Doğal çizgi genişliği", 0.002, "GHz", group="Model"), P("chi_disp", "Dispersif faz kayması", 20.0, "°", group="Model"),
     p_noise(0.3)],
    Ch("f", "Sürüş frekansı", "GHz"), [Ch("phase", "Okuma fazı", "°"), Ch("Pe", "Uyarılma olasılığı", "")],
    lambda p: np.linspace(p["f0"], p["f1"], int(p["points"])), _qspec, None,
    lambda d, p: (lambda r: f"f01 = {r[0]:.5f} GHz, HWHM = {r[1] * 1e3:.3f} MHz")(fit_lorentz(d["f"], d["phase"])), plot_y=["phase"])


def _rabi(t, p, ctx):
    Om = 2 * math.pi * p["fR"] * 1e-3  # rad/ns
    D = 2 * math.pi * p["detune"] * 1e-3
    W = math.sqrt(Om**2 + D**2)
    Pe = (Om**2 / W**2) * math.sin(W * t / 2) ** 2 * math.exp(-t / p["T2"]) + 0.5 * (Om**2 / W**2) * (1 - math.exp(-t / p["T2"]))
    shots = int(p["shots"])
    meas = ctx["rng"].binomial(shots, min(max(Pe, 0), 1)) / shots
    return {"Pe": meas, "Pe_th": Pe}


def _rabi_an(d, p):
    t, y = d["t"], d["Pe"]
    fun = lambda x, A, f, tau, c: A * np.cos(2 * np.pi * f * x * 1e-3) * np.exp(-x / tau) + c
    try:
        popt, _ = optimize.curve_fit(fun, t, y, p0=[-0.5, p["fR"], p["T2"], 0.5], maxfev=20000)
        tpi = 1 / (2 * abs(popt[1])) * 1e3
        return f"Rabi frekansı = {abs(popt[1]):.3f} MHz → π-darbesi süresi t_π = {tpi:.1f} ns, π/2: {tpi / 2:.1f} ns; sönüm τ = {abs(popt[2]):.0f} ns"
    except Exception as ex:
        return f"Fit başarısız: {ex}"


q_rabi = Measurement(
    "rabi", "Rabi salınımı (zaman)",
    "Rezonant mikrodalga darbesinin süresi taranır; uyarılma olasılığı P_e(t) = (Ω²/W²)sin²(Wt/2).",
    [P("tmax", "Maks. darbe süresi", 500.0, "ns", group="Tarama"), p_points(201),
     P("fR", "Rabi frekansı", 10.0, "MHz", group="Sürüş"), P("detune", "Ayar kayması Δ", 0.0, "MHz", group="Sürüş"),
     P("T2", "Sönüm (T2_Rabi)", 2000.0, "ns", group="Model"), P("shots", "Atış sayısı", 1000, "", min=1, group="Ölçüm")],
    Ch("t", "Darbe süresi", "ns"), [Ch("Pe", "P(|1⟩) ölçülen", ""), Ch("Pe_th", "P(|1⟩) teori", "")],
    lambda p: np.linspace(0, p["tmax"], int(p["points"])), _rabi, None, _rabi_an, plot_y=["Pe"])


def _t1(t, p, ctx):
    Pe = p["F"] * math.exp(-t / p["T1"]) + p["Pth"]
    shots = int(p["shots"])
    return {"Pe": ctx["rng"].binomial(shots, min(max(Pe, 0), 1)) / shots}


q_t1 = Measurement(
    "t1", "T1 enerji relaksasyonu",
    "π darbesi → bekleme τ → okuma. P_e(τ) = exp(−τ/T1).",
    [P("tmax", "Maks. bekleme", 200.0, "µs", group="Tarama"), p_points(101), P("T1", "T1", 45.0, "µs", group="Model"),
     P("F", "Okuma kontrastı", 0.9, "", group="Model"), P("Pth", "Termal uyarılma", 0.02, "", group="Model"),
     P("shots", "Atış sayısı", 2000, "", group="Ölçüm")],
    Ch("t", "Bekleme süresi", "µs"), [Ch("Pe", "P(|1⟩)", "")],
    lambda p: np.linspace(0, p["tmax"], int(p["points"])), _t1, None,
    lambda d, p: (lambda popt: f"T1 = {popt[1]:.2f} µs  → Q = 2π f01 T1 ≈ {2 * math.pi * 5e9 * popt[1] * 1e-6:.3g} (5 GHz için)")(
        optimize.curve_fit(lambda x, a, T, c: a * np.exp(-x / T) + c, d["t"], d["Pe"], p0=[0.9, p["T1"], 0.02])[0]),
    plot_y=["Pe"])


def _ramsey(t, p, ctx):
    Pe = 0.5 + 0.5 * p["F"] * math.exp(-(t / p["T2s"]) ** p["beta"]) * math.cos(2 * math.pi * p["detune"] * t)
    shots = int(p["shots"])
    return {"Pe": ctx["rng"].binomial(shots, min(max(Pe, 0), 1)) / shots}


def _ramsey_an(d, p):
    fun = lambda x, A, T, f, c: A * np.exp(-x / T) * np.cos(2 * np.pi * f * x) + c
    popt, _ = optimize.curve_fit(fun, d["t"], d["Pe"], p0=[0.45, p["T2s"], p["detune"], 0.5], maxfev=20000)
    return (f"Ramsey saçak frekansı = {abs(popt[2]):.4f} MHz (qubit–sürüş ayar kayması) → f01 düzeltmesi bu kadar\n"
            f"T2* = {abs(popt[1]):.2f} µs (üstel fit). 1/T2* = 1/(2T1) + 1/T_φ → saf faz bozunumu hesaplanabilir.\n"
            f"Spin-eko (Hahn) ile düşük frekanslı gürültü filtrelenir → T2E > T2*.")


q_ramsey = Measurement(
    "ramsey", "Ramsey (T2*) saçakları",
    "π/2 – serbest evrim τ – π/2. Ayar kaymalı sürüşte saçaklar; zarf T2*'yi verir.",
    [P("tmax", "Maks. bekleme", 20.0, "µs", group="Tarama"), p_points(201), P("detune", "Bilinçli ayar kayması", 1.0, "MHz", group="Sürüş"),
     P("T2s", "T2*", 8.0, "µs", group="Model"), P("beta", "Zarf üssü (1: Markov, 2: 1/f)", 1.0, "", min=1, max=2, group="Model"),
     P("F", "Kontrast", 0.9, "", group="Model"), P("shots", "Atış sayısı", 1000, "", group="Ölçüm")],
    Ch("t", "Serbest evrim", "µs"), [Ch("Pe", "P(|1⟩)", "")],
    lambda p: np.linspace(0, p["tmax"], int(p["points"])), _ramsey, None, _ramsey_an, plot_y=["Pe"])

mk_rt = rt_sweep(key="rt_mk", name="R(T) — mK süperiletken geçiş", Tmin=0.01, Tmax=4.0, Tlo=0.007, Thi=10.0)
mk_rt.params = [P(x.key, x.label, x.default, x.unit, x.choices, x.min, x.max, x.tip, x.group) for x in mk_rt.params]
for prm in mk_rt.params:
    if prm.key == "material":
        prm.default = "Süperiletken film"
    if prm.key == "Tc":
        prm.default = 1.2
    if prm.key == "I":
        prm.default = 10e-9
    if prm.key == "rate":
        prm.default = 0.05
    if prm.key == "T_start":
        prm.default = 2.0
    if prm.key == "T_end":
        prm.default = 0.02

register(Instrument(
    key="dilution", name="Dilution Refrigerator (He-3/He-4 seyreltmeli soğutucu)", icon="🥶",
    categories=["kriyo", "olcum"],
    models="Bluefors LD/XLD/KIDE, Oxford Instruments Triton/ProteoxMX, Leiden Cryogenics CF-CS",
    summary=("He-3/He-4 karışımının faz ayrışmasını kullanarak sürekli ~5–10 mK sağlayan kuru seyreltmeli soğutucu. "
             "Kuantum metroloji (kuantum Hall direnç standardı, Josephson gerilim standardı, birincil termometri), "
             "süperiletken qubitler, kuantum noktalar ve mK transport ölçümleri."),
    physics=r"""
# Dilution Refrigerator — Fizik (her detayıyla)

## 1. He-3/He-4 karışımlarının termodinamiği
- He-4 bir **bozondur**: 2.17 K'de süperakışkan (λ geçişi). He-3 bir **fermiyon**dur: 1 mK altına kadar normal Fermi sıvısı.
- Karışım 0.87 K altında (**trikritik nokta**) iki faza ayrılır:
  - **Konsantre faz** (üstte, hafif): ~%100 He-3
  - **Seyreltik faz** (altta): He-4 süperakışkanı içinde He-3; **T → 0'da bile %6.6 He-3 çözünürlüğü** kalır.
- Bu sonlu çözünürlük her şeyin anahtarıdır: He-3 atomları konsantre fazdan seyreltik faza geçerken, seyreltik fazdaki He-3 Fermi gazının
  entalpisi daha yüksektir → geçiş **ısı soğurur** (buharlaşmaya benzer, ama "buhar" süperakışkan He-4'ün içindeki He-3 gazıdır).
  He-4 süperakışkanı bu süreçte inert bir "boşluk/vakum" gibi davranır.

## 2. Soğutma gücü
Fermi sıvılarının entalpisi H ∝ T². Mikser odasında dengede:
```
   Q̇_mc = ṅ₃ [ 95 T_mc² − 11 T_ex² ]   (W, ṅ: mol/s, T: K)
```
T_ex: son ısı değiştiriciden gelen He-3 sıcaklığı. İdeal değiştiricide T_ex ≈ T_mc → **Q̇ ≈ 84 ṅ T²**.
Örnek: ṅ = 0.5 mmol/s, T = 100 mK → Q̇ ≈ 420 µW;  20 mK → 17 µW. Taban sıcaklık (ısı yükü sıfırda):
T_min ≈ √(Q̇_parazit / 84ṅ) ve ısı değiştirici verimi ile sınırlıdır.

## 3. Dolaşım döngüsü
1. **Still (damıtıcı, ~0.7–0.8 K)**: Seyreltik faz still'e bağlıdır. 0.7 K'de He-3'ün buhar basıncı He-4'ünkünden ~1000 kat büyüktür →
   pompalanan gaz **%90+ He-3**. Still ısıtıcısı ile buharlaşma (ve dolayısıyla ṅ) ayarlanır. Still'de **süperakışkan film** sürünmesi (Rollin filmi) He-4 kaybına neden olur — film kırıcı (orifis) kullanılır.
2. **Gaz kontrol sistemi (GHS)**: Turbo pompa + scroll/kompresör, He-3'ü oda sıcaklığına çıkarıp **soğuk tuzaklardan** (LN2 veya dahili 4 K tuzağı) geçirir: hava, su, hidrojen safsızlıkları donarak tutulur.
3. **Yoğuşma hattı**: PT 1. ve 2. kademesinde ön soğutma (~3 K), sonra **akış empedansı (JT)** ile basınç düşürülerek yoğuşma. Still'de ısı alışverişi.
4. **Isı değiştiriciler**: sürekli (koaksiyel) ve basamaklı (sinterlenmiş gümüş, m² mertebesinde yüzey alanı). Düşük T'de **Kapitza sınır direnci**
   R_K ∝ T⁻³ (fonon akustik uyumsuzluğu) baskındır → büyük yüzey alanı zorunlu.
5. **Mikser odası (MXC, ~5–10 mK)**: faz sınırı burada; soğutma burada üretilir. Numuneler MXC plakasına (OFHC bakır, altın kaplı) bağlanır.

## 4. Kuru sistem yapısı (Bluefors tipi)
Plakalar: **50 K** (PT 1. kademe) → **4 K** (PT 2. kademe) → **Still (~800 mK)** → **Soğuk plaka (~100 mK)** → **MXC (~10 mK)**.
Her plakanın radyasyon kalkanı vardır. Soğuma: ~20–30 saat ön soğutma, sonra karışım yoğuşturma, ~1–2 saatte taban sıcaklık.

## 5. Kablolama ve filtreleme (mK elektron sıcaklığı için kritik)
- **DC hatları**: Termal olarak her plakada sabitlenir (bobbin/termalizasyon); **RC + bakır tozu/Eccosorb** filtreler RF'i keser.
  Elektronlar fononlardan ayrışabilir: T_e⁵ − T_ph⁵ = P/(ΣV) (elektron–fonon bağlaşması) → kötü filtrelemede T_e ≈ 50–100 mK kalır!
- **RF/mikrodalga hatları**: girişte **zayıflatıcılar** (−20 dB @4K, −10 dB @still, −20 dB @MXC) oda sıcaklığı termal fotonlarını bastırır;
  çıkışta **sirkülatör/izolatör**, **TWPA/JPA** (kuantum sınırlı yükselteç, MXC) ve **HEMT** (4 K, T_n ≈ 2–4 K).
- Isı yükü bütçesi: MXC'de toplam birkaç µW; her koaks hattı nW'ler ekler. Süperiletken (NbTi) koakslar 4K altında termal yalıtım sağlar.

## 6. Termometri
- **RuOx** (rutenyum oksit) direnç termometreleri: R(T) ~ exp[(T0/T)^½]; **öz-ısınma** kaçınılmaz → düşük uyarma (≤ 10 pW) ve AC direnç köprüsü.
- **Birincil termometreler** (kalibrasyonsuz, fizik sabitlerine dayalı — metrolojinin özü):
  - **Coulomb blokaj termometresi (CBT)**: N eklemli dizide iletkenlik düşüşü yarı genişliği **V½ = 5.439 N k_B T/e**.
  - **Johnson gürültüsü**: S_V = 4k_BTR (SQUID ile okunur), **MFFT** (manyetik alan dalgalanma termometresi).
  - **Nükleer oryantasyon**, **He-3 erime eğrisi (PLTS-2000)**: 0.9 mK–1 K uluslararası ölçek.

## 7. Kuantum metroloji uygulamaları (SI 2019)
- **Kuantum Hall direnci**: R_K = h/e² = 25812.807 45... Ω (tam değer); GaAs veya **grafen** QHR standartları ν=2 platosu.
- **Josephson gerilim standardı**: V = n f/K_J, K_J = 2e/h = 483597.848... GHz/V (tam değer); programlanabilir JJ dizileri (PJVS).
- **Tek elektron pompası (SEP)**: I = e·f — kuantum akım standardı; **kuantum metroloji üçgeni** V = R·I kapanışı.
- **Süperiletken qubitler**: transmon f01 ≈ √(8E_J E_C) − E_C, anharmoniklik ≈ −E_C. Dispersif okuma: χ = g²/Δ · α/(Δ + α).
  Koherans: T1 (enerji kaybı: TLS, kuasiparçacık, Purcell), T2* (Ramsey; akı/şarj gürültüsü), T2E (Hahn eko).
""",
    components=[
        ("Darbe tüpü kriyo-soğutucu (PT415/PT420) + kompresör", "50 K ve 4 K plakalarını soğutur; ön soğutma ve yoğuşma hattının ilk soğutması."),
        ("Gaz kontrol sistemi (GHS)", "Vana manifoldu, turbo pompa, scroll pompa, kompresör, basınç sensörleri (P1–P7), karışım tankı."),
        ("Soğuk tuzak (LN2 veya dahili)", "Karışımdaki N2/O2/H2O/H2 safsızlıklarını dondurur; doyduğunda rejenerasyon gerekir."),
        ("Yoğuşma hattı + akış empedansı (JT)", "Gelen He-3'ü yoğuşturur; tıkanma (buz) en sık arıza nedenidir."),
        ("Still + still ısıtıcısı", "He-3'ü seçici buharlaştırır; ısıtıcı ṅ'yi belirler (tipik 0.5–3 mW)."),
        ("Isı değiştiriciler (sürekli + sinterlenmiş Ag basamaklı)", "Gelen He-3'ü giden seyreltik akışla soğutur; Kapitza direncini yenmek için geniş yüzey."),
        ("Mikser odası (MXC) ve plakası", "Faz ayrışma sınırı; numune montaj noktası (altın kaplı OFHC Cu)."),
        ("Radyasyon kalkanları ve vakum kabı (OVC)", "Termal radyasyonu azaltır; OVC yüksek vakum (< 10⁻⁶ mbar)."),
        ("RuOx/Cernox termometreler + AC direnç köprüsü", "Her plakanın sıcaklığı; Lake Shore 372 / Bluefors termometri."),
        ("Isıtıcılar (still, MXC, numune)", "Sıcaklık kontrolü (PID) ve soğutma gücü testi."),
        ("DC kablolar (manganin/fosfor bronz/NbTi), filtreler", "Düşük ısıl iletkenlik; RC ve Eccosorb/bakır tozu filtreleri; termalizasyon bobinleri."),
        ("RF koaksiyel hatlar, zayıflatıcılar, sirkülatörler, HEMT/TWPA", "Qubit/rezonatör sürüş ve okuma zinciri."),
        ("Süperiletken mıknatıs (opsiyonel, 4K plakada)", "Kuantum Hall ve transport için; MXC'ye ısıl yük ve girdap akımı ısınması yapar."),
        ("Manyetik kalkan (µ-metal + süperiletken)", "Qubitler için düşük alan ortamı; akı tuzaklanmasını önler."),
    ],
    manual=r"""
# Dilution Refrigerator — Adım Adım (Bluefors LD tipi)

## A. Soğuma öncesi
1. Numuneyi MXC plakasına veya numune tutucuya monte edin; **termal ankraj** (Cu örgü, GE varnish, Ag epoksi) ve hatların doğru termalizasyonu.
2. Tüm kabloların süreklilik ve kısa devre testi (oda T'de) — soğukta tekrar açmak 2–3 gün kaybı demektir!
3. Radyasyon kalkanlarını ve OVC'yi kapatın, **sızıntı testi** (He leak detector, < 10⁻⁹ mbar·l/s).
4. OVC'yi pompalayın (< 10⁻⁴ mbar soğumaya başlamadan önce).
5. Soğuk tuzağı hazırlayın (LN2 tuzakta: doldurun; dahili tuzakta: rejenerasyon tamam mı?).

## B. Soğutma
6. PT kompresörünü başlatın (soğutma suyu sıcaklığı ve akışı!). Arayüzde **Soğuma izleme** ölçümünü başlatın.
7. ~20–30 saatte 4K plaka ~3.5 K. Bu sırada karışım devresi kapalı veya ön-soğutma için devrede (sistem tipine göre).
8. **Yoğuşma**: karışımı tanktan yoğuşma hattına gönderin; P (yoğuşma basıncı) < 1 bar'ı aşmamalı (kompresör yardımıyla).
9. Turbo pompayı açın, still ısıtıcısını ayarlayın; MXC 1–2 saatte < 20 mK olur.

## C. Ölçüm
10. Sıcaklık kontrolü: MXC ısıtıcı PID; 10 mK–1 K arası. Termometre öz-ısınmasını önlemek için düşük uyarma.
11. Birincil termometri ile (CBT/gürültü) elektron sıcaklığını doğrulayın.
12. Dizi: *Ortam ayarla (T)* → *Bekle (≥ 15 dk, termal denge)* → ölçüm. mK'de termal oturma süreleri uzundur!

## D. Isıtma
13. Still ısıtıcısını kapatın, karışımı tanka geri toplayın (**tümünü!** — He-3 çok pahalı, ~kg başına milyonlarca $).
14. PT'yi durdurun, ısıtıcılarla ısıtın (veya doğal ısınma ~2–3 gün). OVC'yi kuru N2 ile havalandırın (sadece 300 K'de).
""",
    troubleshooting=[
        ("MXC sıcaklığı taban değere inmiyor (>30 mK)", "Isı yükü (RF hatları, mıknatıs, ışık sızıntısı), düşük ṅ, ısı değiştirici kontaminasyonu, karışım oranı yanlış.",
         "Still gücünü ayarlayın; ısı yükü bütçesini gözden geçirin; RF kaynaklarını kapatarak test edin; karışım miktarını kontrol edin."),
        ("Yoğuşma basıncı yüksek / akış düşük", "Empedans tıkanıklığı (N2/H2O buzu), soğuk tuzak doymuş.", "Tuzağı rejenere edin; empedansı ısıtma prosedürü; temiz karışım."),
        ("Still sıcaklığı çok yüksek (> 1 K)", "Still ısıtıcısı yüksek, karışım az, film akışı.", "Isıtıcıyı azaltın; karışım ekleyin; film kırıcıyı kontrol edin."),
        ("OVC basıncı soğukta yükseliyor", "Soğuk sızıntı (superleak) — sadece düşük T'de açılan mikro çatlak.", "Soğuk sızıntı testi; contaları (indium) kontrol edin; üreticiyle iletişime geçin."),
        ("PT kompresörü alarm verdi", "Soğutma suyu sıcak/akış düşük, He basıncı düşük.", "Su devresini kontrol edin; kompresör statik basıncını (~16.5 bar) kontrol edin."),
        ("Elektron sıcaklığı > 50 mK (CBT ile)", "Yetersiz RF filtreleme, toprak döngüsü, kötü termalizasyon.", "Ek RC/Eccosorb filtre, tek nokta toprak, hatları her plakada termalize edin."),
        ("Qubit T1 düşük", "Kuasiparçacıklar (IR ışık sızıntısı), TLS, Purcell kaybı, manyetik akı tuzağı.", "Işık sızdırmaz kutu (Eccosorb kaplama), filtre, Purcell filtresi, manyetik kalkan."),
        ("Mıknatıs rampasında MXC ısınıyor", "Girdap akımı ısınması (∝ (dB/dt)²).", "Rampa hızını azaltın; numune tutucuda yarıklı bakır tasarım."),
        ("RuOx okuması gürültülü/kaymış", "Öz-ısınma, RF ısınması, kalibrasyon kayması.", "Uyarma gerilimini azaltın; birincil termometre ile yeniden kalibre edin."),
    ],
    limits=["Taban sıcaklık ~5–10 mK (MXC); elektron sıcaklığı filtrelemeye bağlı ~10–30 mK.",
            "Soğutma gücü: ~400–1000 µW @100 mK, ~10–20 µW @20 mK (sisteme bağlı).",
            "MXC'de toplam ısı yükü birkaç µW'ı geçmemeli; her RF hattı ~nW ekler.",
            "Soğuma süresi ~1–2 gün; ısınma ~1–3 gün: soğukken donanım değişikliği yapılamaz.",
            "Karışım He-3 kaybı kabul edilemez — tüm vanaların prosedüre uygun açılması şart."],
    safety=["Karışım devresi basınç altındadır; aşırı basınç güvenlik vanaları ve patlama diskleri asla engellenmemeli.",
            "Isınma sırasında karışım tanka toplanmazsa basınç yükselir — prosedürü atlamayın.",
            "Mıknatıslı sistemlerde quench: He gazı tahliyesi ve yüksek alan riskleri.",
            "LN2 soğuk tuzak: oksijen eksikliği sensörü, kriyo eldiveni."],
    maintenance=["Soğuk tuzak rejenerasyonu her soğumada/belirli saatte.", "PT rotary vana: ~20.000 saat; kompresör adsorber: ~30.000 saat.",
                 "Turbo pompa yatak bakımı, scroll pompa conta değişimi.", "Termometre kalibrasyon karşılaştırması (birincil termometre ile)."],
    references=["F. Pobell, 'Matter and Methods at Low Temperatures', 3. baskı (Springer, 2007)",
                "O. V. Lounasmaa, 'Experimental Principles and Methods Below 1 K' (1974)",
                "J. P. Pekola et al., PRL 73, 2903 (1994) — Coulomb blokaj termometresi",
                "P. Krantz et al., Appl. Phys. Rev. 6, 021318 (2019) — süperiletken qubit mühendisliği rehberi",
                "BIPM SI Brochure, 9. baskı (2019) — kuantum elektriksel standartlar"],
    measurements=[dr_cool, dr_cp, dr_cbt, dr_jnt, mk_rt,
                  rh_sweep(key="qhe", name="Kuantum Hall (QHR) R(B)", Bmax=12.0, Blimit=14.0, T_default=0.02, Tlo=0.007, Thi=4.0,
                           model_default="2DEG (kuantum Hall)"),
                  dr_dot, dr_shapiro, q_spec, q_rabi, q_t1, q_ramsey],
))
