---
title: "Bilim Lab 43 · Gravitational Waves: the Chirp of Black Holes"
date: 2026-12-23T02:00:00+03:00
summary: "A laboratory that follows the inspiral, merger and ringdown of two black holes or neutron stars: the wave spreading through spacetime, a ring of particles being stretched, the arm of a 4 km detector, the sound of the signal and a matched-filter hunt for a signal hidden in noise. Checked against the Hulse–Taylor pulsar and GW150914."
tags: ["Bilim Lab", "Physics", "General relativity", "Simulation"]
category: "App"
math: true
---

When two black holes orbit each other they shake spacetime with waves that travel at the speed of light. The waves carry energy away, so the orbit shrinks, the spin speeds up and the signal turns into a rising “chirp”. In the end the two holes merge, and the new black hole rings like a bell and falls silent. On 14 September 2015 such a wave reached the Earth and moved two 4 km arms by a few thousandths of the width of a proton. In this lab you choose the masses, the distance and the viewing angle, follow the whole process from start to finish, listen to the signal and find it in the noise yourself. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/43/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/43.jpg" alt="Two black holes seen from above with a gravitational wave spreading out from them as red and blue spiral arms; a close-up of the orbit in the corner and a side panel with frequency, strain, chirp mass and signal-to-noise ratio" loading="lazy"><figcaption>GW150914, 195 ms before the merger: frequency 29 Hz, separation 1043 km</figcaption></figure>
</div>

### What's inside

- **Four views:** the strain field spreading out of the orbital plane (the wave from each moment at the source appears with the light-travel delay; a stretching grid and a close-up of the orbit); how the wave arriving at the Earth stretches a ring of free particles, with pure + and × polarisations and tidal force arrows; the arms of an L-shaped interferometer, the brightness at the photodetector and a sky map of the detector's antenna response; and a time–frequency view of the chirp in the detector data.
- **The binary:** two masses (stellar or supermassive scale), the distance and the matching cosmological redshift, the inclination, and a choice of Newtonian, 1PN, 1.5PN or 2PN inspiral. The mass and spin of the final black hole, the radiated energy, the peak luminosity, and the ISCO and ringdown frequencies.
- **Detectors:** an advanced ground detector (4 km), a 10 km third-generation design and a 2.5 million km detector in space; source direction θ, φ and polarisation angle ψ; the F₊ and F× antenna factors, the noise curve and the signal-to-noise ratio (SNR) in every detector.
- **Time:** an adaptive speed (fast in the early inspiral, a second and a half per cycle at the merger) or fixed slow motion, a logarithmic timeline and a jump to the merger. **Listen** plays the signal as sound; heavy systems are shifted to audible frequencies. It can be downloaded as a WAV file.
- **11 scenarios:** GW150914, GW170817, GW190521, GW190814, GW200105, GW250114, 100 + 100 M☉, mass ratio 10, a third-generation detector at z = 10, and two supermassive binaries for the space detector.
- **Tools:** a matched-filter game to find a chirp hidden in noise (template scan, threshold, reveal); detector sensitivities and source tracks from nanohertz to kilohertz; a binary pulsar calculator with the Peters formula (Hulse–Taylor, J0737−3039, a white dwarf binary, the Earth and the Sun); a catalogue of 13 observed events with a mass diagram.
- **Reference:** scales, frequency bands, a history from 1916 to 2025, common misconceptions and a formula card. An 8-part theory section, 8 “Try it yourself” questions, an event log, undo, a share code, and CSV, image and sound downloads.

### The model

The inspiral is solved with the 2PN TaylorT4 equation for the dimensionless orbital frequency $x = (GM\omega/c^3)^{2/3}$:

$$\frac{dx}{dt} = \frac{64}{5}\frac{\eta c^3}{GM}x^5\left[1 - \left(\frac{743}{336} + \frac{11}{4}\eta\right)x + 4\pi x^{3/2} + \dots\right]$$

The wave amplitude is $h = 4\eta (GM/c^2 D)\,x$, with polarisations $h_+ = h(1+\cos^2\iota)/2\cos\Phi$ and $h_\times = h\cos\iota\sin\Phi$. The merger is a smooth transition to the peak amplitude taken from numerical relativity; the ringdown is the dominant quasinormal mode of a Kerr black hole (the Berti–Cardoso–Will fit). The final mass and spin come from the Tichy–Marronetti and Rezzolla relations. The amplitude in frequency space is computed with the stationary phase approximation for the inspiral and with an FFT of the same waveform for the merger; the signal-to-noise ratio is $\rho^2 = 4\int |\tilde h|^2/S_n\,df$. Detector noise comes from published analytic fits, and the period decay of binary pulsars from the Peters–Mathews formula.

### Validation

- **Hulse–Taylor pulsar:** period decay −2.4021 × 10⁻¹², against the general relativity prediction of −2.4026 × 10⁻¹² (masses rounded to three digits). Time to merger 301 million years; periastron advance 4.226°/yr.
- **Equal-mass merger:** final mass 0.9518 M and spin 0.687; numerical relativity gives 0.9516 and 0.6865.
- **Quasinormal mode:** 0.3683 − 0.0869i for Schwarzschild (Leaver: 0.3737 − 0.0890i) and 0.5349 − 0.0814i for a = 0.7; errors below 2.5%.
- **GW150914:** from 36 + 29 M☉, a final mass of 61.9 M☉, spin 0.68 and radiated energy 3.07 M☉c² (published 62, 0.67, 3.0); ringdown at 252 Hz and 4.05 ms (published ~251 Hz, ~4 ms).
- **Analytic checks:** the numerical energy flux over a sphere matches the quadrupole formula to 10⁻⁶; the sky average of the antenna pattern is 2/5; the duration and cycle count of a Newtonian inspiral agree with the closed formula to 10⁻⁵; the FFT amplitude matches the stationary phase formula to 0.01%; the two methods of the spectrum join within 5% at the seam.
- **Matched filter:** an 8 M☉ chirp hidden in white noise at ρ = 12 is recovered as 8.01 M☉. The tests can also be run from inside the page.

### Simplifications

The components do not spin and the orbit is circular; only the dominant mode is included and the amplitude is at the lowest post-Newtonian order. The merger is not a true numerical relativity solution but a smooth transition to fitted values. For neutron star binaries the signal stops when the surfaces touch; there is no tidal disruption and no kilonova. The detector curves are design fits; the SNR is for a single detector and the best orientation, then scaled by the orientation factor.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
