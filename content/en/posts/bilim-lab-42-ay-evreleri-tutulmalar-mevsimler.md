---
title: "Bilim Lab 42 · Moon Phases, Eclipses and Seasons: the Geometry of the Sun, Earth and Moon"
date: 2026-12-23T01:00:00+03:00
summary: "A sky laboratory that computes the true positions of the Sun and Moon to the second: the phases of the Moon, the track of its shadow across the Earth, the eclipses that cross Türkiye, the Saros cycle, the seasons and the length of the day. Change the tilt of the axis or the Moon's orbit and try a different Earth."
tags: ["Bilim Lab", "Astronomy", "Eclipse", "Simulation"]
category: "App"
math: true
---

The phases of the Moon, solar and lunar eclipses and the seasons all come from one geometry: a tilted axis, two orbital planes inclined 5 degrees to each other and the line of nodes where they cross. This lab computes the positions of the Sun and Moon with the theories astronomers use and checks them against NASA's eclipse catalogue. You can follow the 1999 eclipse over Elazığ second by second, see how tonight's crescent looks from Istanbul, or find where the shadow of the Thales eclipse fell over Anatolia. Then tilt the axis, flatten the Moon's orbit or move the Moon away and see what happens on a different Earth. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/42/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/42.jpg" alt="The total solar eclipse of 29 March 2006 seen from Manavgat: the black disc of the Moon covers the Sun, surrounded by the corona; beside it the Earth's shadow and a side panel with the Moon's age, distance and sunrise and sunset times" loading="lazy"><figcaption>29 March 2006, 13:57, Manavgat: totality lasts 3 minutes 44 seconds</figcaption></figure>
</div>

### What's inside

- **Four views:** the Earth–Moon system from space (a rotatable 3D scene with the line of nodes and shadow cones; drag the Moon or the Earth along its orbit to move time; the Earth around the Sun with the solstices and equinoxes); the observer's sky (horizon, Sun, a Moon whose bright limb points the right way, ecliptic, celestial equator, daily paths, bright stars, twilight colours); a world map (night and twilight zones, the points where the Sun and Moon are overhead, a magnitude map of the eclipse shadow, the path of totality or annularity with its limits, the border of Türkiye); and an eclipse close-up (the Sun and Moon as the observer sees them, and the Moon moving through the Earth's shadow).
- **Time:** hour, day and speed controls; jump to the next or previous new moon, full moon, quarter, solar or lunar eclipse, eclipse visible from here, equinox or solstice, perigee, node crossing, sunrise or sunset; Turkish time, UT or local solar time.
- **Observers:** a catalogue of 38 places and up to 10 observers placed by clicking the map; for each, sunrise and sunset, twilight, moonrise and moonset, noon altitude and local eclipse circumstances (contact times, magnitude, obscuration, duration of totality).
- **Model Earth:** axial tilt (0–90°), eccentricity of the Earth's orbit, direction of perihelion, inclination, distance and eccentricity of the Moon's orbit; stop the regression of the nodes and the rotation of perigee.
- **18 scenarios:** Elazığ 1999, Manavgat 2006, Luxor 2027, Spain and Iceland 2026, North America 2024, the annular eclipse of 2023, the lunar eclipses of 7 September 2025 and 3 March 2026, solstices and equinox, a supermoon, the young crescent, the Thales eclipse of 585 BC, an Earth without tilt, an Earth tipped over like Uranus and a Moon orbit with no tilt.
- **Tools:** an eclipse finder over up to 200 years (filtered by type and observer, with the Saros series visible on a gamma–year plot); a map of insolation by latitude and day with Milankovitch settings; a monthly Moon calendar with perigee and apogee and the visibility of the new crescent by Yallop's criterion; the apparent sizes of the Sun and Moon through the year and the length of the shadow cone.
- **Reference:** real values, the five kinds of month and the cycles, the 11 central eclipses that crossed or will cross Türkiye between 1900 and 2100, a history from Thales to Eddington, common misconceptions, a guide to watching eclipses safely (ISO 12312-2) and a formula card. Theory, eight "Try it yourself" questions, an event log, undo, a share code, CSV and image download.

### Model

The position of the Sun comes from a truncated series of the VSOP87 theory, that of the Moon from the 120-term version of ELP-2000/82 (Meeus, *Astronomical Algorithms*), with nutation, aberration, the flattening of the Earth, lunar parallax and atmospheric refraction. The illuminated fraction of the Moon follows from the Sun–Moon–Earth angle:

$$k = \frac{1+\cos i}{2}$$

Solar eclipses are solved on the fundamental plane perpendicular to the Sun–Moon line (Bessel's method). With the Moon's position on that plane $(x, y)$, the radii of the penumbral and umbral cones $L_1$, $L_2$ and the observer's position on the plane $(\xi, \eta)$, the local magnitude is

$$m = \frac{L_1 - \sqrt{(x-\xi)^2 + (y-\eta)^2}}{L_1 + L_2}$$

For lunar eclipses the Earth's shadow is computed with the Danjon method used in NASA's catalogue, enlarged by 1% for the atmosphere. Daily insolation is $Q = (S_0/\pi)(a/r)^2(H_0\sin\varphi\sin\delta + \cos\varphi\cos\delta\sin H_0)$. The difference between clock time and uniform time, ΔT, comes from the Espenak–Meeus polynomials and observations from 1955 to 2024.

### Validation

- **Meeus's worked examples:** the Sun's longitude agrees to 0.13″, the Moon's to 0.001″ and its distance to 0.02 km; sidereal time and illuminated fraction are exact.
- **The 2026 calendar:** the times of 50 lunar phases agree with the US Naval Observatory's list to 0.4 minutes on average, the equinoxes and solstices to 0.5 minutes at most. Sunrise and sunset in Istanbul agree to under half a minute.
- **NASA's eclipse catalogue, 1901–2100:** all 452 solar eclipses are found, with every type and Saros number right and no extra eclipses. Greatest eclipse agrees to 6 seconds on average, gamma to 0.0003 and magnitude to 0.003. Of 457 lunar eclipses 456 are found, with times within 15 seconds.
- **Durations of totality:** for the eclipses of 1999, 2006, 2023, 2024, 2026 and 2027 the longest duration agrees with NASA to 0.6 seconds. Gamma and magnitude of the Thales eclipse of 585 BC are identical to NASA's.
- **Analytic checks:** on an Earth without tilt the day lasts 12.22 hours (formula 12.22); the three periods that make up the Saros are 6585.32, 6585.36 and 6585.54 days.

### Simplifications

The series are truncated, which means a few seconds in eclipse times and a few kilometres at the edges of the path. The mountains on the Moon's limb are ignored. One lunar eclipse that barely grazes the penumbra (July 2027) falls below the threshold; the April 2015 eclipse is just total in NASA's catalogue and just partial here. ΔT is an estimate after 2050 and before 1600. In the Model Earth the Sun and Moon move on simple Kepler orbits, without the irregularities of a few degrees in the real Moon's motion.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
