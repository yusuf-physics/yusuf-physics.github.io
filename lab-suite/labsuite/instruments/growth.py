"""İnce film büyütme: magnetron sputter, MBE, PLD, e-beam ve termal buharlaştırma, ALD, PECVD."""
import math

import numpy as np
from scipy import optimize, signal

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, time_process

# (500 eV Ar⁺ sputter verimi, yoğunluk g/cm³, mol kütlesi, iletken mi)
TARGETS = {"Pt": (1.4, 21.45, 195.1, True), "Ta": (0.62, 16.6, 180.9, True), "W": (0.57, 19.25, 183.8, True),
           "Co": (1.22, 8.9, 58.9, True), "Fe": (1.10, 7.87, 55.8, True), "Ni": (1.45, 8.9, 58.7, True),
           "Py (Ni80Fe20)": (1.35, 8.7, 57.5, True), "CoFeB": (1.0, 7.7, 48.0, True), "Cu": (2.35, 8.96, 63.5, True),
           "Ru": (1.15, 12.37, 101.1, True), "Ti": (0.51, 4.5, 47.9, True), "Al": (1.05, 2.7, 27.0, True),
           "Au": (2.4, 19.3, 197.0, True), "Nb": (0.65, 8.57, 92.9, True), "Cr": (1.18, 7.19, 52.0, True),
           "MgO (RF)": (0.3, 3.58, 40.3, False), "SiO2 (RF)": (0.5, 2.2, 60.1, False), "Al2O3 (RF)": (0.25, 3.95, 102.0, False),
           "YIG (RF)": (0.35, 5.17, 737.9 / 20, False), "IrMn": (1.3, 10.2, 120.0, True)}


def _rate_factor(mat):
    Y, rho, M, _ = TARGETS[mat]
    return Y * M / rho / (1.4 * 195.1 / 21.45)  # Pt'ye göre normalize


def _sputter_vi(P, p):
    """Magnetron I–V: I = k (V − V0)^n ; P = V·I çözümü (V)."""
    V0, n = 220.0, 6.0
    k = 1e-12 * (p["pAr"] / 3.0) ** 1.2 * (1 if p["mode"] == "DC" else 0.6)
    lo, hi = V0 + 1e-3, 2000.0
    for _ in range(80):
        mid = 0.5 * (lo + hi)
        if mid * k * (mid - V0) ** n < P:
            lo = mid
        else:
            hi = mid
    V = 0.5 * (lo + hi)
    return V, P / V


def _sputter_rate(P, p):
    V, I = _sputter_vi(P, p)
    Y = ph.sputter_yield(V, 30, 1.0)
    therm = math.exp(-p["pAr"] * p["d"] / 60.0)  # gaz saçılması ile termalizasyon (p·d çarpımı)
    geo = (10.0 / p["d"]) ** 2
    mode = 1.0 if p["mode"] == "DC" else 0.55
    R = 1.5 * _rate_factor(p["target"]) * (I / 0.25) * Y * therm * geo * mode  # Å/s, Pt 100 W, 3 mTorr, 10 cm ≈ 1.5 Å/s
    return R, V, I


def _sp_dep(t, p, ctx):
    st = ctx["state"]
    st.setdefault("thk", 0.0)
    st.setdefault("Ts", 25.0)
    dt = p["dt"]
    on = t >= p["pre"]
    R, V, I = _sputter_rate(p["power"], p)
    R *= 1 + ph.noise(ctx, 0.01)
    if on:
        st["thk"] += R * dt / 10.0
    st["Ts"] = ph.thermal_relax(st["Ts"], p["Tsub"] + 0.15 * p["power"] / 10, dt, 300)
    refl = 0.0
    if p["mode"] == "RF":
        refl = p["power"] * (1 - math.exp(-abs(p["match"]) / 5)) if abs(p["match"]) > 0 else 0.002 * p["power"]
    return {"thk": st["thk"], "rate": R if on else 0.0, "V": -V + ph.noise(ctx, 1), "I": I, "P": p["pAr"] * (1 + ph.noise(ctx, 0.005)),
            "Pref": refl, "Tsub": st["Ts"], "shutter": 1.0 if on else 0.0}


def _sp_dep_an(d, p):
    m = d["shutter"] > 0.5
    rate = np.mean(d["rate"][m]) if m.any() else 0
    Y, rho, M, cond = TARGETS[p["target"]]
    flux = rate * 1e-10 * rho * 1e6 / M * ph.NA / 1e4  # atom/cm²/s
    warn = "" if (cond or p["mode"] == "RF") else "\nUYARI: Yalıtkan hedef DC ile sürülmez — hedef yüklenir, ark oluşur. RF kullanın."
    return (f"Ortalama oran = {rate:.3f} Å/s ({rate * 60 / 10:.2f} nm/dk), son kalınlık = {d['thk'][-1]:.2f} nm\n"
            f"Hedef gerilimi = {np.mean(d['V']):.0f} V, akım = {np.mean(d['I']):.3f} A, atom akısı ≈ {flux:.3g} atom/cm²·s\n"
            f"Kalibrasyon: aynı reçeteyle ~20–50 nm film büyütüp XRR/profilometre ile kalınlığı ölçün; oranı (tooling) güncelleyin.{warn}")


sputter_dep = time_process(
    "deposition", "Biriktirme (pre-sputter + shutter açık)",
    "Hedef ön temizliği (shutter kapalı) ardından biriktirme. Oran, gerilim/akım, basınç, alt tabaka sıcaklığı kaydedilir.",
    [P("target", "Hedef malzemesi", "Pt", choices=list(TARGETS), group="Hedef"),
     P("mode", "Güç kaynağı", "DC", choices=["DC", "RF", "Darbeli DC"], group="Hedef",
       tip="Yalıtkan hedefler (oksitler) RF (13.56 MHz) ile sürülür. Darbeli DC reaktif proseslerde ark bastırır."),
     P("power", "Güç", 100.0, "W", min=5, max=1000, group="Hedef", tip="2 inç hedefte DC ~≤ 300 W, seramik RF ~≤ 150 W (termal şok!)."),
     P("match", "RF eşleştirme uyumsuzluğu", 0.0, "", group="Hedef", tip="0 = tam eşleşmiş. Büyük değer → yansıyan güç."),
     P("pAr", "Ar çalışma basıncı", 3.0, "mTorr", min=0.5, max=30, group="Gaz"),
     P("flow", "Ar akışı", 20.0, "sccm", min=0, max=200, group="Gaz"),
     P("d", "Hedef–alt tabaka mesafesi", 10.0, "cm", min=3, max=30, group="Geometri"),
     P("rot", "Alt tabaka dönüşü", 20.0, "rpm", min=0, max=60, group="Geometri", tip="Homojenlik için dönme; eğik (konfokal) kaynaklarda şart."),
     P("Tsub", "Alt tabaka sıcaklığı", 25.0, "°C", min=-150, max=900, group="Alt tabaka"),
     P("bias", "Alt tabaka RF bias", 0.0, "W", min=0, max=100, group="Alt tabaka"),
     P("Hfield", "Büyütme alanı (anizotropi indükleme)", 0.0, "Oe", group="Alt tabaka"),
     P("pre", "Ön sputter süresi (shutter kapalı)", 60.0, "s", min=0, group="Zamanlama"),
     P("duration", "Toplam süre", 300.0, "s", min=1, group="Zamanlama"), P("dt", "Kayıt aralığı", 1.0, "s", min=0.05, group="Zamanlama")],
    [Ch("thk", "Kalınlık", "nm"), Ch("rate", "Biriktirme oranı", "Å/s"), Ch("V", "Hedef gerilimi", "V"), Ch("I", "Hedef akımı", "A"),
     Ch("P", "Basınç", "mTorr"), Ch("Pref", "Yansıyan RF güç", "W"), Ch("Tsub", "Alt tabaka sıcaklığı", "°C"), Ch("shutter", "Shutter", "")],
    _sp_dep, analyze=_sp_dep_an, plot_y=["thk"])


def _sp_cal(P_, p, ctx):
    R, V, I = _sputter_rate(P_, p)
    return {"rate": R * (1 + ph.noise(ctx, 0.01)), "V": V, "I": I}


sputter_cal = Measurement(
    "rate_cal", "Oran kalibrasyonu: oran–güç ve I–V eğrisi",
    "Güç taranır; magnetron I–V (I = k(V−V0)ⁿ) ve oran–güç doğrusallığı.",
    [P("P0", "Min. güç", 20.0, "W", group="Tarama"), P("P1", "Maks. güç", 300.0, "W", group="Tarama"), p_points(15, 200),
     P("target", "Hedef", "Pt", choices=list(TARGETS), group="Hedef"), P("mode", "Kaynak", "DC", choices=["DC", "RF"], group="Hedef"),
     P("pAr", "Ar basıncı", 3.0, "mTorr", group="Gaz"), P("d", "Mesafe", 10.0, "cm", group="Geometri")],
    Ch("power", "Güç", "W"), [Ch("rate", "Oran", "Å/s"), Ch("V", "Gerilim", "V"), Ch("I", "Akım", "A")],
    lambda p: np.linspace(p["P0"], p["P1"], int(p["points"])), _sp_cal, None,
    lambda d, p: (lambda m: f"Oran/güç eğimi = {m[0]:.4f} Å/s/W (R²={m[2]:.4f}); I–V üssü n ≈ "
                  f"{np.polyfit(np.log(d['V'] - 220), np.log(d['I']), 1)[0]:.2f} (magnetron: 5–15, yüksek n = iyi elektron hapsi)")(linfit(d["power"], d["rate"])),
    plot_y=["rate"], kind="test")


def _reactive_setup(p, ctx):
    ctx["state"]["poisoned"] = False


def _reactive(q, p, ctx):
    st = ctx["state"]
    up = ctx["dir"] >= 0
    if up and q > p["q_up"]:
        st["poisoned"] = True
    if (not up) and q < p["q_down"]:
        st["poisoned"] = False
    w = 0.08 * (p["q_up"] - p["q_down"] + 1)
    theta = 0.5 * (1 + math.tanh((q - (p["q_up"] if not st["poisoned"] else p["q_down"])) / w))
    theta = max(theta, 0.97) if st["poisoned"] else min(theta, 0.15) * q / max(p["q_up"], 1e-3)
    V = p["Vm"] + (p["Vp"] - p["Vm"]) * theta
    rate = p["Rm"] * (1 - theta) + p["Rp"] * theta
    pO2 = 1e-5 if not st["poisoned"] else 1e-4 * (q - p["q_down"] * 0.8) / 2
    return {"V": V + ph.noise(ctx, 1.0), "rate": rate * (1 + ph.noise(ctx, 0.01)), "pO2": max(pO2, 1e-6), "theta": theta}


sputter_reac = Measurement(
    "reactive", "Reaktif sputter histerezisi (O₂/N₂ akışı)",
    "Reaktif gaz akışı artırılıp azaltılır; hedef zehirlenmesi (poisoning) nedeniyle gerilim, oran ve kısmi basınçta histerezis (Berg modeli).",
    [P("qmax", "Maks. reaktif gaz akışı", 12.0, "sccm", group="Tarama"), p_points(241),
     P("q_up", "Zehirlenme eşiği (artan)", 7.0, "sccm", group="Model"), P("q_down", "Metalik moda dönüş (azalan)", 4.0, "sccm", group="Model"),
     P("Vm", "Metalik mod gerilimi", 420.0, "V", group="Model"), P("Vp", "Zehirli mod gerilimi", 300.0, "V", group="Model",
       tip="Oksitlerin ikincil elektron verimi yüksek → gerilim düşer (Al, Ti). Bazı malzemelerde (Ta) tersi."),
     P("Rm", "Metalik mod oranı", 3.0, "Å/s", group="Model"), P("Rp", "Zehirli mod oranı", 0.3, "Å/s", group="Model")],
    Ch("q", "Reaktif gaz akışı", "sccm"), [Ch("V", "Hedef gerilimi", "V"), Ch("rate", "Oran", "Å/s"), Ch("pO2", "Reaktif kısmi basınç", "mTorr"), Ch("theta", "Hedef kaplanma oranı θ", "")],
    lambda p: np.concatenate([np.linspace(0, p["qmax"], int(p["points"]) // 2), np.linspace(p["qmax"], 0, int(p["points"]) // 2)]),
    _reactive, _reactive_setup,
    lambda d, p: (f"Histerezis penceresi: {p['q_down']}–{p['q_up']} sccm. Stokiyometrik ve yüksek oranlı film için 'geçiş bölgesinde' çalışın: "
                  "kısmi basınç (λ-sensörü/OES) veya gerilim geri beslemesiyle kapalı döngü kontrol gerekir."),
    plot_y=["V", "rate"], kind="test")


def _paschen(pd, p, ctx):
    A, B, gam = {"Ar": (12.0, 180.0, 0.07), "N2": (12.0, 342.0, 0.02), "O2": (6.5, 190.0, 0.03), "He": (3.0, 34.0, 0.15)}[p["gas"]]
    pdT = pd / 1000.0  # Torr·cm
    den = math.log(A * pdT) - math.log(math.log(1 + 1 / gam))
    Vb = B * pdT / den if den > 0 else float("nan")
    return {"Vb": Vb if Vb > 0 else float("nan")}


sputter_paschen = Measurement(
    "paschen", "Plazma tutuşması: Paschen eğrisi",
    "Kırılma gerilimi V_b = B·pd / [ln(A·pd) − ln(ln(1+1/γ))]; minimumun altında plazma tutuşmaz.",
    [P("pd0", "Min. p·d", 100.0, "mTorr·cm", group="Tarama"), P("pd1", "Maks. p·d", 1e5, "mTorr·cm", group="Tarama"), p_points(200),
     P("gas", "Gaz", "Ar", choices=["Ar", "N2", "O2", "He"], group="Gaz")],
    Ch("pd", "p·d", "mTorr·cm"), [Ch("Vb", "Kırılma gerilimi", "V")],
    lambda p: np.geomspace(p["pd0"], p["pd1"], int(p["points"])), _paschen, None,
    lambda d, p: (lambda k: f"Paschen minimumu: V_min ≈ {d['Vb'][k]:.0f} V @ p·d ≈ {d['pd'][k]:.0f} mTorr·cm. "
                  "Magnetronda manyetik hapis elektron yolunu uzatır → düşük basınçta (≈1 mTorr) tutuşma mümkün.")(int(np.nanargmin(d["Vb"]))),
    plot_y=["Vb"], kind="test", logy=True)

register(Instrument(
    key="sputter", name="Magnetron Sputter (DC/RF, reaktif, co-sputter)", icon="🌀", categories=["buyutme"],
    models="AJA International ATC Orion/Flagship, Kurt J. Lesker PVD 75, Singulus TIMARIS, BesTec UHV sputter",
    summary="Ar⁺ iyonlarıyla hedeften atom koparıp alt tabakaya biriktiren fiziksel buhar biriktirme (PVD); metaller, alaşımlar, oksitler, nitrürler; spintronik çok katmanlıların ana yöntemi.",
    physics=r"""
# Magnetron Sputter — Fizik

## 1. Plazma ve tutuşma
Ar gazında (1–10 mTorr) katot (hedef) negatif gerilime çekilir. Serbest elektronlar alanla hızlanıp Ar'ı iyonlaştırır (çığ).
Kendini sürdüren boşalma koşulu (Townsend): γ(e^{αd} − 1) = 1 → **Paschen yasası** V_b = B pd/[ln(A pd) − ln ln(1 + 1/γ)].
**Katot kılıfı (sheath)**: hedef önünde birkaç mm'lik bölgede neredeyse tüm gerilim düşer; Ar⁺ iyonları burada ~300–600 eV kazanır.

## 2. Magnetron
Hedef arkasındaki kalıcı mıknatıslar yüzeye paralel B alanı oluşturur. Elektronlar **E × B sürüklenmesi** ile hedef yüzeyinde kapalı yörüngede (racetrack) hapsedilir →
iyonlaşma verimi çok artar, düşük basınç (1–3 mTorr) ve düşük gerilimde (300–500 V) yüksek akım. Sonuç: hedefte halka şeklinde **erozyon izi**; hedef kullanım oranı ~%25–40.
I–V karakteristiği: **I = k(V − V0)ⁿ**, n = 5–15 (iyi hapis → yüksek n). **Dengeli/dengesiz** magnetron: dengesizde alan çizgileri alt tabakaya uzanır → iyon bombardımanı (film yoğunlaşması).
Ferromanyetik hedefler (Fe, Co, Ni) manyetik akıyı şöntler → ince hedef (≤ 1–3 mm) veya güçlü mıknatıs gerekir.

## 3. Püskürtme (sputtering) fiziği
Gelen iyon hedefte **çarpışma kaskadı** başlatır; yüzey bağlanma enerjisini aşan atomlar fırlar. Sigmund teorisi:
Y(E) = (3α/4π²)·(4 m1 m2/(m1+m2)²)·E/U_s (lineer kaskad, E ≫ E_th). Eşik ~20–50 eV. Fırlayan atomlar ~2–10 eV ortalama enerjiye sahiptir (Thompson dağılımı).
**Termalizasyon**: Ar ile çarpışıp enerji kaybederler; ortalama serbest yol λ ≈ 5 mm/p[mTorr]. p·d büyük → atomlar termalleşir, oran düşer, film poröz olur.

## 4. Film büyümesi ve mikroyapı (Thornton yapı bölgesi modeli)
Mikroyapı, T_s/T_m (homolog sıcaklık) ve Ar basıncına bağlıdır: Bölge 1 (poröz, sütunlu, düşük T/yüksek p), Bölge T (yoğun lifli — çoğu oda sıcaklığı metal filmi),
Bölge 2 (sütunlu taneler, yüzey difüzyonu), Bölge 3 (eş eksenli, hacim difüzyonu). Yüksek enerjili parçacıklar (yansıyan Ar nötrler, düşük basınç) **basma gerilmesi**, yüksek basınç **çekme gerilmesi** verir.

## 5. RF sputter
Yalıtkan hedefte DC'de yük birikir. 13.56 MHz RF'de elektronlar (hafif) alanı takip eder, iyonlar etmez → hedefte negatif **self-bias** oluşur (alan oranı kuralı V_T/V_S = (A_S/A_T)⁴).
Eşleştirme devresi (L-tipi, iki ayarlı kapasitör) plazma empedansını 50 Ω'a dönüştürür; uyumsuzlukta yansıyan güç artar.

## 6. Reaktif sputter
Metal hedef + O2/N2 → bileşik film. Hedef yüzeyi de tepkimeye girer (**zehirlenme**): bileşiğin sputter verimi çok düşüktür → oran düşer, histerezis oluşur (Berg modeli).
Geçiş bölgesinde kararlı çalışma için kısmi basınç (OES, λ-sensör) veya hedef gerilimi geri beslemesi kullanılır.

## 7. Homojenlik ve kalınlık
Kaynak ~cosⁿθ dağılımı; eğik (konfokal) kaynak + dönen alt tabaka ile ±%1–2 homojenlik. Kalınlık kalibrasyonu: XRR/profilometre veya QCM.
""",
    components=[("Vakum odası + load-lock", "Taban basınç ~10⁻⁸ Torr (UHV sistemlerde 10⁻⁹); load-lock ile ana oda havaya açılmaz."),
                ("Turbo moleküler pompa + ön vakum (scroll/rotary)", "Yüksek vakum; sputter sırasında gate vana kısılarak (throttle) basınç ayarlanır."),
                ("Kriyo pompa (opsiyonel)", "Su buharını hızla pompalar; rejenerasyon gerekir."),
                ("Magnetron katotlar (2–3 inç)", "Mıknatıs düzeneği + su soğutma + hedef; eğik konfokal yerleşim."),
                ("DC / RF / darbeli DC güç kaynakları", "RF için eşleştirme kutusu (matching network); ark bastırma."),
                ("Kütle akış kontrolcüleri (MFC)", "Ar, O2, N2 akışı (sccm)."),
                ("Kapasitans manometre (Baratron) + iyon gauge", "Proses basıncı (gazdan bağımsız) ve taban basıncı ölçümü."),
                ("Shutter'lar (kaynak ve alt tabaka)", "Ön sputter ve hassas kalınlık kontrolü; pnömatik/motorlu."),
                ("Alt tabaka tutucu (dönme, ısıtma, bias)", "Homojenlik, epitaksi için sıcaklık (lamba/SiC ısıtıcı), iyon bombardımanı."),
                ("QCM kalınlık monitörü (opsiyonel)", "Kuvars kristal ile oran izleme."),
                ("Artık gaz analizörü (RGA)", "Kütle spektrometresi ile sızıntı ve kontaminasyon (H2O, N2, O2) kontrolü.")],
    manual=r"""
# Sputter — Standart Proses
1. **Taban basıncı** kontrolü: ≤ 5×10⁻⁸ Torr (spintronik için). RGA ile H2O/N2 kontrolü; sızıntı şüphesinde He testi.
2. Alt tabakayı temizleyin (aseton/IPA/DI su, N2 kurutma; gerekirse O2 plazma). Load-lock'a yükleyin, pompalayın, ana odaya transfer.
3. Gerekirse alt tabakayı ısıtın (rampa ≤ 20 °C/dk) ve dengelenmesini bekleyin.
4. Ar akışını açın, gate vanayı kısın, basıncı ayarlayın (ör. 3 mTorr).
5. Plazmayı tutuşturun (gerekirse kısa süre yüksek basınç, 10–20 mTorr, sonra düşürün). Gücü yavaşça artırın (seramik hedeflerde ≤ 1 W/s).
6. **Ön sputter** (shutter kapalı, 1–5 dk): hedef yüzeyindeki oksit/kontaminasyonu temizler; gerilim kararlı hale gelmeli.
7. Shutter'ı açın, süreye göre biriktirin: t = kalınlık / oran.
8. Çok katmanlılarda katman sırası ve süreleri arayüzde dizi adımları olarak tanımlanabilir (her katman = bir *Ölçüm* adımı; hedef ve süre parametreleri).
9. Gücü kapatın, gazı kesin, soğumayı bekleyin, numuneyi load-lock'a alın.
""",
    troubleshooting=[("Plazma tutuşmuyor", "Basınç çok düşük, mıknatıs zayıf/ısınmış, hedef–kalkan kısa devre, güç kaynağı interlock.", "Basıncı geçici artırın; hedef–kalkan arası (dark space) kontrolü; su soğutma; interlock."),
                     ("Sürekli ark (arcing)", "Hedefte oksit/yalıtkan adacıklar, reaktif proses, pullar.", "Darbeli DC; ön sputter süresini artırın; kalkanları temizleyin."),
                     ("RF'de yüksek yansıyan güç", "Eşleştirme kaymış, kablo sorunu.", "Matching'i manuel ayarlayın (load/tune); kabloları kontrol edin."),
                     ("Oran düşüyor/değişiyor", "Hedef erozyonu (racetrack derinleşmesi), zehirlenme, basınç sapması.", "Oranı periyodik kalibre edin; hedef ömrünü (kWh) izleyin."),
                     ("Film oksitli / yüksek direnç", "Yüksek taban basınç, sızıntı, su buharı.", "Bakeout; RGA; Ti getter ön sputter."),
                     ("Film soyuluyor", "Yüksek gerilme, kötü yapışma, kirli yüzey.", "Ti/Ta/Cr yapışma katmanı; basıncı ayarlayarak gerilmeyi azaltın; plazma temizliği."),
                     ("Ferromanyetik hedefte plazma zayıf", "Hedef mıknatıs akısını şöntlüyor.", "İnce hedef, güçlü mıknatıslı katot.")],
    limits=["DC güç yoğunluğu ~≤ 10–20 W/cm² (metal), seramik RF ≤ 5 W/cm² (termal şok, çatlama).", "Çalışma basıncı ~1–20 mTorr.",
            "Alt tabaka sıcaklığı tipik ≤ 800–900 °C.", "Hedef–kalkan aralığı (dark space) ~2–3 mm — tasarım sınırı."],
    safety=["Yüksek gerilim (DC ~1 kV, RF): kapaklar açıkken güç verilmez — interlock'lar.", "RF radyasyon kaçağı: kablo/kapak sızdırmazlığı.",
            "Toksik hedefler (Cr, Ni, Be, Co alerjen): eldiven ve maske ile değiştirin; kalkan temizliğinde toz (HEPA vakum).",
            "Basınçlı gaz tüpleri sabitlenmeli; O2 hattında yağlı malzeme yok."],
    maintenance=["Kalkan (shield) temizliği/değişimi (pullanmayı önler).", "Hedef değişimi: indium/elastomer bağ, termal temas kontrolü.",
                 "Kriyo pompa rejenerasyonu; turbo pompa yatak bakımı.", "MFC ve basınç sensörü kalibrasyonu."],
    references=["M. Ohring, 'Materials Science of Thin Films', 2. baskı", "J. A. Thornton, J. Vac. Sci. Technol. 11, 666 (1974)",
                "S. Berg & T. Nyberg, Thin Solid Films 476, 215 (2005) — reaktif sputter modeli", "P. Sigmund, Phys. Rev. 184, 383 (1969)"],
    measurements=[sputter_dep, sputter_cal, sputter_reac, sputter_paschen],
))


# =============================================================================
# MBE
# =============================================================================
def _flux(T, p, ctx):
    Tk = T + 273.15
    Pv = ph.vapor_pressure_Pa(p["el"], Tk)
    bep = Pv * p["geo"] / 133.3 * 1e-4  # Torr (yaklaşık geometrik çarpan)
    rate = bep / p["bep_per_mls"]  # ML/s
    return {"BEP": bep * (1 + ph.noise(ctx, 0.01)), "rate": rate, "invT": 1000 / Tk}


def _flux_an(d, p):
    m, c, r2 = linfit(d["invT"], np.log(d["BEP"]))
    Ea = -m * 1000 * ph.kB / ph.e
    return (f"Arrhenius fit: ln(BEP) = {c:.2f} {m:+.2f}·(1000/T) → buharlaşma entalpisi ΔH ≈ {Ea:.2f} eV/atom (R²={r2:.4f})\n"
            "İstenen büyüme oranı için hücre sıcaklığını bu eğriden enterpole edin; BEP iyon gauge'un gaz duyarlılık faktörüne göre düzeltilmeli.")


mbe_flux = Measurement(
    "flux_cal", "Efüzyon hücresi akı kalibrasyonu (BEP–T)",
    "Hücre sıcaklığı taranır; alt tabaka konumundaki iyon gauge ile ışın eşdeğer basıncı (BEP) ölçülür.",
    [P("T0", "Min. hücre T", 800.0, "°C", group="Tarama"), P("T1", "Maks. hücre T", 1000.0, "°C", max=1600, group="Tarama"), p_points(11, 100),
     P("el", "Element", "Ga", choices=list(ph.VAPOR), group="Kaynak"), P("geo", "Geometri çarpanı", 1.0, "", group="Kaynak"),
     P("bep_per_mls", "BEP / (ML/s) kalibrasyonu", 3e-7, "Torr·s/ML", group="Kaynak")],
    Ch("T", "Hücre sıcaklığı", "°C"), [Ch("BEP", "Işın eşdeğer basıncı", "Torr"), Ch("rate", "Büyüme oranı (tahmini)", "ML/s"), Ch("invT", "1000/T", "1/K")],
    lambda p: np.linspace(p["T0"], p["T1"], int(p["points"])), _flux, None, _flux_an, plot_y=["BEP"], kind="test", logy=True, point_delay=0.05)


def _rheed(t, p, ctx):
    st = ctx["state"]
    T_ML = 1 / p["rate"]
    on = t >= p["t_open"]
    if not on:
        I = p["I0"] * (1 + ph.noise(ctx, 0.005))
        thk = 0.0
    else:
        tt = t - p["t_open"]
        thk = tt * p["rate"]
        damp = math.exp(-tt / p["tau"])
        osc = 0.5 * (1 + math.cos(2 * math.pi * tt / T_ML))
        step_flow = 1 - math.exp(-tt / (p["tau"] * 0.5)) if p["mode"].startswith("Basamak") else 0
        I = p["I0"] * (p["floor"] + (1 - p["floor"]) * (damp * osc + (1 - damp) * 0.55)) * (1 - step_flow) + p["I0"] * 0.7 * step_flow
        I *= 1 + ph.noise(ctx, 0.01)
    return {"I": I, "thk_ML": thk, "thk_nm": thk * p["a_ML"]}


def _rheed_an(d, p):
    t, I = d["t"], d["I"]
    m = t > p["t_open"] + 0.5
    if m.sum() < 32:
        return "Yetersiz veri."
    y = I[m] - np.polyval(np.polyfit(t[m], I[m], 3), t[m])
    F = np.abs(np.fft.rfft(y * np.hanning(len(y)), n=8192))
    f = np.fft.rfftfreq(8192, t[1] - t[0])
    k = int(np.argmax(F[5:]) + 5)
    rate = f[k]
    return (f"RHEED salınım periyodu = {1 / rate:.3f} s → büyüme oranı = {rate:.4f} ML/s = {rate * p['a_ML'] * 60:.3f} nm/dk\n"
            "Her salınım = 1 tek tabaka (ML) (katman-katman, Frank–van der Merwe büyüme). Söndürme: yüzey pürüzleşmesi veya basamak akışına geçiş.")


mbe_grow = time_process(
    "growth", "Büyütme + RHEED salınımları",
    "Shutter açılınca speküler RHEED şiddeti tek tabaka periyoduyla salınır (katman-katman büyüme).",
    [P("duration", "Süre", 120.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 0.05, "s", group="Zamanlama"),
     P("t_open", "Shutter açılış zamanı", 10.0, "s", group="Zamanlama"), P("rate", "Büyüme oranı", 0.5, "ML/s", min=0.001, group="Model"),
     P("a_ML", "Tek tabaka kalınlığı", 0.283, "nm", group="Model", tip="GaAs(001): a/2 = 0.2827 nm"),
     P("tau", "Salınım sönüm süresi", 40.0, "s", group="Model"), P("floor", "Minimum şiddet oranı", 0.4, "", group="Model"),
     P("mode", "Büyüme modu", "Katman-katman", choices=["Katman-katman", "Basamak akışı (yüksek T)"], group="Model"),
     P("I0", "Başlangıç şiddeti", 1000.0, "a.u.", group="Model"), P("Tsub", "Alt tabaka sıcaklığı", 580.0, "°C", group="Alt tabaka"),
     P("V_III", "V/III akı oranı", 15.0, "", group="Kaynak")],
    [Ch("I", "Speküler RHEED şiddeti", "a.u."), Ch("thk_ML", "Kalınlık", "ML"), Ch("thk_nm", "Kalınlık", "nm")],
    _rheed, analyze=_rheed_an, plot_y=["I"])

register(Instrument(
    key="mbe", name="MBE — Moleküler Demet Epitaksisi", icon="🧱", categories=["buyutme"],
    models="Riber Compact 21 / MBE 412, Veeco GEN930, DCA R450 / M600, Createc, SVTA; oksit MBE (O3/plazma kaynaklı)",
    summary="UHV'de termal efüzyon hücrelerinden gelen atomik/moleküler demetlerle atomik tabaka hassasiyetinde epitaksiyel büyütme; RHEED ile gerçek zamanlı izleme.",
    physics=r"""
# MBE — Fizik

## 1. UHV ve moleküler akış
Taban basınç 10⁻¹⁰–10⁻¹¹ Torr. Ortalama serbest yol λ = k_BT/(√2 π d² p) ≫ kaynak–alt tabaka mesafesi → atomlar çarpışmadan "demet" olarak gider.
**Tek tabaka oluşma süresi** (yapışma katsayısı 1): τ_ML ≈ 10⁻⁶ Torr·s / p → 10⁻¹⁰ Torr'da ~3 saat. Bu, yüzeyin temiz kalmasını sağlar.

## 2. Efüzyon (Knudsen) hücresi
Pota içindeki malzemenin buhar basıncı Clausius–Clapeyron: P_v(T) = A exp(−ΔH/k_BT). Hertz–Knudsen akısı:
J = P_v / √(2π m k_B T) (atom/m²s), alt tabakada cosθ/r² ile. Akı ~%1 kararlılık için sıcaklık ±0.1 °C kontrolü (PID + termokupl).
**Kraker hücreleri** (As4 → As2, Se), **e-beam kaynaklar** (refrakter metaller: Nb, Mo, W), **plazma/ozon kaynakları** (N, O).
Akı ölçümü: alt tabaka konumuna getirilen **iyon gauge → BEP** (ışın eşdeğer basıncı), gaz duyarlılığına göre düzeltilir.

## 3. Büyüme kinetiği
Adsorpsiyon → yüzey difüzyonu (D = a²ν exp(−E_d/kT)) → basamak kenarlarına/çekirdeklere bağlanma. Difüzyon uzunluğu λ_s ile teras genişliği L karşılaştırılır:
- λ_s < L: adacık çekirdeklenmesi → **katman-katman (Frank–van der Merwe)** büyüme → RHEED salınımları
- λ_s > L: atomlar basamağa ulaşır → **basamak akışı (step-flow)** → salınım yok, sabit şiddet
- Gerinim: **Stranski–Krastanov** (ıslatma katmanı + 3B adacık: kuantum noktalar), **Volmer–Weber** (3B adacık).
Kritik kalınlık (Matthews–Blakeslee) üzerinde uyumsuzluk dislokasyonları oluşur.

## 4. RHEED (yansımalı yüksek enerjili elektron kırınımı)
10–30 keV elektronlar ~1–3° sıyırma açısında yüzeye gelir; Ewald küresi ile yüzeyin ters örgü çubukları (rods) kesişir.
- Çizgili (streaky) desen: atomik düz yüzey; noktalı (spotty): 3B adacıklar (transmisyon); halka: polikristal.
- **Yüzey rekonstrüksiyonları** (GaAs(001) 2×4 / c(4×4)) sıcaklık ve As akısı kalibrasyonu sağlar.
- **Salınımlar**: speküler nokta şiddeti, yüzey basamak yoğunluğu ile modüle olur; periyot = 1 ML süresi → mutlak oran kalibrasyonu.
""",
    components=[("UHV büyüme odası + kriyo-kalkan (LN2)", "Duvarlardaki safsızlıkları dondurur; taban basıncı 10⁻¹¹ Torr."),
                ("Efüzyon hücreleri (PBN pota, Ta ısıtıcı) + shutter'lar", "Akı kontrolü; shutter açılışında akı geçici değişir (shutter transient)."),
                ("Kraker / valfli kaynaklar (As, Sb, P, Se)", "Yüksek buhar basınçlı elementler için kontrollü akı."),
                ("E-beam kaynak", "Yüksek erime noktalı metaller."), ("Plazma/ozon kaynağı", "Nitrür ve oksit MBE."),
                ("Alt tabaka manipülatörü (ısıtma ~1000 °C, dönme)", "Homojenlik; sıcaklık: termokupl + pirometre/band-edge termometri."),
                ("RHEED tabancası + fosfor ekran + CCD", "Gerçek zamanlı yüzey kristalografisi ve büyüme oranı."),
                ("İyon gauge (BEP) ve RGA", "Akı ölçümü ve artık gaz analizi."),
                ("Pompalar: iyon, TSP, kriyo, turbo", "UHV için pişirme (bakeout, ~150–200 °C, günler) gerekir.")],
    manual=r"""
# MBE — Büyütme Prosedürü (III-V örneği)
1. Kriyo-kalkanı LN2 ile doldurun; taban basıncı ve RGA kontrolü.
2. Hücreleri bekleme sıcaklığından çalışma sıcaklığına rampalayın (≤ 10–20 °C/dk; pota çatlamasını ve "spitting"i önler). Hücreleri gaz çıkışı (outgas) için hedefin biraz üstünde tutun.
3. **Akı kalibrasyonu**: BEP–T taraması (bu arayüz: *Efüzyon hücresi akı kalibrasyonu*) ve/veya RHEED salınımları ile oran.
4. Alt tabakayı (epi-ready wafer) yükleyin; hazırlık odasında gaz çıkışı (~300–400 °C).
5. Büyüme odasında As akısı altında **oksit desorpsiyonu** (GaAs: ~580–600 °C; RHEED'de 2×4'e geçiş — sıcaklık kalibrasyonu noktası).
6. Tampon katman ve hedef yapı; shutter dizisi zamanlaması (arayüzde dizi adımlarıyla).
7. Bitişte V-grubu akısı altında soğutun (yüzey bozunmasını önler); hücreleri bekleme sıcaklığına indirin.
""",
    troubleshooting=[("RHEED salınımı görülmüyor", "Basamak akışı rejimi (yüksek T), pürüzlü yüzey, yanlış V/III.", "Sıcaklığı düşürün; büyüme kesintisi (anneal) ile yüzeyi düzeltin; V/III oranını ayarlayın."),
                     ("Ovals defects / Ga damlacıkları", "Ga 'spitting' (pota ağzında yoğunlaşma), V/III düşük.", "Sıcak-ağızlı (hot-lip) hücre; V/III artırın."),
                     ("Akı kayıyor", "Pota dolum seviyesi değişimi, termokupl teması.", "Sık BEP kontrolü; büyüme öncesi kararlılık bekleme."),
                     ("Taban basıncı yüksek", "Sızıntı, yetersiz bakeout, kriyo-kalkan boş.", "He sızıntı testi; bakeout; LN2 dolumu.")],
    limits=["Büyüme oranı tipik 0.1–1 ML/s (~0.1–1 µm/saat).", "Alt tabaka T ≤ ~1000 °C; hücre T ≤ ~1400–1600 °C (malzemeye göre).",
            "Taban basıncı ≤ 10⁻¹⁰ Torr hedeflenir."],
    safety=["Arsenik/fosfor toksik: oda açılışında (venting) ve bakımda maske, eldiven, As kontaminasyon protokolü; atık yönetimi.",
            "LN2: oksijen sensörü, kriyo koruma.", "Bakeout sıcak yüzeyler; yüksek gerilim (RHEED, iyon gauge)."],
    maintenance=["Hücre yeniden dolumu (oda açma) sonrası uzun bakeout.", "RHEED filaman değişimi.", "Kriyo-kalkan ve iyon pompası bakımı."],
    references=["M. A. Herman & H. Sitter, 'Molecular Beam Epitaxy' (Springer)", "A. Ichimiya & P. I. Cohen, 'Reflection High-Energy Electron Diffraction' (Cambridge, 2004)",
                "J. H. Neave et al., Appl. Phys. A 31, 1 (1983) — RHEED salınımları"],
    measurements=[mbe_flux, mbe_grow],
))


# =============================================================================
# PLD
# =============================================================================
def _pld(t, p, ctx):
    st = ctx["state"]
    st.setdefault("n", 0)
    st.setdefault("thk", 0.0)
    st.setdefault("cov", 0.0)
    npulse = int(t * p["rep"])
    rate_pp = p["k"] * math.log(max(p["F"] / p["Fth"], 1.0)) * (5.0 / p["d"]) ** 2 * math.exp(-p["pO2"] / 300)  # Å/darbe
    new = npulse - st["n"]
    if new > 0:
        st["n"] = npulse
        st["thk"] += new * rate_pp
        st["cov"] += new * rate_pp / p["uc"]
        st["tlast"] = t
    frac = st["cov"] % 1.0
    relax = math.exp(-(t - st.get("tlast", 0)) / p["tau_r"]) if "tlast" in st else 0
    I = p["I0"] * (0.5 + 0.5 * math.cos(2 * math.pi * frac)) * (0.85 + 0.15 * (1 - relax)) * math.exp(-st["cov"] / 60)
    return {"thk": st["thk"] / 10, "I": I * (1 + ph.noise(ctx, 0.01)), "pulses": st["n"], "uc": st["cov"]}


def _pld_an(d, p):
    rate_pp = d["thk"][-1] * 10 / max(d["pulses"][-1], 1)
    return (f"Darbe başına biriktirme = {rate_pp:.4f} Å/darbe → bir birim hücre ({p['uc']} Å) ≈ {p['uc'] / rate_pp:.1f} darbe\n"
            f"Toplam {int(d['pulses'][-1])} darbe, kalınlık {d['thk'][-1]:.2f} nm ({d['uc'][-1]:.1f} birim hücre)\n"
            "RHEED salınım periyodu (darbe sayısı cinsinden) birim hücre başına darbe sayısını doğrudan verir; arayüz kanalında 'uc' ile karşılaştırın.")


pld_dep = time_process(
    "deposition", "Biriktirme + RHEED (darbe-darbe)",
    "KrF excimer lazer darbeleri hedefi ablasyona uğratır; plüm alt tabakaya biriktirir. RHEED'de birim hücre salınımları ve darbe sonrası gevşeme.",
    [P("duration", "Süre", 120.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 0.02, "s", group="Zamanlama"),
     P("rep", "Darbe tekrar frekansı", 2.0, "Hz", min=0.1, max=50, group="Lazer"),
     P("F", "Lazer akısı (fluence)", 1.5, "J/cm²", min=0.1, max=10, group="Lazer", tip="Hedefte spot alanı ile E/A. Oksitler için 1–2.5 J/cm² tipik."),
     P("Fth", "Ablasyon eşiği", 0.5, "J/cm²", group="Lazer"), P("k", "Oran katsayısı", 0.15, "Å/darbe", group="Model"),
     P("pO2", "O2 basıncı", 100.0, "mTorr", min=0, max=500, group="Gaz"), P("d", "Hedef–alt tabaka mesafesi", 5.0, "cm", group="Geometri"),
     P("Tsub", "Alt tabaka sıcaklığı", 700.0, "°C", max=1000, group="Alt tabaka"), P("uc", "Birim hücre yüksekliği", 3.905, "Å", group="Model", tip="SrTiO3: 3.905 Å"),
     P("tau_r", "RHEED gevşeme süresi", 0.3, "s", group="Model"), P("I0", "RHEED şiddeti", 1000.0, "a.u.", group="Model")],
    [Ch("thk", "Kalınlık", "nm"), Ch("I", "RHEED şiddeti", "a.u."), Ch("pulses", "Darbe sayısı", ""), Ch("uc", "Birim hücre", "u.c.")],
    _pld, analyze=_pld_an, plot_y=["I"])


def _pld_abl(F, p, ctx):
    r = p["alpha_inv"] * math.log(F / p["Fth"]) if F > p["Fth"] else 0.0
    return {"depth": r * (1 + ph.noise(ctx, 0.03)), "lnF": math.log(F)}


pld_abl = Measurement(
    "ablation", "Ablasyon eşiği: derinlik/darbe – akı",
    "Aşındırma derinliği d = α⁻¹·ln(F/F_th) (Beer–Lambert); ln F'ye karşı doğrusal fit eşiği verir.",
    [P("F0", "Min. akı", 0.3, "J/cm²", group="Tarama"), P("F1", "Maks. akı", 5.0, "J/cm²", group="Tarama"), p_points(20, 200),
     P("Fth", "Eşik akısı (model)", 0.6, "J/cm²", group="Model"), P("alpha_inv", "Optik penetrasyon α⁻¹", 50.0, "nm", group="Model")],
    Ch("F", "Akı", "J/cm²"), [Ch("depth", "Darbe başına derinlik", "nm"), Ch("lnF", "ln F", "")],
    lambda p: np.geomspace(p["F0"], p["F1"], int(p["points"])), _pld_abl, None,
    lambda d, p: (lambda m: f"Fit: d = {m[0]:.2f}·ln F {m[1]:+.2f} → α⁻¹ = {m[0]:.1f} nm, F_th = {math.exp(-m[1] / m[0]):.3f} J/cm²")(
        linfit(d["lnF"][d["depth"] > 0], d["depth"][d["depth"] > 0])), plot_y=["depth"], kind="test")

register(Instrument(
    key="pld", name="PLD — Darbeli Lazer Biriktirme", icon="💥", categories=["buyutme"],
    models="Coherent COMPexPro KrF (248 nm) lazer + TSST / Neocera / PVD Products PLD odası, yüksek basınç RHEED (kSA, Staib)",
    summary="Yüksek enerjili lazer darbeleriyle hedefin stokiyometrik ablasyonu; karmaşık oksitler (perovskitler, granatlar YIG), süperiletkenler, çok katmanlı heteroyapılar.",
    physics=r"""
# PLD — Fizik
1. **Ablasyon**: 248 nm, 20–30 ns darbe; hedefte ~1–3 J/cm². Soğurma derinliği α⁻¹ içinde enerji ani depolanır → buharlaşma değil, patlamalı faz geçişi (kongrüent ablasyon) → **stokiyometrik transfer** (PLD'nin temel avantajı).
   Derinlik/darbe: d = α⁻¹ ln(F/F_th).
2. **Plüm**: iyonlaşmış yüksek enerjili (1–100 eV) plazma; forward-peaked cosⁿθ (n ~ 8–20). Arka plan gazında (O2, 1–500 mTorr) çarpışmalarla yavaşlar (şok dalgası/sürüklenme modelleri) → kinetik enerji ve oksijen stokiyometrisi gaz basıncıyla ayarlanır.
3. **Büyüme**: darbe başına ~0.01–0.1 tek tabaka gelir ve ~ms–s içinde yüzeyde yayılır. **Aralıklı (pulsed) süperdoyma** katman-katman büyümeyi destekler. RHEED salınımları birim hücre başına darbe sayısını verir; her darbeden sonra şiddette ani düşüş ve gevşeme görülür (yüzey difüzyon süresi).
4. **Damlacıklar (droplets)** yüksek akıda; düşük akı, hedef yoğunluğu ve tarama ile azaltılır.
5. Büyüme sonrası **oksijen tavlaması** (yüksek pO2'de soğutma) oksijen boşluklarını doldurur — STO/LAO arayüz 2DEG'i, YIG sönümü bu adıma çok duyarlıdır.
""",
    components=[("Excimer lazer (KrF 248 nm / ArF 193 nm)", "Gaz karışımı (F2/Kr/Ne/He) ömrü sınırlı; enerji kararlılığı ±%1–2."),
                ("Optik hat: ayna, homojenleştirici, maske, odaklama merceği, pencere", "Spot boyutu ve akı; pencere kaplanması zamanla iletimi düşürür!"),
                ("Hedef karuseli (dönme + tarama)", "Hedef yüzeyinde homojen erozyon; çoklu hedef → heteroyapılar."),
                ("Alt tabaka ısıtıcı (lazer veya rezistif, ≤ 1000 °C)", "Oksijen ortamında çalışan ısıtıcı (SiC, Pt-coil, IR diyot lazer)."),
                ("Gaz kontrolü (O2, O3, N2)", "Basınç 10⁻⁷–500 mTorr; iğne vana + MFC + Baratron."),
                ("Yüksek basınç RHEED (çift diferansiyel pompalı)", "100 mTorr'a kadar RHEED salınımları."),
                ("Enerji ölçer (joulemetre)", "Pencere öncesi/sonrası enerji ölçümü ile akı kalibrasyonu.")],
    manual="1. Lazeri ısıtın, gaz durumu/enerjiyi kontrol edin. 2. Hedefi parlatın (zımpara) ve ön ablasyon (shutter kapalı, ~1000 darbe). 3. Alt tabakayı ısıtın (O2 altında). 4. Enerjiyi giriş penceresinden sonra ölçün → akı = E/A_spot. 5. Biriktirme; RHEED ile birim hücre sayımı. 6. Yüksek pO2'de tavlama ve yavaş soğutma.",
    troubleshooting=[("Oran zamanla düşüyor", "Giriş penceresi kaplanmış, hedef yüzeyi çukurlaşmış, lazer gazı tükeniyor.", "Pencereyi temizleyin/değiştirin; hedefi parlatın; lazer gazını yenileyin."),
                     ("Filmde damlacıklar", "Yüksek akı, düşük hedef yoğunluğu.", "Akıyı azaltın; yoğun hedef; off-axis geometri."),
                     ("Film oksijen eksik (iletken/kayıplı)", "Düşük pO2, hızlı soğuma.", "Tavlama protokolü, O3/plazma.")],
    limits=["Lazer: ~1 J/darbe (COMPex), 1–50 Hz.", "Akı 0.5–5 J/cm².", "Alan homojenliği sınırlı (~1 cm²), büyük alan için tarama gerekir."],
    safety=["UV lazer sınıf 4: UV gözlük, ışın yolunu kapatın; cilt koruması.", "Excimer gazında F2 (aşırı toksik, aşındırıcı): gaz kabini, dedektör, eğitimli personel.",
            "Yüksek gerilim (lazer ~30 kV).", "Ozon kullanımı: O3 sensörü ve yıkıcı (destruct) ünitesi."],
    references=["D. B. Chrisey & G. K. Hubler, 'Pulsed Laser Deposition of Thin Films' (Wiley)", "G. Koster et al., APL 73, 2920 (1998) — yüksek basınç RHEED"],
    measurements=[pld_dep, pld_abl],
))


# =============================================================================
# E-beam ve termal buharlaştırma (QCM + PID)
# =============================================================================
EVAP = {"Au": (19.3, 0.381, 18900, 1450), "Ti": (4.5, 0.628, 23200, 1700), "Cr": (7.19, 0.305, 20000, 1450), "Al": (2.7, 1.08, 16400, 1250),
        "Pt": (21.45, 0.245, 27000, 2050), "Ni": (8.9, 0.331, 22200, 1550), "Cu": (8.96, 0.437, 17000, 1300), "SiO2": (2.2, 1.07, 26000, 1850),
        "Ag": (10.5, 0.529, 14300, 1100), "Ge": (5.35, 0.516, 18500, 1500), "Co": (8.9, 0.343, 21800, 1550), "MgO": (3.58, 0.411, 30000, 2200)}


def _evap_factory(thermal=False):
    def model(t, p, ctx):
        st = ctx["state"]
        rho, Z, B, Tnom = EVAP[p["mat"]]
        if "T" not in st:
            st.update(T=300.0, integ=0.0, prev=0.0, thk=0.0, f=6.0e6, ctrl=0.0)
        dt = p["dt"]
        ramp = min(t / max(p["soak"], 1e-3), 1.0)
        r_meas_prev = st.get("r", 0.0)
        e_ = p["rate_set"] - r_meas_prev if t > p["soak"] else 0.0
        st["integ"] += e_ * dt
        der = (e_ - st["prev"]) / dt
        st["prev"] = e_
        base = p["P_soak"] * ramp
        u = base + (p["Kp"] * e_ + p["Ki"] * st["integ"] + p["Kd"] * der if t > p["soak"] else 0)
        u = max(min(u, 100.0), 0.0)  # % güç
        Pw = u / 100 * p["Pmax"]
        # kaynak sıcaklığı: P = σεA(T⁴ − T0⁴) + kayıp; birinci dereceden yaklaşım
        Teq = (Pw / (p["Pmax"]) * (Tnom * 1.3) ** 4 + 300**4) ** 0.25
        st["T"] = ph.thermal_relax(st["T"], Teq, dt, p["tau"])
        r = 10 ** (np.clip(11.0 - B / st["T"], -30, 5)) * p["k_rate"]  # Å/s, buhar basıncı ∝ akı
        r *= 1 + ph.noise(ctx, p["rnoise"])
        shutter = t > p["soak"] + p["stab"]
        tooled = r * p["tooling"] / 100
        if shutter:
            st["thk"] += tooled * dt
        # QCM: Sauerbrey (kristal her zaman açık)
        dm = r * 1e-8 * rho * dt  # g/cm²
        st["f"] -= dm * 2 * 6e6**2 / math.sqrt(2.648 * 2.947e11) / Z ** 0.0
        st["r"] = r
        life = max(0.0, 100 * (st["f"] - 5.0e6) / 1.0e6)
        return {"rate": r, "thk": st["thk"] / 10, "power": u, "Tsrc": st["T"] - 273.15, "fq": st["f"], "life": life, "shutter": 1.0 if shutter else 0.0}

    def analyze(d, p):
        m = d["shutter"] > 0.5
        if not m.any():
            return "Shutter açılmadı (süreyi artırın)."
        r = d["rate"][m]
        return (f"Shutter açıkken oran: ortalama {np.mean(r):.3f} Å/s, std {np.std(r):.3f} Å/s (hedef {p['rate_set']})\n"
                f"Son kalınlık (tooling uygulanmış) = {d['thk'][-1]:.2f} nm; kristal ömrü kalan %{d['life'][-1]:.0f}\n"
                f"Malzeme parametreleri: yoğunluk {EVAP[p['mat']][0]} g/cm³, Z-oranı {EVAP[p['mat']][1]} (kontrolcüye bu değerleri girin)\n"
                "Tooling = (gerçek kalınlık/QCM kalınlığı)×100; profilometre/XRR ile belirleyin.")

    params = [P("mat", "Malzeme", "Au", choices=list(EVAP), group="Kaynak"),
              P("rate_set", "Hedef oran", 1.0, "Å/s", min=0.01, max=50, group="Kontrol"),
              P("Kp", "P kazancı", 8.0, "%/(Å/s)", group="PID"), P("Ki", "I kazancı", 1.5, "%/(Å)", group="PID"), P("Kd", "D kazancı", 0.0, "", group="PID"),
              P("Pmax", "Maks. güç" if thermal else "Maks. güç (HV × emisyon)", 300.0 if thermal else 10000.0, "W", group="Kaynak"),
              P("P_soak", "Ön ısıtma (soak) gücü", 35.0, "%", min=0, max=100, group="Kontrol"),
              P("soak", "Ön ısıtma süresi", 60.0, "s", group="Kontrol"), P("stab", "Kararlılık bekleme", 20.0, "s", group="Kontrol"),
              P("tooling", "Tooling faktörü", 100.0, "%", group="QCM"), P("k_rate", "Oran ölçeği", 3.0, "", group="Model"),
              P("tau", "Kaynak termal zaman sabiti", 8.0 if thermal else 4.0, "s", group="Model"), P("rnoise", "Oran gürültüsü", 0.03, "", group="Model"),
              P("duration", "Toplam süre", 400.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 0.25, "s", group="Zamanlama")]
    chans = [Ch("rate", "QCM oranı", "Å/s"), Ch("thk", "Kalınlık", "nm"), Ch("power", "Kaynak gücü", "%"), Ch("Tsrc", "Kaynak sıcaklığı", "°C"),
             Ch("fq", "Kristal frekansı", "Hz"), Ch("life", "Kristal ömrü", "%"), Ch("shutter", "Shutter", "")]
    return time_process("deposition", "Biriktirme (QCM oran kontrolü, PID)",
                        "Kaynak gücü PID ile QCM oranına kilitlenir; ön ısıtma → kararlılık → shutter açık biriktirme.",
                        params, chans, model, analyze=analyze, plot_y=["rate", "thk"])


register(Instrument(
    key="ebeam_evap", name="Elektron Demeti (E-beam) Buharlaştırıcı", icon="⚡", categories=["buyutme"],
    models="Kurt J. Lesker PVD 75 E-beam, Angstrom Engineering Nexdep, Temescal FC-2000, Plassys MEB550 (açılı – Josephson eklemleri)",
    summary="Manyetik saptırılmış elektron demetiyle potadaki malzemeyi yerel eriterek buharlaştırır; yüksek saflık, refrakter metaller, lift-off uyumlu yönlü biriktirme; açılı (shadow) buharlaştırma ile Al/AlOx/Al Josephson eklemleri.",
    physics=r"""
# E-beam Buharlaştırma — Fizik
1. **Elektron tabancası**: W filaman termiyonik emisyon (Richardson–Dushman: J = A T² exp(−W/kT)); 5–10 kV hızlanma; **270° manyetik saptırma** ile filaman buhar akısının dışında kalır.
   Demet X-Y süpürme (sweep) ile pota yüzeyi homojen ısıtılır (delik açma/tünel oluşumunu önler). Güç = HV × emisyon akımı (ör. 10 kV × 100 mA = 1 kW).
2. **Buharlaşma**: Hertz–Knudsen–Langmuir: Γ = α_v (P_v − P) / √(2π m k_B T). Pratikte P_v ≈ 10⁻² Torr olduğu sıcaklık "buharlaşma sıcaklığı"dır. Su soğutmalı Cu ocak (hearth) + pota astarları (grafit, W, BN, Mo).
   Süblimleşen (Cr, Ti kısmen) ve eriyen (Au, Al) malzemeler farklı davranır; Al potayı ıslatır ve sürünür (BN/TiB2 astar).
3. **Yönlülük**: λ ≫ mesafe (10⁻⁶ Torr) → **görüş hattı (line-of-sight)** biriktirme → **lift-off** için ideal (yan duvar kaplanmaz). Kaynak cosⁿθ, alt tabakada (cos θ cos φ)/r².
4. **QCM (kuvars kristal mikroterazi)**: AT-kesim kuvars (6 MHz) üzerine kütle eklenince frekans düşer (**Sauerbrey**): Δf = −2f0²Δm/(A√(ρ_q µ_q)).
   Kalın katmanda akustik empedans uyumsuzluğu için **Z-oranı** düzeltmesi (Lu–Lewis). **Tooling faktörü**: kristal ile numune konumu farkı.
   Kristal ömrü: frekans ~5 MHz altına düşünce (veya mod sıçraması) değiştirilir.
5. **Röntgen ve iyon üretimi**: 10 kV elektronlar alt tabakada X-ışını ve ikincil elektron hasarı yapabilir (MOS oksitleri, 2D malzemeler) → termal buharlaştırma alternatif.
6. **Açılı buharlaştırma (Dolan köprüsü / Manhattan)**: Al biriktir → O2 ile oksitle (statik oksidasyon, J_c ∝ exp(−√(p·t))) → farklı açıda Al → tünel bariyeri. Süperiletken qubitlerin standart üretimi.
""",
    components=[("E-tabancası (filaman, anot, saptırma mıknatısı)", "270° saptırma; filaman ömrü sınırlı."),
                ("Yüksek gerilim güç kaynağı (5–10 kV) + süpürme kontrolcüsü", "Emisyon akımı ve demet konum/desen kontrolü."),
                ("Çok cepli ocak (hearth) + pota astarları", "Malzeme değiştirme; su soğutma."),
                ("QCM sensör + kalınlık kontrolcüsü (Inficon SQC/IC6)", "Oran/kalınlık ölçümü, PID ile güç kontrolü."),
                ("Shutter'lar", "Kaynak ve alt tabaka shutter'ı; ön ısıtma sırasında kapalı."),
                ("Gezegen (planetary) veya açılı/dönen alt tabaka tutucu", "Homojenlik ya da açılı buharlaştırma."),
                ("Kriyo/turbo pompa", "Taban ~10⁻⁷ Torr."), ("Oksidasyon hattı (O2 MFC)", "Josephson eklemi bariyeri.")],
    manual=r"""
# E-beam — Prosedür
1. Pota ve malzeme seviyesini kontrol edin (az malzeme → demet astarı/ocağı deler). Kristal ömrü > %30 mu?
2. Numune yükle, ≤ 5×10⁻⁷ Torr'a pompala. Su soğutma ve HV interlock kontrolü.
3. HV'yi açın, emisyonu çok yavaş artırın (**soak 1**: malzemeyi eriterek gazını çıkarın; **soak 2**: buharlaşma eşiğinin altı).
4. Süpürme desenini malzemeye göre ayarlayın (Au: küçük daire; SiO2: geniş tarama — yerel delinmeyi önler).
5. QCM ile oran kararlı hale gelince shutter'ı açın; kontrolcü PID ile oranı tutar.
6. Hedef kalınlıkta shutter kapanır, güç yavaşça düşürülür (pota termal şoku).
7. Soğumayı bekleyin (≥ 10–15 dk) — sıcak Ti/Al'ı havaya açmayın; N2 ile havalandırın.
""",
    troubleshooting=[("Oran salınım yapıyor", "PID kazançları yüksek, kaynak termal zaman sabiti uzun.", "Kp/Ki'yi düşürün, soak sürelerini artırın."),
                     ("Spitting (damlacık fırlatma)", "Malzemede gaz/oksit, çok hızlı ısıtma.", "Yavaş rampa ve uzun soak; temiz malzeme."),
                     ("HV ark / trip", "Kirli tabanca bölgesi, yüksek basınç (gaz çıkışı).", "Temizlik; basıncın düşmesini bekleyin; HV'yi kademeli artırın."),
                     ("QCM 'crystal fail'", "Kristal ömrü bitti veya kalın gerilmeli film.", "Kristali değiştirin; çok kristalli kafa (rotary)."),
                     ("Lift-off başarısız (yan duvar kaplandı)", "Kaynak çok yakın/büyük, dönen tutucu eğik.", "Mesafeyi artırın, dönmeyi kapatın, undercut'lı çift katman rezist.")],
    limits=["HV 5–10 kV, güç ~3–10 kW.", "Taban basınç ~10⁻⁷ Torr; oran 0.1–10 Å/s tipik.", "Alt tabaka ısınması (radyasyon) ~50–150 °C rezistlerde sorun olabilir."],
    safety=["Yüksek gerilim (10 kV): interlock asla devre dışı bırakılmaz; topraklama çubuğu kullanın.", "X-ışını üretimi: viewport'lardan uzun süre bakmayın (kurşun cam).",
            "Sıcak pota/ocak: soğumadan açmayın.", "Parlak buharlaşma noktası UV/IR: koyu gözlükle izleyin."],
    maintenance=["Filaman değişimi.", "Ocak ve kalkanların temizliği (pullanma).", "QCM kristal değişimi; tooling yeniden kalibrasyonu."],
    references=["M. Ohring, 'Materials Science of Thin Films'", "G. Sauerbrey, Z. Phys. 155, 206 (1959)", "G. J. Dolan, APL 31, 337 (1977) — açılı buharlaştırma"],
    measurements=[_evap_factory(False)],
))

register(Instrument(
    key="thermal_evap", name="Termal (Direnç) Buharlaştırıcı", icon="🔥", categories=["buyutme"],
    models="Kurt J. Lesker NANO 36, Edwards Auto 306, Moorfield MiniLab; glovebox entegre organik buharlaştırıcılar",
    summary="W/Mo/Ta kayık veya filaman içindeki malzemeyi Joule ısıtmasıyla buharlaştırır; Au, Al, Ag, Cr, organikler, düşük hasarlı kontaklar (2D malzemeler).",
    physics=r"""
# Termal Buharlaştırma — Fizik
Kayık (boat) direnci R ile I² R ısıtma; denge sıcaklığı radyasyon (σεA T⁴) ve iletim kayıplarıyla belirlenir. Buhar basıncı Clausius–Clapeyron ile üstel arttığından,
oran akım/güce aşırı duyarlıdır → **QCM + PID** kontrolü şarttır. Elektron/X-ışını hasarı yoktur (e-beam'e göre avantaj) — grafen, TMD, organik yarıiletkenler için tercih edilir.
Kayık malzemesi seçimi: buharlaştırılan malzemeyle alaşım yapmamalı (Al → W yerine BN-TiB2 kompozit pota; Au → Mo/W kayık).
Isıtıcı sıcaklığı alt tabakayı radyasyonla ısıtır; rezist üzerinde çalışırken mesafe ve shutter önemlidir.
""",
    components=[("Akım kaynağı (düşük gerilim, yüksek akım, 0–300 A)", "Trafo + SCR kontrol."), ("Kayık/filaman/pota (W, Mo, Ta, BN)", "Malzemeye göre seçim."),
                ("QCM ve kontrolcü", "Oran ve kalınlık."), ("Shutter", "Ön ısıtma ve kalınlık kontrolü.")],
    manual="1. Kayığı ve malzemeyi yerleştirin (kayığın sağlam ve temiz olduğunu kontrol edin). 2. ≤ 10⁻⁶ Torr. 3. Akımı yavaşça artırın; malzeme eriyip ıslatana dek soak. 4. Oran kararlı → shutter aç. 5. Bitince akımı yavaşça düşürün, soğumasını bekleyin.",
    troubleshooting=[("Kayık koptu", "Alaşım oluşumu (Al–W), aşırı akım.", "Uygun pota; akım rampasını yumuşatın."), ("Oran düzensiz", "Malzeme kayıkta topaklanmış.", "Daha uzun soak; daha az malzeme.")],
    limits=["Erime noktası ~1600 °C üzerindeki malzemeler (Pt, W, Ta) için uygun değil (e-beam kullanın).", "Akım sınırı kayık tipine bağlı."],
    safety=["Yüksek akım bağlantıları sıcak olabilir.", "Organik buharlaştırmada glovebox ve solvent güvenliği."],
    references=["K. S. Sree Harsha, 'Principles of Vapor Deposition of Thin Films' (Elsevier)"],
    measurements=[_evap_factory(True)],
))


# =============================================================================
# ALD
# =============================================================================
def _ald_cycle(p):
    return p["tA"] + p["purgeA"] + p["tB"] + p["purgeB"]


def _ald_gpc(p, tA=None, T=None):
    tA = p["tA"] if tA is None else tA
    T = p["T"] if T is None else T
    sat = 1 - math.exp(-tA / p["tau_sat"])
    win = 1.0
    if T < p["Tlo"]:
        win = 1 + 0.6 * (p["Tlo"] - T) / 50  # yoğuşma → fazla büyüme
    elif T > p["Thi"]:
        win = 1 + 0.8 * (T - p["Thi"]) / 50  # öncül bozunması (CVD bileşeni)
    return p["gpc"] * sat * win


def _ald(t, p, ctx):
    cyc = _ald_cycle(p)
    n = int(t // cyc)
    tau = t - n * cyc
    gpc = _ald_gpc(p)
    mass_pc = gpc * p["rho"] * 10  # ng/cm² per cycle (Å × g/cm³ × 10)
    m = n * mass_pc
    if tau < p["tA"]:
        m += mass_pc * 1.25 * (1 - math.exp(-tau / (p["tau_sat"] * 0.5)))
        P = p["Pbase"] + p["dP"]
    elif tau < p["tA"] + p["purgeA"]:
        m += mass_pc * 1.25
        P = p["Pbase"] + p["dP"] * math.exp(-(tau - p["tA"]) / 0.5)
    elif tau < p["tA"] + p["purgeA"] + p["tB"]:
        m += mass_pc * (1.25 - 0.25 * (1 - math.exp(-(tau - p["tA"] - p["purgeA"]) / 0.02)))
        P = p["Pbase"] + p["dP"] * 1.5
    else:
        m += mass_pc
        P = p["Pbase"] + p["dP"] * 1.5 * math.exp(-(tau - p["tA"] - p["purgeA"] - p["tB"]) / 0.5)
    return {"mass": m + ph.noise(ctx, 0.3), "thk": n * gpc / 10, "P": P, "cycle": n}


ald_run = time_process(
    "cycles", "ALD döngüleri (QCM kütle adımları)",
    "Öncül A darbesi → temizleme → reaktan B → temizleme. QCM her yarı-döngüde karakteristik kütle adımı gösterir.",
    [P("tA", "Öncül A (ör. TMA) darbesi", 0.05, "s", min=0.001, group="Reçete"), P("purgeA", "Temizleme 1", 5.0, "s", group="Reçete"),
     P("tB", "Reaktan B (ör. H2O) darbesi", 0.05, "s", group="Reçete"), P("purgeB", "Temizleme 2", 5.0, "s", group="Reçete"),
     P("ncyc", "Döngü sayısı", 10, "", min=1, max=5000, group="Reçete"), P("T", "Reaktör sıcaklığı", 200.0, "°C", min=25, max=500, group="Ortam"),
     P("gpc", "Döngü başı büyüme (doymuş)", 1.1, "Å/döngü", group="Model", tip="Al2O3 (TMA/H2O) ~1.1 Å, HfO2 ~1.0 Å, TiN (plazma) ~0.4 Å"),
     P("tau_sat", "Doyum zaman sabiti", 0.015, "s", group="Model"), P("rho", "Film yoğunluğu", 3.0, "g/cm³", group="Model"),
     P("Tlo", "ALD penceresi alt sınırı", 150.0, "°C", group="Model"), P("Thi", "ALD penceresi üst sınırı", 300.0, "°C", group="Model"),
     P("Pbase", "Taban basınç (N2 akışı)", 0.2, "Torr", group="Ortam"), P("dP", "Darbe basınç artışı", 0.1, "Torr", group="Ortam"),
     P("duration", "Süre (otomatik: döngü×süre)", 101.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 0.02, "s", group="Zamanlama")],
    [Ch("mass", "QCM kütlesi", "ng/cm²"), Ch("thk", "Kalınlık", "nm"), Ch("P", "Reaktör basıncı", "Torr"), Ch("cycle", "Döngü", "")],
    _ald, analyze=lambda d, p: (f"Döngü başı büyüme (GPC) = {_ald_gpc(p):.3f} Å/döngü; {int(d['cycle'][-1])} döngü → {d['thk'][-1]:.2f} nm\n"
                                 f"Döngü süresi = {_ald_cycle(p):.2f} s. Doyum kontrolü: darbe süresini artırınca GPC değişmemeli (doyum eğrisi ölçümü)."),
    plot_y=["mass"])


def _ald_sat(tA, p, ctx):
    return {"gpc": _ald_gpc(p, tA=tA) * (1 + ph.noise(ctx, 0.01))}


ald_sat = Measurement(
    "saturation", "Doyum eğrisi: GPC – öncül darbe süresi",
    "Kendi kendini sınırlayan yüzey tepkimesinin kanıtı: GPC darbe süresiyle doyuma ulaşır.",
    [P("t0", "Min. darbe", 0.002, "s", group="Tarama"), P("t1", "Maks. darbe", 0.2, "s", group="Tarama"), p_points(20, 200),
     P("tA", "(kullanılmaz)", 0.05, "s", group="Reçete"), P("T", "Sıcaklık", 200.0, "°C", group="Ortam"), P("gpc", "GPC_sat", 1.1, "Å", group="Model"),
     P("tau_sat", "τ_sat", 0.015, "s", group="Model"), P("Tlo", "Pencere alt", 150.0, "°C", group="Model"), P("Thi", "Pencere üst", 300.0, "°C", group="Model")],
    Ch("tA_s", "Öncül darbe süresi", "s"), [Ch("gpc", "GPC", "Å/döngü")],
    lambda p: np.geomspace(p["t0"], p["t1"], int(p["points"])), _ald_sat, None,
    lambda d, p: f"%95 doyum için darbe ≥ {3 * p['tau_sat']:.3f} s. Güvenlik payı ile reçetede ~2× kullanın.", plot_y=["gpc"], kind="test")


def _ald_win(T, p, ctx):
    return {"gpc": _ald_gpc(p, T=T) * (1 + ph.noise(ctx, 0.01))}


ald_win = Measurement(
    "window", "ALD sıcaklık penceresi",
    "GPC'nin sıcaklıktan bağımsız olduğu pencere; altında yoğuşma/eksik tepkime, üstünde öncül bozunması/desorpsiyon.",
    [P("T0", "Min. T", 50.0, "°C", group="Tarama"), P("T1", "Maks. T", 400.0, "°C", group="Tarama"), p_points(30, 300),
     P("tA", "Darbe", 0.05, "s", group="Reçete"), P("gpc", "GPC_sat", 1.1, "Å", group="Model"), P("tau_sat", "τ_sat", 0.015, "s", group="Model"),
     P("Tlo", "Pencere alt", 150.0, "°C", group="Model"), P("Thi", "Pencere üst", 300.0, "°C", group="Model")],
    Ch("T", "Sıcaklık", "°C"), [Ch("gpc", "GPC", "Å/döngü")],
    lambda p: np.linspace(p["T0"], p["T1"], int(p["points"])), _ald_win, None,
    lambda d, p: f"ALD penceresi ≈ {p['Tlo']}–{p['Thi']} °C (GPC ≈ sabit).", plot_y=["gpc"], kind="test")


def _ald_setup_duration(m):
    # süreyi döngü sayısından otomatik hesapla
    orig = m.sweep

    def sweep(p):
        p = dict(p)
        p["duration"] = p["ncyc"] * _ald_cycle(p)
        return orig(p)
    m.sweep = sweep
    return m


register(Instrument(
    key="ald", name="ALD — Atomik Katman Biriktirme (termal / plazma)", icon="🧪", categories=["buyutme"],
    models="Picosun R-200, Beneq TFS 200, Oxford Instruments FlexAL, Veeco/CNT Savannah & Fiji",
    summary="Ardışık, kendini sınırlayan yüzey tepkimeleriyle Å hassasiyetinde, iğne deliksiz, tam konformal ince filmler (Al2O3, HfO2, TiN, AlN, Pt).",
    physics=r"""
# ALD — Fizik ve Kimya
Örnek Al2O3 (TMA + H2O):
```
   A:  ‖–OH* + Al(CH3)3  → ‖–O–Al(CH3)2* + CH4
   B:  ‖–Al–CH3* + H2O   → ‖–Al–OH* + CH4
```
Her yarı-tepkime yüzey bölgeleri doyunca durur (**kendini sınırlama**) → döngü başına sabit büyüme (GPC ~1.1 Å, < 1 tek tabaka; sterik engel ve bölge yoğunluğu).
Temizleme (purge) fazla öncülü ve yan ürünü uzaklaştırır; yetersiz purge → gaz fazında CVD → kalınlık homojensizliği.
**ALD penceresi**: düşük T'de yoğuşma veya yavaş kinetik, yüksek T'de öncül bozunması/ligand desorpsiyonu.
**Plazma ALD (PEALD)**: O2/N2/H2 plazma radikalleri ile düşük sıcaklık ve nitrür/metal filmler; konformalite yüksek en-boy oranında azalabilir (radikal rekombinasyonu).
**Yüzey başlatma (nucleation delay)**: H-sonlu Si veya grafen gibi inert yüzeylerde ilk döngülerde büyüme gecikir.
Uygulamalar: MTJ/qubit tünel bariyerleri, gate dielektrikleri (HfO2), kapsülleme (2D malzemeler), konformal kaplama.
""",
    components=[("Sıcak duvarlı reaktör + alt tabaka ısıtıcı", "Sıcaklık homojenliği GPC homojenliğini belirler."),
                ("Öncül kaynakları (ısıtmalı silindirler) + ALD valfleri", "ms'lik hızlı darbe; düşük buhar basınçlı öncüller ısıtılır (HfCl4, TDMAHf)."),
                ("Taşıyıcı/temizleme gazı (N2/Ar) MFC'leri", "Sürekli akış; darbeler bu akışa enjekte edilir."),
                ("Plazma kaynağı (ICP/CCP, uzak plazma)", "PEALD için."), ("Vakum pompası + öncül tuzağı", "Pompa yağını korur."),
                ("In-situ QCM / elipsometre", "Döngü-döngü büyüme izleme.")],
    manual="1. Reaktör ve öncül hatlarını sıcaklığa getirin (hat > kaynak sıcaklığı — yoğuşmayı önler). 2. Sızıntı/taban basınç kontrolü. 3. Reçete: darbe/purge süreleri, döngü sayısı. 4. Önce doyum testleri (darbe ve purge süresi). 5. Proses; QCM/elipsometre ile GPC doğrulama. 6. Bitişte öncül valflerini kapatın, purge ile temizleyin.",
    troubleshooting=[("GPC beklenenden yüksek", "Yetersiz purge (CVD bileşeni), düşük sıcaklıkta yoğuşma.", "Purge süresini artırın; sıcaklığı pencere içine alın."),
                     ("Kalınlık homojensizliği", "Öncül tükenmesi (yetersiz doz), akış ölü bölgeleri.", "Darbe süresini artırın; exposure (stop-flow) modu."),
                     ("Partikül", "Hatlarda öncül yoğuşması/tepkime.", "Hat sıcaklıklarını ve valf temizliğini kontrol edin.")],
    limits=["GPC ~0.5–1.5 Å/döngü → kalın filmler yavaş (100 nm ≈ 1000 döngü).", "Sıcaklık tipik 80–400 °C (öncüle göre)."],
    safety=["TMA piroforiktir (havada kendiliğinden yanar): gaz kabini, sızıntı dedektörü, değişimde eğitimli personel.",
            "Klorürlü öncüller HCl üretir; amin öncüller toksik.", "Egzoz scrubber'ı ve öncül tuzağı bakımı."],
    references=["S. M. George, Chem. Rev. 110, 111 (2010)", "R. L. Puurunen, J. Appl. Phys. 97, 121301 (2005)"],
    measurements=[_ald_setup_duration(ald_run), ald_sat, ald_win],
))


# =============================================================================
# PECVD
# =============================================================================
def _pecvd(t, p, ctx):
    st = ctx["state"]
    st.setdefault("thk", 0.0)
    ratio = p["N2O"] / max(p["SiH4"], 1e-3)
    rate = 0.6 * p["SiH4"] ** 0.8 * (p["Prf"] / 20) ** 0.5 * math.exp(-max(p["T"] - 300, -300) / 900) * (1 if p["film"] == "SiO2" else 0.4)
    st["thk"] += rate * p["dt"] / 60 * (1 + ph.noise(ctx, 0.005))
    n = 1.46 + 0.6 * math.exp(-ratio / 8) if p["film"] == "SiO2" else 1.85 + 0.25 * math.exp(-p["NH3"] / max(p["SiH4"], 1e-3) / 3)
    return {"thk": st["thk"], "rate": rate, "n": n, "Vdc": -0.8 * p["Prf"] ** 0.7, "P": p["P"] * (1 + ph.noise(ctx, 0.003))}


pecvd_dep = time_process(
    "deposition", "Biriktirme (SiO2 / SiNx)",
    "Plazma ile SiH4/N2O veya SiH4/NH3 ayrıştırılır; düşük sıcaklıkta dielektrik film. Oran ve kırılma indisi (stokiyometri).",
    [P("film", "Film", "SiO2", choices=["SiO2", "SiNx"], group="Reçete"), P("SiH4", "SiH4 (%5 N2 içinde) akışı", 170.0, "sccm", group="Gaz"),
     P("N2O", "N2O akışı", 710.0, "sccm", group="Gaz"), P("NH3", "NH3 akışı", 20.0, "sccm", group="Gaz"),
     P("P", "Basınç", 1000.0, "mTorr", group="Gaz"), P("Prf", "RF gücü (13.56 MHz)", 20.0, "W", group="Plazma"),
     P("T", "Alt tabaka sıcaklığı", 300.0, "°C", max=400, group="Ortam"),
     P("duration", "Süre", 300.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 1.0, "s", group="Zamanlama")],
    [Ch("thk", "Kalınlık", "nm"), Ch("rate", "Oran", "nm/dk"), Ch("n", "Kırılma indisi (633 nm)", ""), Ch("Vdc", "DC self-bias", "V"), Ch("P", "Basınç", "mTorr")],
    _pecvd, analyze=lambda d, p: (f"Oran = {np.mean(d['rate']):.1f} nm/dk, kalınlık = {d['thk'][-1]:.1f} nm, n = {np.mean(d['n']):.3f}\n"
                                   "n > 1.47 (SiO2) → Si-zengin; SiNx stokiyometrik Si3N4 için n ≈ 2.0. Elipsometre ile doğrulayın. "
                                   "Film gerilmesi: LF/HF RF karışımı ile ayarlanır."),
    plot_y=["thk"])

register(Instrument(
    key="pecvd", name="PECVD — Plazma Destekli Kimyasal Buhar Biriktirme", icon="☁️", categories=["buyutme", "fabrikasyon"],
    models="Oxford Instruments PlasmaPro 80/100 PECVD, SAMCO PD-220, Trion Orion",
    summary="Düşük sıcaklıkta (100–400 °C) plazma ile SiO2, SiNx, a-Si dielektrik/pasivasyon filmleri; sert maske ve izolasyon katmanları.",
    physics=r"""
# PECVD — Fizik
Termal CVD için gereken yüksek sıcaklık (SiO2 ~700–900 °C) yerine, plazmadaki **elektron çarpışmaları** (T_e ~ 2–5 eV) öncülleri radikallere ayırır (SiH3, SiH2, O, N...).
Film büyümesi radikallerin yüzeye adsorpsiyonu, yüzey tepkimeleri ve H desorpsiyonu ile olur → filmler H içerir (Si–H, N–H; FTIR ile ölçülür), yoğunluk/kırılma indisi termal oksitten farklıdır.
Paralel levha (CCP) reaktörde 13.56 MHz; düşük frekans (380 kHz) iyon bombardımanını artırarak **basma gerilmesi** verir → HF/LF karışımıyla gerilme ayarı (MEMS, membranlar).
Stokiyometri gaz oranıyla (N2O/SiH4, NH3/SiH4) ayarlanır; kırılma indisi stokiyometrinin hızlı göstergesidir.
""",
    components=[("Paralel levha reaktör (duş başlığı elektrot)", "Gaz dağıtımı ve RF bağlantısı."), ("RF (13.56 MHz) + LF jeneratör, eşleştirme", "Plazma gücü ve gerilme kontrolü."),
                ("Isıtmalı alt elektrot", "≤ 400 °C."), ("MFC'ler (SiH4, N2O, NH3, N2, CF4/O2 temizlik)", "Akış kontrolü."), ("Basınç kontrolü (throttle valf)", "Proses basıncı."),
                ("Gaz kabini ve scrubber", "Silan güvenliği.")],
    manual="1. Oda ön temizliği (CF4/O2 plazma) ve kurutma (seasoning) çalışması. 2. Numune yükle, sıcaklığı oturt. 3. Reçete (gaz, basınç, güç, süre). 4. Plazma; DC bias ve yansıyan güç izleme. 5. Elipsometre ile kalınlık/n doğrulama. 6. Periyodik oda temizliği.",
    troubleshooting=[("Partikül / pul", "Duvar birikimi, gaz fazı çekirdeklenmesi (yüksek güç/basınç).", "Oda temizliği; güç/basıncı ayarlayın."),
                     ("n beklenenden yüksek (SiO2)", "Si-zengin (az N2O).", "N2O/SiH4 oranını artırın."), ("Film çatlıyor", "Yüksek çekme gerilmesi.", "LF güç oranını artırın.")],
    limits=["Sıcaklık ≤ 400 °C.", "Kalınlık homojenliği ±%2–5."],
    safety=["SiH4 piroforik, NH3 toksik: gaz dedektörleri, gaz kabini; acil durum prosedürü.", "RF ve yüksek gerilim interlock'ları."],
    references=["D. M. Dobkin & M. K. Zuraw, 'Principles of Chemical Vapor Deposition' (Springer)"],
    measurements=[pecvd_dep],
))
