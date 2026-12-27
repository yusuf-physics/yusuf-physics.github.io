---
title: "Build the Lab: Instruments and Electronics Game"
date: 2026-12-27T15:30:00+03:00
summary: "Assemble a dilution refrigerator, VNA, VSM, XRD and AFM piece by piece in 3D, run the measurement and see what each mistake does. Then go from a single transistor to a working 8-bit computer and a phone."
tags: ["Experimental Physics", "Electronics", "Cryogenics", "App"]
category: "App"
simulasyon: true
---

What is inside the instruments of a physics lab, why do the parts go in that order, and how does the measurement fail when one is missing or loose? In this game you build the instrument, tighten the bolts and start the measurement. The electronics side goes from one LED to a computer. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/cihaz-lab/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/></svg></span>
  <span class="pdf-text"><strong>Open the game</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>
<div class="app-shots">
  <figure><img src="/onceki/ekran/cihaz-lab.jpg" alt="3D view of the dilution refrigerator with its cooldown curve" loading="lazy"><figcaption>Instrument workshop: dilution refrigerator</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-devre.jpg" alt="Full adder built from logic gates with its truth table" loading="lazy"><figcaption>Circuit bench: full adder</figcaption></figure>
  <figure><img src="/onceki/ekran/cihaz-lab-kart.jpg" alt="Modules of the 8-bit computer running a program" loading="lazy"><figcaption>System board: 8-bit computer</figcaption></figure>
</div>
### Features

- **Instrument workshop:** five instruments with the role, mounting, typical values and failure mode of every part. Follow the checklist, or switch to free mode and break the order.
- **Free bench:** connect 32 lab parts. The game recognises setups such as Hall transport, magneto-ionic gating, FMR, MOKE, qubit readout and microwave–optical transduction.
- **Circuit bench:** 31 components with a real-time circuit solver. LEDs burn, capacitors blow, shorts are flagged. Eleven projects from a transistor to gates, an adder, memory and a counter.
- **System board:** 8-bit computer, phone, weather station, speaker and qubit control board. You can write and run your own program on the computer.

The simulations are simplified: trends and orders of magnitude are realistic, details are idealised. 3D rendering uses [three.js](https://threejs.org) (MIT).

Prepared with the help of AI (Claude). A growing series of similar simulations: [Bilim Lab](/en/posts/bilim-lab/).
