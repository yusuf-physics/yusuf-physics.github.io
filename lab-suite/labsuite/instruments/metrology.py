"""Kalınlık ve yüzey metrolojisi: spektroskopik elipsometre, optik (beyaz ışık) profilometre, stilus profilometre, Dektak."""
import math

import numpy as np
from scipy import optimize

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit

FILMS = {"SiO2 (termal)": (1.4485, 0.00354, 0.0), "Si3N4 (LPCVD)": (1.9862, 0.0251, 0.0), "Al2O3 (ALD)": (1.6, 0.007, 0.0),
         "HfO2 (ALD)": (1.88, 0.012, 0.0), "PMMA": (1.478, 0.0045, 0.0), "S1813 fotorezist": (1.61, 0.012, 0.0005), "MgO": (1.72, 0.008, 0.0)}


# =============================================================================
# Spektroskopik elipsometre
# =============================================================================
def _se_model(lam, p, ctx):
    A, B, C = FILMS[p["film"]]
    A *= p["dA"]
    n_f = ph.cauchy(lam, A, B, C)
    n_s = ph.si_nk(lam).conjugate()  # konvansiyon: N = n − ik
    psi, delta = 0.0, 0.0
    for aoi in [p["aoi"]]:
        ps, de = ph.ellipsometry_psi_delta(lam, aoi, n_f, p["d"], n_s)
        psi, delta = float(ps), float(de)
    return {"psi": psi + ph.noise(ctx, p["noise"]), "delta": delta + ph.noise(ctx, p["noise"] * 3), "n": n_f}


def _se_fit(d, p):
    lam, psi, delta = d["lam"], d["psi"], d["delta"]
    A0, B0, C0 = FILMS[p["film"]]
    n_s = ph.si_nk(lam).conjugate()

    def resid(x):
        dd, A, B = x
        ps, de = ph.ellipsometry_psi_delta(lam, p["aoi"], ph.cauchy(lam, A, B, C0), dd, n_s)
        dde = (de - delta + 180) % 360 - 180
        return np.concatenate([ps - psi, dde / 3])

    best = None
    for d0 in np.linspace(max(p["d"] * 0.6, 1), p["d"] * 1.4, 9):  # çoklu başlangıç (kalınlık periyodikliği nedeniyle)
        try:
            r = optimize.least_squares(resid, [d0, A0, B0], bounds=([0, 1.0, -0.1], [5000, 3.0, 0.2]))
            if best is None or r.cost < best.cost:
                best = r
        except Exception:
            pass
    dd, A, B = best.x
    mse = math.sqrt(2 * best.cost / len(lam))
    n633 = ph.cauchy(633.0, A, B, C0)
    return (f"Model: hava / {p['film']} (Cauchy) / Si\n"
            f"Fit: d = {dd:.2f} nm,  A = {A:.4f}, B = {B:.5f} µm²  → n(633 nm) = {n633:.4f}\n"
            f"MSE ≈ {mse:.3f}  (model değeri d = {p['d']} nm)\n"
            "Not: kalınlık-indis korelasyonu ince filmlerde (< 10 nm) güçlüdür → n'i sabitleyin veya çoklu açı ölçün.")


se_spec = Measurement(
    "spectral", "Spektroskopik Ψ, Δ + otomatik kalınlık fiti",
    "Geniş bant ışıkla her dalga boyunda polarizasyon değişimi (ρ = rp/rs = tanΨ·e^{iΔ}); Cauchy dispersiyonlu film/Si modeli ile en küçük kareler fiti.",
    [P("l0", "Min. dalga boyu", 300.0, "nm", min=190, group="Tarama"), P("l1", "Maks. dalga boyu", 1000.0, "nm", max=1700, group="Tarama"), p_points(351, 2000),
     P("aoi", "Geliş açısı", 70.0, "°", min=45, max=85, group="Optik", tip="Si için Brewster ~75°: Δ hassasiyeti maksimum; 65–75° tipik."),
     P("film", "Film", list(FILMS)[0], choices=list(FILMS), group="Numune modeli"), P("d", "Film kalınlığı", 100.0, "nm", min=0.0, group="Numune modeli"),
     P("dA", "İndis ölçeği (A çarpanı)", 1.0, "", group="Numune modeli"), p_noise(0.02)],
    Ch("lam", "Dalga boyu", "nm"), [Ch("psi", "Ψ", "°"), Ch("delta", "Δ", "°"), Ch("n", "n (model)", "")],
    lambda p: np.linspace(p["l0"], p["l1"], int(p["points"])), _se_model, None, _se_fit, plot_y=["psi", "delta"], point_delay=0.001)


def _se_aoi(a, p, ctx):
    A, B, C = FILMS[p["film"]]
    ps, de = ph.ellipsometry_psi_delta(p["lam"], a, ph.cauchy(p["lam"], A, B, C), p["d"], ph.si_nk(p["lam"]).conjugate())
    return {"psi": float(ps), "delta": float(de)}


se_aoi = Measurement(
    "aoi_scan", "Değişken açılı ölçüm (VASE) Ψ(θ), Δ(θ)",
    "Sabit dalga boyunda geliş açısı taranır; Δ'nın 180°'den geçtiği yer (sözde-Brewster) ve korelasyon kırma.",
    [P("a0", "Min. açı", 45.0, "°", group="Tarama"), P("a1", "Maks. açı", 85.0, "°", group="Tarama"), p_points(81),
     P("lam", "Dalga boyu", 633.0, "nm", group="Optik"), P("film", "Film", list(FILMS)[0], choices=list(FILMS), group="Numune modeli"),
     P("d", "Kalınlık", 2.0, "nm", group="Numune modeli")],
    Ch("aoi", "Geliş açısı", "°"), [Ch("psi", "Ψ", "°"), Ch("delta", "Δ", "°")],
    lambda p: np.linspace(p["a0"], p["a1"], int(p["points"])), _se_aoi, None,
    lambda d, p: f"Ψ minimumu (sözde-Brewster) ≈ {d['aoi'][np.argmin(d['psi'])]:.2f}°. İnce (natif) oksitte Δ, kalınlığa en duyarlı parametredir (~0.3°/Å @ Brewster).",
    plot_y=["psi", "delta"], kind="ölçüm")

register(Instrument(
    key="ellipsometer", name="Spektroskopik Elipsometre", icon="🌗", categories=["metroloji", "optik"],
    models="J.A. Woollam M-2000 / RC2 / VASE, Horiba UVISEL Plus, Sentech SENresearch 4.0, Film Sense (tek dalga boylu çoklu LED)",
    summary="İnce film kalınlığı (Å–µm) ve optik sabitler (n, k) — temassız, tahribatsız; çok katmanlı modeller, in-situ büyüme izleme.",
    physics=r"""
# Elipsometri — Fizik

## Temel denklem
Yansımada p (geliş düzlemine paralel) ve s (dik) polarizasyonların kompleks yansıma katsayıları farklıdır. Ölçülen:
```
   ρ = r_p / r_s = tan Ψ · e^{iΔ}
```
Ψ: genlik oranı, Δ: faz farkı. Ölçüm oran olduğu için ışık şiddetinden bağımsızdır → çok hassas (Δ'da 0.01° → sub-Å kalınlık).

## İnce film (Airy) formülü
Tek katman (ortam 0 / film 1 / alt tabaka 2):
```
   r = (r01 + r12 e^{−2iβ}) / (1 + r01 r12 e^{−2iβ}),     β = 2π d N1 cos θ1 / λ
```
r_ij Fresnel katsayıları (p ve s ayrı); Snell: N0 sinθ0 = N1 sinθ1. Çok katman için transfer matrisi (Abelès).
**Ters problem**: Ψ, Δ ölçülür; model parametreleri (d, n, k veya dispersiyon katsayıları) en küçük kareler fitiyle bulunur. Doğrudan "okuma" değil, modele dayalı ölçümdür.

## Dispersiyon modelleri
- **Cauchy** (şeffaf): n(λ) = A + B/λ² + C/λ⁴
- **Sellmeier**, **Tauc–Lorentz** (amorf yarıiletken, bant aralığı), **Drude** (metal serbest taşıyıcı), **Lorentz osilatörleri**, **B-spline** (genel)
- **EMA (Bruggeman)**: pürüzlülük veya karışım katmanları (%50 boşluk + %50 malzeme)
- Kramers–Kronig tutarlılığı fiziksel modeller için önemlidir.

## Duyarlılık ve korelasyon
- Brewster açısı civarında Δ hızla değişir → en yüksek hassasiyet (Si: ~75°).
- Çok ince filmde (< 10 nm) d ile n güçlü korelasyonludur → n sabitlenir veya çoklu açı + çoklu dalga boyu.
- Metallerde ışık ~20 nm'de söner → yalnız yarı-saydam kalınlıklar ölçülebilir.
- Alt tabakanın arka yüz yansıması (şeffaf alt tabakalar: cam, safir) depolarizasyon yapar → arka yüzü pürüzlendirin veya modelleyin.

## Donanım
Dönen kompansatörlü (RCE) veya dönen analizörlü (RAE) yapı; modülasyonlu (PEM) faz modülasyonlu elipsometreler. CCD dedektörle saniyeler içinde tüm spektrum.
""",
    components=[("Geniş bant ışık kaynağı (Xe ark / QTH + döteryum)", "190–1700 nm aralığı."), ("Polarizör + dönen kompansatör", "Polarizasyon durumu modülasyonu."),
                ("Gonyometre (değişken açı)", "45–90° geliş açısı; VASE."), ("Analizör + spektrograf + CCD/InGaAs dedektör", "Tüm dalga boylarında eşzamanlı ölçüm."),
                ("Odaklama probları (mikrospot)", "~30–150 µm ölçüm noktası."), ("Haritalama tablası", "Kalınlık homojenliği."), ("Modelleme yazılımı (CompleteEASE, DeltaPsi2)", "Optik modeller ve fit.")],
    manual=r"""
# Elipsometre — Kullanım
1. Lambayı açın (≥ 15 dk). Si referans wafer'ı ile kalibrasyon/kontrol (natif oksit ~1.5–2 nm).
2. Numuneyi yerleştirin, yüksekliği/eğimi ayarlayın (otomatik hizalama, dört kadran).
3. Açı(lar)ı seçin (ör. 65°, 70°, 75°), ölçün.
4. Model kurun: alt tabaka (Si, tablo), film (Cauchy veya uygun model), gerekirse pürüzlülük (EMA).
5. Fit: önce kalınlık, sonra dispersiyon parametreleri; MSE ve parametre korelasyon matrisini kontrol edin.
6. Sonuçların fiziksel anlamlılığını doğrulayın (n, k gerçekçi mi? Kramers–Kronig).
""",
    troubleshooting=[("MSE yüksek", "Model eksik (ara katman, pürüzlülük, homojensizlik), arka yüz yansıması.", "Ara katman/EMA ekleyin; arka yüzü pürüzlendirin; derecelendirilmiş (graded) model."),
                     ("Fit farklı kalınlıklara atlıyor", "Periyodik çözümler (kalın film), yanlış başlangıç.", "Profilometre ile kaba kalınlık; çoklu başlangıç (arayüz bunu yapar)."),
                     ("Sinyal düşük/gürültülü", "Kötü hizalama, saçıcı yüzey.", "Hizalama; mikrospot; ölçüm süresini artırın.")],
    limits=["Kalınlık ~0.1 nm – ~20 µm (şeffaf filmler).", "Spot ~mm (mikrospot ~30 µm).", "Absorbe eden filmlerde maksimum ölçülebilir kalınlık sınırlı."],
    safety=["UV lamba (döteryum): doğrudan bakmayın.", "Xe ark lambası yüksek basınçlı."],
    references=["H. Fujiwara, 'Spectroscopic Ellipsometry: Principles and Applications' (Wiley, 2007)", "H. G. Tompkins & J. N. Hilfiker, 'Spectroscopic Ellipsometry' (Momentum Press, 2016)"],
    measurements=[se_spec, se_aoi],
))


# =============================================================================
# Optik (beyaz ışık interferometrik) profilometre
# =============================================================================
def _wli_corr(z, p, ctx):
    lc = p["lc"]
    lam = p["lam"] / 1000
    zz = z - p["h"]
    I = p["I0"] * (1 + p["V"] * math.exp(-(zz / lc) ** 2) * math.cos(4 * math.pi * zz / lam + p["phi"]))
    return {"I": I + ph.noise(ctx, 0.005 * p["I0"])}


def _wli_an(d, p):
    z, I = d["z"], d["I"] - np.mean(d["I"])
    from scipy.signal import hilbert
    E = np.abs(hilbert(I))
    k = int(np.argmax(E))
    return (f"Zarf tepe noktası (koherans tepe) z = {z[k]:.4f} µm (model yüzey {p['h']} µm) → VSI yüksekliği\n"
            f"Koherans uzunluğu l_c ≈ λ²/Δλ ≈ {p['lc']} µm; faz (PSI) ile sub-nm dikey çözünürlük elde edilir (yüzey pürüzsüzse).")


wli_corr = Measurement(
    "correlogram", "Beyaz ışık korelogramı (tek piksel z-taraması)",
    "Mirau/Michelson objektif z'de taranır; her piksel için girişim zarfının tepesi yüzey yüksekliğidir (VSI/CSI).",
    [P("z0", "Tarama başı", -3.0, "µm", group="Tarama"), P("z1", "Tarama sonu", 3.0, "µm", group="Tarama"), p_points(1201, 20000),
     P("lam", "Merkez dalga boyu", 570.0, "nm", group="Optik"), P("lc", "Koherans uzunluğu", 1.0, "µm", group="Optik"),
     P("V", "Görünürlük", 0.8, "", group="Optik"), P("phi", "Yansıma faz kayması", 0.0, "rad", group="Numune modeli",
       tip="Farklı malzemelerde (metal/dielektrik) yansıma fazı farklıdır → basamak yüksekliğinde birkaç nm hata!"),
     P("h", "Yüzey yüksekliği", 0.35, "µm", group="Numune modeli"), P("I0", "Ortalama şiddet", 1000.0, "a.u.", group="Numune modeli")],
    Ch("z", "Tarama konumu", "µm"), [Ch("I", "Şiddet", "a.u.")],
    lambda p: np.linspace(p["z0"], p["z1"], int(p["points"])), _wli_corr, None, _wli_an, plot_y=["I"])


def _op_profile(x, p, ctx):
    st = ctx["state"]
    if "r" not in st:
        st["r"] = ctx["rng"].normal(0, p["rq"], 4096)
    idx = int((x - p["x0"]) / (p["x1"] - p["x0"] + 1e-12) * 4095)
    z = st["r"][idx] * 1e-3
    edge = p["x_step"]
    z += p["step"] / 1000 if x > edge else 0
    # 'batwing' artefaktı: basamak yüksekliği < koherans uzunluğu iken kenarda difraksiyon kaynaklı yanlış tepe/çukur
    w = p["res"] / 2
    bat = 0.0
    if p["step"] / 1000 < p["lc"] and abs(x - edge) < 3 * w:
        bat = (p["step"] / 1000) * 0.6 * math.exp(-((x - edge) / w) ** 2) * math.copysign(1, x - edge)
    z += bat + p["tilt"] * x * 1e-3
    return {"z": z * 1000 + ph.noise(ctx, p["znoise"])}


def _op_an(d, p):
    x, z = d["x"], d["z"]
    A = np.vstack([x, (x > p["x_step"]).astype(float), np.ones_like(x)]).T
    m = np.abs(x - p["x_step"]) > 3 * p["res"]
    c, *_ = np.linalg.lstsq(A[m], z[m], rcond=None)
    res = z[m] - A[m] @ c
    return (f"Basamak yüksekliği = {c[1]:.2f} nm (model {p['step']} nm); eğim {c[0]:.3f} nm/µm\n"
            f"Pürüzlülük (basamak dışı) Rq = {np.std(res):.2f} nm, Ra = {np.mean(np.abs(res)):.2f} nm\n"
            f"Lateral çözünürlük ≈ 0.61λ/NA = {p['res']:.2f} µm; kenarlarda 'batwing' artefaktı → kenardan ±3 çözünürlük uzaklıkta değerlendirin.")


op_prof = Measurement(
    "profile", "Yüzey profili + basamak yüksekliği + pürüzlülük",
    "3B yüzey haritasından çizgi kesiti; basamak yüksekliği (ISO 5436), Ra/Rq, eğim düzeltme; kenar artefaktları.",
    [P("x0", "Başlangıç", 0.0, "µm", group="Tarama"), P("x1", "Bitiş", 200.0, "µm", group="Tarama"), p_points(800, 4096),
     P("obj", "Objektif", "20× Mirau (NA 0.4)", choices=["5× Michelson (NA 0.13)", "20× Mirau (NA 0.4)", "50× Mirau (NA 0.55)", "100× Mirau (NA 0.7)"], group="Optik"),
     P("res", "Lateral çözünürlük", 0.86, "µm", group="Optik"), P("lc", "Koherans uzunluğu", 1.0, "µm", group="Optik"),
     P("step", "Basamak yüksekliği", 120.0, "nm", group="Numune modeli"), P("x_step", "Basamak konumu", 100.0, "µm", group="Numune modeli"),
     P("rq", "Pürüzlülük", 1.5, "nm", group="Numune modeli"), P("tilt", "Eğim", 5.0, "nm/µm", group="Numune modeli"),
     P("znoise", "Dikey gürültü", 0.2, "nm", group="Simülasyon")],
    Ch("x", "Konum", "µm"), [Ch("z", "Yükseklik", "nm")],
    lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), _op_profile, None, _op_an, plot_y=["z"])

register(Instrument(
    key="optical_profiler", name="Optik Profilometre (beyaz ışık interferometresi)", icon="🔭", categories=["metroloji"],
    models="Bruker ContourX / ContourGT, Zygo NewView 9000 / Nexview, Keyence VK-X (konfokal lazer), Sensofar S neox",
    summary="Temassız 3B yüzey topografisi: basamak yüksekliği, pürüzlülük, eğrilik, MEMS ve litografi desen derinliği; sub-nm dikey çözünürlük.",
    physics=r"""
# Beyaz Işık İnterferometrisi (CSI/VSI/PSI) — Fizik
Mirau (veya Michelson) objektif içinde ışın bölücü referans aynası taşır. Referans ve numune kollarından yansıyan ışık kamerada girişir.
Beyaz ışığın **koherans uzunluğu** kısadır: l_c ≈ λ²/Δλ ≈ 1–2 µm. Objektif z'de taranırken her piksel için girişim yalnızca optik yollar eşitken görünür:
```
   I(z) = I0 [1 + V·g(z − h)·cos(4π(z − h)/λ + φ)]
```
g: koherans zarfı. **VSI/CSI**: zarf tepesinin konumu h'yi verir (nm'ler, büyük basamaklar için mm aralık). **PSI**: tek renkli ışıkta faz kaydırma ile sub-Å dikey çözünürlük ama λ/4 basamak sınırı (faz sarmalama).
**Lateral çözünürlük** kırınım sınırlı: 0.61λ/NA (veya kamera pikseli). **Eğim sınırı**: NA ile (yüzey eğimi > asin(NA) ise ışık objektife dönmez).
Hatalar: **batwing** (basamak < l_c iken kenarda kırınım kaynaklı sahte uçlar), farklı malzemelerde yansıma faz kayması (Au üzerinde ~20 nm sahte basamak!), şeffaf filmlerde çoklu yansıma (alt yüzeyi de görür).
""",
    components=[("Beyaz LED/halojen kaynak (+ dar bant filtre PSI için)", "Koherans uzunluğu ve faz modu."), ("İnterferometrik objektifler (Mirau, Michelson)", "Büyütme/NA; Michelson düşük büyütmede."),
                ("Piezo veya motorlu z-tarayıcı", "nm doğruluklu tarama; kapalı döngü."), ("Kamera", "Her piksel bir korelogram."), ("XY tabla ve dikiş (stitching)", "Büyük alan haritaları."),
                ("Titreşim izolasyonu", "Ölçüm sırasında girişim kararlılığı.")],
    manual="1. Objektif seçin (yükseklik/alan/çözünürlüğe göre). 2. Odak ve saçak bulma (fringe). 3. Numune eğimini saçak sayısını azaltacak şekilde düzeltin. 4. Tarama uzunluğu (yapı yüksekliği + pay). 5. Ölçüm; analiz: düzlem çıkarma, filtre (Gauss λc), ISO 25178/4287 parametreleri. 6. Farklı malzemeli basamaklarda faz düzeltmesi veya aynı malzemeyle kaplama.",
    troubleshooting=[("Veri kayıp pikseller (NaN)", "Dik eğimli kenarlar, düşük yansıtma.", "Daha yüksek NA, ışık şiddeti artırma, çoklu tarama."),
                     ("Basamak yüksekliği yanlış (farklı malzemeler)", "Yansıma faz farkı.", "Faz düzeltme veya ince Au kaplama ile ölçüm; stilus ile karşılaştırma."),
                     ("Dalgalı artefakt", "Titreşim.", "İzolasyon; daha hızlı tarama; ortalama.")],
    limits=["Dikey çözünürlük ~0.1 nm (PSI) / ~1 nm (VSI); dikey aralık ~mm.", "Lateral çözünürlük ~0.4–10 µm (objektif).", "Şeffaf çok katmanlarda girişim karışıklığı."],
    safety=["Genelde güvenli; LED parlaklığı."],
    references=["P. de Groot, 'Coherence scanning interferometry' in 'Optical Measurement of Surface Topography' (Springer, 2011)", "ISO 25178-604"],
    measurements=[wli_corr, op_prof],
))


# =============================================================================
# Stilus profilometre (genel) ve Dektak
# =============================================================================
def _stylus_factory(name_suffix, defaults):
    def setup(p, ctx):
        ctx["state"]["r"] = ctx["rng"].normal(0, p["rq"], 8192)

    def model(x, p, ctx):
        st = ctx["state"]
        x_um = x
        idx = int((x_um - p["x0"]) / (p["x1"] - p["x0"] + 1e-12) * 8191)
        z = st["r"][idx]
        # yapı: çukur (trench) veya basamak
        a, b = p["x_feat"], p["x_feat"] + p["w_feat"]
        R = p["Rtip"]
        h = p["step"]
        if p["feat"] == "Basamak":
            z += h if x_um > a else 0
        else:
            # çukur: uç yarıçapı nedeniyle dar çukurların tabanına inemez
            width = p["w_feat"]
            depth_max = R - math.sqrt(max(R**2 - (width / 2) ** 2, 0)) if width / 2 < R else h / 1000
            reach = min(h, depth_max * 1000)
            if a < x_um < b:
                z -= reach
        z += p["tilt"] * x_um
        # kuvvet kaynaklı yumuşak film deformasyonu
        if p["soft"]:
            z -= 0.5 * p["force"] * (1 if x_um > a else 0)
        return {"z": z + ph.noise(ctx, p["znoise"])}

    def analyze(d, p):
        x, z = d["x"], d["z"]
        a, b = p["x_feat"], p["x_feat"] + p["w_feat"]
        if p["feat"] == "Basamak":
            A = np.vstack([x, (x > a).astype(float), np.ones_like(x)]).T
            m = np.abs(x - a) > 0.05 * (p["x1"] - p["x0"])
            c, *_ = np.linalg.lstsq(A[m], z[m], rcond=None)
            res = z[m] - A[m] @ c
            return (f"İki bölgeli seviyeleme (leveling) sonrası basamak yüksekliği = {c[1]:.1f} nm (model {p['step']} nm)\n"
                    f"Rq = {np.std(res):.2f} nm. Ölçüm doğruluğu VLSI/NIST sertifikalı basamak standardı ile kalibrasyona bağlıdır.")
        inside = (x > a) & (x < b)
        out_ = ~inside & (np.abs(x - a) > p["w_feat"]) & (np.abs(x - b) > p["w_feat"])
        c = np.polyfit(x[out_], z[out_], 1)
        zz = z - np.polyval(c, x)
        dep = -np.median(zz[inside]) if inside.any() else 0
        msg = ""
        if p["w_feat"] / 2 < p["Rtip"] and dep < 0.95 * p["step"]:
            msg = f"\nUYARI: Çukur genişliği ({p['w_feat']} µm) uç yarıçapına ({p['Rtip']} µm) göre dar → uç tabana inemiyor; ölçülen derinlik eksik!"
        return f"Çukur derinliği = {dep:.1f} nm (model {p['step']} nm){msg}"

    params = [P("x0", "Başlangıç", 0.0, "µm", group="Tarama"), P("x1", "Tarama uzunluğu", defaults["L"], "µm", max=55000, group="Tarama"),
              p_points(2000, 120000), P("speed", "Tarama hızı", defaults["v"], "µm/s", group="Tarama"),
              P("force", "Stilus kuvveti", defaults["F"], "mg", min=0.03, max=50, group="Stilus",
                tip="Yumuşak filmlerde (rezist, polimer) ≤ 1–3 mg; sert filmlerde 3–10 mg."),
              P("Rtip", "Uç yarıçapı", defaults["R"], "µm", group="Stilus", tip="2 µm (yüksek çözünürlük) – 12.5 µm (dayanıklı)"),
              P("range", "Dikey ölçüm aralığı", defaults["range"], "µm", group="Stilus"),
              P("feat", "Yapı tipi", "Basamak", choices=["Basamak", "Çukur (trench)"], group="Numune modeli"),
              P("step", "Yükseklik/derinlik", 150.0, "nm", group="Numune modeli"), P("x_feat", "Yapı konumu", defaults["L"] / 2, "µm", group="Numune modeli"),
              P("w_feat", "Çukur genişliği", 20.0, "µm", group="Numune modeli"), P("rq", "Pürüzlülük", 1.0, "nm", group="Numune modeli"),
              P("tilt", "Eğim", 0.02, "nm/µm", group="Numune modeli"), P("soft", "Yumuşak film (iz bırakır)", False, group="Numune modeli"),
              P("znoise", "Gürültü tabanı", defaults["noise"], "nm", group="Simülasyon")]
    step = Measurement("step", "Basamak yüksekliği / çukur derinliği" + name_suffix,
                       "Elmas uçlu stilus yüzeyde sürüklenir; LVDT/kapasitif sensör dikey sapmayı ölçer. Seviyeleme ve uç geometrisi etkileri.",
                       params, Ch("x", "Konum", "µm"), [Ch("z", "Yükseklik", "nm")],
                       lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), model, setup, analyze, plot_y=["z"], point_delay=0.0005)

    def st_model(x, p, ctx):
        R_pre = p["R_pre"]
        R_post = 1 / (1 / R_pre + 1 / p["R_film"]) if p["R_film"] else R_pre
        xm = x * 1e-6  # µm → m
        pre = xm**2 / (2 * R_pre) * 1e9  # sagitta x²/2R, nm
        post = xm**2 / (2 * R_post) * 1e9
        return {"pre": pre + ph.noise(ctx, 2), "post": post + ph.noise(ctx, 2)}

    def st_an(d, p):
        x = d["x"] * 1e-6  # m
        k_pre = np.polyfit(x, d["pre"] * 1e-9, 2)[0]
        k_post = np.polyfit(x, d["post"] * 1e-9, 2)[0]
        Rpre, Rpost = 1 / (2 * k_pre), 1 / (2 * k_post)
        E, nu = 130e9, 0.28  # Si(100) biaksiyel modül için E/(1−ν) ≈ 180 GPa
        hs, tf = p["ts"] * 1e-6, p["tf"] * 1e-9
        sigma = E / (1 - nu) * hs**2 / (6 * tf) * (1 / Rpost - 1 / Rpre)
        return (f"Eğrilik yarıçapı: önce {Rpre:.1f} m, sonra {Rpost:.1f} m\n"
                f"Stoney: σ = [E_s/(1−ν_s)]·h_s²/(6 t_f)·(1/R_sonra − 1/R_önce) = {sigma / 1e6:.1f} MPa "
                f"({'basma' if sigma < 0 else 'çekme'} gerilmesi; işaret konvansiyonuna dikkat)\n"
                "Koşullar: t_f ≪ h_s, homojen film, küçük deformasyon. Aynı tarama hattını önce/sonra ölçün (wafer flat'ine göre hizalı).")

    stress = Measurement("stress", "Film gerilmesi (Stoney, wafer eğriliği)" + name_suffix,
                         "Film biriktirmeden önce ve sonra wafer eğriliği uzun taramayla ölçülür; Stoney denklemiyle gerilme.",
                         [P("x0", "Başlangıç", -40000.0, "µm", group="Tarama"), P("x1", "Bitiş", 40000.0, "µm", group="Tarama"), p_points(800),
                          P("ts", "Alt tabaka kalınlığı", 525.0, "µm", group="Numune"), P("tf", "Film kalınlığı", 200.0, "nm", group="Numune"),
                          P("R_pre", "Ön eğrilik yarıçapı", 300.0, "m", group="Model"), P("R_film", "Filmin eklediği eğrilik yarıçapı", -150.0, "m", group="Model")],
                         Ch("x", "Konum", "µm"), [Ch("pre", "Önce yükseklik", "nm"), Ch("post", "Sonra yükseklik", "nm")],
                         lambda p: np.linspace(p["x0"], p["x1"], int(p["points"])), st_model, None, st_an, plot_y=["pre", "post"])
    return [step, stress]


STYLUS_PHYS = r"""
# Stilus Profilometre — Fizik
Elmas uç (yarıçap 0.1–25 µm) sabit kuvvetle yüzeye temas eder; numune (veya uç) yatay taranırken uç yüzeyi takip eder.
Dikey sapma **LVDT** (doğrusal değişken diferansiyel trafo: çekirdek konumu → iki sekonder bobin gerilim farkı) veya kapasitif sensörle ölçülür; çözünürlük ~0.1 nm (küçük aralıkta).
**Kuvvet** elektromanyetik/yay ile ayarlanır (0.03–50 mg). Hertz temas basıncı p_max = (6F E*²/π³R²)^{1/3}: küçük uç + yüksek kuvvet → yumuşak filmde iz/yarık (yanlış basamak).
**Uç geometrisi filtresi**: uç, genişliği < 2√(2Rh) olan dar çukurların tabanına inemez; eğimli yan duvarlar uç konisinin (60–90°) yarı açısıyla sınırlanır.
**Seviyeleme (leveling)**: numune eğimi iki referans bölge ile doğrusal çıkarılır (basamak yüksekliği hesabının en büyük hata kaynağı).
**Gerilme ölçümü (Stoney)**: wafer eğriliği film gerilmesiyle değişir: σ = [E_s/(1−ν_s)]·h_s²/(6t_f)·Δ(1/R). Uzun (≥ 50–80 mm) tarama ve eğrilik fiti.
Kalibrasyon: NIST/VLSI sertifikalı basamak standartları (ör. 100 nm, 1 µm) ile dikey ölçek; tarama uzunluğu için lateral standart.
"""

STYLUS_COMP = [("Elmas stilus + kol", "Uç yarıçapı ve koni açısı çözünürlüğü ve yan duvar takibini belirler."),
               ("LVDT / kapasitif sensör", "Dikey sapma ölçümü; aralık seçimi (6.5 µm – 1 mm) çözünürlüğü değiştirir."),
               ("Kuvvet kontrolü (elektromanyetik)", "Sabit temas kuvveti."), ("Hassas tarama tablası / referans düzlemi", "Tarama doğrusallığı; uzun taramada düzlem sapması."),
               ("Kamera + manuel/motorlu XY-θ tabla", "Tarama hattını yapıya göre hizalama."), ("Titreşim izolasyonu ve akustik kabin", "Gürültü tabanı.")]

STYLUS_MAN = r"""
# Stilus Profilometre — Kullanım
1. Kalibrasyon standardı ile günlük kontrol (± %1).
2. Numuneyi yerleştirin; kamerada tarama hattını yapıya dik hizalayın.
3. Uç tipi, kuvvet (yumuşak rezist ≤ 1–2 mg), aralık (beklenen yüksekliğin ~2–5 katı), tarama uzunluğu ve hız (yavaş = az gürültü).
4. Stilusu indirin (yavaş iniş), taramayı yapın.
5. Seviyeleme: basamağın iki tarafında düz referans bölgeleri (R ve M imleçleri) → yükseklik farkı.
6. Gerilme ölçümü için: film öncesi ve sonrası aynı yönde uzun tarama; Stoney.
"""

STYLUS_TS = [("Basamak yüksekliği her taramada farklı", "Seviyeleme bölgeleri kirli/eğimli, kuvvet yumuşak filmi eziyor.", "Seviyeleme bölgelerini düzgün seçin; kuvveti azaltın."),
             ("Gürültülü sinyal", "Titreşim, hızlı tarama, büyük aralık.", "Yavaş tarama, küçük aralık, kabin kapalı."),
             ("Çukur derinliği küçük çıkıyor", "Uç dar çukura sığmıyor.", "Küçük yarıçaplı uç (≤ 2 µm) veya AFM."),
             ("Profilde sürekli eğri (bow)", "Wafer eğriliği, tabla düzlüğü.", "Polinom seviyeleme; kısa tarama; gerilme ölçümü için bunu kullanın.")]

register(Instrument(
    key="profilometer", name="Profilometre (stilus, genel — KLA Tencor / Alpha-Step)", icon="📉", categories=["metroloji"],
    models="KLA-Tencor P-7 / P-17, Alpha-Step D-500/D-600, Taylor Hobson Form Talysurf",
    summary="Temaslı stilus ile basamak yüksekliği, film kalınlığı (lift-off/aşındırma sonrası), pürüzlülük, wafer eğriliği ve film gerilmesi.",
    physics=STYLUS_PHYS, components=STYLUS_COMP, manual=STYLUS_MAN, troubleshooting=STYLUS_TS,
    limits=["Dikey aralık ~1 mm'ye kadar; çözünürlük ~0.1 nm (küçük aralık).", "Tarama uzunluğu P-7: 150 mm'ye kadar.", "Kuvvet 0.03–50 mg."],
    safety=["Stilus çok hassastır: numune değiştirirken stilusu kaldırın; çarpma ucu kırar."],
    references=["ISO 4287 / 5436 (yüzey dokusu ve basamak standartları)", "G. G. Stoney, Proc. R. Soc. A 82, 172 (1909)"],
    measurements=_stylus_factory(" (P-7)", {"L": 1000.0, "v": 50.0, "F": 2.0, "R": 2.0, "range": 327.0, "noise": 0.3}),
))

register(Instrument(
    key="dektak", name="Dektak (Bruker DektakXT / Dektak 150)", icon="📏", categories=["metroloji"],
    models="Bruker DektakXT, Dektak XTL, Veeco Dektak 150/8",
    summary="Yaygın masaüstü stilus profilometre: tek hatlı basamak yüksekliği taramaları, 3B haritalama opsiyonu, gerilme yazılımı; ince film kalınlık kontrolünün laboratuvar standardı.",
    physics=STYLUS_PHYS + r"""

## DektakXT'ye özgü notlar
- **N-Lite** düşük kuvvet opsiyonu (0.03–15 mg) yumuşak filmler için.
- Dikey aralıklar: 6.5 µm (en yüksek çözünürlük ~0.1 nm), 65.5 µm, 524 µm, 1 mm. Çözünürlük ≈ aralık / 65536 (16 bit).
- Tek-kemer (single-arch) yapı ve 'smart electronics' gürültü tabanını ~4 Å'a indirir.
- Vision64 yazılımında: seviyeleme imleçleri (R, M), ASH (ortalama basamak yüksekliği) ve 2B/3B filtreler.
""",
    components=STYLUS_COMP, manual=STYLUS_MAN + "\n7. DektakXT: 'Hills & Valleys' modunu yapı tipine göre seçin; stilusun yapıdan düşmesini engelleyin.\n",
    troubleshooting=STYLUS_TS + [("'Stylus overrange' hatası", "Seçilen aralık yüksekliğe göre küçük.", "Daha büyük aralık (ör. 65.5 µm) seçin.")],
    limits=["Tarama uzunluğu 50 µm – 55 mm.", "Dikey aralık ≤ 1 mm; tekrarlanabilirlik ~4 Å (1σ, 0.1 µm basamak).", "Numune kalınlığı ≤ 50 mm, çap ≤ 200 mm."],
    safety=["Stilus kırılgan; kapak açıkken tabla hareketine dikkat."],
    references=["Bruker DektakXT User Manual", "ISO 5436-1"],
    measurements=_stylus_factory(" (DektakXT)", {"L": 2000.0, "v": 60.0, "F": 3.0, "R": 12.5, "range": 65.5, "noise": 0.4}),
))
