---
title: "Bilim Lab 18 · The Rock Cycle and Minerals: A Hundred Million Years of a Sand Grain"
date: 2026-12-18T00:51:00+03:00
summary: "Follow a piece of rock from magma to volcano, from river to sea floor, from a mountain root back to magma. Metamorphic facies and the wet granite solidus on a pressure–temperature diagram, cooling rate and crystal size, a Mohs scratch-test game and a box model of the global rock cycle."
tags: ["Bilim Lab", "Geology", "Rock cycle", "Simulation"]
category: "App"
math: true
---

A sand grain in your hand was once inside a granite, and the granite was once magma. Rocks melt, cool, break apart, get carried away, buried, squeezed and heated, and melt again. One turn of this cycle can take hundreds of millions of years. In this simulation you can follow a piece of rock step by step, see how pressure and temperature change it, and identify minerals yourself with hardness, streak and density tests. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/18/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/18.jpg" alt="A coloured cross-section of the crust from an ocean trench to a mountain belt: isotherms, the subducting ocean plate, a volcano and magma chamber, a granite pluton; a trail from the sea basin to the mountain root and an orange dot at 31 km depth marking migmatite; on the right the rock name, elapsed time, depth, pressure and temperature" loading="lazy"><figcaption>The “mud to gneiss and granite” journey at 21.9 million years: the shale became gneiss at 30 km, crossed the wet granite solidus at 31.3 km (631 °C, 8.6 kbar) and turned into migmatite; the melt is starting to rise</figcaption></figure>
</div>

### What's inside

- **Cross-section and journey:** in a section from an ocean trench through a volcanic arc to a mountain belt, a piece of rock becomes magma, volcanic or plutonic rock, a grain, loose sediment, sedimentary rock, metamorphic rock and magma again. The duration of every step is computed from realistic rates, from settling that takes seconds to uplift that takes tens of millions of years.
- **Choices:** at each fork (eruption or pluton; uplift, collision or subduction; exhumation or melting) you choose, or leave it to automatic choice. Six preset journeys: granite to sandstone, mud to gneiss and granite, limestone to marble, ocean crust to blueschist and eclogite, the Cappadocia ignimbrite, and a free cycle.
- **Controls:** surface heat flow (geotherm), uplift and sedimentation rates, plate convergence rate and the grain followed after weathering (clay, silt, sand, gravel, dissolved carbonate).
- **Pressure–temperature diagram:** metamorphic facies, the wet granite solidus, the kyanite–andalusite–sillimanite boundaries, geotherms and the path of the rock. Next to it a depth–time chart and a journey log you can download as CSV.
- **Magma and crystal size:** cooling bodies from 2 cm to 10 km thick; hand-specimen and magnifier views, a crystal size vs cooling rate chart and Bowen's reaction series.
- **Mineral identification game:** scratch an unknown mineral with a fingernail, copper coin, knife, glass, steel file or the Mohs kit, rub it on a streak plate, weigh it in air and water, add acid; a table of 28 minerals and the Mohs scale compared with absolute hardness.
- **Box model:** a five-box global rock cycle; change erosion, metamorphism or melting and watch the crust settle into a new balance.
- **Examples from Türkiye:** the Cappadocia ignimbrite, Marmara and Afyon marble, the blueschists and eclogites of the Tavşanlı zone, the Pamukkale travertines, and the boron minerals of Emet and Bigadiç.

### Model

Pressure is the weight of the overlying rock (crust 2800, mantle 3300 kg/m³):

$$P = \int_0^z \rho\, g\, dz \approx \rho g h \quad (1\ \mathrm{km} \approx 0.27\ \mathrm{kbar})$$

Temperature follows the steady conduction solution with radiogenic heat production decreasing exponentially with depth:

$$T(z) = T_0 + \frac{q_m z}{k} + \frac{A_0 h_r^2}{k}\left(1 - e^{-z/h_r}\right),\qquad q_m = q_0 - A_0 h_r$$

Metamorphic facies follow from pressure and temperature (greenschist 250–450 °C, amphibolite 450–700 °C, granulite above 700 °C; blueschist above 8 kbar and below 500 °C; eclogite above 10 kbar). Shale and granite melt when they cross the water-saturated granite solidus (680 °C at 2 kbar, 620 °C at 10 kbar). The settling velocity of grains left by the river uses the Ferguson and Church (2004) formula:

$$w = \frac{R g D^2}{C_1 \nu + \sqrt{0.75\, C_2 R g D^3}}$$

For crystal size the page uses a simple Avrami model: the nucleation rate grows with the $m$-th power of undercooling and the growth rate is constant. The result is $L \propto q^{-m/(m+4)}$; the cooling rate $q$ of a body of thickness $H$ follows from the cooling time $(H/2)^2/\kappa$.

### Validation

- **Pressure:** 2.747 kbar at 10 km; at 50 km the numerical integral and the analytic value agree, 14.470 kbar. 1 GPa corresponds to about 36.2 km depth.
- **Geotherm:** the RK4 solution of the heat equation and the analytic solution agree at 35 km (698.19 °C); the near-surface gradient is 24 °C/km.
- **Facies sequences:** rock buried along a normal geotherm passes zeolite → greenschist → amphibolite → granulite; on a 10 °C/km subducting slab … → blueschist → eclogite.
- **Melting:** the q₀ = 60 mW/m² geotherm crosses the solidus at 31.3 km (631 °C); with q₀ = 40 there is no melting down to 50 km.
- **Kyanite = sillimanite:** the line through the triple point (530 °C, 4.2 kbar; Bohlen et al. 1991) fits the experimental brackets to within 0.6 kbar.
- **Settling:** at 10 µm Ferguson–Church / Stokes = 0.994; for 5 cm gravel the ratio to the large-grain limit is 1.000. 2 µm clay takes 322 days to settle through 100 m of water.
- **Crystal size:** log–log slope −0.5000 (expected −m/(m+4) = −0.5); the numerical Avrami integral matches the closed form. 63 µm in a 10 m lava flow, 12.6 mm in a 2 km pluton, 0.13 µm (glass) in a 2 cm chilled crust.
- **Mohs:** absolute hardness increases in order; diamond is 3.75 times harder than corundum. The Archimedes weighing gives 2.650 g/cm³ for quartz.
- **Box model:** the relative change of total mass over 4 billion years is 1.7 × 10⁻¹⁵; a long integration reaches the linear steady-state solution to within 10⁻¹³; the residence time of sedimentary rock is 125 million years.

### Simplifications

The section is schematic and its depth axis is not linear. The temperature field is steady: the time a rock needs to heat up, and its cooling during uplift, are ignored; there is no retrograde metamorphism. Facies boundaries are rounded to rectangles and the slopes of the andalusite boundaries are approximate. The travel speed of sand and gravel in rivers, the residence time of calcium in the ocean and the time to collect melt are order-of-magnitude estimates. The crystal model is written for a single mineral and its absolute scale was chosen by this page (1 mm at 1 °C/year). The masses and fluxes of the box model are round, representative values.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
