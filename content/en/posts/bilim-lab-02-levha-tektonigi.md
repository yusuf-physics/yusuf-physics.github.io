---
title: "Bilim Lab 02 · Plate Tectonics: Continents Travel a Few Centimetres a Year"
date: 2026-12-12T09:00:00+03:00
lastmod: 2026-12-25T02:20:00+03:00
summary: "A rotatable globe built from real plate-boundary data (Bird 2003, 52 plates). Play time from −100 to +250 million years and watch the Atlantic open, India push into Asia and Anatolia escape westward. The fitted rotation poles agree with the NNR-NUVEL-1A model."
tags: ["Bilim Lab", "Geology", "Plate Tectonics", "Simulation"]
category: "App"
---

> **Update (25 December 2026):** The simulation has been expanded. It adds a hotspot reference frame (Gripp and Gordon 2002) with the tracks of 16 hotspots, layers for large earthquakes and volcanoes, and eight new views. There are four new tools: a relative-velocity calculator; ocean-floor depth, heat flow and magnetic stripes; the Hawaiian–Emperor chain; and earthquake magnitude with slip accumulation. Also new: a sortable catalogue of the 52 plates, earthquake and volcano tables, history, common misconceptions, an event log and a share code. Validation tests went from 8 to 15.

Earth's crust is broken into plates that move a few centimetres a year. This simulation shows their present-day velocities on a rotating globe and lets you run time forwards and backwards. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/02/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/02.jpg" alt="The globe facing the Pacific: plate boundaries, velocity arrows relative to the hotspots, orange tracks of the Hawaiian and South Pacific hotspots, large earthquakes as red rings and volcanoes as triangles; the side panel shows the Pacific plate moving 96.5 mm/yr to the north-west" loading="lazy"><figcaption>The hotspot-tracks view: the plumes stay fixed while the Pacific plate moves about 10 cm a year to the north-west; orange lines are the tracks of the last 30 million years</figcaption></figure>
</div>

### Features

- **Real data:** 52 plates and 5,824 boundary steps from Bird's PB2002 model. Boundaries are classed as divergent (ridges, rifts), convergent (subduction, collision) or transform faults.
- **Time travel:** from −100 to +250 million years. New ocean crust formed after today gets its own colour.
- **Six reference frames:** no-net-rotation, or Eurasia, Africa, North America, the Pacific or the hotspots held fixed.
- **Layers:** plate boundaries, velocity arrows, plate colours, cities, 33 large earthquakes, 30 volcanoes, and 16 hotspots with tracks that grow over time.
- **Tap the globe** to see the local plate, its speed, direction, Euler pole, nearest boundary, and nearby large earthquakes and volcanoes.
- **17 views:** Anatolia and the Aegean, Turkish earthquakes, the Atlantic, India–Asia, the San Andreas Fault, the Ring of Fire, Japan, the Andes, the East African Rift, the Red Sea and Afar, Iceland, hotspot tracks, Hawaii +30 Myr and trips through time.
- **Tools:** relative velocity, direction and Euler pole for any two plates at a point; ocean-floor depth against age (half-space and GDH1), heat flow, lithosphere thickness and magnetic stripes from the GTS2012 polarity timescale; the Hawaiian–Emperor chain with measured ages and the 47-million-year bend; moment magnitude from fault dimensions and the time needed to accumulate the slip on seven faults.
- **Wegener coastline fit** of Africa and South America.
- **Charts and reference:** city-pair distances over time, the fastest plates, total length by boundary type; a sortable plate catalogue, earthquake and volcano tables, plates in numbers, history, common misconceptions. Event log, share code, CSV and image download.

### Method and validation

Each plate's Euler vector is fitted to the boundary velocities by least squares, with an RMS residual of 0.28 mm/yr. The results were compared as follows:

- poles of the major plates agree with NNR-NUVEL-1A within 0.008–0.015 °/Myr;
- Mid-Atlantic spreading comes out at 22.6 mm/yr;
- the San Andreas Fault comes out at 45.7 mm/yr;
- the Africa–South America fit lies within 1–2° of Bullard (1965);
- in the hotspot frame the Pacific moves 104 mm/yr towards 300° over Hawaii (Gripp and Gordon 2002: ≈ 100 mm/yr); the model age of Kauaʻi is 5.1 Myr, matching the measured 5.1 Myr;
- 64-Myr-old ocean floor lies 5.30 km deep (Parsons and Sclater 1977), and heat flow at 100 Myr is 54 mW/m² (Stein and Stein 1992);
- for 1999 İzmit, 145 km × 20 km × 3.5 m of slip gives Mw 7.59 (USGS 7.6).

The model has no past plate reconstructions. The time axis therefore answers "what if today's velocities never changed", which the page states clearly for distant times.

Data: [PB2002, Bird 2003](https://github.com/fraxen/tectonicplates) (ODC-BY) and Natural Earth; hotspot frame from [Gripp and Gordon 2002](https://earthweb.ess.washington.edu/brown/downloads/ESS403/PapersWithInformation/PlatePoles/Grippplatemodel.pdf); earthquakes from the [USGS](https://earthquake.usgs.gov/earthquakes/search/); volcanoes from the [Smithsonian GVP](https://volcano.si.edu/). Prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
