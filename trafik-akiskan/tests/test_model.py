"""Model doğrulama testleri:  python -m pytest tests  (veya: python tests/test_model.py)"""
import json
import os
import sys
import tempfile

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from trafik import corridor as C  # noqa: E402
from trafik.ctm import Network, Scenario, node_model, simulate  # noqa: E402
from trafik.fundamental import Triangular, rankine_hugoniot  # noqa: E402


def godunov_1d(rho0, fd, dx, dt, steps):
    """Tek yol, Godunov (CTM) şeması: analitik çözümle karşılaştırmak için."""
    rho = rho0.copy()
    hist = [rho.copy()]
    for _ in range(steps):
        S = np.minimum(fd.vf * rho, fd.Q)
        R = np.minimum(fd.Q, fd.w * (fd.rho_j - rho))
        f = np.minimum(S[:-1], R[1:])
        rho[1:-1] += dt / dx * (f[:-1] - f[1:])
        hist.append(rho.copy())
    return np.array(hist)


def test_riemann_shock_speed():
    """Serbest akış arkasında sıkışık durum: şok hızı Rankine–Hugoniot'a eşit olmalı."""
    fd = Triangular(vf=90.0, Q=1800.0, rho_j=140.0)
    dx, dt = 0.1, 3.0 / 3600
    x = np.arange(600) * dx
    rho_u, rho_d = 15.0, 90.0
    rho0 = np.where(x < 30, rho_u, rho_d)
    H = godunov_1d(rho0, fd, dx, dt, 400)
    pos = [x[np.argmax(h > 0.5 * (rho_u + rho_d))] for h in H]
    t = np.arange(len(H)) * dt
    s_num = np.polyfit(t[50:], pos[50:], 1)[0]
    s_rh = rankine_hugoniot(rho_u, fd.flow(rho_u), rho_d, fd.flow(rho_d))
    assert abs(s_num - s_rh) < 0.5, (s_num, s_rh)
    assert s_rh < 0     # kuyruk sonu geriye yürür


def test_rarefaction_head_speed():
    """Kuyruk başında genleşme fanı: sıkışık bölge −w hızıyla geriye doğru çözülür."""
    fd = Triangular(vf=90.0, Q=1800.0, rho_j=140.0)
    dx, dt = 0.1, 3.0 / 3600
    x = np.arange(600) * dx
    rho0 = np.where(x < 30, 120.0, 0.0)
    H = godunov_1d(rho0, fd, dx, dt, 300)
    # sıkışık (ρ=120) ile kapasite durumu (ρ_c=20) arasındaki geçiş −w ile geriye gider
    pos = [x[np.argmax(h < 70)] for h in H]
    t = np.arange(len(H)) * dt
    s = np.polyfit(t[20:200], pos[20:200], 1)[0]
    assert abs(s - (-fd.w)) < 1.0, (s, -fd.w)


def test_node_model_conservation_and_supply():
    S = np.array([3000.0, 1500.0])
    Cp = np.array([6000.0, 2000.0])
    beta = np.array([[0.9, 0.1], [1.0, 0.0]])
    R = np.array([3200.0, 5000.0])
    q = node_model(S, Cp, beta, R)
    assert (q.sum(0) <= R + 1e-6).all()            # arz kısıtı
    assert (q.sum(1) <= S + 1e-6).all()            # talep kısıtı
    # FIFO: 1. girişin dönüş oranları korunur
    assert abs(q[0, 1] / q[0].sum() - 0.1) < 1e-9
    # birleşimde toplam, aşağı akım arzına eşit (kayıp yok)
    assert abs(q[:, 0].sum() - 3200.0) < 1e-6


def test_network_vehicle_conservation():
    """Ağa giren araç = çıkan + ağda kalan + kuyrukta bekleyen (kütle korunumu)."""
    net = Network(Scenario(), t0=6.0, t1=9.0)
    arrivals = sum(o.prof[: net.n_steps // 10].sum() * 10 * net.dt for o in net.origins)
    res = simulate(net)
    inside = (net.rho * net.dx).sum()
    queued = sum(o.queue for o in net.origins)
    served = res.metrics["served"]
    assert abs(arrivals - (served + inside + queued)) / arrivals < 1e-6, (arrivals, served, inside, queued)
    assert (res.rho >= -1e-9).all()
    assert (res.rho <= net.rhoj[None, :] * 1.0001).all()


def test_osm_processing_synthetic():
    """Sentetik Overpass çıktısı: D-100 kavşaklarından geçen iki yönlü tek-yön yollar."""
    from trafik import osm
    els = []
    r = C.ROADS_BY_KEY["D100"]
    for k, (a, b) in enumerate(zip(r.nodes[:-1], r.nodes[1:])):
        A, B = C.NODES[a], C.NODES[b]
        for off in (+0.0003, -0.0003):
            g = [{"lat": A.lat + (B.lat - A.lat) * s + off, "lon": A.lon + (B.lon - A.lon) * s} for s in np.linspace(0, 1, 12)]
            els.append({"type": "way", "id": 100 * k + (off > 0), "geometry": g,
                        "tags": {"ref": "D 100", "oneway": "yes", "lanes": "4", "highway": "trunk", "maxspeed": "82"}})
    old = osm.CACHE
    with tempfile.TemporaryDirectory() as d:
        osm.CACHE = os.path.join(d, "o.json")
        try:
            out = osm.process({"elements": els})
            assert all(L is not None for L in out["D100"]["lengths"])
            assert out["D100"]["lanes"][0] == 4.0
            straight = [C.haversine_km(C.NODES[a], C.NODES[b]) for a, b in zip(r.nodes[:-1], r.nodes[1:])]
            for L, s in zip(out["D100"]["lengths"], straight):
                assert abs(L - s) / s < 0.1
        finally:
            osm.CACHE = old


if __name__ == "__main__":
    for name, fn in list(globals().items()):
        if name.startswith("test_"):
            fn()
            print("✓", name)
