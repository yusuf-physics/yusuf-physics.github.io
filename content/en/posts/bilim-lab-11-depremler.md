---
title: "Bilim Lab 11 · Earthquakes and Seismic Waves: How the Ground Speaks"
date: 2026-12-16T00:55:00+03:00
summary: "Watch P, S and surface waves spread in scenarios of the 1999 İzmit and 2023 Pazarcık earthquakes, read the S−P time from seismograms and find the epicentre with three circles. Fault types, wave types, moment magnitude, energy, and the Gutenberg–Richter and Omori laws."
tags: ["Bilim Lab", "Geology", "Earthquake", "Seismology", "Simulation"]
category: "App"
math: true
---

When a fault breaks, the ground speaks in waves that run at different speeds. The fast P wave arrives first, then the stronger S wave, and last the destructive surface waves. In this simulation you can watch an earthquake's waves spread across a map, find the earthquake from the stations' records yourself, and try out fault types and the physics behind the magnitude scale. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/11/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/11.jpg" alt="Schematic map of south-eastern Anatolia: the East Anatolian Fault, stations and blue P, red S and orange surface wave rings spreading from the epicentre" loading="lazy"><figcaption>The 2023 Pazarcık scenario: waves reaching the stations</figcaption></figure>
</div>

### What's inside

- **Three scenarios:** 1999 İzmit (North Anatolian Fault), 2023 Pazarcık (East Anatolian Fault) and an open area where you place the stations. Tap the map to move the epicentre and drag the stations.
- **Wave propagation:** P, S and surface wavefronts spread at 1–30 times real time; stations change colour as the waves arrive.
- **Seismograms:** each station's record, with the P and S arrivals and the S−P time between them. Random picking errors of any size can be added.
- **Locating the epicentre:** each station's S−P time gives a distance circle; the point where the circles meet is found by least squares, with its distance from the true epicentre.
- **Travel-time curve**, focal depth, P-wave speed and the vP/vS ratio.
- **Fault types:** blocks slipping on normal, reverse and strike-slip faults, with examples from Türkiye.
- **Wave types:** particle motion in P, S, Rayleigh and Love waves.
- **Magnitude and energy:** moment magnitude, radiated energy and TNT equivalent from rupture length, width and slip; the İzmit, Pazarcık, Tōhoku and Chile earthquakes are ready-made.
- **Gutenberg–Richter and Omori laws:** the magnitude distribution of a synthetic catalogue and the decay of aftershocks after a large earthquake.

### Method and validation

The crust is treated as a uniform medium. Distance comes from the S−P time as

$$d = \Delta t_{S-P}\,\frac{v_P v_S}{v_P - v_S}$$

and magnitude from $M_w = \tfrac{2}{3}(\log_{10} M_0 - 9.1)$ with $M_0 = \mu L W D$.

- **S−P rule:** for $v_P$ = 6 km/s and $v_S = v_P/\sqrt{3}$, 8.2 km per second, in line with the USGS rule of “about 5 miles per second”.
- **Epicentre:** with perfect picks the error is zero in both scenarios. With 0.3 s picking errors, the mean error over 150 trials is 2.4–2.6 km.
- **Magnitude:** a 145 km long, 20 km wide rupture slipping 3 m gives Mw 7.54 (İzmit, observed 7.4–7.6). 350 km, 18 km and 4 m give Mw 7.85 (Pazarcık, observed 7.8).
- **Energy:** one magnitude unit is 31.6 times the energy, two units 1000 times. The energy of the Hiroshima bomb (15 kilotons of TNT) corresponds to Mw 6.0.
- **Gutenberg–Richter:** in a synthetic catalogue of 5000 events with b = 0.8 / 1.0 / 1.2, Aki's method finds 0.81 / 1.03 / 1.19.
- **Omori:** the numerical and analytical aftershock integrals agree (5.193).

Epicentre locations and magnitudes are from the USGS and Wikipedia. The scaling relations are from Wells and Coppersmith (1994) and the aftershock model from Reasenberg and Jones (1989). All sources are listed in the simulation's “Yöntem” (method) section.

### Simplifications

The map is schematic: fault lines are approximate traces and the stations are hypothetical seismometers placed at city locations. The real crust is layered, and waves refract and reflect. A large earthquake does not start at a single point; it is a rupture running for seconds along hundreds of kilometres of fault. The seismograms and aftershock counts are teaching models. The simulation cannot be used for earthquake prediction or hazard assessment.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
