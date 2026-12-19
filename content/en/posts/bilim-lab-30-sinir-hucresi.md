---
title: "Bilim Lab 30 · The Neuron: Hodgkin and Huxley's Four Equations"
date: 2026-12-20T01:30:00+03:00
summary: "A nerve impulse is a membrane briefly letting sodium in, then potassium out. Watch the gates of the channels, repeat the voltage-clamp experiment, send the impulse along a squid axon and connect two cells with a synapse."
tags: ["Bilim Lab", "Biology", "Neuron", "Simulation"]
category: "App"
math: true
---

The membrane of a nerve cell is a thin layer of fat, about 65 mV negative inside relative to outside. When a signal arrives, sodium channels in the membrane open for an instant, sodium floods in and the voltage shoots positive; then potassium channels open and the membrane returns to rest. Hodgkin and Huxley wrote this down in 1952 as four differential equations, computed the shape, threshold and speed of the impulse in the squid axon, and received the 1963 Nobel Prize for it. In this simulation you can run those equations, watch the gates of the channels, repeat the voltage-clamp experiment, send the impulse along an axon and connect two cells with a synapse. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/30/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/30.jpg" alt="Repetitive firing under a constant current: on the left the membrane potential over time, a train of action potentials, and below it the 10 µA/cm² stimulus current; on the right a drawing of the membrane: lipid bilayer, a sodium and a potassium channel with their gates and open percentages, sodium ions entering and potassium ions leaving; in the right column the gating variables, currents and a firing rate of 68.3 Hz" loading="lazy"><figcaption>Repetitive firing under a constant current of 10 µA/cm² (68.3 Hz). The drawing on the right animates the moment under the cursor: the m gates of the sodium channel are open, the h gate is about to close; sodium flows in, potassium flows out</figcaption></figure>
</div>

### What's inside

- **Four experiments:** injecting current into the membrane, voltage clamp, propagation along an axon, and a synapse between two cells.
- **Membrane and channels:** the membrane potential and stimulus current over time; beside them a drawing of the sodium and potassium channels, the state of their gates (m, h, n) at that moment and the ions passing through. Drag on the plot to go to any moment.
- **Stimulus types:** single pulse, paired pulses, constant current, ramp, and "ramp + kick". Amplitude, duration, temperature and the fraction of sodium or potassium channels (the effect of TTX and TEA) can be set.
- **Voltage clamp:** Hodgkin and Huxley's 1949–52 experiment. Sodium and potassium currents, conductances and time constants at a voltage step; the sodium current vanishing at its reversal voltage.
- **Axon:** the impulse travelling along the axon, the conduction velocity measured with two electrodes, and an image of the axon over time (the slope of the diagonal line is the speed). Impulses from both ends colliding and cancelling, stopping at a TTX region, conduction failing in the heat.
- **Synapse:** an AMPA (excitatory) or GABA<sub>A</sub> (inhibitory) synapse; EPSP, IPSP, synaptic strength, and a single well-timed inhibitory signal that stops ongoing firing.
- **Three charts:** gating variables or conductances; firing rate under constant current (starting from rest and lowering the current while firing, with the region where both states coexist); the strength–duration curve, the refractory period or speed against radius.
- Presets, CSV and image download.

### Model

$$C\frac{dV}{dt} = I - \bar g_{\mathrm{Na}} m^3 h\,(V - E_{\mathrm{Na}}) - \bar g_{\mathrm K} n^4 (V - E_{\mathrm K}) - g_L (V - E_L)$$

$$\frac{dx}{dt} = \phi(T)\left[\alpha_x(V)(1-x) - \beta_x(V)\,x\right],\qquad x = m, h, n,\qquad \phi = 3^{(T-6.3)/10}$$

The parameters are the HH 1952 values in the modern sign convention (g<sub>Na</sub> = 120, g<sub>K</sub> = 36, g<sub>L</sub> = 0.3 mS/cm²; E<sub>Na</sub> = 50, E<sub>K</sub> = −77 mV). The membrane and the synapse are solved with Runge–Kutta 4 at a 0.01 ms step. For the axon, the cable equation is solved on 400 segments, with the gates updated exponentially and the voltage by implicit Euler:

$$\frac{a}{2R_i}\frac{\partial^2 V}{\partial x^2} = C\frac{\partial V}{\partial t} + I_{\text{ion}}$$

The synapse is the kinetic model of Destexhe, Mainen and Sejnowski (1994): the transmitter released depends on the presynaptic voltage, and the open fraction of channels changes as a first-order reaction.

### Validation

- **Rest:** V = −65.0 mV; m∞, h∞, n∞ = 0.053, 0.596, 0.318.
- **Order of the method:** halving the step cuts the error by 2^4.2 (2^4 expected for RK4).
- **Stability limits:** the resting state loses stability at 9.78 µA/cm² (subcritical Hopf) and regains it at 154.5 µA/cm². Lowering the current from a firing state, firing continues down to 6.26 µA/cm²; the literature values are 9.78 and 6.26–6.27. At I = 8 µA/cm² the cell is silent when started from rest and fires at 62.5 Hz when already firing: two states side by side.
- **Conduction velocity:** 18.66 m/s for a = 238 µm, R<sub>i</sub> = 35.4 Ω·cm and 18.5 °C. Hodgkin and Huxley's calculation under the same conditions gave 18.8 m/s, and they measured 21.2 m/s. In an axon four times thinner the speed drops by a factor of 2.001 (√4 = 2 from cable theory).
- **Heat block:** at 6.3, 18.5 and 25 °C the speed is 12.3, 18.7 and 21.9 m/s; above 28.9 °C the impulse does not propagate (the literature puts the HH limit at ≈ 28 °C).
- **Strength–duration:** for 0.05 and 0.1 ms pulses the threshold charge is almost constant at 6.5 and 6.4 nC/cm²; rheobase 2.24 µA/cm², chronaxie 1.9 ms.
- **Voltage clamp:** at a 0 mV step, g<sub>K</sub> = 24.4 mS/cm² after 10 ms against a steady value of 24.5.
- **Synapse:** the AMPA open fraction decays with a time constant of 5.40 ms; the model's 1/β is 5.26 ms.
- **Energy:** the sodium charge entering during one impulse is 4.4 times the minimum needed to charge the membrane at 18.5 °C; Hodgkin's squid measurements gave a ratio of about 4. At 6.3 °C the channels close slowly and the ratio rises to 13.5.

### Simplifications

The model is for the squid giant axon; in mammalian neurons the channel types, temperature and shape of the impulse are different. Channels open and close on average (no channel noise), ion concentrations are fixed and there are no pumps. The axon is unmyelinated and one-dimensional; there are no dendrites and no saltatory conduction along myelinated fibres. The synapse uses two single-compartment HH cells; the postsynaptic cell adapts to slow depolarisation, so successive EPSPs barely add up.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
