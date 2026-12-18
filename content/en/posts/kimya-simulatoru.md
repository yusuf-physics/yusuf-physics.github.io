---
title: "Chemistry Simulator: Mixtures, Gases and Hazards"
date: 2026-12-08T19:00:00+03:00
summary: "Detailed cards for 95 household and laboratory chemicals, from bleach to sulfuric acid, plus a reaction simulator that mixes any substance with any other in any ratio. It computes pH, heat, released gases, precipitates and the hazard to room air."
tags: ["Chemistry", "App", "Simulation", "Safety"]
category: "App"
simulasyon: true
---

A simulator for anyone curious about what everyday and laboratory chemicals are made of, how hazardous they are, and what happens when they are mixed. It covers **95 substances**, including bleach, hydrochloric acid, vinegar, ammonia, hydrogen peroxide, sulfuric acid, lye, descalers, alcohols, solvents, metals and salts. Any two or more of them (up to 8) can be mixed in any amount and ratio. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/kimya/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3"/><path d="M7 15h10"/></svg></span>
  <span class="pdf-text"><strong>Open the simulator</strong><small>Runs in the browser · install it on your computer with "Uygulamayı kur"</small></span>
</a>
<a class="pdf-card" href="/kimya/Kimya-Simulatoru.zip" download>
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
  <span class="pdf-text"><strong>Download for your computer (ZIP)</strong><small>Windows, macOS, Linux · 140 KB · works offline</small></span>
</a>
</div>

<div class="app-shots">
  <figure><img src="/kimya/ekran/1-laboratuvar.jpg" alt="Lab view: bleach, ammonia and universal indicator, with a chloramine gas warning" loading="lazy"><figcaption>Lab</figcaption></figure>
  <figure><img src="/kimya/ekran/2-matris.jpg" alt="95 by 95 compatibility matrix" loading="lazy"><figcaption>Compatibility matrix</figcaption></figure>
  <figure><img src="/kimya/ekran/3-madde.jpg" alt="Hydrogen peroxide card with GHS pictograms, NFPA diamond and composition" loading="lazy"><figcaption>Substance card</figcaption></figure>
</div>

> **Warning:** This is an educational model. Results are approximate, and real mixtures can be far more dangerous. Do not mix chemicals at home.

### Features

- **Lab:** Search substances by name, formula or trade name, then choose a form (concentration) and an amount: mL for liquids, g for solids, L for gases. Ratio buttons (1:1, 1:4, 10:1…) and sliders change the mixing ratio. The result updates instantly:
  - An animated beaker shows the liquid colour, immiscible layers, precipitate, bubbles, coloured fumes, foam, boiling and flame.
  - **pH**, **temperature** and **heat** (kJ). Released gases are listed with their amount and their concentration (ppm) in a room of the size you choose, compared against exposure limits (TWA, STEL, IDLH, LEL).
  - Reaction steps with equations, precipitates, the final ion composition and the heat balance.
  - Combined protective measures and first aid, with an overall hazard on a 0–4 scale split into the hazard the mixture adds and the hazard of each substance alone.
- **Substances:** Each card gives a description, chemical composition with element percentages, appearance, uses, hazards, protection, first aid, storage and incompatibilities. It also shows GHS pictograms, the NFPA 704 diamond, H codes, occupational exposure limits and the substance's most dangerous pairings.
- **Compatibility matrix:** All 4465 pairwise mixtures of the 95 substances are precomputed. Clicking a cell opens that mixture in the lab, and high-risk pairs are also listed in a table.
- **Ratio scanner:** Mixes two substances at every ratio from 0 to 100 % and plots pH, temperature, gas and hazard, highlighting the most dangerous ratio.
- **Titration:** Acid–base titration curves with equivalence points and a suitable indicator.
- **Preset experiments:** Accidental household mixtures, classic school demonstrations and industrial examples.
- **Safety guide:** A never-mix list, GHS and NFPA explained, the pH scale and a table of gas limits.

### How the model works

The mixture is split into strong ions and more than twenty acid–base pairs, and pH is found by solving the charge balance numerically. Dilution and dissolution heats, neutralisation and redox enthalpies are summed to get the temperature change. Dozens of reactions are handled stoichiometrically, for example:
- hypochlorite + acid → chlorine
- hypochlorite + ammonia → chloramines
- metal + acid → hydrogen
- carbonate + acid → CO₂
- cyanide or sulfide + acid → HCN or H₂S
- nitric acid + metal → NO₂

Gas escape follows Henry's law, and precipitation uses more than forty solubility products. Activity coefficients are taken as 1, the start temperature is 25 °C and the vessel is treated as insulated. The direction and size of each effect are therefore right, while the details are approximate.

### Installing on a computer

- **As an app:** Open the simulator in Chrome or Edge, then click **Uygulamayı kur** (Install app) at the top right or the install icon in the address bar. It runs in its own window and works offline.
- **From the ZIP:** Unpack it and double-click `Baslat (Windows).bat` on Windows or `baslat.command` on macOS. Nothing to install, no internet needed.

The source code is [on GitHub](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/static/kimya).
