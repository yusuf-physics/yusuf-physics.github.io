"""2B raster haritalar: AFM topografi/KPFM/c-AFM, MFM, konfokal PL/Raman haritası, Kerr domen görüntüsü,
XRD ters uzay haritası (RSM) ve kutup şekli, SEM (SE/BSE) + EDX element haritası.

Her ölçüm mevcut cihazlara `registry.extend(...)` ile eklenir. x hızlı eksen (satır içi), y yavaş eksen (satır).
"""
import math

import numpy as np

from ..core.model import P, Ch
from ..core.registry import extend
from ..core import physics as ph
from .common import p_noise, p_raster, raster, grid, plane_level, radial_period


def _field(ctx, key, n=40, scale=1.0, seed_shift=0):
    """Rastgele ama ölçüm boyunca sabit, yumuşak 2B alan: rastgele düzlem dalgaların toplamı."""
    st = ctx["state"]
    if key not in st:
        r = np.random.default_rng(int(ctx["rng"].integers(1e9)) + seed_shift)
        k = r.uniform(0.3, 1.0, n) / scale * 2 * np.pi
        th = r.uniform(0, 2 * np.pi, n)
        st[key] = (k * np.cos(th), k * np.sin(th), r.uniform(0, 2 * np.pi, n), r.normal(0, 1, n) / math.sqrt(n))
    kx, ky, phs, a = st[key]

    def f(x, y):
        return float(np.sum(a * np.cos(kx * x + ky * y + phs)))
    return f


# =============================================================================
# AFM: topografi görüntüsü, KPFM, c-AFM
# =============================================================================
def _afm_img(x, p, ctx):
    y = ctx["y"]
    rough = _field(ctx, "r", 60, p["grain"])(x, y) * p["rq"] * 1.4
    z = rough + p["tilt_x"] * x + p["tilt_y"] * y
    cx, cy = (p["x0"] + p["x1"]) / 2, (p["y0"] + p["y1"]) / 2
    if p["feature"] == "Hall bar (basamak)":
        w = (p["x1"] - p["x0"]) * 0.18
        if abs(y - cy) < w / 2 or (abs(x - cx) < w / 2):
            z += p["h"]
    elif p["feature"] == "Nanodisk dizisi":
        per = (p["x1"] - p["x0"]) / 4
        dx, dy = (x - p["x0"]) % per - per / 2, (y - p["y0"]) % per - per / 2
        if math.hypot(dx, dy) < per * 0.3:
            z += p["h"]
    elif p["feature"] == "Atomik teraslar":
        z += p["h"] * math.floor((x * 0.8 + y * 0.6) / ((p["x1"] - p["x0"]) / 6))
    # satır ofseti (tarayıcı/geri besleme): her satırda küçük kayma
    row = ctx.get("row", 0)
    st = ctx["state"]
    st.setdefault("roff", {})
    if row not in st["roff"]:
        st["roff"][row] = ctx["rng"].normal(0, p["line_noise"])
    z += st["roff"][row] + ph.noise(ctx, p["znoise"])
    phase = 2.0 * (1 if z > p["h"] / 2 and p["feature"] != "Yok" else 0) + ph.noise(ctx, 0.1)
    return {"z": z, "phase": phase}


def _afm_img_an(d, p):
    Z = grid(d, p, "z")
    if Z.shape[0] < 2:
        return "En az iki satır gerekli."
    # satır düzeltme (her satırdan medyan çıkar) + düzlem
    Zl = Z - np.median(Z, axis=1, keepdims=True)
    Zp, c = plane_level(Z)
    flat = Zl if p["feature"] == "Yok" else Zp
    hist, edges = np.histogram(flat, bins=80)
    base = Zp[Zp < np.median(Zp)] if p["feature"] != "Yok" else Zp
    out = [f"Görüntü {Z.shape[1]}×{Z.shape[0]} piksel; düzlem eğimi = ({c[0]:.3f}, {c[1]:.3f}) nm/piksel",
           f"Alt tabaka bölgesi pürüzlülüğü: Rq = {np.std(base):.3f} nm, Ra = {np.mean(np.abs(base - base.mean())):.3f} nm  (model Rq ≈ {p['rq']} nm)",
           f"Tüm görüntü Rz (tepe–çukur) = {np.ptp(Zp):.2f} nm"]
    if p["feature"] != "Yok":
        lo, hi = np.percentile(Zp, [15, 85])
        out.append(f"Yükseklik histogramı iki tepeli: yapı yüksekliği ≈ {hi - lo:.2f} nm (model {p['h']} nm) — "
                   "basamak yüksekliğini histogram tepe aralığından ölçmek eğimden etkilenmez.")
    out.append("İşlem sırası önerisi (Gwyddion): satır hizalama (medyan) → düzlem çıkarma → yapı maskesi → pürüzlülük.")
    return "\n".join(out)


afm_img = raster(
    "image", "Topografi görüntüsü (2B) + faz",
    "Raster taramayla yükseklik ve faz haritası; düzlem/satır düzeltme, Rq/Ra, yapı yüksekliği histogramı.",
    p_raster(5.0, 5.0, 64) + [
        P("feature", "Yüzey yapısı", "Hall bar (basamak)", choices=["Yok", "Hall bar (basamak)", "Nanodisk dizisi", "Atomik teraslar"], group="Numune modeli"),
        P("h", "Yapı/basamak yüksekliği", 20.0, "nm", group="Numune modeli"),
        P("rq", "Pürüzlülük (RMS)", 0.4, "nm", group="Numune modeli"), P("grain", "Tane boyutu", 0.15, "µm", min=0.01, group="Numune modeli"),
        P("tilt_x", "Eğim x", 1.5, "nm/µm", group="Numune modeli"), P("tilt_y", "Eğim y", -0.8, "nm/µm", group="Numune modeli"),
        P("line_noise", "Satır ofseti gürültüsü", 0.2, "nm", group="Simülasyon"), P("znoise", "z gürültüsü", 0.05, "nm", group="Simülasyon")],
    Ch("x", "X", "µm"), Ch("y", "Y", "µm"), [Ch("z", "Yükseklik", "nm"), Ch("phase", "Faz", "°")], _afm_img, _afm_img_an, plot_y=["z"])


def _kpfm(x, p, ctx):
    y = ctx["y"]
    cx = (p["x0"] + p["x1"]) / 2
    metal = x > cx
    cpd = (p["phi_tip"] - (p["phi_b"] if metal else p["phi_a"]))  # V_CPD = (φ_uç − φ_numune)/e
    cpd += 0.03 * _field(ctx, "k", 30, 0.5)(x, y)  # yüzey yükü / adsorbat dalgalanması
    topo = 30.0 if metal else 0.0
    cross = p["xtalk"] * topo / 30.0
    return {"Vcpd": cpd + cross + ph.noise(ctx, p["vnoise"]), "z": topo + ph.noise(ctx, 0.3)}


def _kpfm_an(d, p):
    V = grid(d, p, "Vcpd")
    half = V.shape[1] // 2
    a, b = np.median(V[:, : half - 2]), np.median(V[:, half + 2:])
    return (f"V_CPD(A bölgesi) = {a * 1e3:.0f} mV, V_CPD(B bölgesi) = {b * 1e3:.0f} mV → Δφ = φ_B − φ_A = {(a - b):.3f} eV\n"
            f"(model: {p['phi_b'] - p['phi_a']:.3f} eV). Mutlak iş fonksiyonu için ucu HOPG (φ ≈ 4.6 eV) ile kalibre edin.\n"
            "Topografi karışması (crosstalk): FM-KPFM (frekans modülasyonlu) AM-KPFM'e göre daha az karışma ve daha iyi lateral çözünürlük verir.")


afm_kpfm = raster(
    "kpfm", "KPFM — yüzey potansiyeli / iş fonksiyonu haritası",
    "Kelvin prob: uca V_DC + V_AC sin ωt uygulanır; ω bileşenini sıfırlayan V_DC = kontak potansiyel farkı (CPD).",
    p_raster(4.0, 2.0, 64) + [
        P("phi_tip", "Uç iş fonksiyonu", 4.8, "eV", group="Uç"), P("phi_a", "Bölge A iş fonksiyonu (sol)", 4.6, "eV", group="Numune modeli"),
        P("phi_b", "Bölge B iş fonksiyonu (sağ)", 5.1, "eV", group="Numune modeli", tip="Au ~5.1, Pt ~5.6, grafen ~4.5, Si ~4.6–4.9 eV"),
        P("Vac", "AC sürüş", 1.0, "V", group="Uç"), P("lift", "Kaldırma yüksekliği", 20.0, "nm", group="Uç"),
        P("xtalk", "Topografi karışması", 0.02, "V", group="Simülasyon"), P("vnoise", "Potansiyel gürültüsü", 0.005, "V", group="Simülasyon")],
    Ch("x", "X", "µm"), Ch("y", "Y", "µm"), [Ch("Vcpd", "V_CPD", "V"), Ch("z", "Yükseklik", "nm")], _kpfm, _kpfm_an, plot_y=["Vcpd"])


def _cafm(x, p, ctx):
    y = ctx["y"]
    t = p["tox"] * (1 + 0.08 * _field(ctx, "t", 50, 0.3)(x, y))
    kappa = 2 * math.sqrt(2 * ph.me * 0.5 * p["phiB"] * ph.e) / ph.hbar * 1e-9  # 1/nm (etkin kütle 0.5 me)
    I = p["I0"] * math.exp(-kappa * t) * (p["V"] / 1.0) ** 2
    st = ctx["state"]
    if "fil" not in st:
        r = np.random.default_rng(int(ctx["rng"].integers(1e9)))
        st["fil"] = (r.uniform(p["x0"], p["x1"], int(p["nfil"])), r.uniform(p["y0"], p["y1"], int(p["nfil"])))
    fx, fy = st["fil"]
    if len(fx) and np.min(np.hypot(fx - x, fy - y)) < 0.03:
        I += p["I0"] * 1e-2  # iletken filament / zayıf nokta (breakdown spot)
    I = I * (1 + ph.noise(ctx, 0.1)) + abs(ph.noise(ctx, p["floor"]))
    return {"I": I, "logI": math.log10(max(I, 1e-18))}


def _cafm_an(d, p):
    L = grid(d, p, "logI")
    thr = np.median(L) + 2.0
    hot = np.mean(L > thr) * 100
    return (f"Medyan akım = {10 ** np.median(L):.3g} A; sıcak nokta (median×100 üstü) alan oranı = {hot:.2f} %\n"
            "Tünel akımı I ∝ exp(−2κt), κ = √(2m*φ_B)/ħ → 0.1 nm kalınlık farkı akımı ~2–3 kat değiştirir; harita oksit homojenliğinin hassas göstergesidir.\n"
            "Sıcak noktalar: pinhole/filamentler (MTJ bariyerleri, RRAM).")


afm_cafm = raster(
    "cafm", "İletken AFM (c-AFM) — tünel akımı haritası",
    "İletken uç ile sabit bias altında temas modunda akım haritası: ince oksit/bariyer kalınlık homojenliği ve kusurlar.",
    p_raster(2.0, 2.0, 64) + [
        P("V", "Numune biası", 1.0, "V", min=-10, max=10, group="Elektrik"), P("tox", "Ortalama bariyer kalınlığı", 1.5, "nm", group="Numune modeli"),
        P("phiB", "Bariyer yüksekliği", 1.0, "eV", group="Numune modeli"), P("I0", "Akım ön çarpanı", 1e-6, "A", group="Numune modeli"),
        P("nfil", "Zayıf nokta sayısı", 6, "", min=0, max=200, group="Numune modeli"), P("floor", "Akım gürültü tabanı", 5e-14, "A", group="Simülasyon")],
    Ch("x", "X", "µm"), Ch("y", "Y", "µm"), [Ch("I", "Akım", "A"), Ch("logI", "log10 I", "")], _cafm, _cafm_an, plot_y=["logI"])


# =============================================================================
# MFM 2B domen görüntüsü
# =============================================================================
def _mfm2d(x, p, ctx):
    y = ctx["y"]
    lam = p["period"]
    if p["pattern"] == "Labirent (PMA)":
        m = math.tanh(3 * _field(ctx, "m", 80, lam * 0.5)(x, y) * 4)
    elif p["pattern"] == "Şerit":
        m = math.tanh(3 * math.sin(2 * math.pi * x / lam + 0.3 * math.sin(2 * math.pi * y / (3 * lam))))
    else:  # skyrmion örgüsü (üçgen)
        a = lam
        u = x / a
        v = (y / a) / (math.sqrt(3) / 2)
        cv = round(v)
        cu = round(u - 0.5 * (cv % 2))
        X0 = (cu + 0.5 * (cv % 2)) * a
        Y0 = cv * a * math.sqrt(3) / 2
        r = math.hypot(x - X0, y - Y0)
        m = math.tanh((r - 0.3 * a) / (0.05 * a))
    dec = math.exp(-2 * math.pi * p["lift"] / lam)
    return {"phase": p["amp"] * dec * m + ph.noise(ctx, p["noise"]), "mz": m}


def _mfm2d_an(d, p):
    Z = grid(d, p, "phase")
    px = (p["x1"] - p["x0"]) / max(int(p["nx"]) - 1, 1)
    per = radial_period(Z, px)
    up = np.mean(grid(d, p, "mz") > 0) * 100
    return (f"FFT radyal spektrumdan baskın domen periyodu ≈ {per * 1000:.0f} nm (model {p['period'] * 1000:.0f} nm)\n"
            f"Yukarı (m_z>0) domen alan oranı = {up:.1f} % → net mıknatıslanma M/Ms ≈ {2 * up / 100 - 1:+.2f}\n"
            "Domen genişliği (PMA ince film, Kooy–Enz): w ∝ ℓ_c = σ_DW/(µ0 Ms²/2); periyottan duvar enerjisi σ_DW tahmin edilebilir.\n"
            "Skyrmion için: bireysel çapı ve örgü sabitini ölçün; MFM ucunun kaçak alanı yumuşak numunelerde domenleri değiştirebilir (düşük momentli uç).")


mfm_2d = raster(
    "mfm_image", "MFM domen görüntüsü (2B)",
    "Lift modunda manyetik kuvvet gradyanı haritası: labirent/şerit domenler, skyrmion örgüsü.",
    p_raster(3.0, 3.0, 64) + [
        P("pattern", "Domen deseni", "Labirent (PMA)", choices=["Labirent (PMA)", "Şerit", "Skyrmion örgüsü"], group="Numune modeli"),
        P("period", "Domen periyodu / örgü sabiti", 0.3, "µm", min=0.01, group="Numune modeli"),
        P("lift", "Kaldırma yüksekliği", 0.03, "µm", min=0.002, group="Tarama"), P("amp", "Faz genliği", 1.5, "°", group="Numune modeli"), p_noise(0.05)],
    Ch("x", "X", "µm"), Ch("y", "Y", "µm"), [Ch("phase", "MFM fazı", "°"), Ch("mz", "m_z (model)", "")], _mfm2d, _mfm2d_an, plot_y=["phase"])


# =============================================================================
# Konfokal PL ve Raman haritası
# =============================================================================
def _flake(x, y, p):
    """Bayrak (flake) geometrisi: 0 = alt tabaka, 1 = tek katman, 2 = çift katman."""
    cx, cy = (p["x0"] + p["x1"]) / 2, (p["y0"] + p["y1"]) / 2
    L = (p["x1"] - p["x0"])
    u, v = (x - cx) / L, (y - cy) / L
    if abs(u) < 0.3 and abs(v + 0.4 * u) < 0.18:
        return 2 if u > 0.12 else 1
    return 0


def _plmap(x, p, ctx):
    y = ctx["y"]
    s = p["psf"] / 2.355
    # PSF ile yumuşatma: 5 noktalı yaklaşık ortalama
    acc_I, acc_E = 0.0, 0.0
    for dx, dy, w in ((0, 0, 0.4), (s, 0, 0.15), (-s, 0, 0.15), (0, s, 0.15), (0, -s, 0.15)):
        n = _flake(x + dx, y + dy, p)
        if n == 1:
            acc_I += w * p["I1"]
            acc_E += w * p["E1"]
        elif n == 2:
            acc_I += w * p["I1"] * p["bilayer"]
            acc_E += w * (p["E1"] - 0.06)
    st = _field(ctx, "strain", 30, 2.0)(x, y)
    E = (acc_E / max(acc_I / p["I1"], 1e-6) if acc_I > 0 else float("nan"))
    E = E - p["strain"] * st * 0.01 if acc_I > 0 else 0.0
    I = acc_I * (1 + 0.15 * st) + p["bg"]
    return {"I": float(ctx["rng"].poisson(max(I * p["t_int"], 0)) / p["t_int"]), "Epk": E}


def _plmap_an(d, p):
    I = grid(d, p, "I")
    thr = p["bg"] + 0.5 * p["I1"]
    mono = np.mean((I > thr) & (I < p["I1"] * 1.8)) * 100
    px = (p["x1"] - p["x0"]) / max(int(p["nx"]) - 1, 1)
    return (f"PL parlak (tek katman) alan oranı = {mono:.1f} %  ({mono / 100 * I.size * px ** 2:.1f} µm²)\n"
            f"Çift katman bölgesi ~{p['bilayer'] * 100:.0f} % şiddet: TMD'lerde iki katmanda dolaylı bant aralığına geçiş PL'yi söndürür.\n"
            "Tepe enerjisi haritası gerilme/katkı dağılımını gösterir (WSe2: ~−50 meV/% çekme gerilmesi).")


plmap_params = p_raster(20.0, 20.0, 48) + [
    P("t_int", "Piksel başı pozlama", 0.1, "s", group="Tarama"), P("psf", "Optik çözünürlük (FWHM)", 0.5, "µm", group="Optik"),
    P("I1", "Tek katman PL şiddeti", 2000.0, "sayım/s", group="Numune modeli"), P("E1", "Tek katman tepe enerjisi", 1.745, "eV", group="Numune modeli"),
    P("bilayer", "Çift katman şiddet oranı", 0.15, "", group="Numune modeli"), P("strain", "Gerilme kaynaklı kayma ölçeği", 2.0, "meV", group="Numune modeli"),
    P("bg", "Arka plan", 20.0, "sayım/s", group="Numune modeli")]
pl_map_atto = raster("cfm_plmap", "[Konfokal çubuğu] PL haritası (2B)", "Düşük sıcaklıkta tarayıcı (ANSxy) ile PL şiddeti ve tepe enerjisi haritası.",
                     plmap_params, Ch("x", "X", "µm"), Ch("y", "Y", "µm"), [Ch("I", "PL şiddeti", "sayım/s"), Ch("Epk", "Tepe enerjisi", "eV")],
                     _plmap, _plmap_an, plot_y=["I"])
pl_map_raman = raster("plmap", "PL haritası (2B, oda sıcaklığı)", "Motorlu tabla ile PL şiddeti ve tepe enerjisi haritası.",
                      plmap_params, Ch("x", "X", "µm"), Ch("y", "Y", "µm"), [Ch("I", "PL şiddeti", "sayım/s"), Ch("Epk", "Tepe enerjisi", "eV")],
                      _plmap, _plmap_an, plot_y=["I"])


def _ramanmap(x, p, ctx):
    y = ctx["y"]
    n = _flake(x, y, p)
    defects = max(_field(ctx, "def", 30, 1.5)(x, y), 0) * p["defect"]
    if n == 0:
        G, D2, D = 0.0, 0.0, 0.0
        Si = 1.0
    elif n == 1:
        G, D2, D, Si = 1.0, 2.6, defects, 0.85
    else:
        G, D2, D, Si = 2.0, 1.8, defects * 0.5, 0.7
    noise = lambda a: max(a + ph.noise(ctx, 0.03), 0)
    return {"IG": noise(G), "I2D": noise(D2), "ID": noise(D), "ISi": noise(Si), "r2DG": D2 / G if G > 0 else 0.0, "rDG": D / G if G > 0 else 0.0}


def _ramanmap_an(d, p):
    r = grid(d, p, "r2DG")
    mono = np.mean(r > 2) * 100
    bi = np.mean((r > 0.5) & (r <= 2)) * 100
    dg = grid(d, p, "rDG")
    m = dg[dg > 0]
    LD = math.sqrt(1.8e-9 * 532**4 / max(np.mean(m), 1e-6)) if m.size else float("nan")  # Cançado: L_D² (nm²) = 1.8e-9 λ⁴/(I_D/I_G)
    return (f"I(2D)/I(G) > 2 (tek katman) alanı = {mono:.1f} %, 0.5–2 (çift/çok katman) = {bi:.1f} %\n"
            f"Ortalama I(D)/I(G) = {np.mean(m) if m.size else 0:.3f} → kusurlar arası mesafe L_D ≈ {LD:.1f} nm (Cançado 2011, 532 nm)\n"
            "Si 520 cm⁻¹ şiddeti grafen altında soğurma nedeniyle azalır (~%2.3/katman) — katman sayısının bağımsız göstergesi.")


raman_map = raster("ramanmap", "Raman haritası (grafen: G, 2D, D, Si)", "Her pikselde tam spektrum alınır; tepe şiddetleri ve oranları harita olarak çıkarılır.",
                   p_raster(20.0, 20.0, 48) + [P("t_int", "Piksel başı pozlama", 0.5, "s", group="Tarama"),
                                               P("defect", "Kusur yoğunluğu ölçeği", 0.3, "", group="Numune modeli")],
                   Ch("x", "X", "µm"), Ch("y", "Y", "µm"),
                   [Ch("IG", "I(G)", "a.u."), Ch("I2D", "I(2D)", "a.u."), Ch("ID", "I(D)", "a.u."), Ch("ISi", "I(Si 520)", "a.u."),
                    Ch("r2DG", "I(2D)/I(G)", ""), Ch("rDG", "I(D)/I(G)", "")], _ramanmap, _ramanmap_an, plot_y=["r2DG"])


# =============================================================================
# Kerr mikroskobu: domen görüntüsü (çekirdeklenme + creep büyümesi)
# =============================================================================
def _kerr_setup(p, ctx):
    r = np.random.default_rng(int(ctx["rng"].integers(1e9)))
    A = (p["x1"] - p["x0"]) * (p["y1"] - p["y0"])
    n = max(int(r.poisson(p["nuc"] * A / 1e4)), 1)
    ctx["state"]["nuc"] = (r.uniform(p["x0"], p["x1"], n), r.uniform(p["y0"], p["y1"], n), r.uniform(0.6, 1.4, n))
    v = ph.domain_wall_creep(p["H"], p["T"], p["v0"], p["Hdep"], p["Tdep"])  # m/s
    ctx["state"]["R"] = v * p["tp"] * 1e-3 * 1e6  # µm


def _kerr(x, p, ctx):
    y = ctx["y"]
    nx_, ny_, f = ctx["state"]["nuc"]
    R = ctx["state"]["R"]
    rough = 0.15 * R * _field(ctx, "w", 40, max(R / 3, 1))(x, y)  # duvar pürüzlülüğü (sabitlenme)
    d = np.hypot(nx_ - x, ny_ - y) - R * f
    switched = np.min(d) < rough
    I = p["contrast"] * (1 if switched else -1) + ph.noise(ctx, p["noise"] * p["contrast"])
    return {"I": I, "m": 1.0 if switched else -1.0}


def _kerr_an(d, p):
    M = grid(d, p, "m")
    frac = np.mean(M > 0) * 100
    v = ph.domain_wall_creep(p["H"], p["T"], p["v0"], p["Hdep"], p["Tdep"])
    return (f"Anahtarlanmış alan oranı = {frac:.1f} %; duvar hızı v(H={p['H']} Oe) = {v:.3g} m/s, darbe {p['tp']} ms → yarıçap {v * p['tp'] * 1e3:.2f} µm\n"
            "Fark görüntüsünde siyah/beyaz kontrast m_z = ±1'e karşılık gelir. Farklı darbe sürelerinde alan oranından Avrami kinetiği ve çekirdeklenme yoğunluğu çıkarılır.")


kerr_img = raster(
    "domain_image", "Domen görüntüsü (2B fark görüntüsü)",
    "Doyumdan sonra ters alan darbesi; çekirdeklenen domenler creep hızıyla büyür. Fark görüntüsü domen yapısını gösterir.",
    p_raster(200.0, 200.0, 64) + [
        P("H", "Darbe alanı", 250.0, "Oe", min=0.1, group="Darbe"), P("tp", "Darbe süresi", 1000.0, "ms", min=0.001, group="Darbe"),
        P("T", "Sıcaklık", 300.0, "K", group="Ortam"), P("nuc", "Çekirdeklenme yoğunluğu", 3.0, "1/(100 µm)²", group="Numune modeli"),
        P("v0", "v0", 100.0, "m/s", group="Numune modeli"), P("Hdep", "H_dep", 400.0, "Oe", group="Numune modeli"),
        P("Tdep", "T_dep", 4000.0, "K", group="Numune modeli"), P("contrast", "Kerr kontrastı", 40.0, "gri seviye", group="Optik"), p_noise(0.1)],
    Ch("x", "X", "µm"), Ch("y", "Y", "µm"), [Ch("I", "Fark kontrastı", "gri seviye"), Ch("m", "m_z (model)", "")], _kerr, _kerr_an, _kerr_setup, plot_y=["I"])


# =============================================================================
# XRD: ters uzay haritası (RSM) ve kutup şekli
# =============================================================================
def _rsm(qx, p, ctx):
    qz = ctx["y"]
    # asimetrik (h0l) yansıma, kübik: qx = h/a_par, qz = l/c
    a_s = p["a_sub"]
    a_f = p["a_film"]
    nu = p["nu"]
    R = p["relax"] / 100
    a_par = a_s + R * (a_f - a_s)
    eps_par = (a_par - a_f) / a_f
    c_f = a_f * (1 - 2 * nu / (1 - nu) * eps_par)   # Poisson: tetragonal bozulma
    h, l = p["h"], p["l"]
    sub = (h / a_s, l / a_s)
    film = (h / a_par, l / c_f)
    I = p["Is"] * math.exp(-((qx - sub[0]) ** 2 / (2 * 0.0004**2) + (qz - sub[1]) ** 2 / (2 * 0.0004**2)))
    wq = 0.0006 + 0.004 * R  # gevşeme mozaik genişlemesi
    lz = 1 / (p["t"] * 10)
    I += p["If"] * math.exp(-((qx - film[0]) ** 2 / (2 * wq**2))) * (np.sinc((qz - film[1]) / lz) ** 2)
    I += p["bg"]
    c = ctx["rng"].poisson(max(I, 0))
    return {"I": float(c), "logI": math.log10(c + 1)}


def _rsm_an(d, p):
    L = grid(d, p, "logI")
    qx = np.linspace(p["x0"], p["x1"], int(p["nx"]))
    qz = np.linspace(p["y0"], p["y1"], L.shape[0])
    sub_i = np.unravel_index(np.argmax(L), L.shape)
    Ls = L.copy()
    Ls[np.abs(qz - qz[sub_i[0]]) < 0.004, :] = 0      # alt tabaka satırlarını dışla (film farklı qz'de)
    f_i = np.unravel_index(np.argmax(Ls), Ls.shape)
    a_par = p["h"] / qx[f_i[1]]
    c = p["l"] / qz[f_i[0]]
    R = (a_par - p["a_sub"]) / (p["a_film"] - p["a_sub"]) * 100 if p["a_film"] != p["a_sub"] else float("nan")
    return (f"Alt tabaka tepesi: (qx, qz) = ({qx[sub_i[1]]:.4f}, {qz[sub_i[0]]:.4f}) 1/Å\n"
            f"Film tepesi: (qx, qz) = ({qx[f_i[1]]:.4f}, {qz[f_i[0]]:.4f}) 1/Å → a∥ = {a_par:.4f} Å, c⟂ = {c:.4f} Å\n"
            f"Gevşeme R = (a∥ − a_s)/(a_f − a_s) = {R:.0f} %  (model {p['relax']} %). R=0: film alt tabakaya tam uyumlu (aynı qx), R=100: tam gevşemiş.\n"
            "Çözünürlük: Ge(220) 4-sekmeli monokromatör + analizör kristali; 2B dedektörle hızlı RSM.")


xrd_rsm = raster(
    "rsm", "Ters uzay haritası (RSM, asimetrik yansıma)",
    "ω–2θ taramaları farklı ω ofsetlerinde birleştirilerek (qx, qz) haritası: düzlem içi ve dik kafes sabitleri, gerinim gevşemesi.",
    [P("x0", "qx başlangıç", 0.250, "1/Å", group="Tarama"), P("x1", "qx bitiş", 0.262, "1/Å", group="Tarama"), P("nx", "qx piksel", 64, "", min=4, max=512, group="Tarama"),
     P("y0", "qz başlangıç", 0.735, "1/Å", group="Tarama"), P("y1", "qz bitiş", 0.790, "1/Å", group="Tarama"), P("ny", "qz piksel", 64, "", min=2, max=512, group="Tarama"),
     P("h", "Miller h", 1, "", group="Yansıma"), P("l", "Miller l", 3, "", group="Yansıma", tip="ör. SrTiO3 (103)"),
     P("a_sub", "Alt tabaka kafes sabiti", 3.905, "Å", group="Numune modeli"), P("a_film", "Film kafes sabiti (bulk)", 3.93, "Å", group="Numune modeli"),
     P("relax", "Gevşeme", 20.0, "%", min=0, max=100, group="Numune modeli"), P("nu", "Poisson oranı", 0.3, "", group="Numune modeli"),
     P("t", "Film kalınlığı", 30.0, "nm", group="Numune modeli"), P("Is", "Alt tabaka şiddeti", 1e5, "sayım", group="Numune modeli"),
     P("If", "Film şiddeti", 500.0, "sayım", group="Numune modeli"), P("bg", "Arka plan", 1.0, "sayım", group="Numune modeli")],
    Ch("qx", "q_x", "1/Å"), Ch("qz", "q_z", "1/Å"), [Ch("I", "Şiddet", "sayım"), Ch("logI", "log10(I+1)", "")], _rsm, _rsm_an, plot_y=["logI"])


def _pole(phi, p, ctx):
    psi = ctx["y"]
    I = p["bg"]
    if p["texture"] == "Epitaksiyel (4 katlı)":
        for k in range(4):
            dphi = (phi - p["phi0"] - 90 * k + 180) % 360 - 180
            I += p["I0"] * math.exp(-(dphi**2 + (psi - p["psi0"]) ** 2) / (2 * p["w"] ** 2))
    elif p["texture"] == "Lif tekstürü (fiber)":
        I += p["I0"] * 0.3 * math.exp(-((psi - p["psi0"]) ** 2) / (2 * p["w"] ** 2))
    else:
        I += p["I0"] * 0.05
    return {"I": float(ctx["rng"].poisson(max(I, 0)))}


xrd_pole = raster(
    "pole", "Kutup şekli (χ/ψ – φ haritası)",
    "Sabit 2θ'da numune ψ (eğim) ve φ (dönme) eksenlerinde taranır: tekstür ve epitaksi.",
    [P("x0", "φ başlangıç", 0.0, "°", group="Tarama"), P("x1", "φ bitiş", 360.0, "°", group="Tarama"), P("nx", "φ piksel", 72, "", min=4, max=720, group="Tarama"),
     P("y0", "ψ başlangıç", 0.0, "°", group="Tarama"), P("y1", "ψ bitiş", 80.0, "°", group="Tarama"), P("ny", "ψ piksel", 41, "", min=2, max=180, group="Tarama"),
     P("texture", "Tekstür", "Epitaksiyel (4 katlı)", choices=["Epitaksiyel (4 katlı)", "Lif tekstürü (fiber)", "Rastgele (toz)"], group="Numune modeli"),
     P("psi0", "Yansıma eğim açısı ψ0", 54.7, "°", group="Numune modeli", tip="(001) yönelimli kübik filmde {111} kutupları ψ = 54.7°'de"),
     P("phi0", "İlk tepe φ0", 45.0, "°", group="Numune modeli"), P("w", "Tepe genişliği", 2.0, "°", group="Numune modeli"),
     P("I0", "Şiddet", 2000.0, "sayım", group="Numune modeli"), P("bg", "Arka plan", 5.0, "sayım", group="Numune modeli")],
    Ch("phi", "φ", "°"), Ch("psi", "ψ", "°"), [Ch("I", "Şiddet", "sayım")], _pole,
    lambda d, p: (f"Tekstür: {p['texture']}. Epitaksiyel filmde φ'de 4 keskin nokta (ψ0={p['psi0']}°), lif tekstüründe ψ0'da halka, rastgele yönelimde homojen.\n"
                  "Tekstür katsayısı/ODF analizi için birden çok yansımanın kutup şekli gerekir."), plot_y=["I"])


# =============================================================================
# SEM görüntüsü + EDX element haritası
# =============================================================================
def _sem(x, p, ctx):
    y = ctx["y"]
    cx, cy = (p["x0"] + p["x1"]) / 2, (p["y0"] + p["y1"]) / 2
    w = (p["x1"] - p["x0"]) * 0.15
    metal = abs(y - cy) < w / 2 or abs(x - cx) < w / 2
    # kenar etkisi: SE verimi eğimli yüzeylerde artar (δ ∝ 1/cos θ)
    de = min(abs(abs(y - cy) - w / 2), abs(abs(x - cx) - w / 2))
    edge = math.exp(-de / (0.01 * (p["x1"] - p["x0"])))
    Zm, Zs = p["Zmetal"], 14
    eta = lambda Z: -0.0254 + 0.016 * Z - 1.86e-4 * Z**2 + 8.3e-7 * Z**3
    SE = (0.6 if metal else 0.4) + 0.8 * edge
    BSE = eta(Zm) if metal else eta(Zs)
    sig = lambda a: a * (1 + ph.noise(ctx, p["noise"] / math.sqrt(p["dwell"])))
    cnt = lambda lam: float(ctx["rng"].poisson(lam * p["dwell"] * 50))
    return {"SE": sig(SE), "BSE": sig(BSE), "EDX_M": cnt(1.0 if metal else 0.02), "EDX_Si": cnt(0.15 if metal else 1.0), "EDX_O": cnt(0.3)}


sem_map = raster(
    "image_edx", "SEM görüntüsü (SE/BSE) + EDX element haritası",
    "Demet raster taranır; her pikselde SE (topografi), BSE (atom no. kontrastı) ve EDX karakteristik çizgi sayımları kaydedilir.",
    p_raster(20.0, 20.0, 64) + [P("dwell", "Piksel bekleme süresi", 1.0, "ms", min=0.01, group="Tarama", tip="EDX haritası için uzun bekleme (ms) veya çoklu çerçeve birikimi gerekir."),
                                P("kV", "Hızlandırma gerilimi", 10.0, "kV", group="Demet"), P("Zmetal", "Desen metali atom no.", 79, "", min=3, max=92, group="Numune modeli"),
                                p_noise(0.05)],
    Ch("x", "X", "µm"), Ch("y", "Y", "µm"),
    [Ch("SE", "SE sinyali", "a.u."), Ch("BSE", "BSE (η)", ""), Ch("EDX_M", "EDX metal çizgisi", "sayım"), Ch("EDX_Si", "EDX Si Kα", "sayım"), Ch("EDX_O", "EDX O Kα", "sayım")],
    _sem, lambda d, p: (f"BSE kontrastı (η_metal − η_Si)/η_Si = {(np.median(grid(d, p, 'BSE')[grid(d, p, 'EDX_M') > 20]) / np.median(grid(d, p, 'BSE')[grid(d, p, 'EDX_M') <= 20]) - 1) * 100 if np.any(grid(d, p, 'EDX_M') > 20) else 0:.0f} %\n"
                        "SE görüntüsünde kenarlar parlak (kenar etkisi), BSE'de ağır element parlak. EDX haritasının uzamsal çözünürlüğü etkileşim hacmiyle (~µm) sınırlıdır; ince desenler için düşük kV."),
    plot_y=["SE"])


# =============================================================================
# Kayıt
# =============================================================================
MAP_PHYS = r"""
## 2B raster görüntüleme (bu arayüzde)
Raster ölçümde x hızlı eksen (satır içinde), y yavaş eksendir (satır). Toplam süre ≈ nx·ny·(piksel süresi) + satır dönüşleri.
Grafik panelinde **2B harita** kutusu işaretliyken Y1 kanalı ısı haritası olarak çizilir; ölçüm sürerken satırlar dolar.
CSV'de her satır bir pikseldir (x, y, kanallar) → Gwyddion, Python (numpy reshape), Origin ile doğrudan işlenir.
Tipik artefaktlar: satır ofsetleri (sürüklenme), tarama yönüne bağlı gecikme (trace/retrace), termal drift ile görüntü bozulması.
"""

extend("afm", [afm_img, afm_kpfm, afm_cafm, mfm_2d], physics=MAP_PHYS + r"""
## KPFM ve c-AFM
**KPFM**: uca V = V_DC + V_AC sin ωt uygulanır. Elektrostatik kuvvet F = ½(∂C/∂z)V² ifadesinin ω bileşeni ∝ (V_DC − V_CPD)·V_AC → lock-in sıfırlama döngüsü
V_DC = V_CPD = (φ_uç − φ_numune)/e. AM-KPFM kuvveti, FM-KPFM kuvvet gradyanını algılar (daha iyi lateral çözünürlük).
**c-AFM**: iletken (Pt/Ir, katkılı elmas) uç ile temas modunda akım; ince bariyerlerde Fowler–Nordheim/doğrudan tünelleme, I ∝ exp(−2κt).
""", troubleshooting=[("Görüntüde yatay çizgiler/satır ofsetleri", "Drift, geri besleme kazancı.", "Satır hizalama (medyan) uygulayın; kazancı ve hızı ayarlayın."),
                      ("KPFM'de topografi gölgesi", "AM-KPFM karışması, büyük lift.", "FM-KPFM, düşük lift, iki geçişli mod."),
                      ("c-AFM ucu bozuldu (akım sıfıra düştü)", "Uç kaplaması aşındı/eridi.", "Akım sınırlayıcı direnç, düşük kuvvet, yeni uç.")])
extend("attodry2100", [pl_map_atto], physics=MAP_PHYS)
extend("raman", [raman_map, pl_map_raman], physics=MAP_PHYS + r"""
## Raman haritalama
Grafende katman sayısı: tek katmanda 2D tepesi tek Lorentz (FWHM ~30 cm⁻¹) ve I(2D)/I(G) ≈ 2–4; iki katmanda 4 bileşenli, daha geniş 2D.
Kusur yoğunluğu: Tuinstra–Koenig / Cançado, L_D²(nm²) = (1.8×10⁻⁹) λ⁴ (I_D/I_G)⁻¹ (λ nm). Gerilme ve katkı G–2D korelasyon grafiğiyle ayrılır.
""")
extend("kerr_microscope", [kerr_img], physics=MAP_PHYS)
extend("xrd", [xrd_rsm, xrd_pole], physics=r"""
## Ters uzay haritası (RSM)
Asimetrik bir yansımada (ör. (103)) q_x = h/a∥ ve q_z = l/c⟂. Uyumlu (coherent) büyümede film tepesi alt tabakayla aynı q_x'tedir; gevşedikçe film bulk değerine
kayar. Tetragonal bozulma Poisson oranıyla: c⟂ = a_f[1 − 2ν/(1−ν)·(a∥ − a_f)/a_f]. Gevşeme R = (a∥ − a_s)/(a_f − a_s).
## Kutup şekli
Sabit 2θ'da ψ ve φ taranarak belirli {hkl} düzlem normallerinin yönelim dağılımı ölçülür: epitaksiyel → keskin noktalar, lif tekstürü → halka.
""")
extend("sem", [sem_map], physics=MAP_PHYS)
