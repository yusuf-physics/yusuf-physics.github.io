"""ROADMAP F36–F38: rezist işleme (HMDS, pişirme, geliştirici, sökücü), oksidasyon odası, O2 plazma temizleyici."""
import math

import numpy as np

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register, extend
from ..core import physics as ph
from .common import p_noise, p_points, linfit, time_process

lin = lambda a, b, n: np.linspace(a, b, int(n))

# =============================================================================
# F36 — Rezist işleme
# =============================================================================
# geliştirici: (uyumlu rezistler, R_max @21°C nm/s, Ea eV, not)
DEVELOPERS = {
    "MF-319 (TMAH %2.45, yüzey aktif)": ("S1800, AZ1500, AZ5214E", 90.0, 0.35, "Metal iyonu içermez (MIF); Al'ı yavaş aşındırır."),
    "AZ 726 MIF (TMAH %2.38)": ("AZ ECI, AZ1500, AZ nLOF 2020", 85.0, 0.35, "nLOF için 60–90 s; AZ 826 MIF yüzey aktifli versiyon."),
    "AZ 400K 1:4 (KOH tamponlu)": ("AZ4562, AZ9260 (kalın)", 60.0, 0.40, "Metal iyonlu (K⁺): CMOS hattında kullanmayın."),
    "AZ 351B 1:4 (NaOH tamponlu)": ("AZ1500, AZ4500", 70.0, 0.40, "Na⁺ içerir."),
    "MIBK:IPA 1:3 (PMMA)": ("PMMA, PMMA/MMA", 4.0, 0.55, "Soğuk (−10 °C… 0 °C) geliştirme kontrastı artırır; IPA ile durdurulur."),
    "IPA:H2O 7:3 (PMMA, yüksek kontrast)": ("PMMA", 3.0, 0.70, "Yüksek kontrast ve çözünürlük; sıcaklık kritik."),
    "ZED-N50 (n-amil asetat)": ("ZEP520A", 6.0, 0.45, "MIBK:IPA 89:11 veya IPA ile durulama."),
    "AR 600-546 (ZEP/AR-P 6200)": ("AR-P 6200 (CSAR 62)", 6.0, 0.45, "AR 600-60 (IPA) ile durdur."),
    "TMAH %25 (HSQ, yüksek kontrast)": ("HSQ", 0.3, 0.30, "Tuz ekli (NaCl %4 + NaOH %1) geliştirici kontrastı daha da artırır; 60–80 °C."),
    "mr-Dev 600 (SU-8)": ("SU-8", 30.0, 0.30, "PGMEA bazlı; IPA ile durulama (beyaz film = eksik geliştirme)."),
    "ma-D 525 (ma-N 2400)": ("ma-N 2403/2405", 20.0, 0.35, "TMAH bazlı."),
}
REMOVERS = {  # (t_ref s @ T_ref °C, Ea eV, ultrasonik çarpanı, not)
    "Aseton (oda T)": (120.0, 20.0, 0.15, 0.3, "Hızlı ama çabuk buharlaşır → kalıntı ve lekeler; sonra IPA ile durula."),
    "NMP (Remover 1165 / PG), 60–80 °C": (300.0, 70.0, 0.35, 0.5, "Çapraz bağlı/sertleşmiş rezisti de söker; NMP toreproduktif toksik (SVHC) → DMSO alternatifi."),
    "AZ 100 Remover": (300.0, 60.0, 0.35, 0.5, "Amin bazlı; Al'a zararsız formül."),
    "DMSO (TechniStrip P1316), 70 °C": (360.0, 70.0, 0.35, 0.5, "NMP'siz yeşil alternatif."),
    "Piranha (H2SO4:H2O2 3:1)": (60.0, 100.0, 0.20, 1.0, "Her organiği söker ama metalleri (Al, Cu, Ti) aşındırır."),
    "O2 plazma (asher)": (240.0, 80.0, 0.50, 1.0, "Kuru; sertleşmiş kabukta 'patlama' (popping) — önce düşük T."),
    "mr-Rem 700 / SU-8 remover": (1800.0, 80.0, 0.30, 0.6, "Çapraz bağlı SU-8'i söker (yavaş); çoğu zaman plazma gerekir."),
}
HARD = {"Normal (soft bake)": 1.0, "Hard bake (120 °C)": 2.5, "UV/flood sertleşmiş": 4.0, "RIE/iyon sonrası kabuk": 12.0, "İmplante edilmiş": 40.0}


def _hmds(t, p, ctx):
    th = p["th_inf"] + (p["th0"] - p["th_inf"]) * math.exp(-t / p["tau"]) if p["method"].startswith("Buhar") else \
        p["th_inf"] - 8 + (p["th0"] - p["th_inf"] + 8) * math.exp(-t / (p["tau"] * 0.3))
    return {"theta": th + ph.noise(ctx, 0.8)}


hmds = time_process("hmds", "HMDS astarı: temas açısı – süre",
                    "Yüzey Si–OH grupları HMDS ile Si–O–Si(CH3)3'e dönüşür; su temas açısı 65–80°'ye çıkınca yapışma sağlanır.",
                    [P("method", "Yöntem", "Buhar (YES oven, 150 °C)", choices=["Buhar (YES oven, 150 °C)", "Spin (oda T)"], group="Proses"),
                     P("th0", "Başlangıç temas açısı (temiz/plazmalı)", 10.0, "°", group="Yüzey"), P("th_inf", "Doymuş açı", 75.0, "°", group="Yüzey"),
                     P("tau", "Zaman sabiti", 60.0, "s", group="Yüzey"), P("duration", "Süre", 600.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 5.0, "s", group="Zamanlama")],
                    [Ch("theta", "Su temas açısı", "°")], _hmds,
                    analyze=lambda d, p: (f"Son temas açısı {d['theta'][-1]:.1f}°. Hedef 65–80°: daha düşük → yapışma zayıf (rezist soyulur), > 85° → rezist ıslatmaz (kaplama boşlukları).\n"
                                          "Önce dehidrasyon pişirmesi (≥150 °C, 5–10 dk) yüzey suyunu uzaklaştırır; buhar astarı spin astarından homojendir ve fazla HMDS bırakmaz."),
                    plot_y=["theta"], kind="test")


def _bake(t, p, ctx):
    # çözücü difüzyonu: kalan çözücü ~ exp(−t/τ), τ = h²/(π² D(T)), D Arrhenius
    T = p["T"] + 273.15
    D = p["D0"] * math.exp(-p["Ea"] * ph.e / (ph.kB * T))
    h = p["h"] * 1e-9
    tau = h**2 / (math.pi**2 * D)
    s = p["s0"] * math.exp(-t / tau) + p["s_res"]
    # PAC (DNQ) termal bozunması (aşırı pişirme duyarlılığı düşürür)
    pac = math.exp(-t * p["kpac"] * math.exp(-1.3 * ph.e / ph.kB * (1 / T - 1 / 393.15)))
    shrink = p["h"] * (1 - 0.6 * (p["s0"] - s + p["s_res"]))
    return {"solvent": 100 * s, "pac": 100 * pac, "h": shrink}


bake = time_process("bake", "Pişirme (soft bake / PEB / hard bake): çözücü ve PAC",
                    "Hotplate pişirmesinde kalan çözücü (difüzyon kontrollü) ve DNQ duyarlaştırıcının termal bozunması; kalınlık büzülmesi.",
                    [P("T", "Hotplate sıcaklığı", 115.0, "°C", min=50, max=250, group="Reçete", tip="S1813: 115 °C 60 s; AZ5214E: 110 °C 50 s; PMMA: 180 °C 90–300 s; SU-8 2005: 95 °C 2 dk"),
                     P("h", "Film kalınlığı", 1300.0, "nm", group="Rezist"), P("s0", "Başlangıç çözücü oranı", 0.25, "", group="Rezist"),
                     P("s_res", "Kalıcı çözücü oranı", 0.04, "", group="Rezist"), P("D0", "Difüzyon ön çarpanı", 1e-6, "m²/s", group="Rezist"),
                     P("Ea", "Difüzyon aktivasyonu", 0.6, "eV", group="Rezist"), P("kpac", "PAC bozunma hızı @120 °C", 1e-3, "1/s", group="Rezist"),
                     P("duration", "Süre", 180.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 1.0, "s", group="Zamanlama")],
                    [Ch("solvent", "Kalan çözücü", "%"), Ch("pac", "Aktif PAC", "%"), Ch("h", "Kalınlık", "nm")], _bake,
                    analyze=lambda d, p: (f"Son: çözücü %{d['solvent'][-1]:.1f}, aktif PAC %{d['pac'][-1]:.1f}, kalınlık {d['h'][-1]:.0f} nm\n"
                                          "Az pişirme → maskeye yapışma, köpüklenme, karanlık erozyon; aşırı → PAC bozunur, duyarlılık düşer, geliştirme yavaşlar.\n"
                                          "Kimyasal yükseltgenmiş (CAR) ve negatif rezistlerde PEB (post-exposure bake) sıcaklığı CD'yi doğrudan belirler (±1 °C)."),
                    plot_y=["solvent", "pac"], kind="proses")


def _devx(t, p, ctx):
    res, R21, Ea, note = DEVELOPERS[p["dev"]]
    R = R21 * math.exp(-Ea * ph.e / ph.kB * (1 / (p["T"] + 273.15) - 1 / 294.15)) * p["conc"] ** 2
    m = math.exp(-p["C"] * p["D"])
    n = p["n"]
    a = (n + 1) / (n - 1) * (1 - p["mth"]) ** n
    Rexp = R * ((a + 1) * (1 - m) ** n / (a + (1 - m) ** n)) + R * 1e-3
    Rdark = R * 1e-3 * (2 if p["agit"] else 1)
    if p["agit"]:
        Rexp *= 1.15
    return {"h_exp": max(p["h0"] - Rexp * t + ph.noise(ctx, 1.5), 0.0), "h_dark": max(p["h0"] - Rdark * t, 0), "rate": Rexp}


dev2 = Measurement("develop", "Geliştirme (developer seçimi, sıcaklık, derişim)",
                   "Seçilen geliştiricide pozlanmış ve pozlanmamış bölgelerin çözünme eğrisi (Mack modeli); temizleme süresi ve karanlık erozyon.",
                   [P("t1", "Maks. süre", 120.0, "s", group="Tarama"), p_points(121),
                    P("dev", "Geliştirici", list(DEVELOPERS)[0], choices=list(DEVELOPERS), group="Geliştirici"),
                    P("T", "Geliştirici sıcaklığı", 21.0, "°C", min=-20, max=80, group="Geliştirici"),
                    P("conc", "Derişim (göreli)", 1.0, "", min=0.2, max=2, group="Geliştirici", tip="Seyreltik geliştirici: yavaş ama yüksek kontrast"),
                    P("agit", "Karıştırma (puddle yerine daldırma + çalkalama)", True, group="Geliştirici"),
                    P("D", "Doz (göreli birim)", 120.0, "mJ/cm²·eşd.", group="Pozlama"), P("h0", "Rezist kalınlığı", 1300.0, "nm", group="Rezist"),
                    P("C", "Dill C", 0.012, "cm²/mJ", group="Rezist"), P("n", "Mack n", 5.0, "", min=1.1, group="Rezist"), P("mth", "m_th", 0.5, "", group="Rezist")],
                   Ch("t", "Geliştirme süresi", "s"), [Ch("h_exp", "Pozlanmış bölge", "nm"), Ch("h_dark", "Pozlanmamış bölge", "nm"), Ch("rate", "Çözünme hızı", "nm/s")],
                   lambda p: lin(0, p["t1"], p["points"]), _devx, None,
                   lambda d, p: (lambda tc: f"Temizleme süresi ≈ {tc:.1f} s → önerilen geliştirme ≈ {1.3 * tc:.0f} s (%30 aşırı)\n"
                                 f"Uyumlu rezistler: {DEVELOPERS[p['dev']][0]}. Not: {DEVELOPERS[p['dev']][3]}\n"
                                 "Durdurma: DI su (TMAH/KOH), IPA (MIBK, ZED, SU-8 geliştiricileri). Kuruturken N2'yi rezist çizgilerine paralel tutun (çökme önlemi).")(
                       d["t"][np.argmax(d["h_exp"] < 5)] if np.any(d["h_exp"] < 5) else float("nan")),
                   plot_y=["h_exp", "h_dark"], kind="test")


def _strip(t, p, ctx):
    tr, Tr, Ea, us, note = REMOVERS[p["rem"]]
    tau = tr * HARD[p["hard"]] * math.exp(Ea * ph.e / ph.kB * (1 / (p["T"] + 273.15) - 1 / (Tr + 273.15))) * (us if p["ultra"] else 1.0)
    removed = 1 - math.exp(-(t / tau) ** 1.5)
    residue = p["res0"] * math.exp(-t / (3 * tau)) * (0.3 if p["rem"].startswith(("Piranha", "O2")) else 1.0)
    return {"removed": 100 * removed + ph.noise(ctx, 0.3), "residue": residue}


strip = Measurement("strip", "Rezist sökme (remover) — sökücü, sıcaklık, sertleşme",
                    "Sökücüde rezistin kaldırılma oranı ve geriye kalan kalıntı (residue); sertleşmiş/RIE sonrası rezistler çok daha yavaş çözülür.",
                    [P("t1", "Maks. süre", 1800.0, "s", group="Tarama"), p_points(181),
                     P("rem", "Sökücü", list(REMOVERS)[1], choices=list(REMOVERS), group="Sökücü"), P("T", "Banyo sıcaklığı", 70.0, "°C", min=0, max=130, group="Sökücü"),
                     P("ultra", "Ultrasonik", False, group="Sökücü", tip="Lift-off ve inatçı kalıntılar; asılı yapılar ve 2B malzemelerde dikkat (kırılma/soyulma)."),
                     P("hard", "Rezist geçmişi", "Normal (soft bake)", choices=list(HARD), group="Rezist"), P("res0", "Kalıntı ölçeği", 3.0, "nm", group="Rezist")],
                    Ch("t", "Süre", "s"), [Ch("removed", "Sökülen oran", "%"), Ch("residue", "Kalıntı kalınlığı (AFM)", "nm")],
                    lambda p: lin(0, p["t1"], p["points"]), _strip, None,
                    lambda d, p: (lambda t95: f"%95 sökme süresi ≈ {t95:.0f} s; kalan kalıntı ≈ {d['residue'][-1]:.2f} nm\nNot: {REMOVERS[p['rem']][4]}\n"
                                  "Kalıntı (polimer filmi) kontak direncini ve 2B malzeme mobilitesini düşürür → son adımda kısa O2 plazma (grafen hariç!) veya H2/Ar tavlama.")(
                        d["t"][np.argmax(d["removed"] > 95)] if np.any(d["removed"] > 95) else float("nan")),
                    plot_y=["removed"], kind="test")

DEV_TABLE = "\n".join(f"| {k} | {v[0]} | {v[3]} |" for k, v in DEVELOPERS.items())
REM_TABLE = "\n".join(f"| {k} | {v[4]} |" for k, v in REMOVERS.items())
register(Instrument(
    key="resist_processing", name="Rezist İşleme: HMDS, Pişirme, Geliştirme, Sökme", icon="🧴", categories=["litografi", "fabrikasyon"],
    models="YES-310 HMDS fırını, hotplate (Brewer CEE / Harry Gestigkeit), geliştirme ve sökme tezgâhları; Microchem/Kayaku, MicroChemicals (AZ), Allresist, micro resist technology kimyasalları",
    summary="Litografi zincirinin kimya tarafı: yüzey astarı (HMDS), pişirmeler, rezist–geliştirici eşleştirme, geliştirme süresi ve sökücüler (remover) ile temiz rezist kaldırma.",
    physics=r"""
# Rezist İşleme — Fizik ve Kimya

## 1. Yüzey hazırlığı ve HMDS
Oksitli/hidroksilli yüzeyler (SiO2, cam) suyu bağlar; rezist bu yüzeye zayıf yapışır ve geliştirmede soyulur.
**HMDS** (hekzametildisilazan): 2 Si–OH + (CH3)3Si–NH–Si(CH3)3 → 2 Si–O–Si(CH3)3 + NH3. Yüzey hidrofobik olur (su temas açısı ~65–80°).
Önce **dehidrasyon pişirmesi** (150–200 °C), sonra buhar astarı (vakum fırını) homojendir; spin ile HMDS fazla kalınlık bırakabilir.
Metaller (Au, Pt) için HMDS etkisizdir → TI Prime veya ince Ti yapışma katmanı.

## 2. Pişirmeler
- **Soft bake**: çözücü difüzyonla uzaklaşır, τ ≈ h²/(π²D(T)). Kalan çözücü çözünme hızını ve yapışmayı belirler.
- **PEB (post-exposure bake)**: kimyasal yükseltgenmiş (CAR) ve negatif rezistlerde (SU-8, nLOF) asit katalizli çapraz bağlanma burada olur; DNQ rezistlerde duran dalgaları yumuşatır.
- **Hard bake**: kuru aşındırma ve ıslak aşındırma direncini artırır, ama sökmeyi zorlaştırır (çapraz bağlanma). Tg üstünde rezist akar (yuvarlak profil, mikrolens yöntemi).
- DNQ (PAC) ~120 °C üzerinde termal bozunur → aşırı soft bake duyarlılığı düşürür.

## 3. Geliştirme
Pozitif DNQ/novolak: pozlanmış bölgede indenkarboksilik asit → bazik sulu çözeltide (TMAH %2.38) çözünür. Çözünme hızı **Mack modeli** ile
R(m) = R_max(a+1)(1−m)ⁿ/[a+(1−m)ⁿ] + R_min (m: kalan inhibitör). Sıcaklık Arrhenius (~0.3–0.7 eV); **±1 °C ≈ %2–5 oran**.
PMMA/ZEP (EBL) organik çözücü geliştiricilerde çözünür: çözünürlük, zincir kopmasıyla düşen molekül ağırlığına bağlı. Soğuk geliştirme kontrastı artırır.
HSQ: TMAH'ta çözünür, çapraz bağlanmış kısım kalır (negatif); tuzlu geliştirici kontrastı artırır.
**Metal iyonlu (KOH/NaOH) geliştiriciler** CMOS'ta ve bazı oksitlerde iyon kirliliği yapar → MIF (TMAH) tercih edilir.

| Geliştirici | Uyumlu rezistler | Not |
|---|---|---|
""" + DEV_TABLE + r"""

## 4. Sökme (stripping)
Çözücü sökücüler rezisti şişirip çözer (aseton, NMP, DMSO, amin bazlı); hız sıcaklıkla artar. **Çapraz bağlı** (hard bake, UV, RIE kabuğu, iyon implante)
rezist çözücüde zor çözülür: sıcak NMP/DMSO + uzun süre, ardından O2 plazma veya piranha. Kalıntılar (birkaç nm polimer) kontak direncini ve
2B malzeme kalitesini bozar.

| Sökücü | Not |
|---|---|
""" + REM_TABLE,
    components=[("HMDS buhar fırını (vakum, 150 °C)", "Homojen yüzey astarı."), ("Hotplate (±0.5 °C) ve konveksiyon fırını", "Soft/PEB/hard bake; yakınlık pimleri."),
                ("Geliştirme tezgâhı (beherler, zamanlayıcı, termometre, puddle/spray geliştirici)", "Sıcaklık ve süre kontrolü kritik."),
                ("Sökücü banyoları (ısıtmalı) + ultrasonik banyo", "NMP/DMSO 60–80 °C; lift-off."), ("DI su durulama + N2 kurutma / spin kurutucu", "Durdurma ve kurutma."),
                ("Kimyasal atık kapları (solvent, baz, asit ayrı)", "Uyumsuz atıkları karıştırmayın.")],
    manual=r"""
# Rezist İşleme — Standart Akış (S1813 örneği)
1. Temizlik: aseton → IPA → DI su → N2; **dehidrasyon pişirmesi** 180 °C 5 dk.
2. **HMDS** buhar astarı (veya spin 4000 rpm 30 s).
3. **Spin kaplama** (bkz. Spin Kaplayıcı): S1813 4000 rpm 45 s → 1.3 µm. Kenar boncuğu temizliği (EBR).
4. **Soft bake**: 115 °C 60 s (hotplate). Soğumaya bırak (≥ 1 dk, nem rehidrasyonu DNQ için gerekli).
5. **Pozlama** (mask aligner / MLA): doz testine göre.
6. (Gerekirse) **PEB** / image reversal bake.
7. **Geliştirme**: MF-319, 21 °C, 40–60 s, hafif çalkalama → DI su 30 s → N2. Mikroskop kontrolü; gerekirse 5–10 s ek.
8. **Descum**: O2 plazma 10–30 s (düşük güç).
9. İşlem (aşındırma/biriktirme) → **Sökme**: Remover 1165 70 °C 10–30 dk (veya aseton + IPA), gerekirse ultrasonik/O2 plazma.
""",
    troubleshooting=[("Desen geliştirmede soyuluyor", "Yapışma zayıf: HMDS yok, yüzey nemli, soft bake az.", "Dehidrasyon pişirmesi + HMDS; soft bake süresini artırın."),
                     ("Desen açılmıyor / tabanda rezist kalıyor", "Az doz, eski/soğuk geliştirici, aşırı soft bake.", "Taze geliştirici, sıcaklığı 21 °C'de tutun, doz/geliştirme süresini artırın; descum."),
                     ("Rezist kenarlarında 'T-top' veya köprü", "Yüzey inhibisyonu (CAR'da amin kontaminasyonu), PEB gecikmesi.", "Pozlama–PEB arası bekleme süresini sabitleyin; amin filtreli ortam."),
                     ("Sökme sonrası kalıntı/film", "Çapraz bağlanma (hard bake, RIE, iyon).", "Sıcak NMP/DMSO + ultrasonik, ardından O2 plazma; 2B malzemede H2/Ar tavlama."),
                     ("Aseton ile sökmede leke", "Aseton hızla buharlaşıp çözünmüş rezisti geri bırakır.", "Kurumadan IPA ile durulayın; ikinci temiz aseton banyosu."),
                     ("PMMA çizgileri kurutmada çöküyor", "Yüksek en-boy oranı, yüzey gerilimi.", "IPA'dan kurutun, düşük yüzey gerilimli durulama, CPD.")],
    limits=["Geliştirici sıcaklığı ±1 °C; geliştirme süresinin %30'undan fazla aşırı geliştirme CD'yi büyütür.", "NMP en fazla ~80 °C (parlama noktası 91 °C).",
            "Hard bake sonrası çözücü ile sökme garantisiz."],
    safety=["NMP: üreme toksisitesi (REACH kısıtlı) — eldiven (butil), çeker ocak; mümkünse DMSO.", "TMAH: deriden emilir, yüksek derişimde (%25) ölümcül olabilir — nitril eldiven, yüz siperi.",
            "Aseton/IPA yanıcı: sıcak plaka yakınında açık kap bırakmayın.", "Piranha: patlayıcı, organik solvent atığı ile asla karıştırmayın."],
    maintenance=["Geliştiriciyi her gün/her 25 numunede yenileyin (karbonatlaşma, tükenme).", "Hotplate sıcaklık kalibrasyonu (yüzey termokuplu)."],
    references=["MicroChemicals GmbH — 'Development', 'Removal', 'Adhesion' teknik notları", "C. A. Mack, J. Electrochem. Soc. 134, 148 (1987) — çözünme modeli",
                "Allresist / Kayaku Advanced Materials ürün veri sayfaları"],
    measurements=[hmds, bake, dev2, strip]))
extend("spincoater", [], physics=r"""
## Tüm rezist zinciri
Kaplama sonrası HMDS, pişirmeler, geliştirici seçimi ve sökme için **Rezist İşleme** cihazına bakın (Litografi kategorisi).
""")


# =============================================================================
# F37 — Oksidasyon odası
# =============================================================================
def _aloxide(E, p, ctx):
    # Cabrera–Mott tipi logaritmik büyüme; tünel direnci ~ exp(2κd); Jc ∝ (p·t)^(-α) (Kleinsasser ampirik)
    d = p["d0"] + p["k"] * math.log(1 + E / p["E0"])
    if p["method"].startswith("Plazma"):
        d *= 1.6
    kappa = 2 * math.sqrt(2 * ph.me * p["phiB"] * ph.e) / ph.hbar * 1e-9
    RA = p["RA0"] * math.exp(2 * kappa * (d - p["d0"]))  # Ω·µm²
    Jc = p["Jc0"] * (E / 1.0) ** (-p["alpha"]) if E > 0 else float("nan")
    return {"d": d + ph.noise(ctx, 0.01), "RA": RA * (1 + ph.noise(ctx, 0.03)), "Jc": Jc * (1 + ph.noise(ctx, 0.05))}


aloxide = Measurement("barrier", "Tünel bariyeri oksidasyonu: maruziyet (p·t) – kalınlık, RA, Jc",
                      "Al (veya Mg) ince filmi kontrollü O2 basıncında (statik) veya plazma/radikal ile oksitlenir; bariyer kalınlığı, alan-direnç çarpımı ve JJ kritik akım yoğunluğu.",
                      [P("E_a", "Min. maruziyet", 1.0, "Pa·s", min=1e-3, group="Tarama"), P("E_b", "Maks. maruziyet", 1e5, "Pa·s", group="Tarama"), p_points(31, 300),
                       P("method", "Yöntem", "Statik O2 (doğal oksidasyon)", choices=["Statik O2 (doğal oksidasyon)", "Plazma / radikal oksidasyon"], group="Proses"),
                       P("d0", "Başlangıç (natif) kalınlık", 0.6, "nm", group="Model"), P("k", "Log büyüme katsayısı", 0.12, "nm", group="Model"),
                       P("E0", "Maruziyet ölçeği", 1.0, "Pa·s", group="Model"), P("phiB", "Bariyer yüksekliği", 1.5, "eV", group="Model"),
                       P("RA0", "RA (natif)", 10.0, "Ω·µm²", group="Model"), P("Jc0", "Jc @1 Pa·s", 300.0, "A/cm²·(Pa·s)^α", group="Model"),
                       P("alpha", "Jc üssü α", 0.5, "", min=0.1, max=1.5, group="Model", tip="Kleinsasser: Jc ∝ (p·t)^−0.4…−0.5")],
                      Ch("E", "Maruziyet p·t", "Pa·s"), [Ch("d", "Oksit kalınlığı", "nm"), Ch("RA", "Alan-direnç çarpımı", "Ω·µm²"), Ch("Jc", "Kritik akım yoğunluğu", "A/cm²")],
                      lambda p: np.geomspace(p["E_a"], p["E_b"], int(p["points"])), _aloxide, None,
                      lambda d, p: (lambda m: f"log Jc – log(p·t) eğimi = {m[0]:.3f} (model −α = {-p['alpha']}); Jc = 1 kA/cm² için p·t ≈ {10 ** ((m[1] - 3) / -m[0]):.3g} Pa·s\n"
                                    "Qubit eklemleri: Jc ~ 50–500 A/cm² (transmon E_J/E_C ~50); MTJ: RA ~ 1–100 Ω·µm². Tekrarlanabilirlik için basıncı (Baratron) ve süreyi otomatik kontrol edin, oda sıcaklığını sabit tutun.")(
                          linfit(np.log10(d["E"]), np.log10(d["Jc"]))),
                      plot_y=["RA"], logy=True)


def _dealgrove(t, p, ctx):
    T = p["T"] + 273.15
    if p["amb"].startswith("Kuru"):
        B = 772 * math.exp(-1.23 * ph.e / (ph.kB * T))       # µm²/h
        BA = 3.71e6 * math.exp(-2.0 * ph.e / (ph.kB * T))    # µm/h
        tau_cor = 25e-3 ** 2 / B + 25e-3 / BA                # ince-oksit düzeltmesi (≈25 nm başlangıç)
    else:
        B = 386 * math.exp(-0.71 * ph.e / (ph.kB * T))
        BA = 9.7e7 * math.exp(-2.05 * ph.e / (ph.kB * T))
        tau_cor = 0.0
    if p["orient"] == "(111)":
        BA *= 1.68
    A = B / BA
    th = t / 3600
    x0 = p["x0"] / 1000
    tau = (x0**2 + A * x0) / B + tau_cor
    x = (-A + math.sqrt(A * A + 4 * B * (th + tau))) / 2
    return {"x": x * 1000 + ph.noise(ctx, 0.2), "B": B, "BA": BA}


dg = time_process("thermal_sio2", "Termal SiO2 büyütme (Deal–Grove, kuru/ıslak)",
                  "Si'nin O2 (kuru) veya H2O (ıslak) ortamında oksitlenmesi: x² + Ax = B(t + τ). Doğrusal (reaksiyon) ve parabolik (difüzyon) rejimler.",
                  [P("T", "Fırın sıcaklığı", 1000.0, "°C", min=700, max=1200, group="Reçete"), P("amb", "Ortam", "Kuru O2", choices=["Kuru O2", "Islak (pirojenik H2O)"], group="Reçete"),
                   P("orient", "Si yönelimi", "(100)", choices=["(100)", "(111)"], group="Numune"), P("x0", "Başlangıç oksit", 2.0, "nm", group="Numune"),
                   P("duration", "Süre", 4 * 3600.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 60.0, "s", group="Zamanlama")],
                  [Ch("x", "Oksit kalınlığı", "nm"), Ch("B", "Parabolik sabit B", "µm²/h"), Ch("BA", "Doğrusal sabit B/A", "µm/h")], _dealgrove,
                  analyze=lambda d, p: (f"Son kalınlık {d['x'][-1]:.1f} nm; B = {d['B'][-1]:.4g} µm²/h, B/A = {d['BA'][-1]:.4g} µm/h (Deal–Grove 1965 sabitleri)\n"
                                        "Si tüketimi = 0.44 × oksit kalınlığı. Kuru oksit: yoğun, düşük arayüz tuzaklı (kapı oksidi); ıslak: ~10× hızlı (alan/izolasyon oksidi).\n"
                                        "Doğrulama: elipsometre (n = 1.46) veya renk tablosu; 285 nm (grafen optik kontrastı) için ıslak 1000 °C ~50 dk."),
                  plot_y=["x"])

register(Instrument(
    key="oxidation", name="Oksidasyon Odası (tünel bariyeri) + Termal Oksidasyon Fırını", icon="🫁", categories=["buyutme", "fabrikasyon"],
    models="Yük kilidi içi statik oksidasyon odası (Plassys/Angstrom), ICP/ECR plazma ve radikal (remote) oksidasyon kaynakları; Tystar/Tempress yatay tüp fırınları (kuru/ıslak/pirojenik)",
    summary="Josephson eklemi (AlOx) ve MTJ (MgO, AlOx) tünel bariyerlerinin kontrollü oksidasyonu; Si üzerinde termal SiO2 büyütme (kapı oksidi, 285 nm alt tabakalar).",
    physics=r"""
# Oksidasyon — Fizik

## 1. Tünel bariyerleri (AlOx, MgO)
Temiz metal yüzey O2'ye maruz kalınca birkaç tek katman oksit hızla oluşur, sonra büyüme **logaritmik olarak yavaşlar** (Cabrera–Mott):
oksit içindeki elektrik alan (metal–O⁻ potansiyel farkı) iyon göçünü sürer, kalınlık arttıkça alan zayıflar → d ≈ d0 + k ln(1 + p·t/E0).
Tünel direnci kalınlığa üstel bağlıdır: RA ∝ exp(2κd), κ = √(2m*φ_B)/ħ (~1 Å kalınlık RA'yı ~10 kat değiştirir!).
**Josephson eklemleri** (Al/AlOx/Al): kritik akım yoğunluğu ampirik olarak Jc ∝ (p·t)^−α, α ≈ 0.4–0.5 (Kleinsasser). Ambegaokar–Baratoff: IcRn = πΔ/2e
→ oda sıcaklığı direnci Rn ölçülerek Ic (ve qubit frekansı) önceden tahmin edilir (**oda sıcaklığı direnç testi**).
**MgO MTJ**: Mg biriktirilip oksitlenir (doğal/plazma) veya MgO RF sputter ile; tavlama ile (001) tekstür → koherent tünelleme, TMR > %200.
Plazma/radikal oksidasyon daha hızlı ve kalın bariyer verir; aşırı oksidasyon alt elektrodu oksitleyip TMR'yi düşürür.

## 2. Termal oksidasyon (Deal–Grove)
O2 veya H2O gazı oksitten Si/SiO2 arayüzüne difüze olur ve tepkimeye girer: x² + Ax = B(t + τ).
İnce oksitte doğrusal rejim x ≈ (B/A)t (arayüz tepkimesi), kalın oksitte parabolik x² ≈ Bt (difüzyon). Islak oksidasyon H2O'nun yüksek çözünürlüğü nedeniyle ~10× hızlı.
Kuru oksitte ~25 nm altında Deal–Grove'dan hızlı başlangıç (Massoud düzeltmesi). (111) yüzey (100)'den hızlı oksitlenir. Si tüketimi 0.44x.
""",
    components=[("Oksidasyon odası (load-lock içi, UHV uyumlu)", "Ana biriktirme odasını O2'den ayırır; hızlı pompalama."), ("O2 MFC + iğne vana + basınç kontrolcüsü", "mTorr–100 Torr statik/dinamik."),
                ("Kapasitans manometre (Baratron)", "Gazdan bağımsız mutlak basınç — tekrarlanabilirliğin anahtarı."), ("Plazma/radikal kaynağı (ICP, remote)", "Hızlı ve kalın bariyer."),
                ("Tüp fırın (kuvars tüp, 3 bölge)", "±0.5 °C düz bölge; kuru O2, pirojenik H2/O2 torç (ıslak)."), ("Bubbler / pirojenik torç", "Islak oksidasyon buharı.")],
    manual=r"""
# Oksidasyon — Kullanım
**Tünel bariyeri (Al/AlOx, ör. Dolan köprülü JJ):**
1. Alt Al biriktirme (açılı) → numune vakumdan çıkmadan oksidasyon odasına.
2. O2 akışını aç, hedef basınca (ör. 1–10 Torr) getir, süreyi başlat (maruziyet p·t). Süre ve basıncı her seferinde kaydedin.
3. Odayı pompala → üst Al biriktirme.
4. Oda sıcaklığı direncini ölçüp Rn–(p·t) kalibrasyon eğrisini güncelleyin (bu arayüz: *Tünel bariyeri oksidasyonu*).
**Termal SiO2:** RCA temizliği → HF dip → fırına yükleme (N2 altında, 700 °C) → rampa → kuru/ıslak oksidasyon → N2 tavlama → yavaş çekme.
""",
    troubleshooting=[("Jc/Rn tekrarlanamıyor", "Basınç ölçümü/kontrolü, O2 saflığı, alt Al yüzey sıcaklığı farkı.", "Baratron ile kapalı döngü; numuneyi sabit sıcaklıkta tutun; O2 hattını purge edin."),
                     ("MTJ'de düşük TMR, yüksek RA", "Aşırı oksidasyon (alt elektrot oksitlenmiş).", "Maruziyeti azaltın; doğal oksidasyon; ince Mg ara katman."),
                     ("Kısa devre eklemler (pinhole)", "Az oksidasyon, pürüzlü alt elektrot.", "Maruziyeti artırın; alt katmanı düzgünleştirin (düşük sıcaklıkta biriktirme)."),
                     ("Termal oksit homojensiz", "Fırın sıcaklık profili, gaz akışı.", "Düz bölge kalibrasyonu, tekne konumu, akışı ayarlayın.")],
    limits=["Statik oksidasyon ~1 mTorr–760 Torr; bariyer 1–2 nm.", "Tüp fırın ≤ 1200 °C; ıslak oksidasyonda H2 güvenliği (pirojenik torç)."],
    safety=["Saf O2 ve yağ/gres temasından kaçının (yangın).", "Pirojenik H2/O2: H2 sızıntı dedektörü, alev bekçisi.", "Sıcak fırın tüpü ve kuvars tekneler."],
    references=["N. Cabrera & N. F. Mott, Rep. Prog. Phys. 12, 163 (1949)", "B. E. Deal & A. S. Grove, J. Appl. Phys. 36, 3770 (1965)",
                "A. W. Kleinsasser et al., IEEE Trans. Appl. Supercond. 5, 2318 (1995)", "S. Yuasa et al., Nat. Mater. 3, 868 (2004)"],
    measurements=[aloxide, dg]))


# =============================================================================
# F38 — O2 plazma temizleyici
# =============================================================================
def _pclean(t, p, ctx):
    k = p["k"] * (p["P"] / 50) * (1 if p["gas"].startswith("O2") else 0.5)
    c = p["c0"] * math.exp(-k * t)                 # organik kontaminasyon (nm)
    th = 5 + (p["th0"] - 5) * math.exp(-k * 1.5 * t)
    gr = max(1 - t / (p["t_gr"] / (p["P"] / 50)), 0) if p["gas"].startswith("O2") else max(1 - t / (p["t_gr"] * 20), 0)
    return {"theta": th + ph.noise(ctx, 0.8), "carbon": c, "graphene": 100 * gr}


pclean = time_process("clean", "Plazma temizlik: temas açısı ve organik kalıntı – süre",
                      "Düşük güç O2 (veya Ar, Ar/O2) plazması organik kirliliği oksitler; yüzey hidrofil olur. Grafen/2B malzemelerin aşınma süresine dikkat.",
                      [P("gas", "Gaz", "O2", choices=["O2", "Ar", "Ar/O2 (%20)", "H2/Ar"], group="Proses"), P("P", "Güç", 50.0, "W", min=1, max=300, group="Proses"),
                       P("p", "Basınç", 0.5, "mbar", group="Proses"), P("th0", "Başlangıç su temas açısı", 70.0, "°", group="Yüzey"),
                       P("c0", "Başlangıç organik kalıntı", 2.0, "nm", group="Yüzey"), P("k", "Temizlik hızı @50 W", 0.05, "1/s", group="Model"),
                       P("t_gr", "Tek katman grafen ömrü @50 W O2", 8.0, "s", group="Model"),
                       P("duration", "Süre", 120.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 1.0, "s", group="Zamanlama")],
                      [Ch("theta", "Su temas açısı", "°"), Ch("carbon", "Organik kalıntı", "nm"), Ch("graphene", "Kalan grafen (varsa)", "%")], _pclean,
                      analyze=lambda d, p: (f"Son temas açısı {d['theta'][-1]:.1f}° (hidrofil < 10°), kalıntı {d['carbon'][-1]:.3f} nm\n"
                                            f"UYARI: O2 plazmada tek katman grafen ~{p['t_gr'] * 50 / p['P']:.0f} s'de aşınır; 2B malzemelerde Ar veya H2/Ar kullanın.\n"
                                            "Metal yüzeyler (Cu, Ag, Ni) O2 plazmada oksitlenir → Ar veya H2/Ar."),
                      plot_y=["theta", "carbon"])


def _recovery(t, p, ctx):
    th = p["th_sat"] - (p["th_sat"] - p["th_min"]) * math.exp(-(t / 3600) / p["tau"])
    return {"theta": th + ph.noise(ctx, 0.8)}


recov = time_process("recovery", "Hidrofobik geri dönüş (plazma sonrası bekleme)",
                     "Plazma ile aktive edilmiş yüzey (özellikle PDMS, polimerler) havada saatler içinde hidrofobikliğe geri döner; bağlama/kaplama için zaman penceresi.",
                     [P("th_min", "Plazma sonrası açı", 5.0, "°", group="Yüzey"), P("th_sat", "Doymuş açı", 60.0, "°", group="Yüzey"),
                      P("tau", "Geri dönüş süresi", 4.0, "saat", group="Model", tip="PDMS: ~dakikalar–saatler (düşük molekül ağırlıklı zincir göçü); SiO2: günler"),
                      P("duration", "Süre", 24 * 3600.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 600.0, "s", group="Zamanlama")],
                     [Ch("theta", "Su temas açısı", "°")], _recovery,
                     analyze=lambda d, p: f"θ < 20° kalma süresi ≈ {d['t'][np.argmax(d['theta'] > 20)] / 3600 if np.any(d['theta'] > 20) else float('nan'):.1f} saat → PDMS–cam bağlama veya kaplamayı bu pencerede yapın.",
                     plot_y=["theta"])

register(Instrument(
    key="plasma_cleaner", name="O2 Plazma Temizleyici", icon="🫧", categories=["fabrikasyon", "destek"],
    models="Harrick PDC-32G, Diener Zepto/Femto, Henniker HPT-100, PIE Scientific Tergeo",
    summary="Küçük, düşük güçlü RF plazma: numune ve alt tabaka yüzey temizliği, hidrofilikleştirme, PDMS bağlama, descum, AFM/SEM numune ve uç temizliği.",
    physics=r"""
# Plazma Temizleyici — Fizik
Düşük basınçta (0.1–1 mbar) RF (13.56 MHz veya 40 kHz) kapasitif/indüktif plazma. O2 plazmasında atomik O, O3, uyarılmış O2 ve UV fotonlar organik bağları kırar:
CxHy + O → CO, CO2, H2O (uçucu). Yüzeyde –OH, –COOH grupları oluşur → yüzey enerjisi artar (su temas açısı < 10°).
**Ar plazma**: fiziksel (iyon) temizlik, oksitlemez — metaller ve 2B malzemeler (dikkatli) için. **H2/Ar**: indirgeyici, oksitleri giderir.
**Hidrofobik geri dönüş**: polimerlerde düşük molekül ağırlıklı zincirler yüzeye göç eder; aktivasyon saatler içinde kaybolur.
Asher'dan farkı: düşük güç ve kısa süre (temizlik), asher ise rezist hacmini kaldırır (µm/dk).
""",
    components=[("Cam/kuvars hazne + RF bobin veya elektrotlar", "Plazma bölgesi."), ("RF güç kaynağı (Low/Med/High)", "Güç ayarı."), ("Rotary/kuru pompa", "~0.1 mbar."),
                ("Gaz girişi (iğne vana, O2/Ar/hava)", "Basınç ve kimya.")],
    manual="1. Numuneyi yerleştirin, kapağı kapatın, pompalayın (~0.1 mbar). 2. Gazı açın, basıncı ayarlayın (0.3–0.8 mbar). 3. RF'yi açın (mor/pembe ışıma: O2, mavi-mor: Ar). 4. Süre (temizlik 1–5 dk; grafen yakınında ASLA uzun O2). 5. RF kapat, havalandır.",
    troubleshooting=[("Plazma tutuşmuyor/titreşiyor", "Basınç çok düşük/yüksek.", "Basıncı 0.3–1 mbar arasına getirin."), ("Yüzey hâlâ hidrofobik", "Süre/güç az, yüzey silikon kirli.", "Süre/güç artır; ön çözücü temizliği."),
                     ("2B malzeme kayboldu", "O2 plazma aşındırdı.", "Ar veya H2/Ar plazma; çok kısa süre ve düşük güç.")],
    limits=["Güç ~10–100 W; numune boyutu hazneyle sınırlı.", "Metal ve 2B malzemelere O2 zararlı."],
    safety=["UV ışıma: pencereye uzun süre bakmayın.", "Ozon oluşumu; pompa egzozunu dışarı verin."], references=["Harrick Plasma uygulama notları"],
    measurements=[pclean, recov]))
