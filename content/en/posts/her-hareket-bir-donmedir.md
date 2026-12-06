---
title: "Every Motion Is a Rotation: Translation and Vibration as Rotations"
date: 2026-12-06
summary: "A 24-page research note showing that translation, rotation and vibration can all be written as rotations, at the level of kinematics, Lagrangian and Hamiltonian mechanics, and quantum mechanics. (Full text in Turkish.)"
tags: ["Physics", "Classical Mechanics", "Quantum Mechanics", "Group Theory"]
category: "Research note"
pdf: "/Her_Hareket_Bir_Donmedir.pdf"
pdfPages: 24
math: true
---

Classical mechanics usually sorts motion into three kinds: translation, rotation and vibration. This note starts from the idea that all three can be written in terms of rotations alone. Translation can be seen as a rotation whose radius goes to infinity, and vibration as the appearance of a suitable rotation. The note shows step by step in what sense this idea is exactly true, and where it needs correcting.

The short answer is this. Translation is a rotation both as a limit and without one: two opposite rotations about different centres compose to an exact translation. Vibration is not a "rotation with a small radius". It is, however, the sum of two counter-rotations of equal radius, and an exact rotation in phase space.

### Contents

- **Kinematics:** the infinite-radius limit of a rotation and of its generator, two opposite rotations composing to a translation (parallel parking), screw motions in space as two half-turns, motion on a sphere and the İnönü–Wigner contraction, the Tusi couple, and the continuum $k = r_-/r_+$ between rotation and vibration.
- **Newtonian and Lagrangian dynamics:** the limits $L/R \to p$ and $\tau/R \to F$, a circle's degree of freedom opening into a line, the limit of the Noether charge, and the action–angle Lagrangian of vibration, $I\dot\theta - \omega I$.
- **Hamiltonian dynamics:** the Poisson algebra, the oscillator Hamiltonian as a rotation generator ($H = \omega I$), and the hidden $\mathrm{SU}(2)$ symmetry of the 2D oscillator that turns a rotation into a vibration at fixed energy.
- **Quantum mechanics:** from a particle on a ring to plane waves ($\Delta p = \hbar/R \to 0$), the rotation operator tending to the translation operator, the Mehler–Heine limit on a sphere, quantum rotation in phase space, coherent states and the Schwinger sphere.
- **Applications:** the IQ plane of superconducting resonators, the Kerr effect, and qubit control as rotations on the Bloch sphere.

The note ends with a table that collects every result at all four levels, the limits of the idea and some open questions.

> **Method note:** The note was prepared with the help of an AI assistant (Claude). The idea is mine; the mathematics was developed together. Every identity and limit in the text was checked independently in Python: the symbolic ones with SymPy, the numerical ones with NumPy and SciPy. The list of checks is in the appendix. If you find an error, please let me know by [email](mailto:aktass.yumufus@gmail.com).

*The full text is written in Turkish.*
