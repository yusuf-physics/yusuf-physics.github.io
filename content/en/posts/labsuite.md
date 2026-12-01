---
title: "LabSuite: An Instrument Interface for a Quantum Metrology Lab"
date: 2026-11-30
summary: "An open-source Python control and knowledge interface for 67 instruments and 202 measurements/processes — from the cleanroom to the dilution refrigerator — driven by physical models."
tags: ["Software", "Experimental Physics", "Spintronics", "Quantum Metrology"]
category: "Project"
---

In the lab where I work, every measurement, characterization, growth, lithography and fabrication tool comes with its own software and its own habits. **LabSuite** is an open-source Python (PySide6 + matplotlib) desktop application I wrote to bring all of them into a single interface. It currently runs in **simulation mode**: data are generated from real physical models, so curves respond to parameter changes the way a real experiment does. A driver layer is in place for connecting the actual instruments later.

<figure>
  <img src="/labsuite/home.webp" alt="LabSuite home page" loading="lazy">
  <figcaption>Start page (Turkish UI): "What would you like to do?" — category → instrument → measurement → workspace.</figcaption>
</figure>

### Scope

- **67 instruments, 202 measurement/process interfaces** (11 of them 2D raster maps)
- **Measurement:** MOKE (incl. time-resolved and SOT switching), magnetotransport (Hall, AMR, PHE, AHE, SMR, USMR, harmonic Hall, thermal transport, noise), PPMS, VSM, SQUID, VNA, ESR, ST-FMR
- **Cryogenics:** dilution refrigerator (quantum Hall, Shapiro steps, Coulomb blockade thermometry, qubit Rabi/T1/Ramsey/echo), attoDRY2100 (per-insert measurements), flow cryostat
- **Characterization:** XRD/XRR/RSM, XPS/UPS, SEM/EDX, TEM, FIB, AFM/KPFM/MFM, Raman/PL, UV-Vis/FTIR, ellipsometry, profilometers
- **Growth and lithography:** sputtering, MBE, PLD, e-beam/thermal evaporation, ALD, PECVD, oxidation chamber; spin coating, resist processing (developers/removers), mask aligner, Heidelberg, EBL, NanoFrazor
- **Fabrication and support:** RIE/ICP, ion milling + SIMS, RTA, wire bonder, plasma cleaner, vacuum system, RGA, He leak detector, glovebox, particle counter

### Workspace

Each measurement has a validated parameter form, a **measurement sequence** (measurement steps, nested parameter loops, environment settings, waits), a save location (every run as CSV + JSON), a live plot and **automatic analysis**.

<figure>
  <img src="/labsuite/moke.webp" alt="MOKE hysteresis measurement" loading="lazy">
  <figcaption>MOKE: a family of loops from a coercivity sweep; the analysis extracts Hc, Mr/Ms and exchange bias.</figcaption>
</figure>

<div class="shot-grid">
  <figure><img src="/labsuite/nested.webp" alt="Nested loop" loading="lazy"><figcaption>PPMS: R(B) for every angle at every temperature</figcaption></figure>
  <figure><img src="/labsuite/afm.webp" alt="AFM map" loading="lazy"><figcaption>AFM topography map</figcaption></figure>
  <figure><img src="/labsuite/rsm.webp" alt="XRD RSM" loading="lazy"><figcaption>XRD reciprocal space map: strain relaxation</figcaption></figure>
  <figure><img src="/labsuite/rabi.webp" alt="Rabi" loading="lazy"><figcaption>Dilution fridge: qubit Rabi oscillation</figcaption></figure>
  <figure><img src="/labsuite/raman.webp" alt="Raman map" loading="lazy"><figcaption>Graphene Raman map: layer number</figcaption></figure>
  <figure><img src="/labsuite/develop.webp" alt="Development" loading="lazy"><figcaption>Resist development: clearing time</figcaption></figure>
</div>

### Physical models

The simulation does not draw arbitrary curves: each instrument follows its own physics, and the analyses recover the model inputs. Some of the models:

| Area | Models |
|---|---|
| Magnetism | Preisach hysteresis (minor loops, FORC), Stoner–Wohlfarth, Kittel + Gilbert damping, LLG precession |
| Transport | Bloch–Grüneisen, Kondo, HLN weak antilocalization, Lifshitz–Kosevich, quantum Hall, RSJ and Shapiro steps |
| Cryogenic / quantum | Dilution cooling power 84·ṅ·T², Coulomb blockade thermometry, Josephson escape/MQT, transmon dynamics |
| X-ray and optics | Parratt + Névot–Croce (XRR), Laue function, Fresnel/Airy ellipsometry, transfer-matrix optical contrast |
| Processing | Sigmund yield, Berg reactive-sputtering hysteresis, Deal–Grove, Cabrera–Mott, Mack dissolution model, double-Gaussian EBL proximity effect |

### Knowledge base

Every instrument has tabs on **operating principle and physics**, **what each component does**, a **step-by-step manual**, **troubleshooting** (symptom → cause → fix) and **limits/safety** — all searchable.

<div class="shot-grid">
  <figure><img src="/labsuite/physics.webp" alt="Physics tab" loading="lazy"><figcaption>Physics and operating principle tab</figcaption></figure>
  <figure><img src="/labsuite/knowledge.webp" alt="Knowledge base" loading="lazy"><figcaption>Searchable knowledge base</figcaption></figure>
  <figure><img src="/labsuite/viewer.webp" alt="Data viewer" loading="lazy"><figcaption>Opening and fitting saved data</figcaption></figure>
  <figure><img src="/labsuite/measurements.webp" alt="Measurement selection" loading="lazy"><figcaption>Per-instrument measurement selection</figcaption></figure>
</div>

### Installation

It is a desktop application (Windows, macOS, Linux; Python 3.10+):

```bash
git clone https://github.com/yusuf-physics/yusuf-physics.github.io
cd yusuf-physics.github.io/lab-suite
pip install -r requirements.txt
python run.py
```

It also has a command-line interface: `python -m labsuite.cli list`, `python -m labsuite.cli run ppms rh --loop T=2,10,50,300`.

### Connecting real instruments

The measurement engine talks to an instrument through just four calls (`configure`, `set_x`, `read`, `shutdown`). Connecting a device means writing a driver that implements these with PyVISA; the interface, sequence editor, storage and plotting stay unchanged. Templates exist for Keithley 2400/6221/2182A, SR830/SR860, Lake Shore 336/425 and Kepco, but they **have not yet been validated on real hardware**.

> The knowledge texts are guidance based on the literature and manufacturer documentation; for instrument-specific limits and safety procedures, the manufacturer's manual and the lab's own procedures always take precedence.

Source code and detailed documentation: [github.com/yusuf-physics/yusuf-physics.github.io/tree/main/lab-suite](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/lab-suite)
