---
title: "Bilim Lab 26 · Ocean Currents and Tides: Why Is the Gulf Stream in the West?"
date: 2026-12-19T14:40:00+03:00
summary: "How do the Moon's pull, wind, heat and salt move the ocean? Tide prediction for real ports and the Fundy resonance, Stommel's wind-driven basin and its western boundary current, the tipping point of a two-box thermohaline model, Jin's El Niño oscillator and real ONI data."
tags: ["Bilim Lab", "Oceanography", "Ocean currents", "Simulation"]
category: "App"
math: true
---

The ocean never stands still. The pull of the Moon and the Sun raises the water twice a day; in the Bay of Fundy the tidal range reaches 16 metres, while in Antalya it is a few hand-spans. Winds drive huge gyres across the ocean basins, and the Earth's rotation squeezes their return flow against the western coast: that is how the Gulf Stream is born. Deeper down, the effect of heat and salt on density keeps a centuries-long circulation going that sinks in the north. In the Pacific, feedback between the wind and sea temperature produces an El Niño every few years. This simulation runs these four engines in four sections and compares them with real measurements. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/26/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/26.jpg" alt="A rectangular ocean basin between 15°N and 45°N: an orange clockwise gyre, white streamlines crowding against the western coast, particles following the gyre and wind arrows on the right; the side panel shows 24.1 Sv transport, a 0.79 m/s western current and the β, friction and wind controls" loading="lazy"><figcaption>The Stommel basin with North Atlantic settings: the gyre carries 24.1 Sv, the return flow is squeezed into a 40 km strip in the west, and the fastest western speed is 86 times the eastern one</figcaption></figure>
</div>

### What's inside

- **Tides:** the Earth seen from above the North Pole, with the Moon, the direction of the Sun, tidal force arrows and an exaggerated bulge. Move up to 60 days ahead with the date slider and watch spring and neap tides.
- **Real ports:** 30-day predictions from harmonic constants for Burntcoat Head, Eastport, Anchorage, Boston, Seattle, Honolulu, Pensacola, Venice, Antalya, Alexandria and Varna; constituent amplitudes, form factor and tide type. Switch off the Moon or the Sun to separate their contributions.
- **Resonance:** a quarter-wave bay model; see how length, depth and friction set the amplification at the head. Presets: Fundy + Gulf of Maine, Fundy alone, Adriatic-like and a short shallow bay.
- **Wind-driven basin:** the Stommel (1948) model; streamfunction, streamlines, 700 particles, controls for β, bottom friction and wind. Set β = 0 and watch the western current vanish. Charts of the velocity profile, the Sverdrup comparison and Ekman pumping.
- **Thermohaline circulation:** the Stommel (1961) two-box model; change the freshwater flux and follow the tipping point on the equilibrium diagram, hysteresis with a slow sweep, and collapse after a meltwater pulse. Compared with the RAPID measurements.
- **El Niño:** the Jin (1997) recharge oscillator with noisy wind bursts; an equatorial Pacific cross-section, phase plane, real ONI data for 1950–2026 and two power spectra.
- **Bosphorus:** a schematic of its two-layer flow; a table of real numbers, sources, and 23 validation tests that can be run in the browser. CSV copy.

### Model

Tide prediction is a sum of harmonic constituents whose angles come from the positions of the Moon and the Sun:

$$\eta(t) = \sum_i f_i H_i \cos\big(V_i(t) + u_i - G_i\big)$$

For a bay of length L and depth h, the amplification at the head and the natural period are:

$$\frac{\eta_\mathrm{head}}{\eta_\mathrm{mouth}} = \frac{1}{|\cos kL|},\qquad k^2 = \frac{\omega(\omega - i r)}{g h},\qquad T_0 = \frac{4L}{\sqrt{g h}}$$

In the wind-driven basin the streamfunction ψ balances the curl of the wind, bottom friction and the change of the Coriolis parameter with latitude (β):

$$r\,\nabla^2\psi + \beta\,\frac{\partial\psi}{\partial x} = \frac{\nabla\times\boldsymbol{\tau}}{\rho},\qquad \delta = \frac{r}{\beta}$$

In the two-box model the circulation is proportional to the density difference; the freshwater flux F increases the salinity difference:

$$q = k(\alpha\Delta T - \beta\Delta S),\qquad V\frac{d\Delta S}{dt} = 2 S_0 F - 2|q|\,\Delta S$$

For El Niño, the eastern Pacific temperature T and the western thermocline depth h:

$$\frac{dT}{dt} = R\,T + \gamma h - e_n (h + bT)^3 + \xi(t),\qquad \frac{dh}{dt} = -r h - \alpha b T$$

### Validation

- **Tidal force:** Moon / Sun ratio 2.177; the Moon's equilibrium tide (crest to trough) 0.535 m, the Sun's 0.246 m. M2 period 12.4206 hours, spring–neap period 14.765 days.
- **Boston:** the 8-constituent prediction differs from NOAA's hourly predictions for 1–7 March 2026 by 8.8 cm RMS (amplitude 137 cm).
- **Bay:** a 120-cell numerical channel gives 7.841, the analytic formula 7.851 times amplification. For the Adriatic-like K1 case, 4.954 / 4.948.
- **Form factor:** Boston 0.16 (semidiurnal), Seattle 0.97 (mixed), Pensacola 11.2 (diurnal).
- **Stommel:** the numerical solution differs from the analytic one by at most 0.82%; the iterative solver agrees with the direct solver within 0.37%. Boundary layer width 100.4 km (expected 99.1). With β = 0 the west / east speed ratio is 1.000.
- **Tipping point:** in the τT → 0 limit, analytic and numerical both give 0.3531 Sv. In a slow sweep the collapse happens at 0.3280 Sv (equilibrium curve 0.3242); it reopens only at F ≈ −0.0005 Sv. At F = 0.2 Sv the circulation is 16.47 Sv (RAPID 2004–2012 mean 17.2 Sv).
- **El Niño:** at critical coupling the period is 3.420 years (analytic 3.420); at μ = 0.6 the decay rate is −0.0625 in nondimensional time, the same as the analytic (15/16)(μ − 2/3). The noisy model has a standard deviation of 0.82 °C, the real ONI 0.80 °C; dominant periods 3.4 and 3.6 years.

### Simplifications

The equilibrium tide ignores Love numbers and ocean dynamics; port predictions use only eight constituents. The bay is one-dimensional, of constant depth and with linear friction. The Stommel basin is rectangular, single-layer and linear; there is no Gulf Stream separation, no eddies and no realistic coastline. The two-box thermohaline model is conceptual: it does not tell how far the real AMOC is from its tipping point; estimates of that are debated, and IPCC AR6 does not consider an abrupt collapse likely in the 21st century. The El Niño model has no seasonal cycle and no state dependence of western Pacific wind bursts. The Bosphorus flow is drawn schematically with approximate values. Not checked against the source: the date of Marsigli's 1681 experiment; the "typical 10–30 cm range" given for the Mediterranean is a rough inference from measurements.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
