---
title: "Bilim Lab 33 · Interactive Periodic Table: Where Does the Order of the Elements Come From?"
date: 2026-12-20T02:10:00+03:00
summary: "Colour the 118 elements by ionisation energy, radius, electronegativity or year of discovery; see electron configurations shell by shell, change the temperature to watch which elements melt, and rewind to the table Mendeleev knew in 1869."
tags: ["Bilim Lab", "Chemistry", "Periodic table", "Simulation"]
category: "App"
math: true
---

The periodic table is not a grid of boxes to memorise but a map of how electrons are arranged inside atoms. Line the elements up by atomic number and similar properties come back at regular intervals, because the number and arrangement of the outermost electrons repeats. In this simulation you can colour the 118 elements by any property, see the electrons of any element as shells and orbital boxes, change the temperature to watch elements melt, and rewind the table to what Mendeleev knew in 1869. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/33/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/33.jpg" alt="Periodic table coloured by element family: alkali metals red, transition metals blue, halogens yellow, noble gases purple; on the right iron is selected, with its electron shells and 3d orbital boxes drawn" loading="lazy"><figcaption>The element-family view. On the right, the selected element's electron shells, orbital boxes for its outermost subshells, and its measured properties</figcaption></figure>
</div>

### What's inside

- **13 colourings:** element family, block (s, p, d, f), state at room temperature, atomic radius, first ionisation energy, electronegativity, electron affinity, effective nuclear charge, atomic mass, density, melting and boiling point, year of discovery.
- **Element card:** electron shells, orbital boxes for the outermost subshells (filled by Hund's rule), the configuration and an explanation of configurations that break the Madelung rule; measured properties alongside estimates from Slater's rules.
- **Temperature slider:** the state of every element at 1 atm (solid, liquid, gas) from 0 to 6000 K.
- **Time slider:** from 1650 to today, the elements known by each year; Mendeleev's 1869 table.
- **Three charts:** the chosen property against atomic number; measured ionisation energy against the Slater estimate; Slater and Clementi–Raimondi effective nuclear charges.
- **Molar mass calculator:** molar mass and mass percentages for formulas with brackets and hydrates (Ca3(PO4)2, CuSO4·5H2O).
- Keyboard navigation (arrow keys), presets, CSV and image download.

### Model

Electrons are placed into subshells in order of n + l, with smaller n first on ties (the Madelung rule). The effective nuclear charge an electron feels is computed with Slater's rules:

$$Z^* = Z - S,\qquad E \approx -13.6\ \text{eV}\sum_i \left(\frac{Z_i^*}{n_i^*}\right)^2$$

The ionisation energy estimate is the difference between these energies for the atom and for the ion that has lost one electron. Measured values (mass, configuration, ionisation energy, electronegativity, radius, density, melting and boiling point) come from PubChem's periodic table data; discovery years from that data and historical sources.

### Validation

- **Data integrity:** for all 118 elements the electron count in the configuration equals the atomic number. The pairs whose atomic masses break the order are Ar–K, Co–Ni and Te–I, the pairs Mendeleev swapped on chemical grounds.
- **Madelung rule:** the 19 elements that break the rule (Cr, Cu, Nb, Mo, Ru, Rh, Pd, Ag, La, Ce, Gd, Pt, Au, Ac, Th, Pa, U, Np, Cm) match the known list of exceptions.
- **Hydrogen:** the Bohr model with the reduced mass gives 13.5983 eV; NIST gives 13.598 eV.
- **Effective nuclear charge:** for Z = 1–36, Slater values differ from the Hartree–Fock results of Clementi and Raimondi (1963) by 0.84 on average, correlation 0.92; 4.55 for oxygen's 2p electron (Hartree–Fock 4.45).
- **Ionisation energy estimate:** mean error 10–12% in periods 1 and 2, 40–70% for heavy atoms. This is the known limit of Slater's rules and it shows plainly on the chart.
- **Trends:** ionisation energy is highest at the noble gas and lowest at the alkali metal in every period; electronegativity is highest for fluorine (3.98) and lowest for francium (0.70).
- **States:** at 298 K only bromine and mercury are liquid; 11 elements are gases.
- **Molar masses:** water 18.015, carbon dioxide 44.009, glucose 180.156, CuSO4·5H2O 249.691, calcium phosphate 310.180, caffeine 194.194 g/mol; identical to PubChem.

### Simplifications

Electron configurations and Slater's rules ignore relativistic effects and the detailed interactions between electrons, so estimates for heavy atoms are rough. Melting and boiling points are for 1 atm; elements that sublime, such as carbon, and heavy elements whose boiling points have never been measured are shown approximately. Most properties of elements beyond atomic number 100 are unmeasured or predicted.

This simulation was made with the help of AI (Claude). The full series: [Bilim Lab](/en/posts/bilim-lab/).
