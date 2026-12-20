---
title: "Bilim Lab 38 · Tsunami: From Above the Fault to the Streets of the Town"
date: 2026-12-21T02:10:00+03:00
summary: "Follow the ocean lifted by a great subduction earthquake along a cross-section all the way to the coast: jet-plane speed in the open sea, slowing down over the shelf, the sea drawing back first and water climbing onto land. Then see how many hours the wave takes to cross an ocean basin."
tags: ["Bilim Lab", "Geology", "Earthquakes", "Simulation"]
category: "App"
math: true
---

When a great earthquake lifts the sea floor by a few metres, the whole ocean above rises with it. In the open sea this swell is about a metre high and ships do not notice it, but it travels almost as fast as an airliner. Near the coast it slows down, bunches up and grows. The simulation has two views: a 400 km cross-section from the trench to a town, and a fictional 2400 × 1600 km ocean basin. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/38/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/38.jpg" alt="Map of a fictional ocean basin: a coast on the left with a trench parallel to it and a 614 km rupture drawn in red along the trench; a red wave front moving east across the open ocean, red and blue wave patterns behind it, an island in the middle and a coast with a wide shelf on the far side" loading="lazy"><figcaption>1 hour 29 minutes after an Mw 9 earthquake: the leading crest has crossed the mid-ocean ridge and has a little over an hour left to the far coast. Behind it, waves scattered by the island and seamounts</figcaption></figure>
</div>

### What's inside

- **Cross-section:** trench, fault, 400 km of ocean floor, continental slope, shelf and beach; the sea surface exaggerated, and below it the coast at true scale, with houses.
- **Controls:** earthquake magnitude (Mw 7–9.3), ocean depth, shelf width, beach slope.
- **Readouts:** speed in the open sea, arrival time at the coast and whether the sea draws back first, run-up height, inundation distance, fault slip.
- **Ocean map:** a rupture along the trench, islands, seamounts, a mid-ocean ridge and a far coast; five stations, hourly arrival lines, a maximum wave height map; the rupture can be moved.
- **Nine presets** and charts: coastal gauge and offshore buoy, maximum wave along the profile with Green's law, speed against depth; sea level at the stations, arrival time against distance, maximum wave along the coast.
- Tests that run in the browser, CSV and image download.

### Model

The magnitude gives the seismic moment, and scaling relations give the fault's length, width and slip; the uplift of the sea floor is copied to the sea surface. The cross-section solves the nonlinear shallow water equations:

$$\frac{\partial h}{\partial t} + \frac{\partial (hu)}{\partial x} = 0,\qquad \frac{\partial (hu)}{\partial t} + \frac{\partial}{\partial x}\Big(hu^2 + \tfrac12 g h^2\Big) = -g h\frac{\partial b}{\partial x} - \text{friction}$$

The finite volume scheme (second order, HLL flux, Audusse's hydrostatic reconstruction) keeps still water exactly still and can wet and dry cells, so water can run onto land and draw back. Because the wavelength is much longer than the depth, the speed depends only on depth, and in shoaling water the height grows according to Green's law:

$$c = \sqrt{g h},\qquad A \propto h^{-1/4}$$

The map solves the linear form of the same equations on a 10 km grid.

### Validation

- **Speed:** measured speed at 4000 m depth 198.0 m/s (713 km/h); √(gh) = 198.1 m/s.
- **Still water and mass:** on a profile with a beach, still water stirs only at the 10⁻¹³ m/s level over 600 s; mass is conserved to 10⁻¹⁵ while a wave runs onto land and back.
- **Dam break (Ritter 1892):** depths 4.447 and 1.094 m; exact solution 4.444 and 1.090 m.
- **Green's law:** as depth falls from 4000 m to 2000, 1000, 500 and 250 m, the amplitude grows 1.20, 1.41, 1.66 and 1.92 times; the law gives 1.19, 1.41, 1.68 and 2.00.
- **Run-up (Synolakis 1987):** a solitary wave on a 1:19.85 beach reaches R/d = 0.0906; the experiment-based formula gives 0.0949.
- **Two-dimensional spreading:** front speed 200 m/s; crest heights 11.03 and 7.91 cm against 11.23 and 8.08 cm from the exact Hankel-transform solution.

### Simplifications

The cross-section is one-dimensional: the fault is assumed infinitely long across it, and there are no bays or valleys. Fault slip and sea-floor motion are rough estimates from scaling relations. The shallow water equations leave out the slower travel of short waves. Cells in the cross-section are 200 m wide, so run-up below 1 m cannot be resolved. The map is fictional and linear, and shows the height in the sea near the coast rather than run-up on land; Earth's curvature and the Coriolis effect are left out.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
