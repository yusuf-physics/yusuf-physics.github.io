---
title: "Bilim Lab 37 · Spin and the Bloch Sphere: Rotating a Qubit, Measuring It and Hearing Its Echo"
date: 2026-12-21T01:50:00+03:00
summary: "See the state of a spin as an arrow on a sphere, rotate it with quantum gates and watch what happens when you measure it. Then flip thousands of spins with radio waves and create the signal an MRI scanner listens to, and the spin echo."
tags: ["Bilim Lab", "Physics", "Quantum", "Simulation"]
category: "App"
math: true
---

When the spin of an electron or a proton is measured, the result is always one of two: up or down. Until it is measured, though, the spin can be in any mixture of the two. All of these states can be drawn as points on a sphere: the Bloch sphere. The gates of a quantum computer are rotations on this sphere, and MRI scanners perform the same rotations on billions of protons with radio waves. The simulation has two views: gates and measurement on a single qubit, and magnetic resonance. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/37/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/37.jpg" alt="A three-dimensional Bloch sphere: |0⟩ at the north pole, |1⟩ at the south pole, |+⟩, |−⟩, |+i⟩ and |−i⟩ on the equator; the state arrow turns along the equator, a yellow arrow marks the z rotation axis and a blue trail shows the arc of the earlier Hadamard rotation; gate buttons and measurement settings on the right" loading="lazy"><figcaption>Halfway through H Z H: the Hadamard gate brought the arrow from the north pole to the equator, and the Z gate is now turning it around the z axis. The last H will take it to the south pole, |1⟩: H Z H = X</figcaption></figure>
</div>

### What's inside

- **Bloch sphere:** three-dimensional, rotatable with the mouse or arrow keys; the state arrow, its trail and the axis of the current rotation.
- **Quantum gates:** X, Y, Z, Hadamard, S, S†, T and Rx, Ry, Rz with any angle; six ready-made starting states and a list of the gates applied.
- **Measurement:** a single measurement along z, x or y (the state collapses), or preparing and measuring the same state 1000 times; outcome counts, frequencies approaching probabilities, and the cos²(α/2) curve.
- **Magnetic resonance:** 96 spins and their average magnetisation in the rotating frame; pulse strength, frequency offset, T1, T2, T2* and magnet field controls; optional laboratory frame.
- **Eleven presets:** superposition, H Z H = X, eight T gates, Stern–Gerlach; Rabi oscillation, off-resonance driving, Larmor precession, free induction decay, spin echo, inversion recovery, Ramsey interference.
- **Charts:** Mx, My, Mz over time; the resonance curve Ω²/(Ω² + Δ²); the signal in the receiver coil with pulse times.
- Tests that run in the browser, CSV and image download.

### Model

A spin state is two complex numbers, matching the angles θ, φ on the Bloch sphere:

$$|\psi\rangle = \cos\frac{\theta}{2}\,|0\rangle + e^{i\varphi}\sin\frac{\theta}{2}\,|1\rangle$$

Every gate is a rotation by θ about an axis n, and the probability of a "+" result along n depends on the angle α between the arrow and the axis:

$$U = \cos\frac{\theta}{2}\,I - i\sin\frac{\theta}{2}\,\mathbf{n}\cdot\boldsymbol{\sigma},\qquad P_+ = \cos^2\frac{\alpha}{2}$$

In the magnetic resonance view, the magnetisation follows the Bloch equations in the frame where Larmor precession is removed:

$$\frac{d\mathbf{M}}{dt} = \boldsymbol{\Omega}\times\mathbf{M} - \frac{M_x\hat{x} + M_y\hat{y}}{T_2} - \frac{M_z - 1}{T_1}\hat{z},\qquad \boldsymbol{\Omega} = (\Omega\cos\phi,\ \Omega\sin\phi,\ \Delta)$$

Field inhomogeneity is represented by 96 spins whose frequencies are drawn from a Lorentzian distribution. During a pulse each spin is rotated exactly about its own effective axis; between pulses, precession and relaxation are computed in closed form. The Larmor frequency is f₀ = (γ/2π)B₀; for the proton γ/2π = 42.577 MHz/T (CODATA 2018).

### Validation

- **Larmor:** the proton at 1.5 T gives 63.866 MHz, the electron at 0.35 T 9.809 GHz; numerical precession counts exactly 20 turns in 20 periods.
- **Rabi:** solving the Schrödinger equation separately with fourth-order Runge–Kutta, the largest deviation from the Rabi formula is 6 × 10⁻¹⁵; with Δ = Ω the maximum probability is 0.500.
- **Gates:** eight identities such as HXH = Z, HZH = X, S² = Z, T² = S, H² = I and XYZ = iI hold to 2 × 10⁻¹⁶.
- **Born rule:** in 20 000 measurements the frequencies are 0.497, 0.750 and 0.933; expected 0.500, 0.750 and 0.933.
- **Relaxation:** at t = T2, |Mxy| = 0.36751 (expected e⁻¹ = 0.36788); after inversion Mz crosses zero at 34.658 ms (T1 ln 2 = 34.657).
- **Spin echo:** with 50 000 spins the echo height is 0.7788, the same as the formula; without the echo the signal at that time is 0.0050 (expected 0.0052).
- **Ramsey:** largest difference from the formula 2 × 10⁻¹⁶. **Sequential Stern–Gerlach:** after an x measurement, the fraction up along z is 0.499.

### Simplifications

The spin is treated as a single particle with no coupling to its surroundings; the motion of the atom in the Stern–Gerlach experiment is not shown, only the measurement result. The gate view has no relaxation or gate errors. In the magnetic resonance view, pulses are rectangular and the rotating-wave approximation is used. 96 spins is a finite number: small spurious signals can appear at long times. Larmor precession in the laboratory frame is slowed down millions of times.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
