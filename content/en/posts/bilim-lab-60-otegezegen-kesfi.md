---
title: "Bilim Lab 60 · Exoplanet Discovery: Transits, Radial Velocity and Finding Unseen Worlds"
date: 2027-01-01T00:55:00+03:00
summary: "Build your own planetary system, choose an instrument and watch whether its planets give themselves away. The transit light curve (with limb darkening and secondary eclipse), radial velocity and astrometry are measured live; a planet counts as “found” once its signal-to-noise passes 7.1. TRAPPIST-1, 51 Pegasi b, HD 209458 b, HD 80606 b, Proxima b, K2-18 b, 55 Cancri and a transit seen with Türkiye’s T100 telescope. BLS transit search, Lomb–Scargle periodogram, diagrams of 6,429 real planets from the NASA Exoplanet Archive, the habitable zone and the history of discovery. Checked by 17 tests."
tags: ["Bilim Lab", "Astronomy", "Simulation"]
category: "App"
math: true
---

Almost none of the more than six thousand known exoplanets has actually been seen. Each was inferred from the small effect it has on its star. A planet passing in front of its star blocks a few parts in a thousand of its light; an orbiting planet tugs its star back and forth by a few metres per second, and that tug shifts the star's spectral lines. Jupiter moves the Sun by 12.5 m/s, the Earth by only 9 cm/s. In this lab you build a planetary system, point Kepler, TESS, HARPS or the T100 telescope in Antalya at it, and watch which method finds each planet, and how many days it takes.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/60/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · nothing to install</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/60.jpg" alt="The TRAPPIST-1 system from above: the orbits of seven planets around an orange red dwarf and the green ring of the habitable zone; top right, the star as seen from Earth; below, transit dips in the light curve" loading="lazy"><figcaption>The seven planets of TRAPPIST-1 and the transit dips that give them away</figcaption></figure>
</div>

### What's inside

- **System view:** the orbital plane seen from above, with the direction to Earth at the bottom. The habitable zone (conservative and optimistic limits), the snow line, the star's wobble around the centre of mass, a logarithmic scale, and in the corner the star as seen from Earth: a limb-darkened disc coloured by temperature, with planets crossing it.
- **Build your planets:** mass, radius, period, eccentricity, argument of periastron, inclination, transit time and albedo. Drag a planet with the mouse to change its orbit, or click empty space to add one. Sixteen real stars, or your own.
- **Instruments:** Kepler, TESS, T100 (TÜBİTAK National Observatory; nights only, 70% of nights clear), ELODIE (1995), HARPS, ESPRESSO, Gaia, and all at once; noise and cadence can also be set by hand.
- **Live data:** the light curve, radial velocity, a phase-folded transit close-up and the star's wobble on the sky build up over time. A detection table shows each planet's signal-to-noise for each method; above 7.1 it gets a ✓.
- **Twelve presets:** the Solar System (seen from 10 parsecs), 51 Pegasi b, HD 209458 b, TRAPPIST-1, Proxima Centauri, HD 80606 b, Kepler-186, a hot Jupiter's phase curve and secondary eclipse, K2-18 b, 55 Cancri, HD 189733 b with T100, and an empty system. Parameters come from the NASA Exoplanet Archive.
- **Six tools:** **transit search** (box least squares, BLS: periodogram, folded curve, mask the signal and search again); **radial-velocity periodogram** (generalised Lomb–Scargle, false-alarm probability, $M\sin i$, pre-whitening); **known planets** (mass–period, radius–period, radius–insolation, mass–radius and distance–year diagrams of 6,429 planets, filtered by method, with the chosen instrument's detection limit); **habitable zone** (temperature–insolation diagram and the nearest Earth-sized candidates); **history of discovery** (yearly and cumulative, by method); **calculator** (a planet's signal in four methods against the limits of real instruments).
- **Reference:** eight detection methods and their counts in the archive, fourteen famous planets, the nearest stars with planets, instrument precisions, a glossary, a timeline from 1952 to 2025, six common misconceptions, and exoplanet observations from Türkiye.
- **Eight theory sections**, eight “try it yourself” questions, share codes, undo, CSV and image downloads.

### The model

**Orbits.** Each planet follows a Keplerian orbit around the star; $M = E - e\sin E$ is solved by Newton's method. Planets do not attract each other.

**Radial velocity.** The star's velocity along the line of sight is

$$v = K\left[\cos(\omega+f) + e\cos\omega\right],\qquad K = \left(\frac{2\pi G}{P}\right)^{1/3}\frac{m\sin i}{(M_\star+m)^{2/3}}\frac{1}{\sqrt{1-e^2}} .$$

**Transit.** While the planet is in front of the stellar disc, the blocked light is integrated numerically over the covered part of a disc with quadratic limb darkening, $I(\mu) = 1-u_1(1-\mu)-u_2(1-\mu)^2$. When the planet passes behind the star, the light it reflects (Lambert phase function) disappears: the secondary eclipse.

**Detection.** For transits $\mathrm{S/N} = \delta\sqrt{N_\text{in}}/\sigma$ (at least two transits needed); for radial velocity and astrometry $\mathrm{S/N} = K\sqrt{N/2}/\sigma$. The threshold is 7.1, the one used by the Kepler mission.

**Habitable zone.** The $S_\text{eff}(T)$ polynomials of Kopparapu et al. (2014): runaway and maximum greenhouse (conservative), recent Venus and early Mars (optimistic).

### Validation

- **Kepler's equation:** residual $9\times10^{-16}$; Earth's period 365.26 days, Jupiter's 11.87 years.
- **Radial velocity:** Jupiter's effect on the Sun 12.47 m/s, Earth's 8.9 cm/s; for 51 Peg b, $K = 55.9$ m/s gives $M\sin i = 0.465\,M_♃$ (archive 0.46).
- **Transit:** an Earth–Sun transit is 84 ppm deep, lasts 13.1 hours and has a 0.47% probability; Jupiter's depth is 1.06%. The numerical integral agrees with the exact geometric formula to $2\times10^{-4}$, and the limb-darkened centre brightness matches the exact value.
- **HD 80606 b** ($e=0.93$): energy is conserved to $6\times10^{-5}$ and angular momentum to $2\times10^{-6}$ over one orbit.
- **BLS:** on noisy synthetic data it finds HD 209458 b's period as 3.5214 days (true 3.5247). **Lomb–Scargle:** on 51 Peg-like data from 40 irregular nights with 13 m/s noise it finds 4.233 days and $K = 58$ m/s (true 4.231 days, 55.9 m/s).
- **Habitable zone:** 0.950–1.676 AU for the Sun (Kopparapu 2014: 0.95–1.67); equilibrium temperature 254 K for Earth, 250 K for TRAPPIST-1 e.
- **TRAPPIST-1:** distances from Kepler's third law within 0.04% of the archive; neighbouring period ratios within 1.5% of 8:5, 5:3, 3:2, 3:2, 4:3, 3:2.
- **Catalogue:** of 6,429 planets, 4,796 were found by transit and 1,173 by radial velocity; the most common radius among short-period transiting planets is 2.5 $R_⊕$ (sub-Neptunes).

All 17 tests can also be run from inside the page.

References: NASA Exoplanet Archive, Planetary Systems Composite Parameters (accessed December 2026); M. Mayor, D. Queloz, *Nature* 378, 355 (1995); D. Charbonneau et al., *ApJ* 529, L45 (2000); K. Mandel, E. Agol, *ApJ* 580, L171 (2002); G. Kovács, S. Zucker, T. Mazeh, *A&A* 391, 369 (2002); M. Zechmeister, M. Kürster, *A&A* 496, 577 (2009); J. N. Winn, “Transits and Occultations” (*Exoplanets*, 2010); R. K. Kopparapu et al., *ApJ* 787, L29 (2014); M. Gillon et al., *Nature* 542, 456 (2017); B. J. Fulton et al., *AJ* 154, 109 (2017); Ö. Baştürk et al., arXiv:1508.04500 and arXiv:2203.00299.

### Simplifications

Planets do not attract each other, so there are no transit-timing variations. The noise is white and Gaussian; there are no starspots, stellar oscillations or slow instrumental drifts. Detection is a simple signal-to-noise threshold; real discoveries go through many more checks to weed out false alarms. The secondary eclipse includes only reflected light, not the planet's thermal emission. The habitable zone is defined for 2600–7200 K; for cooler stars an approximate value is shown. Catalogue masses and radii are the archive's composite values; quantities that were not measured are left blank.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
