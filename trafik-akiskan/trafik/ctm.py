"""Ağ üzerinde LWR akışkan modelinin sayısal çözümü.

Sayısal yöntem: Hücre İletim Modeli (Cell Transmission Model, Daganzo 1994),
yani üçgen temel diyagramlı LWR denkleminin Godunov sonlu-hacim şeması.
Her yol kesiti Δx ≈ 250 m'lik hücrelere bölünür; Δt = 6 s (CFL: v_f Δt ≤ Δx).

Hücreler arası akı (Godunov akısı) = min(S_yukarı, R_aşağı):
    S(ρ) = min(v_f ρ, Q)           "gönderme" (talep) fonksiyonu
    R(ρ) = min(Q, w (ρ_j − ρ))     "alma" (arz) fonksiyonu
Kuyruktan boşalmada kapasite düşüşü (capacity drop): sıkışık hücre Q(1−α)
ile boşalır. Saf LWR'de bu yoktur; gözlemde vardır ve rampa kontrolünün
neden işe yaradığını açıklar.

Kavşaklar (birleşme/ayrılma/çok kollu) için Tampère vd. (2011) genel düğüm
modeli: FIFO + kapasiteye orantılı öncelik + arz kısıtlarının sırayla
uygulanması. Bu, akışkanlardaki "boru ağı birleşim koşulu"nun trafik
karşılığıdır: düğümde araç birikmez (Σ giren = Σ çıkan).
"""
from __future__ import annotations

from dataclasses import dataclass, field
import math

import numpy as np

from . import corridor as C
from . import demand as D

DT_H = 6.0 / 3600.0          # zaman adımı [saat]
DX_TARGET = 0.25             # hedef hücre boyu [km]
RAMP_STORAGE = 120.0         # ölçümlü rampa depolama kapasitesi [araç]


# ---------------------------------------------------------------------------
@dataclass
class Scenario:
    name: str = "Mevcut durum"
    aciklama: str = "Bugünkü altyapı ve talep (kalibrasyon tahmini)."
    demand_scale: float = 1.0
    peak_spread: float = 0.0          # 0–1: zirve talebin zamana yayılma derecesi
    mode_shift: float = 0.0           # zirvede raylı sisteme kayan pay
    ramp_metering: bool = False
    vsl: bool = False
    vsl_sites: list = field(default_factory=list)   # [(yol_yön, hücre_sırası)]
    route_guidance: bool = False
    guidance_share: float = 0.20      # bilgiye göre rota değiştirebilen sürücü payı
    extra_lanes: dict = field(default_factory=dict)    # (yol, kesit_no) -> +şerit
    capacity_mult: dict = field(default_factory=dict)  # yol -> kapasite çarpanı
    weave_override: dict = field(default_factory=dict) # düğüm -> örgülenme katsayısı
    road_demand_mult: dict = field(default_factory=dict)  # yol -> talep çarpanı


@dataclass
class Link:
    idx: int
    road: str
    seg: int
    a: str
    b: str
    dir: str
    lanes: int
    vf: float
    Q: float
    rho_j: float
    length: float
    c0: int = 0     # ilk hücre indeksi
    n: int = 0      # hücre sayısı

    @property
    def rho_c(self):
        return self.Q / self.vf

    @property
    def w(self):
        return self.Q / (self.rho_j - self.rho_c)


@dataclass
class Origin:
    node: str
    road: str
    dir: str
    peak: float
    kind: str                 # "sinir" | "rampa"
    link: int
    cap: float
    queue: float = 0.0
    rate: float = 0.0         # ölçüm (metering) hızı [araç/h]
    metered: bool = False
    prof: np.ndarray | None = None   # dakikalık talep [araç/h]


def _dirs(road: C.Road):
    return ("E", "W") if road.main else ("N", "S")


def _smooth(y, sigma_pts):
    k = np.arange(-4 * sigma_pts, 4 * sigma_pts + 1)
    ker = np.exp(-0.5 * (k / sigma_pts) ** 2)
    ker /= ker.sum()
    ypad = np.pad(y, len(k) // 2, mode="edge")
    return np.convolve(ypad, ker, mode="valid")


class Network:
    def __init__(self, sc: Scenario | None = None, t0=4.5, t1=23.0, dt_h=DT_H):
        self.sc = sc or Scenario()
        self.t0, self.t1, self.dt = t0, t1, dt_h
        self._build_links()
        self._build_cells()
        self._build_paths()
        self._build_demand()
        self._build_nodes()
        self._vsl_init()

    # ------------------------------------------------------------------ ağ
    def _build_links(self):
        sc = self.sc
        self.links: list[Link] = []
        for road in C.ROADS:
            Ls = C.road_lengths(road)
            fwd, rev = _dirs(road)
            for si, ((a, b), L, cls) in enumerate(zip(zip(road.nodes[:-1], road.nodes[1:]), Ls, road.seg)):
                lanes = cls.lanes + sc.extra_lanes.get((road.key, si), 0)
                cm = sc.capacity_mult.get(road.key, 1.0)
                for u, v, d in ((a, b, fwd), (b, a, rev)):
                    self.links.append(Link(len(self.links), road.key, si, u, v, d, lanes, cls.vf,
                                           lanes * cls.q_lane * cm, lanes * cls.rho_jam_lane, L))

    def _build_cells(self):
        dt = self.dt
        vf, Q, rj, dx, lk, pos = [], [], [], [], [], []
        c = 0
        for L in self.links:
            n = max(1, int(round(L.length / DX_TARGET)))
            while n > 1 and L.length / n < L.vf * dt * 1.0001:
                n -= 1
            assert L.length / n >= L.vf * dt, f"CFL ihlali: {L}"
            L.c0, L.n = c, n
            for k in range(n):
                vf.append(L.vf); Q.append(L.Q); rj.append(L.rho_j); dx.append(L.length / n)
                lk.append(L.idx); pos.append(k)
            c += n
        self.N = c
        self.vf = np.array(vf); self.Qbase = np.array(Q); self.rhoj = np.array(rj)
        self.dx = np.array(dx); self.cell_link = np.array(lk); self.cell_pos = np.array(pos)
        self.lanes = np.array([self.links[i].lanes for i in lk], float)
        self.rhoc_base = self.Qbase / self.vf
        self.wv = self.Qbase / (self.rhoj - self.rhoc_base)
        # örgülenme (weaving) kapasite azaltımı: düğüm sonrası ilk 2 hücre
        self.Q = self.Qbase.copy()
        for L in self.links:
            road = C.ROADS_BY_KEY[L.road]
            if not road.main or L.road == "SAHIL":
                continue
            wf = self.sc.weave_override.get(L.a, C.NODES[L.a].weave)
            for k in range(min(2, L.n)):
                self.Q[L.c0 + k] *= wf
        self.is_last = np.zeros(self.N, bool)
        for L in self.links:
            self.is_last[L.c0 + L.n - 1] = True
        self.rho = np.zeros(self.N)
        self.vf_eff = self.vf.copy()        # VSL tarafından değiştirilebilir
        self.Q_eff = self.Q.copy()
        self.no_drop = np.zeros(self.N, bool)

    def _build_paths(self):
        """Her ana yol + yön için hücre sırası ve batıdan (Kartal) kilometre."""
        self.paths = {}
        for road in C.ROADS:
            fwd, rev = _dirs(road)
            Ls = C.road_lengths(road)
            total = sum(Ls)
            for d in (fwd, rev):
                segs = range(len(Ls)) if d == fwd else reversed(range(len(Ls)))
                cells, xs, nodes_x = [], [], []
                for si in segs:
                    L = next(l for l in self.links if l.road == road.key and l.seg == si and l.dir == d)
                    start = sum(Ls[:si]) if d == fwd else sum(Ls[:si + 1])
                    for k in range(L.n):
                        cells.append(L.c0 + k)
                        off = (k + 0.5) * L.length / L.n
                        xs.append(start + off if d == fwd else start - off)
                self.paths[f"{road.key}_{d}"] = dict(cells=np.array(cells), x=np.array(xs),
                                                     road=road.key, dir=d, total=total)
        # düğüm kilometreleri
        self.node_km = {}
        for road in C.ROADS:
            Ls = C.road_lengths(road)
            acc = 0.0
            for i, n in enumerate(road.nodes):
                self.node_km[(road.key, n)] = acc
                if i < len(Ls):
                    acc += Ls[i]

    # --------------------------------------------------------------- talep
    def _build_demand(self):
        sc = self.sc
        self.n_steps = int(round((self.t1 - self.t0) / self.dt))
        tmin = self.t0 + np.arange(int((self.t1 - self.t0) * 60) + 2) / 60.0
        self.tmin = tmin
        profs = {}
        for d in ("W", "E"):
            p = D.profile(d)(tmin)
            full = D.profile(d)(np.linspace(0, 24, 1441))
            p = p / full.max()
            if sc.peak_spread > 0:
                p = (1 - sc.peak_spread) * p + sc.peak_spread * _smooth(p, 75)
            if sc.mode_shift > 0:
                p = p * (1 - sc.mode_shift * np.clip((p - 0.55) / 0.45, 0, 1))
            profs[d] = p * sc.demand_scale * D.CALIBRATION
        self.profs = profs
        self.origins: list[Origin] = []

        def out_link(node, road, d):
            for L in self.links:
                if L.a == node and L.road == road and L.dir == d:
                    return L
            return None

        for (node, road, d), peak in D.BOUNDARY_IN.items():
            L = out_link(node, road, d)
            pk = peak * sc.road_demand_mult.get(road, 1.0)
            self.origins.append(Origin(node, road, d, pk, "sinir", L.idx, L.Q, prof=pk * profs[d]))
        for (node, road), (pw, pe) in D.ONRAMP.items():
            for d, pk in (("W", pw), ("E", pe)):
                L = out_link(node, road, d)
                if L is None:
                    continue
                pk = pk * sc.road_demand_mult.get(road, 1.0)
                cap = max(1900.0, 1.3 * pk)
                o = Origin(node, road, d, pk, "rampa", L.idx, cap, prof=pk * profs[d])
                o.metered = sc.ramp_metering and road in ("D100", "TEM")
                o.rate = cap
                self.origins.append(o)

    # -------------------------------------------------------------- düğümler
    def _build_nodes(self):
        self.nodes = {}
        bnd = {(n, r) for (n, r) in C.BOUNDARY_OUT}
        for key in C.NODES:
            ins = [("L", L.idx) for L in self.links if L.b == key]
            ins += [("O", i) for i, o in enumerate(self.origins) if o.node == key]
            outs = [("L", L.idx) for L in self.links if L.a == key]
            bsinks = [r for (n, r) in bnd if n == key]
            for r in bsinks:
                outs.append(("B", r))
            outs.append(("X", None))      # yerel çıkış (off-ramp)
            beta = np.zeros((len(ins), len(outs)))
            for ii, (kind, idx) in enumerate(ins):
                beta[ii] = self._split_row(key, kind, idx, outs, bsinks)
            # kullanılmayan yerel çıkışı kaldır
            if not beta[:, -1].any():
                outs = outs[:-1]
                beta = beta[:, :-1]
            prio = np.array([self.links[i].Q if k == "L" else self.origins[i].cap for k, i in ins])
            # sınır kapasitesi için ilgili gelen bağlantı
            bcap = {}
            for r in bsinks:
                L = next(l for l in self.links if l.b == key and l.road == r)
                bcap[r] = L.Q
            self.nodes[key] = dict(ins=ins, outs=outs, beta=beta, beta0=beta.copy(), prio=prio, bcap=bcap)

    def _split_row(self, node, kind, idx, outs, bsinks):
        row = np.zeros(len(outs))
        if kind == "O":
            o = self.origins[idx]
            row[outs.index(("L", o.link))] = 1.0
            return row
        Lin = self.links[idx]
        road_in = C.ROADS_BY_KEY[Lin.road]
        w = np.zeros(len(outs))
        has_straight = False
        for j, (k, oi) in enumerate(outs):
            if k == "L":
                Lo = self.links[oi]
                if Lo.road == Lin.road and Lo.b == Lin.a:
                    continue  # U dönüşü yok
                if Lo.road == Lin.road:
                    w[j] = 1.0; has_straight = True
                elif road_in.main:
                    w[j] = D.TRANSFER.get((node, Lo.road), D.DEFAULT_TRANSFER)
                else:
                    w[j] = 1.0 if C.ROADS_BY_KEY[Lo.road].main else 0.15
            elif k == "B":
                if oi == Lin.road:
                    w[j] = 1.0; has_straight = True
                elif not road_in.main:
                    w[j] = 1.0
        # yerel çıkış payı
        if node in {n for (n, _) in C.BOUNDARY_OUT} and road_in.main:
            ex = 0.0
        elif not road_in.main:
            ex = D.DEFAULT_EXIT_CONNECTOR
        elif not has_straight:
            ex = D.END_EXIT
        else:
            pair = D.EXIT_SHARE.get((node, Lin.road), (D.DEFAULT_EXIT_MAIN,) * 2)
            ex = pair[0] if Lin.dir == "W" else pair[1]
        if w.sum() == 0:
            ex = 1.0
        else:
            row[:] = (1 - ex) * w / w.sum()
        row[-1] = ex
        return row

    def sink_cap(self, node, kind, r, t):
        if kind == "X":
            return D.OFFRAMP_CAP_SPECIAL.get(node, D.OFFRAMP_CAP)
        f = 1.0
        for (a, b), fac in C.BOUNDARY_OUT.get((node, r), []):
            if a <= t < b:
                f = fac
        return self.nodes[node]["bcap"][r] * f

    # -------------------------------------------------------------- VSL
    def _vsl_init(self):
        """Ana akım trafik akış kontrolü (MTFC; Carlson vd. 2010).

        Boğazın 0,5–1,75 km yukarısındaki bir bölgede hız sınırı düşürülerek bu
        bölgenin akısı Q_vsl, boğaz kapasitesinin hemen altına ayarlanır. Böylece
        boğaz hiç "tıkanmaz" (kuyruk boğaza değil, hız kontrollü bölgenin
        gerisine yerleşir) ve kapasite düşüşü yaşanmaz. Arada ~0,5 km'lik
        hızlanma alanı bırakılır.
        """
        self.vsl = []
        if not self.sc.vsl:
            return
        for pkey, pos in self.sc.vsl_sites:
            cells = self.paths[pkey]["cells"]
            pos = min(pos, len(cells) - 1)
            zone = cells[max(0, pos - 7):max(0, pos - 2)]
            if len(zone) == 0:
                continue
            self.no_drop[zone] = True
            Qz = float(self.Q[zone].min())
            self.vsl.append(dict(zone=zone, bott=cells[pos], acc=cells[max(0, pos - 1)],
                                 b=1.0, Qt=Qz, Qz=Qz, path=pkey, pos=pos))

    def _apply_vsl(self):
        for v in self.vsl:
            z = v["zone"]
            Qt = v["Qt"]
            if Qt >= v["Qz"] * 0.999:
                self.vf_eff[z] = self.vf[z]; self.Q_eff[z] = self.Q[z]; v["b"] = 1.0
                continue
            # üçgen diyagramın sıkışık dalı ile v_l doğrusunun kesişimi Q_vsl = Qt
            vl = Qt * self.wv[z] / np.maximum(self.wv[z] * self.rhoj[z] - Qt, 1.0)
            vl = np.clip(vl, 0.45 * self.vf[z], self.vf[z])   # en düşük ~40–50 km/h
            rs = self.wv[z] * self.rhoj[z] / (vl + self.wv[z])
            self.vf_eff[z] = vl
            self.Q_eff[z] = np.minimum(self.Q[z], vl * rs)
            v["b"] = float((vl / self.vf[z]).mean())

    def ramp_monitors(self, o):
        """Bir rampa için izlenecek hücreler: katılım sonrası + 5 km içindeki boğazlar."""
        L = self.links[o.link]
        mons = [L.c0 + min(1, L.n - 1)]
        P = self.paths.get(f"{o.road}_{o.dir}")
        if P is not None:
            cells = list(P["cells"])
            if L.c0 in cells:
                k0 = cells.index(L.c0)
                acc = 0.0
                for k in range(k0 + 1, len(cells)):
                    acc += self.dx[cells[k]]
                    if acc > 5.0:
                        break
                    if self.Q[cells[k]] < self.Q[cells[k - 1]] * 0.999:
                        mons.append(cells[k])
        return np.array(mons)


# ---------------------------------------------------------------------------
# Genel düğüm modeli (Tampère vd. 2011)
# ---------------------------------------------------------------------------
def node_model(S, C_, beta, R):
    nI, nJ = beta.shape
    q = np.zeros((nI, nJ))
    act_i = S > 1e-9
    if not act_i.any():
        return q
    Rt = R.astype(float).copy()
    act_j = beta[act_i].sum(0) > 1e-12
    Cij = C_[:, None] * beta
    S = S.copy()
    for _ in range(nI + nJ + 2):
        if not act_i.any():
            break
        denom = Cij[act_i].sum(0)
        a = np.full(nJ, np.inf)
        m = act_j & (denom > 1e-12)
        a[m] = np.maximum(Rt[m], 0) / denom[m]
        js = int(np.argmin(a))
        amin = a[js]
        if not np.isfinite(amin):
            q[act_i] = S[act_i, None] * beta[act_i]
            break
        U = act_i & (beta[:, js] > 1e-12)
        dem = U & (S <= amin * C_)
        if dem.any():
            q[dem] = S[dem, None] * beta[dem]
            Rt -= q[dem].sum(0)
            act_i &= ~dem
        else:
            q[U] = (amin * C_[U])[:, None] * beta[U]
            Rt -= q[U].sum(0)
            act_i &= ~U
            act_j[js] = False
    return q


# ---------------------------------------------------------------------------
@dataclass
class Result:
    net: Network
    t: np.ndarray           # dakika örnek zamanları [saat]
    rho: np.ndarray         # [zaman, hücre] ortalama yoğunluk [araç/km]
    q: np.ndarray           # [zaman, hücre] ortalama çıkış akımı [araç/h]
    queues: np.ndarray      # [zaman, köken] rampa/sınır kuyrukları [araç]
    vsl_b: np.ndarray | None
    metrics: dict

    def speed(self):
        with np.errstate(divide="ignore", invalid="ignore"):
            v = np.where(self.rho > 0.05, self.q / np.maximum(self.rho, 1e-9), self.net.vf[None, :])
        return np.minimum(v, self.net.vf[None, :])


def simulate(net: Network, alpha=C.CAPACITY_DROP, record_every_min=1, verbose=False) -> Result:
    dt = net.dt
    steps_per_min = int(round((1 / 60) / dt))
    nmin = net.n_steps // steps_per_min
    rho_rec = np.zeros((nmin, net.N)); q_rec = np.zeros((nmin, net.N))
    que_rec = np.zeros((nmin, len(net.origins)))
    vsl_rec = np.zeros((nmin, len(net.vsl))) if net.vsl else None
    t_rec = np.zeros(nmin)
    is_last = net.is_last
    internal = ~is_last[:-1]
    TTT = 0.0; TTQ = 0.0; VKT = 0.0; TTFF = 0.0; served = 0.0
    acc_rho = np.zeros(net.N); acc_q = np.zeros(net.N)
    rhoc = net.rhoc_base
    first_cell = {L.idx: L.c0 for L in net.links}
    last_cell = {L.idx: L.c0 + L.n - 1 for L in net.links}

    for step in range(nmin * steps_per_min):
        t = net.t0 + step * dt
        mi = step // steps_per_min
        # kaynaklar: kuyruğa ekle
        for o in net.origins:
            o.queue += o.prof[mi] * dt
        rho = net.rho
        vf = net.vf_eff; Qe = net.Q_eff
        congested = rho > rhoc * 1.02
        Ssend = np.minimum(vf * rho, Qe)
        drop = congested & ~net.no_drop
        Rrecv = np.minimum(net.Q, net.wv * (net.rhoj - rho)).clip(0)
        Rrecv = np.minimum(Rrecv, Qe)
        inflow = np.zeros(net.N); outflow = np.zeros(net.N)
        f = np.minimum(Ssend[:-1], Rrecv[1:])
        # kapasite düşüşü: kuyruktan boşalan akım boğazın kapasitesinin (1−α)'sı
        throat = np.minimum(net.Q[:-1], net.Q[1:]) * (1 - alpha)
        f = np.where(drop[:-1], np.minimum(f, throat), f) * internal
        outflow[:-1] += f; inflow[1:] += f
        # düğümler
        for key, nd in net.nodes.items():
            ins, outs = nd["ins"], nd["outs"]
            S = np.empty(len(ins)); R = np.empty(len(outs))
            for ii, (k, idx) in enumerate(ins):
                if k == "L":
                    S[ii] = Ssend[last_cell[idx]]
                else:
                    o = net.origins[idx]
                    s = min(o.queue / dt, o.cap)
                    if o.metered:
                        s = min(s, o.rate)
                    S[ii] = s
            cong_in = np.array([k == "L" and drop[last_cell[idx]] for k, idx in ins])
            beta = nd["beta"]
            for jj, (k, idx) in enumerate(outs):
                if k == "L":
                    R[jj] = Rrecv[first_cell[idx]]
                    if (cong_in & (beta[:, jj] > 1e-9)).any():
                        R[jj] = min(R[jj], (1 - alpha) * Qe[first_cell[idx]])
                else:
                    R[jj] = net.sink_cap(key, k, idx, t)
            qn = node_model(S, nd["prio"], beta, R)
            qi = qn.sum(1); qj = qn.sum(0)
            for ii, (k, idx) in enumerate(ins):
                if k == "L":
                    outflow[last_cell[idx]] += qi[ii]
                else:
                    net.origins[idx].queue = max(0.0, net.origins[idx].queue - qi[ii] * dt)
            for jj, (k, idx) in enumerate(outs):
                if k == "L":
                    inflow[first_cell[idx]] += qj[jj]
                else:
                    served += qj[jj] * dt
        # metrikler
        TTT += (rho * net.dx).sum() * dt
        TTQ += sum(o.queue for o in net.origins) * dt
        VKT += (outflow * net.dx).sum() * dt
        TTFF += (outflow * net.dx / net.vf).sum() * dt
        # korunum güncellemesi (sonlu hacim)
        net.rho = rho + dt / net.dx * (inflow - outflow)
        acc_rho += net.rho; acc_q += outflow
        if (step + 1) % steps_per_min == 0:
            rho_rec[mi] = acc_rho / steps_per_min
            q_rec[mi] = acc_q / steps_per_min
            que_rec[mi] = [o.queue for o in net.origins]
            t_rec[mi] = net.t0 + (mi + 1) / 60
            acc_rho[:] = 0; acc_q[:] = 0
            _controllers(net, rho_rec[mi], mi, t)
            if vsl_rec is not None:
                vsl_rec[mi] = [v["b"] for v in net.vsl]
    m = dict(TTT=TTT, TTQ=TTQ, VKT=VKT, TTFF=TTFF, served=served,
             delay=TTT + TTQ - TTFF)
    return Result(net, t_rec, rho_rec, q_rec, que_rec, vsl_rec, m)


def _controllers(net: Network, rho_min, mi, t):
    sc = net.sc
    # ALINEA rampa ölçümü (yoğunluk tabanlı), aşağıdaki boğazları da izler (HERO benzeri)
    for o in net.origins:
        if not o.metered:
            continue
        if not hasattr(o, "mons"):
            o.mons = net.ramp_monitors(o)
        ratio = (rho_min[o.mons] / net.rhoc_base[o.mons]).max()
        L = net.links[o.link]
        rc_lane = (L.Q / L.vf) / L.lanes
        K = 45.0 * L.lanes
        o.rate = float(np.clip(o.rate + K * (0.92 - ratio) * rc_lane, 240.0, o.cap))
        if o.queue > RAMP_STORAGE:
            o.rate = o.cap          # kuyruk taşma koruması (şehir içine taşmasın)
    # Değişken hız sınırı (ana akım akış kontrolü; I-denetleyici akı hedefi üzerinde)
    for v in net.vsl:
        rl = max(rho_min[v["bott"]] / net.rhoc_base[v["bott"]], rho_min[v["acc"]] / net.rhoc_base[v["acc"]])
        Qb = net.Q[v["bott"]]
        v["Qt"] = float(np.clip(v["Qt"] + 0.25 * Qb * (0.93 - rl), 0.6 * Qb, v["Qz"]))
    if net.vsl:
        net._apply_vsl()
    # Dinamik rota bilgilendirme
    if sc.route_guidance and mi % 2 == 0:
        _route_guidance(net, rho_min)


def link_times(net: Network, rho_min):
    """Anlık bağlantı seyahat süreleri [dk]."""
    v = np.minimum(net.vf, np.where(rho_min > 0.05,
                   np.minimum(net.vf * rho_min, net.wv * (net.rhoj - rho_min)).clip(1.0) / np.maximum(rho_min, 1e-9),
                   net.vf))
    v = np.clip(v, 3.0, None)
    cell_t = net.dx / v * 60
    tt = np.zeros(len(net.links)); tff = np.zeros(len(net.links))
    for L in net.links:
        sl = slice(L.c0, L.c0 + L.n)
        tt[L.idx] = cell_t[sl].sum()
        tff[L.idx] = (net.dx[sl] / net.vf[sl] * 60).sum()
    return tt, tff


def _path_excess(net, tt, tff, road, node, d):
    """`node`dan yol sonuna kadar (yön d) fazladan gecikme [dk]."""
    r = C.ROADS_BY_KEY[road]
    i = r.nodes.index(node)
    seq = list(range(i, len(r.nodes) - 1)) if d == "E" else list(range(i - 1, -1, -1))
    ex = 0.0
    for si in seq:
        L = next(l for l in net.links if l.road == road and l.seg == si and l.dir == d)
        ex += tt[L.idx] - tff[L.idx]
    return ex


def _route_guidance(net: Network, rho_min):
    tt, tff = link_times(net, rho_min)
    phi = net.sc.guidance_share
    for dn, kroad, tn in D.ROUTE_PAIRS:
        kN = next(l for l in net.links if l.road == kroad and l.dir == "N")
        kS = next(l for l in net.links if l.road == kroad and l.dir == "S")
        for d in ("W", "E"):
            exD = _path_excess(net, tt, tff, "D100", dn, d)
            exT = _path_excess(net, tt, tff, "TEM", tn, d)
            # D-100'den TEM'e kayma
            delta_DT = exD - (exT + tt[kN.idx] - tff[kN.idx])
            delta_TD = exT - (exD + tt[kS.idx] - tff[kS.idx])
            for node, road_in, delta, klink in ((dn, "D100", delta_DT, kN), (tn, "TEM", delta_TD, kS)):
                nd = net.nodes[node]
                p = 1.0 / (1.0 + math.exp(-0.5 * (delta - 3.0)))
                for ii, (k, idx) in enumerate(nd["ins"]):
                    if k != "L":
                        continue
                    L = net.links[idx]
                    if L.road != road_in or L.dir != d:
                        continue
                    b0 = nd["beta0"][ii]
                    row = b0.copy()
                    jk = nd["outs"].index(("L", klink.idx))
                    # düz devam eden çıkışı bul
                    js = None
                    for jj, (kk, oi) in enumerate(nd["outs"]):
                        if kk == "L" and net.links[oi].road == road_in and net.links[oi].dir == d:
                            js = jj
                        if kk == "B" and oi == road_in:
                            js = jj
                    if js is None:
                        continue
                    shift = phi * p * b0[js]
                    row[js] -= shift; row[jk] += shift
                    nd["beta"][ii] = row
