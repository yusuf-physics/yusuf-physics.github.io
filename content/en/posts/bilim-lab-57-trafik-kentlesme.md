---
title: "Bilim Lab 57 · Traffic and Urbanisation: Phantom Jams, Braess's Paradox and the Scaling of Cities"
date: 2026-12-30T01:15:00+03:00
summary: "Twenty-two cars on a flat, empty circular road. No accident, no junction, no roadworks, yet within minutes cars come to a halt and the jam travels backwards. Build phantom jams yourself with the intelligent driver model and the Nagel–Schreckenberg cellular automaton: reaction delay, noise, a traffic light, a bottleneck and wave-damping automated cars. Wave theory of the queue at a light, Braess's paradox where a new road slows everyone, fractal growth of cities, Zipf's law and Türkiye, urban scaling laws. Checked with 17 tests."
tags: ["Bilim Lab", "Geography", "Simulation"]
category: "App"
math: true
---

In 2008 Sugiyama and colleagues in Nagoya asked 22 drivers to circle a 230-metre track at about 30 km/h with equal spacing. Nothing stood in the way, yet after a while cars began to stop at one spot, and that stopping point travelled around the circle against the traffic. A traffic jam needs no cause: at high enough density a small braking error by one driver grows into a stop-and-go wave. This lab is that circle. You change how drivers behave, the length of the road and the number of cars, create the jam, measure it and try to dissolve it. In the Tools section you move from traffic to the city: queues, road networks, and the shape and size of cities.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/57/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · no install</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/57.jpg" alt="A circular road seen from above: 22 cars coloured by speed; on the right a jam of red, stopped cars, on the opposite side fast green cars. On the right panel mean speed, flow, density and the number of stopped cars, with a string-instability warning" loading="lazy"><figcaption>The Sugiyama circle: a jam with no cause has formed and is moving backwards</figcaption></figure>
</div>

### What's inside

- **The circular road:** cars seen from above, coloured from red (stopped) to green (desired speed). Click a car to select it; follow its speed, gap to the car ahead and acceleration, and make it brake to start a disturbance yourself. A virtual detector measures flow and density every minute; a traffic light and a speed-limited bottleneck can be switched on.
- **Two models:** the **intelligent driver model** (IDM; desired speed, safe time headway, acceleration, comfortable braking, jam distance) and the **Nagel–Schreckenberg** cellular automaton (7.5 m cells, random slowdown probability p). **Reaction delay** and **driver noise** can be added to the IDM.
- **Wave-damping cars:** switch any number of cars to a controller that does not rush into the wave ahead but drives steadily slightly above its own recent average speed. On the 22-car circle even 2 such cars cut the speed spread by about 40 %.
- **Charts:** a **time–space diagram** (last two minutes; jams show up as red bands sloping backwards, the selected car's trajectory in black); the **fundamental diagram** (stable and string-unstable parts of the IDM equilibrium curve, minute-by-minute detector data, the current state); **mean speed and speed spread** over time.
- **Eight presets:** Sugiyama 2008, a single brake, two automated cars, free and dense motorway, urban light, bottleneck, cellular model.
- **Tools:** **queue at a light** (Lighthill–Whitham–Richards theory: shock and discharge waves on a triangular fundamental diagram, a time–space map from the cell transmission model); **Braess's paradox** (4000 drivers; with the shortcut open everyone needs 80 instead of 65 minutes; equilibrium versus social optimum); **city growth** (diffusion-limited aggregation and the Eden model, fractal dimension from mass–radius); **Zipf and Gibrat** (the rank–size rule from proportional random growth, compared with Türkiye's five most populous provinces); **urban scaling** (exponents measured by Bettencourt and colleagues: infrastructure, individual needs, social output); a 6-formula **calculator**.
- **Reference:** IDM and NaSch parameters, nine key studies from Greenshields 1935 to Stern and colleagues 2018 (each loads in one click), Türkiye's five most populous provinces with the Zipf prediction, a timeline from 1913 to 2018, six common misconceptions.
- **Ten-part theory section**, nine "try it yourself" questions, share code, undo, CSV and image download.

### Model

**Intelligent driver model.** Each driver chooses an acceleration from their own speed $v$, the net gap $s$ to the car ahead and the approach rate $\Delta v = v - v_{\text{lead}}$:

$$\dot v = a\left[1-\left(\frac{v}{v_0}\right)^{\delta} - \left(\frac{s^*(v,\Delta v)}{s}\right)^2\right],\qquad s^* = s_0 + vT + \frac{v\,\Delta v}{2\sqrt{ab}} .$$

The uniform equilibrium follows from $s^*(v_e,0)=s\sqrt{1-(v_e/v_0)^\delta}$; the flow is $q=\rho\,v_e$. Whether a disturbance grows or decays as it passes to following cars is decided by the **string stability** criterion: stable if $f_v^2/2 + f_v f_{\Delta v} - f_s \ge 0$ (derivatives at equilibrium). Reaction delay means a driver acts on the situation $\tau$ seconds ago; noise is a random term added to the acceleration. Cars advance in 0.1 s steps.

**Nagel–Schreckenberg.** The road is divided into 7.5 m cells. Every second: accelerate ($v\to\min(v+1,v_{\max})$), slow down to the gap, slow down by one more unit with probability $p$, move.

**Queue at a light.** Traffic obeys a conservation law like a fluid, $\partial_t k + \partial_x q(k) = 0$. The boundary between two traffic states moves at $w=(q_2-q_1)/(k_2-k_1)$. During red the back of the queue grows backwards with the shock between arriving traffic and the jammed state; at green a discharge wave runs backwards from the front; where they meet the queue is longest.

**Braess, Zipf, scaling.** In the Braess network drivers shift to the shortest route until Wardrop equilibrium (method of successive averages). In a Gibrat process each city grows by a random factor each year; a lower barrier that keeps small cities from vanishing pins the tail at $P(>S)\propto S^{-1}$. Scaling is written $Y = Y_0 N^{\beta}$.

### Verification

- **Equilibrium and capacity:** 40 cars released with equal spacing on a 2 km ring reach the exact equilibrium speed after 600 s (difference below $10^{-3}$). With the original IDM values the capacity is 1836 veh/h at a critical density of 27.2 veh/km.
- **String stability:** on a 100-car motorway with 100 m and 60 m gaps the criterion is positive and the disturbance decays; at 20 m and in the Sugiyama setting it is negative and the disturbance grows.
- **Sugiyama:** 22 cars starting at 26.9 km/h show a speed spread of 12.9 km/h after 300 s and the slowest car is stopped. There is no bottleneck.
- **Safety:** with a light, a bottleneck, 0.6 s delay and noise together the smallest net gap is 0.74 m; no car that could stop runs a red. The number of cars, their order and the sum of gaps are conserved.
- **Nagel–Schreckenberg:** at $p=0$ the flow is exactly $\min(\rho v_{\max}, 1-\rho)$; at $p=0.3$ the maximum flow is 0.467 veh/cell/step at density 0.11.
- **Detector:** a 1200 s count gives a flow of 1830 veh/h against $\rho\,\bar v$ = 1829 veh/h.
- **Queue at a light:** queue at the end of red 71.4 m from the formula, 70 m from the cell transmission model; furthest reach 111 and 105 m (one cell is 5 m).
- **Braess:** 65.00 min without the shortcut, 79.99 min with it, social optimum 64.69 min. The BPR function gives exact values.
- **Cities:** fractal dimension of DLA 1.68 (expected 1.71), Eden 2.02. The Gibrat process gives a tail exponent of 1.17. For Türkiye's five most populous provinces the log–log slope is −1.07 and Istanbul's share is 18.33 %.
- **Wave damping:** in the Sugiyama setting with 0, 2 and 11 wave-damping cars the speed spread is 12.4, 5.1 and 0.3 km/h.

All 17 tests can also be run from inside the page. Population figures come from the TÜİK 2024 Address-Based Population Registration System results, scaling exponents from Bettencourt and colleagues (2007).

Sources: B. D. Greenshields, *Proc. Highway Research Board* 14, 448 (1935); J. G. Wardrop, *Proc. Inst. Civ. Eng.* 1, 325 (1952); M. J. Lighthill, G. B. Whitham, *Proc. R. Soc. A* 229, 317 (1955); P. I. Richards, *Oper. Res.* 4, 42 (1956); D. Braess, *Unternehmensforschung* 12, 258 (1968); T. A. Witten, L. M. Sander, *Phys. Rev. Lett.* 47, 1400 (1981); K. Nagel, M. Schreckenberg, *J. Phys. I France* 2, 2221 (1992); C. F. Daganzo, *Transp. Res. B* 28, 269 (1994); M. Bando et al., *Phys. Rev. E* 51, 1035 (1995); X. Gabaix, *Q. J. Econ.* 114, 739 (1999); M. Treiber, A. Hennecke, D. Helbing, *Phys. Rev. E* 62, 1805 (2000); L. M. A. Bettencourt et al., *PNAS* 104, 7301 (2007); Y. Sugiyama et al., *New J. Phys.* 10, 033001 (2008); R. E. Stern et al., *Transp. Res. C* 89, 205 (2018); M. Batty, P. Longley, *Fractal Cities* (1994); M. Treiber, A. Kesting, *Traffic Flow Dynamics* (2013); TÜİK, Address-Based Population Registration System Results (2024).

### Simplifications

The road is a single-lane ring; there is no lane changing, no junctions and no ramps. All human drivers share the same parameters. Reaction delay and noise are added in simple forms, and an emergency-braking rule prevents collisions, so real crashes are not modelled. The wave-damping controller is a teaching simplification, not real automated-vehicle software. The queue tool uses a triangular fundamental diagram for a single road section. The city-growth models ignore terrain, transport and planning. The Türkiye comparison uses only the five most populous provinces, and a province's population is not the same as a city's.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
