---
title: "Bilim Lab 05 · Volcanoes: Why Does the Same Magma Flow in One Place and Explode in Another?"
date: 2026-12-14T00:55:00+03:00
summary: "A volcano model that computes pressure, gas bubbles and viscosity at every depth from the magma chamber to the vent. Silica, water, temperature, crystals and ascent speed decide between lava flows, Strombolian bursts, lava fountains, lava domes and Plinian ash columns; with a world and Türkiye volcano map and a VEI comparison."
tags: ["Bilim Lab", "Geology", "Volcanology", "Türkiye", "Simulation"]
category: "App"
math: true
---

Whether a volcano produces a quiet lava flow or a 30 km ash column depends largely on the silica content of the magma, the water dissolved in it and how fast it rises. This simulation raises magma from the chamber to the vent step by step and works out, at every depth, how many bubbles form, whether the gas can escape and how viscous the melt is. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/05/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/05.jpg" alt="Volcano cross-section: magma chamber, bubbly conduit, fragmentation level and a Plinian ash column" loading="lazy"><figcaption>Pinatubo 1991 scenario: fragmentation at 720 m depth, an ash column of about 30 km</figcaption></figure>
</div>

### What's inside

- **Volcano cross-section:** sky, edifice, conduit and magma chamber. Bubbles grow as they rise, and above the fragmentation level the magma turns to ash. At the vent you see a lava flow, ejected lava clots, a fountain, a growing dome or an ash column with its umbrella cloud.
- **Controls:** silica (basalt to rhyolite), dissolved water, temperature, crystal fraction, ascent speed, chamber depth and conduit radius.
- **Scenarios:** Kīlauea 2018, Stromboli, an Etna lava fountain, St. Helens 1980, Pinatubo 1991, the Unzen dome and an illustrative Nemrut rhyolite.
- **Charts:** gas volume fraction against depth (with the no-escape case), viscosity against depth, and viscosity–temperature curves for four rock types.
- **Map:** 37 volcanoes worldwide with plate boundaries, coloured by setting (subduction, rift, hotspot, intraplate). The Türkiye view shows Ağrı, Tendürek, Nemrut, Süphan, Erciyes, Hasan, Göllüdağ, Kula and Karacadağ. Each volcano can load a similar magma into the model.
- **VEI:** erupted volumes of ten large eruptions, from Yellowstone and Toba to Eyjafjallajökull, as logarithmic bars.

### Method and validation

Melt viscosity comes from the Giordano, Russell and Dingwell (2008) model using the oxide composition; crystals are added with the Einstein–Roscoe relation. Water solubility follows Liu et al. (2005). Exsolved water expands as an ideal gas, $\rho_g = PM/RT$. Bubbles rise at their Stokes speed, and once the foam becomes permeable, gas escapes to the conduit walls by Darcy flow. The magma fragments when the gas volume fraction reaches 75% (Sparks 1978). Plume height uses the Mastin et al. (2009) relation.

- Rhyolite viscosity agrees with the independent Hess–Dingwell (1996) model within 0.1–0.5 log units in five cases.
- Dry basalt at 1200 °C gives $10^{1.9}$ Pa·s; nearly dry rhyolite at 800 °C gives $10^{10.1}$ Pa·s.
- Water solubility is 3.9 and 5.9 wt% at 100 and 200 MPa, against about 4 and 6 wt% in experiments.
- The fragmentation depth is 600 m from the stepped calculation and 615 m by bisection (step 15 m).
- All six check scenarios give the expected eruption style: lava flow, Strombolian, fountain, two Plinian and a dome.
- For the estimated mass-flow range of Pinatubo 1991 the plume reaches 36–51 km; observed 35–40 km.

### Simplifications

The model is semi-quantitative. Ascent speed and conduit radius are fixed and pressure is lithostatic; there is no friction or pressure drop along the conduit. CO₂ and sulphur are ignored, and the rhyolite solubility law is used for all compositions. The fragmentation (75%) and fluidity (10⁴·⁵ Pa·s) thresholds really depend on composition and strain rate. Map positions and VEI volumes are approximate.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
