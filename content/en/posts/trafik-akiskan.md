---
title: "Is Traffic a Fluid? A Fluid-Dynamics Simulation of the Kartal–Gebze Corridor"
date: 2026-12-08
summary: "An open-source Python application that simulates the D-100, TEM, the coastal road and their connectors in Istanbul with the LWR fluid model: bottlenecks, shock waves, phantom jams and remedies."
tags: ["Physics", "Fluid Dynamics", "Simulation", "Traffic", "Software"]
category: "Project"
simulasyon: true
simImage: "/trafik/uzay_zaman_hiz.webp"
math: true
---

At the eastern edge of Istanbul, between Kartal and Gebze, the same queues form in the same places every morning and evening. That regularity raises a question: although traffic is made of drivers who each decide for themselves, does it behave **like a fluid** in aggregate? If so, the tools of fluid dynamics can tell us where congestion starts, how it spreads and how it might be relieved.

To test this I built a road network made up of the **D-100 (E-5)**, the **TEM motorway (O-4)**, the **coastal road / Ankara Avenue** and the five connector roads that link them. I then wrote an open-source Python application that simulates a full day on this network.

<figure>
  <img src="/trafik/harita_zirve_hiz.webp" alt="Peak-hour speed map of the Kartal–Gebze corridor" loading="lazy">
  <figcaption>Average speeds computed by the model at peak hours (Turkish labels). Top: morning, towards Istanbul. Bottom: evening, towards Gebze. ★ marks active bottlenecks.</figcaption>
</figure>

### Model: a continuity equation for traffic

Lighthill, Whitham (1955) and Richards (1956) treated traffic as a one-dimensional compressible fluid. For density $\rho(x,t)$ [veh/km] and flow $q$ [veh/h], conservation of vehicles reads

$$
\frac{\partial \rho}{\partial t} + \frac{\partial q}{\partial x} = s(x,t) - e(x,t),
$$

where $s$ is vehicles joining from on-ramps and $e$ is vehicles leaving through off-ramps. The system is closed by an "equation of state", the triangular **fundamental diagram**:

$$
q = Q(\rho) = \min\big(v_f\,\rho,\; w\,(\rho_j - \rho)\big).
$$

Here $v_f$ is the free-flow speed, $\rho_j$ the jam density and $w$ the speed at which disturbances travel **backwards** in congested traffic. In this picture:

- the end of a queue is a **shock wave**;
- the head of a queue, where cars accelerate away, is an **expansion fan**;
- a bottleneck is the throat of a **choked nozzle**, where flow locks at capacity.

The equation is solved with a **Godunov finite-volume scheme**, known in traffic engineering as the Cell Transmission Model (Daganzo 1994). The network is split into 902 cells of about 250 m, with a 6 s time step that satisfies the CFL condition. At junctions, the node model of Tampère et al. (2011) keeps vehicles from piling up and preserves their order. I also added the observed **capacity drop**: a queue discharges at roughly 8% below free-flow capacity. Pure LWR does not have this effect, but real traffic does.

<figure>
  <img src="/trafik/temel_diyagram.webp" alt="Flow–density diagram for D-100 and TEM" loading="lazy">
  <figcaption>The equation of state of traffic. Left branch: free flow; right branch: congestion. Dots are 1-minute averages from the simulation.</figcaption>
</figure>

### Is traffic really a fluid?

**Partly.** At scales of hundreds of metres and several minutes, traffic behaves like a fluid that obeys a conservation law.

- **Shock waves:** I measured the speed of each queue's tail directly in the simulation and compared it with the Rankine–Hugoniot prediction from the states on either side of the shock:
  $$s = \frac{q_2 - q_1}{\rho_2 - \rho_1}$$
  Across ten comparisons the mean difference was **0.8 km/h**. How fast a queue grows and how fast it dissolves can be predicted quantitatively with shock theory.
- **Backward waves:** In congested traffic, information travels against the flow at 5–15 km/h. These waves are the slanted red edges in the diagram below.

<figure>
  <img src="/trafik/uzay_zaman_hiz.webp" alt="Space–time speed diagrams for both directions of D-100 and TEM" loading="lazy">
  <figcaption>Space–time speed field, 05:00–23:00 (Turkish labels). The backward-leaning edges of the red regions are shock waves; dashed lines mark bottlenecks.</figcaption>
</figure>

But traffic is not a classical fluid:

- **Pressure is one-directional.** Drivers only look ahead, so information never travels forward faster than the cars themselves. In an ordinary fluid, pressure acts in every direction.
- **There are few particles.** A road section holds hundreds of vehicles, not ~10²³ molecules, so fluctuations are large.
- **Reaction time replaces viscosity.** This can make uniform flow unstable.

To show the last point I reproduced the well-known experiment of Sugiyama et al. (2008) with the Bando optimal-velocity model. Forty cars drive on an 800 m ring with no obstacle, yet a **phantom jam** forms on its own and travels backwards at **10.3 km/h**. When density is varied, the system separates into two "phases", free flow and stopped queue, much like a liquid–gas transition. The slope of the line joining the two phases (−10.2 km/h) matches the directly measured wave speed.

<figure>
  <img src="/trafik/halka_hayalet_sikisiklik.webp" alt="Phantom jams and phase separation in the ring experiment" loading="lazy">
  <figcaption>Left: jams that form spontaneously on an obstacle-free ring and travel backwards. Right: in the unstable range the flow separates into two phases (Turkish labels).</figcaption>
</figure>

### Bottlenecks

An active bottleneck is a point with a queue directly behind it and free flow directly ahead. The model finds five:

| # | Location | Time | Cause | Longest queue |
|---|---|---|---|---|
| B1 | D-100 at Tuzla İçmeler, towards Gebze | 17:20–21:49 | lane drop 4→3 | 15.8 km |
| B2 | TEM at Kurtköy, towards Gebze | 17:21–21:33 | lane drop 4→3 | 8.3 km |
| B3 | TEM at Şekerpınar, towards Istanbul | 07:14–12:00 | lane drop 4→3 | 5.8 km |
| B4 | D-100 at Tuzla Şifa, towards Istanbul | 07:17–12:01 | merging and lane changing (weaving) | 13.5 km |
| B5 | D-100 at Çayırova, towards Istanbul | 10:25–11:52 | on-ramp merge | 9.9 km |

At every bottleneck, traffic opens up just downstream of the throat. B4 is especially instructive: the queue persists for hours even though the arriving flow is below nominal capacity, because once a queue has formed the throat passes fewer vehicles. The flow that starts congestion differs from the flow that sustains it. This is **hysteresis**, and its practical lesson is clear: preventing a jam is far easier than clearing one.

### Remedies

I re-ran the same day with eight different measures. The table shows the change in total daily delay.

<figure>
  <img src="/trafik/senaryolar.webp" alt="Comparison of total delay and average speed across scenarios" loading="lazy">
  <figcaption>Effect of each scenario on total daily delay and network average speed (Turkish labels).</figcaption>
</figure>

| Scenario | Change in delay |
|---|---|
| Control and demand measures combined (no new lanes) | −80% |
| One extra lane at the bottlenecks | −63% |
| 12% of peak demand shifted to rail | −58% |
| Work start times spread over 06:30–09:30 | −42% |
| Heavy-vehicle management at peak hours | −39% |
| Variable speed limits | −7% |
| Real-time route guidance (D-100 ↔ TEM) | −2% |
| Ramp metering (ALINEA) | −2% |

What the results show:

- **Reducing demand is the strongest lever.** Queueing delay grows roughly with the **square** of the excess of demand over capacity, so removing a small share of the peak shortens queues disproportionately.
- **New lanes need careful planning.** Widening a throat clears the queue there, but the bottleneck **migrates** to the next lane drop: the longest queue grew from 15.8 km to 18.8 km. In fluid terms, enlarging a nozzle throat moves the choking to the next constriction.
- **Variable speed limits give a limited but real gain.** By holding the inflow just below the throat's capacity, they stop it from choking and recover the share lost to the capacity drop.
- **Ramp metering and route guidance do little on this corridor.** Most bottlenecks are fed by mainline traffic rather than by ramps, and since D-100 and TEM are saturated at the same time, there is no spare capacity to shift between them.

### Limitations

Junction positions are approximate (±300 m), read from OpenStreetMap. Lane counts, capacities and daily demand are estimates; I tuned demand so the model reproduces the known daily congestion pattern of the corridor. The **locations of the bottlenecks and the differences between scenarios** are therefore more reliable than the absolute numbers. Hourly speed data from the Istanbul Metropolitan Municipality open-data portal and KGM traffic counts can be fed into the code for proper calibration. The application also includes a command that downloads the real road geometry and lane tags from OpenStreetMap.

### Installation

Requires Python 3.10+ with `numpy` and `matplotlib`:

```bash
git clone https://github.com/yusuf-physics/yusuf-physics.github.io
cd yusuf-physics.github.io/trafik-akiskan
pip install -r requirements.txt
python run.py              # full-day simulation, bottlenecks, scenarios, figures and report (~2.5 min)
python run.py harita       # download real road geometry from OpenStreetMap
python run.py halka        # phantom-jam ring experiment
```

Source code, the detailed (Turkish) report and tests: [github.com/yusuf-physics/yusuf-physics.github.io/tree/main/trafik-akiskan](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/trafik-akiskan)
