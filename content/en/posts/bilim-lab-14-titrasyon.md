---
title: "Bilim Lab 14 · Acid–Base Titration: How One Drop Makes the pH Jump"
date: 2026-12-17T00:55:00+03:00
summary: "Add base or acid drop by drop from a burette; the pH curve is drawn live and the flask changes colour with the indicator. Nine analytes, six indicators, titration error, species distribution, buffer capacity and the bicarbonate buffer of blood."
tags: ["Bilim Lab", "Chemistry", "Acid–base", "Simulation"]
category: "App"
math: true
---

Base is added to an acid drop by drop from a burette. For a long time the pH barely moves; then a single drop makes it jump by several units and the indicator changes colour. That drop tells you how much acid was in the flask. In this simulation you can run the titration yourself, pick an indicator and measure its error, and see how buffers hold the pH steady. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/14/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/14.jpg" alt="Left: a burette and a flask turned pink. Right: the titration curve of acetic acid with NaOH, with the equivalence line, the pKa point and the phenolphthalein colour-change band" loading="lazy"><figcaption>Acetic acid + NaOH with phenolphthalein: the colour changed at 25.02 mL, an error of 0.07%</figcaption></figure>
</div>

### What's inside

- **Titration set-up:** open the stopcock, or add titrant drop by drop or millilitre by millilitre. The flask takes the indicator's real colours; optionally the stopcock closes itself when the colour changes and the titration error is computed.
- **Nine analytes:** HCl, acetic, formic, hydrofluoric, phosphoric and citric acid (with NaOH); NaOH, ammonia and sodium carbonate (with HCl). Concentrations and volume are adjustable.
- **Six indicators:** phenolphthalein, methyl orange, methyl red, bromocresol green, bromothymol blue, thymol blue.
- **Charts:** log-concentration diagram of the species, dpH/dV (equivalence peaks) and buffer capacity.
- **Buffer section:** add strong acid or base to acetate, phosphate and ammonium buffers and compare with pure water. Blood pH from bicarbonate and CO₂ pressure; acidosis and alkalosis.
- **Indicator table:** for each analyte the equivalence pH, the size of the jump and the suitable indicators are computed automatically.

### Method and validation

At every addition the exact charge balance is solved instead of an approximate formula, including dilution:

$$[\mathrm{H^+}] - \frac{K_w}{[\mathrm{H^+}]} + [\mathrm{Na^+}] - [\mathrm{Cl^-}] + C\sum_i \alpha_i z_i = 0$$

- **Strong acid:** pH of 0.1 M HCl is 1.000; at equivalence 6.997 (pKw/2); with 25 mL excess base 12.518 (expected 12.518).
- **Weak acid:** 0.1 M acetic acid has pH 2.881; at half-equivalence pH − pKa = 0.0005; at equivalence 8.725.
- **End point:** the steepest point is at 24.995 mL (equivalence 25.000 mL).
- **Phosphoric acid:** end points at 25.0 and 50.0 mL; at the second half-equivalence pH 7.200 (pKa₂). The third proton gives no clear jump.
- **Weak base:** equivalence pH of ammonia with HCl is 5.275.
- **Buffer:** capacity of a 0.1 M buffer at pH = pKa is 0.0576 mol/L (2.303 C / 4). 0.01 M HCl lowers the pH of a 0.2 M acetate buffer by 0.087, and of pure water by 5.00.
- **Blood:** HCO₃⁻ 24 mM and PCO₂ 40 mmHg give pH 7.401.

### Simplifications

The solution is treated as ideal (activity coefficients 1); concentrated solutions have a slightly different real pH. Temperature is 25 °C, with no temperature dependence of pKa. CO₂ escaping from carbonate and the indicator's own acidity are neglected. Indicator colours are representative and transition ranges come from textbook tables; sources differ by about ±0.2.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
