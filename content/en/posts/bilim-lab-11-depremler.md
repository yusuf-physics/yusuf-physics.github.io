---
title: "Bilim Lab 11 · Earthquakes and Seismic Waves: How the Ground Speaks"
date: 2026-12-16T00:55:00+03:00
lastmod: 2027-01-02T01:40:00+03:00
summary: "Replay seven real earthquakes in Türkiye (1939 Erzincan, 1999 İzmit and Düzce, 2011 Van, 2020 Elazığ and Samos–İzmir, 2023 Pazarcık); place stations and find the epicentre from S−P times. Intensity map, early warning and the blind zone. Six tools: ray tracing through the Earth with shadow zones, building resonance and site amplification, early warning, fault and wave types, magnitude and energy, Gutenberg–Richter and Omori. Checked by 25 tests."
tags: ["Bilim Lab", "Geology", "Earthquake", "Seismology", "Simulation"]
category: "App"
math: true
---

> **Update (2 January 2027):** The simulation has been rebuilt and extended. Scenarios went from three to twelve: seven real earthquakes in Türkiye, a deep-focus event, poor station geometry, a single station and a badly picked record. You can now add and delete stations with the mouse and move the epicentre. The map has new intensity (MMI) and early-warning/blind-zone layers, the station table shows intensity and warning time, and an event log records what happens. Three new tools: ray tracing through the Earth (P and S shadow zones, inner core), shaking and buildings (accelerogram, response spectrum, site amplification) and early warning. Reference tables, a share code, undo, and CSV and image download were added too. Tests went from 13 to 25.

When a fault breaks, the ground speaks in waves that run at different speeds. The fast P wave arrives first, then the stronger S wave, and last the destructive surface waves. In this simulation you can watch an earthquake's waves spread across a map, find the earthquake from the stations' records yourself, and try out fault types and the physics behind the magnitude scale. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/11/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/11.jpg" alt="Map of south-eastern Anatolia: the East Anatolian Fault, five stations, blue P, red S and yellow surface-wave rings spreading from the epicentre; dashed distance circles around Kahramanmaraş and Gaziantep" loading="lazy"><figcaption>2023 Pazarcık: the S wave has reached the two nearest stations and their distance circles meet at the epicentre</figcaption></figure>
</div>

### What's inside

- **Twelve scenarios:** 1939 Erzincan, 1999 İzmit, 1999 Düzce, 2011 Van (reverse fault), 2020 Elazığ, 2020 Samos–İzmir (normal fault), 2023 Pazarcık; plus a deep-focus event, stations in a straight line (the mirror solution is shown), a single station, ±1 s picking errors and an open area.
- **Mouse tools:** move the epicentre; add, move, delete or select stations. The selected station's true and picked arrivals, estimated intensity and early-warning time appear in the side panel. Every step can be undone.
- **Layers:** wavefronts, distance circles, fault trace, an intensity map (a Bakun–Wentworth-type attenuation relation), early-warning contours and the blind zone, grid and scale bar.
- **Seismograms and travel-time curve:** each station's record with P and S picks and the S−P time; picking error, P speed, vP/vS ratio and depth are adjustable. An event log records the arrivals, the moment the alert goes out and the located epicentre.
- **Inside the Earth:** P and S rays in an iasp91-like velocity model; rays refracted by the core, the P and S shadow zones, Lehmann's inner-core wave and travel-time curves in degrees.
- **Shaking and buildings:** a stochastic accelerogram, the swaying of 2-, 8- and 30-storey buildings, the response spectrum; rock, stiff soil, soft soil and a lake bed.
- **Early warning:** warning time against distance, the radius of the blind zone, the effect of processing time and the alert chain.
- **Fault and wave types, magnitude and energy, Gutenberg–Richter and Omori:** the earlier sections rebuilt as tools; the magnitude tool gains a slip ruler and more earthquakes.
- **Reference:** the Mercalli intensity scale, yearly earthquake counts, wave speeds in rocks, 13 major earthquakes in Türkiye, the world's largest earthquakes, a glossary, a timeline, common misconceptions and everyday cards (drop-cover-hold, emergency kit, liquefaction…).

### Method and validation

In the lab the crust is a uniform medium. Distance comes from the S−P time as

$$d = \Delta t_{S-P}\,\frac{v_P v_S}{v_P - v_S}$$

and magnitude from $M_w = \tfrac{2}{3}(\log_{10} M_0 - 9.1)$ with $M_0 = \mu L W D$. Global rays are traced through 5 km constant-velocity shells keeping $r \sin i / v$ constant. The buildings tool solves a single-degree-of-freedom oscillator with Newmark's method.

- **S−P rule:** 8.2 km per second. **Epicentre:** zero error with perfect picks; a mean of 2.4–2.6 km over 150 trials with 0.3 s picking errors.
- **Magnitude:** Mw 7.54 for İzmit (observed 7.6) and 7.85 for Pazarcık (observed 7.8). One magnitude unit is 31.6 times the energy; the Hiroshima bomb is Mw 6.0.
- **Global arrivals:** P at 30°, 60° and 90° in 370, 608 and 783 s (iasp91 table: 372, 604, 779). S at 60° in 1108 s (≈ 1091).
- **Shadow zones:** mantle P reaches 96.6°, core PKP starts at 140.9°, the inner-core wave from 113.5°. S rays go no deeper than 2884 km and no direct S arrives beyond 98.4°.
- **Oscillator and soil:** amplification at resonance exactly 10 (5% damping); a 50 m soft layer peaks at 1.00 Hz.
- **Early warning:** with 10 km depth and 4 s processing the blind-zone radius is 16.9 km, matching the analytical value.
- **Statistics:** Aki's method recovers b within 3%; the numerical and analytical Omori integrals agree.

Epicentres are from the USGS event pages (ISC-GEM for 1939 Erzincan, approximate). The Earth model uses rounded nodes from Kennett and Engdahl's iasp91. The intensity attenuation is of the Bakun and Wentworth (1997) type with approximate coefficients. Scaling relations are from Wells and Coppersmith (1994), the aftershock model from Reasenberg and Jones (1989), and the accelerogram from Boore (1983) and Brune (1970). All sources are listed in the simulation's “Doğrulama” (validation) section.

### Simplifications

The map is schematic: fault traces are approximate and the stations are hypothetical seismometers placed at city locations. The real crust is layered, and waves refract and reflect. A large earthquake does not start at a single point; it is a rupture running for seconds along hundreds of kilometres of fault. The seismograms, intensity map and aftershock counts are teaching models; intensity ignores local soil. The Earth model is spherically symmetric. The simulation cannot be used for earthquake prediction or hazard assessment.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
