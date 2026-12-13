---
title: "Bilim Lab 02 · Plate Tectonics: Continents Travel a Few Centimetres a Year"
date: 2026-12-12T09:00:00+03:00
summary: "A rotatable globe built from real plate-boundary data (Bird 2003, 52 plates). Play time ±250 million years and watch the Atlantic open, India push into Asia and Anatolia escape westward. The fitted rotation poles agree with the NNR-NUVEL-1A model."
tags: ["Bilim Lab", "Geology", "Plate Tectonics", "Simulation"]
category: "App"
---

Earth's crust is broken into plates that move a few centimetres a year. This simulation shows their present-day velocities on a rotating globe and lets you run time forwards and backwards. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/02/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/02.jpg" alt="Plate boundaries and velocity arrows on a rotatable globe" loading="lazy"><figcaption>Plate boundaries and velocities</figcaption></figure>
</div>

### Features

- **Real data:** 52 plates and 5,824 boundary steps from Bird's PB2002 model. Boundaries are classed as divergent (ridges, rifts), convergent (subduction, collision) or transform faults.
- **Time travel:** from −250 to +250 million years. New ocean crust formed after today gets its own colour.
- **Five reference frames:** no-net-rotation, or Eurasia, Africa, North America or the Pacific held fixed.
- **Tap the globe** to see the local plate, its speed, direction, Euler pole and nearest boundary.
- **Views** of Anatolia and the Aegean, the Atlantic, India–Asia, the San Andreas Fault and the Ring of Fire.
- **Wegener coastline fit** of Africa and South America.
- **Charts:** city-pair distances over time, the fastest plates, and total length by boundary type.

### Method and validation

Each plate's Euler vector is fitted to the boundary velocities by least squares, with an RMS residual of 0.28 mm/yr. The results were compared as follows:

- poles of the major plates agree with NNR-NUVEL-1A within 0.008–0.015 °/Myr;
- Mid-Atlantic spreading comes out at 22.6 mm/yr;
- the San Andreas Fault comes out at 45.7 mm/yr;
- the Africa–South America fit lies within 1–2° of Bullard (1965).

The model has no past plate reconstructions. The time axis therefore answers "what if today's velocities never changed", which the page states clearly for distant times.

Data: [PB2002, Bird 2003](https://github.com/fraxen/tectonicplates) (ODC-BY) and Natural Earth. Prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
