---
title: "Bilim Lab 27 · Electrochemistry: Why Does a Battery Give a Voltage, and Why Does Electrolysis Need More?"
date: 2026-12-19T14:50:00+03:00
summary: "Build a cell from two half-cells, watch electrons flow in the wire and ions drift in the salt bridge, and see the voltage fall as the Nernst equation predicts. Split water into hydrogen and oxygen, plate copper, make chlorine from brine, compare real batteries and protect steel with a sacrificial anode."
tags: ["Bilim Lab", "Chemistry", "Electrochemistry", "Simulation"]
category: "App"
math: true
---

Zinc gives up its electrons more easily than copper. Put the two metals in separate solutions, join them with a wire, and electrons flow through the wire: that is a battery. Its voltage measures the difference in how eagerly the two metals give up electrons, and it falls as the cell discharges. Apply a larger voltage from outside and the reaction runs backwards: water splits, and a part gets plated with copper. In this simulation you can build and discharge cells, run electrolysis, compare real batteries and look at corrosion. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/27/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/27.jpg" alt="Daniell cell: on the left a zinc electrode in pale zinc sulfate solution, on the right a thickened copper electrode in blue copper sulfate; between them a salt bridge with migrating ions, above them a wire with flowing electrons, a 100 ohm load and a meter reading 0.9689 V; on the right, voltage, current, ΔG, equilibrium constant and electrode mass changes" loading="lazy"><figcaption>Daniell cell after 11 days through a 100 Ω load: [Cu²⁺] has fallen from 1 M to 0.52 M, the zinc has lost 3.14 g and the copper gained 3.05 g; terminal voltage 0.969 V</figcaption></figure>
</div>

### What's inside

- **Galvanic cell:** pick two of 18 half-cells (Li to Au, including H₂, O₂ and Cl₂) and set the concentrations and temperature. Electrons flow in the wire, K⁺ and NO₃⁻ ions in the salt bridge; the anode thins, the cathode grows and the blue copper solution fades. Load and internal resistance are adjustable, or the circuit can be left open with only a voltmeter.
- **Live readouts:** terminal voltage and current; E°, Nernst voltage, ΔG = −nFE, equilibrium constant K, charge passed, mass changes, power and losses.
- **Presets:** Daniell, concentration cell, silver–zinc, H₂ | O₂ fuel cell, a tin | lead cell that runs to equilibrium, open circuit.
- **Electrolysis:** water splitting (2 : 1 gas in Hofmann tubes) with five cathode metals, copper plating with a limiting current, chlorine and sodium hydroxide from brine (the race between Cl₂ and O₂). Polarization curve, products from Faraday's law and the breakdown of the cell voltage.
- **Batteries:** discharge curves for Daniell, alkaline, lead–acid, NiMH, Li-ion (NMC), LiFePO₄ and a lithium coin cell, the effect of discharge rate, Wh/kg and Wh/L comparison.
- **Standard potential ladder** with a clickable table; a **corrosion** section with an Evans diagram, a zinc sacrificial anode and the dangerous copper coupling.
- CSV and image download.

### Model

Each half-cell potential follows the Nernst equation, and the maximum work of the cell follows from the Gibbs energy:

$$E = E^\circ - \frac{RT}{nF}\ln Q,\qquad \Delta G^\circ = -nFE^\circ,\qquad \ln K = \frac{nFE^\circ}{RT}$$

With a load connected, the current is solved so that the terminal voltage equals the voltage across the load, taking into account the Nernst voltage, internal resistance, Butler–Volmer activation overpotential and the concentration drop at the electrode surface. The charge passed changes the concentrations and electrode masses through Faraday's law:

$$m = \frac{Q\,M}{zF}$$

In electrolysis, the Tafel currents of the possible reactions at each electrode are set equal to the applied current, which gives the cell voltage ($V = E_\text{rev} + \eta_a + |\eta_c| + IR$) and the current efficiency of each product.

### Validation

- **Daniell cell:** E° = 0.3419 + 0.7618 = 1.1037 V (CRC table). An independent calculation from Gibbs energies of formation gives 1.0996 V.
- **Nernst slope:** 59.16 mV per tenfold concentration at 25 °C (n = 1) and 29.58 mV (n = 2); 64.12 mV at 50 °C.
- **Equilibrium:** K = 1.5×10³⁷ for Zn + Cu²⁺ (E° = 1.10 V). A tin | lead cell discharged to the end reaches [Sn²⁺]/[Pb²⁺] = 2.4100, the expected K.
- **Concentration cell:** 59.16 mV for 0.01 M ‖ 1 M copper, zero at equal concentrations. When it runs down, both beakers meet at 0.5050 M.
- **Charge conservation:** over a 72-hour Daniell discharge, ∫I dt, the zinc lost, the copper gained and the drop in Cu²⁺ all give the same charge (13,048.0 C); the open-circuit voltage matches the analytic Nernst value to 6 digits, and smaller time steps do not change the result.
- **Faraday:** 1 A for 1 hour deposits 1.1855 g of copper, or produces 0.4564 L of H₂ and 0.2282 L of O₂ (25 °C, 1 atm), ratio 2.000. The decomposition voltage of water from CODATA data is 1.2289 V, the thermoneutral voltage 1.4812 V.
- **Lead–acid:** E° = 1.6913 + 0.3588 = 2.0501 V. Theoretical anode capacities: Zn 820, Al 2980, Mg 2205 Ah/kg.

### Simplifications

Solutions are treated as ideal (activity coefficients of 1); in concentrated solutions the real potentials differ somewhat. In the galvanic cell the temperature dependence of E° is ignored. Alkali metals and magnesium react with water, so these half-cells cannot actually be built in aqueous solution; the page says so with a warning. Overpotential parameters, diffusion coefficients, internal resistances, corrosion kinetics and the shapes of the battery discharge curves are representative values; battery voltages and Wh/kg ranges come from compiled sources.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
