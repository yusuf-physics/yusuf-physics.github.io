"""ROADMAP F39–F46: vakum sistemi, sıcaklık kontrolcüsü + akışlı kriyostat, osiloskop + fonksiyon jeneratörü, RF spektrum analizörü,
gaussmetre/mıknatıs kalibrasyonu, temas açısı goniometresi, lazer ışın profilleyici, SEM numune kaplayıcı."""
import math

import numpy as np
from scipy import optimize, special

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, time_process, mh_loop

lin = lambda a, b, n: np.linspace(a, b, int(n))


# =============================================================================
# F39 — Vakum sistemi
# =============================================================================
GAS_PIRANI = {"N2/hava": 1.0, "Ar": 1.6, "He": 0.8, "H2": 0.5, "H2O": 0.7}
GAS_ION = {"N2/hava": 1.0, "Ar": 1.29, "He": 0.18, "H2": 0.46, "H2O": 1.12}


def _pumpdown(t, p, ctx):
    V, S_r, S_t = p["V"], p["Sr"] / 3.6, p["St"]   # l, l/s
    P0 = 1013.0
    t_turbo = V / S_r * math.log(P0 / p["P_cross"]) if S_r > 0 else 1e9
    if t < t_turbo:
        P = P0 * math.exp(-S_r * t / V)
    else:
        q = p["q1"] * (3600 / max(t, 1)) ** p["n"] * p["A"]  # gaz çıkışı ∝ t^−n (su için n≈1)
        Pg = (q + p["Q_leak"]) / S_t
        P = p["P_cross"] * math.exp(-S_t * (t - t_turbo) / V) + Pg
    if p["bake"] and t > p["t_bake"]:
        P *= 0.02 + 0.98 * math.exp(-(t - p["t_bake"]) / 20000)
    g = p["gas"]
    pir = P * GAS_PIRANI[g] if P > 1e-3 else 1e-3 * GAS_PIRANI[g]
    ion = P * GAS_ION[g] if P < 1e-3 else float("nan")
    return {"P": P * (1 + ph.noise(ctx, 0.01)), "Pirani": min(pir, 1013.0), "ion": ion}


def _pumpdown_an(d, p):
    t, P = d["t"], d["P"]
    m = (t > 3600) & (t < 0.8 * np.max(t))
    k, c, r2 = linfit(np.log10(t[m]), np.log10(P[m])) if m.sum() > 5 else (0, 0, 0)
    return (f"Son basınç {P[-1]:.2e} mbar. Yüksek vakumda log P – log t eğimi = {k:.2f}: ≈ −1 → su buharı gaz çıkışı baskın (bakeout yardımcı), "
            "≈ 0 (düz) → sızıntı veya pompa sınırı (sızıntı testi yapın), ≈ −0.5 → polimer/elastomer difüzyonu.\n"
            f"Ultimate basınç P_u = (Q_gaz + Q_sızıntı)/S. Sızıntı {p['Q_leak']:.1e} mbar·l/s, S = {p['St']} l/s → sızıntı sınırı {p['Q_leak'] / p['St']:.1e} mbar.\n"
            "Pirani ölçer gaz türüne bağlı okur (ısıl iletkenlik); iyon ölçer iyonlaşma kesitine bağlı (He için gerçek basınç ≈ okuma/0.18).")


pumpdown = time_process("pumpdown", "Pompalama eğrisi (atmosferden UHV'ye) + ölçer okumaları",
                        "Ön pompa (scroll/rotary) → turbo geçişi → gaz çıkışı sınırlı rejim. Pirani ve iyon ölçer okumalarının gaz türüne bağlılığı.",
                        [P("V", "Oda hacmi", 30.0, "l", group="Sistem"), P("Sr", "Ön pompa hızı", 20.0, "m³/h", group="Sistem"), P("St", "Turbo hızı (N2)", 300.0, "l/s", group="Sistem"),
                         P("P_cross", "Turbo geçiş basıncı", 0.1, "mbar", group="Sistem"), P("A", "İç yüzey alanı", 0.5, "m²", group="Sistem"),
                         P("q1", "Gaz çıkış hızı @1 saat", 3e-6, "mbar·l/(s·m²)", group="Model", tip="Paslanmaz çelik, pişirilmemiş ~1e-7–1e-8 mbar·l/s·cm² @1h"),
                         P("n", "Gaz çıkışı zaman üssü", 1.0, "", group="Model"), P("Q_leak", "Sızıntı oranı", 1e-9, "mbar·l/s", group="Model"),
                         P("gas", "Baskın gaz (ölçer düzeltmesi)", "N2/hava", choices=list(GAS_PIRANI), group="Model"),
                         P("bake", "Bakeout uygula", False, group="Bakeout"), P("t_bake", "Bakeout başlangıcı", 20000.0, "s", group="Bakeout"),
                         P("duration", "Süre", 48 * 3600.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 60.0, "s", group="Zamanlama")],
                        [Ch("P", "Gerçek basınç", "mbar"), Ch("Pirani", "Pirani okuması", "mbar"), Ch("ion", "İyon ölçer okuması", "mbar")], _pumpdown,
                        analyze=_pumpdown_an, plot_y=["P"], logy=True)


def _ror(t, p, ctx):
    q = p["q"] / (1 + t / p["tau_q"])   # gaz çıkışı zamanla azalır, sızıntı sabit
    P = p["P0"] + (p["Q_leak"] * t + p["q"] * p["tau_q"] * math.log(1 + t / p["tau_q"])) / p["V"]
    return {"P": P * (1 + ph.noise(ctx, 0.005))}


ror = time_process("rate_of_rise", "Basınç artış testi (rate-of-rise): sızıntı mı gaz çıkışı mı?",
                   "Pompa valfi kapatılıp basıncın zamanla artışı izlenir: sızıntı doğrusal artış, gaz çıkışı doyan (eğri) artış verir.",
                   [P("V", "Oda hacmi", 30.0, "l", group="Sistem"), P("P0", "Başlangıç basıncı", 1e-6, "mbar", group="Sistem"),
                    P("Q_leak", "Sızıntı", 5e-8, "mbar·l/s", group="Model"), P("q", "Başlangıç gaz çıkışı", 2e-7, "mbar·l/s", group="Model"),
                    P("tau_q", "Gaz çıkışı doyum süresi", 300.0, "s", group="Model"), P("duration", "Süre", 1800.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 5.0, "s", group="Zamanlama")],
                   [Ch("P", "Basınç", "mbar")], _ror,
                   analyze=lambda d, p: (lambda m: f"Geç dönem eğimi dP/dt = {m[0]:.3e} mbar/s → sızıntı oranı Q = V·dP/dt = {m[0] * p['V']:.2e} mbar·l/s (model {p['Q_leak']:.1e})\n"
                                         "Eğri başlangıçta bükülüyorsa gaz çıkışı (su, polimer) katkısı vardır; doğrusal kısım gerçek sızıntıdır.")(
                       linfit(d["t"][d["t"] > 0.6 * d["t"][-1]], d["P"][d["t"] > 0.6 * d["t"][-1]])), plot_y=["P"])

register(Instrument(
    key="vacuum", name="Vakum Sistemi: Pompalar ve Vakum Ölçerler", icon="🌀", categories=["destek"],
    models="Edwards nXDS / Agilent IDP scroll, Pfeiffer HiPace turbo, Gamma iyon pompası, Pirani (TPR), kapasitans (MKS Baratron), soğuk/sıcak katot iyon ölçerler (Bayard–Alpert)",
    summary="Tüm büyütme, aşındırma ve kriyojenik sistemlerin ortak altyapısı: pompalama, vakum ölçümü, gaz çıkışı, bakeout ve sızıntı ayrımı.",
    physics=r"""
# Vakum — Fizik
- **Rejimler**: Knudsen sayısı Kn = λ/d. Viskoz akış (Kn < 0.01, > ~1 mbar), geçiş, moleküler akış (Kn > 1, < 10⁻³ mbar). λ(N2, 300 K) ≈ 6.6×10⁻³/p[mbar] cm.
- **Pompalama denklemi**: V dP/dt = −S·P + Q_toplam → P(t) = P0 e^{−St/V} + Q/S. Ultimate basınç gaz yükü Q ile sınırlı (gaz çıkışı, sızıntı, permeasyon, buharlaşma).
- **Gaz çıkışı**: yüzeye adsorbe su baskın; q ∝ t^{−1} (paslanmaz çelik). Bakeout (150–250 °C) desorpsiyonu ~10⁴ kat hızlandırır → UHV (< 10⁻⁹ mbar).
- **İletkenlik**: moleküler akışta boru iletkenliği C = 12.1·d³/L (l/s, cm) — pompa hızı iletkenlikle sınırlanır: 1/S_etkin = 1/S + 1/C.
- **Pompalar**: kuru scroll/diyafram (ön vakum, yağsız), rotary (yağlı — geri akış), turbo moleküler (bıçak hızı ~ molekül hızı; hafif gazlarda düşük sıkıştırma), kriyo (su için çok hızlı), iyon ve TSP (UHV, titreşimsiz).
- **Ölçerler**: Pirani (ısıl iletkenlik, 10⁻³–1000 mbar, gaz türüne bağlı), kapasitans manometre (diyafram, mutlak ve gazdan bağımsız — proses kontrolü), Bayard–Alpert iyon ölçer
  (10⁻³–10⁻¹¹ mbar, duyarlılık gaza bağlı: He ×0.18, H2 ×0.46, Ar ×1.29), soğuk katot (Penning). Ölçer okumasını gaz düzeltme çarpanına bölün.
""",
    components=[("Kuru ön pompa (scroll/diyafram)", "Atmosferden ~10⁻² mbar; turbonun arka basıncı."), ("Turbo moleküler pompa", "10⁻²'den 10⁻¹⁰ mbar'a; ön vakum olmadan çalıştırılmaz."),
                ("İyon / TSP / kriyo pompa", "UHV ve titreşimsiz çalışma."), ("Ölçerler (Pirani, Baratron, iyon)", "Geniş basınç aralığı için kombinasyon."),
                ("Valfler (gate, havalandırma, by-pass)", "Pompa izolasyonu ve kontrollü havalandırma (kuru N2)."), ("Contalar (Viton O-ring, CF bakır conta)", "Viton ~10⁻⁸ mbar sınırı (permeasyon); UHV için CF."),
                ("Bakeout ısıtıcıları + kontrolcü", "Su desorpsiyonu.")],
    manual="1. Odayı kapatın, havalandırma valfi kapalı. 2. Ön pompayı açın (by-pass/roughing valf). 3. < 1 mbar (turbo üreticisine göre) → turbo başlat. 4. < 10⁻⁴ mbar → iyon ölçeri aç. 5. UHV için bakeout. 6. Havalandırma: turbo dursun/yavaşlasın, kuru N2 ile yavaşça.",
    troubleshooting=[("Basınç belirli bir değerde düzleşiyor", "Sızıntı veya virtüel sızıntı (hapsolmuş hacim).", "Basınç artış testi; He sızıntı dedektörü; vidaları havalandırmalı (vented) kullanın."),
                     ("Turbo hızlanmıyor/hata veriyor", "Ön vakum yetersiz, yatak arızası.", "Ön pompa basıncını kontrol edin; titreşim/ses varsa servis."),
                     ("Pirani ile iyon ölçer uyuşmuyor", "Gaz türü düzeltmesi, ölçer kirlenmesi.", "Gaz düzeltme çarpanları; iyon ölçeri degas edin."),
                     ("Havalandırmada partikül/numune hareketi", "Hızlı havalandırma.", "Yavaş havalandırma valfi; filtreli N2.")],
    limits=["Turbo: hava girişi sırasında tam hızda havalandırmayın (rotor hasarı).", "Viton contalı sistemlerde pratik sınır ~10⁻⁸ mbar.", "İyon ölçer > 10⁻³ mbar'da açılmaz (filaman)."],
    safety=["İmplozyon: viewport ve cam parçalara darbe yok.", "Bakeout sıcak yüzeyleri; kablolar ve plastik parçaları çıkarın.", "Toksik proses gazı egzozu (pompa çıkışı arıtma)."],
    references=["J. F. O'Hanlon, 'A User's Guide to Vacuum Technology', 3. baskı", "Pfeiffer 'Vacuum Technology Know-How'"],
    measurements=[pumpdown, ror]))


# =============================================================================
# F40 — Sıcaklık kontrolcüsü + akışlı kriyostat
# =============================================================================
def _cryo_pid(t, p, ctx):
    st = ctx["state"]
    if "T" not in st:
        st.update(T=p["T0"], i=0.0, pe=0.0, Tb=p["T0"])
    sp = p["Tset"] if t > 5 else p["T0"]
    e_ = sp - st["T"]
    st["i"] += e_ * p["dt"]
    u = p["Kp"] * (e_ + st["i"] / p["Ti"] + p["Td"] * (e_ - st["pe"]) / p["dt"])
    st["pe"] = e_
    u = min(max(u, 0), 100)
    Pw = u / 100 * p["Pmax"] * {"Düşük (×0.01)": 0.01, "Orta (×0.1)": 0.1, "Yüksek (×1)": 1.0}[p["range"]]
    C = p["C0"] * (st["T"] / 100) ** 1.5 + 0.01          # ısı sığası düşük T'de küçülür
    G = p["G"]                                            # soğuk uca ısıl iletkenlik (akış ile)
    dT = (Pw - G * (st["T"] - p["Tbath"])) / C * p["dt"]
    st["T"] = max(st["T"] + dT + ph.noise(ctx, 0.002), p["Tbath"])
    return {"T": st["T"], "heater": u, "err": sp - st["T"]}


def _cryo_an(d, p):
    T, t = d["T"], d["t"]
    over = np.max(T) - p["Tset"]
    out = np.where(np.abs(T - p["Tset"]) > 0.05)[0]
    settle = t[out[-1]] if len(out) else 0
    tail = T[t > t[-1] - 30]
    return (f"Aşma = {max(over, 0):.3f} K; ±50 mK oturma ≈ {settle:.0f} s; son 30 s kararlılık σ = {np.std(tail) * 1e3:.1f} mK, ortalama hata = {np.mean(p['Tset'] - tail) * 1e3:.1f} mK\n"
            "Isıtıcı aralığını hedef sıcaklıkta gereken güce göre seçin (aralık çok büyükse PID kaba, çok küçükse doyar). Düşük T'de ısı sığası küçük → kazançları azaltın (zone/tablo ayarı)."
            "\nLake Shore 'Autotune' P, I, PI, PID modları: hedefe yakın bir sıcaklıkta adım yanıtından kazanç bulur.")


cryo_pid = time_process("pid", "Kriyojenik PID adım yanıtı (zone ayarı)",
                        "Akışlı kriyostatta ısıtıcı + termometre ile set değeri değişimi: aşma, oturma süresi, kararlılık; ısıtıcı aralığı seçimi.",
                        [P("T0", "Başlangıç T", 10.0, "K", min=1.5, group="Reçete"), P("Tset", "Hedef T", 20.0, "K", group="Reçete"),
                         P("Kp", "P (kazanç)", 20.0, "%/K", group="PID"), P("Ti", "I (integral süresi)", 30.0, "s", min=0.1, group="PID"), P("Td", "D (türev süresi)", 0.0, "s", min=0, group="PID",
                           tip="Kriyojenik termometre gürültüsünde D terimi genelde zararlıdır; 0 ile başlayın."),
                         P("range", "Isıtıcı aralığı", "Orta (×0.1)", choices=["Düşük (×0.01)", "Orta (×0.1)", "Yüksek (×1)"], group="Isıtıcı"),
                         P("Pmax", "Maks. ısıtıcı gücü", 50.0, "W", group="Isıtıcı"), P("Tbath", "Soğuk uç (akış) sıcaklığı", 4.5, "K", group="Kriyostat"),
                         P("G", "Soğuk uca ısıl iletkenlik", 0.03, "W/K", group="Kriyostat"), P("C0", "Isı sığası @100 K", 5.0, "J/K", group="Kriyostat"),
                         P("duration", "Süre", 400.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 0.2, "s", group="Zamanlama")],
                        [Ch("T", "Numune sıcaklığı", "K"), Ch("heater", "Isıtıcı çıkışı", "%"), Ch("err", "Hata", "K")], _cryo_pid, analyze=_cryo_an, plot_y=["T"])


def _cernox(T, p, ctx):
    # Cernox benzeri: ln R = Σ a_k (ln T)^k ; Chebyshev fit yerine polinom
    lt = math.log(T)
    lnR = p["a0"] - p["a1"] * lt + p["a2"] * lt**2
    R = math.exp(lnR)
    S = -(-p["a1"] + 2 * p["a2"] * lt)  # dlnR/dlnT
    return {"R": R * (1 + ph.noise(ctx, 1e-4)), "S": S, "dTmK": 1e3 * T / max(abs(S), 1e-6) * 1e-4}


cernox = Measurement("thermometer", "Termometre kalibrasyon eğrisi R(T) ve duyarlılık",
                     "Cernox/RuOx/Si diyot için R(T) eğrisi; boyutsuz duyarlılık S = |dlnR/dlnT| ve 10⁻⁴ direnç çözünürlüğüne karşılık sıcaklık çözünürlüğü.",
                     [P("T0", "Min. T", 1.5, "K", group="Tarama"), P("T1", "Maks. T", 300.0, "K", group="Tarama"), p_points(80),
                      P("a0", "ln R katsayısı a0", 9.0, "", group="Model"), P("a1", "a1", 1.4, "", group="Model"), P("a2", "a2", 0.08, "", group="Model")],
                     Ch("T", "Sıcaklık", "K"), [Ch("R", "Direnç", "Ω"), Ch("S", "Duyarlılık |dlnR/dlnT|", ""), Ch("dTmK", "Çözünürlük (10⁻⁴ R)", "mK")],
                     lambda p: np.geomspace(p["T0"], p["T1"], int(p["points"])), _cernox, None,
                     lambda d, p: (f"4 K'de çözünürlük ≈ {np.interp(4, d['T'], d['dTmK']):.2f} mK, 300 K'de ≈ {d['dTmK'][-1]:.0f} mK.\n"
                                   "Kalibrasyon dosyasını (.340) kontrolcüye yükleyin; manyetik alanda Cernox hatası küçük (< %1 @ 9 T, 4 K), Si diyot/RuOx için alan düzeltmesi gerekir. Öz-ısınmayı önlemek için uyarma akımını düşük tutun (≤ 10 µV)."),
                     plot_y=["R"], logy=True)

register(Instrument(
    key="temp_controller", name="Sıcaklık Kontrolcüsü + Akışlı Kriyostat (LN2/LHe)", icon="🌡️", categories=["kriyo", "olcum"],
    models="Lake Shore 336/350/372, Oxford Mercury iTC; Janis ST-500 / Oxford MicrostatHe akışlı kriyostatlar, LN2 kriyostatlar (Linkam)",
    summary="Transport, optik ve prob istasyonlarının sıcaklık kontrolü: termometre okuma, PID ile ısıtıcı sürme, akışlı LHe/LN2 kriyostat çalıştırma.",
    physics=r"""
# Sıcaklık Kontrolü — Fizik
- **Termometreler**: Pt100 (30–800 K, doğrusal, IEC 60751), Si diyot (1.4–500 K, ~10 µA sabit akımda gerilim), **Cernox** (ZrN, 0.1–420 K, manyetik alanda düşük hata),
  RuOx (mK–40 K), termokupl (yüksek T, referans bağlantı düzeltmesi). Duyarlılık S = |dlnR/dlnT|; öz-ısınma P = I²R termal temas direncinden ısınma yaratır.
- **PID**: u = Kp[e + (1/Ti)∫e dt + Td de/dt]. Kriyojenik sistemde ısı sığası C(T) ~ T³ (fonon) düşük T'de çok küçülür, ısıl iletkenlik değişir → kazançlar sıcaklığa göre (zone tablosu).
- **Akışlı kriyostat**: transfer hattından LHe/LN2 akar, iğne vana ve ısıtıcı dengesiyle sıcaklık ayarlanır. Akış yüksek → hızlı soğuma ama yüksek He tüketimi;
  düşük T kararlılığı için akış sabit, ısıtıcı küçük aralıkta. Radyasyon kalkanı ve egzoz gazı ısı değişimi.
- **Gradyan**: numune ile termometre arasındaki ısıl direnç R_th → ΔT = P_yük·R_th. Termometreyi numune tablasına yakın ve iyi ısıl temasla (GE varnish, Apiezon N) monte edin.
""",
    components=[("Sıcaklık kontrolcüsü (2–4 giriş, 1–2 ısıtıcı çıkışı)", "Termometre okuma, PID, rampa, zone."), ("Termometreler + kalibrasyon eğrileri", "Cernox/Si diyot/Pt100."),
                ("Isıtıcı (manganin tel / kartuş, 25–50 Ω)", "Çıkış aralığı seçimi."), ("Akışlı kriyostat + transfer hattı + iğne vana", "LHe/LN2 akışı."),
                ("Vakum ceketi (OVC) ve radyasyon kalkanı", "Isıl yalıtım."), ("Kablolama (dört telli, bükülü çift, termal ankraj)", "Okuma doğruluğu ve ısı yükü.")],
    manual="1. OVC'yi < 10⁻⁴ mbar'a pompalayın. 2. Transfer hattını takın, akışı başlatın (LN2 ön soğutma ile He tasarrufu). 3. Kontrolcüde termometre eğrisi ve ısıtıcı direncini girin. 4. Hedef T'ye rampa; Autotune veya zone tablosu. 5. Kararlılık (±10 mK) sağlanınca ölçüm. 6. Isıtma: akışı kesin, ısıtıcıyla 300 K'e getirin; OVC'yi soğukken havalandırmayın.",
    troubleshooting=[("Sıcaklık salınıyor", "Kazanç yüksek, akış dalgalanıyor (He kabarcıkları).", "Kp'yi düşürün, Ti'yi artırın; akışı sabitleyin."), ("Taban sıcaklığa inmiyor", "Kötü vakum, akış az, radyasyon yükü.", "OVC basıncı; akışı artırın; pencere/kalkan kontrolü."),
                     ("Okuma gürültülü/sıçramalı", "Toprak döngüsü, termometre teması.", "Dört telli bağlantı, bükülü çift, uyarmayı düşürün."), ("Transfer hattı buzlanıyor", "Hat vakumu bozuk.", "Hat vakumunu yeniden pompalayın.")],
    limits=["Akışlı LHe kriyostat ~3.5–4.2 K (pompalı ~1.5 K), 500 K'e kadar.", "Isıtıcı gücü ≤ 50–100 W (kontrolcüye göre); düşük T'de mW yeter."],
    safety=["Kriyojenik sıvılar: yüz siperi, eldiven; kapalı alanda O2 sensörü.", "Kapalı hacimde sıvı He/N2 ısınması → aşırı basınç (emniyet valfi)."],
    references=["Lake Shore 'Temperature Measurement and Control' kataloğu ekleri", "F. Pobell, 'Matter and Methods at Low Temperatures'"],
    measurements=[cryo_pid, cernox]))


# =============================================================================
# F41 — Osiloskop + fonksiyon jeneratörü
# =============================================================================
def _scope_setup(p, ctx):
    fs = p["fs"] * 1e6
    n = int(p["npts"])
    t = np.arange(n) / fs
    f = p["f"] * 1e3
    if p["wave"] == "Kare (RC'den geçirilmiş)":
        sq = np.sign(np.sin(2 * np.pi * f * t))
        tau = p["RC"] * 1e-6
        y = np.zeros(n)
        for i in range(1, n):
            y[i] = y[i - 1] + (sq[i] - y[i - 1]) * (1 - math.exp(-1 / (fs * tau)))
        sig = p["A"] * y
    elif p["wave"] == "Sinüs + 3. harmonik":
        sig = p["A"] * (np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 3 * f * t))
    else:
        sig = p["A"] * np.sin(2 * np.pi * f * t)
    # osiloskop bant genişliği (1. dereceden) + gürültü + 8 bit nicemleme
    a = 1 - math.exp(-2 * math.pi * p["bw"] * 1e6 / fs)
    out = np.zeros(n)
    for i in range(1, n):
        out[i] = out[i - 1] + a * (sig[i] - out[i - 1])
    out += ctx["rng"].normal(0, p["vn"], n)
    lsb = 10 * p["vdiv"] / 256
    out = np.round(out / lsb) * lsb
    ctx["state"].update(t=t, y=out)


def _scope(t_us, p, ctx):
    st = ctx["state"]
    i = min(int(round(t_us * 1e-6 * p["fs"] * 1e6)), len(st["y"]) - 1)
    return {"V": float(st["y"][i])}


def _scope_an(d, p):
    y = d["V"]
    fs = p["fs"] * 1e6
    F = np.abs(np.fft.rfft(y * np.hanning(len(y))))
    fr = np.fft.rfftfreq(len(y), 1 / fs)
    k = int(np.argmax(F[1:]) + 1)
    lo, hi = np.percentile(y, 10), np.percentile(y, 90)
    out = [f"Baskın frekans (FFT) = {fr[k] / 1e3:.3f} kHz (giriş {p['f']} kHz); Vpp = {np.ptp(y):.3f} V, Vrms = {np.std(y):.3f} V"]
    if fr[k] < 0.5 * p["f"] * 1e3 or p["f"] * 1e3 > fs / 2:
        out.append(f"UYARI: Nyquist ihlali — örnekleme {p['fs']} MS/s, sinyal {p['f']} kHz → ALIASING (görülen frekans yanlış). Örnekleme hızını ≥ 2.5×f_maks yapın.")
    tr_bw = 0.35 / (p["bw"] * 1e6) * 1e9
    out.append(f"Osiloskop yükselme süresi ≈ 0.35/BW = {tr_bw:.1f} ns; ölçülen t_r = √(t_sinyal² + t_osk²) — BW ≥ 3–5 × sinyal bant genişliği seçin.")
    out.append("Prob: ×10 pasif prob 10 MΩ/~10 pF, kompanzasyonu kare dalga kalibrasyon çıkışıyla ayarlayın; yüksek frekansta toprak kablosunu kısa tutun (endüktif çınlama).")
    return "\n".join(out)


scope = Measurement("capture", "Dalga biçimi yakalama + FFT (fonksiyon jeneratörü kaynaklı)",
                    "Fonksiyon jeneratöründen sinüs/kare dalga; osiloskopun bant genişliği, örnekleme hızı (Nyquist/aliasing), 8-bit nicemleme ve gürültüsü.",
                    [P("wave", "Dalga biçimi", "Kare (RC'den geçirilmiş)", choices=["Sinüs", "Sinüs + 3. harmonik", "Kare (RC'den geçirilmiş)"], group="Fonksiyon jeneratörü"),
                     P("f", "Frekans", 10.0, "kHz", min=1e-3, max=1e5, group="Fonksiyon jeneratörü"), P("A", "Genlik", 1.0, "V", group="Fonksiyon jeneratörü"),
                     P("RC", "RC zaman sabiti (kare dalga)", 5.0, "µs", group="Devre"), P("fs", "Örnekleme hızı", 10.0, "MS/s", min=1e-3, group="Osiloskop"),
                     P("bw", "Analog bant genişliği", 100.0, "MHz", group="Osiloskop"), P("npts", "Kayıt uzunluğu", 2000, "", min=100, max=20000, group="Osiloskop"),
                     P("vdiv", "Dikey ölçek", 0.5, "V/div", group="Osiloskop"), P("vn", "Gürültü", 0.005, "V", group="Osiloskop")],
                    Ch("t", "Zaman", "µs"), [Ch("V", "Gerilim", "V")], lambda p: np.arange(int(p["npts"])) / (p["fs"] * 1e6) * 1e6, _scope, _scope_setup, _scope_an, plot_y=["V"],
                    point_delay=0.0003)

register(Instrument(
    key="oscilloscope", name="Osiloskop + Fonksiyon/Sinyal Jeneratörü", icon="📺", categories=["olcum"],
    models="Keysight InfiniiVision 3000/4000X, Tektronix MSO 4/5/6, R&S RTB/RTM; Keysight 33500B, Tektronix AFG31000, R&S SMB (RF)",
    summary="Laboratuvarın temel elektronik ölçüm aracı: zaman alanında dalga biçimi, darbe, tetikleme, FFT; jeneratör ile uyarma, modülasyon ve senkron tetik.",
    physics=r"""
# Osiloskop ve Jeneratör — Fizik/Elektronik
- **Örnekleme**: Nyquist f_s > 2 f_maks; aksi hâlde aliasing (görünen frekans |f − k f_s|). Gerçek zamanlı örnekleme 5–10× f_sinyal önerilir.
- **Bant genişliği**: −3 dB frekansı; Gauss yanıtında t_r ≈ 0.35/BW. Ölçülen yükselme t_ölç = √(t_s² + t_osk² + t_prob²).
- **Dikey çözünürlük**: 8-bit (256 seviye, LSB = 10 div × V/div / 256); yüksek çözünürlük (Hi-Res/ortalama) modu gürültüyü azaltır.
- **Problar**: ×10 pasif (10 MΩ ∥ ~10 pF, kompanzasyon), aktif FET prob (düşük kapasitans), diferansiyel prob (yüzen gerilimler), akım probu (Hall + trafo).
  50 Ω giriş yüksek frekans koaksiyel için; 1 MΩ genel amaçlı.
- **Tetikleme**: kenar, darbe genişliği, seri veri; tutarlı tetik olmadan periyodik sinyal 'kayar'.
- **Fonksiyon jeneratörü (DDS)**: faz akümülatörü + sinüs tablosu + DAC; çıkış empedansı 50 Ω → yüksek empedanslı yükte gerilim 2× görünür ("High-Z" ayarı).
""",
    components=[("Ön uç (zayıflatıcı, yükselteç, 1 MΩ/50 Ω)", "Giriş kuplajı AC/DC."), ("ADC (8–12 bit, GS/s) + bellek", "Kayıt uzunluğu zaman çözünürlüğünü belirler."),
                ("Tetik devresi", "Kararlı görüntü."), ("Problar", "Kompanzasyon ve topraklama."), ("DDS jeneratör (+ AM/FM/burst)", "Uyarma ve senkronizasyon.")],
    manual="1. Prob kompanzasyonu (kalibrasyon çıkışı). 2. Kuplaj, V/div, s/div. 3. Tetik kaynağı ve seviyesi. 4. Ölçüm (Vpp, frekans, yükselme). 5. Jeneratör: yük empedansı ayarını (50 Ω/High-Z) yükle eşleştirin.",
    troubleshooting=[("Sinyal genliği jeneratördekinin 2 katı", "Jeneratör 50 Ω'a ayarlı, yük yüksek empedans.", "Jeneratörü High-Z moduna alın."), ("Kare dalgada aşma/çınlama", "Prob kompanzasyonu, uzun toprak kablosu.", "Kompanzasyon, yay toprak ucu."),
                     ("Frekans yanlış görünüyor", "Aliasing (düşük örnekleme).", "Zaman ölçeğini küçültün/örnekleme hızını artırın."), ("50 Hz gürültü", "Toprak döngüsü.", "Diferansiyel prob, izolasyon trafosu (güvenli yöntemle).")],
    limits=["Giriş: 1 MΩ'da ~300 V CAT II, 50 Ω'da ~5 Vrms (hasar!).", "Jeneratör çıkışı ~±10 V (50 Ω'da ±5 V)."],
    safety=["Şebeke ölçümünde osiloskop toprağını kesmeyin — diferansiyel prob kullanın.", "50 Ω girişe yüksek gerilim vermeyin."], references=["Tektronix 'XYZs of Oscilloscopes'"],
    measurements=[scope]))


# =============================================================================
# F42 — RF spektrum analizörü
# =============================================================================
def _sa(f, p, ctx):
    rbw = p["rbw"] * 1e3
    danl = p["danl"] + 10 * math.log10(rbw) + p["nf"]  # dBm
    S = 10 ** (danl / 10)
    for n, rel in ((1, 0), (2, p["h2"]), (3, p["h3"])):
        fc = n * p["fc"]
        # tepe dedektörü: ekran pikseli (bin) RBW'den genişse tepe bin içinde yakalanır
        binw = (p["f1"] - p["f0"]) / max(p["points"] - 1, 1) * 1e9
        sig = max(rbw / 2.355, binw / 2)
        S += 10 ** ((p["P"] + rel) / 10) * math.exp(-0.5 * ((f - fc) * 1e9 / sig) ** 2)
        # faz gürültüsü eteği (taşıyıcının yanında)
        df = abs(f - fc) * 1e9
        if n == 1 and df > rbw:
            S += 10 ** ((p["P"] + p["pn"] - 20 * math.log10(df / 1e4) + 10 * math.log10(rbw)) / 10)
    S *= 10 ** (ph.noise(ctx, 0.05))
    return {"dBm": 10 * math.log10(S)}


def _sa_an(d, p):
    f, y = d["f"], d["dBm"]
    k = int(np.argmax(y))
    floor = np.median(y)
    return (f"Taşıyıcı {f[k]:.4f} GHz, {y[k]:.1f} dBm; gürültü tabanı ≈ {floor:.1f} dBm (RBW {p['rbw']} kHz)\n"
            f"DANL ∝ 10·log10(RBW): RBW'yi 10 kat azaltmak tabanı 10 dB düşürür (tarama süresi ∝ span/RBW² artar).\n"
            f"Harmonikler: 2f {p['h2']} dBc, 3f {p['h3']} dBc. Giriş karıştırıcısında üretilen sahte harmonikleri ayırmak için giriş zayıflatıcısını 10 dB değiştirin: gerçek sinyal değişmez.")


sa = Measurement("spectrum", "Spektrum: taşıyıcı, harmonikler, faz gürültüsü, gürültü tabanı",
                 "Süper-heterodin tarama: çözünürlük bant genişliği (RBW), görüntülenen ortalama gürültü seviyesi (DANL), harmonik bozulma.",
                 [P("f0", "Başlangıç", 0.01, "GHz", group="Tarama"), P("f1", "Bitiş", 7.0, "GHz", group="Tarama"), p_points(2001, 40001),
                  P("rbw", "RBW", 100.0, "kHz", min=0.001, max=10000, group="Alıcı"), P("danl", "DANL (1 Hz)", -165.0, "dBm/Hz", group="Alıcı"),
                  P("nf", "Ön yükselteç/zayıflatıcı katkısı", 3.0, "dB", group="Alıcı"), P("fc", "Sinyal frekansı", 2.0, "GHz", group="Sinyal"),
                  P("P", "Sinyal gücü", -10.0, "dBm", group="Sinyal"), P("h2", "2. harmonik", -40.0, "dBc", group="Sinyal"), P("h3", "3. harmonik", -50.0, "dBc", group="Sinyal"),
                  P("pn", "Faz gürültüsü @10 kHz", -90.0, "dBc/Hz", group="Sinyal")],
                 Ch("f", "Frekans", "GHz"), [Ch("dBm", "Güç", "dBm")], lambda p: lin(p["f0"], p["f1"], p["points"]), _sa, None, _sa_an, plot_y=["dBm"], point_delay=0.0003)

register(Instrument(
    key="spectrum_analyzer", name="RF Spektrum Analizörü", icon="📶", categories=["olcum"],
    models="Keysight N9020B MXA / FieldFox, R&S FSV/FSW, Signal Hound SM200; gerçek zamanlı spektrum analizörleri",
    summary="Frekans alanında sinyal gücü: mikrodalga kaynak kontrolü, harmonikler, faz gürültüsü, parazit avı, spin-torque osilatör (STO) ve kuantum sınırlı yükselteç gürültü ölçümleri.",
    physics=r"""
# Spektrum Analizörü — Fizik
Süper-heterodin: giriş, taranan yerel osilatör (LO) ile karıştırılır, IF'te **RBW filtresinden** geçirilir, log dedektörle gösterilir.
- **Gürültü tabanı**: DANL = −174 dBm/Hz + NF + 10log(RBW). RBW ↓ → taban ↓, ama tarama süresi ∝ span/RBW² ↑. **VBW** görüntü gürültüsünü yumuşatır.
- **Dinamik aralık**: karıştırıcı seviyesi ile sınırlı; yüksek girişte karıştırıcı kendisi harmonik üretir (sahte) → zayıflatıcı testi.
- **Faz gürültüsü** L(f) dBc/Hz: taşıyıcıdan Δf uzaklıkta 1 Hz bantta güç; ölçümde RBW düzeltmesi (−10logRBW).
- Gürültü tipi ölçümler (yükselteç gürültü sıcaklığı, Y-faktör yöntemi) ve STO hat genişliği için dedektör modu (RMS/ortalama) önemlidir.
""",
    components=[("Giriş zayıflatıcısı + ön seçici (preselector)", "Karıştırıcıyı korur, görüntü frekanslarını bastırır."), ("LO (YIG/sentezleyici) + karıştırıcı", "Frekans çevirme."),
                ("IF filtre (RBW) + log dedektör", "Çözünürlük ve gösterim."), ("Ön yükselteç (opsiyon)", "Düşük gürültü tabanı."), ("İz (trace) işleme: maks tut, ortalama", "Analiz.")],
    manual="1. Merkez frekans/span; referans seviyesi (sinyal üstünde). 2. RBW/VBW otomatik veya gürültü tabanına göre. 3. Marker ile tepe/delta. 4. Harmonik/faz gürültüsü ölçüm uygulamaları. 5. Girişe +30 dBm/DC vermeyin.",
    troubleshooting=[("Sahte tepeler", "Karıştırıcı doyumu/harmonik.", "Zayıflatıcıyı 10 dB artırın: tepe değişiyorsa sahte."), ("Gürültü tabanı yüksek", "RBW geniş, zayıflatıcı yüksek.", "RBW'yi düşürün, zayıflatıcıyı azaltın, ön yükselteç."),
                     ("Frekans kayık", "Referans saat.", "10 MHz harici referansı (rubidyum/GPS) bağlayın.")],
    limits=["Maks. giriş tipik +30 dBm, DC ±50 V (DC bloklayıcı kullanın).", "Frekans 2 Hz–67 GHz (modele göre)."],
    safety=["ESD ve aşırı güç girişe zarar verir; yüksek güç kaynaklarında zayıflatıcı."], references=["Keysight AN 150 'Spectrum Analysis Basics'"],
    measurements=[sa]))


# =============================================================================
# F43 — Gaussmetre / mıknatıs kalibrasyonu
# =============================================================================
def _bi_setup(p, ctx):
    pr = ph.Preisach(p["Hc_core"], 0.3, 0.2 * p["Hc_core"], 1500, ctx["rng"], 1.0)
    pr.saturate(1)
    ctx["state"]["pr"] = pr


def _bi(I, p, ctx):
    k = p["k"]  # Oe/A (doğrusal bölge)
    H0 = k * I
    Bs = p["Bsat"]
    B = Bs * math.tanh(H0 / Bs) + p["Brem"] * ctx["state"]["pr"](I * 100)  # çekirdek doyumu + kalıntı
    return {"B": B + ph.noise(ctx, 0.5), "lin": H0}


def _bi_an(d, p):
    I, B = d["I"], d["B"]
    small = np.abs(I) < 0.3 * np.max(np.abs(I))
    k, c, r2 = linfit(I[small], B[small])
    h = len(I) // 2
    B0 = float(np.interp(0.0, I[h:], B[h:]))   # artan kolda I = 0'daki alan
    return (f"Doğrusal bölge kalibrasyonu: B = {k:.2f}·I {c:+.2f} Oe (R²={r2:.5f}); maks. alanda doğrusallıktan sapma {(1 - B[np.argmax(I)] / (k * np.max(I))) * 100:.1f} %\n"
            f"I = 0'da kalıntı alan ≈ {B0:.1f} Oe (kutup demiri remanansı, son tarama yönüne bağlı) → akımdan alan hesaplamak yerine gaussmetre ile ölçün veya azalan salınımla demanyetize edin.")


bi = Measurement("calibration", "Mıknatıs kalibrasyonu: B–I eğrisi (histerezis, doyum)",
                 "Elektromıknatıs akımı ±I_maks taranır, Hall probu ile alan ölçülür: doğrusal katsayı, çekirdek doyumu ve kalıntı alan.",
                 [P("Imax", "Maks. akım", 40.0, "A", group="Tarama"), p_points(161), P("k", "Doğrusal katsayı", 300.0, "Oe/A", group="Mıknatıs modeli", tip="Kutup aralığı küçüldükçe artar"),
                  P("Bsat", "Doyum alanı", 15000.0, "Oe", group="Mıknatıs modeli"), P("Brem", "Kalıntı alan genliği", 25.0, "Oe", group="Mıknatıs modeli"),
                  P("Hc_core", "Çekirdek koersivitesi (akım cinsinden ×100)", 50.0, "", group="Mıknatıs modeli")],
                 Ch("I", "Bobin akımı", "A"), [Ch("B", "Ölçülen alan", "Oe"), Ch("lin", "Doğrusal tahmin", "Oe")],
                 lambda p: ph.sweep_loop(p["Imax"], max(int(p["points"]) // 2, 2)), _bi, _bi_setup, _bi_an, plot_y=["B", "lin"])


def _hom(x, p, ctx):
    g = p["gap"]
    B = p["B0"] * (1 - p["c2"] * (x / g) ** 2 - p["c4"] * (x / g) ** 4)
    return {"B": B + ph.noise(ctx, 0.3), "dev": (B / p["B0"] - 1) * 1e6}


hom = Measurement("homogeneity", "Alan homojenliği (eksen boyunca tarama)",
                  "Hall probu tabla ile kutuplar arasında taranır; merkezden uzaklaştıkça alan düşüşü (ppm) ve numune bölgesindeki homojenlik.",
                  [P("x0", "Min. konum", -20.0, "mm", group="Tarama"), P("x1", "Maks. konum", 20.0, "mm", group="Tarama"), p_points(81),
                   P("B0", "Merkez alanı", 5000.0, "Oe", group="Mıknatıs modeli"), P("gap", "Kutup aralığı", 40.0, "mm", group="Mıknatıs modeli"),
                   P("c2", "2. derece katsayı", 0.05, "", group="Mıknatıs modeli"), P("c4", "4. derece katsayı", 0.1, "", group="Mıknatıs modeli")],
                  Ch("x", "Konum", "mm"), [Ch("B", "Alan", "Oe"), Ch("dev", "Sapma", "ppm")], lambda p: lin(p["x0"], p["x1"], p["points"]), _hom, None,
                  lambda d, p: f"±5 mm içinde sapma ≤ {np.max(np.abs(d['dev'][np.abs(d['x']) <= 5])):.0f} ppm; numune boyutunu homojen bölgeye göre seçin (VSM/ESR için kritik).",
                  plot_y=["B"])

register(Instrument(
    key="gaussmeter", name="Gaussmetre / Mıknatıs Kalibrasyonu", icon="🧲", categories=["olcum", "metroloji"],
    models="Lake Shore 425/475/F71, Hirst GM08, Metrolab PT2026 (NMR teslametre — referans); Hall probları (eksenel, enine), sıfır alan odası",
    summary="Hall probu ile alan ölçümü; elektromıknatıs B–I kalibrasyonu, kalıntı alan, alan homojenliği; NMR ile mutlak kalibrasyon.",
    physics=r"""
# Gaussmetre — Fizik
**Hall probu**: V_H = R_H·I·B/t (InAs/GaAs ince film). Hassasiyet sıcaklık katsayısına (~−0.05 %/°C) ve düzlem dışı açıya (cosθ) bağlıdır; sıfır ofseti sıfır alan odasında alınır.
Düzlemsel Hall etkisi büyük alanlarda prob doğrusallığını bozar → üretici doğrusallık tablosu. **NMR teslametre** (proton γ_p/2π = 42.577 MHz/T) mutlak referanstır (ppm).
Elektromıknatısta demir çekirdek doyar (B–I doğrusal değil) ve **remanans** bırakır: akımı sıfırlamak alanı sıfırlamaz (~10–50 Oe). Düşük alan ölçümleri için azalan salınımlı demanyetizasyon
veya ters akımla sıfırlama. Süperiletken mıknatıslarda kalıntı alan (akı sabitlenmesi) benzer sorundur (bkz. PPMS).
""",
    components=[("Hall probu (eksenel/enine)", "Hassas bölge ~1 mm; hasara açık (bükmeyin)."), ("Gaussmetre (DC/AC, otomatik aralık)", "Sıcaklık telafisi."), ("Sıfır alan odası (µ-metal)", "Ofset sıfırlama."),
                ("Referans mıknatıs / NMR prob", "Kalibrasyon."), ("Prob konumlandırma tablası", "Homojenlik haritası.")],
    manual="1. Probu sıfır alan odasında sıfırlayın (ZERO). 2. Probu alan çizgilerine dik (aktif yüzey) yerleştirin; açı hatası cosθ. 3. Aralık seçimi. 4. Kalibrasyon taraması (B–I) ve homojenlik taraması.",
    troubleshooting=[("Değerler kayıyor", "Prob sıcaklığı, ofset.", "Isıl dengeye bekleyin, yeniden sıfırlayın."), ("İşaret ters", "Prob yönü.", "Probu çevirin; yön işaretini not edin.")],
    limits=["Hall probu ~±3 T (bazı modeller 30 T); doğruluk ~%0.05–0.2.", "Düşük alan çözünürlüğü ~0.01 Oe."], safety=["Güçlü alanlarda ferromanyetik aletler."],
    references=["Lake Shore Hall probe application notes", "Metrolab NMR teslametre kılavuzu"], measurements=[bi, hom]))


# =============================================================================
# F44 — Temas açısı goniometresi
# =============================================================================
LIQ = [("Su", 72.8, 21.8, 51.0), ("Diiyodometan", 50.8, 50.8, 0.0), ("Etilen glikol", 48.0, 29.0, 19.0), ("Formamid", 58.0, 39.0, 19.0), ("Gliserol", 64.0, 34.0, 30.0)]


def _ca(k, p, ctx):
    name, gl, gd, gp = LIQ[int(k)]
    gsd, gsp = p["gsd"], p["gsp"]
    cos = (2 * math.sqrt(gsd * gd) + 2 * math.sqrt(gsp * gp)) / gl - 1
    th = math.degrees(math.acos(max(min(cos, 1), -1)))
    return {"theta": th + ph.noise(ctx, 0.8), "gl": gl}


def _ca_an(d, p):
    th = np.radians(d["theta"])
    x, y = [], []
    for k, t in zip(d["liq"].astype(int), th):
        name, gl, gd, gp = LIQ[k]
        y.append(gl * (1 + math.cos(t)) / (2 * math.sqrt(gd)))
        x.append(math.sqrt(gp / gd))
    m, c, r2 = linfit(np.array(x), np.array(y))
    gsd, gsp = c**2, m**2
    return (f"Owens–Wendt–Rabel–Kaelble: γ_L(1+cosθ)/(2√γ_L^d) = √γ_S^p·√(γ_L^p/γ_L^d) + √γ_S^d\n"
            f"→ γ_S^d = {gsd:.1f} mN/m, γ_S^p = {gsp:.1f} mN/m, toplam yüzey enerjisi γ_S = {gsd + gsp:.1f} mN/m (model {p['gsd'] + p['gsp']:.1f}; R²={r2:.4f})\n"
            "Su temas açısı < 10° → hidrofil (plazma sonrası); 65–80° → HMDS sonrası; > 90° → hidrofobik (PTFE, OTS). İlerleyen/geri çekilen açı farkı (histerezis) pürüzlülük/kimyasal homojensizlik.")


ca = Measurement("surface_energy", "Temas açısı (çok sıvılı) → yüzey enerjisi (Owens–Wendt)",
                 "Durgun damla (sessile drop) yöntemiyle farklı sıvıların temas açıları; dağıtıcı (dispersif) ve polar yüzey enerjisi bileşenleri.",
                 [P("gsd", "Yüzey dispersif bileşeni (model)", 35.0, "mN/m", group="Numune modeli"), P("gsp", "Yüzey polar bileşeni (model)", 15.0, "mN/m", group="Numune modeli"),
                  P("vol", "Damla hacmi", 2.0, "µL", group="Ölçüm", tip="Kılcal uzunluk (~2.7 mm su) altında damla: yerçekimi ihmal edilebilir.")],
                 Ch("liq", "Sıvı no (0 su, 1 CH2I2, 2 EG, 3 formamid, 4 gliserol)", ""), [Ch("theta", "Temas açısı", "°"), Ch("gl", "Sıvı yüzey gerilimi", "mN/m")],
                 lambda p: np.arange(len(LIQ)), _ca, None, _ca_an, plot_y=["theta"])

register(Instrument(
    key="contact_angle", name="Temas Açısı Goniometresi", icon="💧", categories=["karakterizasyon", "metroloji"],
    models="KRÜSS DSA25/DSA100, DataPhysics OCA 25, Biolin Attension Theta",
    summary="Yüzey ıslanabilirliği ve yüzey enerjisi: temizlik kontrolü, HMDS/plazma etkisi, rezist yapışması, SAM kaplamaları.",
    physics=r"""
# Temas Açısı — Fizik
**Young denklemi**: γ_SV = γ_SL + γ_LV cosθ. Yüzey enerjisi doğrudan ölçülemez; farklı sıvılarla θ ölçülüp model kullanılır.
**Owens–Wendt**: γ_SL = γ_S + γ_L − 2√(γ_S^d γ_L^d) − 2√(γ_S^p γ_L^p) → en az iki sıvı (biri polar: su, biri dispersif: diiyodometan).
**Wenzel** (pürüzlülük r): cosθ* = r cosθ — hidrofil yüzey daha hidrofil, hidrofobik daha hidrofobik görünür. **Cassie–Baxter**: hava cepleri (süperhidrofobik).
Damla profili Young–Laplace ile fit edilir; küçük damlada (Bond sayısı ≪ 1) küresel kapak yaklaşımı yeterli.
""",
    components=[("Şırınga/dozlama ünitesi", "µL damla."), ("Telesentrik optik + kamera", "Gölge (siluet) görüntüsü."), ("Arka aydınlatma", "Kontrast."), ("Yazılım (Young–Laplace fit)", "Açı ve yüzey enerjisi.")],
    manual="1. Numuneyi düz yerleştirin, taban çizgisini ayarlayın. 2. 1–3 µL damla bırakın (iğneyi çekip 2–5 s bekleyin). 3. Her sıvıda ≥ 3 nokta. 4. Owens–Wendt analizi.",
    troubleshooting=[("Açılar zamanla düşüyor", "Buharlaşma/emilim.", "Ölçümü hızlı yapın, nem kontrolü."), ("Nokta nokta çok farklı", "Kirli/homojen olmayan yüzey.", "Temizlik; daha çok ölçüm noktası.")],
    limits=["Açı doğruluğu ~±1°; < 10° açılarda doğruluk düşer."], safety=["Diiyodometan ışığa duyarlı ve toksik — eldiven."], references=["D. K. Owens & R. C. Wendt, J. Appl. Polym. Sci. 13, 1741 (1969)"],
    measurements=[ca]))


# =============================================================================
# F45 — Lazer ışın profilleyici + güç ölçer
# =============================================================================
def _knife(x, p, ctx):
    w = p["w"]
    P = p["P"] * 0.5 * (1 + special.erf(math.sqrt(2) * (x - p["x0"]) / w))
    return {"P": P * (1 + ph.noise(ctx, 0.003))}


def _knife_an(d, p):
    x, P = d["x"], d["P"] / np.max(d["P"])
    x10, x90 = np.interp(0.1, P, x), np.interp(0.9, P, x)
    w = (x90 - x10) / 1.28
    return f"%10–90 aralığı = {x90 - x10:.2f} µm → 1/e² yarıçapı w = Δx/1.28 = {w:.2f} µm (model {p['w']} µm)."


knife = Measurement("knife_edge", "Bıçak kenarı (knife-edge) ışın boyutu",
                    "Keskin kenar ışın içinden geçirilirken iletilen güç ölçülür: P(x) = (P0/2)[1 + erf(√2 (x−x0)/w)].",
                    [P("xa", "Başlangıç", -100.0, "µm", group="Tarama"), P("xb", "Bitiş", 100.0, "µm", group="Tarama"), p_points(201),
                     P("w", "Işın yarıçapı (model, 1/e²)", 30.0, "µm", group="Model"), P("x0", "Merkez", 0.0, "µm", group="Model"), P("P", "Güç", 5.0, "mW", group="Model")],
                    Ch("x", "Bıçak konumu", "µm"), [Ch("P", "İletilen güç", "mW")], lambda p: lin(p["xa"], p["xb"], p["points"]), _knife, None, _knife_an, plot_y=["P"])


def _m2(z, p, ctx):
    lam = p["lam"] * 1e-3  # µm
    zR = math.pi * p["w0"] ** 2 / (p["M2"] * lam) / 1000  # mm
    w = p["w0"] * math.sqrt(1 + ((z - p["z0"]) / zR) ** 2)
    return {"w": w * (1 + ph.noise(ctx, 0.01))}


def _m2_an(d, p):
    lam = p["lam"] * 1e-3
    fun = lambda z, w0, z0, M2: w0 * np.sqrt(1 + ((z - z0) / (np.pi * w0**2 / (M2 * lam) / 1000)) ** 2)
    (w0, z0, M2), _ = optimize.curve_fit(fun, d["z"], d["w"], p0=[np.min(d["w"]), d["z"][np.argmin(d["w"])], 1.2])
    return (f"Bel yarıçapı w0 = {w0:.2f} µm @ z0 = {z0:.2f} mm, M² = {abs(M2):.3f} (ISO 11146; ideal TEM00 Gauss: M² = 1)\n"
            f"Rayleigh uzunluğu z_R = πw0²/(M²λ) = {np.pi * w0**2 / (abs(M2) * lam) / 1000:.3f} mm. Ölçüm, belin her iki yanında ≥ 2 z_R aralığını kapsamalı.")


m2 = Measurement("m2", "Işın kalite faktörü M² (odak boyunca kaustik)",
                 "Odaklanmış ışının yarıçapı z boyunca ölçülür (kamera veya bıçak kenarı): w(z) = w0√(1 + ((z−z0)/z_R)²), z_R = πw0²/(M²λ).",
                 [P("za", "Başlangıç z", -10.0, "mm", group="Tarama"), P("zb", "Bitiş z", 10.0, "mm", group="Tarama"), p_points(41),
                  P("lam", "Dalga boyu", 1064.0, "nm", group="Lazer"), P("w0", "Bel yarıçapı (model)", 50.0, "µm", group="Model"),
                  P("z0", "Bel konumu", 0.5, "mm", group="Model"), P("M2", "M² (model)", 1.3, "", min=1, group="Model")],
                 Ch("z", "Eksenel konum", "mm"), [Ch("w", "Işın yarıçapı (1/e²)", "µm")], lambda p: lin(p["za"], p["zb"], p["points"]), _m2, None, _m2_an, plot_y=["w"])

register(Instrument(
    key="beam_profiler", name="Lazer Işın Profilleyici + Güç Ölçer", icon="🎯", categories=["optik", "metroloji"],
    models="Thorlabs BC207 (kamera) / BP209 (tarama yarığı), Ophir/Spiricon, DataRay; Thorlabs PM100D + S120C/S302C güç sensörleri",
    summary="Lazer ışın boyutu, şekli ve kalitesi (M²), odak konumu; fotodiyot/termal sensörlerle mutlak optik güç ölçümü (MOKE, Raman, TR-MOKE kurulumları için).",
    physics=r"""
# Işın Profilleme — Fizik
Gauss ışın: I(r) = I0 exp(−2r²/w²), w(z) = w0√(1 + (z/z_R)²), z_R = πw0²/λ. Gerçek ışınlarda M² ≥ 1: z_R = πw0²/(M²λ), ıraksama θ = M²λ/(πw0).
Ölçüm yöntemleri: CCD/CMOS kamera (ikinci moment genişliği D4σ, ISO 11146), tarama yarığı, bıçak kenarı (erf fit: w = Δx(10–90)/1.28).
**Güç ölçerler**: Si/Ge fotodiyot (nW–mW, dalga boyu bağımlı duyarlılık — doğru λ'yı seçin), termal (termopil, mW–kW, dalga boyundan bağımsız, yavaş).
Odak spot boyutu: 2w_f ≈ 4M²λf/(πD) — objektif doldurma oranı (D/w) önemli.
""",
    components=[("Kamera tabanlı profilleyici (+ ND filtreler)", "2B profil; doyuma dikkat."), ("Tarama yarığı/bıçak kenarı", "µm–mm, yüksek dinamik aralık."), ("Motorlu z tablası", "M² kaustik."),
                ("Fotodiyot ve termal güç sensörleri", "Mutlak güç."), ("Zayıflatıcılar/ışın örnekleyiciler", "Yüksek güçte sensör koruması.")],
    manual="1. Sensör hasar eşiğini kontrol edin, ND ile zayıflatın. 2. Arka plan (karanlık) çıkarma. 3. Kamerayı doyurmadan ölçün (tepe %50–90). 4. M² için belin her iki yanında ≥ 10 nokta. 5. Güç ölçerde λ ayarı ve sıfırlama.",
    troubleshooting=[("Profil kırpılmış/doymuş", "Fazla güç.", "ND filtre, pozlama süresini azaltın."), ("Girişim desenleri", "ND filtre yansımaları (etalon).", "Kama (wedge) filtre, eğik yerleştirme."),
                     ("Güç okuması yanlış", "Yanlış λ ayarı, ortam ışığı.", "λ'yı ayarlayın, karanlıkta sıfırlayın.")],
    limits=["Kamera sensörleri ~µW–mW (zayıflatıcısız); termopil kW'a kadar.", "Fotodiyot sensör hasar eşiği tipik ~50–100 mW (bölgesel yoğunluk!)."],
    safety=["Lazer gözlüğü; yansıtıcı sensör yüzeylerinden geri yansıma."], references=["ISO 11146-1:2021", "A. E. Siegman, 'Lasers'"], measurements=[knife, m2]))


# =============================================================================
# F46 — SEM numune kaplayıcı
# =============================================================================
def _coat(t, p, ctx):
    rate = p["k"] * (p["I"] / 20) * (p["d0"] / p["d"]) ** 2 * (1 if p["tgt"] != "Karbon (iplik/çubuk)" else 0.5)
    th = rate * t
    grain = {"Au": 5.0, "Au/Pd 80:20": 2.5, "Pt": 2.0, "Cr": 1.0, "Karbon (iplik/çubuk)": 0.5}[p["tgt"]]
    Rs = 1e9 if th < 1.0 else 2.4e-8 * 1.5 / (th * 1e-9) * (1 + 5 / max(th, 0.1))
    return {"thk": th, "Rs": min(Rs, 1e9), "grain": grain}


coat = time_process("coat", "İletken kaplama (Au/Pd, Pt, Cr, C): kalınlık – süre",
                    "Yalıtkan numunelerde şarjlanmayı önlemek için birkaç nm iletken film; kalınlık, levha direnci ve tane boyutu (yüksek büyütmede görünür doku).",
                    [P("tgt", "Hedef", "Au/Pd 80:20", choices=["Au", "Au/Pd 80:20", "Pt", "Cr", "Karbon (iplik/çubuk)"], group="Hedef"),
                     P("I", "Plazma akımı", 20.0, "mA", group="Proses"), P("d", "Hedef–numune mesafesi", 50.0, "mm", group="Proses"),
                     P("k", "Oran @20 mA, 50 mm", 0.15, "nm/s", group="Model"), P("d0", "Referans mesafe", 50.0, "mm", group="Model"),
                     P("duration", "Süre", 60.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 1.0, "s", group="Zamanlama")],
                    [Ch("thk", "Kalınlık", "nm"), Ch("Rs", "Levha direnci", "Ω/□"), Ch("grain", "Tane boyutu", "nm")], _coat,
                    analyze=lambda d, p: (f"Son kalınlık {d['thk'][-1]:.1f} nm, levha direnci ~{d['Rs'][-1]:.2g} Ω/□; {p['tgt']} tane boyutu ~{d['grain'][-1]:.1f} nm\n"
                                          "Yüksek çözünürlük SEM için ince (2–5 nm) Pt veya Au/Pd; EDX için karbon (X-ışını tepesi çakışmaz). Kaplama EBL rezistinde iletken tabaka olarak da kullanılabilir (sonra KI/I2 ile sök)."),
                    plot_y=["thk"])
register(Instrument(
    key="sem_coater", name="SEM Numune Kaplayıcı (sputter coater / karbon kaplayıcı)", icon="🪙", categories=["karakterizasyon", "buyutme"],
    models="Quorum Q150R/Q150T, Leica EM ACE200/600, Cressington 108auto/208HR",
    summary="Yalıtkan/yarı iletken numunelerin SEM/FIB/EBL öncesi ince iletken film (Au, Au/Pd, Pt, Cr, C) ile kaplanması.",
    physics=r"""
# Numune Kaplama — Fizik
Diyot (DC) sputter, ~0.1 mbar Ar'da çalışır (magnetron olmadan veya küçük magnetronla): kısa ortalama serbest yol → çok yönlü (konformal) kaplama.
Kalınlık oran × süre; QCM ile kontrol (yüksek vakumlu modeller). Ince filmde süreklilik eşiği (~1–2 nm) altında film ada yapısındadır (yüksek direnç).
Karbon kaplama: karbon ipliği/çubuğu Joule ile buharlaştırılır (ark) — EDX'te düşük atom numaralı arka plan, düşük tane boyutu.
""",
    components=[("Diyot/magnetron sputter kafası", "Au, Au/Pd, Pt, Cr hedefleri."), ("Rotary/turbo pompa", "Kaba veya yüksek vakum modelleri."), ("Argon girişi", "Plazma gazı."),
                ("QCM (opsiyon)", "Kalınlık kontrolü."), ("Döner/eğik tabla", "Homojen ve yan duvar kaplaması.")],
    manual="1. Numuneleri yerleştir, pompala, Ar purge. 2. Akım ve süreyi (veya QCM hedefini) seç. 3. Kaplama. 4. Havalandır.",
    troubleshooting=[("Kaplama düzensiz/lekeli", "Kötü vakum, eski hedef.", "Daha uzun pompalama; hedef değişimi."), ("SEM'de hâlâ şarj", "Kaplama ince veya numune–stub teması yok.", "Kalınlığı artırın; iletken bant/gümüş pasta ile köprü.")],
    limits=["Kalınlık tipik 1–20 nm.", "Diyot sputter numuneyi ısıtabilir (biyolojik/polimer numuneler için düşük akım)."], safety=["Yüksek gerilim; cam hazne."],
    references=["Quorum 'Sputter Coating Technical Brief'"], measurements=[coat]))
