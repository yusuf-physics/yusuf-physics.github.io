---
title: "Physical World Map: A Rotatable 3D Globe and Map Projections"
date: 2026-12-08T19:30:00+03:00
summary: "A topographic and bathymetric world map showing mountains, ocean trenches and continental shelves. Spin it as a globe, zoom anywhere, view 3D terrain, draw elevation profiles and compare 27 map projections."
tags: ["Geography", "Physical Geography", "Map", "App"]
category: "App"
simulasyon: "arac"
---

An interactive map for exploring the physical face of the Earth. Land elevation and ocean depth are shown with hypsometric colour bands and hillshading. The map opens as a **globe**:
- drag to spin it;
- scroll to zoom anywhere;
- right-drag to tilt it and see the mountains in **3D**.

Detail increases as you zoom in, down to the glacial valleys around Everest. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/harita/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg></span>
  <span class="pdf-text"><strong>Open the map</strong><small>Runs in the browser · install it on your computer with "Uygulamayı kur"</small></span>
</a>
<a class="pdf-card" href="/harita/Fiziki-Dunya-Haritasi.zip" download>
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
  <span class="pdf-text"><strong>Download for your computer (ZIP)</strong><small>Windows, macOS, Linux · 4.5 MB</small></span>
</a>
</div>

<div class="app-shots">
  <figure><img src="/harita/ekran/1-kure.jpg" alt="The globe showing Europe, Africa and Asia with ocean names" loading="lazy"><figcaption>Globe</figcaption></figure>
  <figure><img src="/harita/ekran/2-turkiye.jpg" alt="Physical map of Türkiye with mountains, lakes and rivers" loading="lazy"><figcaption>Türkiye</figcaption></figure>
  <figure><img src="/harita/ekran/3-profil.jpg" alt="3D terrain around Everest with an elevation profile" loading="lazy"><figcaption>3D terrain and profile</figcaption></figure>
  <figure><img src="/harita/ekran/4-projeksiyon.jpg" alt="The world in orthographic projection" loading="lazy"><figcaption>Projections</figcaption></figure>
</div>

### Features

- **Globe view:** The Earth spins like a real globe and can also rotate on its own. One click switches to a flat Mercator map.
- **Topography and bathymetry:** A colour scale from −11,000 m to +8,849 m shows mid-ocean ridges, trenches and continental shelves. You can adjust the sun direction and the strength of the shading.
- **3D terrain:** Vertical exaggeration can be set from 1× to 5×.
- **Elevation readout:** The latitude, longitude and elevation (or depth) under the cursor are always shown.
- **Elevation profile:** Pick two points to get a great-circle cross-section with its length, highest and lowest points, and total ascent and descent.
- **Names:** Nearly 270 Turkish physical-geography names, each with a short note. They cover:
  - oceans, seas, straits and ocean trenches
  - the 8000-metre peaks, continental summits and volcanoes
  - mountain ranges, plateaus, deserts and plains
  - rivers, lakes, islands, ice sheets and waterfalls

  Search works by name or by coordinates.
- **Layers:**
  - rivers and lakes, coastlines and country borders
  - a graticule that includes the tropics and polar circles
  - a choice of basemap: a physical texture, satellite imagery (Esri) or a topographic map (OpenTopoMap)
- **Projections:** The same physical texture can be shown in 27 projections:
  - azimuthal: orthographic, satellite, stereographic, gnomonic, azimuthal equidistant and Lambert equal-area
  - cylindrical: Mercator, transverse Mercator, Miller, Gall–Peters and equirectangular
  - pseudocylindrical and compromise: Mollweide, Robinson, Equal Earth, Winkel Tripel, Natural Earth, Eckert IV and sinusoidal
  - interrupted: Goode and the Waterman butterfly
  - conic: Albers and Lambert
  - others: Aitoff, Hammer, Van der Grinten, Bonne and Armadillo

  You can drag to rotate any of them. **Tissot indicatrices** make the area and shape distortion visible, and each view can be saved as a PNG.

### Data sources

- Elevation and depth: [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), which combine SRTM, GMTED2010, ETOPO1 and other open datasets.
- Rivers and lakes: OpenStreetMap ([geo-maps](https://github.com/simonepri/geo-maps), ODbL).
- Coastlines and borders: Natural Earth ([world-atlas](https://github.com/topojson/world-atlas)).
- Rendering: [MapLibre GL](https://maplibre.org) for the globe and [D3](https://d3js.org) for the projections.

Without an internet connection the detailed tiles are unavailable. A 4096×2048 physical texture, the projections, rivers, lakes and names still work.

In the ZIP version:
- **Windows:** double-click `Baslat (Windows).bat`. It starts a small local server and opens the map in your browser.
- **macOS and Linux:** use `baslat.command`, which needs Python 3.

The source code is [on GitHub](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/static/harita).
