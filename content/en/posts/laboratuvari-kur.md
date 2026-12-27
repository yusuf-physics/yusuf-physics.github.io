---
title: "Build the Lab"
date: 2026-12-27T15:30:00+03:00
summary: "A 3D game in which you build a physics laboratory from scratch: assemble 67 instruments part by part, wire them, measure, break and repair them. On the electronics side, go from one transistor to a working computer, a radar and a satellite. The interface is in Turkish."
tags: ["Experimental Physics", "Electronics", "Quantum Metrology", "Game"]
category: "Game"
oyun: true
oyunLink: "/cihaz-lab/"
oyunGorsel: "/onceki/ekran/cihaz-lab.jpg"
oyunSayilar:
  - {sayi: "67", ad: "instruments"}
  - {sayi: "202", ad: "measurements and processes"}
  - {sayi: "25", ad: "circuit projects"}
  - {sayi: "10", ad: "system boards"}
  - {sayi: "50", ad: "relations"}
  - {sayi: "30", ad: "missions"}
bolumler:
  - ad: "Instrument workshop"
    link: "/cihaz-lab/#atolye"
    gorsel: "/onceki/ekran/cihaz-lab-mbe.jpg"
    metin: "Assemble all 67 LabSuite instruments part by part, tighten the bolts, pick the right cable and take one of 202 measurements."
  - ad: "Fault hunt"
    link: "/cihaz-lab/#ariza-avi"
    gorsel: "/onceki/ekran/cihaz-lab-ariza.jpg"
    metin: "A colleague left the instrument broken. Read the curve, follow the signal path and find the fault before time runs out."
  - ad: "Free bench"
    link: "/cihaz-lab/#tezgah"
    gorsel: "/onceki/ekran/cihaz-lab-tezgah.jpg"
    metin: "Design your own experiment from 57 parts: Rabi oscillations, ST-FMR, time-resolved MOKE, NV diamond, single photons."
  - ad: "Circuit bench"
    link: "/cihaz-lab/#devre"
    gorsel: "/onceki/ekran/cihaz-lab-devre.jpg"
    metin: "Start from an LED; go from a transistor to gates, an SRAM cell and your own lock-in amplifier."
  - ad: "System board"
    link: "/cihaz-lab/#kart"
    gorsel: "/onceki/ekran/cihaz-lab-kart.jpg"
    metin: "An 8-bit computer you can program, a phone, a car radar, a CubeSat, an ECG and a drone."
  - ad: "Relations"
    link: "/cihaz-lab/#bagintilar"
    gorsel: "/onceki/ekran/cihaz-lab-baginti.jpg"
    metin: "Fifty formulas from Bragg to the transmon. Move a slider and watch the result and the curve."
  - ad: "Missions and quiz"
    link: "/cihaz-lab/#gorevler"
    gorsel: "/onceki/ekran/cihaz-lab-gorev.jpg"
    metin: "Earn points and titles, or take a ten-question round drawn from the part and fault tables."
---

What is inside the instruments of a physics lab, why do the parts go in that order, and how does the measurement fail when one is missing or loose? In this game you build the instrument, tighten the bolts, choose the cables and start the measurement. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/cihaz-lab/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/></svg></span>
  <span class="pdf-text"><strong>Open the game</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>
<div class="app-shots">
  <figure><img src="/onceki/ekran/cihaz-lab.jpg" alt="MOKE magnetometer with its hysteresis loop" loading="lazy"><figcaption>MOKE magnetometer with its hysteresis loop</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-tezgah.jpg" alt="Free bench: Rabi oscillations" loading="lazy"><figcaption>Free bench: Rabi oscillations</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-devre.jpg" alt="Six-transistor SRAM cell" loading="lazy"><figcaption>Six-transistor SRAM cell</figcaption></figure>
</div>

### Built on LabSuite

The 67 instruments come from [LabSuite](/en/posts/labsuite/), the control interface I wrote for the laboratory. Part descriptions, manuals, troubleshooting tables and safety notes are taken from it, and the measurement curves are computed with its physics models. Remove a part or leave it loose and the game degrades the curve accordingly.

### Features

- **Instrument workshop:** dilution refrigerator, PPMS, MOKE, VNA, MBE, sputtering, SEM, TEM, XPS, XRD, EBL and more, with 3D parts, torque control, sixteen cable types and LabSuite measurements.
- **Fault hunt:** an instrument with hidden faults and limited time. How the signal is distorted tells you where to look. A shared fault of the day changes daily.
- **Free bench:** 20 recognised experiments; a result curve appears only when the signal really gets through.
- **Circuit bench:** real-time circuit solver, three-channel oscilloscope, spectrum and Bode measurements. Components burn and fuses blow.
- **System board:** connector, level and design warning for every line. The wrong voltage burns the chip.
- **Relations:** 50 calculators from cryogenics to lithography.

### Limits

The simulations are simplified: trends and orders of magnitude are realistic, details are idealised. The content is educational; on a real instrument the manufacturer's manual and your laboratory's rules apply. Progress is stored only in your browser.

3D rendering uses [three.js](https://threejs.org) (MIT). Prepared with the help of AI (Claude).
