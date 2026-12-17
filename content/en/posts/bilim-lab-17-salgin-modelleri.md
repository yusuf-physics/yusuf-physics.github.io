---
title: "Bilim Lab 17 · Epidemic Models: How Many People Does One Patient Infect?"
date: 2026-12-18T00:52:00+03:00
summary: "A disease spreads by chance through a community of 600 people while the SEIR equations draw the same epidemic. R0, Rt, the herd immunity threshold, vaccine coverage, contact reduction, final size and the chance that a single case dies out; homogeneous mixing, random, small-world and scale-free contact networks; measles, influenza, COVID-19 and Ebola scenarios with sources."
tags: ["Bilim Lab", "Biology", "Epidemiology", "Simulation"]
category: "App"
math: true
---

One number decides the fate of an epidemic: how many people one patient infects on average when everyone is susceptible, R0. Above one, cases multiply; below one, the chain breaks. In this simulation you can follow the same disease in two ways: as it passes from person to person by chance in a community of dots, and through the differential equations of the S, E, I and R compartments. Change vaccine coverage, interventions and the contact network and see where herd immunity begins. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/17/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/17.jpg" alt="600 people on a small-world contact network: grey susceptible, blue recovered, amber-ringed latent and red infectious, with transmission chains drawn as red lines. On the right, day 30, 59 infectious people, R0 2.63, Rt 1.23, herd immunity threshold 61.9% and the control sliders" loading="lazy"><figcaption>COVID-19 (2020) scenario on a small-world network, day 30: 333 people (56%) have been infected and Rt has fallen to 1.23; the epidemic moves through neighbourhoods like a wave</figcaption></figure>
</div>

### What's inside

- **Community view:** 600 people; susceptible, latent, infectious, recovered, vaccinated and dead shown with different colours and shapes. A line shows who infected each new case.
- **Four contact structures:** homogeneous mixing (everyone meets everyone), random network (Erdős–Rényi), small world (local neighbourhoods plus a few long links), scale-free network (Barabási–Albert, with highly connected hubs).
- **Controls:** R0, latent and infectious periods, vaccine coverage and efficacy, contact reduction and its start day, fatality ratio, mean number of contacts, number of initial cases.
- **Eight scenarios:** measles (unvaccinated and with 95% coverage), seasonal influenza, the 1918 influenza pandemic, COVID-19 (2020, with and without intervention), Omicron, Ebola (West Africa 2014); the values and their sources are listed in a table.
- **Charts:** SEIR equations and the community's compartments overlaid, the effective reproduction number Rt, and the final epidemic size against vaccine coverage with the herd immunity threshold.
- **Single-case experiment:** starts the community from one case 300 times and counts how many chains die out on their own; with homogeneous mixing the theory gives 1/R0.
- CSV and image download.

### Model

The equations are the SEIR model, with deaths (D) and vaccine-immune people (V) as separate compartments; an intervention multiplies β by (1 − c):

$$\frac{dS}{dt} = -\beta\frac{SI}{N},\quad \frac{dE}{dt} = \beta\frac{SI}{N} - \sigma E,\quad \frac{dI}{dt} = \sigma E - \gamma I,\quad \frac{dR}{dt} = \gamma I$$

Here $R_0 = \beta/\gamma$, $1/\sigma$ is the latent period and $1/\gamma$ the infectious period. The effective reproduction number is $R_t = R_0 (1-c) S/N$ and the herd immunity threshold $1 - 1/R_0$. The final size follows from $z = 1 - e^{-R_0 z}$ and the early growth rate from $(r+\sigma)(r+\gamma) = R_0\sigma\gamma$. The equations are solved with fourth-order Runge–Kutta.

The people in the community are updated in steps of 0.1 day. On networks the probability that a patient infects a given neighbour is $T = R_0/\langle k\rangle$; the actual R0 on the network is then $T(\langle k^2\rangle - \langle k\rangle)/\langle k\rangle$. That is why networks with highly connected hubs have a larger R0 even when the mean number of contacts is the same.

### Validation

- **Final size:** for R0 = 2.5 the equations and $z = 1 - e^{-R_0 z}$ agree to five digits (0.89264). The latent period does not change it (R0 = 1.5: 0.58281); with 40% coverage and 90% efficacy, 0.49507.
- **Conservation:** over 500 days S + E + I + R + D + V stays constant to 10⁻¹⁴ of the population.
- **Peak:** the highest I/N in SIR is 0.2335, the same as the analytic $1 - (1 + \ln R_0)/R_0$.
- **Growth rate:** for R0 = 2.8 and 5 + 7 days, r = 0.11285 per day, matching the analytic root to five digits; doubling time 6.14 days.
- **Herd immunity:** with R0 = 3 (threshold 66.7%), cases never rise at 70% coverage, while an epidemic occurs at 60%.
- **RK4:** halving the step reduces the error 15.5-fold (fourth order: 16).
- **Extinction probability:** in 1500 single-case runs, 0.489 ± 0.013 for R0 = 2 and 0.337 ± 0.012 for R0 = 3 (theory 1/R0: 0.500 and 0.333).
- **Community vs equations:** in a homogeneous community of 4000 people the final size is 0.893, the same as the equations. On a random network the measured mean number of secondary cases is 2.07 ± 0.08 (theory 2.00); with the same T the theoretical R0 on a scale-free network is 4.94.

### Simplifications

Everyone is alike (no age groups, households, schools or workplaces), immunity is lifelong, there are no births, migration or seasons; vaccination happens once before the outbreak and an intervention is never lifted. The R0 values in the scenarios are central values from published reviews; the latent and infectious periods are this page's own choice, set so that their sum is close to the measured serial interval (for COVID-19 and Omicron the generation time was not checked against a source). The fatality ratio is sourced only for the Ebola scenario. On networks the readouts use the homogeneous approximation. This is a teaching model and cannot be used to forecast real epidemics.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
