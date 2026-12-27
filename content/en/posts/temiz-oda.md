---
title: "Clean Room"
date: 2026-12-27T17:30:00+03:00
summary: "A 3D nanofabrication lab you walk through: gown up, clean the substrate, spin the resist, write the pattern, grow the metal, lift off and measure. Every mistake stays on your sample. The game interface is in Turkish."
tags: ["Nanofabrication", "Lithography", "Experimental Physics", "Game"]
category: "Game"
oyun: true
oyunLink: "/temiz-oda/"
oyunGorsel: "/onceki/ekran/temiz-oda.jpg"
oyunSayilar:
  - {sayi: "57", ad: "stations"}
  - {sayi: "21", ad: "resists"}
  - {sayi: "28", ad: "chemicals"}
  - {sayi: "37", ad: "materials"}
  - {sayi: "16", ad: "substrates"}
  - {sayi: "10", ad: "projects"}
bolumler:
  - ad: "Yellow room and spin coating"
    link: "/temiz-oda/#spin"
    gorsel: "/onceki/ekran/temiz-oda-spin.jpg"
    metin: "Centre the sample by hand and dispense the resist yourself; offset, acceleration and volume show up in the film."
  - ad: "Wet chemistry"
    link: "/temiz-oda/#asit"
    gorsel: "/onceki/ekran/temiz-oda-asit.jpg"
    metin: "Acetone, IPA, HF, piranha, RCA: you fill the beaker, the Chemistry Simulator engine computes the reaction."
  - ad: "Lithography"
    link: "/temiz-oda/#hizala"
    gorsel: "/onceki/ekran/temiz-oda-lito.jpg"
    metin: "Mask aligner, laser writer, stepper, EBL, NanoFrazor, nanoimprint and interference lithography."
  - ad: "Growth and etching"
    link: "/temiz-oda/#sputter"
    gorsel: "/onceki/ekran/temiz-oda-sputter.jpg"
    metin: "Six-gun sputtering, e-beam, thermal, ALD, PECVD, MBE, PLD, furnace, electroplating; RIE and ion milling."
  - ad: "Measurement software"
    link: "/temiz-oda/#olcum"
    gorsel: "/onceki/ekran/temiz-oda-olcum.jpg"
    metin: "Load the sample, enter the values on the computer: VSM, MOKE, XRR, AFM, SEM, Hall, VNA."
  - ad: "Take apart and rebuild"
    link: "/temiz-oda/#plaka"
    gorsel: "/onceki/ekran/temiz-oda-kur.jpg"
    metin: "Take each of the 57 stations apart and rebuild it from the function of its parts."
  - ad: "Cabinets and lab notebook"
    link: "/temiz-oda/#solvd"
    gorsel: "/onceki/ekran/temiz-oda-islak.jpg"
    metin: "Solvents, acids and resists in separate safety cabinets; temperature, humidity and every step in the lab notebook."
  - ad: "Resist guide"
    link: "/temiz-oda/#rehber"
    gorsel: "/onceki/ekran/temiz-oda-uyum.jpg"
    metin: "Which resist works with which developer, which two can be stacked, and why?"
---

How is a chip really made? In this game you walk through a clean room, carry the sample with tweezers and fill the beakers yourself. Place the sample off-centre and the film is uneven; let acetone dry and it leaves a stain; the wrong developer erases the pattern. The measurement at the end tells you how you did. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/temiz-oda/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8"/></svg></span>
  <span class="pdf-text"><strong>Open the game</strong><small>Runs in the browser · Phone and desktop</small></span>
</a>
</div>
<div class="app-shots">
  <figure><img src="/onceki/ekran/temiz-oda.jpg" alt="The yellow lithography room" loading="lazy"><figcaption>The yellow lithography room</figcaption></figure>
  <figure><img src="/onceki/ekran/temiz-oda-lito.jpg" alt="Mask aligner" loading="lazy"><figcaption>Mask aligner</figcaption></figure>
  <figure><img src="/onceki/ekran/temiz-oda-olcum.jpg" alt="VSM loop of the finished sample" loading="lazy"><figcaption>VSM loop of the finished sample</figcaption></figure>
</div>

### Projects

Ten guided projects with checklists: first clean, thermal-probe writing, graphene hunt, Pt/Co/Pt Hall bar, SU-8 mould, niobium resonator, magnetic dots, exchange bias, RCA and gate oxide, and a Josephson junction made with a Dolan bridge.

### Entering the room

You gown up, pass the air shower and write the date, temperature, humidity and your plan in the lab notebook. Solvents come from the fire cabinet, acids from the acid cabinet and resists from the explosion-proof fridge; acids are opened only in a running fume hood. Liquids are drawn and dispensed with pipettes, with a fresh tip for each. Every step is logged with its time, and the notebook can be downloaded.

### The physics behind it

Resist thickness follows spin speed, exposure follows diffraction and electron scattering, development follows the contrast curve, growth follows yield and pressure, and oxide follows Deal–Grove. Film colours come from thin-film interference. Reactions in the beakers run on the [Chemistry Simulator](/en/posts/kimya-simulatoru/) engine, and the measurement workflow follows [LabSuite](/en/posts/labsuite/).

### Limits

Doses, times and rates are typical starting values, and the pattern physics is a simplified model. HF, piranha and TMAH require training, a second person and your laboratory's own procedures; this game does not replace that training. Progress is stored only in your browser.

3D rendering uses [three.js](https://threejs.org) (MIT). Prepared with the help of AI (Claude).
