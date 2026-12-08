"""Trafik gerçekten bir akışkan mı? — Mikroskobik halka deneyi.

Sugiyama vd. (2008, New J. Phys. 10, 033001) 230 m'lik bir çembere 22 aracı
koyup sabit hızla sürmelerini istedi; hiçbir engel olmadığı hâlde kendiliğinden
bir "hayalet sıkışıklık" (phantom jam) oluştu ve ~20 km/h hızla GERİYE yürüdü.

Burada aynı deneyi Bando vd. (1995) Optimal Hız Modeli (OVM) ile tekrarlıyoruz:
    dv_n/dt = a [ V(h_n) − v_n ],   h_n = x_{n+1} − x_n  (öndeki araca mesafe)
    V(h) = V1 + V2 tanh(C1 (h − l_c) − C2)

Çıkarımlar:
  1) Araçları "parçacık", yoğunluğu ρ(x,t) = Σ δ(x − x_n) ortalaması olarak
     alırsak süreklilik denklemi ∂ρ/∂t + ∂(ρv)/∂x = 0 KESİNLİKLE sağlanır
     (araç korunumu). Bu yönüyle trafik gerçekten bir akışkandır.
  2) Momentum denklemi ise Navier–Stokes'a benzemez: sürücü yalnız ÖNÜNE
     bakar (anizotropi), tepki süresi 1/a vardır (gevşeme/relaxation), basınç
     yerine "öndekine uyum" vardır. Sonuç: lineer kararsızlık koşulu
          a < 2 V'(h)
     sağlandığında homojen akış kendiliğinden bozulur, "jamiton" denen
     kendi kendini sürdüren yoğunluk dalgaları oluşur. LWR (birinci mertebe)
     bunu üretemez; ikinci mertebe modeller (Payne–Whitham, ARZ,
     Kerner–Konhäuser) üretir.
  3) Kararsız bölgede ölçülen ortalama akım, denge akımından DÜŞÜKTÜR:
     kapasite düşüşünün mikroskobik kökeni budur.
"""
from __future__ import annotations

from dataclasses import dataclass

import numpy as np

V1, V2, C1, C2, LC = 6.75, 7.91, 0.13, 1.57, 5.0   # Bando vd. (1995) parametreleri [m, m/s]


def V(h):
    return V1 + V2 * np.tanh(C1 * (h - LC) - C2)


def dV(h):
    return V2 * C1 / np.cosh(C1 * (h - LC) - C2) ** 2


@dataclass
class RingResult:
    t: np.ndarray
    x: np.ndarray      # [zaman, araç] konum (sarılmamış) [m]
    v: np.ndarray      # [zaman, araç] hız [m/s]
    L: float
    a: float


def simulate_ring(N=40, L=None, h=None, a=1.0, T=900.0, dt=0.05, noise=0.5, seed=1, rec_every=1.0):
    if L is None:
        L = N * h
    h0 = L / N
    rng = np.random.default_rng(seed)
    x = np.arange(N) * h0 + rng.normal(0, noise, N)
    v = np.full(N, V(h0))
    nrec = int(T / rec_every)
    X = np.zeros((nrec, N)); Vv = np.zeros((nrec, N)); tt = np.zeros(nrec)
    every = int(round(rec_every / dt))
    k = 0
    for step in range(int(T / dt)):
        hgap = (np.roll(x, -1) - x) % L
        # RK2 (orta nokta)
        a1 = a * (V(hgap) - v)
        xm = x + 0.5 * dt * v; vm = v + 0.5 * dt * a1
        hm = (np.roll(xm, -1) - xm) % L
        a2 = a * (V(hm) - vm)
        x = x + dt * vm
        v = np.maximum(v + dt * a2, 0.0)
        if (step + 1) % every == 0 and k < nrec:
            X[k] = x; Vv[k] = v; tt[k] = (step + 1) * dt; k += 1
    return RingResult(tt, X, Vv, L, a)


def speed_field(r: RingResult, nbin=400):
    """Araç hızlarını halka üzerinde düzenli bir ızgaraya aktarır: v(x, t)."""
    xg = np.linspace(0, r.L, nbin, endpoint=False)
    F = np.zeros((len(r.t), nbin))
    for k, (X, Vv) in enumerate(zip(r.x, r.v)):
        xm = X % r.L
        o = np.argsort(xm)
        xs = np.r_[xm[o][-1] - r.L, xm[o], xm[o][0] + r.L]
        vs = np.r_[Vv[o][-1], Vv[o], Vv[o][0]]
        F[k] = np.interp(xg, xs, vs)
    return xg, F


def jam_wave_speed(r: RingResult, t_from=None):
    """Sıkışıklık dalgasının yere göre hızı [km/h] (negatif = geriye).

    Hız alanı v(x,t) ardışık kareler arasında çapraz korelasyonla kaydırılır.
    """
    if t_from is None:
        t_from = r.t[-1] * 0.6
    xg, F = speed_field(r)
    sel = np.where(r.t >= t_from)[0]
    dx = xg[1] - xg[0]
    shifts = []
    lag = 30
    for i, j in zip(sel[:-lag], sel[lag:]):
        a_ = F[i] - F[i].mean(); b_ = F[j] - F[j].mean()
        c = np.fft.ifft(np.fft.fft(b_) * np.conj(np.fft.fft(a_))).real
        k = int(np.argmax(c))
        if k > len(xg) // 2:
            k -= len(xg)
        shifts.append(k * dx / (r.t[j] - r.t[i]))
    return float(np.median(shifts)) * 3.6


def density_sweep(hs=np.linspace(9, 45, 25), a=1.0, N=60, T=1200.0):
    """Her ortalama aralık için: denge akımı, ölçülen ortalama akım, hız dalgalanması."""
    rows = []
    for h in hs:
        r = simulate_ring(N=N, h=h, a=a, T=T, rec_every=2.0)
        late = r.t > T * 0.6
        vbar = r.v[late].mean()
        rho = 1000.0 / h                      # araç/km
        rows.append(dict(h=h, rho=rho, q_eq=rho * V(h) * 3.6, q_sim=rho * vbar * 3.6,
                         v_std=r.v[late].std() * 3.6, unstable=bool(a < 2 * dV(h))))
    return rows


def plot_ring(fname, a=1.0):
    import matplotlib
    matplotlib.use("Agg")
    import matplotlib.pyplot as plt
    from .plots import SPEED_CMAP

    N, h = 40, 20.0
    r = simulate_ring(N=N, h=h, a=a, T=900)
    cw = jam_wave_speed(r)
    sw = density_sweep(a=a)
    fig, axes = plt.subplots(1, 2, figsize=(11.5, 4.6))
    ax = axes[0]
    for n in range(N):
        xm = r.x[:, n] % r.L
        br = np.where(np.diff(xm) < 0)[0] + 1
        for seg in np.split(np.arange(len(xm)), br):
            ax.scatter(r.t[seg], xm[seg], c=r.v[seg, n] * 3.6, cmap=SPEED_CMAP, vmin=0, vmax=50, s=0.6)
    ax.set_xlabel("Zaman [s]"); ax.set_ylabel("Halka üzerindeki konum [m]")
    ax.set_title(f"Hayalet sıkışıklık: {N} araç, L={r.L:.0f} m, engel YOK\n"
                 f"sıkışıklık dalgası hızı ≈ {cw:.1f} km/h (geriye)")
    sm = plt.cm.ScalarMappable(cmap=SPEED_CMAP, norm=plt.Normalize(0, 50))
    fig.colorbar(sm, ax=ax, pad=0.01).set_label("Hız [km/h]")
    ax = axes[1]
    rho = np.array([s["rho"] for s in sw]); qe = np.array([s["q_eq"] for s in sw])
    qs = np.array([s["q_sim"] for s in sw]); un = np.array([s["unstable"] for s in sw])
    hh = np.linspace(7.2, 60, 400)
    ax.plot(1000 / hh, 1000 / hh * V(hh) * 3.6, "k-", lw=1.2, label="denge (homojen akış) Q_e(ρ)")
    ax.scatter(rho[~un], qs[~un], c="#1a9850", s=28, label="simülasyon: kararlı", zorder=5)
    ax.scatter(rho[un], qs[un], c="#d7301f", s=28, marker="s", label="simülasyon: kararsız (a < 2V′)", zorder=5)
    ax.set_xlabel("Yoğunluk ρ [araç/km/şerit]"); ax.set_ylabel("Ortalama akım q [araç/h]")
    if un.sum() >= 3:
        vstd = np.array([s_['v_std'] for s_ in sw])
        mid = un & (vstd > 5.0)
        if mid.sum() >= 2:
            c1, c0 = np.polyfit(rho[mid], qs[mid], 1)
            rr = np.linspace(rho[mid].min() - 5, rho[mid].max() + 5, 10)
            ax.plot(rr, c1 * rr + c0, "r--", lw=1, label=f"faz ayrışma doğrusu, eğim = {c1:.1f} km/h")
            coex_slope = c1
    ax.set_title("Mikroskobik modelden çıkan temel diyagram\nkararsız bölgede akış iki faza ayrışır (sıvı–gaz benzeri)")
    ax.grid(alpha=0.3)
    ax.legend(fontsize=8)
    fig.tight_layout(); fig.savefig(fname, dpi=130); plt.close(fig)
    return dict(wave_kmh=cw, coex_slope=locals().get("coex_slope", float("nan")), sweep=sw, N=N, L=r.L, a=a,
                vmax=float((V1 + V2) * 3.6), unstable_range=(float(rho[un].min()), float(rho[un].max())) if un.any() else None)
