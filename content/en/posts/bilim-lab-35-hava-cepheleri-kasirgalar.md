---
title: "Bilim Lab 35 · Weather Fronts and Hurricanes: A Cyclone Passing over a Station"
date: 2026-12-21T01:10:00+03:00
summary: "Watch the cloud family, precipitation and freezing level in a vertical slice through a warm and a cold front, and see what a station's barometer, thermometer and wind vane record as the fronts pass. Then look down on a hurricane: the Holland wind profile, the Saffir–Simpson category and the limit set by sea temperature."
tags: ["Bilim Lab", "Meteorology", "Front", "Hurricane", "Simulation"]
category: "App"
math: true
---

Weather changes when air masses of different temperature meet. Warm air climbs over cold air along a sloping surface, cools, and makes cloud and rain. A station records this as a falling barometer, a turning wind and a jump in temperature. Over a warm sea, air can instead organise into a self-feeding vortex, a tropical cyclone. This simulation has two views: a 2000 km west–east slice through a pair of fronts, and a hurricane seen from above. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/35/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/35.jpg" alt="Vertical slice through a mid-latitude cyclone: a blue wedge of cold air on the left, the orange warm sector in the middle and cool air on the right; a cumulonimbus tower at the cold front, nimbostratus and altostratus above the warm front; below, the surface pressure curve is lowest in the warm sector; the side panel shows light rain and a south-west wind at the station" loading="lazy"><figcaption>The warm front has just passed the station: the wind has turned from south-east to south-west, the temperature has risen from 10 °C to 14 °C and pressure is at its lowest in the warm sector. The cold front and its cumulonimbus arrive about three hours later</figcaption></figure>
</div>

### What's inside

- **Frontal slice:** three air masses (cool air ahead, the warm sector, cold air behind), sloping frontal surfaces, occlusion; cirrus, cirrostratus, altostratus, nimbostratus, cumulonimbus and cumulus; rain or snow; the 0 °C level; surface pressure beneath the slice.
- **Station:** move it by clicking the slice; it records temperature, dew point, pressure, precipitation, wind direction and cloud base.
- **Eight controls:** surface temperature of the three masses, warm-sector humidity, slope and speed of both fronts.
- **Tropical cyclone:** view from above with Saffir–Simpson colours by wind speed, isobars, eye and eyewall, spiral rainbands and air parcels carried by the wind; northern and southern hemispheres.
- **Five controls:** central pressure, radius of maximum wind, Holland's B parameter, latitude, sea surface temperature.
- **Charts:** temperature and dew point, pressure and precipitation, and wind direction at the station; wind and pressure against distance in the cyclone, and maximum potential intensity against sea temperature.
- Eight presets (including a winter storm, an occlusion, a category 5 hurricane and a Mediterranean cyclone), in-browser tests, CSV and image download.

### Model

In the frontal slice each air mass cools by 6.5 °C per kilometre of height. Surface pressure follows from the hydrostatic equation, taking the pressure at 3 km as the same everywhere (701 hPa): pressure is high under a cold column. Frontal slopes are compared with Margules' balance relation:

$$\tan\alpha \approx \frac{f\,\bar T\,\Delta v}{g\,\Delta T}$$

Cloud base comes from Bolton's (1980) condensation temperature formula and the precipitation type from the height of the freezing level. The cyclone uses Holland's (1980) profile:

$$p(r) = p_c + \Delta p\, e^{-(R/r)^B},\qquad V_g = \sqrt{\frac{B\,\Delta p}{\rho}\Big(\frac{R}{r}\Big)^B e^{-(R/r)^B} + \Big(\frac{rf}{2}\Big)^2} - \frac{rf}{2}$$

The strongest wind a storm can reach over a given sea temperature is the Atlantic relation of DeMaria and Kaplan (1994).

### Validation

- **Hypsometric equation:** the 1000–500 hPa thickness of the standard atmosphere is 5463.5 m both by numerical integration and by the closed formula; a 5400 m thickness has a mean temperature of −7.0 °C.
- **Cloud base:** Espy's rule (125 m per °C) and Bolton's formula differ by at most 0.8% in four examples.
- **Hydrostatic pressure:** surface pressure is lowest in the warm sector (1011.8 hPa), 1019.0 hPa in the cool air ahead and 1022.8 hPa in the cold air behind.
- **Margules slope:** 1:157 at 50° latitude with a 10 m/s wind difference and a 5 K temperature difference; observed warm-front slopes are 1:150–1:300.
- **Holland profile:** the formula and the gradient wind from the numerical derivative of the pressure profile differ by 0.0000 m/s; without Coriolis the maximum wind is 53.66 m/s, exactly at R = 40 km, equal to √(BΔp/ρe).
- **Coriolis and intensity limit:** f(5°, 20°, 45°) = 1.27, 4.99, 10.31 × 10⁻⁵ s⁻¹; the limit at 26, 28 and 30 °C is 55.2, 67.0 and 84.0 m/s; Saffir–Simpson thresholds are classified correctly.

### Simplifications

The slice is two-dimensional, with straight fronts moving at constant speed. Clouds and precipitation are placed from the textbook Bergen-school diagram; moisture and air motion are not computed, and the station's wind directions are typical values chosen for each air mass. Snow and rain are separated by the freezing level alone. In the cyclone the surface wind is taken as 0.8 times the gradient wind, a rough assumption. The storm does not move and there is no wind shear or interaction with land; applying the DeMaria–Kaplan relation to the Mediterranean is only a rough comparison.

This simulation was made with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
