"""Yeni cihazlar (ROADMAP D23–D35): optik mikroskop, Hall ölçüm sistemi, UV-Vis-NIR/FTIR, FIB, TEM, 2B transfer istasyonu,
ıslak kimya tezgâhı, plazma asher, kritik nokta kurutucu, RGA, He sızıntı dedektörü, glovebox, partikül sayacı."""
import math

import numpy as np
from scipy import optimize, signal

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, fit_lorentz, time_process

lin = lambda a, b, n: np.linspace(a, b, int(n))


# =============================================================================
# D23 — Optik mikroskop: 2B malzeme optik kontrastı
# =============================================================================
FLAKES = {"Grafen": (lambda l: 2.6 - 1.3j, 0.335), "MoS2": (lambda l: 5.2 - 1.1j if l < 650 else 4.4 - 0.3j, 0.65),
          "hBN": (lambda l: 2.2 + 0j, 0.33), "WSe2": (lambda l: 4.8 - 1.2j if l < 760 else 4.2 - 0.2j, 0.7)}


def _stack_R(lam, layers, n_sub):
    """Dik geliş, transfer matrisi: layers = [(N, d_nm), ...] üstten; ortam hava."""
    M = np.eye(2, dtype=complex)
    n_prev = 1.0
    for N, d in layers:
        r = (n_prev - N) / (n_prev + N)
        t = 2 * n_prev / (n_prev + N)
        I = np.array([[1, r], [r, 1]]) / t
        delta = 2 * np.pi * N * d / lam
        Pm = np.array([[np.exp(1j * delta), 0], [0, np.exp(-1j * delta)]])
        M = M @ I @ Pm
        n_prev = N
    r = (n_prev - n_sub) / (n_prev + n_sub)
    t = 2 * n_prev / (n_prev + n_sub)
    M = M @ (np.array([[1, r], [r, 1]]) / t)
    return abs(M[1, 0] / M[0, 0]) ** 2


def _contrast(lam, p, ctx):
    n_f, d1 = FLAKES[p["mat"]]
    n_sio2 = 1.46
    n_si = ph.si_nk(lam).conjugate()
    R0 = _stack_R(lam, [(n_sio2, p["tox"])], n_si)
    R1 = _stack_R(lam, [(n_f(lam), d1 * p["N"]), (n_sio2, p["tox"])], n_si)
    C = (R0 - R1) / R0
    return {"C": C + ph.noise(ctx, 0.002), "R0": R0, "R1": R1}


om_c = Measurement("contrast", "2B malzeme optik kontrastı C(λ)",
                   "Bayrak ve çıplak SiO2/Si yansımalarının oranı: C = (R0 − R)/R0. İnce film girişimi tek katmanı bile görünür kılar.",
                   [P("l0", "Min. λ", 400.0, "nm", group="Tarama"), P("l1", "Maks. λ", 750.0, "nm", group="Tarama"), p_points(176),
                    P("mat", "Malzeme", "Grafen", choices=list(FLAKES), group="Numune"), P("N", "Katman sayısı", 1, "", min=1, max=50, group="Numune"),
                    P("tox", "SiO2 kalınlığı", 285.0, "nm", min=0, group="Alt tabaka", tip="90 nm ve 285 nm grafen için optimum (yeşil ışıkta en yüksek kontrast)")],
                   Ch("lam", "Dalga boyu", "nm"), [Ch("C", "Optik kontrast", ""), Ch("R0", "R (SiO2/Si)", ""), Ch("R1", "R (bayrak)", "")],
                   lambda p: lin(p["l0"], p["l1"], p["points"]), _contrast, None,
                   lambda d, p: (f"Maks. kontrast {np.max(d['C']):.3f} @ {d['lam'][np.argmax(d['C'])]:.0f} nm; yeşil (550 nm) filtre: {np.interp(550, d['lam'], d['C']):.3f}\n"
                                 "Grafende kontrast ~N ile doğrusal artar (N ≲ 10) → kamera görüntüsünde yeşil kanal kontrastı ile katman sayımı (Raman ile doğrulayın)."),
                   plot_y=["C"])


def _contrast_N(N, p, ctx):
    q = dict(p)
    q["N"] = int(N)
    return {"C": _contrast(p["lam"], q, ctx)["C"]}


om_n = Measurement("layers", "Kontrast – katman sayısı (kalibrasyon)", "Seçili dalga boyunda kontrastın N'ye bağlılığı: kamera görüntüsünden katman sayımı için kalibrasyon eğrisi.",
                   [P("Nmax", "Maks. katman", 10, "", min=1, max=100, group="Tarama"), P("lam", "Dalga boyu (filtre)", 550.0, "nm", group="Optik"),
                    P("mat", "Malzeme", "Grafen", choices=list(FLAKES), group="Numune"), P("tox", "SiO2 kalınlığı", 285.0, "nm", group="Alt tabaka"),
                    P("N", "(kullanılmaz)", 1, "", group="Numune")],
                   Ch("Nl", "Katman sayısı", ""), [Ch("C", "Kontrast", "")], lambda p: np.arange(1, int(p["Nmax"]) + 1), _contrast_N, None,
                   lambda d, p: f"Katman başına kontrast artışı ≈ {np.mean(np.diff(d['C'][:4])) if len(d['C']) > 3 else 0:.4f}; kontrast histogramındaki basamaklar katman sayısını verir.",
                   plot_y=["C"])

register(Instrument(
    key="optical_microscope", name="Optik Mikroskop (parlak/karanlık alan, DIC, 2B malzeme)", icon="🔎", categories=["karakterizasyon", "optik"],
    models="Olympus BX53M / MX63, Nikon Eclipse LV150N, Zeiss Axio Imager; dijital kamera + motorlu tabla",
    summary="Numune inceleme, litografi kontrolü, 2B malzeme bayrağı (flake) arama ve katman sayımı (optik kontrast), ölçüm.",
    physics=r"""
# Optik Mikroskop — Fizik
- **Çözünürlük (Abbe/Rayleigh)**: d = 0.61λ/NA (aydınlatma koşulu NA_kond = NA_obj iken); 100×/0.9 objektif + 550 nm → ~0.37 µm. Odak derinliği ~λ/NA².
- **Köhler aydınlatması**: alan ve açıklık diyaframlarıyla homojen aydınlatma ve kontrast/çözünürlük dengesi.
- **Kontrast modları**: parlak alan, karanlık alan (saçılan ışık: kenar, partikül), DIC/Nomarski (faz gradyanı → nm basamaklar görünür), polarize ışık (çift kırılma, Kerr).
- **2B malzeme optik kontrastı**: SiO2/Si alt tabaka bir Fabry–Perot girişim filtresi gibi davranır. Tek atomik katman faz/genliği değiştirir:
  C = (R0 − R)/R0, transfer matrisiyle hesaplanır (Blake ve ark. 2007). 90 ve 285 nm SiO2'de grafen kontrastı yeşilde ~%7–10.
""",
    components=[("Objektifler (5×–100×, uzun çalışma mesafeli)", "NA çözünürlüğü belirler; kriyostat penceresi için LWD."), ("Köhler aydınlatma + diyaframlar", "Homojen aydınlatma."),
                ("Filtreler (yeşil, polarizör, DIC prizması)", "Kontrast modları."), ("Kamera (renkli/mono CMOS)", "Görüntü ve kontrast analizi (beyaz dengesi sabit!)."),
                ("Motorlu XY tabla + otomatik odak", "Otomatik bayrak arama (mozaik tarama).")],
    manual="1. Köhler hizası (alan diyaframını odakla ve ortala). 2. Düşük büyütmede bul, yüksekte incele. 3. Kontrast ölçümü için sabit pozlama, beyaz dengesi ve ışık şiddeti; çıplak alt tabakadan referans. 4. Ölçek çubuğu kalibrasyonu (mikrometre lamı).",
    troubleshooting=[("Görüntü düzensiz aydınlanmış", "Köhler hizası bozuk.", "Alan/açıklık diyaframlarını yeniden hizalayın."), ("Kontrast değerleri tutarsız", "Otomatik pozlama/beyaz dengesi açık.", "Manuel ayarlara alın, her ölçümde referans alın.")],
    limits=["Lateral çözünürlük ~0.3–0.5 µm.", "Kontrast yöntemi alt tabaka oksit kalınlığına çok duyarlı (±5 nm)."],
    safety=["Yüksek parlaklıkta göz yorgunluğu; UV floresans modunda UV filtre."],
    references=["P. Blake et al., APL 91, 063124 (2007)", "D. B. Murphy, 'Fundamentals of Light Microscopy and Electronic Imaging'"],
    measurements=[om_c, om_n]))


# =============================================================================
# D24 — Hall ölçüm sistemi (yarıiletken, sıcaklık taraması)
# =============================================================================
def _hall_T(T, p, ctx):
    Nd, Ed = p["Nd"], p["Ed"] * 1e-3 * ph.e
    Nc = 2.5e19 * (p["mstar"]) ** 1.5 * (T / 300) ** 1.5  # cm⁻³
    # donör iyonlaşması (kompanzasyonsuz): n² /(Nd − n) = (Nc/2) exp(−Ed/kT)
    K = Nc / 2 * math.exp(-Ed / (ph.kB * T))
    n = (-K + math.sqrt(K * K + 4 * K * Nd)) / 2
    ni = math.sqrt(Nc * 1.0e19 * (T / 300) ** 1.5) * math.exp(-p["Eg"] * ph.e / (2 * ph.kB * T))
    n = n + ni
    mu_l = p["mu_L"] * (T / 300) ** -1.5
    mu_i = p["mu_I"] * (T / 300) ** 1.5 * (1e17 / Nd)
    mu = 1 / (1 / mu_l + 1 / mu_i)
    rho = 1 / (n * ph.e * mu)  # Ω·cm
    return {"n": n * (1 + ph.noise(ctx, 0.01)), "mu": mu * (1 + ph.noise(ctx, 0.01)), "rho": rho, "RH": -1 / (n * ph.e), "invT": 1000 / T}


def _hall_T_an(d, p):
    T, n = d["T"], d["n"]
    m = T < 0.5 * np.median(T)
    k, c, r2 = linfit(1000 / T[m], np.log(n[m])) if m.sum() > 4 else (0, 0, 0)
    Ed = -2 * k * 1000 * ph.kB / ph.e * 1e3
    kmu = int(np.argmax(d["mu"]))
    return (f"Donmuş bölge (freeze-out) eğimi → donör iyonlaşma enerjisi E_d ≈ {Ed:.1f} meV (model {p['Ed']} meV; ln n ∝ −E_d/2kT)\n"
            f"Maks. hareketlilik {d['mu'][kmu]:.0f} cm²/Vs @ {T[kmu]:.0f} K (düşük T: iyonize safsızlık ∝ T^1.5, yüksek T: fonon ∝ T^−1.5, Matthiessen)\n"
            "Üç bölge: donma (düşük T), doyma/tükenme (n ≈ N_d), içsel (yüksek T, n ≈ n_i).")


hall_T = Measurement("hall_T", "Hall + van der Pauw sıcaklık taraması n(T), µ(T), ρ(T)",
                     "Her sıcaklıkta van der Pauw ρ ve sabit alanda (±B) Hall gerilimi; taşıyıcı yoğunluğu ve hareketlilik.",
                     [P("T0", "Min. T", 30.0, "K", min=4, group="Tarama"), P("T1", "Maks. T", 600.0, "K", max=800, group="Tarama"), p_points(60, 500),
                      P("B", "Hall alanı", 0.55, "T", group="Ölçüm", tip="Kalıcı mıknatıs (HMS: 0.55 T) veya elektromıknatıs"),
                      P("Nd", "Donör yoğunluğu", 1e16, "cm⁻³", group="Numune modeli"), P("Ed", "Donör seviyesi", 45.0, "meV", group="Numune modeli", tip="Si:P 45 meV, Si:As 54 meV"),
                      P("Eg", "Bant aralığı", 1.12, "eV", group="Numune modeli"), P("mstar", "m*/me (DOS)", 1.08, "", group="Numune modeli"),
                      P("mu_L", "Fonon hareketliliği @300K", 1400.0, "cm²/Vs", group="Numune modeli"), P("mu_I", "Safsızlık hareketliliği @300K, 1e17", 2000.0, "cm²/Vs", group="Numune modeli")],
                     Ch("T", "Sıcaklık", "K"), [Ch("n", "Taşıyıcı yoğunluğu", "cm⁻³"), Ch("mu", "Hareketlilik", "cm²/Vs"), Ch("rho", "Özdirenç", "Ω·cm"),
                                                Ch("RH", "Hall katsayısı", "cm³/C"), Ch("invT", "1000/T", "1/K")],
                     lambda p: np.geomspace(p["T0"], p["T1"], int(p["points"])), _hall_T, None, _hall_T_an, plot_y=["n"], logy=True)

register(Instrument(
    key="hall_system", name="Hall Etkisi Ölçüm Sistemi (vdP + Hall, sıcaklıklı)", icon="🧲", categories=["olcum", "metroloji"],
    models="Ecopia HMS-3000/5000, Lake Shore 8400 / FastHall, MMR Technologies H-50",
    summary="Yarıiletken ve ince filmlerde taşıyıcı tipi, yoğunluğu, hareketliliği ve özdirencin otomatik van der Pauw + Hall ölçümü (80–800 K).",
    physics=r"""
# Hall Ölçüm Sistemi — Fizik
van der Pauw ρ ölçümü ve Hall gerilimi V_H = I·B/(n e t) birleştirilir. Hall hareketliliği µ_H = |R_H|/ρ. **Hall saçılma çarpanı** r_H = ⟨τ²⟩/⟨τ⟩² (1–1.9) nedeniyle
n_H = r_H·n. Ofset gerilimlerini (kontak yanlış hizası, termoelektrik) iptal etmek için tüm akım yönleri × ±B kombinasyonları ölçülür (8+8 ölçüm).
Sıcaklık bağımlılığı: donma bölgesi n ∝ exp(−E_d/2kT), doyma, içsel bölge n_i ∝ T^{3/2} exp(−E_g/2kT). Hareketlilik: Matthiessen 1/µ = 1/µ_L + 1/µ_I.
Yüksek dirençli numunelerde (> 10⁹ Ω) guard'lı elektrometre ve uzun oturma süresi; düşük hareketlilikte (< 1 cm²/Vs) AC alan Hall (FastHall) gerekir.
""",
    components=[("Kalıcı mıknatıs veya elektromıknatıs", "0.5–1 T; ±B için mıknatıs döndürülür veya akım ters çevrilir."), ("Akım kaynağı + voltmetre + anahtar matrisi", "vdP permütasyonları."),
                ("Sıcaklık hücresi (LN2 / fırın)", "80–800 K."), ("Yaylı prob kartı / numune tutucu", "Hızlı kontak.")],
    manual="1. Ohmik kontak kontrolü (I–V doğrusal). 2. Kalınlık girin. 3. Akımı V_H ≥ ~1 mV olacak şekilde seçin. 4. Ölçüm (tüm permütasyonlar). 5. Sıcaklık taraması için oturma süresi.",
    troubleshooting=[("Hall tipi ölçümden ölçüme değişiyor", "Düşük hareketlilik, büyük ofset, kontak sorunları.", "Akımı artırın, AC alan yöntemi, kontakları yenileyin."),
                     ("ρ simetri hatası > %10", "Homojen olmayan numune/kontak yerleşimi.", "Kontakları köşelere küçük yapın.")],
    limits=["Ölçüm aralığı ~10⁻⁴–10⁷ Ω·cm (cihaza bağlı).", "Hareketlilik alt sınırı DC'de ~1 cm²/Vs."],
    safety=["LN2 ve sıcak hücre; mıknatıs saçak alanı."],
    references=["NIST Hall Effect Measurements (nist.gov/pml/hall-effect)", "ASTM F76"],
    measurements=[hall_T]))


# =============================================================================
# D25 — UV-Vis-NIR ve FTIR
# =============================================================================
def _uvvis(lam, p, ctx):
    E = 1239.84 / lam
    Eg = p["Eg"]
    if p["trans"] == "Doğrudan izinli (n=1/2)":
        a = p["A"] * math.sqrt(max(E - Eg, 0)) / E
    else:
        a = p["A"] * max(E - Eg, 0) ** 2 / E
    a += p["urbach"] * math.exp((E - Eg) / p["Eu"]) if E < Eg else 0
    d = p["d"] * 1e-7  # cm
    Tr = math.exp(-a * d)
    nf, ns = p["n"], 1.5
    R = ((nf - 1) / (nf + 1)) ** 2
    fr = 1 + 0.25 * R * math.cos(4 * math.pi * nf * p["d"] / lam)   # ince film girişim saçakları
    T = (1 - R) ** 2 * Tr / (1 - R**2 * Tr**2) * fr
    A = -math.log10(max(T, 1e-6))
    return {"T": 100 * T + ph.noise(ctx, 0.1), "Abs": A, "alpha": a, "tauc": (a * E) ** (2 if p["trans"].startswith("Doğrudan") else 0.5), "E": E}


def _uvvis_an(d, p):
    E, y = d["E"], d["tauc"]
    o = np.argsort(E)
    E, y = E[o], y[o]
    m = (y > 0.2 * np.max(y)) & (y < 0.7 * np.max(y))
    k, c, r2 = linfit(E[m], y[m]) if m.sum() > 3 else (1, 0, 0)
    Eg = -c / k
    return (f"Tauc grafiği ((αhν)^{'2' if p['trans'].startswith('Doğrudan') else '1/2'} – hν) doğrusal bölge ekstrapolasyonu: E_g = {Eg:.3f} eV (model {p['Eg']} eV, R²={r2:.4f})\n"
            "α = 2.303·A/d (yansıma düzeltmesiz). İnce filmlerde girişim saçakları α'yı bozar → yansımayı da ölçün (R+T) veya Swanepoel yöntemi.")


uvvis = Measurement("uvvis", "Geçirgenlik/soğurma spektrumu + Tauc analizi",
                    "Çift ışınlı spektrofotometre ile T(λ); soğurma katsayısı α ve Tauc grafiğiyle bant aralığı.",
                    [P("l0", "Min. λ", 250.0, "nm", group="Tarama"), P("l1", "Maks. λ", 1100.0, "nm", max=3300, group="Tarama"), p_points(851),
                     P("Eg", "Bant aralığı (model)", 3.3, "eV", group="Numune modeli", tip="ZnO 3.3, TiO2 3.2, GaN 3.4, MoS2 (dolaylı) 1.3"),
                     P("trans", "Geçiş tipi", "Doğrudan izinli (n=1/2)", choices=["Doğrudan izinli (n=1/2)", "Dolaylı (n=2)"], group="Numune modeli"),
                     P("A", "Soğurma ölçeği", 2e5, "1/cm·eV^½", group="Numune modeli"), P("d", "Film kalınlığı", 300.0, "nm", group="Numune modeli"),
                     P("n", "Kırılma indisi", 2.0, "", group="Numune modeli"), P("urbach", "Urbach kuyruğu genliği", 2e3, "1/cm", group="Numune modeli"),
                     P("Eu", "Urbach enerjisi", 0.08, "eV", group="Numune modeli")],
                    Ch("lam", "Dalga boyu", "nm"), [Ch("T", "Geçirgenlik", "%"), Ch("Abs", "Absorbans", ""), Ch("alpha", "α", "1/cm"), Ch("tauc", "Tauc (αhν)^n", ""), Ch("E", "hν", "eV")],
                    lambda p: lin(p["l0"], p["l1"], p["points"]), _uvvis, None, _uvvis_an, plot_y=["T"])

FTIR_BANDS = {"SiO2 (termal/PECVD)": [(1075, 70, 1.0), (810, 40, 0.15), (460, 40, 0.5)],
              "SiNx (PECVD, H'li)": [(840, 120, 1.0), (2170, 60, 0.08), (3340, 60, 0.06)],
              "Organik (PMMA)": [(1730, 25, 1.0), (2950, 40, 0.3), (1150, 40, 0.6), (1450, 30, 0.3)]}


def _ftir(k, p, ctx):
    a = 0.0
    for k0, w, A in FTIR_BANDS[p["mat"]]:
        a += A * ph.lorentz(k, k0, w / 2)
    a *= p["d"] / 100
    co2 = p["co2"] * ph.gauss(k, 2350, 15)
    h2o = p["h2o"] * (0.3 * abs(math.sin(k / 6.0)) * (ph.gauss(k, 1600, 120) + ph.gauss(k, 3750, 120)))
    T = 10 ** (-(a + co2 + h2o))
    return {"T": 100 * T + ph.noise(ctx, 0.05), "Abs": a + co2 + h2o}


ftir = Measurement("ftir", "FTIR soğurma spektrumu",
                   "Michelson interferometre + Fourier dönüşümü ile kızılötesi titreşim bantları; arka plan (alt tabaka) ile oranlama, CO2/H2O purge etkisi.",
                   [P("k0", "Min. dalga sayısı", 400.0, "cm⁻¹", group="Tarama"), P("k1", "Maks. dalga sayısı", 4000.0, "cm⁻¹", group="Tarama"), p_points(1801),
                    P("res", "Çözünürlük", 4.0, "cm⁻¹", group="Spektrometre"), P("mat", "Film", list(FTIR_BANDS)[0], choices=list(FTIR_BANDS), group="Numune modeli"),
                    P("d", "Film kalınlığı", 100.0, "nm", group="Numune modeli"), P("co2", "Atmosferik CO2", 0.05, "", group="Ortam"),
                    P("h2o", "Atmosferik su buharı", 0.03, "", group="Ortam", tip="N2 purge ile azaltın; arka planı aynı purge durumunda alın.")],
                   Ch("k", "Dalga sayısı", "cm⁻¹"), [Ch("T", "Geçirgenlik", "%"), Ch("Abs", "Absorbans", "")],
                   lambda p: lin(p["k1"], p["k0"], p["points"]), _ftir, None,
                   lambda d, p: ("Bantlar: Si–O–Si gerilme ~1075, Si–N ~840, Si–H ~2170, N–H ~3340, C=O ~1730 cm⁻¹. Si–H/N–H integral alanları H içeriğini verir (Lanford–Rand).\n"
                                 "Çözünürlük Δν̃ = 1/(maks. optik yol farkı). 2350 cm⁻¹ CO2 ve 1300–2000 cm⁻¹ su bantları purge eksikliğini gösterir."),
                   plot_y=["T"])

register(Instrument(
    key="uvvis_ftir", name="UV-Vis-NIR Spektrofotometre ve FTIR", icon="🌈", categories=["optik", "karakterizasyon"],
    models="Agilent Cary 5000/7000, PerkinElmer Lambda 1050, Shimadzu UV-3600; Bruker Vertex 70 / Invenio FTIR, Thermo Nicolet iS50",
    summary="Optik geçirgenlik, yansıma ve soğurma (190–3300 nm): bant aralığı (Tauc), film kalınlığı (girişim); FTIR ile kimyasal bağlar ve H içeriği.",
    physics=r"""
# UV-Vis-NIR ve FTIR — Fizik
- **Beer–Lambert**: I = I0 e^{−αd}, A = −log10 T. **Tauc**: (αhν)^{1/n} = B(hν − E_g), n = 1/2 doğrudan izinli, 2 dolaylı geçiş. **Urbach kuyruğu**: α ∝ exp((E − E_g)/E_U) düzensizlik ölçüsü.
- Çift ışın (numune + referans) ve monokromatör; dedektör geçişleri (PMT → InGaAs → PbS) ~800/1600 nm'de basamak artefaktı verebilir.
- İnce film girişimi: maksimumlar 2nd = mλ → n veya d (Swanepoel). Entegre küre: saçılan ışık dahil toplam T/R.
- **FTIR**: Michelson interferometrede hareketli ayna ile interferogram I(δ); Fourier dönüşümü spektrumu verir. Fellgett (çoklu kanal) ve Jacquinot (yüksek ışık geçişi) avantajları.
  HeNe referans lazeri ile dalga sayısı doğruluğu (Connes avantajı). Moleküler titreşimler: kuvvet sabiti k ve indirgenmiş kütle µ ile ν̃ = (1/2πc)√(k/µ).
""",
    components=[("Döteryum + halojen lambalar", "UV ve görünür/NIR kaynaklar."), ("Çift monokromatör", "Kaçak ışığı azaltır."), ("PMT / InGaAs / PbS dedektörler", "Dalga boyu bölgeleri."),
                ("Entegre küre (opsiyon)", "Saçılan ışık dahil ölçüm."), ("FTIR: globar kaynak, KBr ışın bölücü, interferometre", "Orta IR."),
                ("DTGS / MCT dedektör", "MCT LN2 soğutmalı, yüksek hassasiyet."), ("ATR aksesuarı", "Yüzey/ince film ölçümü.")],
    manual="1. Lamba ısınması. 2. Taban çizgisi (baseline): boş/alt tabaka referansı. 3. Numune ölçümü. 4. FTIR: N2 purge, arka plan, numune (aynı tarama sayısı). 5. Analiz.",
    troubleshooting=[("Dedektör geçişinde basamak", "Dedektör değişimi kalibrasyonu.", "Geçiş düzeltmesi; çakışan bölgede yeniden ölçüm."), ("FTIR'de CO2/H2O bantları", "Purge yetersiz.", "Purge süresini artırın, arka planı tazeleyin.")],
    limits=["UV-Vis-NIR: 175–3300 nm; FTIR: 7500–350 cm⁻¹ (KBr).", "Absorbans doğrusallığı ~A < 3–4."],
    safety=["UV lamba; LN2 (MCT)."], references=["J. Tauc, Mater. Res. Bull. 3, 37 (1968)", "P. R. Griffiths & J. A. de Haseth, 'Fourier Transform Infrared Spectrometry'"],
    measurements=[uvvis, ftir]))


# =============================================================================
# D26 — FIB
# =============================================================================
def _fib_mill(D, p, ctx):
    Y = {"Si": 2.6, "SiO2": 2.0, "Au": 15.0, "Pt": 7.0, "Cu": 9.0, "W": 2.5}[p["mat"]] * (p["kV"] / 30) ** 0.3
    rho_n = {"Si": 5.0e22, "SiO2": 2.2e22, "Au": 5.9e22, "Pt": 6.6e22, "Cu": 8.5e22, "W": 6.3e22}[p["mat"]]
    dose = D * 1e-9 / ph.e * 1e8  # nC/µm² → iyon/cm²
    depth = Y * dose / rho_n * 1e7 * (1 - 0.15 * min(D / 50, 1))  # nm; yeniden birikim ile hafif doyum
    return {"depth": depth * (1 + ph.noise(ctx, 0.02)), "rate": Y / rho_n * 1e7 * p["I"] * 1e-12 / ph.e / (p["A"] * 1e-8) * 60}


fib_mill = Measurement("mill", "Frezeleme derinliği – iyon dozu",
                       "Ga⁺ (veya Xe⁺ plazma FIB) ile dikdörtgen kutu frezeleme; derinlik = Y·doz/n. Malzemeye özgü verim kalibrasyonu.",
                       [P("D0", "Min. doz", 0.5, "nC/µm²", group="Tarama"), P("D1", "Maks. doz", 50.0, "nC/µm²", group="Tarama"), p_points(20),
                        P("mat", "Malzeme", "Si", choices=["Si", "SiO2", "Au", "Pt", "Cu", "W"], group="Numune"),
                        P("kV", "Hızlandırma", 30.0, "kV", choices=[2.0, 5.0, 8.0, 16.0, 30.0], group="İyon demeti"), P("I", "Demet akımı", 100.0, "pA", group="İyon demeti"),
                        P("A", "Frezeleme alanı", 10.0, "µm²", group="İyon demeti")],
                       Ch("D", "Doz", "nC/µm²"), [Ch("depth", "Derinlik", "nm"), Ch("rate", "Derinlik hızı", "nm/dk")], lambda p: np.geomspace(p["D0"], p["D1"], int(p["points"])),
                       _fib_mill, None, lambda d, p: (lambda m: f"Hacimsel frezeleme oranı ≈ {m[0]:.1f} nm/(nC/µm²) → {m[0] * 1e-3:.3f} µm³/nC (tablolarla karşılaştırın: Si ~0.27 µm³/nC)")(linfit(d["D"][:8], d["depth"][:8])),
                       plot_y=["depth"])


def _lamella(t, p, ctx):
    st = ctx["state"]
    st.setdefault("w", p["w0"])
    steps = [(30, 1000, 300), (30, 300, 100), (30, 100, 50), (5, 30, 0), (2, 20, 0)]  # (kV, pA, hedef nm)
    stage = 0
    for i, (kV, I, tgt) in enumerate(steps):
        if st["w"] > max(tgt, p["wfinal"]):
            stage = i
            break
    else:
        stage = len(steps) - 1
    kV, I, tgt = steps[stage]
    rate = 0.12 * I / 100 * (kV / 30) ** 0.5  # nm/s (her iki yüz)
    if st["w"] > p["wfinal"]:
        st["w"] = max(st["w"] - rate * p["dt"], p["wfinal"])
    amorph = 22 * (kV / 30) ** 0.8  # nm (her yüzdeki amorf/Ga hasar katmanı)
    return {"w": st["w"], "kV": kV, "I": I, "amorph": amorph}


fib_lam = time_process("lamella", "TEM lameli inceltme (kademeli kV/akım)",
                       "Lamel 30 kV yüksek akımdan düşük akıma, son temizlik 5 kV ve 2 kV'de; amorf hasar katmanı kV ile azalır.",
                       [P("w0", "Başlangıç kalınlığı", 1500.0, "nm", group="Numune"), P("wfinal", "Hedef kalınlık", 60.0, "nm", min=10, group="Numune"),
                        P("duration", "Süre", 8000.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 10.0, "s", group="Zamanlama")],
                       [Ch("w", "Lamel kalınlığı", "nm"), Ch("kV", "Demet gerilimi", "kV"), Ch("I", "Demet akımı", "pA"), Ch("amorph", "Amorf yüzey katmanı", "nm")],
                       _lamella, analyze=lambda d, p: (f"Son kalınlık {d['w'][-1]:.0f} nm; son temizlik {d['kV'][-1]:.0f} kV → amorf katman ~{d['amorph'][-1]:.1f} nm/yüz\n"
                                                        "Kalınlık SEM SE kontrastı (5 kV'de lamel şeffaflaşır) veya EELS log-ratio ile izlenir. HRTEM için < 50 nm ve 2 kV temizlik önerilir."),
                       plot_y=["w"])

register(Instrument(
    key="fib", name="FIB-SEM (Odaklanmış İyon Demeti)", icon="🔪", categories=["fabrikasyon", "karakterizasyon"],
    models="Thermo Fisher Helios 5 / Scios 2, Zeiss Crossbeam 550, TESCAN AMBER (Ga⁺), Helios Hydra (plazma Xe⁺)",
    summary="Ga⁺/Xe⁺ iyon demeti ile nanometre hassasiyetinde frezeleme, kesit alma, TEM lameli hazırlama, iyon/elektron destekli biriktirme (Pt, W), devre düzenleme.",
    physics=r"""
# FIB — Fizik
- **Sıvı metal iyon kaynağı (LMIS)**: W iğne üzerindeki Ga sıvısı güçlü alanla Taylor konisine çekilir, alan buharlaşmasıyla Ga⁺ yayılır (enerji yayılımı ~5 eV). Plazma FIB (Xe⁺) ~100 kat yüksek akım.
- **Püskürtme**: 30 keV Ga⁺, Si'de Y ≈ 2–3 atom/iyon; hacim oranı ~0.27 µm³/nC. Yeniden birikim (redeposition) yüksek en-boy oranlı yapılarda derinliği sınırlar.
- **Hasar**: Ga implantasyonu ve amorflaşma (30 kV'de Si'de ~20–30 nm) → son temizlik 5 kV/2 kV'de; manyetik/süperiletken numunelerde Ga kirlenmesi özellikleri bozar.
- **GIS (gaz enjeksiyonu)**: organometalik öncül (MeCpPtMe3, W(CO)6) demetle ayrıştırılır → yerel metal biriktirme (koruyucu kapak, kontak); XeF2/H2O ile seçici aşındırma.
- Çift demet: SEM ile tahribatsız gözlem, iyon demeti 52° eğik; kesişme noktası (coincidence) hizası.
""",
    components=[("Ga LMIS / Xe plazma kaynağı", "İyon üretimi."), ("İyon kolonu (elektrostatik lensler, açıklıklar)", "1 pA–65 nA akım seçimi."),
                ("SEM kolonu", "Eşzamanlı görüntüleme."), ("GIS (Pt, W, C, XeF2)", "Biriktirme/aşındırma."), ("Mikromanipülatör (EasyLift/Omniprobe)", "Lamel taşıma."),
                ("Eğilebilir tabla (52° eucentric)", "Kesit geometrisi.")],
    manual="1. Eucentric yükseklik ve kesişme noktası. 2. Bölgeyi Pt kapakla koru (önce e-demet, sonra iyon Pt). 3. Kaba frezeleme (yüksek akım), temizleme kesitleri (düşük akım). 4. Lamel: U-kesim, manipülatöre kaynak, ızgaraya transfer, kademeli inceltme. 5. Düşük kV temizlik.",
    troubleshooting=[("Perdeleme (curtaining) çizgileri", "Farklı frezeleme hızlı katmanlar, pürüzlü yüzey.", "Kalın Pt kapak, ters yönden frezeleme, düşük akım."),
                     ("Lamel bükülüyor", "Gerilme, aşırı incelme.", "Pencere (window) inceltme, destek çerçevesi bırakın."),
                     ("Demet kayması (drift)", "Yüklenme, termal.", "Yük dengeleme, drift düzeltme işaretleri.")],
    limits=["Çözünürlük ~3–5 nm (Ga, düşük akım).", "Akım 1 pA–65 nA (Ga), 2.5 µA'e kadar (Xe).", "Ga implantasyonu kaçınılmaz."],
    safety=["Yüksek gerilim; Ga kaynağı değişimi yetkili personel.", "GIS öncülleri toksik/piroforik olabilir (W(CO)6 toksik)."],
    references=["L. A. Giannuzzi & F. A. Stevie, 'Introduction to Focused Ion Beams' (Springer)"],
    measurements=[fib_mill, fib_lam]))


# =============================================================================
# D27 — TEM: SAED + EELS
# =============================================================================
def _saed(r, p, ctx):
    a = p["a"]
    hkls = {"fcc": [((1, 1, 1), 8), ((2, 0, 0), 6), ((2, 2, 0), 12), ((3, 1, 1), 24), ((2, 2, 2), 8), ((4, 0, 0), 6), ((3, 3, 1), 24), ((4, 2, 0), 24)],
            "bcc": [((1, 1, 0), 12), ((2, 0, 0), 6), ((2, 1, 1), 24), ((2, 2, 0), 12), ((3, 1, 0), 24), ((2, 2, 2), 8), ((3, 2, 1), 48)]}[p["lat"]]
    I = p["bg"] * math.exp(-r / 6)
    for (h, k, l), mult in hkls:
        d = a / math.sqrt(h * h + k * k + l * l)
        R = 1 / d  # 1/Å (ters uzay)
        I += mult / 10 * math.exp(-0.5 * R**2) * ph.gauss(r, R, p["w"])
    return {"I": I * (1 + ph.noise(ctx, 0.02)), "d": 1 / r if r > 0 else float("nan")}


def _saed_an(d, p):
    pk, _ = signal.find_peaks(d["I"], prominence=0.05 * np.max(d["I"]))
    rows = [f"  1/d = {d['r'][i]:.3f} Å⁻¹ → d = {1 / d['r'][i]:.4f} Å" for i in pk[:8]]
    ratios = [(d["r"][i] / d["r"][pk[0]]) ** 2 for i in pk[:6]] if len(pk) else []
    return ("Halka yarıçapları (R = λL/d, kamera sabiti λL ile kalibre):\n" + "\n".join(rows) +
            f"\n(R/R₁)² oranları: {', '.join(f'{x:.2f}' for x in ratios)} → fcc: 1, 1.33, 2.67, 3.67 · bcc: 1, 2, 3, 4\n"
            "Kamera sabitini bilinen standartla (Au, Al polikristal) kalibre edin; d doğruluğu ~%1.")


saed = Measurement("saed", "SAED halka deseni (polikristal kırınım)",
                   "Seçili alan kırınımı radyal profili: Bragg halkaları R = λL/d; kristal yapı ve kafes parametresi.",
                   [P("r0", "Min. 1/d", 0.2, "1/Å", group="Tarama"), P("r1", "Maks. 1/d", 1.3, "1/Å", group="Tarama"), p_points(800),
                    P("kV", "Hızlandırma", 200.0, "kV", choices=[80.0, 120.0, 200.0, 300.0], group="Demet"),
                    P("lat", "Örgü", "fcc", choices=["fcc", "bcc"], group="Numune modeli"), P("a", "Kafes sabiti", 4.078, "Å", group="Numune modeli", tip="Au 4.078, Pt 3.924, Al 4.05 (fcc); Fe 2.866 (bcc)"),
                    P("w", "Halka genişliği", 0.006, "1/Å", group="Numune modeli"), P("bg", "Arka plan", 0.5, "", group="Numune modeli")],
                   Ch("r", "Ters uzay yarıçapı 1/d", "1/Å"), [Ch("I", "Radyal şiddet", "a.u."), Ch("d", "d", "Å")], lambda p: lin(p["r0"], p["r1"], p["points"]), _saed, None, _saed_an, plot_y=["I"])


def _eels(E, p, ctx):
    tl = p["tl"]
    sz = p["dE"] / 2.355
    zlp = math.exp(-tl) * ph.gauss(E, 0, sz) / (sz * math.sqrt(2 * math.pi))   # alan-normalize (Poisson: I_n = I_t e^{−t/λ}(t/λ)^n/n!)
    Ep = p["Ep"]
    pl = 0.0
    for n in (1, 2, 3):
        pl += math.exp(-tl) * tl**n / math.factorial(n) * ph.lorentz(E, n * Ep, p["Gp"] / 2) / (p["Gp"] / 2 * math.pi)
    edge = p["edgeA"] * (E > p["Eedge"]) * (p["Eedge"] / max(E, 1)) ** 3 if E > p["Eedge"] else 0
    bgpl = 5e-4 * tl * (max(E, 1) / 50) ** -3 if E > 30 else 0
    return {"I": zlp + pl + edge + bgpl + abs(ph.noise(ctx, 1e-5))}


def _eels_an(d, p):
    E, I = d["E"], d["I"]
    dE = E[1] - E[0]
    I0 = np.sum(I[np.abs(E) < 3 * p["dE"]]) * dE
    It = np.sum(I[E < 150]) * dE      # düşük kayıp bölgesi (çekirdek kenarları hariç)
    tl = math.log(It / I0)
    m = (E > 5) & (E < 40)
    Ep = E[m][np.argmax(I[m])]
    return (f"Log-ratio kalınlık t/λ = ln(I_t/I_0) = {tl:.3f} (model {p['tl']}); λ ≈ 100–150 nm (200 kV) → t ≈ {tl * 120:.0f} nm\n"
            f"Hacim plazmon tepesi E_p ≈ {Ep:.1f} eV → serbest elektron yoğunluğu n = ε0 m (E_p/ħ)²/e² = {8.854e-12 * ph.me * (Ep * ph.e / ph.hbar) ** 2 / ph.e**2:.3g} m⁻³\n"
            f"Çekirdek kaybı kenarı {p['Eedge']} eV: element tanımlama (C-K 284, N-K 401, O-K 532, Fe-L 708, Co-L 779); kenar yakın yapısı (ELNES) oksidasyon durumunu verir.")


eels = Measurement("eels", "EELS spektrumu (sıfır kayıp, plazmon, çekirdek kenarı)",
                   "İletilen elektronların enerji kaybı: kalınlık (log-ratio), plazmon (elektron yoğunluğu), çekirdek kenarları (element, kimyasal durum).",
                   [P("E0", "Min. kayıp", -5.0, "eV", group="Tarama"), P("E1", "Maks. kayıp", 800.0, "eV", group="Tarama"), p_points(4000, 20000),
                    P("dE", "Enerji çözünürlüğü (ZLP FWHM)", 1.0, "eV", group="Spektrometre", tip="Monokromatörlü sistemlerde ~0.1–0.3 eV"),
                    P("tl", "Kalınlık t/λ", 0.5, "", min=0.01, max=3, group="Numune modeli"), P("Ep", "Plazmon enerjisi", 16.7, "eV", group="Numune modeli", tip="Si 16.7, Al 15.0, Cu ~20"),
                    P("Gp", "Plazmon genişliği", 3.7, "eV", group="Numune modeli"), P("Eedge", "Çekirdek kenarı", 532.0, "eV", group="Numune modeli"),
                    P("edgeA", "Kenar şiddeti", 0.002, "", group="Numune modeli")],
                   Ch("E", "Enerji kaybı", "eV"), [Ch("I", "Şiddet", "a.u.")], lambda p: lin(p["E0"], p["E1"], p["points"]), _eels, None, _eels_an, plot_y=["I"], logy=True)

register(Instrument(
    key="tem", name="TEM / STEM (geçirimli elektron mikroskobu)", icon="🔭", categories=["karakterizasyon"],
    models="Thermo Fisher Talos F200X / Spectra 300, JEOL JEM-ARM200F, Hitachi HF5000; Gatan GIF (EELS), Super-X EDS",
    summary="Atomik çözünürlüklü görüntüleme (HRTEM, HAADF-STEM), kırınım (SAED, CBED), EELS/EDS kimyasal analiz; arayüz ve kusur yapısı.",
    physics=r"""
# TEM — Fizik
- 200 kV elektronun dalga boyu (göreli): λ = h/√(2m0eV(1 + eV/2m0c²)) = 2.51 pm. Çözünürlük aberasyonlarla sınırlı; Cs düzelticilerle < 0.1 nm (STEM).
- **Kırınım**: Bragg açıları küçük (~0.5°), Ewald küresi neredeyse düz → kesit (zone axis) desenleri. Kamera denklemi R·d = λL.
- **Kontrast**: genlik (kütle-kalınlık, kırınım), faz (HRTEM, kontrast transfer fonksiyonu CTF, Scherzer odak), Z-kontrast HAADF-STEM (I ∝ Z^~1.7).
- **EELS**: sıfır kayıp tepesi, plazmonlar (E_p = ħ√(ne²/ε0m)), iç kabuk iyonlaşma kenarları; log-ratio kalınlık t/λ = ln(I_t/I_0).
- Numune kalınlığı ≲ 100 nm (HRTEM < 50 nm): FIB lameli, iyon inceltme, ultramikrotom.
""",
    components=[("FEG tabanca (X-FEG/soğuk FEG)", "Yüksek uyumluluk ve parlaklık."), ("Kondenser/objektif/projektör lensleri", "Görüntü/kırınım modları."),
                ("Cs düzeltici (opsiyon)", "Atomik çözünürlük."), ("Objektif ve seçili alan açıklıkları", "Kontrast ve SAED."),
                ("Kamera (CMOS/direkt elektron dedektörü)", "Görüntü ve kırınım."), ("HAADF/ABF STEM dedektörleri", "Z-kontrast."), ("EELS spektrometresi + EDS dedektörleri", "Kimyasal analiz."),
                ("Numune tutucu (çift eğim, kriyo, ısıtma, biaslı)", "Zone axis hizası ve in-situ deneyler.")],
    manual="1. Numuneyi tutucuya yükleyin, plazma temizliği. 2. Kolon hizası (gun tilt/shift, kondenser, voltaj merkezleme). 3. Eucentric yükseklik. 4. Zone axis'e eğim (Kikuchi çizgileri). 5. Görüntü/kırınım/EELS. 6. Demet hasarına dikkat (doz).",
    troubleshooting=[("Görüntü bulanık, astigmat", "Objektif astigmatizması, kontaminasyon.", "Stigmatör ayarı (amorf kenarda FFT ile), plazma temizliği."),
                     ("Numune hızla hasar görüyor", "Yüksek doz, radyoliz/çarpma hasarı.", "Düşük doz modu, düşük kV (80 kV), kriyo tutucu.")],
    limits=["Numune kalınlığı < ~100 nm.", "Manyetik numuneler objektif lens alanında mıknatıslanır (Lorentz modu için lens kapalı)."],
    safety=["Yüksek gerilim ve X-ışını (kapalı kolon); kriyo sıvılar."],
    references=["D. B. Williams & C. B. Carter, 'Transmission Electron Microscopy' (Springer)", "R. F. Egerton, 'Electron Energy-Loss Spectroscopy in the Electron Microscope'"],
    measurements=[saed, eels]))


# =============================================================================
# D28 — 2B malzeme transfer istasyonu
# =============================================================================
def _transfer(t, p, ctx):
    seq = [(0, 25), (p["t_heat1"], p["Tpick"]), (p["t_heat1"] + p["hold"], p["Tpick"]), (p["t_heat1"] + p["hold"] + 120, 40),
           (p["t_heat1"] + p["hold"] + 240, 40), (p["t_heat1"] + p["hold"] + 360, p["Trel"]), (p["t_heat1"] + p["hold"] + 480, p["Trel"])]
    ts = [a for a, _ in seq]
    Ts = [b for _, b in seq]
    T = float(np.interp(t, ts, Ts))
    Tg = p["Tg"]
    adh = 1 / (1 + math.exp(-(T - Tg) / 4))       # PC/PPC yumuşaması → yapışma
    melt = 1 / (1 + math.exp(-(T - p["Tm"]) / 3))  # erime → bırakma (release)
    phase = 0 if t < p["t_heat1"] else (1 if t < p["t_heat1"] + p["hold"] + 240 else 2)
    return {"T": T + ph.noise(ctx, 0.2), "adhesion": adh * (1 - melt), "melt": melt, "phase": phase}


transfer = time_process("pc_transfer", "PC/PDMS damga ile toplama ve bırakma (sıcaklık profili)",
                        "Kuru transfer: damga bayrağa değdirilip ısıtılır (PC yapışır), soğutulup kaldırılır; hedefte PC erime sıcaklığı üstünde bırakılır.",
                        [P("Tpick", "Toplama sıcaklığı", 90.0, "°C", group="Reçete"), P("Trel", "Bırakma sıcaklığı", 180.0, "°C", group="Reçete"),
                         P("t_heat1", "Isıtma süresi", 180.0, "s", group="Reçete"), P("hold", "Toplama bekleme", 120.0, "s", group="Reçete"),
                         P("Tg", "PC camsı geçiş (etkin)", 85.0, "°C", group="Polimer"), P("Tm", "PC erime/bırakma", 170.0, "°C", group="Polimer"),
                         P("duration", "Süre", 1000.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 1.0, "s", group="Zamanlama")],
                        [Ch("T", "Tabla sıcaklığı", "°C"), Ch("adhesion", "Damga yapışması (göreli)", ""), Ch("melt", "PC erimiş oranı", ""), Ch("phase", "Aşama (0:yaklaşma,1:toplama,2:bırakma)", "")],
                        _transfer, analyze=lambda d, p: ("Toplama: T ≈ Tg civarında PC yumuşar ve van der Waals temas alanı artar; yavaş geri çekme (µm/s) bayrağı alır.\n"
                                                          "Bırakma: T > Tm'de PC erir, hedefe kalır; ardından kloroformda (veya DCM) PC çözülür, IPA durulama.\n"
                                                          "Kabarcıkları (bubble) temas cephesini yavaş ilerleterek dışarı itin; hBN/grafen/hBN'de 'hot pick-up' (110–120 °C) kabarcıkları azaltır."),
                        plot_y=["T", "adhesion"])

register(Instrument(
    key="transfer_station", name="2B Malzeme Transfer İstasyonu", icon="🪄", categories=["fabrikasyon"],
    models="HQ Graphene 2D transfer system, Everbeing, ev yapımı (mikromanipülatör + ısıtmalı tabla + uzun çalışma mesafeli mikroskop), glovebox içi transfer",
    summary="Ekfoliye edilmiş 2B kristalleri (grafen, hBN, TMD, CrI3) polimer damga ile toplayıp hizalayarak van der Waals heteroyapılar oluşturma.",
    physics=r"""
# Kuru Transfer — Fizik
- **Mekanizma**: yapışma enerjisi farkı. Damga (PC/PPC/PDMS) ile bayrak arasındaki yapışma, bayrak–alt tabaka yapışmasını aşmalıdır. Polimer camsı geçiş sıcaklığında
  (PC ~150 °C bulk, ince filmde etkin ~80–100 °C) yumuşar, temas alanı ve yapışma artar. **Hızlı geri çekme** (viskoelastik PDMS'te yapışma hıza bağlı) toplamayı kolaylaştırır.
- **hBN ile toplama** (van der Waals pick-up): hBN üst katman diğer bayrakları alt tabakadan "koparır" → polimer sadece hBN'e değer, arayüzler temiz kalır.
- **Kabarcıklar**: hapsolmuş hidrokarbon/su; temas cephesinin yavaş ilerlemesi ve yüksek sıcaklıkta toplama ile dışarı itilir (self-cleaning).
- **Büküm açısı (twistronics)**: "kes ve topla" (tear-and-stack) ile kontrollü açı; büyülü açı grafen (~1.1°).
""",
    components=[("Isıtmalı numune tablası (oda T–200 °C) + döner tabla", "Sıcaklık ve açı hizası (±0.1°)."), ("XYZ mikromanipülatör + cam lam tutucu", "Damga konumlandırma (µm)."),
                ("Uzun çalışma mesafeli mikroskop + kamera", "Damga içinden hizalama."), ("PDMS/PC damga", "Polimer stamp (cam üzerinde PDMS damla + PC film)."),
                ("Glovebox (hava duyarlı malzemeler)", "CrI3, BP, NbSe2 için.")],
    manual="1. PC (%6 kloroformda) filmi + PDMS damga hazırla. 2. Bayrakları optik kontrastla seç. 3. Damga ile hBN'i topla (Tpick). 4. Sırayla diğer katmanları vdW toplama. 5. Hedefe hizala, Trel'de bırak. 6. PC'yi kloroformda çöz, tavla (forming gas, 350 °C).",
    troubleshooting=[("Bayrak toplanmıyor", "Yapışma yetersiz (sıcaklık düşük, kirli yüzey).", "Sıcaklığı artırın; alt tabakayı O2 plazmasız temiz ekfoliye edin; daha kalın hBN."),
                     ("Yığında kabarcık", "Hapsolmuş kirlilik.", "Yavaş temas cephesi, sıcak toplama, sonradan AFM ile 'ironing'."),
                     ("PC hedefte kalmıyor/yırtılıyor", "Bırakma sıcaklığı düşük.", "Trel'i artırın (180 °C), yavaş geri çekme.")],
    limits=["Tabla sıcaklığı ≤ 200 °C (PC); hizalama ~1 µm.", "Hava duyarlı malzemelerde glovebox zorunlu."],
    safety=["Kloroform/DCM toksik: çeker ocak.", "Sıcak tabla."], references=["L. Wang et al., Science 342, 614 (2013)", "P. J. Zomer et al., APL 105, 013101 (2014)"],
    measurements=[transfer]))


# =============================================================================
# D29 — Islak kimya tezgâhı (ıslak aşındırma + lift-off)
# =============================================================================
WET = {"SiO2 — BOE 6:1": (80.0, 0.4), "Si — KOH %30 (100)": (1000.0, 0.6), "Al — PAN (H3PO4/HNO3/AcOH)": (100.0, 0.5),
       "Au — KI/I2": (500.0, 0.3), "Cr — Cr etchant (CAN)": (80.0, 0.4), "Ti — %1 HF": (300.0, 0.5), "Cu — FeCl3": (2000.0, 0.35)}


def _wet_rate(T, p, ctx):
    r0, Ea = WET[p["chem"]]
    r = r0 * math.exp(-Ea * ph.e / ph.kB * (1 / (T + 273.15) - 1 / 296.15))
    return {"rate": r * (1 + ph.noise(ctx, 0.02)), "lnr": math.log(r), "invT": 1000 / (T + 273.15)}


wet = Measurement("etch_rate", "Islak aşındırma oranı – sıcaklık (Arrhenius)",
                  "Banyo sıcaklığı değiştirilip oran ölçülür: r = r0·exp(−Ea/kT). Reaksiyon/difüzyon kontrollü rejim ayrımı.",
                  [P("T0", "Min. T", 18.0, "°C", group="Tarama"), P("T1", "Maks. T", 80.0, "°C", group="Tarama"), p_points(15),
                   P("chem", "Aşındırıcı / malzeme", list(WET)[0], choices=list(WET), group="Kimya")],
                  Ch("T", "Banyo sıcaklığı", "°C"), [Ch("rate", "Aşındırma oranı", "nm/dk"), Ch("lnr", "ln(oran)", ""), Ch("invT", "1000/T", "1/K")],
                  lambda p: lin(p["T0"], p["T1"], p["points"]), _wet_rate, None,
                  lambda d, p: (lambda m: f"Ea = {-m[0] * 1000 * ph.kB / ph.e:.2f} eV (R²={m[2]:.4f}). Ea < 0.2 eV → difüzyon (karıştırma) kontrollü; > 0.4 eV → yüzey reaksiyonu kontrollü (sıcaklığa duyarlı, ±1 °C kontrol).")(
                      linfit(d["invT"], d["lnr"])), plot_y=["rate"], kind="test")


def _liftoff(t, p, ctx):
    k = 1 / p["tau"] * (2 if p["ultra"] else 1) * (p["undercut"] / 0.5) ** 2
    cov = p["sidewall"]
    y = (1 - math.exp(-k * t)) * (1 - cov)
    return {"yield": 100 * y + ph.noise(ctx, 0.5)}


liftoff = time_process("liftoff", "Lift-off verimi – bekletme süresi",
                       "Metal biriktirme sonrası rezist çözücüde (aseton, NMP/Remover 1165) çözülür; undercut ve yan duvar kaplanmasına göre verim.",
                       [P("tau", "Karakteristik çözünme süresi", 600.0, "s", group="Model"), P("undercut", "Undercut genişliği", 0.5, "µm", group="Model"),
                        P("sidewall", "Yan duvar kaplanma oranı", 0.02, "", min=0, max=1, group="Model", tip="Metal kalınlığı rezistin >1/3'ü ise artar; dönen tutucu ve sputter da artırır."),
                        P("ultra", "Ultrasonik yardım", False, group="Proses"), P("duration", "Süre", 3600.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 10.0, "s", group="Zamanlama")],
                       [Ch("yield", "Lift-off verimi", "%")], _liftoff,
                       analyze=lambda d, p: (f"Son verim {d['yield'][-1]:.1f} %. Yan duvar kaplanması %{p['sidewall'] * 100:.0f} → 'kulak' (ear/flag) kusurları.\n"
                                             "İyi lift-off: çift katman (LOR/PMGI + rezist) undercut, buharlaştırma (yönlü), metal ≤ rezist/3, sıcak NMP (60–80 °C)."),
                       plot_y=["yield"])

register(Instrument(
    key="wet_bench", name="Islak Kimya Tezgâhı (aşındırma, temizlik, lift-off)", icon="🧫", categories=["fabrikasyon"],
    models="Asit/baz/solvent tezgâhları (laminer akışlı çeker ocak), BOE, KOH, piranha, RCA banyoları, ultrasonik banyo",
    summary="Islak aşındırma (SiO2, Si, metaller), RCA/piranha temizliği, rezist sökme ve lift-off; izotrop/anizotrop kimyasal işlem.",
    physics=r"""
# Islak Kimya — Fizik ve Kimya
- **İzotropik aşındırma** (BOE ile SiO2): SiO2 + 6HF → H2SiF6 + 2H2O; tampon (NH4F) oranı sabit tutar; maske altı aşındırma (undercut) ≈ derinlik.
- **Anizotropik Si (KOH/TMAH)**: (111) düzlemleri (100)'den ~100 kat yavaş aşınır → 54.74° yan duvarlar, V-oluklar, membranlar. SiO2/Si3N4 maske; B katkılı Si durdurma katmanı.
- **Arrhenius**: r = r0 exp(−Ea/kT); reaksiyon kontrollü (yüksek Ea, sıcaklık hassas) vs difüzyon kontrollü (karıştırma hassas).
- **Temizlik**: piranha (H2SO4:H2O2 3:1, organik), RCA-1 (NH4OH:H2O2:H2O, partikül/organik), RCA-2 (HCl:H2O2:H2O, metal iyonları), HF dip (natif oksit).
- **Lift-off**: rezist üzerine yönlü metal → rezist çözülür, üzerindeki metal kalkar. Undercut profil (negatif rezist, LOR/PMGI çift katman) yan duvar sürekliliğini kırar.
""",
    components=[("Asit tezgâhı (PP/PVDF, egzozlu)", "HF ve asitler; ayrı solvent tezgâhı."), ("Isıtmalı banyolar + sıcaklık kontrolü", "±0.5 °C."),
                ("Ultrasonik/megasonik banyo", "Partikül ve lift-off."), ("DI su (18 MΩ·cm) + QDR durulama", "Temizlik."), ("Spin kurutucu / N2 tabancası", "Kurutma.")],
    manual="1. KKD: asit önlüğü, yüz siperi, nitril + neopren eldiven (HF için özel). 2. Kimyasalı hazırla (asit suya eklenir). 3. Banyo sıcaklığını oturt. 4. Zamanlı daldırma; test parçası ile oran. 5. QDR durulama, kurutma. 6. Atıkları ayrı kaplara (HF ayrı!).",
    troubleshooting=[("Aşındırma tutarsız", "Sıcaklık/derişim değişimi, hava kabarcıkları (KOH).", "Sıcaklık kontrolü, taze çözelti, IPA ekleme/karıştırma."),
                     ("Lift-off'ta metal kalıyor", "Undercut yok, kalın metal.", "Çift katman rezist, sıcak NMP, ultrasonik (dikkatli)."),
                     ("Maske altı aşırı aşındırma", "İzotropik aşındırma.", "Süreyi kısaltın; kuru aşındırmaya geçin.")],
    limits=["Islak aşındırma çözünürlüğü ~µm (undercut).", "KOH ile CMOS metal uyumsuzluğu (K⁺ kirliliği)."],
    safety=["HF: deriden emilir, kalsiyum ve kalpte ritim bozukluğu — kalsiyum glukonat jel HAZIR, asla yalnız çalışmayın.",
            "Piranha: ekzotermik ve organiklerle patlayıcı; kapalı kaba koymayın, soğumadan atmayın.", "Asit ve solvent atıklarını karıştırmayın."],
    references=["K. R. Williams et al., J. MEMS 12, 761 (2003) — aşındırma oranları", "W. Kern, J. Electrochem. Soc. 137, 1887 (1990) — RCA temizliği"],
    measurements=[wet, liftoff]))


# =============================================================================
# D30 — Plazma asher
# =============================================================================
def _asher(t, p, ctx):
    rate = p["r0"] * (p["P"] / 300) ** 0.8 * math.exp(-0.5 * ph.e / ph.kB * (1 / (p["T"] + 273.15) - 1 / 353.15))
    h = max(p["h0"] - rate * t / 60, 0)
    co = 1.0 if h > 0 else 0.1
    return {"h": h, "rate": rate, "OES_CO": co + ph.noise(ctx, 0.02)}


asher = time_process("ash", "Rezist kaldırma (O2 plazma) + OES bitiş noktası",
                     "Uzak/downstream O2 plazmasında rezist CO/CO2/H2O'ya dönüşür; CO emisyonu (483 nm) bitişte düşer.",
                     [P("h0", "Rezist kalınlığı", 1500.0, "nm", group="Numune"), P("P", "RF/MW gücü", 300.0, "W", group="Plazma"),
                      P("T", "Numune sıcaklığı", 80.0, "°C", group="Plazma"), P("r0", "Oran @300 W, 80 °C", 400.0, "nm/dk", group="Model"),
                      P("duration", "Süre", 400.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 1.0, "s", group="Zamanlama")],
                     [Ch("h", "Kalan rezist", "nm"), Ch("rate", "Oran", "nm/dk"), Ch("OES_CO", "CO emisyonu", "a.u.")], _asher,
                     analyze=lambda d, p: (f"Oran {np.mean(d['rate']):.0f} nm/dk; bitiş ≈ {d['t'][np.argmax(d['h'] <= 0)] if np.any(d['h'] <= 0) else float('nan'):.0f} s (+%20 aşırı ashing)\n"
                                           "İyon implante edilmiş veya kuru aşındırmada sertleşmiş rezist yavaş kalkar (kabuk) → önce düşük T'de kabuğu kırın (popping önlemi)."),
                     plot_y=["h", "OES_CO"])
register(Instrument(
    key="asher", name="Plazma Asher / Descum", icon="💨", categories=["fabrikasyon"],
    models="PVA TePla GIGAbatch / 300, Diener Pico/Nano, Gasonics Aura, Tergeo (downstream)",
    summary="O2 (veya O2/CF4, H2/N2) plazması ile rezist ve organik kalıntıların kuru kaldırılması; descum, yüzey aktivasyonu, hidrofilikleştirme.",
    physics=r"""
# Plazma Asher — Fizik
O2 plazmasında atomik oksijen (O·) rezist polimerini CO, CO2, H2O'ya oksitler. **Downstream/uzak** plazmada yüklü parçacıklar numuneye ulaşmaz → iyon hasarı ve yüklenme yok (MOS, 2D malzemeler).
Oran Arrhenius tipi (Ea ~0.5 eV) → numune ısıtma oranı artırır. CF4 eklemek O· yoğunluğunu artırır ama SiO2'yi de aşındırır.
Descum: geliştirme sonrası nm'lik kalıntıyı (10–30 s, düşük güç) temizler; aşırısı ince rezist çizgilerini daraltır. 2D malzemeler (grafen) O2 plazmada saniyeler içinde aşınır!
""",
    components=[("RF (13.56 MHz) veya mikrodalga (2.45 GHz) kaynak", "Plazma üretimi."), ("Kuvars hazne / Faraday kafesi", "İyonları ayırır (downstream)."),
                ("Gaz kontrolü (O2, N2, CF4, Ar/H2)", "Kimya."), ("Isıtmalı tabla", "Oran kontrolü."), ("OES bitiş noktası", "CO/OH emisyonu.")],
    manual="1. Odayı pompala, O2 akışı/basınç. 2. Gücü ver; reçete süresi. 3. OES ile bitiş. 4. Havalandır, numuneyi al.",
    troubleshooting=[("Kalıntı kalıyor", "Sertleşmiş kabuk (implant/RIE sonrası).", "İki aşamalı reçete, ıslak sökme ile birleştir."),
                     ("Metal yüzeyler oksitlendi", "O2 plazma.", "H2/N2 forming gaz plazması veya kısa süre.")],
    limits=["Oran ~0.1–2 µm/dk.", "Seçicilik metal/oksit üzerinde çok yüksek; grafen/organik yarıiletkenler hızla aşınır."],
    safety=["RF/MW kaçağı; ozon oluşumu (egzoz).", "CF4 kullanımında HF yan ürünleri."], references=["Diener 'Plasma Technology' el kitabı"],
    measurements=[asher]))


# =============================================================================
# D31 — Kritik nokta kurutucu
# =============================================================================
def _cpd(t, p, ctx):
    seq = [(0, 10, 50), (p["t_fill"], 10, 55), (p["t_fill"] + p["t_purge"], 10, 55), (p["t_fill"] + p["t_purge"] + p["t_heat"], 38, 85),
           (p["t_fill"] + p["t_purge"] + p["t_heat"] + 120, 38, 85), (p["t_fill"] + p["t_purge"] + p["t_heat"] + 120 + p["t_vent"], 38, 1)]
    ts = [a for a, _, _ in seq]
    T = float(np.interp(t, ts, [b for _, b, _ in seq]))
    P = float(np.interp(t, ts, [c for _, _, c in seq]))
    Tc, Pc = 31.0, 73.8
    # sıvı–gaz denge eğrisi (yaklaşık Antoine/Clausius): P_sat(T)
    Psat = Pc * math.exp(5.3 * (1 - (Tc + 273.15) / (T + 273.15)))
    if T > Tc and P > Pc:
        phase = 2  # süperkritik
    elif P > Psat:
        phase = 1  # sıvı
    else:
        phase = 0  # gaz
    return {"T": T, "P": P, "Psat": Psat, "phase": phase}


def _cpd_an(d, p):
    ph_ = d["phase"]
    cross = np.where(np.diff(ph_) != 0)[0]
    bad = any(ph_[i] == 1 and ph_[i + 1] == 0 for i in cross)
    return ("UYARI: Yol sıvı→gaz sınırını kesiyor — yüzey gerilimi yapıları çökertebilir!" if bad else
            "Yol: sıvı CO2 → süperkritik (T > 31.0 °C, P > 73.8 bar) → gaz; sıvı–gaz sınırı geçilmedi (menisküs yok).") + \
        "\nHavalandırmayı yavaş yapın (~1–5 bar/dk): hızlı genleşme adyabatik soğumayla yeniden yoğuşma ve yapı hasarı yapar."


cpd = time_process("cpd_cycle", "CPD döngüsü (P–T yolu, faz kontrolü)",
                   "Etanol/IPA → sıvı CO2 değişimi (purge), ısıtarak süperkritik bölgeye geçiş, yavaş havalandırma.",
                   [P("t_fill", "Doldurma", 120.0, "s", group="Reçete"), P("t_purge", "Purge (solvent değişimi)", 600.0, "s", group="Reçete"),
                    P("t_heat", "Isıtma", 300.0, "s", group="Reçete"), P("t_vent", "Havalandırma", 900.0, "s", group="Reçete"),
                    P("duration", "Süre", 2100.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 2.0, "s", group="Zamanlama")],
                   [Ch("T", "Sıcaklık", "°C"), Ch("P", "Basınç", "bar"), Ch("Psat", "Doyma basıncı", "bar"), Ch("phase", "Faz (0 gaz,1 sıvı,2 süperkritik)", "")],
                   _cpd, analyze=_cpd_an, plot_y=["P", "Psat"])
register(Instrument(
    key="cpd", name="Kritik Nokta Kurutucu (CPD)", icon="🫧", categories=["destek", "fabrikasyon"],
    models="Leica EM CPD300, Tousimis Autosamdri-931, Quorum K850",
    summary="Askıda yapılar (MEMS, asılı nanoteller, hava köprüleri, Dolan köprüsü) için yüzey gerilimsiz kurutma: sıvı CO2 süperkritik bölge üzerinden.",
    physics=r"""
# Kritik Nokta Kurutma — Fizik
Sıvı buharlaşırken menisküsün kılcal kuvveti F ~ 2γL cosθ ince yapıları büker/yapıştırır (stiction). Kritik noktanın (CO2: 31.0 °C, 73.8 bar) üstünde sıvı ve gaz
ayırt edilemez, yüzey gerilimi γ = 0 → faz sınırı geçilmeden kurutma. Çözücü (su) önce etanol/IPA ile, sonra sıvı CO2 ile değiştirilir (CO2 su ile karışmaz).
""",
    components=[("Basınç odası (≥ 100 bar)", "Gözlem penceresi."), ("CO2 tüpü (sifonlu, sıvı çıkışlı)", "Sıvı CO2."), ("Isıtma/soğutma", "Faz yolu."), ("Havalandırma valfi (debi kontrollü)", "Yavaş genleşme.")],
    manual="1. Numuneyi solvent altında kuru bırakmadan aktarın. 2. Soğut, sıvı CO2 doldur. 3. Purge döngüleri (solvent tamamen gitmeli). 4. Isıt (süperkritik). 5. Yavaş havalandır.",
    troubleshooting=[("Yapılar çökmüş", "Numune transferde kurudu veya solvent tam değişmedi.", "Numuneyi daima ıslak tutun; purge sayısını artırın."), ("Pencerede buğu", "Hızlı havalandırma.", "Debiyi azaltın.")],
    limits=["Basınç ≤ ~100 bar.", "Solvent CO2 ile karışabilir olmalı (etanol, IPA, aseton)."],
    safety=["Yüksek basınç kabı: emniyet valfi; contalara dikkat.", "CO2 boğulma riski (havalandırma)."], references=["Leica EM CPD300 kılavuzu"],
    measurements=[cpd]))


# =============================================================================
# D32 — RGA
# =============================================================================
CRACK = {"H2": [(2, 1.0)], "He": [(4, 1.0)], "H2O": [(18, 1.0), (17, 0.23), (16, 0.01)], "N2": [(28, 1.0), (14, 0.07)], "O2": [(32, 1.0), (16, 0.11)],
         "Ar": [(40, 1.0), (20, 0.15)], "CO2": [(44, 1.0), (28, 0.11), (16, 0.09), (12, 0.06)], "CO": [(28, 1.0), (12, 0.05)],
         "Hidrokarbon (yağ)": [(41, 0.9), (43, 1.0), (55, 0.7), (57, 0.8), (69, 0.4), (71, 0.4), (39, 0.5)], "CH4": [(16, 1.0), (15, 0.86), (14, 0.16)]}
SCEN = {"Temiz UHV (pişirilmiş)": {"H2": 5e-10, "H2O": 5e-11, "CO": 8e-11, "CO2": 2e-11, "CH4": 1e-11},
        "Pişirilmemiş (su baskın)": {"H2O": 5e-8, "H2": 5e-9, "N2": 3e-9, "CO2": 1e-9, "O2": 2e-10},
        "Hava sızıntısı": {"N2": 4e-8, "O2": 1e-8, "Ar": 5e-10, "H2O": 1e-8, "CO2": 2e-11},
        "Yağ kontaminasyonu": {"Hidrokarbon (yağ)": 5e-9, "H2O": 5e-9, "H2": 1e-9},
        "He sızıntı testi (He püskürtülmüş)": {"He": 3e-8, "H2O": 1e-9, "N2": 2e-9, "O2": 5e-10}}


def _rga(m, p, ctx):
    I = 0.0
    for gas, pp in SCEN[p["scen"]].items():
        for mm, f in CRACK[gas]:
            I += pp * f * ph.gauss(m, mm, p["res"] / 2.355)
    return {"P": I * p["sens"] + abs(ph.noise(ctx, p["floor"]))}


def _rga_an(d, p):
    m, I = d["m"], d["P"]
    at = lambda x: float(np.max(I[np.abs(m - x) < 0.4]))
    r = at(28) / max(at(32), 1e-20)
    tops = sorted({int(round(m[i])) for i in signal.find_peaks(I, prominence=np.max(I) * 0.02)[0]}, key=lambda x: -at(x))[:6]
    out = ["Baskın tepeler (m/z): " + ", ".join(str(t) for t in tops)]
    if at(32) > 1e-3 * np.max(I) and 3 < r < 5:
        out.append(f"28/32 oranı = {r:.1f} ≈ 4 ve m/z 40 (Ar) mevcut → HAVA SIZINTISI. He sızıntı dedektörüyle yerini bulun.")
    if tops and tops[0] == 18:
        out.append("m/z 18 baskın → su buharı: sistem pişirilmemiş (bakeout 150–200 °C, 24–48 saat).")
    if at(43) > 0.05 * np.max(I) and at(57) > 0.03 * np.max(I):
        out.append("41/43/55/57 (Δ=14 aralıklı) dizileri → hidrokarbon/pompa yağı kontaminasyonu (geri akış, parmak izi).")
    if tops and tops[0] == 2:
        out.append("m/z 2 (H2) baskın → temiz, pişirilmiş UHV (paslanmaz çelikten H2 difüzyonu).")
    return "\n".join(out)


rga = Measurement("spectrum", "Kütle spektrumu (analog tarama) + teşhis",
                  "Kuadrupol kütle filtresi ile 1–100 amu tarama; parçalanma (cracking) desenlerinden gaz tanıma ve sızıntı/kontaminasyon teşhisi.",
                  [P("m0", "Min. m/z", 1.0, "amu", group="Tarama"), P("m1", "Maks. m/z", 100.0, "amu", max=300, group="Tarama"), p_points(1000),
                   P("res", "Kütle çözünürlüğü (FWHM)", 0.6, "amu", group="Analizör"), P("sens", "Duyarlılık", 1.0, "", group="Analizör"),
                   P("floor", "Gürültü tabanı", 1e-13, "Torr", group="Analizör", tip="Faraday ~1e-11 Torr, elektron çoğaltıcı (CEM) ~1e-14 Torr"),
                   P("scen", "Vakum durumu (senaryo)", list(SCEN)[2], choices=list(SCEN), group="Numune modeli")],
                  Ch("m", "m/z", "amu"), [Ch("P", "Kısmi basınç", "Torr")], lambda p: lin(p["m0"], p["m1"], p["points"]), _rga, None, _rga_an, plot_y=["P"], logy=True)
register(Instrument(
    key="rga", name="RGA (Artık Gaz Analizörü)", icon="⚗️", categories=["destek"],
    models="SRS RGA100/200/300, MKS Microvision 2, Pfeiffer PrismaPro, Hiden HAL",
    summary="Vakum odasındaki gazların kütle spektrumu: sızıntı teşhisi, su/hidrokarbon kontaminasyonu, bakeout takibi, proses gazı izleme.",
    physics=r"""
# RGA — Fizik
Gaz molekülleri iyon kaynağında 70 eV elektronlarla iyonlaştırılır (ve parçalanır). **Kuadrupol kütle filtresi**: dört çubuğa U + V cos ωt uygulanır; Mathieu denkleminin
kararlı bölgesinde yalnızca belirli m/z geçer (çözünürlük U/V oranıyla). Faraday kabı veya elektron çoğaltıcı (CEM) ile algılama.
**Parçalanma desenleri** gaz kimliğinin parmak izidir: H2O → 18, 17 (OH), 16; N2 → 28, 14; CO → 28, 12 (N2'den ayrım: 14 yoksa CO); CO2 → 44, 28, 16, 12.
Hava sızıntısı imzası: 28:32 ≈ 4:1 ve 40 (Ar). Pişirilmemiş sistem: 18 baskın; temiz UHV: H2 (2) baskın.
""",
    components=[("İyon kaynağı (filaman: ThO2-Ir veya W)", "Elektron çarpması iyonlaşması; oksijende Ir filaman."), ("Kuadrupol kütle filtresi", "m/z seçimi."),
                ("Faraday kabı + CEM", "Algılama, dinamik aralık."), ("Kontrolcü/yazılım", "Analog tarama, kütle-zaman (MID) izleme.")],
    manual="1. Basınç < 1e-4 Torr (filaman koruması). 2. Filamanı açın, 30 dk ısınma (degas). 3. Analog tarama 1–100 amu. 4. Sızıntı testinde m/z 4'ü (He) zaman modunda izleyin. 5. Kütle ölçeği kalibrasyonu (N2/Ar).",
    troubleshooting=[("Tüm tepeler yüksek, taban kalkık", "Filaman/kaynak kirli, yüksek basınç.", "Degas; basıncı düşürün."), ("Kütle ölçeği kayık", "Kalibrasyon.", "Bilinen gazlarla (28, 40) kalibre edin.")],
    limits=["Çalışma basıncı < 1e-4 Torr (diferansiyel pompalı örnekleme ile proses basıncı).", "Kütle aralığı 1–100/200/300 amu."],
    safety=["Filamanı yüksek basınçta açmayın.", "Toksik proses gazlarında egzoz."], references=["SRS RGA Application Notes", "J. F. O'Hanlon, 'A User's Guide to Vacuum Technology'"],
    measurements=[rga]))


# =============================================================================
# D33 — He sızıntı dedektörü
# =============================================================================
def _leak(t, p, ctx):
    tau = p["V"] / p["S"]
    Q = p["Q"]
    sig = p["bg"]
    if t >= p["t_spray"]:
        sig += Q * (1 - math.exp(-(t - p["t_spray"]) / tau)) * (math.exp(-(t - p["t_spray"] - p["t_dur"]) / tau) if t > p["t_spray"] + p["t_dur"] else 1)
    return {"Q": sig * (1 + ph.noise(ctx, 0.03)) + abs(ph.noise(ctx, p["bg"] * 0.1))}


leak = time_process("spray", "Püskürtme testi (He sinyali – zaman)",
                    "Odanın dışındaki şüpheli contaya He püskürtülür; dedektör sinyali tepki süresi τ = V/S ile yükselir. Sızıntı oranı ve yerini bulma.",
                    [P("Q", "Sızıntı oranı (model)", 2e-8, "mbar·l/s", group="Model"), P("bg", "He arka planı", 5e-11, "mbar·l/s", group="Model"),
                     P("V", "Oda hacmi", 50.0, "l", group="Sistem"), P("S", "He pompalama hızı (dedektöre)", 5.0, "l/s", group="Sistem"),
                     P("t_spray", "Püskürtme anı", 20.0, "s", group="Test"), P("t_dur", "Püskürtme süresi", 10.0, "s", group="Test"),
                     P("duration", "Süre", 150.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 0.5, "s", group="Zamanlama")],
                    [Ch("Q", "He sızıntı sinyali", "mbar·l/s")], _leak,
                    analyze=lambda d, p: (f"Tepe sinyal {np.max(d['Q']):.2e} mbar·l/s (arka plan {p['bg']:.1e}); tepki süresi τ = V/S = {p['V'] / p['S']:.1f} s\n"
                                          "Kabul: UHV contaları < 1e-10 mbar·l/s. Büyük sistemde τ uzun → püskürtmeyi kısa ve yavaş yapın, üstten başlayın (He hafif, yükselir)."),
                    plot_y=["Q"], kind="test", logy=True)
register(Instrument(
    key="leak_detector", name="He Sızıntı Dedektörü", icon="🎈", categories=["destek"],
    models="Pfeiffer ASM 340, Leybold PHOENIX, Agilent HLD, INFICON UL1000",
    summary="Kütle spektrometreli (m/z 4) helyum sızıntı tespiti: UHV sistemleri, kriyostatlar, dilution fridge (soğuk sızıntı), contalar ve kaynaklar.",
    physics=r"""
# He Sızıntı Tespiti — Fizik
He hafif, inert, havada az (5 ppm) ve küçük atomlu → küçük kanallardan hızla geçer. Dedektör içinde 180° manyetik sektör (veya kuadrupol) m/z 4'ü seçer.
**Sızıntı oranı** Q (mbar·l/s): basınç × hacimsel akış. Tepki süresi τ = V/S_He; büyük sistemde dedektör kısmi akış (partial flow) ile bağlanır → duyarlılık düşer.
**Ters akış (counterflow)**: He turbo pompadan geriye difüze olur (yüksek sıkıştırma oranı ağır gazlar için) → kaba vakumda da test.
**Soğuk sızıntı (superleak)**: kriyojenik sistemlerde yalnızca soğukken açılır; süperakışkan He için sıcakta görünmez.
""",
    components=[("Kütle spektrometresi (sektör)", "m/z 4 seçimi."), ("Turbo + ön pompa", "Test bağlantısı."), ("Kalibre sızıntı (standart)", "Duyarlılık kalibrasyonu."),
                ("Koklama (sniffer) probu", "Basınçlı sistemlerde dışarıdan tarama.")],
    manual="1. Dedektörü test portuna bağlayın, kalibre sızıntı ile kalibrasyon. 2. Sistemi pompalayın, arka plan sabitlensin. 3. Üstten aşağı contalara kısa He püskürtün, τ kadar bekleyin. 4. Sinyal artarsa yeri daraltın (püskürtme ucunu küçültün).",
    troubleshooting=[("Arka plan yüksek ve düşmüyor", "He'ye doymuş elastomerler/oda havası.", "Odayı havalandırın; He'yi idareli kullanın; O-ringleri metal contayla değiştirin."),
                     ("Sinyal her yerde artıyor", "He oda içinde birikti/sistemin tamamına yayıldı.", "Az He, bekleme süresi; aspiratör.")],
    limits=["En küçük algılanabilir ~5e-12 mbar·l/s (vakum modu).", "Sniffer modu ~1e-7 mbar·l/s."],
    safety=["He kapalı alanda oksijeni azaltabilir (büyük miktarlarda)."], references=["Pfeiffer Vacuum 'Leak Detection Compendium'"],
    measurements=[leak]))


# =============================================================================
# D34 — Glovebox
# =============================================================================
def _gb(t, p, ctx):
    k = p["circ"] / p["V"] * p["eff"]  # 1/saat
    th = t / 3600
    o2 = p["leakO2"] / k + (p["o2_0"] - p["leakO2"] / k) * math.exp(-k * th)
    h2o = p["leakH2O"] / k + (p["h2o_0"] - p["leakH2O"] / k) * math.exp(-k * th)
    if th > p["t_load"] and th < p["t_load"] + 0.05:
        o2 += p["spike"]
        h2o += p["spike"] * 2
    return {"O2": max(o2, 0) + abs(ph.noise(ctx, 0.02)), "H2O": max(h2o, 0) + abs(ph.noise(ctx, 0.02))}


gb = time_process("atmosphere", "O2 / H2O izleme ve saflaştırma dinamiği",
                  "Saflaştırıcı (Cu katalizör + moleküler elek) sirkülasyonu ile ppm seviyelerinin düşüşü; antechamber yüklemesi sonrası sıçrama.",
                  [P("o2_0", "Başlangıç O2", 50.0, "ppm", group="Başlangıç"), P("h2o_0", "Başlangıç H2O", 30.0, "ppm", group="Başlangıç"),
                   P("circ", "Sirkülasyon debisi", 60.0, "m³/saat", group="Saflaştırıcı"), P("V", "Kutu hacmi", 1.0, "m³", group="Saflaştırıcı"),
                   P("eff", "Saflaştırma verimi", 0.5, "", group="Saflaştırıcı"), P("leakO2", "O2 sızıntı/permeasyon", 2.0, "ppm/saat", group="Sızıntı"),
                   P("leakH2O", "H2O permeasyon (eldivenler)", 4.0, "ppm/saat", group="Sızıntı"), P("t_load", "Antechamber yükleme zamanı", 1.0, "saat", group="Olay"),
                   P("spike", "Yükleme sıçraması", 3.0, "ppm", group="Olay"), P("duration", "Süre", 3 * 3600.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 30.0, "s", group="Zamanlama")],
                  [Ch("O2", "O2", "ppm"), Ch("H2O", "H2O", "ppm")], _gb,
                  analyze=lambda d, p: (f"Kararlı durum: O2 ≈ {d['O2'][-1]:.2f} ppm, H2O ≈ {d['H2O'][-1]:.2f} ppm (sızıntı/sirkülasyon dengesi)\n"
                                        "Hedef < 0.5 ppm (hava duyarlı 2B malzemeler: CrI3, BP için < 0.1 ppm). Kararlı değer yükseliyorsa: saflaştırıcı doymuş → rejenerasyon (H2/Ar forming gaz, 200 °C)."),
                  plot_y=["O2", "H2O"])
register(Instrument(
    key="glovebox", name="Glovebox (inert atmosfer)", icon="🧤", categories=["destek", "fabrikasyon"],
    models="MBraun UNIlab Pro, Jacomex, Inert PureLab; içinde ekfoliye/transfer istasyonu, spin kaplayıcı, buharlaştırıcı",
    summary="Ar/N2 atmosferinde < 1 ppm O2/H2O: hava duyarlı malzemeler (CrI3, siyah fosfor, NbSe2, perovskitler, Li), cihaz hazırlama ve kapsülleme.",
    physics=r"""
# Glovebox — Fizik
Kapalı inert gaz, saflaştırıcıdan sürekli sirküle edilir: **Cu katalizör** O2'yi CuO olarak tutar (2Cu + O2 → 2CuO), **moleküler elek** (3A/4A zeolit) H2O'yu adsorplar.
ppm dinamiği: dC/dt = L − kC, k = (debi × verim)/V → C∞ = L/k. Kaynaklar: eldiven permeasyonu (butil/neopren), antechamber yüklemeleri, malzeme gaz çıkışı.
**Rejenerasyon**: saflaştırıcı ısıtılıp forming gaz (Ar/%5 H2) ile CuO → Cu indirgenir, su desorbe edilir. Solventler saflaştırıcıyı zehirler → solvent tuzağı (aktif karbon).
""",
    components=[("Ana kutu + eldivenler", "Basınç kontrolü (+1–5 mbar)."), ("Saflaştırıcı (Cu katalizör + moleküler elek)", "O2/H2O tutma."), ("Antechamber (büyük/küçük)", "Pompa-doldur döngüleri (3×)."),
                ("O2 ve H2O sensörleri", "ppm izleme."), ("Solvent tuzağı / filtre", "Saflaştırıcıyı korur.")],
    manual="1. Antechamber: malzemeyi koy, 3 kez pompala–doldur (her pompalamada ≥ 10 dk, gözenekli malzemelerde gece boyu). 2. İçeri al. 3. Eldivenleri yavaş kullan (basınç dalgalanması). 4. ppm takibi; > 1 ppm'de hassas işleri durdur.",
    troubleshooting=[("ppm düşmüyor", "Saflaştırıcı doymuş, sızıntı (eldiven delik).", "Rejenerasyon; eldiven testi (basınç düşüşü testi)."), ("H2O sensörü yüksek ama O2 normal", "Islak malzeme/solvent.", "Malzemeyi antechamber'da uzun pompalayın; solvent tuzağı.")],
    limits=["Tipik < 1 ppm O2/H2O; çalışma basıncı ±12 mbar.", "Solvent buharı saflaştırıcıyı zehirler."],
    safety=["Kapalı alanda Ar/N2 boğulma riski (kutu açıldığında/rejenerasyonda) — oda oksijen sensörü.", "Li/Na gibi reaktif metallerle yangın: Class D söndürücü."],
    references=["MBraun Glovebox Operating Manual"], measurements=[gb]))


# =============================================================================
# D35 — Temiz oda partikül sayacı
# =============================================================================
SIZES = [0.1, 0.2, 0.3, 0.5, 1.0, 5.0]


def _pc(D, p, ctx):
    C = 10 ** p["iso"] * (0.1 / D) ** 2.08 * p["factor"]  # ISO 14644-1 sınırı × gerçek oran
    vol = p["vol"]
    n = ctx["rng"].poisson(C * vol)
    return {"C": n / vol, "limit": 10 ** p["iso"] * (0.1 / D) ** 2.08}


def _pc_an(d, p):
    D, C = d["D"], d["C"]
    ok = C * p["vol"] >= 20   # istatistiksel olarak anlamlı kanallar (≥ 20 sayım)
    cls = [math.log10(max(c, 1e-9) / (0.1 / dd) ** 2.08) for dd, c, o in zip(D, C, ok) if o] or [float("nan")]
    N = max(cls)
    return (f"ISO 14644-1 sınıfı (≥20 sayımlı kanalların en kötüsü): ISO {math.ceil(N * 10) / 10:.1f}  (C_n = 10^N·(0.1/D)^2.08 parçacık/m³)\n"
            "0.5 µm kanalında ISO 5 sınırı 3520 /m³ (eski Class 100). Ölçüm noktası sayısı ≥ √(alan m²); her noktada ≥ 2 L örnek (95% UCL hesabı).")


pc = Measurement("counts", "Kümülatif partikül sayımı – boyut (ISO 14644-1)",
                 "Lazer saçılmalı optik partikül sayacı ile ≥ D boyutundaki parçacıklar/m³; ISO sınıf sınırlarıyla karşılaştırma.",
                 [P("iso", "Gerçek ortam ISO sınıfı (model)", 5.0, "", min=1, max=9, group="Model"), P("factor", "Sınıf sınırına oran", 0.4, "", min=0, group="Model"),
                  P("vol", "Örnek hacmi", 0.0283, "m³", group="Ölçüm", tip="1 ft³ = 28.3 L (28.3 L/dk sayacı, 1 dk)")],
                 Ch("D", "Parçacık boyutu ≥", "µm"), [Ch("C", "Konsantrasyon", "parçacık/m³"), Ch("limit", "ISO sınırı", "parçacık/m³")],
                 lambda p: np.array(SIZES), _pc, None, _pc_an, plot_y=["C", "limit"], logy=True)
register(Instrument(
    key="particle_counter", name="Temiz Oda Partikül Sayacı", icon="🌫️", categories=["destek"],
    models="TSI AeroTrak 9306/9310, Beckman Coulter MET ONE 3400+, Lighthouse Solair",
    summary="Temiz oda sınıflandırması (ISO 14644-1), laminer akış başlıkları ve tezgâhlarının izlenmesi; kontaminasyon kaynaklarının bulunması.",
    physics=r"""
# Optik Partikül Sayımı — Fizik
Örnek hava lazer ışınından geçer; her parçacık bir saçılma darbesi üretir (Mie saçılması, şiddet ~D² – D⁶). Darbe yüksekliği boyut kanalına sınıflandırılır (PSL kürelerle kalibre).
**ISO 14644-1**: sınıf sınırı C_n = 10^N (0.1/D)^2.08 parçacık/m³ (D µm). ISO 5 ≈ eski Class 100 (0.5 µm'de 3520/m³). Coincidence (aynı anda iki parçacık) yüksek konsantrasyonda sayımı düşürür.
Kaynaklar: insan (dakikada 10⁵–10⁷ parçacık, hareketle artar), kıyafet, kâğıt, mekanik hareket. HEPA (%99.97 @0.3 µm), ULPA (%99.999 @0.12 µm) filtreler.
""",
    components=[("Lazer diyot + saçılma optiği", "Parçacık algılama."), ("Fotodedektör + darbe yükseklik analizörü", "Boyut kanalları."), ("Sabit debili pompa (28.3/50/100 L/dk)", "Hacimsel örnekleme."),
                ("İzokinetik prob", "Akış başlığında doğru örnekleme.")],
    manual="1. Sıfır sayım filtresi testi. 2. Ölçüm noktalarını ISO'ya göre belirleyin (çalışma yüksekliği). 3. Her noktada örnek hacmi. 4. 95% UCL ile sınıf kararı. 5. Kaynak arama için anlık mod.",
    troubleshooting=[("Sıfır testinde sayım", "Sayaç içi kirlilik, sızıntı.", "Sıfır filtresiyle uzun temizleme; servis."), ("Sayımlar dalgalı", "İnsan hareketi, kapı açılması.", "Ölçüm sırasında hareketi sınırlayın; birden çok örnek.")],
    limits=["Boyut aralığı 0.1/0.3–10 µm (modele göre).", "Coincidence hatası > ~%10 konsantrasyon sınırında."],
    safety=["Sınıf 1 lazer (kapalı)."], references=["ISO 14644-1:2015"], measurements=[pc]))
