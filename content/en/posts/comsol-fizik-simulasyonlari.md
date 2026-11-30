---
title: "Physics Simulations with COMSOL"
date: 2026-11-28
summary: "From the damped pendulum to the photonic crystal: 17 step-by-step COMSOL labs, ordered from easy to hard, plus a literature review of capacitor and resonator studies (in Turkish)."
tags: ["Physics", "COMSOL", "Simulation", "Finite Elements"]
category: "Workbook"
pdf: "/COMSOL_Fizik_Simulasyonlari.pdf"
pdfPages: 142
math: true
---

Solving an equation on paper is one thing; **seeing** it is another. I put this workbook together to build physical intuition with COMSOL Multiphysics®: setting up fundamental physics problems and varying their parameters — watching the envelope tighten as damping doubles, field lines spill over the edges of capacitor plates, or a band gap open up in a photonic crystal.

The workbook is written in **Turkish**.

### Structure

1. **Foundations:** the COMSOL desktop, the workflow every model repeats (parameters → geometry → materials → physics → mesh → study → results), and a summary of the finite element method behind it: weak forms, time stepping, eigenvalue solvers and convergence studies.
2. **17 step-by-step labs:** each with the physics, an analytical expectation, click-by-click setup, an independently computed reference plot, a checklist and extension exercises.
3. **Literature review:** how COMSOL is used in research — capacitance extraction for MEMS sensors and superconducting qubits; microwave and axion cavities, MEMS and quartz resonators, optical microresonators, photonic crystals and acoustic metamaterials.

### Labs

- **Mechanics:** damped and driven oscillators, a large-angle pendulum with viscous, Coulomb and quadratic friction, chaos in the driven pendulum (Poincaré sections, bifurcation diagram, Lyapunov exponent), coupled pendulums.
- **Circuits and heat:** RLC circuit, parallel-plate capacitor and fringing fields, capacitance matrix, heat conduction in a rod.
- **Vibrations and waves:** cantilever beam, multibody physical pendulum, drum membrane, Helmholtz resonator, microwave cavity and Q factor.
- **Advanced:** the Schrödinger equation (wells, tunnelling, wave packets), photonic crystal band structure, pull-in of an electrostatic MEMS actuator.

> **A note on method:** the "expected result" plots in the workbook are not COMSOL output. I computed the same physics independently (SciPy ODE integration, analytical series, finite differences, plane-wave expansion) so COMSOL results can be checked against a second method.
