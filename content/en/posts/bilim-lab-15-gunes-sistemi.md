---
title: "Bilim Lab 15 · Formation of the Solar System: Who Becomes a Giant Before the Gas Runs Out?"
date: 2026-12-17T01:00:00+03:00
summary: "Planetary embryos grow in the gas and dust disk of the young Sun. Snow line, isolation mass and core accretion; scrub time out to 100 million years and see where and why gas giants are born. Ida & Lin (2004) model, compared with the real planets."
tags: ["Bilim Lab", "Astronomy", "Planet formation", "Simulation"]
category: "App"
math: true
---

4.567 billion years ago the young Sun was surrounded by a flat disk of gas and dust. Dust grains stuck together into kilometre-sized planetesimals, and those grew into embryos the size of the Moon or Mars. Beyond the snow line ice joined the solid material, so cores grew faster there. Cores that reached about 10 Earth masses before the gas dispersed pulled in the surrounding gas quickly and became giants like Jupiter. In this simulation you can change the disk and watch that race yourself. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/15/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/15.jpg" alt="A purple gas disk seen at an angle, the Sun at the centre, a dashed snow line, orange rocky embryos, blue icy embryos and a gas giant growing at 2.8 AU; on the right, time, remaining gas and disk controls" loading="lazy"><figcaption>Default disk at 5 million years: 19% of the gas remains and the core at 2.8 AU has reached 258 Earth masses</figcaption></figure>
</div>

### What's inside

- **Disk view:** seen at an angle, with a logarithmic distance axis from 0.35 to 40 AU. Rocky embryos are orange, icy ones blue, gas giants have a halo. The gas thins over time.
- **Time:** a logarithmic slider from 1000 years to 100 million years, or play.
- **Controls:** disk gas mass, dust content (metallicity), gas dispersal time and stellar luminosity (which moves the snow line). Six preset disks: default, light, heavy, short-lived, metal-poor, long-lived.
- **Charts:** mass vs distance (with the real planets), disk density and temperature profiles, embryo growth tracks.
- **Gravitational focusing:** the effect that raises the chance of planetesimals hitting an embryo, shown with 2-D orbit calculations.
- **Real timeline:** CAIs, Jupiter's core, gas dispersal, the Moon-forming impact.
- CSV and image download.

### Model

The disk and growth follow the equations of Ida & Lin (2004) (r in AU):

$$\Sigma_d = 10\,f_d\,\eta\,r^{-3/2}\ \mathrm{g\,cm^{-2}},\qquad \Sigma_g = 2400\,f_g\,r^{-3/2}\,e^{-t/\tau}$$

η = 4.2 beyond the snow line (2.7 √L AU) and 1 inside it. An embryo that empties its feeding zone reaches the isolation mass:

$$M_\mathrm{iso} \approx 0.16\left(\frac{\Sigma_1}{10}\right)^{3/2} a^{3/4}\ M_\oplus$$

Cores grow towards it on a timescale $\tau_\mathrm{acc} \propto a^{2.7} M^{1/3}$. Above the critical mass they start accreting gas, limited by the thermal mass, the gas left in the disk and its dispersal.

### Validation

- **Snow line:** T = 170 K at 2.713 AU (model 2.70).
- **Disk gas mass:** numerical integral and analytic value agree, 0.0195 solar masses.
- **Isolation mass:** 0.096 Earth masses at 1 AU and 2.86 at 5.2 AU (paper: 0.097 and 2.89).
- **Focusing:** the 2-D orbit calculation matches the analytic factor to 0.003% (2.9776 / 2.9777).
- **Default disk:** two giants of 258 and 161 Earth masses at 2.8 and 4.4 AU; inside 2 AU, 21 embryos, the largest 0.76 Earth masses. In the light disk (f = 1) no giant forms; the largest core is 10.8 Earth masses.
- **Kepler:** orbital period at 5.2 AU is 11.86 years.

### Simplifications

No planet migration, no pebble accretion and no giant impacts; embryos grow in place. As a result Saturn, Uranus and Neptune cannot form where they are today; in the real Solar System the outer planets are thought to have migrated (the Nice model). The gas accretion cap and the gas starvation of embryos near a giant are this page's own simplifications. The results illustrate the mechanisms rather than make quantitative predictions.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
