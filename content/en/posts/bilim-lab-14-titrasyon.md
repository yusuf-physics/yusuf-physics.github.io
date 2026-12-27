---
title: "Bilim Lab 14 · Acid–Base Titration: How One Drop Makes the pH Jump"
date: 2026-12-17T00:55:00+03:00
lastmod: 2026-12-28T01:55:00+03:00
summary: "Put anything from a 47-substance shelf in the beaker and add titrant drop by drop: the pH and conductivity curves are drawn live and the flask changes colour with 13 indicators. 16 scenarios (vinegar, cola, Warder, glycine, red cabbage), Gran and derivative methods, activity and temperature corrections, a buffer designer, an indicator error matrix and an unknown sample. Checked by 24 tests."
tags: ["Bilim Lab", "Chemistry", "Acid–base", "Simulation"]
category: "App"
math: true
---

> **Update (28 December 2026):** The simulation has been extended from the ground up. The beaker is now free-form: mix anything from a 47-substance shelf (strong and weak acids, bases, salts, an amino acid, primary standards) at any concentration; the solver handles 30 acid–base systems at once with the exact charge balance. Titrants grew from 1 to 10, indicators from 6 to 13 (including red cabbage juice and universal indicator), presets from 0 to 16. Activity correction (Davies), temperature 0–80 °C (pK<sub>w</sub>), conductivity, carbonate contamination of the NaOH and pH-meter noise were added. The charts gained the Gran method, a conductometric curve and species distribution. There are five tools: species distribution, a buffer designer, an indicator error matrix, an unknown sample and nine calculators. A substance shelf, an indicator table, a safety section, a timeline, common misconceptions, “Try it” questions, an event log, a share code, undo and CSV/PNG download were also added. The validation tests grew from 14 to 24.

Base is added to an acid drop by drop from a burette. For a long time the pH barely moves; then a single drop makes it jump by several units and the indicator changes colour. That drop tells you how much acid was in the flask. In this simulation you can run the titration yourself, pick an indicator and measure its error, and see how buffers hold the pH steady. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/14/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/14.jpg" alt="Left: a burette and a flask turned pink, with a pH meter; right: the titration curve of the acetic acid in vinegar with NaOH, the phenolphthalein band, the equivalence line and the end-point marker" loading="lazy"><figcaption>Vinegar analysis: phenolphthalein turned pink at 21.25 mL, equivalence at 21.25 mL</figcaption></figure>
</div>

### What's inside

- **Laboratory:** open the stopcock (the flow slows by itself as the curve steepens), add drop by drop or millilitre by millilitre, or click the curve to jump to any volume. The flask takes the indicator's real colours; optionally the stopcock closes when the colour changes. The pH meter also shows conductivity.
- **Free-form beaker:** 47 substances. HCl, HNO₃, HClO₄, H₂SO₄; acetic, formic, lactic, benzoic, chloroacetic, oxalic, malonic, succinic, tartaric, maleic, phosphoric, citric, ascorbic and boric acid, aspirin, phenol, HCN, HOCl; NaOH, KOH, Ba(OH)₂, ammonia, methylamine, pyridine, aniline, ethylenediamine, Tris; glycine; NaCl, sodium acetate, NH₄Cl, Na₂CO₃, NaHCO₃, phosphate salts, KHP, borax, NaOCl. Mix as many as you like.
- **Ten titrants:** NaOH, KOH, Ba(OH)₂, HCl, HNO₃, HClO₄, H₂SO₄, ammonia, acetic acid, Na₂CO₃.
- **Thirteen indicators:** thymol blue (two ranges), methyl orange, bromophenol blue, bromocresol green, methyl red, bromothymol blue, phenol red, phenolphthalein, thymolphthalein, alizarin yellow, red cabbage juice, universal indicator.
- **16 scenarios:** strong–strong, vinegar analysis, lemon juice (citric acid), phosphoric acid in cola, washing soda, NaOH + Na₂CO₃ (Warder method), ammonia, glycine, an HCl + acetic acid mixture, boric acid, weak–weak, bicarbonate in mineral water, standardising NaOH with KHP, an aspirin tablet, carbonate error, red cabbage.
- **Conditions:** activity correction with the Davies equation, 0–80 °C (pK<sub>w</sub> from 14.94 down to 12.6), carbonate contamination of the titrant, pH-meter noise, drop volume.
- **Charts:** first and second derivative, Gran lines (before and after the jump), conductometric titration, species distribution, buffer capacity. The concentration of every species in the flask, ionic strength and γ.
- **Tools:** species distribution (α and log c diagrams, 30 systems); buffer designer (a recipe from target pH, concentration and volume, a capacity curve, the bicarbonate buffer of blood with an acidosis/alkalosis diagnosis); indicator error matrix (14 titrations × 11 indicators; click a cell to open it); unknown sample (find the hidden acid and its concentration from your measurements); nine calculators (weak-acid pH, Henderson–Hasselbalch, dilution, KHP standardisation, vinegar acidity, pH–[H⁺], temperature, activity, titration error).
- **Reference and safety:** a substance shelf that loads into the lab when clicked, an indicator colour table, primary standards, titration techniques, a timeline from 1664 to today, common misconceptions; GHS pictograms, things never to do, and first aid.
- **Theory:** 11 sections; eight “Try it” questions. Event log, share code, undo, CSV and PNG download.

### Method and validation

At every addition the exact charge balance is solved instead of an approximate formula, with every species from the beaker and the burette, dilution and (if enabled) activity coefficients:

$$[\mathrm{H^+}] - \frac{K_w}{[\mathrm{H^+}]} + [\mathrm{Na^+}] - [\mathrm{Cl^-}] + C\sum_i \alpha_i z_i = 0$$

- **Strong acid:** pH of 0.1 M HCl is 1.000; at equivalence 6.997 (pK<sub>w</sub>/2); with 25 mL excess base 12.518.
- **Weak acid:** 0.1 M acetic acid has pH 2.881; at half-equivalence pH − pKa = 0.0005; at equivalence 8.725; the steepest point is at 24.995 mL (equivalence 25.000).
- **Phosphoric acid:** jumps at 25 and 50 mL, none at 75 mL; at 37.5 mL pH 7.198 (pKa₂).
- **Weak base:** ammonia + HCl, equivalence pH 5.273.
- **Warder method:** equivalences at 25.00 and 37.50 mL; phenolphthalein changes at 24.98 mL, methyl orange at 37.58 mL.
- **Glycine:** isoelectric pH 6.082 (expected ½(pKa₁ + pKa₂) = 6.06); glycine hydrochloride equivalences at 12.50 and 25.00 mL.
- **Buffer capacity** at pH = pKa is 0.0576 mol/L (2.303 C/4); charge-balance residual 4.5 × 10⁻¹⁸.
- **Activity:** 0.1 M HCl has pH 1.108 (1.099 from the measured mean activity coefficient).
- **Water ionisation:** pK<sub>w</sub> at 0, 37 and 100 °C is 14.94, 13.62 and 12.26 (matching Bandura and Lvov 2006).
- **Conductivity:** 0.001 M HCl gives 426.1 µS/cm; the minimum of the conductometric titration is at 10.00 mL (equivalence).
- **Gran method:** 25.001 mL from 19 points between 15 and 24 mL.
- **Carbonate error:** with 2% of the NaOH turned to carbonate, the error is 2.05% with phenolphthalein and −0.35% with methyl orange.
- **Indicator choice:** for acetic acid the error is −0.02% with phenolphthalein and −91% with methyl orange.
- **Buffer design:** a pH 5.00 acetate buffer needs 0.06368 mol/L NaOH (Henderson–Hasselbalch: 0.06369). **Blood:** HCO₃⁻ 24 mM, PCO₂ 40 mmHg → pH 7.391.

All tests can be re-run in the browser from the page's Validation section.

### Simplifications

The activity correction is optional and uses the Davies equation, which becomes unreliable above an ionic strength of about 0.5 M. pKa values are tabulated values at 25 °C; temperature only changes pK<sub>w</sub>. Loss of CO₂ to the air from carbonate solutions and the indicator's own acidity are neglected. Conductivity is summed from limiting ionic conductivities, so real values in concentrated solutions are lower. Precipitation of barium sulfate and metal–ligand complexes are not included. Indicator colours are representative; transition ranges differ by about ±0.2 between sources.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
