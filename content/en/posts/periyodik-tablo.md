---
title: "Periodic Table: Detailed Element Data and DFT Pseudopotentials"
date: 2026-12-09T07:15:00+03:00
summary: "Physical, atomic and electronic properties, isotopes and crystal structures of all 118 elements; links to the SSSP, PseudoDojo, pslibrary, SG15, GBRV and VASP pseudopotential tables, Hubbard U and POTCAR recommendations, and ready-made Quantum ESPRESSO and VASP input templates. Runs offline in the browser and on Android."
tags: ["Chemistry", "DFT", "Quantum ESPRESSO", "App", "Android"]
category: "App"
simulasyon: "arac"
---

When doing computational condensed matter work I keep looking up the same things: an element's electron configuration, crystal structure and lattice constant, which pseudopotential to use, which POTCAR VASP recommends, whether to start spin-polarized, which U value is used for oxides… So I built a periodic table that gathers all of this and shows detailed information when you click an element. The interface is in Turkish; element names are shown in both Turkish and English.

<div class="app-actions">
<a class="pdf-card" href="/periyodik/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="5" height="5" rx="1"/><rect x="16" y="4" width="5" height="5" rx="1"/><rect x="3" y="11" width="5" height="5" rx="1"/><rect x="9.5" y="11" width="5" height="5" rx="1"/><rect x="16" y="11" width="5" height="5" rx="1"/><path d="M6 20h12"/></svg></span>
  <span class="pdf-text"><strong>Open the periodic table</strong><small>Runs in the browser · any device, including iPhone</small></span>
</a>
<a class="pdf-card" href="/periyodik/Periyodik-Tablo.apk" download>
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg></span>
  <span class="pdf-text"><strong>Download the Android app (APK)</strong><small>Version 1.0 · 145 KB · Android 7.0+ · works offline</small></span>
</a>
</div>

<div class="app-shots">
  <figure><img src="/periyodik/ekran/3-detay.jpg" alt="Iron (Fe) element card" loading="lazy"><figcaption>Element card</figcaption></figure>
  <figure><img src="/periyodik/ekran/4-dft.jpg" alt="DFT tab for iron: POTCAR Fe_pv, Hubbard U 5.3 eV, initial magnetic moment" loading="lazy"><figcaption>DFT tab</figcaption></figure>
  <figure><img src="/periyodik/ekran/5-qe-girdi.jpg" alt="Ready-made Quantum ESPRESSO pw.x input for bcc iron" loading="lazy"><figcaption>QE input template</figcaption></figure>
</div>

![Periodic table coloured by electronegativity](/periyodik/ekran/2-isi-haritasi.jpg)

### The table

- **Colouring** by category, block, crystal structure or DFT notes (magnetic / +U / f-electron), or as a heat map of electronegativity, atomic mass, density, melting and boiling point, atomic and covalent radius, ionization energy, electron affinity, thermal conductivity, crustal abundance and year of discovery.
- **Phase at temperature:** pick any temperature from 0 to 6000 K and see which elements are solid, liquid or gas.
- **Search** by Turkish or English name, symbol, atomic number or category; a sortable **list view** for phones.

### Element card

Six tabs: **General** (description, discovery, name origin, CAS number, Wikipedia summary), **Properties** (thermodynamic, solid-state and transport properties, abundance), **Electronic structure** (configuration, Bohr model, valence orbital boxes, oxidation states, electronegativities, successive ionization energies, radii, polarizability), **Isotopes** (mass, natural abundance, half-life, nuclear spin, g-factor, quadrupole moment), **DFT · Pseudopotential** and **Links** (Wikipedia, PubChem, RSC, WebElements, NIST ASD, Materials Project, mindat). Use the arrows or swipe to move to the next element; `#Fe`-style links open an element directly.

### DFT tab

- Valence configuration and whether the element is metallic (smearing).
- **VASP POTCAR** used by the Materials Project and the PBE.54 / PBE.64 base sets, with the meaning of suffixes such as `_pv`, `_sv`, `_d`, `_3`.
- **Hubbard U** values used by the Materials Project for oxides and fluorides, in QE 7.1+ `HUBBARD` syntax; default **MAGMOM**.
- **Notes** on f-electrons, spin–orbit coupling and fully relativistic pseudopotentials for heavy elements, van der Waals corrections, semicore states and zero-point effects.
- **Links to existing pseudopotential libraries:** [SSSP Efficiency](https://www.materialscloud.org/discover/sssp/table/efficiency) / [Precision](https://www.materialscloud.org/discover/sssp/table/precision), [PseudoDojo](https://www.pseudo-dojo.org/), the [Quantum ESPRESSO tables](https://pseudopotentials.quantum-espresso.org/legacy_tables), [pslibrary](https://github.com/dalcorso/pslibrary), [SG15 ONCV](http://www.quantum-simulation.org/potentials/sg15_oncv/), [GBRV](https://www.physics.rutgers.edu/gbrv/), [ABINIT JTH PAW](https://www.abinit.org/psp-tables), [CP2K GTH](https://github.com/cp2k/cp2k-data), [VASP PAW list](https://www.vasp.at/wiki/index.php/Available_PAW_potentials) and the [NIST atomic reference data](https://www.nist.gov/pml/atomic-reference-data-electronic-structure-calculations), each with a short note on what it is and when to use it; plus the element's entries in Materials Project, OQMD and COD.
- **Ready-made inputs** for bcc, fcc, sc, diamond and hcp elements: a Quantum ESPRESSO `pw.x` `vc-relax` input with the experimental lattice constant, and VASP POSCAR and INCAR based on Materials Project settings, copyable in one tap. Cutoffs are pseudopotential-specific, so take them from the SSSP or PseudoDojo table for the file you download.

### Installing on Android

Download the APK, tap it, allow installs from that app if asked, and choose "Install anyway" if Play Protect warns about an unrecognized app. The app only uses the internet to open external links.

### Sources

Element data: [mendeleev](https://github.com/lmmentel/mendeleev) (MIT); Materials Project VASP settings and some solid-state properties: [pymatgen](https://pymatgen.org) (MIT); table layout, categories and Wikipedia summaries: [Periodic-Table-JSON](https://github.com/Bowserinator/Periodic-Table-JSON) (CC BY-SA 3.0). Source code on [GitHub](https://github.com/yusuf-physics/yusuf-physics.github.io/tree/main/static/periyodik).
