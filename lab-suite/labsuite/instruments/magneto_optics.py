"""MOKE magnetometresi ve Kerr mikroskobu."""
import math

import numpy as np
from scipy import optimize

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import mh_loop, p_noise, p_points, loop_analysis, linfit

GEOM_SCALE = {"Polar (M ⟂ yüzey)": 1.0, "Boylamsal / longitudinal (M ∥ yüzey, ∥ geliş düzlemi)": 0.15,
              "Enine / transverse (M ∥ yüzey, ⟂ geliş düzlemi)": 0.05}


def _geom_scale(H, p, ctx):
    return GEOM_SCALE[p["geom"]] * (1 if p["quantity"].startswith("Kerr dönmesi") else 0.6)


moke_loop = mh_loop(
    key="loop", name="MOKE histerezis döngüsü", Hmax=500.0, Hlimit=15000.0, unit="Oe",
    ych=Ch("kerr", "Kerr sinyali", "mrad"), amp=0.5, Hc=30.0,
    description="Elektromıknatısla alanı tarar, lock-in ile Kerr dönmesini/eliptikliğini ölçer.",
    extra_params=[
        P("geom", "MOKE geometrisi", list(GEOM_SCALE)[0], choices=list(GEOM_SCALE), group="Optik"),
        P("quantity", "Ölçülen büyüklük", "Kerr dönmesi θK (2f)",
          choices=["Kerr dönmesi θK (2f)", "Kerr eliptikliği εK (1f)"], group="Optik",
          tip="PEM ile modülasyonda 1f harmoniği eliptikliği, 2f harmoniği dönmeyi verir."),
        P("wl", "Lazer dalga boyu", 633.0, "nm", choices=None, min=200.0, max=2000.0, group="Optik"),
        P("power", "Lazer gücü (numunede)", 1.0, "mW", min=0.0, max=50.0, group="Optik",
          tip="Yüksek güç yerel ısınma → Hc düşer. 1–3 mW tipik."),
        P("tc", "Lock-in zaman sabiti", 30.0, "ms", min=0.01, max=3e4, group="Lock-in"),
        P("avg", "Döngü ortalaması", 1, "", min=1, max=1000, group="Lock-in",
          tip="N ortalama → gürültü 1/√N azalır."),
    ],
    extra_model=_geom_scale,
    notes="Hmax'ı doyum alanının en az 1.5 katı seçin. Faraday etkisi (objektif/pencere) doğrusal arka plan verir.")

# Ortalama ile gürültü azalması
_orig_model = moke_loop.model


def _moke_model(H, p, ctx):
    q = dict(p)
    q["noise"] = p["noise"] / math.sqrt(max(p["avg"], 1)) * math.sqrt(30.0 / max(p["tc"], 0.01)) ** 0.5
    return _orig_model(H, q, ctx)


moke_loop.model = _moke_model


# ---- Stoner–Wohlfarth açısal döngü ------------------------------------------
def _sw_sweep(p):
    return ph.sweep_loop(p["Hmax"], max(int(p["points"]) // 2, 2))


def _sw_setup(p, ctx):
    ctx["state"]["sw"] = ph.StonerWohlfarth(p["HK"], p["easy"], p["phi"])


def _sw_model(H, p, ctx):
    th = ctx["state"]["sw"].theta(H, p["phi"])
    m_par = math.cos(th - math.radians(p["phi"]))  # alan yönündeki bileşen (boylamsal MOKE)
    m_perp = math.sin(th - math.radians(p["phi"]))
    return {"kerr": p["amp"] * m_par + ph.noise(ctx, p["noise"] * p["amp"]),
            "kerr_t": p["amp"] * m_perp + ph.noise(ctx, p["noise"] * p["amp"]),
            "thetaM": math.degrees(th)}


moke_sw = Measurement(
    "sw_angle", "Açıya bağlı döngü (anizotropi haritası, SW)",
    "Düzlem içi alan yönü φ'de döngü; Stoner–Wohlfarth tek domen modeli. Kolay/zor eksen, H_K tayini.",
    [P("Hmax", "Maksimum alan", 300.0, "Oe", min=0, max=15000, group="Tarama"), p_points(401),
     P("phi", "Alan yönü φ (kolay eksene göre)", 0.0, "°", group="Tarama",
       tip="Dizi menüsünden 'Parametre döngüsü' ile φ = 0,15,…,180 tarayıp polar Hc(φ) haritası çıkarın."),
     P("HK", "Anizotropi alanı H_K = 2K/Ms", 50.0, "Oe", min=0.01, group="Numune modeli"),
     P("easy", "Kolay eksen yönü", 0.0, "°", group="Numune modeli"),
     P("amp", "Kerr genliği", 0.1, "mrad", group="Numune modeli"), p_noise(0.01)],
    Ch("H", "Manyetik alan", "Oe"),
    [Ch("kerr", "Boylamsal Kerr (m∥)", "mrad"), Ch("kerr_t", "Enine bileşen (m⟂)", "mrad"),
     Ch("thetaM", "M açısı", "°")],
    _sw_sweep, _sw_model, _sw_setup,
    lambda d, p: loop_analysis(d["H"], d["kerr"], "Oe", "θK") +
    f"\nSW teorisi: kolay eksende Hc = H_K = {p['HK']} Oe; zor eksende Hc = 0 ve doyum H_K'da. "
    f"Astroid eğrisi: h_x^(2/3) + h_y^(2/3) = 1.",
    plot_y=["kerr"])


# ---- TR-MOKE (pump–probe) -----------------------------------------------------
def _tr_model(t, p, ctx):
    A = p["demag"]
    if t < 0:
        sig = 0.0
    else:
        demag = -A * (1 - math.exp(-t / p["tau_m"])) * (p["recov"] + (1 - p["recov"]) * math.exp(-t / p["tau_e"]))
        f = ph.kittel_ip(p["H"], p["Meff"], p["g"])
        tau_a = 1 / (math.pi * p["alpha"] * ph.GAMMA_GHZ_PER_KOE * p["g"] / 2 / 1000 * (2 * p["H"] + p["Meff"])) * 1e3  # ps
        prec = p["prec"] * math.exp(-t / tau_a) * math.sin(2 * math.pi * f * t * 1e-3 + p["phase"])
        sig = demag + prec
    # gauss çapraz korelasyon (darbe süresi) ile yumuşatma yaklaşık
    sig *= 0.5 * (1 + math.erf(t / max(p["pulse"], 1e-3)))
    return {"dkerr": sig + ph.noise(ctx, p["noise"] * max(A, p["prec"])), "refl": 1e-4 * math.exp(-max(t, 0) / 2000)}


def _tr_sweep(p):
    a = np.linspace(p["t0"], 10.0, int(p["points"] * 0.3))
    b = np.linspace(10.0, p["t1"], int(p["points"] * 0.7))[1:]
    return np.concatenate([a, b])


def _tr_analyze(d, p):
    t, y = d["t"], d["dkerr"]
    m = t > max(5 * p["tau_e"], 20)
    if m.sum() < 20:
        return "Presesyon analizi için gecikme aralığı kısa."
    tt, yy = t[m], y[m]
    yy = yy - np.polyval(np.polyfit(tt, yy, 2), tt)
    f0 = ph.kittel_ip(p["H"], p["Meff"], p["g"])
    fun = lambda x, a, tau, f, phs: a * np.exp(-x / tau) * np.sin(2 * np.pi * f * x * 1e-3 + phs)
    try:
        popt, _ = optimize.curve_fit(fun, tt, yy, p0=[p["prec"], 500, f0 * 1.05 + 0.1, 0], maxfev=20000)
        a, tau, f, _ = popt
        gp = ph.GAMMA_GHZ_PER_KOE * p["g"] / 2 / 1000
        alpha = 1 / (math.pi * f * 1.0) / abs(tau) * 1e3 * f / (gp * (2 * p["H"] + p["Meff"]))
        return (f"Presesyon frekansı f = {abs(f):.3f} GHz (Kittel beklenen {f0:.3f} GHz)\n"
                f"Sönüm süresi τ = {abs(tau):.1f} ps  →  efektif Gilbert sönümü α_eff ≈ {abs(alpha):.4f}\n"
                f"Not: α_eff inhomojen genişlemeyi de içerir; farklı alanlarda ölçüp α(H)'nin yüksek alan limitini alın.")
    except Exception as ex:
        return f"Presesyon fiti yakınsamadı: {ex}"


moke_tr = Measurement(
    "trmoke", "Zaman çözümlü MOKE (pump–probe)",
    "Femtosaniye pompa darbesi ile ultrahızlı demanyetizasyon ve manyetizasyon presesyonu.",
    [P("t0", "Başlangıç gecikmesi", -5.0, "ps", group="Tarama"),
     P("t1", "Bitiş gecikmesi", 1000.0, "ps", min=1, max=4000, group="Tarama",
       tip="Gecikme hattı uzunluğu: 1 ns ≈ 15 cm çift geçiş."),
     p_points(800),
     P("fluence", "Pompa akısı", 5.0, "mJ/cm²", min=0, max=50, group="Lazer"),
     P("pulse", "Darbe süresi (çapraz korelasyon)", 0.15, "ps", min=0.01, group="Lazer"),
     P("H", "Uygulanan alan (eğik)", 2000.0, "Oe", min=0, group="Ortam"),
     P("demag", "Demanyetizasyon genliği", 0.2, "mrad", group="Numune modeli"),
     P("tau_m", "Demanyetizasyon süresi τ_M", 0.2, "ps", min=0.01, group="Numune modeli"),
     P("tau_e", "Elektron-fonon geri kazanım τ_E", 1.5, "ps", min=0.05, group="Numune modeli"),
     P("recov", "Kalan (ısı) oranı", 0.3, "", min=0, max=1, group="Numune modeli"),
     P("prec", "Presesyon genliği", 0.05, "mrad", group="Numune modeli"),
     P("Meff", "4πM_eff", 10000.0, "Oe", group="Numune modeli"),
     P("alpha", "Gilbert sönümü α", 0.01, "", min=1e-5, max=1, group="Numune modeli"),
     P("g", "g faktörü", 2.1, "", min=1, max=3, group="Numune modeli"),
     P("phase", "Presesyon fazı", 0.0, "rad", group="Numune modeli"), p_noise(0.01)],
    Ch("t", "Gecikme", "ps"), [Ch("dkerr", "ΔθK", "mrad"), Ch("refl", "ΔR/R", "")],
    _tr_sweep, _tr_model, None, _tr_analyze, plot_y=["dkerr"])


# ---- Akımla anahtarlama (SOT) ---------------------------------------------
def _sot_setup(p, ctx):
    pr = ph.Preisach(p["Jc"], 0.08, 0.02 * p["Jc"], 1500, ctx["rng"], 1.0)
    pr.saturate(1)
    ctx["state"]["pr"] = pr


def _sot_model(J, p, ctx):
    sign = 1 if p["Hx"] >= 0 else -1  # SOT anahtarlama yönü düzlem-içi alanın işaretine bağlı
    if abs(p["Hx"]) < 1e-9:
        sign = 0
    jeff = sign * J * min(abs(p["Hx"]) / 200.0, 1.0)
    mz = ctx["state"]["pr"](jeff)
    return {"kerr": p["amp"] * mz + ph.noise(ctx, p["noise"] * p["amp"]),
            "Rxy": p["Rahe"] * mz + ph.noise(ctx, p["noise"] * p["Rahe"])}


moke_sot = Measurement(
    "sot", "Akım darbesiyle anahtarlama (SOT)",
    "Ağır metal/PMA ferromanyet yapılarda darbe akımı taraması; her darbeden sonra polar Kerr / AHE okunur.",
    [P("Jmax", "Maks. akım yoğunluğu", 3e11, "A/m²", min=0, max=5e12, group="Tarama"), p_points(201),
     P("pulse", "Darbe genişliği", 1e-3, "s", min=1e-9, max=1, group="Darbe"),
     P("Hx", "Düzlem içi yardımcı alan Hx", 100.0, "Oe", group="Ortam",
       tip="Simetri kırmak için gerekli; Hx işaretini değiştirince anahtarlama yönü tersine döner."),
     P("Jc", "Kritik akım yoğunluğu", 1.2e11, "A/m²", min=1, group="Numune modeli"),
     P("amp", "Kerr genliği", 1.0, "mrad", group="Numune modeli"),
     P("Rahe", "AHE genliği", 0.8, "Ω", group="Numune modeli"), p_noise(0.02)],
    Ch("J", "Akım yoğunluğu", "A/m²"), [Ch("kerr", "Polar Kerr", "mrad"), Ch("Rxy", "R_AHE", "Ω")],
    lambda p: ph.sweep_loop(p["Jmax"], max(int(p["points"]) // 2, 2)), _sot_model, _sot_setup,
    lambda d, p: loop_analysis(d["J"], d["kerr"], "A/m²", "θK").replace("Koersivite Hc", "Kritik akım Jc"),
    plot_y=["kerr"])


register(Instrument(
    key="moke", name="MOKE Magnetometresi", icon="🧲",
    categories=["olcum", "optik"],
    models="Durham Magneto Optics NanoMOKE3, ev yapımı lock-in + PEM düzenekleri, Quantum Design OptiCool MOKE",
    summary=("Manyeto-optik Kerr etkisi (MOKE), mıknatıslanmış bir yüzeyden yansıyan ışığın polarizasyonunun "
             "dönmesi ve eliptikleşmesidir. Ultra ince filmlerde (tek atomik tabakaya kadar) yüzey hassas, "
             "temassız ve hızlı histerezis ölçümü sağlar. Zaman çözümlü versiyonu femtosaniye spin dinamiğini ölçer."),
    physics=r"""
# MOKE — Fizik ve Çalışma İlkesi

## 1. Kerr etkisinin kökeni
Mıknatıslanmış bir ortamda dielektrik tensör simetrik değildir. Kübik bir malzemede M ∥ z için:

```
        ⎡  εxx    εxy   0  ⎤
   ε =  ⎢ −εxy    εxx   0  ⎥ ,      εxy = i·εxx·Q·m_z
        ⎣   0      0   εzz ⎦
```

Q, **Voigt (manyeto-optik) sabiti**dir ve mıknatıslanmaya **doğrusal** bağlıdır. Köşegen dışı terim, sağ ve sol
dairesel polarize ışığın farklı kırılma indisleri görmesine yol açar (n± ≈ n(1 ± Q/2)). Doğrusal polarize ışık
bu iki dairesel bileşenin toplamıdır; yansımada farklı genlik ve faz alırlar →

- **Kerr dönmesi θK**: polarizasyon düzleminin dönmesi (faz farkından)
- **Kerr eliptikliği εK**: genlik farkından

Kompleks Kerr açısı:  **Φ_K = θ_K + i ε_K = r_ps / r_ss** (yansıma matrisinin köşegen dışı/köşegen oranı).
Mikroskobik köken: spin–yörünge etkileşmesi + değiş-tokuş yarılması. Spin-yörünge olmasa M ışıkla bağlaşmazdı;
bu nedenle Pt/Co gibi ağır elementli arayüzeyler büyük Kerr sinyali verir.

Tipik değerler (633 nm): Fe polar θK ≈ 0.5° ≈ 9 mrad; Co ≈ 0.3°; Ni ≈ 0.1°. Boylamsal geometride sinyal
~5–10 kat küçüktür. 1 nm Co filmde µrad mertebesinde sinyaller ölçülür — bu nedenle modülasyon teknikleri şarttır.

## 2. Üç geometri
| Geometri | M yönü | Ölçülen | Not |
|---|---|---|---|
| **Polar** | yüzeye dik | θK, εK (en büyük) | PMA filmler, dik geliş en iyi |
| **Boylamsal (L-MOKE)** | yüzeyde, geliş düzleminde | θK, εK | sin(geliş açısı) ile orantılı; s ve p polarizasyonda işaret değişir |
| **Enine (T-MOKE)** | yüzeyde, geliş düzlemine dik | **yansıma şiddeti** değişimi | yalnız p-polarize ışıkta, polarizasyon dönmez |

Genel olarak sinyal: θK = A_pol·m_z + A_lon·m_x (geometriye bağlı). Polar ve boylamsal bileşenleri ayırmak için
geliş açısını ±θ yapıp toplam/fark alınır; **vektörel MOKE**.

## 3. Algılama: neden lock-in?
**a) Çapraz polarizör (crossed polarizer):** Analizör, polarizörden 90°−δ açıda. I ≈ I0(δ + θK)² ≈ I0(δ² + 2δθK).
Küçük δ (1–3°) ile sinyal doğrusallaşır. Basit ama lazer gürültüsüne duyarlı.

**b) Fotoelastik modülatör (PEM, 50 kHz):** Kuvars gerilmeli bir cam, faz gecikmesini φ(t) = φ0 sin ωt ile modüle eder.
Bessel açılımı ile dedektörde:
```
   I(ω)  ∝ 2 J1(φ0) · εK      (1f harmoniği → eliptiklik)
   I(2ω) ∝ 2 J2(φ0) · θK      (2f harmoniği → dönme)
   I(DC) ∝ 1 + J0(φ0)·(...)   (normalizasyon)
```
φ0 = 2.405 rad seçildiğinde J0 = 0 olur, DC terim sadeleşir. 1f/DC ve 2f/DC oranları lazer şiddet dalgalanmalarını iptal eder.

**c) Dengeli (balanced) dedektör:** Wollaston prizma ile ışık ikiye ayrılır; iki fotodiyodun farkı
(I1 − I2)/(I1 + I2) = sin 2(θ + θK) ≈ 2θK. Ortak mod gürültüsü (lazer) bastırılır. Alan modülasyonlu ölçümlerde tercih edilir.

**Shot-noise sınırı:** δθ_min ≈ 1/(2√(N_foton)) → 1 mW, 1 s'de ~10⁻⁸ rad. Pratikte mekanik titreşim ve lazer
işaret kayması (pointing) baskındır.

## 4. Histerezis döngüsünden ne öğrenilir?
- **Koersivite Hc**: döngünün sıfırı kestiği alan → anahtarlama alanı, domen duvarı sabitlenmesi
- **Karelik Mr/Ms**: ≈1 ise tek domen/kolay eksen; düşük ise domen yapıları veya zor eksen
- **Exchange bias H_EB**: AF/FM sistemlerde döngü kayması (soğutma alanı ile)
- **Doyum alanı**: zor eksende H_K = 2K/Ms (anizotropi sabiti K bulunur)
- **Arka plan eğimi**: Faraday etkisi (objektif, kriyostat penceresi) veya alt tabaka

MOKE **göreli** bir ölçümdür: θK ∝ M ama mutlak moment (emu) vermez. Mutlak değer için VSM/SQUID kullanın.
Işığın penetrasyon derinliği (metallerde ~10–20 nm) nedeniyle **yüzeye yakın bölgeyi** ölçer; çok katmanlılarda
derin katmanlar zayıf görünür.

## 5. Stoner–Wohlfarth modeli
Tek domenli parçacık enerjisi: E/V = K sin²(θ) − µ0 Ms H cos(θ − φ). Kolay eksende kare döngü (Hc = H_K),
zor eksende doğrusal (doyum H_K). Kritik alan eğrisi **astroid**: h_x^{2/3} + h_y^{2/3} = 1.
Gerçek filmlerde ters dönme domen çekirdeklenmesi ile olur, Hc ≪ H_K (Brown paradoksu).

## 6. Zaman çözümlü MOKE (TR-MOKE)
Pompa darbesi (~100 fs) elektronları ısıtır → **ultrahızlı demanyetizasyon** (~100–500 fs, Beaurepaire 1996).
**Üç sıcaklık modeli** (elektron Te, spin Ts, örgü Tl) ile tanımlanır. Sonrasında ısınma anizotropiyi değiştirir →
M dengeden çıkar ve **Landau–Lifshitz–Gilbert** denklemine göre presesyon yapar:
```
   dM/dt = −γ M × H_eff + (α/Ms) M × dM/dt
```
Presesyon frekansı Kittel bağıntısını izler: f = (γ/2π)·√(H(H + 4πM_eff)). Sönüm süresi
τ = 2/(αγ(2H + 4πM_eff)) → **Gilbert sönümü α** çıkarılır. Prob gecikmesi mekanik gecikme hattı ile ayarlanır
(1 ps ↔ 0.15 mm çift geçiş).

## 7. Akımla anahtarlama (spin-orbit tork)
Ağır metalde (Pt, Ta, W) spin Hall etkisi spin akımı üretir: J_s = θ_SH (ħ/2e) J_c. Bitişik PMA ferromanyete
sönüm-benzeri tork uygular. Deterministik anahtarlama için akım yönünde düzlem-içi alan Hx gerekir; Hx'in işareti
anahtarlama yönünü (saat yönü/tersi) belirler. Polar MOKE veya AHE ile m_z okunur.
""",
    components=[
        ("Lazer kaynağı (HeNe 633 nm / diyot 405–660 nm)", "Kararlı, düşük gürültülü ışık. Şiddet kararlılığı ve pointing kararlılığı doğrudan gürültü tabanını belirler. Diyot lazerlerde TEC ile sıcaklık sabitlenir."),
        ("Glan-Taylor / Glan-Thompson polarizör", "Yüksek sönüm oranı (10⁵–10⁶) ile saf doğrusal polarizasyon üretir. Kristal kalsit; eksen hizası ±0.01° hassasiyetle yapılmalı."),
        ("Fotoelastik modülatör (PEM)", "Kuvars dönüştürücü ile gerilen erimiş silika; 50 kHz rezonansta faz gecikmesini modüle eder. Retardasyon genliği 0.383λ (2.405 rad) ayarlanır."),
        ("Objektif / odaklama merceği", "Lazeri µm spota odaklar (uzamsal çözünürlük). Camda Faraday dönmesi oluşur → arka plan eğimi kaynağı."),
        ("Elektromıknatıs + bipolar güç kaynağı", "Polar veya düzlem içi alan (tipik ±1–2 T, kutup aralığına bağlı). Bobin akımı ile alan ilişkisi kalibre edilmeli; kutup demirinde kalıcı mıknatıslık (remanans) olur."),
        ("Gaussmetre / Hall probu", "Alanı numune konumunda gerçek zamanlı ölçer. Remanans ve histerezis nedeniyle akımdan alan hesaplamak yerine ölçülen alan kullanılmalı."),
        ("Analizör + Wollaston prizma", "Yansıyan ışığın polarizasyon durumunu analiz eder; Wollaston iki dik polarizasyonu ayırarak dengeli algılama sağlar."),
        ("Dengeli fotodedektör / Si fotodiyot", "Ortak mod gürültüsünü bastırır (CMRR > 30 dB). Doyuma girmemesi için DC seviyesi izlenmeli."),
        ("Lock-in yükseltici (SR830/SR860, Zurich MFLI)", "Referans frekansta (PEM 1f/2f veya chopper) faz-duyarlı algılama ile nV–µV sinyalleri gürültüden ayırır."),
        ("Numune tutucu + XYZ tabla / kriyostat", "Hizalama ve harita (mapping). Kriyostatlı sistemlerde pencere Faraday katkısı ve titreşim önemli."),
        ("Pompa–prob (TR-MOKE): fs lazer, gecikme hattı, chopper", "Ti:Safir/fiber lazer (~100 fs), mekanik gecikme hattı (ps çözünürlük), pompa kolu chopper ile modüle edilir; lock-in chopper frekansına kilitlenir."),
    ],
    manual=r"""
# MOKE — Adım Adım Kullanım Kılavuzu

## A. Hazırlık
1. Lazeri en az **30 dk önceden** açın (termal denge → şiddet ve mod kararlılığı).
2. Lock-in, PEM kontrolcüsü ve mıknatıs güç kaynağını açın. PEM'i **0.383λ** (veya J0=0) retardasyona ayarlayın.
3. Mıknatıs soğutma suyunu açın, akışı kontrol edin (elektromıknatıslar su olmadan aşırı ısınır!).
4. Numuneyi temizleyin (yüzeydeki toz/yağ saçılma ve depolarizasyon yapar). Gümüş pasta veya çift taraflı bant ile sabitleyin, **manyetik olmayan** tutucu kullanın.

## B. Optik hizalama
5. Lazeri numune üzerine odaklayın; yansıyan ışını dedektöre yönlendirin. Spot büyüklüğünü kamerada kontrol edin.
6. Polarizörü s veya p yönüne ayarlayın (boylamsal MOKE için p-pol genelde büyük sinyal verir).
7. Analizörü, sinyal **çapraz konumdan 1–3°** uzakta olacak şekilde ayarlayın (veya dengeli dedektörde iki kanalı eşitleyin: fark ≈ 0).
8. DC sinyalinin dedektör doyumunun %20–70'i arasında olduğunu doğrulayın.

## C. Lock-in ayarları
9. Referans: PEM 2f (dönme) veya 1f (eliptiklik). Faz ayarı: büyük bir test sinyali verip X maksimum, Y ≈ 0 olacak şekilde "auto phase".
10. Zaman sabiti: alan tarama hızına göre — nokta başı bekleme ≥ 5×τ olmalı. Tipik τ = 30–100 ms, 24 dB/oktav filtre.
11. Hassasiyet (sensitivity): aşırı yük (overload) uyarısı olmayacak en küçük değer.

## D. Ölçüm
12. Arayüzde **MOKE histerezis döngüsü**'nü seçin; Hmax, nokta sayısı ve ortalamayı girin.
13. Önce hızlı bir test döngüsü (101 nokta, 1 ortalama) alın; doyum görünüyor mu kontrol edin.
14. Kayıt klasörü ve numune adını girip ana ölçümü başlatın. Açı bağımlılığı için **Parametre döngüsü** adımıyla φ'yi tarayın.
15. Bitince mıknatısı **sıfıra** çekin (yüksek akımla bırakmayın), gerekirse demanyetize edin (azalan salınımlı alan).

## E. Analiz
16. Yüksek alan doğrusal arka planı (Faraday/alt tabaka) çıkarın — arayüz bunu otomatik yapar.
17. Hc, Mr/Ms, H_EB değerlerini log penceresinde görün; JSON dosyasında saklanır.
18. Döngü dikeyde asimetrik ise: polar/boylamsal karışım veya ikinci dereceden MO etkisi (Voigt, ∝ M²) vardır; ±M ile simetrize edin.

## F. Kapanış
19. Mıknatıs akımı 0 → güç kaynağı kapalı → 5 dk sonra soğutma suyu kapalı.
20. Lazer kapağını kapatın, lazeri kapatın. Numuneyi çıkarın, log defterine not edin.
""",
    troubleshooting=[
        ("Döngü çok gürültülü", "Lazer şiddet dalgalanması, mekanik titreşim, kısa zaman sabiti, düşük ışık seviyesi.",
         "Dengeli dedektör veya 2f/DC normalizasyonu kullanın; optik masanın hava yastıklarını kontrol edin; τ'yu artırın ve ortalama alın; analizör açısını optimize edin."),
        ("Döngüde güçlü doğrusal eğim", "Objektif/pencere camında Faraday dönmesi, paramanyetik/diyamanyetik alt tabaka.",
         "Yüksek alan bölgesinden doğrusal fit çıkarın; Faraday'ı azaltmak için mıknatıs alanını objektiften uzak tutun."),
        ("Döngü kapanmıyor / uçlar ayrık", "Termal drift, lazer drift, alan tarama sırasında spotun kayması (manyetik kuvvet).",
         "Tarama süresini kısaltın, lazer ısınmasını bekleyin, numuneyi sabitleyin; drift'i doğrusal olarak çıkarın."),
        ("Lock-in overload", "Hassasiyet çok düşük ayarlı veya DC seviye çok yüksek.", "Sensitivity'yi büyütün, analizör açısını çapraza yaklaştırın, ND filtre ekleyin."),
        ("Sinyal yok, sadece gürültü", "Yanlış geometri (polar numune ile boylamsal ölçüm), PEM kapalı, lock-in referansı yanlış harmonikte.",
         "PEM'in referans çıkışını kontrol edin, 1f/2f seçimini doğrulayın; bilinen bir numune (kalın Co/Py) ile test edin."),
        ("Döngü 'yamuk' veya asimetrik", "Polar–boylamsal karışımı, ikinci dereceden MO etkisi (M² ile orantılı Voigt), yanlış hizalı alan.",
         "Döngüyü simetrik/antisimetrik bileşenlerine ayırın: θ_odd(H) = [θ(H)−θ(−H)]/2 ; geliş açısını ±θ alıp karşılaştırın."),
        ("Koersivite beklenenden düşük", "Lazer ısınması (yüksek güç, küçük spot).", "Gücü düşürün, farklı güçlerde Hc ölçüp sıfıra ekstrapole edin."),
        ("Mıknatıs aşırı ısınıyor / kapandı", "Soğutma suyu akışı düşük, uzun süre yüksek akım.", "Akış sensörünü kontrol edin; görev döngüsünü düşürün; interlock'u asla devre dışı bırakmayın."),
    ],
    limits=[
        "Elektromıknatıs: kutup aralığına bağlı tipik ±0.5–2 T; yüksek akımda süreklilik süresi sınırlı (termal).",
        "Penetrasyon derinliği ~10–20 nm (metal): kalın yapılarda sadece üst bölge görülür.",
        "Uzamsal çözünürlük kırınım sınırlı: d ≈ 1.22 λ / NA (633 nm, NA 0.5 → ~1.5 µm).",
        "MOKE göreli ölçümdür; mutlak manyetik moment için VSM/SQUID ile kalibre edin.",
        "TR-MOKE: zaman çözünürlüğü darbe süresi ile sınırlı (~100 fs); maksimum gecikme hattı uzunluğu ile (~1–4 ns).",
        "Pompa akısı ≳ 10 mJ/cm² numune hasarı/ablasyon riski taşır.",
    ],
    safety=[
        "Lazer sınıfı 3B/4: uygun dalga boyu için OD≥4 lazer gözlüğü takın; ışın yüksekliğini göz seviyesinin altında tutun, yansıtıcı takı çıkarın.",
        "Elektromıknatıs çevresinde güçlü saçak alanı: kalp pili olan personel uzak durmalı, manyetik aletleri yaklaştırmayın.",
        "Mıknatıs güç kaynağı yüksek akım taşır; bağlantıları açmadan önce akımı sıfırlayın (endüktif gerilim sıçraması!).",
    ],
    maintenance=[
        "PEM retardasyon kalibrasyonunu ayda bir kontrol edin.",
        "Optik yüzeyleri (objektif, polarizör) yalnızca lens kağıdı + spektroskopik saflıkta alkol ile temizleyin.",
        "Gaussmetre probunu yılda bir referans mıknatısla kalibre edin.",
        "Soğutma suyu filtresini ve akış sensörünü 3 ayda bir kontrol edin.",
    ],
    references=["Z. Q. Qiu & S. D. Bader, 'Surface magneto-optic Kerr effect', Rev. Sci. Instrum. 71, 1243 (2000)",
                "E. Beaurepaire et al., PRL 76, 4250 (1996) — ultrahızlı demanyetizasyon",
                "Zvezdin & Kotov, 'Modern Magnetooptics and Magnetooptical Materials' (1997)",
                "L. Liu et al., Science 336, 555 (2012) — SOT anahtarlama"],
    measurements=[moke_loop, moke_sw, moke_tr, moke_sot],
))


# =============================================================================
# Kerr mikroskobu
# =============================================================================
def _dw_model(H, p, ctx):
    v = ph.domain_wall_creep(H, p["T"], p["v0"], p["Hdep"], p["Tdep"])
    return {"v": v * (1 + ph.noise(ctx, p["noise"])), "lnv": math.log(max(v, 1e-30)),
            "Hq": H ** -0.25 if H > 0 else float("nan")}


def _dw_analyze(d, p):
    m = np.isfinite(d["Hq"]) & (d["v"] > 1e-12)
    k, c, r2 = linfit(d["Hq"][m], np.log(d["v"][m]))
    return (f"ln v = {c:.3f} {k:+.3f}·H^(-1/4)   (R²={r2:.4f})\n"
            f"Sürünme (creep) yasası doğrulandı → (Tdep/T)·Hdep^(1/4) = {-k:.3f} Oe^(1/4)\n"
            f"µ=1/4 üssü, 1B elastik arayüzeyin rastgele zayıf sabitleme ortamındaki evrensel üssüdür.")


kerr_dw = Measurement(
    "dw_creep", "Domen duvarı hızı v(H) — creep yasası",
    "Darbe alanı uygulayıp ardışık Kerr görüntülerinden duvar yer değiştirmesini ölçer.",
    [P("Hmin", "Min. darbe alanı", 20.0, "Oe", min=0.1, group="Tarama"),
     P("Hmax", "Maks. darbe alanı", 300.0, "Oe", group="Tarama"), p_points(40, 500),
     P("T", "Sıcaklık", 300.0, "K", min=1, group="Ortam"),
     P("v0", "Hız ön çarpanı v0", 100.0, "m/s", group="Numune modeli"),
     P("Hdep", "Sabitlenme alanı H_dep", 400.0, "Oe", group="Numune modeli"),
     P("Tdep", "Sabitlenme enerjisi T_dep", 4000.0, "K", group="Numune modeli"), p_noise(0.05)],
    Ch("H", "Darbe alanı", "Oe"), [Ch("v", "Duvar hızı", "m/s"), Ch("lnv", "ln v", ""), Ch("Hq", "H^(-1/4)", "Oe^-1/4")],
    lambda p: np.linspace(p["Hmin"], p["Hmax"], int(p["points"])), _dw_model, None, _dw_analyze, plot_y=["v"])

kerr_loop = mh_loop(key="local_loop", name="Yerel (ROI) histerezis döngüsü", Hmax=200.0, Hlimit=8000.0,
                    ych=Ch("I", "ROI Kerr kontrastı", "gri seviye"), amp=40.0, Hc=15.0,
                    description="Görüntüde seçilen ilgi bölgesinin (ROI) ortalama şiddeti alanın fonksiyonu.")

register(Instrument(
    key="kerr_microscope", name="Kerr Mikroskobu (domen görüntüleme)", icon="🔍",
    categories=["olcum", "optik"],
    models="evico magnetics Kerr microscope, Zeiss Axio + Kerr modülü",
    summary="Geniş alan polarize ışık mikroskobu ile manyetik domenleri gerçek zamanlı görüntüler; domen duvarı hızı, çekirdeklenme ve yerel döngüler.",
    physics=r"""
# Kerr Mikroskobu — Fizik

MOKE ile aynı ilke, ancak lazer noktası yerine **geniş alan aydınlatma** (yüksek parlaklıklı LED) ve CCD/sCMOS kamera.
Kontrast çok küçük olduğu için (%0.1–1) **fark görüntüleme** zorunludur: doymuş durumda bir referans görüntü alınır,
sonraki her kare bundan çıkarılır → domenler siyah/beyaz görünür.

- **Polar kontrast**: dik geliş, merkezi aydınlatma (PMA filmler)
- **Boylamsal/enine**: objektifin arka odak düzleminde açıklık diyaframı kaydırılarak eğik aydınlatma; hassasiyet yönü seçilir
- Çözünürlük: d ≈ 0.61λ/NA ≈ 300 nm (yağlı objektif, NA 1.3, mavi LED)

## Domen duvarı dinamiği
Alan güdümlü duvar hareketinin üç rejimi:
1. **Sürünme (creep)**, H ≪ H_dep: termal aktivasyonla atlama, v = v0 exp[−(T_dep/T)(H_dep/H)^{1/4}]
2. **Depinning** H ≈ H_dep: kritik davranış
3. **Akış (flow)** H ≫ H_dep: v = µH (sönüm sınırlı); Walker alanının üstünde duvar presesyonu nedeniyle hız düşer (Walker breakdown).

Ölçüm: doyur → küçük çekirdeklenme darbesi → ölçüm darbesi (süre Δt) → görüntü; duvar yer değiştirmesi Δx/Δt = v.
""",
    components=[("LED aydınlatma (mavi/beyaz)", "Yüksek parlaklık ve düşük gürültü; lazer benekleri (speckle) oluşmaz."),
                ("Polarizör ve analizör (motorlu)", "Analizör, kontrastı maksimize edecek şekilde çaprazdan birkaç derece kaydırılır."),
                ("Açıklık (aperture) diyaframı / yarık", "Eğik aydınlatma ile boylamsal/enine hassasiyet seçimi."),
                ("Yüksek NA objektifler (×5–×100)", "Gerilmesiz (strain-free) objektifler kullanılmalı; gerilme çift kırılması kontrastı bozar."),
                ("sCMOS/CCD kamera", "Fark görüntüleme ve kare ortalaması; yüksek dinamik aralık şart."),
                ("Elektromıknatıs + darbe bobini", "Darbe bobini µs alan darbeleri için (duvar hızı)."),
                ("Görüntü işleme yazılımı", "Arka plan çıkarma, drift düzeltme, ROI döngüsü.")],
    manual=r"""
# Kerr Mikroskobu — Kullanım
1. LED'i ve kamerayı açın, 15 dk ısınma. Objektifi seçin, numuneyi odaklayın (normal ışık).
2. Polarizörleri çapraz yapın, sonra analizörü 2–5° açın (en iyi kontrast).
3. Gerekli MOKE geometrisi için diyafram konumunu ayarlayın.
4. Numuneyi doyurun → **arka plan görüntüsünü** alın (Background subtract).
5. Alanı tarayın / darbe uygulayın; görüntü veya ROI şiddetini kaydedin.
6. Drift düzeltmesini açın (uzun ölçümlerde numune kayar).
7. Duvar hızı için: arayüzde *Domen duvarı hızı* ölçümünü seçin; her alan için darbe süresi, duvar ~5–20 µm ilerleyecek şekilde seçilmelidir.
""",
    troubleshooting=[("Kontrast yok", "Arka plan görüntüsü alınmadı veya analizör tam çapraz.", "Doymuş durumda yeni arka plan alın, analizörü birkaç derece açın."),
                     ("Görüntüde kayan desen", "Termal drift / mıknatıs kuvveti ile numune hareketi.", "Drift düzeltme, numuneyi sağlam sabitleme, arka planı sık yenileme."),
                     ("Gürültülü görüntü", "Düşük ışık, kısa pozlama.", "Kare ortalaması (8–32), LED gücü artırma, binning.")],
    limits=["Uzamsal çözünürlük ~300 nm (optik kırınım).", "Zaman çözünürlüğü kamera kare hızı ile sınırlı (ms); µs dinamik için darbe-görüntü yöntemi.",
            "Alan: tipik ±1 T düzlem içi, ±0.5 T dik (kutup tasarımına bağlı)."],
    safety=["LED yüksek parlaklık: göze doğrudan bakmayın.", "Darbe bobinleri yüksek akım/gerilim: bağlantı sırasında kapalı olmalı."],
    references=["A. Hubert & R. Schäfer, 'Magnetic Domains' (Springer, 1998)", "S. Lemerle et al., PRL 80, 849 (1998) — creep yasası"],
    measurements=[kerr_loop, kerr_dw],
))
