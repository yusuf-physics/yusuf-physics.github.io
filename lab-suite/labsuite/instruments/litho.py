"""Litografi: spin kaplayıcı, maske hizalayıcı, Heidelberg maskesiz lazer yazıcı, EBL, NanoFrazor (t-SPL)."""
import math

import numpy as np
from scipy import special, optimize

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, time_process

# rezist: (ref kalınlık nm @ ref rpm, ref rpm, ton, tipik doz, viskozite cP)
RESISTS = {"S1813 (pozitif, UV)": (1300, 4000, "+", "UV ~100–150 mJ/cm²", 20.0),
           "AZ5214E (image reversal)": (1400, 4000, "+/−", "UV ~30 mJ/cm² + IR bake", 24.0),
           "AZ1505 (ince pozitif)": (500, 4000, "+", "UV ~40 mJ/cm²", 8.0),
           "AZ nLOF 2020 (negatif, lift-off)": (2000, 3000, "−", "i-line ~60–80 mJ/cm²", 30.0),
           "ma-N 1405 (negatif)": (500, 3000, "−", "UV ~400 mJ/cm²", 10.0),
           "SU-8 2005 (negatif, kalın)": (5000, 3000, "−", "i-line ~100 mJ/cm²", 45.0),
           "PMMA A4 950K (EBL)": (200, 4000, "+", "EBL 30 kV ~400–700 µC/cm²", 10.0),
           "PMMA A2 950K (EBL)": (80, 4000, "+", "EBL 30 kV ~600 µC/cm²", 4.0),
           "ZEP520A (EBL, yüksek kontrast)": (350, 4000, "+", "EBL 30 kV ~60–100 µC/cm²", 12.0),
           "HSQ XR-1541-006 (negatif EBL)": (110, 4000, "−", "EBL 100 kV ~1000–3000 µC/cm²", 2.0),
           "ma-N 2403 (negatif EBL)": (300, 3000, "−", "EBL 30 kV ~150–250 µC/cm²", 6.0),
           "PMGI SF6 (lift-off alt katman)": (300, 4000, "undercut", "DUV / gelişirmede çözülür", 8.0),
           "PPA (NanoFrazor)": (60, 4000, "termal", "Isıl yazım (~1000 °C uç)", 3.0)}


# =============================================================================
# Spin kaplayıcı
# =============================================================================
def _spin_curve(w, p, ctx):
    h0, w0, *_ = RESISTS[p["resist"]]
    h = h0 * (w0 / w) ** 0.5 * (p["dil"] ** 1.5) * (1 + ph.noise(ctx, 0.005))
    return {"t": h, "edge": h * (1 + 0.6 * (2000 / w) ** 0.7)}


spin_curve = Measurement(
    "curve", "Kalınlık – dönüş hızı eğrisi",
    "Meyerhofer bağıntısı h ∝ ω^(−1/2): istenen kalınlık için rpm seçimi; kenar boncuğu (edge bead) tahmini.",
    [P("w0", "Min. hız", 1000.0, "rpm", min=300, group="Tarama"), P("w1", "Maks. hız", 6000.0, "rpm", max=10000, group="Tarama"), p_points(26, 300),
     P("resist", "Rezist", list(RESISTS)[0], choices=list(RESISTS), group="Rezist"),
     P("dil", "Seyreltme (katı oranı göreli)", 1.0, "", min=0.1, max=2, group="Rezist", tip="Anizol/PGMEA ile seyreltme kalınlığı ~(c)^1.5 ile düşürür.")],
    Ch("rpm", "Dönüş hızı", "rpm"), [Ch("t", "Film kalınlığı", "nm"), Ch("edge", "Kenar boncuğu kalınlığı", "nm")],
    lambda p: np.linspace(p["w0"], p["w1"], int(p["points"])), _spin_curve, None,
    lambda d, p: (lambda k: f"Log-log eğim = {k:.3f} (teori −0.5). Rezist: {p['resist']} — ton {RESISTS[p['resist']][2]}, tipik doz {RESISTS[p['resist']][3]}")(
        np.polyfit(np.log(d["rpm"]), np.log(d["t"]), 1)[0]), plot_y=["t"], kind="test")


def _spin_dyn(t, p, ctx):
    st = ctx["state"]
    st.setdefault("h", p["h0"] * 1e3)  # nm
    if t < p["t1"]:
        w = p["rpm1"]
    elif t < p["t1"] + p["ramp"]:
        w = p["rpm1"] + (p["rpm2"] - p["rpm1"]) * (t - p["t1"]) / p["ramp"]
    else:
        w = p["rpm2"]
    om = w * 2 * math.pi / 60
    eta = RESISTS[p["resist"]][4] * 1e-3 * (1 + 2 * max(0, 1 - st["h"] / (p["h0"] * 1e3)) ** 3)  # buharlaşmayla viskozite artar
    rho = 1000.0
    h = st["h"] * 1e-9
    dh = -(2 * rho * om**2 * h**3) / (3 * eta) - p["evap"] * 1e-9
    st["h"] = max(st["h"] + dh * 1e9 * p["dt"], 1.0)
    return {"rpm": w, "h": st["h"]}


spin_dyn = time_process(
    "dynamics", "Spin profili ve incelme dinamiği (Emslie–Bonner–Peck)",
    "İki basamaklı spin reçetesi; dh/dt = −(2ρω²h³)/(3η) − E (merkezkaç akışı + buharlaşma).",
    [P("resist", "Rezist", list(RESISTS)[0], choices=list(RESISTS), group="Rezist"),
     P("h0", "Başlangıç ıslak film", 20.0, "µm", group="Rezist"), P("rpm1", "Yayma hızı", 500.0, "rpm", group="Reçete"),
     P("t1", "Yayma süresi", 5.0, "s", group="Reçete"), P("ramp", "Rampa süresi", 1.0, "s", group="Reçete"),
     P("rpm2", "Ana hız", 4000.0, "rpm", group="Reçete"), P("evap", "Buharlaşma hızı", 40.0, "nm/s", group="Rezist"),
     P("duration", "Toplam süre", 45.0, "s", group="Zamanlama"), P("dt", "Adım", 0.01, "s", group="Zamanlama")],
    [Ch("rpm", "Dönüş hızı", "rpm"), Ch("h", "Film kalınlığı", "nm")], _spin_dyn,
    analyze=lambda d, p: f"Son kalınlık ≈ {d['h'][-1]:.0f} nm (bu basit model; gerçek değer için üretici eğrisi/elipsometre). Önerilen: soft-bake (ör. S1813 115 °C 60 s).",
    plot_y=["h"])

register(Instrument(
    key="spincoater", name="Spin Kaplayıcı + Hotplate", icon="💿", categories=["litografi"],
    models="Laurell WS-650, SPS Polos, Süss MicroTec Delta; hotplate (Harry Gestigkeit, Brewer)",
    summary="Fotorezist/EBL rezistlerini nm hassasiyetinde homojen ince film olarak kaplama; ön/son pişirme.",
    physics=r"""
# Spin Kaplama — Fizik
Newtonyen sıvı, dönen diskte merkezkaç kuvveti ile viskoz kayma arasındaki dengeyle incelir (Emslie, Bonner, Peck 1958):
```
   ∂h/∂t = −(2ρω²/3η)·h³  − E(t)
```
Başlangıçta akış baskındır, sonra çözücü buharlaşması viskoziteyi artırıp filmi "dondurur". Sonuç ampirik **h_f = k·ω^{−1/2}** (Meyerhofer 1978; k: katı oranı ve viskoziteye bağlı).
- **Kenar boncuğu (edge bead)**: yüzey gerilimi nedeniyle kenarda kalınlaşma → yakın temaslı maske hizalamada boşluk hatası. EBR (aseton/özel çözücü) ile temizlenir.
- **Çizgiler (striations)**: Marangoni akışı (buharlaşma kaynaklı yüzey gerilimi gradyanı).
- **Soft bake**: çözücüyü uzaklaştırır (DNQ rezistlerde ~%5 kalır); fazla pişirme DNQ'yu bozar (duyarlılık düşer).
- **Yapışma**: HMDS buhar astarı (Si–OH → Si–O–Si(CH3)3, hidrofobik yüzey) veya TI Prime.
""",
    components=[("Vakum chuck", "Numuneyi tutar; küçük numuneler için adaptör."), ("Motor + kontrolcü", "0–10.000 rpm, programlanabilir rampa."),
                ("Kapak ve egzoz", "Çözücü buharları ve sıçrama."), ("Hotplate (±1 °C)", "Pişirme; temaslı/yakınlık pişirme."), ("HMDS fırını/buhar astarı", "Yapışma.")],
    manual="1. Numuneyi temizleyin (aseton → IPA → N2; dehidrasyon pişirmesi 180 °C 5 dk). 2. HMDS (gerekirse). 3. Chuck'a ortalayın, vakumu açın. 4. Rezisti statik/dinamik dağıtın (kabarcıksız). 5. Reçeteyi çalıştırın. 6. EBR. 7. Soft-bake (rezist datasheet'i). 8. Kalınlığı elipsometre/profilometre ile doğrulayın.",
    troubleshooting=[("Kuyruklu yıldız (comet) kusurları", "Partikül.", "Filtreli rezist, temiz ortam, numune temizliği."),
                     ("Kaplanmamış bölgeler", "Az rezist, kötü ıslanma.", "Daha fazla rezist, HMDS, dinamik dağıtım."),
                     ("Kalın kenar", "Edge bead.", "EBR veya yüksek hızlı son adım."), ("Kalınlık tutarsız", "Rezist yaşlanması/sıcaklık.", "Rezisti oda sıcaklığına getirin, raf ömrünü kontrol edin.")],
    limits=["Hız ~100–10.000 rpm.", "Kare numunelerde köşe kalınlaşması; < 5×5 mm numunelerde homojenlik sınırlı."],
    safety=["Çözücü buharı: çeker ocak/egzoz altında çalışın.", "Dönen chuck: kapak kapalı olmadan başlatmayın."],
    references=["A. G. Emslie et al., J. Appl. Phys. 29, 858 (1958)", "D. Meyerhofer, J. Appl. Phys. 49, 3993 (1978)", "MicroChemicals 'Spin-coating of Photoresists'"],
    measurements=[spin_curve, spin_dyn],
))


# =============================================================================
# Maske hizalayıcı
# =============================================================================
def _contrast(D, p, ctx):
    D0, g = p["D0"], p["gamma"]
    D1 = D0 * 10 ** (1 / g)
    if p["tone"] == "Pozitif":
        r = 1.0 if D <= D0 else max(0.0, 1 - g * math.log10(D / D0))
    else:
        r = 0.0 if D <= D0 else min(1.0, g * math.log10(D / D0))
    r = r * (1 - 0.03 * (p["tone"] == "Pozitif") * min(D / D1, 1))  # karanlık erozyon
    return {"rn": max(r + ph.noise(ctx, 0.005), 0), "logD": math.log10(D)}


def _contrast_an(d, p):
    D, r = d["D"], d["rn"]
    m = (r > 0.1) & (r < 0.9)
    if m.sum() < 3:
        return "Geçiş bölgesinde yeterli nokta yok."
    s, c, r2 = linfit(np.log10(D[m]), r[m])
    g = abs(s)
    if p["tone"] == "Pozitif":
        Dcl = 10 ** ((0 - c) / s)
        return f"Kontrast γ = 1/log10(D_clear/D0) = {g:.2f}; temizleme dozu D_clear ≈ {Dcl:.1f} mJ/cm² (R²={r2:.3f}). Proses dozunu ~1.1–1.3×D_clear seçin."
    Dgel = 10 ** ((1 - c) / s)
    return f"Kontrast γ = {g:.2f}; tam kalınlık (jel) dozu ≈ {Dgel:.1f} mJ/cm²."


ma_contrast = Measurement(
    "contrast", "Kontrast eğrisi (doz testi)",
    "Farklı dozlarda pozlanan pedlerde geliştirme sonrası kalan kalınlık; D0, D_clear ve kontrast γ.",
    [P("D_a", "Min. doz", 10.0, "mJ/cm²", group="Tarama"), P("D_b", "Maks. doz", 500.0, "mJ/cm²", group="Tarama"), p_points(25, 300),
     P("I", "Lamba şiddeti (365 nm)", 15.0, "mW/cm²", group="Lamba", tip="Doz = şiddet × süre. Lamba şiddetini haftalık ölçün (UV metre)."),
     P("tone", "Rezist tonu", "Pozitif", choices=["Pozitif", "Negatif"], group="Rezist"),
     P("D0", "Eşik doz D0", 40.0, "mJ/cm²", group="Rezist modeli"), P("gamma", "Kontrast γ", 2.5, "", group="Rezist modeli")],
    Ch("D", "Doz", "mJ/cm²"), [Ch("rn", "Kalan kalınlık (normalize)", ""), Ch("logD", "log10 doz", "")],
    lambda p: np.geomspace(p["D_a"], p["D_b"], int(p["points"])), _contrast, None, _contrast_an, plot_y=["rn"], kind="test")


def _fresnel_edge(x, p, ctx):
    """Yakınlık baskısında yarık (genişlik W) altındaki şiddet: Fresnel integralleri."""
    lam = p["lam"] * 1e-3
    g = p["gap"] + p["t_res"] / 2
    W = p["W"]
    s = math.sqrt(2 / (lam * max(g, 1e-4)))
    u1, u2 = s * (x + W / 2), s * (x - W / 2)
    S1, C1 = special.fresnel(u1)
    S2, C2 = special.fresnel(u2)
    I = 0.5 * ((C1 - C2) ** 2 + (S1 - S2) ** 2)
    return {"I": I}


def _fresnel_an(d, p):
    x, I = d["x"], d["I"]
    thr = p["thr"]
    m = I > thr
    w = x[m].max() - x[m].min() if m.any() else 0
    bmin = 1.5 * math.sqrt(p["lam"] * 1e-3 * (p["gap"] + p["t_res"] / 2))
    return (f"Eşik {thr} şiddet seviyesinde basılan çizgi genişliği = {w:.3f} µm (maske {p['W']} µm)\n"
            f"Yakınlık çözünürlük sınırı b_min ≈ 1.5·√(λ(g + t/2)) = {bmin:.2f} µm\n"
            "Vakum/sert temas (g→0) en iyi çözünürlüğü verir ama maske kirlenir; boşluk arttıkça kenar saçakları (Fresnel) büyür.")


ma_fresnel = Measurement(
    "fresnel", "Yakınlık baskısı kırınım profili (Fresnel)",
    "Maskedeki yarığın altında, maske–rezist boşluğu g'de oluşan şiddet dağılımı (Fresnel kırınımı).",
    [P("xr", "Hesap aralığı ±", 6.0, "µm", group="Tarama"), p_points(601), P("W", "Maske yarık genişliği", 4.0, "µm", group="Maske"),
     P("gap", "Maske–rezist boşluğu g", 5.0, "µm", min=0, max=200, group="Pozlama", tip="Sert temas ~0–1 µm, yumuşak temas ~2–5 µm, yakınlık 10–50 µm"),
     P("lam", "Dalga boyu", 365.0, "nm", choices=[365.0, 405.0, 436.0, 248.0], group="Pozlama"),
     P("t_res", "Rezist kalınlığı", 1.3, "µm", group="Pozlama"), P("thr", "Pozlama eşiği (göreli şiddet)", 0.5, "", group="Rezist modeli")],
    Ch("x", "Konum", "µm"), [Ch("I", "Göreli şiddet", "")],
    lambda p: np.linspace(-p["xr"], p["xr"], int(p["points"])), _fresnel_edge, None, _fresnel_an, plot_y=["I"], kind="test")


def _ma_res(g, p, ctx):
    return {"bmin": 1.5 * math.sqrt(p["lam"] * 1e-3 * (g + p["t_res"] / 2))}


ma_res = Measurement(
    "resolution", "Çözünürlük – boşluk ilişkisi",
    "b_min = 1.5·√(λ(g + t/2)) — temas modlarının karşılaştırılması.",
    [P("g0", "Min. boşluk", 0.0, "µm", group="Tarama"), P("g1", "Maks. boşluk", 50.0, "µm", group="Tarama"), p_points(51),
     P("lam", "Dalga boyu", 365.0, "nm", group="Pozlama"), P("t_res", "Rezist kalınlığı", 1.3, "µm", group="Pozlama")],
    Ch("gap", "Boşluk", "µm"), [Ch("bmin", "En küçük periyodun yarısı", "µm")],
    lambda p: np.linspace(p["g0"], p["g1"], int(p["points"])), _ma_res, None,
    lambda d, p: f"Vakum temas: {d['bmin'][0]:.2f} µm; 20 µm yakınlık: {np.interp(20, d['gap'], d['bmin']):.2f} µm", plot_y=["bmin"], kind="test")

register(Instrument(
    key="mask_aligner", name="Maske Hizalayıcı (UV kontakt/yakınlık litografi)", icon="🖼️", categories=["litografi"],
    models="Süss MicroTec MA6/BA6, MJB4, EVG 610/620; Hg ark lamba (i-line 365 nm, h 405, g 436) veya UV-LED",
    summary="Krom maskedeki deseni UV ile rezist kaplı numuneye 1:1 aktarır; arka yüz hizalama, temas/yakınlık modları, ~1 µm çözünürlük.",
    physics=r"""
# Maske Hizalayıcı — Fizik

## 1. Işık kaynağı ve optik
Hg kısa ark lambası (350–1000 W) i (365), h (405), g (436 nm) çizgileri; elipsoid ayna + **sinek gözü (fly's eye) integratör** ile homojen (±%2–5) ve kollimasyonlu ışık.
Kollimasyon açısı (yarı açı ~1.5–3°) kenar keskinliğini etkiler. Şiddet (mW/cm²) UV metre ile CI (sabit şiddet) veya CP (sabit güç) modunda tutulur.

## 2. Pozlama modları ve kırınım
- **Sert/vakum temas**: maske ve rezist arasında hava yok → çözünürlük ~0.5–1 µm; maske aşınması ve kontaminasyon riski.
- **Yumuşak temas**: hafif basınç, g ~ birkaç µm.
- **Yakınlık (proximity)**: g = 10–50 µm, maske korunur; **Fresnel kırınımı**: b_min ≈ 1.5√(λ(g + t/2)).
Fresnel sayısı N_F = W²/(λg) ≫ 1 ise geometrik gölge; ~1 ise kenar saçakları ve köşe yuvarlanması.

## 3. Fotorezist kimyası
- **Pozitif DNQ/novolak** (S1813, AZ1505): UV ile DNQ → indenketen → karboksilik asit (Wolff yeniden düzenlenmesi) → bazik geliştiricide (TMAH, %2.38) çözünür.
- **Negatif** (nLOF, SU-8): ışık çapraz bağlanmayı (PEB ile) başlatır; pozlanan bölge kalır. nLOF negatif eğimli (undercut) profille **lift-off** için idealdir.
- **Image reversal** (AZ5214E): pozlama → reversal bake → flood → ters ton + undercut.
- **Duyarlılık ve kontrast**: kalan kalınlık–log(doz) eğrisinin eğimi γ = 1/log10(D1/D0). Yüksek γ → dik yan duvarlar.
- **Duran dalgalar**: yansıtıcı alt tabakada rezistte λ/(2n) periyotlu girişim → yan duvar dalgalanması; PEB veya BARC ile azalır.

## 4. Hizalama
Bölünmüş alan (split-field) mikroskobuyla maske ve numune işaretleri hizalanır (doğruluk ~±0.5–1 µm). Arka yüz hizalama (BSA) için alttan IR/görünür kameralar.
WEC (wedge error compensation): maske–numune paralelliği; düzgün olmayan numunelerde sorun.
""",
    components=[("Hg ark lamba + güç kaynağı (CI/CP)", "UV kaynağı; lamba ömrü ~1000–2000 saat; ateşleme yüksek gerilim."),
                ("Kollimasyon optiği + sinek gözü", "Homojen ve paralel ışın."), ("Maske tutucu (vakum)", "Krom/cam veya kuvars maske."),
                ("Numune chuck + WEC", "Paralellik ve temas basıncı."), ("Hizalama mikroskobu (split-field) + XYθ tablası", "Katmanlar arası hizalama."),
                ("UV filtreler (i-line, g-line)", "Dalga boyu seçimi."), ("Azot/vakum kontrolü", "Temas modları.")],
    manual=r"""
# MA6 — Kullanım
1. Lambayı açın, 15 dk dengelenme; şiddeti UV metreyle ölçün (ör. 365 nm'de mW/cm²). **Doz = şiddet × süre**.
2. Maskeyi (krom yüz aşağı) maske tutucuya yerleştirin, vakumla sabitleyin; maske temiz mi (aseton/IPA veya maske temizleyici)?
3. Numuneyi chuck'a koyun; mod seçin (soft/hard/vacuum/proximity), boşluk değerini girin.
4. WEC → hizalama boşluğu → işaretleri hizalayın → temas → pozlama.
5. Geliştirme (ör. MF-319, 40–60 s), DI su durulama, N2. Mikroskopta kontrol; gerekiyorsa O2 plazma descum (10–30 s).
6. Doz bilinmiyorsa: **Kontrast eğrisi** veya doz merdiveni testi.
""",
    troubleshooting=[("Desen bulanık/kenarlar geniş", "Boşluk büyük (edge bead, partikül), yanlış odak/temas.", "EBR, temiz numune, vakum temas."),
                     ("Desen açılmıyor (pozitif)", "Az doz, aşırı soft bake, eski geliştirici.", "Doz testi; pişirme sıcaklığı/süresi; taze geliştirici."),
                     ("Desen soyuluyor", "Kötü yapışma.", "Dehidrasyon pişirmesi + HMDS."),
                     ("Maskeye rezist yapıştı", "Soft bake yetersiz, sert temas.", "Soft bake'i tamamlayın; maskeyi temizleyin; yumuşak temas."),
                     ("Şiddet zamanla düştü", "Lamba yaşlanması.", "Lambayı değiştirin; CI modunu kullanın.")],
    limits=["Çözünürlük ~0.5–1 µm (vakum temas), ~2–5 µm (yakınlık).", "Hizalama doğruluğu ~±0.5–1 µm.", "Lamba gücü 350–1000 W; maske 4–7 inç."],
    safety=["UV ışık: UV koruyucu gözlük/siperlik, cilt.", "Hg lamba: yüksek basınç (patlama riski), soğumadan sökmeyin; kırılırsa Hg buharı — protokol.",
            "Lamba ateşleme yüksek gerilim (~kV).", "Geliştirici (TMAH) toksik: eldiven, gözlük."],
    maintenance=["Haftalık şiddet ve homojenlik ölçümü.", "Lamba saat takibi.", "Maske ve chuck temizliği."],
    references=["C. Mack, 'Fundamental Principles of Optical Lithography' (Wiley, 2007)", "MicroChemicals Technical Notes (lithography basics)", "Süss MA6 Operator Manual"],
    measurements=[ma_contrast, ma_fresnel, ma_res],
))


# =============================================================================
# Heidelberg maskesiz lazer yazıcı (MLA150 / DWL 66+)
# =============================================================================
def _dlw_cd(D, p, ctx):
    W0 = p["W"]
    blur = 0.5 * p["spot"] * math.sqrt(1 + (p["defocus"] / p["dof"]) ** 2)
    # Gauss demet kenarı: genişlik = W + 2·σ·√(2 ln(D/Dth)) (eşik modeli)
    s = blur / 2.355 * 2.355 / 2
    x = math.log(max(D / p["Dth"], 1e-6))
    w = W0 + (2 * s * math.copysign(math.sqrt(2 * abs(x)), x) if p["tone"] == "Pozitif" else -2 * s * math.copysign(math.sqrt(2 * abs(x)), x))
    return {"CD": max(w + ph.noise(ctx, 0.02), 0), "bias": w - W0}


def _dlw_an(d, p):
    D, cd = d["D"], d["CD"]
    k = int(np.argmin(np.abs(cd - p["W"])))
    return (f"Hedef CD = {p['W']} µm için 'doza-göre-boyut' (dose-to-size) ≈ {D[k]:.0f} mJ/cm²  (defokus {p['defocus']} µm)\n"
            f"Doz enlemi: ±%10 doz → CD değişimi ≈ {abs(np.interp(D[k] * 1.1, D, cd) - np.interp(D[k] * 0.9, D, cd)) / 2 * 1000:.0f} nm\n"
            "Gerçek doz-odak matrisi için: 'Parametre döngüsü' ile defokus'u -2…+2 tarayın (Bossung eğrileri).")


dlw_dose = Measurement(
    "dose_focus", "Doz–odak testi (CD vs doz, Bossung)",
    "Lazer dozu (ve odak) taranır; geliştirilen çizgi genişliği (CD) ölçülür → doza-göre-boyut, proses penceresi.",
    [P("D0", "Min. doz", 50.0, "mJ/cm²", group="Tarama"), P("D1", "Maks. doz", 300.0, "mJ/cm²", group="Tarama"), p_points(26, 300),
     P("W", "Tasarım çizgi genişliği", 2.0, "µm", group="Tasarım"), P("tone", "Rezist tonu", "Pozitif", choices=["Pozitif", "Negatif"], group="Rezist"),
     P("Dth", "Eşik doz", 110.0, "mJ/cm²", group="Rezist modeli"),
     P("spot", "Spot boyutu (FWHM)", 0.9, "µm", group="Optik", tip="MLA150: ~1 µm min. yapı; DWL 66+ yazım kafasına göre 0.3–4 µm"),
     P("defocus", "Defokus", 0.0, "µm", group="Optik"), P("dof", "Odak derinliği", 1.5, "µm", group="Optik"),
     P("lam", "Dalga boyu", 405.0, "nm", choices=[375.0, 405.0], group="Optik")],
    Ch("D", "Doz", "mJ/cm²"), [Ch("CD", "Geliştirilen CD", "µm"), Ch("bias", "CD sapması", "µm")],
    lambda p: np.linspace(p["D0"], p["D1"], int(p["points"])), _dlw_cd, None, _dlw_an, plot_y=["CD"], kind="test")


def _dlw_time(A, p, ctx):
    speed = {"MLA150 (yüksek çözünürlük, 1 µm)": 50.0, "MLA150 (hızlı, 3 µm)": 300.0, "DWL 66+ Kafa II (0.6 µm)": 10.0,
             "DWL 66+ Kafa IV (1 µm)": 30.0, "DWL 66+ Kafa V (2 µm)": 80.0}[p["mode"]]  # mm²/dk
    return {"tmin": A / speed + p["overhead"], "speed": speed}


dlw_time = Measurement(
    "write_time", "Yazım süresi tahmini",
    "Yazım alanı ve yazım moduna göre süre (MLA: uzaysal ışık modülatörü DMD; DWL: tarama polygon/AOD).",
    [P("A0", "Min. alan", 1.0, "mm²", group="Tarama"), P("A1", "Maks. alan", 2000.0, "mm²", group="Tarama"), p_points(50),
     P("mode", "Yazım modu", "MLA150 (yüksek çözünürlük, 1 µm)",
       choices=["MLA150 (yüksek çözünürlük, 1 µm)", "MLA150 (hızlı, 3 µm)", "DWL 66+ Kafa II (0.6 µm)", "DWL 66+ Kafa IV (1 µm)", "DWL 66+ Kafa V (2 µm)"], group="Optik"),
     P("overhead", "Hizalama/odak ek süresi", 3.0, "dk", group="Optik")],
    Ch("A", "Yazım alanı", "mm²"), [Ch("tmin", "Süre", "dk"), Ch("speed", "Yazım hızı", "mm²/dk")],
    lambda p: np.geomspace(p["A0"], p["A1"], int(p["points"])), _dlw_time, None,
    lambda d, p: f"10×10 mm² ≈ {np.interp(100, d['A'], d['tmin']):.1f} dk, 4 inç wafer (~7850 mm²) ≈ {7850 / d['speed'][0] + p['overhead']:.0f} dk  [{p['mode']}]",
    plot_y=["tmin"], kind="test")

register(Instrument(
    key="heidelberg", name="Heidelberg Maskesiz Lazer Yazıcı (MLA150 / DWL 66+)", icon="🖊️", categories=["litografi"],
    models="Heidelberg Instruments MLA150, MLA100, DWL 66+, µPG 101, VPG+",
    summary="Maske kullanmadan CAD (GDSII/DXF) dosyasından doğrudan lazerle desen yazma; hızlı prototipleme, katman hizalama, gri-ton litografi; maske üretimi.",
    physics=r"""
# Maskesiz Lazer Litografi — Fizik
- **MLA (Maskless Aligner)**: 375/405 nm diyot lazer, **DMD (dijital mikro-ayna dizisi)** ile her "çekimde" bir görüntü projekte edilir; tabla sürekli hareket eder (scrolling). Çözünürlük ~1 µm; çok hızlı (dakikada yüzlerce mm²).
- **DWL (Direct Write Laser)**: odaklanmış lazer noktası akusto-optik modülatör (AOM) ile modüle edilip polygon ayna/AOD ile taranır; değiştirilebilir yazım kafaları (spot 0.3–4 µm, adres ızgarası 5–100 nm).
- **Çözünürlük**: Rayleigh R = k1 λ/NA, odak derinliği DOF = k2 λ/NA². Yüksek NA → küçük spot, kısa DOF → **otomatik odak** (pnömatik veya optik) kritik.
- **Doz**: E = P·t/A; Gauss spot ve eşik modelinde basılan CD = W + 2σ√(2 ln(D/D_th)) → doza-göre-boyut ve proses penceresi (Bossung eğrileri).
- **Gri-ton (grayscale)**: doz piksel piksel 128–1000 seviyede değiştirilir → kalınlığa kontrollü 3B rezist profilleri (mikro-lensler, kırınımlı optik).
- **Hizalama**: kamera ile işaret tanıma; katmanlar arası ~±250–500 nm.
- **Dönüşüm**: GDSII → çok köşeli (polygon) → piksel (rasterization); veri hazırlığı ("conversion") süresi büyük tasarımlarda önemli.
""",
    components=[("Diyot lazer (375/405 nm)", "Uzun ömür, kararlı güç; bazı modellerde 365 nm."), ("DMD / AOM + tarama optiği", "Desen modülasyonu."),
                ("Değiştirilebilir yazım kafaları (DWL)", "Spot/hız dengesi."), ("Hava yataklı interferometrik XY tabla", "nm konumlandırma; sıcaklık kontrollü kabin (±0.1 °C)."),
                ("Otomatik odak (pnömatik/optik)", "Yüzey takibi."), ("Hizalama kameraları", "Çok katmanlı işlem."), ("Exposure Wizard / yazılım", "GDSII dönüştürme, doz, hizalama.")],
    manual="1. GDSII/DXF tasarımı hazırlayın (katmanlar, ton/invert ayarı). 2. Dönüştürme (conversion). 3. Numuneyi yükleyin, vakum. 4. Otomatik odak (kenardan uzak bir noktada). 5. Çok katmanlıda hizalama işaretlerini bulun. 6. Doz/defokus (ilk kez: doz–odak matrisi). 7. Yazım. 8. Geliştirme ve inceleme.",
    troubleshooting=[("Desen bulanık / değişken CD", "Odak kaybı (numune eğik/kenar), DOF dışında.", "Odak noktası seçimi; numuneyi düzleştirin; pnömatik odak için yeterli düz alan."),
                     ("Dikiş (stitching) çizgileri", "Doz homojensizliği, kalibrasyon.", "Sistem kalibrasyonu; çoklu geçiş (multi-pass)."),
                     ("Desen ters (karanlık/aydınlık)", "Invert ayarı.", "Tasarım tonunu kontrol edin."), ("Hizalama kayması", "İşaret tanıma hatası, sıcaklık.", "Kontrastlı işaretler; kabin sıcaklığı.")],
    limits=["MLA150: min. yapı ~0.6–1 µm, hizalama ±500 nm; DWL 66+: ~0.3 µm (Kafa I).", "Numune: 5×5 mm – 9 inç; kalınlık ≤ ~12 mm.", "Rezist uyumluluğu: 375/405 nm duyarlı rezistler."],
    safety=["Sınıf 1 kapalı sistem; servis modunda lazer güvenliği.", "Rezist/geliştirici kimyasalları."],
    references=["Heidelberg Instruments MLA150 / DWL 66+ kullanıcı kılavuzları", "C. Mack, 'Fundamental Principles of Optical Lithography'"],
    measurements=[dlw_dose, dlw_time],
))


# =============================================================================
# EBL
# =============================================================================
def _psf_line_energy(x, W, alpha, beta, eta):
    """Sonsuz uzun W genişlikli çizgi için çift-Gauss PSF konvolüsyonu (1B): E(x)."""
    def g(s):
        return 0.5 * (special.erf((x + W / 2) / s) - special.erf((x - W / 2) / s))
    return (g(alpha) + eta * g(beta)) / (1 + eta)


def _ebl_dose(D, p, ctx):
    W = p["W"] / 1000  # µm
    a, b, eta = p["alpha"] / 1000, p["beta"], p["eta"]
    # komşu çizgiler (ızgara) arka saçılma katkısı
    pitch = p["pitch"] / 1000
    xs = np.linspace(-W, W, 801)
    E = _psf_line_energy(xs, W, a, b, eta)
    if pitch > 0:
        for k in range(1, 40):
            E += _psf_line_energy(xs - k * pitch, W, a, b, eta) + _psf_line_energy(xs + k * pitch, W, a, b, eta)
    E = E * D
    m = E >= p["Dth"]
    w = (xs[m].max() - xs[m].min()) * 1000 if m.any() else 0.0
    return {"CD": w + ph.noise(ctx, 1.0) if w > 0 else 0.0, "Emax": float(E.max())}


def _ebl_an(d, p):
    D, cd = d["D"], d["CD"]
    ok = cd > 0
    if not ok.any():
        return "Hiçbir doz eşiği aşmadı."
    k = int(np.argmin(np.abs(np.where(ok, cd, 1e9) - p["W"])))
    t = D[k] * 1e-6 * p["area"] * 1e-2 / (p["I"] * 1e-9) / 60  # dk (area mm² → cm²: ×1e-2)
    return (f"Doza-göre-boyut ({p['W']} nm hedef): ≈ {D[k]:.0f} µC/cm²; bu dozda {p['area']} mm² yazım ≈ {t:.1f} dk @ {p['I']} nA\n"
            f"Yakınlık etkisi: η = {p['eta']} (arka saçılma/ileri saçılma enerji oranı), β = {p['beta']} µm → yoğun desenlerde PEC (yakınlık düzeltmesi) şart.\n"
            "Yazım süresi t = D·A/I; atım frekansı (dwell) sınırı: f = I/(D·s²) ≤ maks. desen üreteci hızı.")


ebl_dose = Measurement(
    "dose", "Doz testi + yakınlık etkisi (çift-Gauss PSF)",
    "Çizgi dizileri farklı dozlarla yazılır; ileri (α) ve geri saçılma (β, η) enerji dağılımı ile geliştirilen çizgi genişliği.",
    [P("D0", "Min. doz", 100.0, "µC/cm²", group="Tarama"), P("D1", "Maks. doz", 1200.0, "µC/cm²", group="Tarama"), p_points(23, 200),
     P("W", "Tasarım çizgi genişliği", 100.0, "nm", group="Tasarım"), P("pitch", "Periyot (0 = izole çizgi)", 300.0, "nm", group="Tasarım"),
     P("kV", "Hızlandırma gerilimi", 30.0, "kV", choices=[10.0, 20.0, 30.0, 50.0, 100.0], group="Demet"),
     P("I", "Demet akımı", 0.5, "nA", min=0.001, max=100, group="Demet"), P("area", "Yazım alanı", 1.0, "mm²", group="Demet"),
     P("alpha", "İleri saçılma α", 15.0, "nm", group="PSF modeli", tip="Rezist kalınlığı ve demet çapına bağlı; ince rezist/yüksek kV → küçük α"),
     P("beta", "Geri saçılma β", 3.0, "µm", group="PSF modeli", tip="Si @30 kV ≈ 2–3 µm, @100 kV ≈ 30 µm"),
     P("eta", "η (geri/ileri oranı)", 0.7, "", group="PSF modeli"), P("Dth", "Rezist eşik dozu (efektif)", 300.0, "µC/cm²", group="Rezist modeli")],
    Ch("D", "Doz", "µC/cm²"), [Ch("CD", "Geliştirilen çizgi genişliği", "nm"), Ch("Emax", "Tepe enerji (göreli doz)", "µC/cm²")],
    lambda p: np.linspace(p["D0"], p["D1"], int(p["points"])), _ebl_dose, None, _ebl_an, plot_y=["CD"], kind="test", point_delay=0.01)


def _ebl_prox(x, p, ctx):
    W, pitch = p["W"] / 1000, p["pitch"] / 1000
    a, b, eta = p["alpha"] / 1000, p["beta"], p["eta"]
    E = 0.0
    for k in range(-int(p["nlines"]) // 2, int(p["nlines"]) // 2 + 1):
        E += _psf_line_energy(np.array([x - k * pitch]), W, a, b, eta)[0]
    return {"E": E * p["D"], "thr": p["Dth"]}


ebl_prox = Measurement(
    "proximity", "Yakınlık etkisi: ızgara enerji profili",
    "Sonlu sayıda çizgiden oluşan ızgarada biriktirilen enerji — kenar çizgileri ortadakilerden az doz alır.",
    [P("x0", "Aralık ±", 3.0, "µm", group="Tarama"), p_points(1201, 10000), P("W", "Çizgi genişliği", 100.0, "nm", group="Tasarım"),
     P("pitch", "Periyot", 300.0, "nm", group="Tasarım"), P("nlines", "Çizgi sayısı", 11, "", min=1, max=201, group="Tasarım"),
     P("D", "Doz", 500.0, "µC/cm²", group="Demet"), P("alpha", "α", 15.0, "nm", group="PSF modeli"), P("beta", "β", 3.0, "µm", group="PSF modeli"),
     P("eta", "η", 0.7, "", group="PSF modeli"), P("Dth", "Eşik", 300.0, "µC/cm²", group="Rezist modeli")],
    Ch("x", "Konum", "µm"), [Ch("E", "Biriken enerji (efektif doz)", "µC/cm²"), Ch("thr", "Eşik", "µC/cm²")],
    lambda p: np.linspace(-p["x0"], p["x0"], int(p["points"])), _ebl_prox, None,
    lambda d, p: "Kenar ve merkez çizgiler arasındaki tepe enerji farkı yakınlık etkisinin büyüklüğüdür; PEC yazılımı (BEAMER, Raith NanoPECS) dozu şekil başına düzeltir.",
    plot_y=["E", "thr"], kind="test")

register(Instrument(
    key="ebl", name="Elektron Demeti Litografisi (EBL)", icon="🎯", categories=["litografi"],
    models="Raith EBPG5200 / eLINE Plus / Voyager, JEOL JBX-8100FS, Elionix ELS-G100/F125, Zeiss SEM + Raith Elphy",
    summary="Odaklanmış elektron demetiyle rezistte < 10 nm çözünürlükte maskesiz desen yazımı: nanoteller, Hall barları, qubit Josephson eklemleri, plasmonik yapılar.",
    physics=r"""
# EBL — Fizik

## 1. Demet ve kolon
Schottky FEG + elektromanyetik lensler; spot ~2–10 nm. Demet akımı (pA–100 nA) ile spot boyutu arasında ödünleşim (küresel/renk aberasyonu ve uzay yükü).
**Yazım alanı (write field)** içinde demet elektrostatik/manyetik saptırılır (ör. 100 µm–1 mm); alanlar arasında tabla hareket eder → **dikiş (stitching)** hatası (lazer interferometrik tabla ile ~10–20 nm).
Hız: desen üreteci (pattern generator) frekansı 20–100 MHz; **dwell time** t = D·s²/I.

## 2. Elektron–rezist etkileşimi
- **İleri saçılma** (rezist içinde küçük açılı) demet genişler: α ≈ 0.9 (R_t/V)^{1.5}·t (rezist kalınlığı t).
- **Geri saçılma**: alt tabakadan büyük açıyla geri dönen elektronlar µm mesafede rezisti pozlar (β ~ 1–30 µm). **Çift-Gauss PSF**:
```
   f(r) = 1/(π(1+η)) · [ (1/α²) e^{−r²/α²} + (η/β²) e^{−r²/β²} ]
```
  η: geri saçılan enerji oranı (Si ~0.5–0.8, Au/Pt alt tabaka > 1!). **Yakınlık etkisi**: yoğun desenler daha çok doz alır → PEC ile düzeltme.
- **İkincil elektronlar** (< 50 eV) rezist kimyasını tetikler; nihai çözünürlük ~5–10 nm.
- **Yüklenme**: yalıtkan alt tabakada demet sapar → iletken polimer (Espacer, AR-PC 5090) veya ince Al/Cr üst kaplama.

## 3. Rezistler
- **PMMA** (pozitif, ana zincir kopması): yüksek çözünürlük, düşük duyarlılık (~500 µC/cm² @30 kV), MIBK:IPA 1:3 geliştirici. İki katmanlı PMMA/MMA → undercut lift-off.
- **ZEP520A**: yüksek duyarlılık ve kuru aşındırma direnci.
- **HSQ** (negatif, inorganik SiOx'e dönüşür): < 10 nm çizgiler, TMAH ile geliştirme.
- Duyarlılık kV ile ters orantılıdır (yüksek kV'de elektron rezistte daha az enerji bırakır), ama yüksek kV daha az ileri saçılma ve daha geniş (seyreltik) geri saçılma verir.

## 4. Josephson eklemleri (qubit) için
Dolan köprüsü veya Manhattan tipi desen, iki katmanlı (MMA/PMMA) rezistte asılı köprü → açılı Al buharlaştırma (bkz. e-beam buharlaştırıcı) → statik oksidasyon.
""",
    components=[("Elektron tabancası (Schottky FEG) + kolon", "Yüksek parlaklık ve akım kararlılığı (< %0.5/saat)."),
                ("Demet söndürücü (blanker)", "ns hızında demet kesme; yazım sırasında desen dışı pozlamayı önler."),
                ("Desen üreteci + saptırma amplifikatörleri", "Yüksek hızlı DAC'lar; yazım alanı kalibrasyonu."),
                ("Lazer interferometrik tabla", "nm konumlandırma, dikiş ve hizalama doğruluğu."),
                ("Faraday kabı", "Demet akımı ölçümü (doz hesabının temeli)."), ("Yükseklik ölçer (lazer)", "Odak takibi."),
                ("CAD/PEC yazılımı (BEAMER, NanoPECS)", "Kesirleme (fracturing), yakınlık düzeltmesi.")],
    manual=r"""
# EBL — Yazım Prosedürü
1. Rezisti kaplayın ve pişirin (PMMA 180 °C 2–5 dk). Yalıtkan alt tabakada iletken üst kaplama.
2. Yükleyin; demet akımını **Faraday kabında** ölçün; doz = I·t/A → dwell/adım ayarı.
3. Odak, stigmatör ve açıklık hizası (Au nano-parçacık veya kontamination dot ile).
4. **Yazım alanı hizalaması** (write-field alignment): işaret üzerinde zoom/kayma/dönme kalibrasyonu.
5. Çok katmanda global (3-nokta) ve yerel işaret hizalaması.
6. Yazım: önce doz testi (bu arayüzde *Doz testi*), sonra asıl desen (PEC uygulanmış).
7. Geliştirme: PMMA → MIBK:IPA 1:3 (30–60 s) → IPA durulama; soğuk geliştirme (−10 °C) kontrastı artırır.
""",
    troubleshooting=[("Desen kayık/bozuk (alan sınırlarında)", "Dikiş hatası, yazım alanı kalibrasyonu yok.", "Write-field alignment tekrarlayın; tabla kalibrasyonu."),
                     ("Desen bulanık", "Odak/astigmatizma, yüklenme.", "Kontaminasyon noktasıyla odak; iletken kaplama."),
                     ("Yoğun bölgeler aşırı pozlanmış", "Yakınlık etkisi.", "PEC; doz düşürme; yüksek kV."),
                     ("Lift-off başarısız", "Undercut yok, metal kalınlığı rezistin 1/3'ünden fazla.", "PMMA/MMA çift katman; ince metal; ultrasonik/sıcak aseton."),
                     ("Demet akımı sürüklenmesi", "Tabanca kararsızlığı.", "Yazım öncesi uzun ısınma; periyodik akım ölçümü ve otomatik doz düzeltmesi.")],
    limits=["Çözünürlük < 10 nm (HSQ/PMMA, 100 kV).", "Yazım hızı düşük: büyük alanlar için saatler (seri süreç).", "Gerilim 10–100 kV; akım pA–100 nA."],
    safety=["Yüksek gerilim ve X-ışını (kapalı kolon).", "Geliştirici (MIBK) ve aseton: çeker ocak.", "Kriyojenik/sıvı azot (bazı sistemler)."],
    maintenance=["Tabanca ömrü izleme; kolon bakımı.", "Tabla interferometre kalibrasyonu.", "Periyodik ızgara (grid) testi ile dikiş ve bozulma ölçümü."],
    references=["M. A. McCord & M. J. Rooks, 'Electron Beam Lithography' (SPIE Handbook, 1997)", "T. H. P. Chang, J. Vac. Sci. Technol. 12, 1271 (1975) — yakınlık etkisi",
                "Raith / BEAMER uygulama notları"],
    measurements=[ebl_dose, ebl_prox],
))


# =============================================================================
# NanoFrazor (termal tarama probu litografisi)
# =============================================================================
def _nf_cal(F, p, ctx):
    T = p["Theater"]
    Tc = p["Tth"]
    act = max(T - Tc, 0) / 400
    depth = p["dmax"] * (1 - math.exp(-F / p["F0"] * act * 2)) if act > 0 else 0
    return {"depth": depth + ph.noise(ctx, 0.2), "T_tip": 0.45 * T + 0.55 * 25}


nf_cal = Measurement(
    "calibration", "Derinlik–kuvvet kalibrasyonu (PPA)",
    "Isıtılmış uç, elektrostatik kuvvet darbesiyle PPA'ya bastırılır; yerel termal depolimerizasyon derinliği kuvvet ve sıcaklığa bağlı.",
    [P("F0_", "Min. kuvvet", 0.0, "nN", group="Tarama"), P("F1_", "Maks. kuvvet", 60.0, "nN", group="Tarama"), p_points(31),
     P("Theater", "Isıtıcı sıcaklığı", 950.0, "°C", min=0, max=1100, group="Uç",
       tip="Uç ısıtıcıdan ~0.4–0.5 oranında soğuktur; PPA ~150 °C üzerinde 'unzip' olur."),
     P("Tth", "Etkin eşik (ısıtıcı)", 450.0, "°C", group="Rezist modeli"), P("dmax", "Maks. derinlik", 40.0, "nm", group="Rezist modeli"),
     P("F0", "Kuvvet ölçeği", 20.0, "nN", group="Rezist modeli")],
    Ch("F", "Yazım kuvveti", "nN"), [Ch("depth", "Yazım derinliği", "nm"), Ch("T_tip", "Tahmini uç sıcaklığı", "°C")],
    lambda p: np.linspace(p["F0_"], p["F1_"], int(p["points"])), _nf_cal, None,
    lambda d, p: "Kalibrasyon eğrisi gri-ton yazımda piksel derinliğini kuvvete çevirmek için kullanılır (kapalı döngü litografi her satırı okuyarak düzeltir).",
    plot_y=["depth"], kind="test")


def _nf_gray(x, p, ctx):
    target = p["depth"] * 0.5 * (1 - math.cos(2 * math.pi * x / p["period"]))
    err = p["open_err"] * math.sin(2 * math.pi * x / (p["period"] * 3.7)) + p["open_err"] * 0.5
    written = target * (1 + err / 100 * (0.15 if p["closed"] else 1.0))
    # uç yarıçapı R, profilin en dip noktasını yuvarlatır (eğrilik yarıçapı R'den küçük olamaz)
    kmax = (2 * math.pi / (p["period"] * 1e3)) ** 2 * p["depth"] / 2  # 1/nm, sinüsün maks. eğriliği
    if kmax * p["R"] > 1:
        written *= 1 / (kmax * p["R"])
    return {"target": target, "z": written + ph.noise(ctx, 0.3)}


nf_gray = Measurement(
    "grayscale", "Gri-ton (3B) yazım profili — kapalı döngü",
    "Sinüzoidal 3B profil yazımı; yazım sırasında aynı uçla eşzamanlı AFM okuma ve satır-satır düzeltme (closed-loop lithography).",
    [P("x0", "Başlangıç", 0.0, "µm", group="Tarama"), P("x1", "Bitiş", 3.0, "µm", group="Tarama"), p_points(600),
     P("period", "Periyot", 0.8, "µm", group="Tasarım"), P("depth", "Hedef derinlik", 25.0, "nm", group="Tasarım"),
     P("closed", "Kapalı döngü düzeltme", True, group="Kontrol"), P("open_err", "Açık döngü derinlik hatası", 12.0, "%", group="Model"),
     P("R", "Uç yarıçapı", 5.0, "nm", group="Uç")],
    Ch("x", "Konum", "µm"), [Ch("target", "Hedef profil", "nm"), Ch("z", "Yazılan profil", "nm")],
    lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), _nf_gray, None,
    lambda d, p: f"RMS derinlik hatası = {np.sqrt(np.mean((d['z'] - d['target']) ** 2)):.2f} nm ({'kapalı' if p['closed'] else 'açık'} döngü). Tipik kapalı döngü doğruluğu ~1–2 nm.",
    plot_y=["target", "z"], kind="test")

register(Instrument(
    key="nanofrazor", name="NanoFrazor (Termal Tarama Probu Litografisi, t-SPL)", icon="🪶", categories=["litografi"],
    models="Heidelberg Instruments (SwissLitho) NanoFrazor Scholar / Explore",
    summary="Isıtılmış nano-uç ile termal duyarlı rezisti (PPA) doğrudan buharlaştırarak < 15 nm çözünürlük, nm derinlik kontrollü gri-ton 3B desen; yazarken eşzamanlı AFM görüntüleme; elektron hasarı yok (2D malzemeler için ideal).",
    physics=r"""
# NanoFrazor — Fizik
1. **Termal kantilever**: Si kantileverde dirençli ısıtıcı (dopeli bacaklar) ve sıcaklık sensörü; uç ~≤ 10 nm yarıçap. Isıtıcı ~1000 °C'de uç temas sıcaklığı ~400–500 °C (termal direnç zinciri).
2. **PPA (polifitalaldehit)**: tavan sıcaklığı (ceiling temperature) düşük, kendiliğinden depolimerize olan polimer. Isıtılmış uç ~µs temasla zinciri "unzip" eder → monomerler **buharlaşır** → geliştirme gerekmez.
3. **Yazım**: elektrostatik kuvvet (uç–numune arası gerilim) ile darbeli itme; derinlik kuvvet ve sıcaklıkla ayarlanır → **gri-ton** (piksel başına ayrı derinlik).
4. **Kapalı döngü litografi**: aynı uç soğukken (~250 °C ısıtıcı) yüzey yüksekliğini termal sensörle okur (ısıl iletkenlik mesafeye bağlı) → yazılan derinlik ölçülüp sonraki satırda düzeltilir → derinlik doğruluğu ~1 nm.
5. **Desen aktarımı**: PPA/SiOx/PMGI veya PPA/HM üç katman sistemi; RIE ile sert maskeye aktarım veya lift-off (PMGI undercut).
6. **Avantajlar**: Elektron/iyon hasarı ve yakınlık etkisi yok; 2D malzemelerde temiz kontaklar; işaretsiz (markerless) hizalama (AFM görüntüsüyle).
   Lazer yazım modülü ile büyük alanlar (mix-and-match) aynı sistemde.
""",
    components=[("Termal kantilever (ısıtıcı + okuma sensörü)", "Yazım ve okuma; aşınma nedeniyle sarf malzeme."),
                ("Piezo tarayıcı ve kaba tabla", "nm konumlandırma, kapalı döngü."), ("Elektrostatik kuvvet sürücü", "µs yazım darbeleri."),
                ("Lazer yazım modülü (opsiyon)", "Büyük alan desenleri (mix & match)."), ("Kontrol yazılımı", "Gri-ton bitmap → kuvvet/sıcaklık haritası, kapalı döngü.")],
    manual="1. Numuneyi PPA (ve gerekirse alt katmanlar) ile kaplayın. 2. Kantileveri takın, ısıtıcı kalibrasyonu (R–T). 3. Yaklaşın, topografi görüntüsü alın (işaret/yapı bulma). 4. Derinlik kalibrasyonu (kuvvet taraması). 5. Bitmap/GDS yazımı, kapalı döngü açık. 6. Desen aktarımı (RIE/lift-off).",
    troubleshooting=[("Derinlik tutarsız", "Uç aşınması/kirlenmesi, kalibrasyon eskidi.", "Yeniden kalibrasyon; ucu temizleme (yüksek sıcaklıkta ısıtma) veya değiştirme."),
                     ("Yazım yok", "Isıtıcı sıcaklığı düşük, kuvvet yetersiz.", "Sıcaklık/kuvveti artırın; PPA kalınlığı ve yaşını kontrol edin."),
                     ("Desen kenarlarında artık", "Yeniden birikmiş monomer.", "Hafif ısıtma/pompalama; parametre optimizasyonu.")],
    limits=["Çözünürlük ~10–15 nm (yarı periyot), derinlik çözünürlüğü ~1 nm.", "Yazım hızı ~mm/s (seri); büyük alanlar için lazer modülü.", "PPA kalınlığı tipik ≤ 100 nm."],
    safety=["Kimyasallar (PPA çözücüsü anizol)."],
    references=["D. Pires et al., Science 328, 732 (2010)", "S. T. Howell et al., Microsyst. Nanoeng. 6, 21 (2020) — t-SPL ve 2D malzemeler", "Heidelberg NanoFrazor uygulama notları"],
    measurements=[nf_cal, nf_gray],
))
