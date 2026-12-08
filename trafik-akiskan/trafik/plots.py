"""Grafikler: harita, uzay–zaman alanları, temel diyagram, senaryolar."""
from __future__ import annotations

import math

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
from matplotlib.colors import LinearSegmentedColormap, Normalize
import numpy as np

from . import corridor as C
from .analysis import PATH_NAMES, peak_speed_by_link

SPEED_CMAP = LinearSegmentedColormap.from_list(
    "hiz", ["#7a0019", "#d7301f", "#fc8d59", "#fee08b", "#91cf60", "#1a9850"])
plt.rcParams.update({"font.size": 9, "axes.titlesize": 10, "figure.dpi": 110})


# Harita etiketleri: (kısa ad, ofset [pt], hizalama) — çakışmaları önlemek için elle yerleştirildi
MAP_LABELS = {
    "D_CEVIZLI": ("Cevizli", (-4, 6), "right"),
    "D_KARTAL": ("Kartal/Yakacık", (5, 4), "left"),
    "D_PENDIK": ("Pendik", (-5, 5), "right"),
    "D_KAYNARCA": ("Kaynarca", (6, 2), "left"),
    "D_ICMELER": ("İçmeler", (6, 2), "left"),
    "D_SIFA": ("Şifa", (2, -12), "left"),
    "D_CAYIROVA": ("Çayırova", (-6, -12), "right"),
    "D_FATIH": ("Gebze Fatih", (-5, -11), "right"),
    "D_GEBZE": ("Gebze", (-5, -11), "right"),
    "D_GEBZE_DOGU": ("Gebze doğu", (5, -10), "left"),
    "T_SAMANDIRA": ("Samandıra", (6, 2), "left"),
    "T_KURTKOY": ("Kurtköy / S. Gökçen", (7, 2), "left"),
    "T_ORHANLI": ("Orhanlı/Akfırat", (7, 2), "left"),
    "T_SEKERPINAR": ("Şekerpınar", (7, 3), "left"),
    "T_GEBZE": ("Gebze (TEM)", (7, 2), "left"),
    "S_KARTAL": ("Kartal meydan", (-5, -10), "right"),
    "S_PENDIK": ("Pendik merkez", (-5, -11), "right"),
    "S_GUZELYALI": ("Güzelyalı", (-6, -2), "right"),
    "S_TUZLA": ("Tuzla", (-6, -8), "right"),
}


def _link_polyline(L, offset_m=0.0):
    """Bağlantı geometrisi (lat, lon) — OSM geometrisi varsa onu kullanır."""
    a, b = C.NODES[L.a], C.NODES[L.b]
    road = C.ROADS_BY_KEY[L.road]
    pts = None
    if road.geometry and road.geometry[L.seg]:
        pts = np.array(road.geometry[L.seg], float)
        fwd = L.dir in ("E", "N")
        if not fwd:
            pts = pts[::-1]
    if pts is None:
        pts = np.array([[a.lat, a.lon], [b.lat, b.lon]])
    if offset_m:
        # sağa kaydır (iki yönü yan yana çizmek için)
        lat0 = math.radians(pts[:, 0].mean())
        xy = np.c_[pts[:, 1] * 111.32 * math.cos(lat0), pts[:, 0] * 110.57]
        d = np.gradient(xy, axis=0)
        n = np.c_[d[:, 1], -d[:, 0]]
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        xy = xy + n * offset_m / 1000
        pts = np.c_[xy[:, 1] / 110.57, xy[:, 0] / (111.32 * math.cos(lat0))]
    return pts


def _resample(pts, n):
    seg = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))]
    s = np.linspace(0, seg[-1], n + 1)
    return np.c_[np.interp(s, seg, pts[:, 0]), np.interp(s, seg, pts[:, 1])]


def corridor_map(res, bottlenecks, fname, title_extra=""):
    fig, axes = plt.subplots(2, 1, figsize=(11, 10.5))
    panels = [("Sabah zirvesi 07:30–08:30 — İstanbul (batı) yönü", 7.5, 8.5, ("W", "S")),
              ("Akşam zirvesi 18:00–19:00 — Gebze (doğu) yönü", 18.0, 19.0, ("E", "N"))]
    norm = Normalize(0, 110)
    for ax, (title, t0, t1, dirs) in zip(axes, panels):
        vm = peak_speed_by_link(res, t0, t1)
        segs, cols, widths = [], [], []
        for L in res.net.links:
            if L.dir not in dirs:
                continue
            pts = _resample(_link_polyline(L), L.n)
            for k in range(L.n):
                segs.append(pts[k:k + 2, ::-1])
                cols.append(vm[L.idx][k])
                widths.append(1.2 + 0.9 * L.lanes)
        lc = LineCollection(segs, cmap=SPEED_CMAP, norm=norm, linewidths=widths, capstyle="round")
        lc.set_array(np.array(cols))
        ax.add_collection(lc)
        for key, n in C.NODES.items():
            ax.plot(n.lon, n.lat, "o", ms=3.5, color="#222", zorder=5)
            short, off, ha = MAP_LABELS.get(key, (n.name.split("(")[0].strip(), (4, 4), "left"))
            ax.annotate(short, (n.lon, n.lat), xytext=off, textcoords="offset points", ha=ha,
                        fontsize=7.2, color="#222", zorder=6,
                        bbox=dict(boxstyle="round,pad=0.15", fc="white", ec="none", alpha=0.75))
        for b in [b for b in bottlenecks if b.path[-1] in dirs][:6]:
            i = bottlenecks.index(b)
            p = res.net.paths[b.path]
            c = p["cells"][min(b.pos, len(p["cells"]) - 1)]
            L = res.net.links[res.net.cell_link[c]]
            pts = _resample(_link_polyline(L), L.n)
            k = res.net.cell_pos[c]
            lat, lon = pts[k]
            ax.plot(lon, lat, marker="*", ms=16, mec="k", mfc="#ffdd00", zorder=8)
            ax.annotate(f"B{i+1}", (lon, lat), xytext=(-14, -12), textcoords="offset points",
                        fontsize=8, weight="bold", zorder=9)
        ax.set_xlim(29.14, 29.50); ax.set_ylim(40.775, 40.99)
        ax.set_aspect(1 / math.cos(math.radians(40.88)))
        ax.text(29.20, 40.80, "Marmara Denizi", fontsize=11, style="italic", color="#3a6ea5", alpha=0.7)
        ax.set_title(title + title_extra)
        ax.set_xlabel("Boylam [°]"); ax.set_ylabel("Enlem [°]")
        ax.grid(alpha=0.2)
        cb = fig.colorbar(lc, ax=ax, shrink=0.8, pad=0.01)
        cb.set_label("Ortalama hız [km/h]")
    fig.suptitle("Kartal–Gebze koridoru: LWR akışkan modeli ile zirve saat hız alanı (★ = etkin boğum)", y=0.995)
    fig.tight_layout()
    fig.savefig(fname, dpi=130)
    plt.close(fig)


def space_time(res, bottlenecks, fname, paths=("D100_W", "TEM_W", "D100_E", "TEM_E"), field="speed"):
    net = res.net
    V = res.speed() if field == "speed" else res.rho
    fig, axes = plt.subplots(len(paths), 1, figsize=(11, 3.0 * len(paths)), sharex=True)
    for ax, pk in zip(np.atleast_1d(axes), paths):
        P = net.paths[pk]
        order = np.argsort(P["x"])
        x = P["x"][order]; cells = P["cells"][order]
        Z = V[:, cells].T
        if field == "speed":
            im = ax.pcolormesh(res.t, x, Z, cmap=SPEED_CMAP, vmin=0, vmax=110, shading="nearest", rasterized=True)
            lab = "Hız [km/h]"
        else:
            im = ax.pcolormesh(res.t, x, Z / net.lanes[cells][:, None], cmap="magma_r", vmin=0, vmax=120,
                               shading="nearest", rasterized=True)
            lab = "Yoğunluk [araç/km/şerit]"
        road = P["road"]
        for n in C.ROADS_BY_KEY[road].nodes:
            xn = net.node_km[(road, n)]
            ax.axhline(xn, color="w", lw=0.5, alpha=0.6)
        ax.set_yticks([net.node_km[(road, n)] for n in C.ROADS_BY_KEY[road].nodes])
        ax.set_yticklabels([C.NODES[n].name.split("(")[0].split("/")[0].split("–")[0].strip()[:16]
                            for n in C.ROADS_BY_KEY[road].nodes], fontsize=7)
        for i, b in enumerate(bottlenecks):
            if b.path == pk:
                ax.plot([b.t_start, b.t_end], [b.x_km, b.x_km], "c--", lw=1)
                ax.text(b.t_end + 0.1, b.x_km, f"B{bottlenecks.index(b)+1}", color="c", fontsize=8, weight="bold")
        arrow = "↑ akış (Kartal→Gebze)" if pk.endswith("E") else "↓ akış (Gebze→Kartal)"
        ax.set_title(f"{PATH_NAMES.get(pk, pk)}   {arrow}")
        fig.colorbar(im, ax=ax, pad=0.01).set_label(lab)
    np.atleast_1d(axes)[-1].set_xlabel("Saat")
    np.atleast_1d(axes)[-1].set_xticks(range(5, 24))
    np.atleast_1d(axes)[-1].set_xlim(5, 23)
    fig.suptitle("Uzay–zaman diyagramı: geriye yürüyen şok dalgaları (kuyruk sonları) eğik kırmızı sınırlar olarak görülür", y=0.997)
    fig.tight_layout()
    fig.savefig(fname, dpi=130)
    plt.close(fig)


def fundamental_diagram(res, fname):
    net = res.net
    fig, axes = plt.subplots(1, 2, figsize=(11, 4.3))
    for ax, road, color in ((axes[0], "D100", "#c0392b"), (axes[1], "TEM", "#2c7fb8")):
        cells = np.concatenate([net.paths[f"{road}_{d}"]["cells"] for d in ("W", "E")])
        cells = cells[(net.Q[cells] == net.Qbase[cells])]
        rl = (res.rho[:, cells] / net.lanes[cells]).ravel()
        ql = (res.q[:, cells] / net.lanes[cells]).ravel()
        sel = rl > 1
        idx = np.random.default_rng(0).choice(np.where(sel)[0], size=min(25000, sel.sum()), replace=False)
        ax.scatter(rl[idx], ql[idx], s=2, alpha=0.15, color=color, label="simülasyon (1 dk ort.)")
        c0 = cells[0]
        vf = net.vf[c0]; Qn = net.Qbase[c0] / net.lanes[c0]; rj = net.rhoj[c0] / net.lanes[c0]
        rc = Qn / vf; w = Qn / (rj - rc)
        r = np.linspace(0, rj, 300)
        ax.plot(r, np.minimum(vf * r, w * (rj - r)), "k-", lw=1.5, label="üçgen temel diyagram")
        ax.axhline(Qn * (1 - C.CAPACITY_DROP), color="k", ls=":", lw=1, label=f"kuyruktan boşalma (−%{100*C.CAPACITY_DROP:.0f})")
        ax.set_xlim(0, rj); ax.set_ylim(0, Qn * 1.15)
        ax.set_xlabel("Yoğunluk ρ [araç/km/şerit]"); ax.set_ylabel("Akım q [araç/h/şerit]")
        ax.set_title(f"{road}: v_f={vf:.0f} km/h, ρ_c={rc:.1f}, w={w:.1f} km/h, ρ_j={rj:.0f}")
        ax.annotate("serbest dal\nc = +v_f", (rc * 0.45, Qn * 0.35), fontsize=8)
        ax.annotate("sıkışık dal\nc = −w (geri dalga)", (rj * 0.5, Qn * 0.55), fontsize=8)
        ax.legend(fontsize=7, loc="upper right")
    fig.suptitle("Trafiğin 'hal denklemi': akım–yoğunluk ilişkisi (temel diyagram)")
    fig.tight_layout()
    fig.savefig(fname, dpi=130)
    plt.close(fig)


def demand_profiles(net, fname):
    from . import demand as D
    t = np.linspace(0, 24, 500)
    fig, ax = plt.subplots(figsize=(8, 3.2))
    for d, lab, c in (("W", "İstanbul yönü (W)", "#c0392b"), ("E", "Gebze yönü (E)", "#2c7fb8")):
        p = D.profile(d)(t); p = p / p.max()
        ax.plot(t, p, color=c, label=lab)
    ax.set_xlim(0, 24); ax.set_xticks(range(0, 25, 2))
    ax.set_xlabel("Saat"); ax.set_ylabel("Talep / zirve")
    ax.set_title("Günlük talep profili (kaynak terimi s(t))")
    ax.legend(); ax.grid(alpha=0.3)
    fig.tight_layout(); fig.savefig(fname, dpi=130); plt.close(fig)


def scenario_bars(rows, fname):
    names = [r["ad"] for r in rows]
    base = rows[0]["gecikme"]
    fig, axes = plt.subplots(1, 2, figsize=(11.5, 0.55 * len(rows) + 1.6))
    y = np.arange(len(rows))[::-1]
    d = [r["gecikme"] for r in rows]
    cols = ["#888"] + ["#1a9850" if v < base else "#d7301f" for v in d[1:]]
    axes[0].barh(y, d, color=cols)
    for yi, v in zip(y, d):
        axes[0].text(v, yi, f" {v:,.0f}  ({100*(v/base-1):+.0f}%)".replace(",", "."), va="center", fontsize=8)
    axes[0].set_yticks(y); axes[0].set_yticklabels(names, fontsize=8)
    axes[0].set_xlabel("Toplam gecikme [araç·saat/gün] (rampa kuyrukları dahil)")
    axes[0].set_xlim(0, max(d) * 1.35)
    sp = [r["ort_hiz"] for r in rows]
    axes[1].barh(y, sp, color="#2c7fb8")
    for yi, v in zip(y, sp):
        axes[1].text(v, yi, f" {v:.1f}", va="center", fontsize=8)
    axes[1].set_yticks(y); axes[1].set_yticklabels([])
    axes[1].set_xlabel("Ağ ortalama hızı [km/h]")
    axes[1].set_xlim(0, max(sp) * 1.2)
    fig.suptitle("Çözüm senaryolarının karşılaştırılması (tam gün 05:00–23:00)")
    fig.tight_layout(); fig.savefig(fname, dpi=130); plt.close(fig)
