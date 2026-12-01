"""Aşındırma, proses ve paketleme: RIE/ICP, iyon demeti aşındırma (IBE + SIMS), RTA/tavlama fırını, wire bonder, dicing saw."""
import math

import numpy as np
from scipy import signal

from ..core.model import Instrument, Measurement, P, Ch
from ..core.registry import register
from ..core import physics as ph
from .common import p_noise, p_points, linfit, time_process

# =============================================================================
# RIE / ICP-RIE
# =============================================================================
ETCH = {  # film: (n @ 670 nm, oran ölçeği nm/dk @ referans, gaz)
    "SiO2 (CHF3/Ar)": (1.457, 30.0, "CHF3/Ar"), "Si3N4 (CF4/O2)": (2.0, 50.0, "CF4/O2"), "Si (SF6/O2 kriyo)": (3.8, 400.0, "SF6/O2"),
    "Si (Bosch DRIE)": (3.8, 3000.0, "SF6 / C4F8"), "Fotorezist (O2 aşındırma/ashing)": (1.62, 300.0, "O2"),
    "PMMA (O2)": (1.49, 200.0, "O2"), "Nb (SF6)": (2.5, 80.0, "SF6"), "Al (Cl2/BCl3)": (1.4, 150.0, "Cl2/BCl3"), "Graphene/hBN (O2/CHF3)": (1.8, 20.0, "CHF3/O2")}


def _rie(t, p, ctx):
    n_f, r0, gas = ETCH[p["film"]]
    rate = r0 * (p["Prf"] / 100) ** 0.6 * ((p["Picp"] + 300) / 300) ** 0.7 * (10 / max(p["P"], 0.5)) ** 0.2  # nm/dk
    st = ctx["state"]
    st.setdefault("d", p["d0"])
    st["d"] = max(st["d"] - rate / 60 * p["dt"] * (1 + ph.noise(ctx, 0.005)), 0.0)
    n_sub = 3.85 + 0.016j
    R = ph.thin_film_reflectance(p["lam"], n_f, st["d"], n_sub) if st["d"] > 0 else abs((1 - n_sub) / (1 + n_sub)) ** 2
    Vdc = -1.2 * p["Prf"] ** 0.75 / (1 + p["Picp"] / 1000)
    oes = 1.0 if st["d"] > 0 else 0.25  # ürün (ör. CO/SiF) emisyon şiddeti bitince düşer
    return {"d": st["d"], "R": R + ph.noise(ctx, 0.002), "Vdc": Vdc, "OES": oes + ph.noise(ctx, 0.01), "rate": rate}


def _rie_an(d, p):
    t, R = d["t"], d["R"]
    n_f = ETCH[p["film"]][0]
    on = d["d"] > 0
    out = []
    if on.sum() > 30:
        y = R[on] - np.mean(R[on])
        pk, _ = signal.find_peaks(np.convolve(y, np.ones(5) / 5, "same"), distance=5, prominence=0.3 * np.ptp(y))
        if len(pk) > 1:
            T = np.median(np.diff(t[on][pk]))
            er = p["lam"] / (2 * n_f) / T * 60
            out.append(f"İnterferometrik periyot T = {T:.1f} s → aşındırma oranı = λ/(2nT) = {er:.2f} nm/dk (model {np.mean(d['rate']):.2f})")
    k = np.where(d["OES"] < 0.6)[0]
    if len(k):
        out.append(f"Bitiş noktası (OES düşüşü / yansıma düzleşmesi) t ≈ {t[k[0]]:.1f} s; %10–20 aşırı aşındırma (overetch) önerilir.")
    out.append(f"DC self-bias ≈ {np.mean(d['Vdc']):.0f} V → iyon enerjisi ≈ |V_dc| + V_plazma. ICP gücü yoğunluğu, RF gücü iyon enerjisini ayrı ayrı ayarlar.")
    return "\n".join(out)


rie_etch = time_process(
    "etch", "Aşındırma + lazer interferometrik bitiş noktası",
    "Şeffaf film aşındırılırken 670 nm lazer yansıması λ/(2n) kalınlık başına bir salınım yapar; film bitince sinyal düzleşir. OES ürün çizgisi de izlenir.",
    [P("film", "Film / reçete", list(ETCH)[0], choices=list(ETCH), group="Reçete"), P("d0", "Başlangıç film kalınlığı", 800.0, "nm", group="Numune"),
     P("Prf", "RF (bias) gücü", 100.0, "W", min=0, max=600, group="Plazma"), P("Picp", "ICP gücü (0 = kapasitif RIE)", 0.0, "W", min=0, max=3000, group="Plazma"),
     P("P", "Basınç", 10.0, "mTorr", min=0.5, max=500, group="Gaz"), P("Tchuck", "Elektrot sıcaklığı", 20.0, "°C", min=-120, max=80, group="Gaz"),
     P("lam", "Bitiş noktası lazeri", 670.0, "nm", group="Bitiş noktası"),
     P("duration", "Süre", 1900.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 2.0, "s", group="Zamanlama")],
    [Ch("d", "Kalan film", "nm"), Ch("R", "Yansıma", ""), Ch("Vdc", "DC bias", "V"), Ch("OES", "OES ürün çizgisi", "a.u."), Ch("rate", "Oran", "nm/dk")],
    _rie, analyze=_rie_an, plot_y=["R"])


def _rie_pow(P_, p, ctx):
    r_film = ETCH[p["film"]][1] * (P_ / 100) ** 0.6
    r_mask = p["mask_rate"] * (P_ / 100) ** 1.0
    return {"rate": r_film * (1 + ph.noise(ctx, 0.01)), "sel": r_film / r_mask, "Vdc": -1.2 * P_ ** 0.75}


rie_pow = Measurement(
    "power_scan", "Oran ve seçicilik – RF gücü",
    "RF gücü arttıkça iyon enerjisi (V_dc) ve oran artar; maske aşınması daha hızlı arttığı için seçicilik düşer.",
    [P("P0", "Min. güç", 25.0, "W", group="Tarama"), P("P1", "Maks. güç", 300.0, "W", group="Tarama"), p_points(12, 100),
     P("film", "Film", list(ETCH)[0], choices=list(ETCH), group="Reçete"), P("mask_rate", "Maske (rezist) oranı @100 W", 25.0, "nm/dk", group="Reçete")],
    Ch("Prf", "RF gücü", "W"), [Ch("rate", "Film oranı", "nm/dk"), Ch("sel", "Seçicilik film/maske", ""), Ch("Vdc", "DC bias", "V")],
    lambda p: np.linspace(p["P0"], p["P1"], int(p["points"])), _rie_pow, None,
    lambda d, p: f"Seçicilik {d['sel'][0]:.2f} → {d['sel'][-1]:.2f}. Yüksek anizotropi için düşük basınç + orta bias; yüksek seçicilik için düşük bias + yüksek ICP.",
    plot_y=["rate", "sel"], kind="test")

register(Instrument(
    key="rie", name="RIE / ICP-RIE Plazma Aşındırma (+ O₂ plazma asher)", icon="🔥", categories=["fabrikasyon"],
    models="Oxford Instruments PlasmaPro 80 RIE / 100 Cobra ICP, SAMCO RIE-10NR, SPTS Rapier (DRIE), Diener/PVA TePla O2 asher",
    summary="Reaktif iyon aşındırma: kimyasal radikaller + yönlü iyon bombardımanı ile anizotropik desen aktarımı (dielektrikler, Si, metaller, rezist); bitiş noktası tespiti.",
    physics=r"""
# RIE / ICP — Fizik

## 1. Plazma ve kılıf
13.56 MHz kapasitif (CCP) elektrot: elektronlar kütleleri küçük olduğundan RF alanını izler → küçük elektrotta (numune) **negatif DC self-bias** oluşur.
Kılıftan geçen iyonlar ~|V_dc| + V_p enerjisiyle numuneye dik çarpar → **anizotropi**. İyon akısı ve enerjisi CCP'de birbirine bağlıdır.
**ICP**: indüktif bobin yüksek yoğunluklu plazma (10¹¹–10¹² cm⁻³) üretir; numune elektrodundaki ayrı RF bias iyon enerjisini bağımsız ayarlar → yüksek oran + düşük hasar.

## 2. Aşındırma mekanizmaları
- **Kimyasal (izotrop)**: radikal (F, Cl, O) + yüzey → uçucu ürün (SiF4, CO2). Seçici ama yönsüz.
- **Fiziksel (püskürtme)**: yönlü ama seçicilik düşük.
- **İyon destekli (sinerji)**: Coburn–Winters deneyi: Ar⁺ + XeF2 birlikte, ayrı ayrı toplamından ~10 kat hızlı.
- **Yan duvar pasivasyonu**: florokarbon (CHF3, C4F8) polimer yan duvarları korur; **Bosch prosesi** (SF6 aşındırma / C4F8 pasivasyon döngüleri) → yüksek en-boy oranı (scalloping); **kriyojenik Si** (−110 °C SF6/O2) düzgün yan duvar.
- **Seçicilik** S = oran_film/oran_maske; **yükleme (loading)** etkisi: açık alan arttıkça oran düşer; **ARDE**: dar açıklıklarda oran düşer.

## 3. Bitiş noktası tespiti
- **Lazer interferometri**: şeffaf filmde yansıma, kalınlık λ/(2n) azaldıkça bir periyot salınır → oran = λ/(2n·T). Film bitince sinyal düzleşir.
- **OES (optik emisyon)**: ürün/reaktan çizgileri (CO 483 nm, F 704 nm, SiF 440 nm) arayüzde değişir.
- **SIMS** (IBE'de) — kütle spektrometresiyle tabaka tanıma.

## 4. O2 plazma (ashing/descum)
O radikalleri organik rezisti CO/CO2/H2O'ya dönüştürür; downstream (uzak) plazma ile iyon hasarı az. Descum: geliştirme sonrası ince rezist artıklarını temizler (~10–30 s).
""",
    components=[("Proses odası + alt elektrot (soğutmalı/He arka soğutma)", "Numune sıcaklığı seçicilik ve profil için kritik."),
                ("RF jeneratör (13.56 MHz) + eşleştirme", "Bias gücü, DC self-bias ölçümü."), ("ICP kaynağı (2 MHz) + seramik pencere", "Yüksek yoğunluklu plazma."),
                ("Gaz kutusu + MFC'ler (CHF3, CF4, SF6, O2, Ar, Cl2, BCl3, C4F8)", "Reçeteye göre gazlar."), ("Turbo pompa + throttle valf", "Düşük basınç kontrolü."),
                ("Lazer interferometre / OES", "Bitiş noktası."), ("Load-lock", "Oda temizliği ve tekrarlanabilirlik."), ("Scrubber/egzoz arıtma", "Toksik/aşındırıcı yan ürünler.")],
    manual="1. Odayı reçeteye göre koşullandırın (seasoning; boş numune ile 5–10 dk). 2. Numuneyi taşıyıcı wafer'a (gres/termal pasta ile) yerleştirin. 3. Load-lock → oda. 4. Gaz akışı ve basınç oturma → plazma. 5. Bitiş noktasını izleyin; %10–20 aşırı aşındırma. 6. Gerekirse O2 plazma ile rezist kaldırma. 7. Oda temizliği (O2 veya O2/SF6).",
    troubleshooting=[("Oran düşük/tekrarlanamaz", "Oda koşullanmamış, yükleme etkisi, kirli oda.", "Seasoning; aynı açık alan oranında çalışın; oda temizliği."),
                     ("Çimen (grass)/mikromaskeleme", "Maskeden püsküren metal, polimer birikimi.", "Daha az bias, farklı maske (rezist/SiO2), O2 ekleme."),
                     ("Profil eğimli/undercut", "Pasivasyon az/çok, sıcaklık.", "Gaz oranını ayarlayın (C4F8/SF6), elektrot sıcaklığı."),
                     ("Plazma tutuşmuyor", "Basınç/eşleştirme.", "Basıncı geçici artırın, matching'i manuel ayarlayın.")],
    limits=["RF ~≤ 600 W, ICP ~≤ 3 kW.", "Basınç ~1–500 mTorr.", "Elektrot sıcaklığı −150…+80 °C (sisteme bağlı)."],
    safety=["Toksik/aşındırıcı gazlar (Cl2, BCl3, HBr): gaz dedektörleri, sızıntı alarmı; numune çıkarırken HCl oluşumu (Cl kimyası sonrası N2 purge).",
            "RF ve yüksek gerilim.", "Florlu yan ürünler (HF) bakımda: HF eldiveni ve kalsiyum glukonat jel hazır."],
    maintenance=["Oda temizliği ve kuvars/seramik parça değişimi.", "Pompa yağı/scrubber bakımı.", "Bitiş noktası lazer hizası."],
    references=["M. A. Lieberman & A. J. Lichtenberg, 'Principles of Plasma Discharges and Materials Processing'", "J. W. Coburn & H. F. Winters, J. Appl. Phys. 50, 3189 (1979)"],
    measurements=[rie_etch, rie_pow],
))


# =============================================================================
# İyon demeti aşındırma (IBE) + SIMS bitiş noktası
# =============================================================================
IBE_RATE = {"Ta": 4.0, "Ru": 6.0, "Pt": 9.0, "CoFeB": 5.5, "Co": 6.0, "MgO": 1.5, "Cu": 10.0, "IrMn": 7.0, "Au": 14.0, "Ti": 3.0, "SiO2": 3.5, "Si": 4.0,
            "Al2O3": 1.2, "NiFe": 5.5, "W": 3.5}
SIMS_ION = {"Ta": "Ta⁺", "Ru": "Ru⁺", "Pt": "Pt⁺", "CoFeB": "Co⁺/Fe⁺/B⁺", "Co": "Co⁺", "MgO": "Mg⁺", "Cu": "Cu⁺", "IrMn": "Mn⁺", "Au": "Au⁺",
            "Ti": "Ti⁺", "SiO2": "Si⁺", "Si": "Si⁺", "Al2O3": "Al⁺", "NiFe": "Ni⁺", "W": "W⁺"}


def _stack(s):
    out = []
    for part in s.split("/"):
        part = part.strip()
        if not part:
            continue
        bits = part.split()
        mat, t = bits[0], float(bits[1]) if len(bits) > 1 else 5.0
        if mat in IBE_RATE:
            out.append((mat, t))
    return out


def _ibe_setup(p, ctx):
    ctx["state"]["stack"] = _stack(p["stack"])


def _ibe(t, p, ctx):
    stack = ctx["state"]["stack"]
    ang = math.radians(p["angle"])
    f_ang = (1 / max(math.cos(ang), 0.2)) ** 1.6 * math.exp(-1.6 * (1 / max(math.cos(ang), 0.2) - 1) * math.cos(1.2) * 0.5) if p["angle"] < 80 else 0.2
    f_ang = min(f_ang, 2.5)
    scale = (p["Vb"] / 300) ** 0.8 * (p["Jb"] / 0.5) * f_ang
    rem, z = t, 0.0
    cur = stack[-1][0] if stack else "Si"
    for mat, thk in stack:
        r = IBE_RATE[mat] * scale / 60  # nm/s
        tl = thk / r
        if rem <= tl:
            z += rem * r
            cur = mat
            break
        rem -= tl
        z += thk
    else:
        cur = "Si"
        z += rem * IBE_RATE["Si"] * scale / 60
    out = {"depth": z}
    for mat in {m for m, _ in stack} | {"Si"}:
        base = 1e5 if mat == cur else 50.0
        w = 1.0 if mat == cur else 0.0
        out[f"sims_{mat}"] = base * (1 + ph.noise(ctx, 0.05)) * (w + 0.0005)
    out["layer"] = float([m for m, _ in stack].index(cur)) if cur in [m for m, _ in stack] else float(len(stack))
    return out


def _ibe_an(d, p):
    stack = _stack(p["stack"])
    t, L = d["t"], d["layer"]
    out = []
    edges = np.where(np.diff(L) != 0)[0]
    for e in edges:
        a, b = int(L[e]), int(L[e + 1])
        na = stack[a][0] if a < len(stack) else "Si"
        nb = stack[b][0] if b < len(stack) else "Si (alt tabaka)"
        out.append(f"  t = {t[e]:6.1f} s, derinlik {d['depth'][e]:.2f} nm : {na} → {nb}")
    return ("SIMS ile tespit edilen arayüzler:\n" + "\n".join(out) +
            "\nMTJ sütunu: genellikle MgO bariyerinde veya hemen altında durulur (yan duvar yeniden birikimi kısa devreye yol açar). "
            "Eğik (ör. 45°/70°) iki aşamalı aşındırma ile yan duvar redeposition'ı temizleyin.")


ibe = Measurement(
    "mill", "İyon demeti aşındırma + SIMS bitiş noktası",
    "Ar⁺ geniş iyon demeti ile çok katmanlı yığın aşındırılır; ikincil iyon kütle spektrometresi her katmanın elementini gerçek zamanlı gösterir.",
    [P("stack", "Yığın (üstten: malzeme kalınlık_nm / ...)", "Ta 5 / Ru 10 / Ta 5 / CoFeB 1.5 / MgO 1.2 / CoFeB 1 / Ta 5 / Ru 20", group="Numune"),
     P("Vb", "Demet gerilimi", 300.0, "V", min=50, max=1000, group="Demet"), P("Jb", "Demet akım yoğunluğu", 0.5, "mA/cm²", group="Demet"),
     P("angle", "Geliş açısı (normalden)", 10.0, "°", min=0, max=85, group="Demet", tip="Düşük açı: hızlı ve dikey; yüksek açı (60–75°): yan duvar temizliği."),
     P("rot", "Numune dönmesi", 10.0, "rpm", group="Demet"), P("duration", "Süre", 900.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 1.0, "s", group="Zamanlama")],
    Ch("t", "Zaman", "s"),
    [Ch("depth", "Derinlik", "nm"), Ch("layer", "Katman indeksi", "")] + [Ch(f"sims_{m}", f"SIMS {SIMS_ION[m]}", "sayım/s") for m in IBE_RATE],
    lambda p: np.arange(0, p["duration"], p["dt"]), _ibe, _ibe_setup, _ibe_an,
    plot_y=["sims_Ta", "sims_Ru", "sims_CoFeB", "sims_MgO"], kind="proses", logy=True, point_delay=0.002)

register(Instrument(
    key="ibe", name="İyon Demeti Aşındırma (IBE / ion mill) + SIMS", icon="🧨", categories=["fabrikasyon"],
    models="Scia Mill 150, Intlvac Nanoquest, Veeco Nexus IBE, Oxford Ionfab 300; Hiden SIMS bitiş noktası",
    summary="Nötrleştirilmiş Ar⁺ geniş demeti ile fiziksel (seçici olmayan) aşındırma: manyetik çok katmanlılar, MTJ/spin-valf sütunları, uçucu olmayan metaller (Pt, Co, Fe, Ir).",
    physics=r"""
# IBE — Fizik
Izgaralı iyon kaynağı (Kaufman veya RF-ICP): plazmadan iyonlar ekran/hızlandırıcı ızgara ile 100–1000 eV'a hızlandırılır; **nötrleştirici** (elektron kaynağı) uzay yükünü ve yüklenmeyi önler.
Aşındırma tamamen fizikseldir: oran ∝ J·Y(E,θ)·M/ρ. Y(θ) Yamamura formülüyle ~1/cos^f θ artar, ~60–70°'de maksimum, sonra yansıma nedeniyle hızla düşer.
**Yan duvar yeniden birikimi (redeposition)**: püsküren metal sütun yan duvarına yapışır → MTJ'de kısa devre. Çözüm: çok açılı aşındırma, yüksek açıda temizleme, numune dönmesi.
**SIMS bitiş noktası**: püsküren parçacıkların ~%1'i iyondur; kuadrupol kütle spektrometresi element sinyalini izler → sub-nm hassasiyetle katman tanıma (ör. MgO bariyerinde durma).
Oran seçicilik farkları küçüktür (malzemeler arası 1–10 kat) → kalın sert maske (Ta, W, C, SiO2) veya kalın rezist kullanılır; rezist ısınmaya karşı numune He arka soğutma.
""",
    components=[("Izgaralı iyon kaynağı (RF/ICP veya Kaufman)", "Demet akımı ve enerjisi bağımsız kontrol."), ("Nötrleştirici (PBN / filaman)", "Yük dengeleme."),
                ("Eğilebilir/dönebilir numune tablası + He arka soğutma", "Açı ve homojenlik; rezist yanmasını önler."),
                ("SIMS kütle spektrometresi", "Bitiş noktası."), ("Cryo/turbo pompa", "Düşük basınç (~10⁻⁴ Torr işlemde)."), ("Shutter", "Demet stabilizasyonu sırasında numuneyi korur.")],
    manual="1. Numuneyi termal pasta ile taşıyıcıya yapıştırın. 2. Pompalama; kaynak ve nötrleştiriciyi başlatın, demeti shutter kapalıyken stabilize edin. 3. Açı ve dönmeyi ayarlayın. 4. Shutter aç; SIMS sinyallerini izleyin. 5. Hedef katmanda durun; yüksek açılı temizlik adımı. 6. Soğuma ve çıkarma.",
    troubleshooting=[("Sütun kenarları kısa devre (MTJ)", "Yeniden birikim.", "Eğik aşındırma adımı; daha ince sert maske."), ("Rezist yanmış/sertleşmiş", "Isınma.", "He soğutma, darbeli aşındırma, düşük J."),
                     ("Homojensizlik", "Demet profili, dönme kapalı.", "Dönmeyi açın, demet homojenliği kalibrasyonu."), ("SIMS sinyali yok", "Kütle ayarı, kaynak kirliliği.", "Kütle kalibrasyonu; bilinen katmanla test.")],
    limits=["Demet enerjisi 50–1000 eV; akım yoğunluğu ~0.1–1 mA/cm².", "Oranlar ~1–20 nm/dk.", "Wafer boyutu sisteme göre 4–8 inç."],
    safety=["Yüksek gerilim ızgaraları.", "Manyetik ve toksik metal tozları bakımda (Co, Ni): maske ve eldiven."],
    references=["Y. Yamamura et al., Radiat. Eff. 80, 57 (1984)", "Scia Systems / Hiden Analytical uygulama notları"],
    measurements=[ibe],
))


# =============================================================================
# RTA / tavlama fırını
# =============================================================================
def _rta(t, p, ctx):
    st = ctx["state"]
    if "T" not in st:
        st.update(T=25.0, i=0.0, pe=0.0, L=0.0)
    if t < (p["Tset"] - 25) / p["ramp"]:
        sp = 25 + p["ramp"] * t
    elif t < (p["Tset"] - 25) / p["ramp"] + p["hold"]:
        sp = p["Tset"]
    else:
        sp = 25.0
    e_ = sp - st["T"]
    st["i"] += e_ * p["dt"]
    u = p["Kp"] * e_ + p["Ki"] * st["i"] + p["Kd"] * (e_ - st["pe"]) / p["dt"]
    st["pe"] = e_
    u = min(max(u, 0), 100)
    Tk = st["T"] + 273.15
    heat = u / 100 * p["Pmax"] - p["eps"] * 5.67e-8 * 1e-2 * (Tk**4 - 298**4) - 0.5 * (st["T"] - 25)
    st["T"] += heat / p["C"] * p["dt"] + ph.noise(ctx, 0.05)
    D = p["D0"] * math.exp(-p["Ea"] * ph.e / (ph.kB * (st["T"] + 273.15)))  # cm²/s
    st["L"] = math.sqrt(st["L"] ** 2 + 2 * D * p["dt"])
    return {"T": st["T"], "Tset": sp, "lamp": u, "Ldiff": st["L"] * 1e7}


rta_run = time_process(
    "anneal", "Tavlama profili (rampa–bekleme–soğuma) + difüzyon uzunluğu",
    "Halojen lamba gücü PID ile kontrol edilir; sıcaklık profiline göre birikimli difüzyon uzunluğu L = √(2∫D dt), D = D0 exp(−Ea/kT).",
    [P("Tset", "Hedef sıcaklık", 400.0, "°C", min=50, max=1200, group="Reçete"), P("ramp", "Rampa hızı", 20.0, "°C/s", min=0.1, max=150, group="Reçete"),
     P("hold", "Bekleme süresi", 60.0, "s", group="Reçete"), P("atm", "Atmosfer", "N2", choices=["N2", "Ar", "Forming gas (N2/H2 %5)", "O2", "Vakum"], group="Reçete"),
     P("Hann", "Manyetik alan tavlaması", 0.0, "T", min=0, max=1, group="Reçete", tip="MTJ'lerde exchange bias yönü için alan altında tavlama"),
     P("Kp", "P", 2.0, "%/K", group="PID"), P("Ki", "I", 0.15, "%/(K·s)", group="PID"), P("Kd", "D", 0.5, "", group="PID"),
     P("Pmax", "Lamba gücü", 4000.0, "W", group="Termal model"), P("C", "Isı sığası (wafer+tutucu)", 20.0, "J/K", group="Termal model"),
     P("eps", "Emisivite", 0.6, "", group="Termal model"), P("D0", "Difüzyon ön çarpanı D0", 0.1, "cm²/s", group="Difüzyon"),
     P("Ea", "Aktivasyon enerjisi", 2.0, "eV", group="Difüzyon", tip="Örn. B/MgO, Mn/MgO, metal arayüz karışımı için 1.5–3 eV"),
     P("duration", "Toplam süre", 200.0, "s", group="Zamanlama"), P("dt", "Örnekleme", 0.1, "s", group="Zamanlama")],
    [Ch("T", "Wafer sıcaklığı", "°C"), Ch("Tset", "Set değeri", "°C"), Ch("lamp", "Lamba gücü", "%"), Ch("Ldiff", "Difüzyon uzunluğu", "nm")],
    _rta, analyze=lambda d, p: (f"Maks. sıcaklık = {np.max(d['T']):.1f} °C (aşma {np.max(d['T']) - p['Tset']:.1f} K); difüzyon uzunluğu = {d['Ldiff'][-1]:.3f} nm\n"
                                 "Termokupl yerine pirometre kullanılıyorsa emisivite kalibrasyonu şart; ince filmler emisiviteyi değiştirir."),
    plot_y=["T", "Tset"])

register(Instrument(
    key="rta", name="RTA / Tavlama Fırını (alan altında tavlama dahil)", icon="🌡️", categories=["fabrikasyon"],
    models="AnnealSys AS-One, Allwin21 AW610, MTI tüp fırın, Jipelec JetFirst; vakum + manyetik alan tavlama fırınları (MTJ için)",
    summary="Hızlı ısıl işlem: kontak alaşımlama (ohmik kontak), kristallenme (CoFeB/MgO), dopant aktivasyonu, exchange bias ayarı, oksidasyon.",
    physics=r"""
# Tavlama — Fizik
- **Difüzyon**: Fick yasaları; D = D0 exp(−Ea/kT). Karakteristik mesafe L = √(2Dt) (1B). RTA kısa süre + yüksek T ile istenen süreci (aktivasyon) sağlayıp istenmeyen difüzyonu (arayüz karışımı) sınırlar.
- **Kristallenme**: CoFeB/MgO/CoFeB MTJ'de amorf CoFeB, MgO(001) şablonunda bcc'ye kristallenir (~300–400 °C), B ayrışır → TMR %200+ (Δ1 bant simetri filtrelemesi).
- **Exchange bias**: AF (IrMn, PtMn) Néel sıcaklığı üstü (veya bloklanma T'si) ısıtılıp alan altında soğutulursa AF/FM arayüzünde tek yönlü anizotropi oluşur.
- **Silisit/ohmik kontak**: Ni/Si → NiSi (~400–600 °C); GaAs üzerinde Ni/Ge/Au alaşımlama.
- **Sıcaklık ölçümü**: termokupl (temas) veya pirometre (emisiviteye bağlı; ince film kaplama emisiviteyi değiştirir → hata).
- **Radyatif ısı denklemi**: C dT/dt = P_lamba·a − εσA(T⁴ − T0⁴) − konveksiyon. Yüksek T'de radyasyon baskın → PID kazançları sıcaklığa göre değişmeli (gain scheduling).
""",
    components=[("Halojen lamba dizisi / rezistif ısıtıcı", "Yüksek ısıtma hızı (~100 °C/s)."), ("Kuvars oda", "IR geçirgen, temiz."), ("Termokupl / pirometre", "Sıcaklık geri beslemesi."),
                ("Gaz kontrolü (N2, Ar, forming gas, O2)", "Oksidasyonu önleme veya kontrollü oksidasyon."), ("Vakum pompası", "Vakum tavlama."), ("Elektromıknatıs/kalıcı mıknatıs", "Alan tavlaması.")],
    manual="1. Numuneyi Si taşıyıcı wafer üzerine yerleştirin. 2. Odayı gazla purge edin (O2'yi uzaklaştırmak için ≥ 3 döngü). 3. Reçete: rampa, bekleme, soğuma. 4. Çalıştır; profil izleme. 5. < 100 °C'ye soğumadan açmayın.",
    troubleshooting=[("Aşma (overshoot) büyük", "PID kazançları yüksek veya rampa hızlı.", "Kp/Ki ayarı; bekleme öncesi rampa yavaşlatma."), ("Numune oksitlendi", "Purge yetersiz, sızıntı.", "Daha uzun purge, forming gas."),
                     ("Sıcaklık okuma hatalı", "Pirometre emisivite hatası.", "Termokupllu kalibrasyon wafer'ı ile karşılaştırın.")],
    limits=["RTA: ≤ 1200 °C, ≤ 150 °C/s; tüp fırın: saatler, ≤ 1100 °C.", "Alan tavlaması: tipik ≤ 1 T, ≤ 500 °C (vakumda)."],
    safety=["Sıcak yüzeyler ve kuvars; forming gas H2 içerir (yanıcı): sızıntı kontrolü.", "Lamba yüksek akım."],
    references=["S. Parkin et al., Nat. Mater. 3, 862 (2004) — MgO MTJ", "R. B. Fair, 'Rapid Thermal Processing' (Academic Press)"],
    measurements=[rta_run],
))


# =============================================================================
# Wire bonder
# =============================================================================
def _wb(Pus, p, ctx):
    # bağ kalitesi: optimum ultrasonik enerji penceresi (güç × süre), kuvvet
    E = Pus * p["time"] / 1000
    Eopt = p["Eopt"] * (p["force"] / 25) ** -0.5 * (1.4 if p["pad"].startswith("Au") is False and p["wire"].startswith("Au") else 1.0)
    w = p["window"] * Eopt
    q = math.exp(-((E - Eopt) / w) ** 2)
    base = p["wire_strength"]
    pull = base * (0.15 + 0.85 * q)
    # hata modu: düşük enerji → kalkma (lift), yüksek → topuk kırılması (heel crack)
    if E < Eopt - 1.2 * w:
        mode = 1.0
        pull *= 0.4
    elif E > Eopt + 1.2 * w:
        mode = 3.0
        pull *= 0.6
    else:
        mode = 2.0
    pull *= 1 + ph.noise(ctx, 0.08)
    return {"pull": max(pull, 0), "mode": mode, "E": E}


def _wb_an(d, p):
    ok = d["pull"] >= p["spec"]
    good = d["Pus"][ok & (d["mode"] == 2)]
    msg = (f"MIL-STD-883 (yöntem 2011) asgari çekme kuvveti {p['spec']} g için kabul edilen güç penceresi: "
           f"{good.min():.0f}–{good.max():.0f} (ayar birimi)" if len(good) else "Spesifikasyonu sağlayan pencere bulunamadı — kuvvet/süreyi değiştirin.")
    return (msg + "\nHata modları: 1 = bağ kalkması (az enerji/kirli pad), 2 = tel kopması ortada (ideal), 3 = topuk (heel) kırılması (aşırı deformasyon).\n"
            "İdeal kama (wedge) deformasyonu: tel çapının 1.2–1.5 katı genişlik.")


wb = Measurement(
    "pull_scan", "Bağ parametre taraması + çekme (pull) testi",
    "Ultrasonik güç taranır; her ayarda bağlar yapılıp çekme testiyle kopma kuvveti ve hata modu kaydedilir.",
    [P("P0", "Min. US güç", 100.0, "ayar", group="Tarama"), P("P1", "Maks. US güç", 600.0, "ayar", group="Tarama"), p_points(26, 300),
     P("time", "US süresi", 50.0, "ms", min=5, max=500, group="Bağ"), P("force", "Bağ kuvveti", 25.0, "g", min=5, max=150, group="Bağ"),
     P("wire", "Tel", "Al-%1Si 25 µm (wedge)", choices=["Al-%1Si 25 µm (wedge)", "Au 25 µm (ball/wedge)", "Au 17.5 µm", "Al 33 µm"], group="Tel"),
     P("pad", "Pad metali", "Au (Ti/Au)", choices=["Au (Ti/Au)", "Al", "Cu", "Nb (süperiletken)", "Pt"], group="Numune"),
     P("Tstage", "Tabla sıcaklığı", 25.0, "°C", min=25, max=200, group="Bağ", tip="Au ball bond termosonik: 120–150 °C."),
     P("Eopt", "Optimum US enerjisi", 17.5, "ayar·s", group="Model"), P("window", "Proses penceresi genişliği", 0.25, "", group="Model"),
     P("wire_strength", "Tel kopma dayanımı", 14.0, "g", group="Model"), P("spec", "Asgari kabul", 3.0, "g", group="Model", tip="25 µm Al: ~3 g (MIL-STD-883)")],
    Ch("Pus", "Ultrasonik güç", "ayar"), [Ch("pull", "Çekme kuvveti", "g"), Ch("mode", "Hata modu (1/2/3)", ""), Ch("E", "US enerjisi", "ayar·s")],
    lambda p: np.linspace(p["P0"], p["P1"], int(p["points"])), _wb, None, _wb_an, plot_y=["pull"], kind="test")

register(Instrument(
    key="wirebonder", name="Wire Bonder (kama/top bağ)", icon="🧵", categories=["fabrikasyon"],
    models="West Bond 7476/7KE, TPT HB16/HB100, K&S 4523, F&S Bondtec 56xx; çekme test cihazı (Nordson DAGE 4000)",
    summary="Çip pedleri ile taşıyıcı/PCB arasında ultrasonik veya termosonik olarak Al/Au tel bağlantıları; kriyojenik ve RF ölçümler için numune hazırlığı.",
    physics=r"""
# Wire Bonding — Fizik
- **Ultrasonik kama (wedge) bağ (Al tel, oda T)**: 60–120 kHz piezo dönüştürücü kamayı tel boyunca titreştirir; bağ kuvveti altında sürtünme oksidi kırar, plastik deformasyon ve ara-yüzey difüzyonu ile **katı hal metalürjik bağ** oluşur (erime yok).
- **Termosonik top (ball) bağ (Au tel)**: elektronik alev söndürme (EFO) ark ile tel ucunda top oluşturulur; ısıtılmış tablada (120–200 °C) ultrasonik + kuvvetle ilk bağ (top), sonra kama ile ikinci bağ.
- **Proses penceresi**: ultrasonik enerji (güç × süre) ve kuvvet. Az enerji → yetersiz bağ (lift-off); fazla → aşırı deformasyon, topuk zayıflaması, pad krateri (alt katmanların çatlaması).
- **İntermetalik**: Au–Al (mor veba, Au5Al2/AuAl2) ve Kirkendall boşlukları → yüksek T'de bağ zayıflar. Au tel/Au pad veya Al tel/Al pad tercih edilir.
- **Kriyojenik**: termal büzülme farkları bağları zorlar; döngü (loop) yeterince gevşek olmalı. Süperiletken Nb/Al pedlerde oksit tabakası (Nb2O5) bağı zorlaştırır → Au kaplama veya Ar plazma temizliği.
- **Test**: çekme (pull) testi — kanca döngünün ortasından çeker; kopma kuvveti ve yeri (hata modu) kaydedilir. Top bağ için kesme (shear) testi.
""",
    components=[("Ultrasonik dönüştürücü (transducer) + horn", "60–120 kHz titreşim; empedans takibi."), ("Kama (wedge) / kapiler", "Tel çapına ve bağ tipine uygun uç; aşınma kontrolü."),
                ("Tel makarası + tel kelepçesi (clamp)", "Tel besleme ve kopartma."), ("EFO (top oluşturma)", "Au top bağ için ark."),
                ("Isıtmalı numune tablası", "Termosonik bağ."), ("Mikroskop + aydınlatma", "Hizalama."), ("Z hareketi ve kuvvet kontrolü", "Arama yüksekliği, bağ kuvveti.")],
    manual=r"""
# Wire Bonder — Kullanım
1. ESD bilekliği takın; numune/çip taşıyıcıyı topraklı tablaya sabitleyin (vakum veya kelepçe — titreşimi engellemek kritik).
2. Pad'leri temizleyin (O2/Ar plazma, 30–60 s) — en sık başarısızlık nedeni kirli pad'dir.
3. Tel tipine göre parametreler: ilk/ikinci bağ için ayrı güç, süre, kuvvet; döngü yüksekliği ve kuyruk (tail) uzunluğu.
4. Test pedinde birkaç bağ + çekme testi (bu arayüz: *Bağ parametre taraması*) → pencere seçimi.
5. Bağları yapın; uzunlukları kısa ve döngüleri düzenli tutun (RF için kısa, çoklu paralel bağ → düşük endüktans ~1 nH/mm).
6. Bitince numune pinlerini kısa devre fişiyle koruyun.
""",
    troubleshooting=[("Bağ yapışmıyor (lift-off)", "Kirli/oksitli pad, düşük enerji, titreşen numune, aşınmış kama.", "Plazma temizliği; numuneyi sabitleyin; gücü/süreyi artırın; kamayı değiştirin."),
                     ("Topuk kırılması", "Aşırı enerji/deformasyon, keskin döngü.", "Gücü azaltın; döngü parametreleri."),
                     ("Pad krateri/çatlak", "Aşırı kuvvet, kırılgan alt katman.", "Kuvveti ve gücü düşürün; pad altı yapıyı güçlendirin."),
                     ("Kuyruk (tail) tutarsız", "Kelepçe ayarı, tel yolu kirli.", "Clamp kuvveti/tel yolunu temizleyin."),
                     ("Numune ESD hasarı", "Topraklama yok.", "Topraklı bileklik, iyonizer, kısa devre fişi.")],
    limits=["Tel çapı 17.5–75 µm (bonder tipine göre).", "Pad boyutu ≥ ~50×50 µm (25 µm tel için 60×60 µm önerilir).", "Tabla sıcaklığı ≤ ~250 °C."],
    safety=["Keskin kama/kapiler; EFO yüksek gerilim.", "Mikroskop altında uzun çalışmada ergonomi.", "ESD hassas numuneler."],
    maintenance=["Kama/kapiler değişimi (bağ sayısına göre).", "Transducer kalibrasyonu (empedans/güç).", "Kuvvet kalibrasyonu (gram ölçer)."],
    references=["G. G. Harman, 'Wire Bonding in Microelectronics', 3. baskı (McGraw-Hill, 2010)", "MIL-STD-883 Method 2011 (bond strength)"],
    measurements=[wb],
))


# =============================================================================
# Dicing saw
# =============================================================================
def _dice(v, p, ctx):
    chip = p["c0"] * (v / 5) ** 0.6 * (30000 / p["rpm"]) ** 0.5 * (p["grit"] / 4) ** 0.7 * (1 + ph.noise(ctx, 0.1))
    load = p["l0"] * v * p["depth"] / 100
    return {"chipping": chip, "load": load}


dice = Measurement(
    "chipping", "Kesim hızı – kenar kırılması (chipping)",
    "İlerleme hızı arttıkça arka/ön yüz kırıkları büyür; mil hızı ve elmas tane boyutu etkisi.",
    [P("v0", "Min. ilerleme", 1.0, "mm/s", group="Tarama"), P("v1", "Maks. ilerleme", 20.0, "mm/s", group="Tarama"), p_points(20),
     P("rpm", "Mil hızı", 30000.0, "rpm", min=10000, max=60000, group="Bıçak"), P("grit", "Elmas tane boyutu", 4.0, "µm", group="Bıçak"),
     P("depth", "Kesim derinliği", 550.0, "µm", group="Bıçak"), P("c0", "Kırık ölçeği", 8.0, "µm", group="Model"), P("l0", "Yük ölçeği", 0.02, "A", group="Model")],
    Ch("v", "İlerleme hızı", "mm/s"), [Ch("chipping", "Kenar kırığı", "µm"), Ch("load", "Mil yükü", "A")],
    lambda p: np.linspace(p["v0"], p["v1"], int(p["points"])), _dice, None,
    lambda d, p: f"Kırık < 10 µm için ilerleme ≤ {d['v'][np.where(d['chipping'] < 10)[0][-1]] if np.any(d['chipping'] < 10) else 0:.1f} mm/s",
    plot_y=["chipping"], kind="test")

register(Instrument(
    key="dicing", name="Dicing Saw (wafer kesme)", icon="🪚", categories=["fabrikasyon"],
    models="DISCO DAD3220/3350, ADT ProVectus 7100; lazer dicing (stealth)",
    summary="Elmas bıçakla wafer'ı çiplere kesme; koruyucu rezist ve UV bant ile.",
    physics=r"""
# Dicing — Fizik
Nikel matrisli elmas bıçak (kalınlık 15–50 µm) 20.000–60.000 rpm döner; kırılgan malzemede (Si, safir, GaAs) mikro-çatlak yayılımı ile malzeme kaldırılır.
Kenar kırığı (chipping) ilerleme hızı, tane boyutu ve bıçak açığa çıkması (exposure) ile artar. Soğutma suyu (DI + yüzey aktif) ısınmayı ve talaşı uzaklaştırır.
Safir/LiNbO3 gibi sert malzemelerde reçine bağlı bıçak ve düşük hız. **Stealth lazer dicing**: iç kısma odaklanan IR lazer modifiye katman oluşturur, bant genişletme ile ayrılır (kirsiz).
""",
    components=[("Hava yataklı mil", "Yüksek hız ve düşük salgı."), ("Elmas bıçak", "Malzemeye göre seçim."), ("Vakum chuck + UV/dicing bandı", "Wafer'ı tutar."),
                ("Hizalama kamerası", "Kesim yollarını hizalar."), ("Soğutma suyu", "Isı ve talaş.")],
    manual="1. Wafer'ı koruyucu rezistle kaplayın, banda yapıştırın. 2. Bıçak ölçümü (height setup). 3. Hizalama (θ ve kanal). 4. Kesim derinliği bandın içine ~30–50 µm. 5. Kesim; temizleme; UV ile bant serbest bırakma.",
    troubleshooting=[("Büyük kırıklar", "Hızlı ilerleme, aşınmış bıçak.", "İlerlemeyi azaltın; bıçak dressing/değişim."), ("Çipler bandtan kopuyor", "Bant yapışması zayıf, derin kesim.", "Uygun bant; derinliği ayarlayın.")],
    limits=["Kesim genişliği (kerf) ~20–60 µm.", "Wafer ≤ 8–12 inç."],
    safety=["Dönen bıçak: kapak kapalı çalışın.", "Talaş/toz (GaAs toksik)."],
    references=["DISCO Technical Review"],
    measurements=[dice],
))
