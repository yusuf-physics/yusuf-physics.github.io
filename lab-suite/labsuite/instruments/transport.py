"""Elektriksel transport: manyetotransport istasyonu, kaynak-ölçer, lock-in, 4-nokta prob, prob istasyonu."""
import math

import numpy as np

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import rt_sweep, rh_sweep, angle_sweep, iv_sweep, p_noise, p_points, linfit, MR_MODELS


# ---- Harmonik Hall (SOT etkin alanları) ------------------------------------
def _hh_model(Hx, p, ctx):
    Hk = p["Hk"]
    s = max(min(Hx / Hk, 0.999), -0.999)
    th = math.asin(s)
    I0 = p["Iac"]
    V1 = I0 * p["Rahe"] * math.cos(th) * p["mz"] + I0 * p["Rphe"] * math.sin(th) ** 2 * 0.0
    dth = 1 / (Hk * math.cos(th))
    # işaret konvansiyonu: H_DL = −2(∂V2ω/∂H)/(∂²Vω/∂H²) pozitif çıkacak şekilde (Hayashi 2014)
    V2 = (I0 / 2) * p["Rahe"] * p["mz"] * math.sin(th) * dth * p["HDL"] + p["ane"] * math.sin(th)
    return {"V1w": V1 + ph.noise(ctx, p["noise"] * I0 * p["Rahe"]),
            "V2w": V2 + ph.noise(ctx, p["noise"] * 0.02 * I0 * p["Rahe"])}


def _hh_analyze(d, p):
    H, V1, V2 = d["Hx"], d["V1w"], d["V2w"]
    m = np.abs(H) < 0.4 * p["Hk"]
    if m.sum() < 8:
        return "Küçük alan bölgesinde yeterli nokta yok."
    c1 = np.polyfit(H[m], V1[m], 2)
    c2 = np.polyfit(H[m], V2[m], 1)
    curv = 2 * c1[0]
    slope = c2[0]
    BDL = -2 * slope / curv if curv else float("nan")
    return (f"∂²Vω/∂H² = {curv:.4g} V/Oe²,  ∂V2ω/∂H = {slope:.4g} V/Oe\n"
            f"Sönüm-benzeri (damping-like) etkin alan H_DL = −2(∂V2ω/∂H)/(∂²Vω/∂H²) = {BDL:.4g} Oe\n"
            f"(model değeri {p['HDL']} Oe; PHE düzeltmesi ihmal: ξ = R_PHE/R_AHE küçük varsayıldı)\n"
            f"Verim: ξ_DL = (2e/ħ)·µ0·Ms·t_FM·H_DL/J — akım yoğunluğunu ve Ms·t'yi girerek hesaplayın.")


harmonic = Measurement(
    "harmonic_hall", "Harmonik Hall (SOT etkin alanları)",
    "AC akım (ω) uygulanır; birinci (Vω) ve ikinci (V2ω) harmonik Hall gerilimi düzlem içi alan taramasında ölçülür.",
    [P("Hmax", "Maks. düzlem içi alan Hx", 2000.0, "Oe", group="Tarama"), p_points(201),
     P("Iac", "AC akım genliği", 1e-3, "A", min=1e-6, max=0.05, group="Elektrik",
       tip="Joule ısınması ∝ I²: V2ω'ya termal (ANE/Nernst) katkı verir; farklı akımlarda tekrarlayın."),
     P("f", "Frekans", 133.33, "Hz", min=1, max=1e5, group="Elektrik",
       tip="Şebeke frekansının (50 Hz) harmoniklerinden kaçının."),
     P("Rahe", "AHE direnci R_AHE", 1.0, "Ω", group="Numune modeli"),
     P("Rphe", "PHE direnci", 0.1, "Ω", group="Numune modeli"),
     P("Hk", "Etkin anizotropi alanı H_K", 8000.0, "Oe", group="Numune modeli"),
     P("HDL", "Damping-like alan (model)", 15.0, "Oe", group="Numune modeli"),
     P("ane", "Termal (ANE) ofset genliği", 0.0, "V", group="Numune modeli"),
     P("mz", "Başlangıç m_z (+1/−1)", 1, "", choices=None, min=-1, max=1, group="Numune modeli"), p_noise(0.002)],
    Ch("Hx", "Düzlem içi alan", "Oe"), [Ch("V1w", "Vω (1. harmonik)", "V"), Ch("V2w", "V2ω (2. harmonik)", "V")],
    lambda p: np.linspace(-p["Hmax"], p["Hmax"], int(p["points"])), _hh_model, None, _hh_analyze, plot_y=["V1w", "V2w"])


# ---- Kapı (gate) taraması --------------------------------------------------
def _gate_model(Vg, p, ctx):
    Cg = 3.9 * 8.854e-12 / (p["tox"] * 1e-9)  # F/m²
    n = Cg * (Vg - p["VD"]) / ph.e
    neff = math.sqrt(n**2 + (p["n0"] * 1e4) ** 2)
    sig = ph.e * neff * p["mu"] * 1e-4
    R = p["Rc"] + p["L"] / p["W"] / sig
    leak = p["leak"] * Vg
    return {"R": R * (1 + ph.noise(ctx, p["noise"])), "n": n * 1e-4, "Ig": leak}


def _gate_analyze(d, p):
    Vg, R = d["Vg"], d["R"]
    k = int(np.argmax(R))
    G = 1 / (R - p["Rc"])
    m = (Vg > Vg[k] + 5) & (Vg < Vg[k] + 25)
    out = [f"Dirac/yük nötralite noktası V_D ≈ {Vg[k]:.2f} V,  R_max = {R[k]:.4g} Ω"]
    if m.sum() > 3:
        s, _, _ = linfit(Vg[m], G[m])
        Cg = 3.9 * 8.854e-12 / (p["tox"] * 1e-9)
        mu = s * p["L"] / p["W"] / Cg * 1e4
        out.append(f"Alan etkili hareketlilik µ_FE = (L/W)(1/C_g)(dG/dV_g) ≈ {mu:.4g} cm²/Vs")
    if np.max(np.abs(d["Ig"])) > 1e-9:
        out.append(f"UYARI: kapı kaçağı |Ig|max = {np.max(np.abs(d['Ig'])):.3g} A — oksit bozulması kontrol edin.")
    return "\n".join(out)


gate = Measurement(
    "gate", "Kapı (gate) taraması — alan etkisi",
    "Arka kapı gerilimi ile taşıyıcı yoğunluğunu değiştirip direnci ölçer (grafen, 2D malzemeler, oksit kanallar).",
    [P("Vmin", "Min. Vg", -40.0, "V", min=-200, group="Tarama"), P("Vmax", "Maks. Vg", 40.0, "V", max=200, group="Tarama"),
     p_points(401), P("tox", "Oksit kalınlığı (SiO2)", 285.0, "nm", min=1, group="Geometri"),
     P("L", "Kanal uzunluğu", 5.0, "µm", group="Geometri"), P("W", "Kanal genişliği", 2.0, "µm", group="Geometri"),
     P("VD", "Dirac noktası", 5.0, "V", group="Numune modeli"), P("mu", "Hareketlilik", 5000.0, "cm²/Vs", group="Numune modeli"),
     P("n0", "Artık yük bulutu n*", 2e11, "cm⁻²", group="Numune modeli"), P("Rc", "Kontak direnci", 500.0, "Ω", group="Numune modeli"),
     P("leak", "Kaçak iletkenliği", 0.0, "S", group="Numune modeli"), p_noise(0.002)],
    Ch("Vg", "Kapı gerilimi", "V"), [Ch("R", "Kanal direnci", "Ω"), Ch("n", "Taşıyıcı yoğ.", "cm⁻²"), Ch("Ig", "Kapı akımı", "A")],
    lambda p: np.linspace(p["Vmin"], p["Vmax"], int(p["points"])), _gate_model, None, _gate_analyze, plot_y=["R"])


register(Instrument(
    key="transport", name="Manyetotransport İstasyonu (PHE, AMR, AHE, Hall, SOT)", icon="⚡",
    categories=["olcum"],
    models="Ev yapımı elektromıknatıs + Keithley 6221/2182A, SR830/SR860 lock-in, Lake Shore 336 kriyostat; döner numune tutucu",
    summary=("İnce filmler ve mikro yapılarda 4-uçlu direnç, Hall etkisi, anizotropik magnetodirenç (AMR), düzlemsel Hall (PHE), "
             "anomal Hall (AHE), spin Hall magnetodirenci (SMR), harmonik Hall ile spin-orbit tork ölçümü ve kapı taramaları. "
             "Oda sıcaklığı ve kriyostat ile düşük sıcaklık."),
    physics=r"""
# Manyetotransport — Fizik

## 1. Dört-uçlu ölçüm ve geometri
İki uçlu ölçümde kontak ve kablo dirençleri sonuca eklenir. **Dört-uçlu (Kelvin)** ölçümde akım dış uçlardan verilir,
gerilim iç uçlardan yüksek empedanslı voltmetreyle okunur → kontak direnci elenir.

- Hall bar: ρxx = (V_xx/I)·(W·t/L),   R_xy = V_xy/I
- **van der Pauw**: keyfi şekilli, deliksiz, homojen kalınlıklı numunede, kenara 4 kontak:
  exp(−π R_AB,CD / R_s) + exp(−π R_BC,DA / R_s) = 1  → levha direnci R_s; kare simetride R_s = (π/ln2)·R.

## 2. Klasik Hall etkisi ve Drude modeli
Lorentz kuvveti F = q(E + v × B). Durağan durumda enine alan yük birikimini dengeler:
```
   R_H = E_y / (j_x B) = 1/(n q)        V_H = I B / (n q t)
   σ = n e µ ,   µ = e τ / m*
```
İki taşıyıcı tipi varsa (elektron+boşluk) Rxy(B) doğrusal değildir; iki-bant modeli:
R_H = (n_h µ_h² − n_e µ_e²)/[e(n_h µ_h + n_e µ_e)²] (düşük alan). **Sıradan magnetodirenç** (OMR) ∝ (µB)².

## 3. Anomal Hall etkisi (AHE)
Ferromanyetlerde: ρ_xy = R0 µ0 H_z + R_s µ0 M_z.  Mekanizmalar:
- **İçsel (Berry eğriliği)** — bant yapısından, ρ_AHE ∝ ρ_xx² (Karplus–Luttinger)
- **Yan sıçrama (side jump)** ∝ ρ_xx²
- **Çarpık saçılma (skew scattering)** ∝ ρ_xx (temiz limit)
Dik anizotropili (PMA) filmlerde Rxy(H_z) kare histerezis döngüsüdür → m_z'nin elektriksel okuması.

## 4. AMR ve düzlemsel Hall (PHE)
Spin-yörünge etkileşmesi saçılmayı M'nin akıma göre yönüne bağlar (s–d saçılması):
```
   ρ_xx = ρ⊥ + Δρ cos²φ            (φ: M ile akım arası açı)
   ρ_xy = (Δρ/2) sin 2φ            (PHE — Hall uçlarında, M düzlem içinde iken!)
```
Δρ/ρ: Py ~%2–4, Co ~%1–2, Ni ~%2–3. PHE, AMR ile aynı tensörden gelir; Hall uçlarında sıfır ofsetli ve
**cos2φ yerine sin2φ** simetrisindedir → manyetik sensör (PHE köprüsü) ve hassas anizotropi ölçümü.

## 5. Spin Hall magnetodirenci (SMR)
Ağır metal (Pt)/manyetik yalıtkan (YIG) veya ferromanyet arayüzünde: spin Hall akımı arayüzeyde yansır/emilir,
emilim m·σ'ya bağlıdır (σ ∥ y). ρ_xx = ρ0 − Δρ_SMR m_y². AMR'den ayrım: **üç düzlemde açı taraması**
- xy: AMR + SMR (ikisi de)  • xz: sadece AMR (m_y=0)  • yz: sadece SMR (m_x=0)

## 6. Spin-orbit tork ve harmonik Hall
AC akım I = I0 sin ωt etkin alan (H_DL, H_FL ∝ I) üretir → M salınır → Hall direnci de ω ile salınır:
V(t) = I(t)·R_H(θ(t)) → **V2ω** terimi torktan gelir. PMA numunede Hx taraması (Hayashi et al. 2014):
```
   H_DL = −2 (∂V2ω/∂H_x) / (∂²Vω/∂H_x²)
```
PHE düzeltmesi: H_DL,FL = (B_L,T ± 2ξ B_T,L)/(1 − 4ξ²), ξ = R_PHE/R_AHE. Joule ısınması ile anomal Nernst (ANE)
katkısı da V2ω'ya girer — farklı akımlarda ve alanlarda ayrıştırın.
Spin Hall verimi: ξ_DL = (2e/ħ) µ0 Ms t_FM H_DL / J_HM.

## 7. Kuantum düzeltmeler (düşük T)
- **Zayıf lokalizasyon (WL)/antilokalizasyon (WAL)**: zaman-tersinir yolların girişimi; HLN formülü
  Δσ(B) = α (e²/πh)[ψ(1/2 + Bφ/B) − ln(Bφ/B)], Bφ = ħ/(4 e lφ²). α = −1/2 → güçlü spin-orbit (TI).
- **Shubnikov–de Haas**: Landau seviyeleri; Δρ ∝ R_T R_D cos(2πF/B + φ). F = (ħ/2πe) A_F → Fermi kesiti;
  R_T sıcaklık sönümü → m*; R_D Dingle → kuantum hareketlilik; Berry fazı Landau fan diyagramından.
- **Kuantum Hall**: ρ_xy = h/(νe²) platoları; R_K = 25812.807 Ω — direnç metrolojisi standardı (SI 2019'dan beri tam değer).

## 8. Gürültü, ofset ve hatalar
- **Termoelektrik (Seebeck) gerilimleri**: farklı metal bağlantılarında µV mertebesinde; **akım tersleme**
  veya delta modu (6221+2182A) ile elenir: V = [V(+I) − V(−I)]/2.
- **Johnson gürültüsü**: v_n = √(4 kB T R Δf)  (1 kΩ, 300 K: 4 nV/√Hz).
- **1/f gürültüsü**: düşük frekansta baskın → lock-in ile 10–1000 Hz'de ölç.
- **Joule ısınması**: P = I²R; düşük T'de akımı azaltıp R'nin akımdan bağımsız olduğunu doğrulayın.
- Hall uçlarının kayması → Rxy'ye Rxx sızar: **antisimetrize edin** R_xy^A(B) = [R(B) − R(−B)]/2; Rxx'i simetrize edin.
""",
    components=[
        ("Akım kaynağı (Keithley 6221)", "DC/AC/darbe akım, 100 fA–100 mA. Delta modunda 2182A ile senkronize akım tersleme."),
        ("Nanovoltmetre (Keithley 2182A)", "1 nV çözünürlük, düşük termal EMF girişleri. Delta modu termoelektrik ofsetleri ve drift'i iptal eder."),
        ("Lock-in yükseltici (SR830/SR860/MFLI)", "AC teknik: referans frekansında faz-duyarlı algılama; 1f/2f harmonik (SOT, ST-FMR). Diferansiyel A−B girişi kullanın."),
        ("Elektromıknatıs + bipolar güç kaynağı", "Düzlem içi/dik alan. Alan Hall probu ile ölçülür. Döner tabla ile açı taraması."),
        ("Kriyostat (sürekli akışlı LHe/LN2 veya kapalı döngü)", "Sıcaklık kontrolü; termometre (Cernox/Pt100/diyot) ve ısıtıcı ile PID."),
        ("Sıcaklık kontrolcüsü (Lake Shore 336)", "PID ile ısıtıcı gücünü ayarlar; termometre kalibrasyon eğrisi (Cernox için ±5 mK) yüklenmeli."),
        ("Döner numune tutucu (step motor/goniometre)", "Açısal AMR/PHE/SMR ölçümleri; mekanik boşluk (backlash) için tek yönden yaklaşın."),
        ("Anahtar matrisi (Keithley 7001/7709)", "Çok sayıda kontak arasında otomatik geçiş (van der Pauw permütasyonları)."),
        ("Numune çipi taşıyıcı + wire bond", "Numune pedleri ile ölçüm hatları arası bağlantı; ESD'ye karşı topraklı kısa devre fişi."),
        ("Koaksiyel/triaksiyel kablolama, filtre", "Kalkanlama ve RC/π filtreler RF gürültüsünü azaltır; toprak döngüsünden kaçının (tek nokta topraklama)."),
    ],
    manual=r"""
# Transport — Adım Adım
## Numune hazırlığı
1. Hall bar veya van der Pauw geometrisi; kontaklar ohmik olmalı (iki uçlu I–V'si doğrusal mı kontrol edin).
2. Wire bond sırasında ESD bileziği takın; numune pinlerini kısa devre fişiyle koruyun.
3. Numuneyi tutucuya takın; **her kontak çiftinin iki uçlu direncini** multimetreyle ölçüp not edin (kopuk bağ var mı?).

## Ölçüm öncesi
4. Kısa devre fişini çıkarmadan önce tüm cihaz girişleri toprakta/kapalı olmalı.
5. Kriyostatı vakumlayın (< 10⁻⁴ mbar), soğutun. Sıcaklık oturana kadar bekleyin (±10 mK, 10 dk).
6. Akım seçimi: I–V doğrusal bölgesinde ve Joule ısınması ihmal edilecek kadar düşük (ör. film için 10–100 µA, 2D için 10–100 nA).

## Ölçüm sırası (önerilen dizi)
7. **I–V** (doğrusallık, kontaklar) → **R(T)** (RRR, geçişler) → seçili sıcaklıklarda **R(B)** (MR + Hall) → **açı taramaları** → **harmonik Hall**.
8. Dizi editöründe: *Ortam değişkeni ayarla (T=…)* → *Bekle (300 s)* → *Ölçüm (R(B))* adımlarını zincirleyin veya *Parametre döngüsü* ile T listesini verin.
9. Lock-in ile ölçerken: frekans 7–1000 Hz (50 Hz harmoniklerinden kaçın), zaman sabiti × 5 ≤ nokta başı bekleme.

## Analiz
10. Rxy'yi antisimetrize, Rxx'i simetrize edin (arayüz Hall analizinde otomatik yapar).
11. Yüksek alan Hall eğiminden n, sıfır alan Rxx'ten µ; AHE için doyum değerinden R_s.

## Kapanış
12. Alanı sıfırla → akımı sıfırla → kısa devre fişini tak → sıcaklığı oda sıcaklığına getir → vakumu kır (kuru N2 ile).
""",
    troubleshooting=[
        ("Rxy sıfır alanda sıfır değil", "Hall uçlarının geometrik kayması (Rxx karışımı), termoelektrik ofset, AHE remanansı.", "Antisimetrizasyon; akım tersleme/delta modu; doyumdan sonra sıfıra gelme yönünü not edin."),
        ("Ölçülen direnç zamanla sürekli değişiyor", "Termal denge yok, kontak yaşlanması, numune ısınması.", "Sıcaklık oturmasını bekleyin; akımı yarıya indirip R değişiyor mu bakın."),
        ("Gürültü çok yüksek / 50 Hz parazit", "Toprak döngüsü, kalkansız kablo, yakındaki pompa/motor.", "Tek nokta topraklama; diferansiyel ölçüm; lock-in'de 50/100 Hz çentik filtresi; kabloları sabitleyin (triboelektrik gürültü)."),
        ("Lock-in fazı beklenmedik / Y kanalında büyük sinyal", "Kapasitif bağlaşma (yüksek empedanslı numune), uzun kablolar.", "Frekansı düşürün; kaynak empedansını kontrol edin; X ve Y'yi birlikte kaydedin."),
        ("I–V doğrusal değil (S şekilli)", "Schottky kontak, oksitlenmiş pad, kötü bağ.", "Kontak tavlama, Ti/Au yerine uygun iş fonksiyonlu metal; bağı yenileyin."),
        ("Numune ölçüm sırasında 'açık devre' oldu", "Wire bond koptu (termal büzülme), ESD hasarı.", "Isıl döngü öncesi bağ çekme testi; ESD protokolüne uyun; iki uçlu dirençleri tekrar kontrol edin."),
        ("Harmonik Hall V2ω'da büyük ofset", "Termal etkiler (ANE, Nernst), lock-in harmonik fazı.", "Farklı akımlarda I² ölçekleme ile ayrıştırın; 2f fazını referans sinyalle ayarlayın (−90° genellikle)."),
        ("Mıknatıs alanı akım ile orantısız", "Kutup demirinde doyum/remanans.", "Hall probu ile gerçek alanı ölçün; tarama başında demanyetize edin."),
    ],
    limits=[
        "Nanovoltmetre: ±10 nV gürültü tabanı (1 PLC); ölçülebilir en küçük R ≈ 10 nV / I.",
        "6221 akım kaynağı: 105 V uyum sınırı; yüksek dirençli numunelerde akımı uyum sınırı içinde tutun.",
        "Elektromıknatıs: kutup aralığı küçüldükçe alan artar, numune boyutu sınırlanır. Sürekli çalışmada bobin sıcaklığı izlenmeli.",
        "Kriyostat: pencere ve kablo ısı yükü; numune ile termometre arasında gradyan olabilir (özellikle < 10 K).",
        "Akım yoğunluğu: ince filmlerde > 10¹¹ A/m² elektromigrasyon ve aşırı ısınma riski.",
    ],
    safety=[
        "ESD: numuneye dokunmadan önce topraklı bileklik; numune hatlarını kısa devre fişiyle koruyun.",
        "Kriyojenik sıvılar (LN2/LHe): yüz siperi ve kriyo eldiveni; kapalı alanda oksijen sensörü.",
        "Mıknatıs bağlantısını akım akarken asla açmayın (L·dI/dt ark).",
    ],
    maintenance=["Termometre kalibrasyonunu referans noktalarıyla (LN2 77 K, LHe 4.2 K) kontrol edin.",
                 "Kablo ve konnektörlerin yalıtım direncini (> 10 GΩ) yılda bir ölçün.",
                 "Lock-in ve nanovoltmetre sıfır (offset) kalibrasyonu."],
    references=["L. J. van der Pauw, Philips Res. Rep. 13, 1 (1958)", "N. Nagaosa et al., Rev. Mod. Phys. 82, 1539 (2010) — AHE",
                "Y.-T. Chen et al., PRB 87, 144411 (2013) — SMR teorisi", "M. Hayashi et al., PRB 89, 144425 (2014) — harmonik Hall",
                "Keithley 'Low Level Measurements Handbook', 7. baskı"],
    measurements=[rt_sweep(Tmin=10, Tmax=300, Tlo=4.0), rh_sweep(Bmax=1.0, Blimit=2.0, T_default=300.0,
                  model_default=MR_MODELS[0]), angle_sweep(Blimit=2.0), iv_sweep(), harmonic, gate],
    status_keys=[("T", "Sıcaklık (K)"), ("B", "Alan (T)")],
))


# =============================================================================
# Kaynak-ölçer / nanovoltmetre (delta modu)
# =============================================================================
def _delta_model(t, p, ctx):
    st = ctx["state"]
    st["emf"] = st.get("emf", p["emf0"]) + ph.noise(ctx, p["emf_drift"])
    Vtrue = p["I"] * p["R"]
    vdc = Vtrue + st["emf"] + ph.noise(ctx, p["vnoise"])
    vdelta = Vtrue + ph.noise(ctx, p["vnoise"] / math.sqrt(2))
    return {"R_dc": vdc / p["I"], "R_delta": vdelta / p["I"], "Vemf": st["emf"]}


delta = Measurement(
    "delta", "Delta modu vs DC — termoelektrik ofset iptali",
    "Aynı numuneyi DC ve akım terslemeli (delta) yöntemle zaman içinde ölçerek termal EMF etkisini gösterir.",
    [P("duration", "Süre", 120.0, "s", group="Tarama"), P("dt", "Örnekleme aralığı", 0.5, "s", group="Tarama"),
     P("I", "Test akımı", 1e-4, "A", group="Elektrik"), P("R", "Numune direnci", 0.05, "Ω", group="Numune modeli"),
     P("emf0", "Başlangıç termal EMF", 2e-6, "V", group="Numune modeli"),
     P("emf_drift", "EMF kayması (adım başı)", 5e-8, "V", group="Numune modeli"),
     P("vnoise", "Voltmetre gürültüsü", 5e-9, "V", group="Numune modeli")],
    Ch("t", "Zaman", "s"), [Ch("R_dc", "R (DC)", "Ω"), Ch("R_delta", "R (delta)", "Ω"), Ch("Vemf", "Termal EMF", "V")],
    lambda p: np.arange(0, p["duration"], p["dt"]), _delta_model, None,
    lambda d, p: (f"DC: ortalama {np.mean(d['R_dc']):.6g} Ω, std {np.std(d['R_dc']):.3g} Ω\n"
                  f"Delta: ortalama {np.mean(d['R_delta']):.6g} Ω, std {np.std(d['R_delta']):.3g} Ω\n"
                  f"Gerçek R = {p['R']} Ω → DC hatası {(np.mean(d['R_dc']) / p['R'] - 1) * 100:.3g} %"),
    plot_y=["R_dc", "R_delta"])

register(Instrument(
    key="smu", name="Kaynak-Ölçer / Nanovoltmetre (Keithley 2400/2450/6221/2182A)", icon="🔋",
    categories=["olcum"], models="Keithley 2400, 2450, 2636B, 6221+2182A, Keysight B2900",
    summary="Akım/gerilim kaynağı ve hassas ölçüm: I–V, darbe I–V, delta modu düşük direnç ölçümleri, diyot/MTJ/Josephson karakterizasyonu.",
    physics=r"""
# Kaynak-Ölçer (SMU) — Fizik ve Elektronik

**SMU = Source Measure Unit**: dört-kadranlı (±V, ±I) kaynak + ölçüm. Bir değişkeni ayarlayıp (kaynak) diğerini ölçer,
**uyum (compliance)** sınırı ile numuneyi korur: akım kaynağı modunda gerilim asla compliance'ı aşmaz.

## Ölçüm ilkeleri
- **Entegrasyon süresi (NPLC)**: 1 PLC = 1/50 s; şebeke frekansının tam katı kadar integrasyon 50 Hz parazitini iptal eder. Yüksek NPLC → düşük gürültü, yavaş ölçüm.
- **Uzaktan algılama (4-tel, remote sense)**: Kablo direncindeki düşümü elemek için ayrı sense hatları.
- **Guard**: yüksek empedans ölçümlerinde kaçak akımı önlemek için kablonun iç kalkanı aynı potansiyelde sürülür (pA ölçümleri).
- **Delta modu**: I+ → V1, I− → V2, I+ → V3; V = (V1 − 2V2 + V3)/4 → termal EMF ve doğrusal drift iptal olur.
  Termal EMF kaynağı: Seebeck katsayısı farklı metallerin bağlantısı (Cu–Au ~0.2 µV/K, Cu–CuO ~1 mV/K!).
- **Darbe I–V**: kısa darbeler (µs–ms) ile ısınmadan yüksek akım ölçümleri (lazer diyot, nanotel, elektromigrasyon).

## Cihaz fiziği örnekleri
- **Shockley diyot**: I = Is[exp(qV/nkT) − 1]  (n: idealite faktörü 1–2)
- **Tünel eklem (Simmons/Brinkman)**: G(V) ≈ G0[1 + (V/V0)²]; parabolik iletkenlikten bariyer yüksekliği/kalınlığı.
  **TMR** = (R_AP − R_P)/R_P; Jullière: TMR = 2P1P2/(1 − P1P2).
- **Josephson eklemi**: RSJ modeli, aşırı sönümlü: V = Rn√(I² − Ic²). IcRn = πΔ/2e (Ambegaokar–Baratoff).
- **Süperiletken nanotel**: Ic'de sıcak nokta (hotspot) oluşur; geri dönüş akımı Ir < Ic (histerezis) — SNSPD'lerin temeli.
""",
    components=[("Kaynak DAC ve çıkış yükselteci", "Ayarlanabilir V/I üretir; aralık (range) seçimi çözünürlük ve gürültüyü belirler."),
                ("Ölçüm ADC'si (entegre eden)", "NPLC ile ayarlanan integrasyon; 6½–7½ basamak."),
                ("Sense / Force uçları", "4-tel ölçümde Force akım taşır, Sense gerilimi ölçer."),
                ("Guard ve triaks konnektör", "pA–fA ölçümlerinde kaçak akımları ve kablo kapasitansını nötralize eder."),
                ("Tetik (trigger) hattı", "6221–2182A gibi cihazların senkron çalışması (delta, darbe).")],
    manual="""
# Kullanım
1. Cihazı 1 saat ısıtın (sıfır ofset kararlılığı). Önce kısa devre/açık devre ile ofset kontrolü yapın.
2. Kaynak modu, aralık ve **compliance** değerini numune türüne göre ayarlayın (MTJ: ≤0.5 V; LED: akım sınırı).
3. 4-tel bağlantı; düşük direnç (<1 Ω) için delta modu kullanın.
4. NPLC: gürültü/hız dengesi (1–10). Otomatik sıfırlama (autozero) açık.
5. Tarama: önce küçük genlikte doğrusallığı test edin, sonra tam tarama. Çift yönlü tarama ile histerezis kontrolü.
6. Ölçüm sonrası çıkışı kapatın (OUTPUT OFF) ve sonra numuneyi sökün.
""",
    troubleshooting=[("Ölçüm compliance'ta takılı", "Numune açık devre veya uyum değeri düşük.", "Bağlantıları kontrol edin; compliance'ı numune güvenli sınırına kadar artırın."),
                     ("Düşük dirençte ölçüm kayıyor", "Termal EMF.", "Delta modu; bakır-bakır krimp bağlantılar; sıcaklık dengesini bekleyin."),
                     ("pA ölçümlerinde dalgalanma", "Triboelektrik kablo gürültüsü, kaçak akımlar.", "Düşük gürültülü triaks kablo, guard, kabloyu sabitleyin, ekranlı kutu.")],
    limits=["2400: ±210 V / ±1.05 A, 20 W.", "2450: ±200 V / ±1 A; 10 fA çözünürlük.", "6221: ±105 mA, 100 fA çözünürlük; 2182A: 1 nV çözünürlük.",
            "Güç sınırı: V×I aralık sınırını aşmamalı (dört kadran tablosuna bakın)."],
    safety=[">30 V çıkışlarda interlock kullanın; açık uçlara dokunmayın.", "Endüktif yüklerde (bobin) çıkışı kapatmadan önce akımı yavaşça sıfırlayın."],
    references=["Keithley 'Low Level Measurements Handbook'", "J. G. Simmons, J. Appl. Phys. 34, 1793 (1963)"],
    measurements=[iv_sweep(), delta],
))


# =============================================================================
# Lock-in yükseltici
# =============================================================================
def _bode_model(f, p, ctx):
    w = 2 * math.pi * f
    if p["circuit"].startswith("RC"):
        H = 1 / (1 + 1j * w * p["R"] * p["C"])
    else:
        L = p["L"]
        H = 1 / (1 - w**2 * L * p["C"] + 1j * w * p["R"] * p["C"])
    vin = p["Vac"]
    X, Y = (vin * H).real, (vin * H).imag
    n = p["en"] * math.sqrt(1 / (8 * p["tc"]))  # ENBW 24 dB/okt ≈ 5/(64 τ)
    X += ph.noise(ctx, n)
    Y += ph.noise(ctx, n)
    return {"X": X, "Y": Y, "Rm": math.hypot(X, Y), "theta": math.degrees(math.atan2(Y, X)),
            "dB": 20 * math.log10(max(math.hypot(X, Y) / vin, 1e-12))}


bode = Measurement(
    "bode", "Frekans tepkisi (Bode) taraması",
    "Referans osilatör frekansını tarayıp devrenin genlik ve faz tepkisini ölçer.",
    [P("fmin", "Min. frekans", 1.0, "Hz", min=1e-3, group="Tarama"), P("fmax", "Maks. frekans", 100e3, "Hz", max=5e6, group="Tarama"),
     p_points(201), P("Vac", "Sinüs çıkış genliği", 0.1, "V", min=1e-6, max=5, group="Osilatör"),
     P("tc", "Zaman sabiti τ", 0.03, "s", min=1e-5, max=3e3, group="Filtre"),
     P("slope", "Filtre eğimi", "24 dB/okt", choices=["6 dB/okt", "12 dB/okt", "18 dB/okt", "24 dB/okt"], group="Filtre"),
     P("circuit", "Test devresi", "RC alçak geçiren", choices=["RC alçak geçiren", "RLC rezonans"], group="Devre"),
     P("R", "R", 1000.0, "Ω", group="Devre"), P("C", "C", 100e-9, "F", group="Devre"), P("L", "L (RLC için)", 10e-3, "H", group="Devre"),
     P("en", "Giriş gürültüsü", 1e-6, "V/√Hz", group="Simülasyon")],
    Ch("f", "Frekans", "Hz"), [Ch("X", "X (eş fazlı)", "V"), Ch("Y", "Y (dik faz)", "V"), Ch("Rm", "R (genlik)", "V"),
                               Ch("theta", "Faz θ", "°"), Ch("dB", "Kazanç", "dB")],
    lambda p: np.logspace(math.log10(p["fmin"]), math.log10(p["fmax"]), int(p["points"])), _bode_model, None,
    lambda d, p: (f"−3 dB frekansı ≈ {d['f'][np.argmin(np.abs(d['dB'] + 3))]:.4g} Hz "
                  f"(teori RC: {1 / (2 * math.pi * p['R'] * p['C']):.4g} Hz)"),
    plot_y=["dB"])

register(Instrument(
    key="lockin", name="Lock-in Yükseltici", icon="〰️", categories=["olcum"],
    models="Stanford Research SR830 / SR860 / SR865A, Zurich Instruments MFLI / HF2LI, AMETEK 7270",
    summary="Gürültüye gömülü küçük AC sinyalleri, referans frekansında faz-duyarlı demodülasyonla ölçer (nV, fA, µrad).",
    physics=r"""
# Lock-in — Faz Duyarlı Algılama

Sinyal V_s(t) = A cos(ω_s t + φ). Lock-in iki referansla çarpar:
```
   X = LPF[ V_s · √2 cos(ω_r t) ]   = (A/√2) cos φ     (ω_r = ω_s ise)
   Y = LPF[ V_s · √2 sin(ω_r t) ]   = (A/√2) sin φ
   R = √(X² + Y²),   θ = atan2(Y, X)
```
Çarpım, ω_s − ω_r ve ω_s + ω_r frekanslarında bileşenler üretir; **alçak geçiren filtre (LPF)** sadece
fark frekansı ≈ 0'ı geçirir. Etkin bant genişliği ENBW (6 dB/okt: 1/4τ; 24 dB/okt: 5/64τ). Gürültü √ENBW ile azalır
→ τ'yu 10 kat artırmak gürültüyü √10 azaltır ama ölçüm 10 kat yavaşlar.

**Harmonik algılama (nf)**: referans nω ile çarpılarak doğrusal olmayan yanıtlar ölçülür (2f: harmonik Hall, ST-FMR,
MOKE-PEM dönmesi). **Dinamik rezerv**: sinyalin kaç katı gürültüde aşırı yük olmadan ölçüm yapılabildiği (>100 dB).

Oturma süresi: 24 dB/okt filtrede %99 için ~10τ. Tarama hızınızı buna göre seçin.
""",
    components=[("Diferansiyel ön yükselteç (A−B)", "Ortak mod gürültüsünü reddeder; giriş empedansı 10 MΩ; akım girişi (10⁶/10⁸ V/A)."),
                ("Anti-alias filtre + ADC", "Dijital lock-in'lerde 16–24 bit örnekleme."),
                ("Referans osilatör / PLL", "Dahili sinüs veya harici referansa kilitlenme (chopper, PEM)."),
                ("Karıştırıcı (mixer) ve LPF", "Dijital çarpım ve 6–24 dB/okt filtre."),
                ("Çentik (line notch) filtreleri", "50/100 Hz şebeke parazitini bastırır."),
                ("AUX çıkış/giriş", "DC gerilim ile kapı/ısıtıcı sürme veya yardımcı sinyal okuma.")],
    manual="""
# Kullanım
1. Referans: dahili (Internal) veya harici (Ext, TTL/sinüs). Harmonik numarasını seçin.
2. Giriş: A veya A−B; kuplaj AC (DC ofseti varsa), toprak: Float (toprak döngüsünü önler).
3. Hassasiyet: overload olmayacak en küçük değer; dinamik rezerv: Normal/Low noise.
4. τ ve eğim: 24 dB/okt, τ = 100 ms ile başlayın. Nokta başı bekleme ≥ 5–10τ.
5. Faz: sinyal tamamen X'te olacak şekilde 'Auto Phase' (sinyal referansa göre sabit fazdaysa).
6. Veri: X, Y, R, θ hepsini kaydedin — sonradan faz analizi yapılabilsin.
""",
    troubleshooting=[("UNLOCK uyarısı", "Harici referans kayıp/zayıf.", "Referans kablosu, TTL seviyesi, frekans aralığını kontrol edin."),
                     ("OVLD (overload)", "Hassasiyet çok küçük veya büyük gürültü.", "Hassasiyeti büyütün, dinamik rezervi artırın, AC kuplaj."),
                     ("Sinyal Y kanalında", "Faz kayması (kablo kapasitansı, numune reaktansı).", "Auto-phase veya R-θ ölçün; frekansı düşürün.")],
    limits=["SR830: 1 mHz–102 kHz; SR860: 1 mHz–500 kHz; MFLI: DC–500 kHz/5 MHz.", "Giriş gürültüsü ~6 nV/√Hz (1 kHz).",
            "Maks. giriş 1 V rms (SR830, hasar eşiği daha yüksek ama doyum)."],
    safety=["Yüksek gerilim devrelerini doğrudan girişe bağlamayın; izolasyon trafosu/bölücü kullanın."],
    references=["SRS Application Note #3: 'About Lock-In Amplifiers'", "Zurich Instruments 'Principles of lock-in detection' (2016)"],
    measurements=[bode],
))


# =============================================================================
# 4-nokta prob (levha direnci haritası)
# =============================================================================
def _fpp_model(x, p, ctx):
    r = abs(x) / (p["D"] / 2)
    t = p["t"] * (1 - p["nonuni"] / 100 * r**2)
    rho = p["rho"] * 1e-8
    Rs = rho / (t * 1e-9)
    s = p["s"]
    edge = (p["D"] / 2 - abs(x))
    CF = 1.0 if edge > 5 * s else 1 + 0.5 * math.exp(-edge / s)  # kenar düzeltmesi (yaklaşık)
    V = p["I"] * Rs * math.log(2) / math.pi / CF
    return {"Rs": V / p["I"] * math.pi / math.log(2) * CF * (1 + ph.noise(ctx, p["noise"])), "V": V, "t_est": t}


fpp_scan = Measurement(
    "rs_line", "Levha direnci çizgi taraması (wafer)",
    "Dört eşit aralıklı prob ile wafer çapı boyunca R_s ölçer, kalınlık homojenliği çıkarır.",
    [P("D", "Wafer çapı", 100.0, "mm", choices=None, group="Tarama"), p_points(41, 500),
     P("I", "Akım", 1e-3, "A", group="Elektrik"), P("s", "Prob aralığı", 1.0, "mm", group="Prob"),
     P("rho", "Film özdirenci", 20.0, "µΩ·cm", group="Numune modeli"), P("t", "Merkez kalınlık", 50.0, "nm", group="Numune modeli"),
     P("nonuni", "Kenar kalınlık düşüşü", 5.0, "%", group="Numune modeli"), p_noise(0.003)],
    Ch("x", "Konum", "mm"), [Ch("Rs", "Levha direnci", "Ω/□"), Ch("V", "Gerilim", "V"), Ch("t_est", "Kalınlık", "nm")],
    lambda p: np.linspace(-p["D"] / 2 + 3, p["D"] / 2 - 3, int(p["points"])), _fpp_model, None,
    lambda d, p: (f"R_s ortalama = {np.mean(d['Rs']):.4g} Ω/□, homojenlik (σ/ort.) = {np.std(d['Rs']) / np.mean(d['Rs']) * 100:.2f} %\n"
                  f"(max−min)/(2·ort) = {(np.ptp(d['Rs'])) / (2 * np.mean(d['Rs'])) * 100:.2f} %\n"
                  f"ρ = R_s·t → bilinen ρ ile kalınlık: t = ρ/R_s"), plot_y=["Rs"])

register(Instrument(
    key="fourpoint", name="4-Nokta Prob (levha direnci)", icon="📍", categories=["metroloji", "olcum"],
    models="Jandel RM3000, Four Dimensions 280, Signatone",
    summary="Doğrusal dört prob ile ince film levha direnci R_s ve homojenlik haritası.",
    physics=r"""
# 4-Nokta Prob — Fizik
Dış iki probdan I akımı, iç ikisinden V ölçülür. Sonsuz ince levhada, prob aralığı s ≫ t ise:
**R_s = (π / ln 2)·(V/I) ≈ 4.532·V/I**  (Ω/□).  ρ = R_s·t.
Sonlu numune boyutu ve kenar yakınlığı için geometrik düzeltme çarpanları (Smits 1958) gerekir: numune çapı/s < 40 ise CF < 4.532.
Kalın numunede (t > s/2) yarı-sonsuz hacim formülü: ρ = 2π s V/I.
Yalıtkan alt tabaka varsayılır; iletken alt tabaka (dopelenmiş Si) paralel iletim yapar — p-n bağlantısı veya oksit ile yalıtın.
""",
    components=[("Tungsten karbür prob başlığı", "Eşit aralıklı (1 mm tipik) yaylı problar; uç yarıçapı 40–500 µm, yük 10–200 g."),
                ("Sabit akım kaynağı", "1 µA–100 mA; ısınmayı önlemek için düşük akım."),
                ("Voltmetre", "Yüksek empedans (>1 GΩ)."), ("Mapping tablası", "Wafer haritalama (49 nokta SEMI standardı).")],
    manual="1. Prob başlığını temizleyin. 2. Akımı R_s aralığına göre seçin (V ≈ 1–10 mV). 3. Probu indirin, ±I ile ölçün (termal EMF iptali). 4. Kenar düzeltmesini uygulayın. 5. Yumuşak filmlerde (Au, Al) düşük yük kullanın.",
    troubleshooting=[("Değerler tutarsız", "Prob kontak direnci, film delinmesi.", "Daha düşük yük/daha büyük uç yarıçapı; I'yı ters çevirip ortalama alın."),
                     ("Çok düşük R_s", "İletken alt tabaka.", "Yalıtkan alt tabaka/oksitli Si kullanın.")],
    limits=["R_s aralığı ~1 mΩ/□ – 100 MΩ/□ (cihaza bağlı).", "Kenardan uzaklık > 4s olmalı (düzeltmesiz)."],
    safety=["Prob uçları keskin; başlığı korumalı kapağında saklayın."],
    references=["F. M. Smits, Bell Syst. Tech. J. 37, 711 (1958)", "SEMI MF84"],
    measurements=[fpp_scan],
))


# =============================================================================
# Kriyojenik prob istasyonu (C–V dahil)
# =============================================================================
def _cv_model(V, p, ctx):
    eps_ox = 3.9 * 8.854e-12
    eps_s = 11.7 * 8.854e-12
    Cox = eps_ox / (p["tox"] * 1e-9)
    Na = p["Na"] * 1e6
    Vt = ph.kB * p["T"] / ph.e
    phiF = Vt * math.log(Na / 1e16)
    Vfb = p["Vfb"]
    Wmax = math.sqrt(4 * eps_s * phiF / (ph.e * Na))
    Cmin = 1 / (1 / Cox + Wmax / eps_s)
    if V <= Vfb:
        C = Cox / (1 + 0.15 * math.exp((V - Vfb) / (3 * Vt)))
    else:
        # tükenme: C = Cox/sqrt(1 + 2Cox²(V−Vfb)/(q εs Na))
        C = Cox / math.sqrt(1 + 2 * Cox**2 * (V - Vfb) / (ph.e * eps_s * Na))
        C = max(C, Cmin)
    return {"C": C * p["A"] * 1e-12 * (1 + ph.noise(ctx, 0.002)), "Cn": C / Cox}


cv = Measurement(
    "cv", "MOS kapasitans–gerilim (C–V)",
    "Yüksek frekanslı C–V: birikim, tükenme, terslenme; oksit kalınlığı ve katkı yoğunluğu.",
    [P("Vmin", "Min. gerilim", -5.0, "V", group="Tarama"), P("Vmax", "Maks. gerilim", 5.0, "V", group="Tarama"), p_points(201),
     P("f", "Test frekansı", 1e5, "Hz", group="Ölçüm"), P("tox", "Oksit kalınlığı", 20.0, "nm", group="Numune modeli"),
     P("Na", "Alt tabaka katkısı (p-Si)", 1e16, "cm⁻³", group="Numune modeli"), P("Vfb", "Düz bant gerilimi", -0.8, "V", group="Numune modeli"),
     P("A", "Kapı alanı", 1e4, "µm²", group="Numune modeli"), P("T", "Sıcaklık", 300.0, "K", min=4, group="Ortam")],
    Ch("V", "Kapı gerilimi", "V"), [Ch("C", "Kapasitans", "F"), Ch("Cn", "C/Cox", "")],
    lambda p: np.linspace(p["Vmin"], p["Vmax"], int(p["points"])), _cv_model, None,
    lambda d, p: (f"Cmax/Cmin = {np.max(d['C']) / np.min(d['C']):.3f}\n"
                  f"Cox = εox·A/tox → tox = {3.9 * 8.854e-12 * p['A'] * 1e-12 / np.max(d['C']) * 1e9:.2f} nm (birikimden)"),
    plot_y=["Cn"])

register(Instrument(
    key="probe_station", name="Kriyojenik Prob İstasyonu", icon="🪡", categories=["olcum", "kriyo"],
    models="Lake Shore CRX-4K / CPX, Cascade Summit, MPI TS2000",
    summary="Wire bond gerektirmeden mikro-manipülatör problarla çip üzerinde DC/RF ölçümler; 4 K–475 K, isteğe bağlı mıknatıs.",
    physics=r"""
# Prob İstasyonu — Fizik
Vakum odasında numune soğuk tablaya, problar ise **termal olarak bağlanmış (heat-sunk)** kollarına monte edilir. Prob
uçları numuneye değdiğinde ısı akısı yaratır: prob kolu sıcaklığı numuneden farklıysa yerel ısınma olur → problar
ayrı ayrı soğutulur. Radyasyon kalkanı (~40 K) ve pencere ısı yükünü azaltır.

**C–V (MOS)**: Küçük AC sinyal (10–50 mV, 1 kHz–1 MHz) üzerine DC kapı gerilimi taranır.
Birikim: C = C_ox; tükenme: seri tükenme kapasitansı C_d = ε_s/W; güçlü terslenme (yüksek f): C_min sabit.
Vfb kaymasından oksit yükleri, Cmin'den katkı yoğunluğu çıkarılır.
RF problar (GSG, 40–67 GHz) ile VNA ölçümü öncesi SOLT/TRL kalibrasyonu gerekir.
""",
    components=[("Mikro-manipülatörler (XYZ)", "µm hassasiyetle prob konumlandırma; termal olarak numune tablasına bağlanmış."),
                ("DC ve RF (GSG) problar", "W, BeCu veya Pt-Ir uçlar; RF problar 50 Ω koplanar."),
                ("Kriyo soğutucu + radyasyon kalkanı", "Kapalı döngü (GM/PT) veya akışlı LHe."),
                ("Mikroskop + kamera", "Uzun çalışma mesafeli zoom optik; prob iniş kontrolü."),
                ("Vakum sistemi", "Turbo pompa, < 10⁻⁵ mbar — buz oluşumunu önler.")],
    manual="1. Numuneyi yükle, vakumla (<10⁻⁵ mbar) sonra soğut. 2. Problar havadayken XY hizala, Z'yi yavaşça indir; 'kayma' (skate) izi görünene kadar ~10–20 µm ileri. 3. Ölçüm. 4. Problar kaldırılmadan sıcaklık değiştirme (termal genleşme pad'i çizer!). 5. Isıtma → oda sıcaklığı → vakumu N2 ile kır.",
    troubleshooting=[("Prob temas direnci yüksek", "Oksitlenmiş pad, kirli uç.", "Ucu temizleme pedine sürtün; daha fazla aşırı-hareket (overtravel)."),
                     ("Soğurken problar kayıyor", "Termal büzülme.", "Problar kalkıkken soğutun; hedef sıcaklıkta yeniden konumlandırın."),
                     ("Numune üzerinde buz", "Kötü vakum veya erken havalandırma.", "Isıtmadan vakumu kırmayın; sızıntı testi.")],
    limits=["Sıcaklık 4.5–475 K (CRX-4K); prob başına ısı yükü ~mW.", "RF: 67 GHz'e kadar (prob ve kabloya bağlı)."],
    safety=["Kriyo soğutucu yüksek basınçlı He hatları; bağlantıları sistem çalışırken açmayın."],
    references=["Lake Shore CRX-4K kullanım kılavuzu", "S. M. Sze, 'Physics of Semiconductor Devices'"],
    measurements=[iv_sweep(), cv, rt_sweep(Tmin=5, Tmax=300, Tlo=4.5, Thi=475)],
))
