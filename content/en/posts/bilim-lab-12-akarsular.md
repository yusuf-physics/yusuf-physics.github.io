---
title: "Bilim Lab 12 · Rivers and Erosion: Valleys, Meanders, Sediment"
date: 2026-12-16T01:05:00+03:00
summary: "Watch rivers carve land raised by tectonic uplift over millions of years: a branching river network, drainage basins, a concave river profile. A river that meanders and leaves oxbow lakes, and a sediment diagram showing which grain moves at which speed."
tags: ["Bilim Lab", "Geography", "Geomorphology", "River", "Simulation"]
category: "App"
math: true
---

Rainwater runs downhill, gathers and wears away the ground it flows over. This race between the tectonic forces that raise mountains and the rivers that cut them down builds branching valleys, concave river profiles and meanders that wander back and forth over millions of years. In this simulation you can watch all three emerge from a few simple rules. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/12/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/12.jpg" alt="Shaded relief map: a branching blue river network on rising land, with the main river to the sea selected in red" loading="lazy"><figcaption>After one million years: the river network is cutting back into the plateau</figcaption></figure>
</div>

### What's inside

- **Landscape model:** a 64 × 40 km landscape rises every year and rivers wear it down. The branching network, valleys and ridges emerge on their own. Uplift, rock erodibility, rainfall, concavity and hillslope creep can all be changed.
- **Layers:** shaded relief, drainage basins and erosion rate. The sea can be along one edge or on every side (an island).
- **Picking a river:** click a point on the map to select the path its water takes to the sea.
- **Charts:** the long profile of the selected river with the profile expected at steady state, the slope–area relation, and Strahler orders with the bifurcation ratio.
- **Meanders:** an almost straight channel starts to bend, the bends migrate downstream, and when their necks are cut off oxbow lakes are left behind. Sinuosity and meander wavelength are measured.
- **Sediment transport:** whether a grain stays on the bed, rolls along it or travels in suspension, by grain size and flow speed; a physics-based version of the Hjulström diagram.

### Method and validation

The land changes by the stream power law and hillslope diffusion:

$$\frac{\partial z}{\partial t} = U - K A^m S^n + D\nabla^2 z$$

The river term is solved with the implicit method of Braun and Willett (2013).

- **Steady-state profile:** for a one-dimensional river the numerical profile matches the analytical solution (deviation below 0.01%).
- **Slope–area law:** once the two-dimensional landscape reaches steady state, the exponent measured in channel cells is −0.499 (expected −θ = −0.5). The steepness index is log k = 1.999 (expected log(U/K) = 2).
- **Steady state:** the mean erosion rate equals the uplift rate (ratio 1.000).
- **River network:** Horton bifurcation ratio 4.25 (3–5 in natural networks). Hack exponent 0.64 (Hack measured 0.6 in 1957).
- **Meanders:** sinuosity rises from 1.01 to 2.74 and oxbow lakes form. The meander wavelength is about 10 channel widths (10–14 in nature).
- **Sediment:** the Shields threshold is 0.031 for 1 mm sand and 0.056 for 10 mm gravel. 1 mm sand starts to move at 0.46 m/s in 1 m of water, the same order as the Hjulström diagram.

### Simplifications

Rainfall and rock are the same everywhere. Redeposition of eroded material, landslides and glaciers are not modelled; lakes are treated as instantly filled with sediment. The network is resolved on 500 m cells, so it shows the overall pattern rather than individual streams. Time in the meander model is dimensionless and not calibrated to a real river. The cohesive threshold for fine grains is drawn approximately.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
