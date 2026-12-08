"""Boğum (darboğaz) noktalarının tespiti ve akışkan parametrelerinin çıkarılması.

Etkin boğum tanımı (Daganzo 1997): x konumunda, hemen YUKARI akımda sıkışık
(kuyruk), hemen AŞAĞI akımda serbest akış varsa x etkin bir boğumdur.
Akışkan dilinde:
  * Boğumun kendisi = "kısılma boğazı" (nozzle throat): akım burada kapasiteye
    kilitlenir (choked flow). Karakteristik hız c = dQ/dρ sıfırdan geçer.
  * Kuyruğun sonu  = şok dalgası (ρ'da sıçrama), hızı Rankine–Hugoniot ile.
  * Kuyruğun başı  = seyrelme (genleşme) fanı: araçların "açıldığı" yer.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np

from . import corridor as C
from .ctm import Result
from .fundamental import rankine_hugoniot


@dataclass
class Bottleneck:
    path: str
    pos: int                 # boğazdaki ilk serbest hücrenin yol üzerindeki sırası
    x_km: float              # Kartal'dan km
    node: str                # en yakın kavşak
    node_dist: float
    cause: str
    minutes: int
    t_start: float
    t_end: float
    max_queue_km: float
    max_queue_veh: float
    delay_vehh: float
    Q_cap: float             # boğaz nominal kapasitesi [araç/h]
    q_discharge: float       # gözlenen boşalma akımı [araç/h]
    demand_peak: float       # kuyruğa gelen zirve akım (15 dk) [araç/h]
    lanes_up: int
    lanes_down: int
    vf: float
    rho_c_lane: float
    w: float
    shock_sim: float         # büyüme evresi: simülasyondan ölçülen kuyruk sonu hızı [km/h]
    shock_rh: float          # büyüme evresi: Rankine–Hugoniot tahmini [km/h]
    clear_sim: float         # çözülme evresi (kuyruk sonu ileri yürür) [km/h]
    clear_rh: float
    t_peak: float

    @property
    def dc_ratio(self):
        return self.demand_peak / max(self.Q_cap, 1)

    @property
    def drop_pct(self):
        return 100 * (1 - self.q_discharge / max(self.Q_cap, 1))


PATH_NAMES = {
    "D100_W": "D-100 İstanbul yönü", "D100_E": "D-100 Gebze yönü",
    "TEM_W": "TEM İstanbul yönü", "TEM_E": "TEM Gebze yönü",
    "SAHIL_W": "Sahil yolu İstanbul yönü", "SAHIL_E": "Sahil yolu Gebze yönü",
}


def find_bottlenecks(res: Result, paths=("D100_W", "D100_E", "TEM_W", "TEM_E", "SAHIL_W", "SAHIL_E"),
                     v_thr=0.55, min_minutes=15) -> list[Bottleneck]:
    net = res.net
    V = res.speed()
    out = []
    for pk in paths:
        P = net.paths[pk]
        cells = P["cells"]; xs = P["x"]
        vf = net.vf[cells]
        cong = V[:, cells] < v_thr * vf[None, :]           # [t, s] (s akış yönünde)
        # baş: sıkışık s, serbest s+1 (veya yol sonu)
        head = np.zeros_like(cong)
        head[:, :-1] = cong[:, :-1] & ~cong[:, 1:]
        head[:, -1] = cong[:, -1]
        counts = head.sum(0)
        cand = np.where(counts >= 3)[0]
        # yakın adayları (≤ 4 hücre) birleştir
        groups = []
        for s in cand:
            if groups and s - groups[-1][-1] <= 4:
                groups[-1].append(s)
            else:
                groups.append([s])
        road = P["road"]
        node_x = {n: net.node_km[(road, n)] for n in C.ROADS_BY_KEY[road].nodes}
        for g in groups:
            tot = int(counts[g].sum())
            if tot < min_minutes:
                continue
            s_head = int(g[np.argmax(counts[g])])
            active_t = np.where(head[:, g].any(1))[0]
            # kuyruk uzunluğu (baştan geriye bitişik sıkışık hücreler)
            qlen = np.zeros(len(res.t)); qveh = np.zeros(len(res.t)); tail = np.full(len(res.t), -1)
            delay = 0.0
            for ti in active_t:
                s = s_head
                if not cong[ti, s]:
                    # baş bir hücre kaymış olabilir
                    near = [k for k in g if cong[ti, k] and (k == len(cells) - 1 or not cong[ti, k + 1])]
                    if not near:
                        continue
                    s = near[0]
                k = s
                while k >= 0 and cong[ti, k]:
                    k -= 1
                seg = cells[k + 1:s + 1]
                qlen[ti] = net.dx[seg].sum()
                qveh[ti] = (res.rho[ti, seg] * net.dx[seg]).sum()
                tail[ti] = k + 1
                v = V[ti, seg]
                delay += (res.rho[ti, seg] * net.dx[seg] * (1 - v / net.vf[seg])).sum() / 60.0
            dn = min(s_head + 2, len(cells) - 1)
            c_dn = cells[dn]; c_bz = cells[min(s_head + 1, len(cells) - 1)]
            c_up = cells[max(s_head - 3, 0)]
            Qcap = float(net.Q[c_bz])
            qdis = float(np.mean(res.q[active_t, c_bz])) if len(active_t) else 0.0
            lanes_up = int(net.lanes[cells[s_head]]); lanes_dn = int(net.lanes[c_dn])
            # neden?
            # bitişik düğüm
            xb = 0.5 * (xs[s_head] + xs[min(s_head + 1, len(xs) - 1)])
            node, nd = min(((n, abs(x - xb)) for n, x in node_x.items()), key=lambda z: z[1])
            if s_head == len(cells) - 1:
                cause = "aşağı akım sınırı (koridor dışından geri taşan kuyruk)"
            elif lanes_dn < lanes_up:
                cause = f"şerit azalması ({lanes_up}→{lanes_dn})"
            elif net.Q[c_bz] < net.Qbase[c_bz] * 0.999:
                cause = "kavşak katılımı + örgülenme (weaving)"
            else:
                cause = "katılım (on-ramp) / çıkış rampası etkileşimi"
            # zirve talep: kuyruk sonunun hemen yukarısındaki serbest hücre akımı (15 dk kayan ort.)
            dem = []
            for ti in active_t:
                k = tail[ti] - 2
                if k >= 0:
                    dem.append(res.q[ti, cells[k]])
            dem = np.array(dem) if dem else np.array([qdis])
            dem15 = np.convolve(dem, np.ones(15) / 15, mode="valid") if len(dem) >= 15 else dem
            # şok hızı: kuyruk sonu konumu büyüme evresinde
            sh_sim, sh_rh, cl_sim, cl_rh = _shock(res, P, tail, active_t, qlen, pk)
            ipk = int(np.argmax(qlen))
            # ana etkinlik dönemi: zirveyi içeren, ≤10 dk boşluklu kesintisiz dönem
            runs, cur = [], [active_t[0]]
            for a_, b_ in zip(active_t[:-1], active_t[1:]):
                if b_ - a_ > 10:
                    runs.append(cur); cur = []
                cur.append(b_)
            runs.append(cur)
            main = max(runs, key=lambda r: qlen[r].max())
            out.append(Bottleneck(
                path=pk, pos=s_head + 1, x_km=float(xb), node=node, node_dist=float(nd), cause=cause,
                minutes=tot, t_start=float(res.t[main[0]]), t_end=float(res.t[main[-1]]),
                max_queue_km=float(qlen.max()), max_queue_veh=float(qveh.max()), delay_vehh=float(delay),
                Q_cap=Qcap, q_discharge=qdis, demand_peak=float(dem15.max()),
                lanes_up=lanes_up, lanes_down=lanes_dn, vf=float(net.vf[c_dn]),
                rho_c_lane=float(net.rhoc_base[c_dn] / net.lanes[c_dn]), w=float(net.wv[c_dn]),
                shock_sim=sh_sim, shock_rh=sh_rh, clear_sim=cl_sim, clear_rh=cl_rh, t_peak=float(res.t[ipk])))
    out.sort(key=lambda b: -b.delay_vehh)
    return out


def _shock(res, P, tail, active_t, qlen, pk):
    """Kuyruk sonunun (şokun) hızını ölç ve Rankine–Hugoniot ile karşılaştır.

    10 dakikalık pencerelerde kuyruk sonunun konumuna doğru uydurulur (sayısal
    şok hızı) ve aynı pencerenin ortasında şokun iki yanındaki durumlardan
    s = (q_d − q_u)/(ρ_d − ρ_u) hesaplanır. İşaret: akış yönünde pozitif;
    negatif = şok geriye (yukarı akıma) yürüyor.
    """
    net = res.net
    cells = P["cells"]
    dist = np.concatenate([[0], np.cumsum(net.dx[cells])])
    valid = np.array([ti for ti in active_t if tail[ti] >= 0])
    if len(valid) < 12:
        return (float("nan"),) * 4
    sims, rhs = [], []
    for i0 in range(0, len(valid) - 10, 5):
        w = valid[i0:i0 + 10]
        if w[-1] - w[0] != 9:
            continue
        pos = np.array([dist[tail[ti]] for ti in w])
        if np.abs(np.diff(pos)).max() > 1.2 or abs(pos[-1] - pos[0]) < 0.3:
            continue          # kuyruk birleşmesi veya duran kuyruk
        slope = np.polyfit(res.t[w], pos, 1)[0]
        ti = w[5]; k = tail[ti]
        up = cells[max(k - 4, 0):max(k - 1, 0)]
        dn = cells[k + 1:k + 4]
        if len(up) == 0 or len(dn) == 0:
            continue
        rho_u = res.rho[ti, up].mean(); q_u = res.q[ti, up].mean()
        rho_d = res.rho[ti, dn].mean(); q_d = res.q[ti, dn].mean()
        if rho_d < 1.1 * net.rhoc_base[dn].mean() or rho_u > net.rhoc_base[up].mean():
            continue
        s = rankine_hugoniot(rho_u, q_u, rho_d, q_d)
        if np.isfinite(s):
            sims.append(slope); rhs.append(s)
    sims, rhs = np.array(sims), np.array(rhs)
    out = []
    for m in (sims < 0, sims > 0):
        out += [float(np.median(sims[m])), float(np.median(rhs[m]))] if m.any() else [float("nan")] * 2
    return tuple(out)


def summarize_metrics(res: Result):
    m = dict(res.metrics)
    m["avg_speed"] = m["VKT"] / max(m["TTT"], 1e-9)
    m["queue_max"] = float(res.queues.sum(1).max())
    return m


def peak_speed_by_link(res: Result, t_from, t_to):
    """Her bağlantı için verilen zaman aralığında hücre ortalama hızları."""
    V = res.speed()
    sel = (res.t >= t_from) & (res.t <= t_to)
    vm = V[sel].mean(0)
    out = {}
    for L in res.net.links:
        out[L.idx] = vm[L.c0:L.c0 + L.n]
    return out
