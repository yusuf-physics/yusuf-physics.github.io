---
title: "Bilim Lab 51 · The Heart and Circulation: Two Pumps, One Rhythm"
date: 2026-12-27T01:20:00+03:00
summary: "A four-chamber time-varying elastance heart with an eight-compartment systemic and pulmonary circulation: watch the chambers fill and empty, the Wiggers diagram, the pressure–volume loop and the circulation circuit live. Add your own extra beats to a rhythm strip; nine rhythms (AF, flutter, AV blocks, VT, bigeminy) and sixteen patient presets (athlete, exercise, hypertension, heart failure, haemorrhage, valve disease, infarction, hyperkalaemia). Auscultatory blood pressure measurement, Einthoven's triangle and an axis puzzle, Frank–Starling sweeps, Poiseuille and continuity, an ECG ruler. Checked with 21 tests."
tags: ["Bilim Lab", "Biology", "Physiology", "Simulation"]
category: "App"
math: true
---

With every beat about 70 mL of blood is thrown into the aorta: 5 litres a minute, 7 tonnes a day. The machine that does it is two pumps connected in series and an electrical system that triggers them. In this lab you set up a four-chamber heart and its vessels yourself: change the blood volume, contraction strength, vascular resistance, the valves and the rhythm, and watch pressures, volumes, heart sounds and the ECG respond beat by beat. Add your own premature beats to the rhythm strip and drag them around to see why a PVC is weak and the beat after it strong. The interface is in Turkish.

<div class="app-actions">
<a class="pdf-card" href="/bilim-lab/51/" target="_blank" rel="noopener">
  <span class="pdf-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/></svg></span>
  <span class="pdf-text"><strong>Open the simulation</strong><small>Runs in the browser · Turkish interface</small></span>
</a>
</div>

<div class="app-shots single">
  <figure><img src="/bilim-lab/ekran/51.jpg" alt="Wiggers diagram: aortic, left ventricular and left atrial pressure, left ventricular volume, the ECG and heart sounds on one time axis, with valve events marked by dashed lines. After a premature wide-QRS beat there is a long pause and a larger beat. Below are a 10-second rhythm strip and pink ECG paper; the side panel shows heart rate 72, blood pressure 120/78, cardiac output 4.9 L/min and the sliders" loading="lazy"><figcaption>The “single PVC” preset: the premature beat ejects little blood, and the ventricle overfills during the compensatory pause that follows</figcaption></figure>
</div>

### What is in it

- **Four main views:** a live **heart diagram** whose chambers swell and shrink with their volumes, whose valves open and close and whose blood flows to the lungs and the body; a **Wiggers diagram** with aortic, left ventricular and left atrial pressure, ventricular volume, the ECG and heart sounds on one time axis (valve events and ejection marked); the **pressure–volume loop** with end-systolic (ESPVR) and end-diastolic (EDPVR) curves, arterial elastance and stroke work; a **circulation circuit** showing the pressure, volume and instantaneous flow of all eight compartments.
- **Rhythm strip:** click on a 10-second loop to add a PVC, a PAC or a blocked P wave, drag it to change its timing, select or delete it. Extra beats repeat every loop; clicking a QRS on the ECG shows that beat's filling volume, stroke volume and peak pressure.
- **Nine rhythms:** sinus, atrial fibrillation, atrial flutter (2:1), first-degree AV block, Wenckebach, Mobitz II, complete AV block, ventricular tachycardia, bigeminy. A scrolling 25 mm/s ECG in six leads.
- **Sixteen patient presets:** healthy adult, endurance athlete, heavy exercise, hypertension, heart failure with reduced EF, haemorrhage, aortic stenosis, mitral and aortic regurgitation, AF, complete block, VT, bigeminy, single PVC, inferior infarction (ST elevation), hyperkalaemia. Fifteen sliders: heart rate, contractility, diastolic stiffness, blood volume, systemic and pulmonary resistance, aortic compliance, valve stenosis and leaks, QRS axis, PR, respiratory arrhythmia, ST, hyperkalaemia.
- **Charts and layers:** arterial pressure over the last 6 seconds, stroke volume and systolic pressure of the last 40 beats, how the blood is distributed among the eight compartments; blood flow, pressure labels, valve events, phase shading, the right ventricular loop and optional stethoscope sound (S1, S2 and murmurs).
- **Tools:** **blood pressure measurement** where you deflate the cuff and press a button when you hear the Korotkoff sounds (it shows how deflation speed spoils the reading); **Einthoven's triangle**, where dragging the arrow changes all six leads, with an axis puzzle; **Frank–Starling**, heart rate–output and afterload sweeps; cross-section and velocity of seven vessel types, Poiseuille and viscosity; an **ECG ruler** with calipers (heart rate, PR, QRS, QT, Bazett and Fridericia QTc).
- **Reference:** typical normal values next to the model's, ESC 2024 blood pressure categories and PatenT2 data from Türkiye, a rhythm catalogue that loads on click, heart rates from the blue whale to the hummingbird, a history from Harvey to Suga (including Türkiye's first open-heart surgery and heart transplant), seven common misconceptions.
- **Ten theory sections** and “Inside the simulation”, eight “Try it yourself” questions, a share code, undo, CSV and image download.

### Model

The pressure in each chamber is tied to its volume through a time-varying “elastance” (Suga and Sagawa, 1973):

$$P(t) = e(t)\,E_{es}\,(V - V_0) + \bigl(1 - e(t)\bigr)\,A\left(e^{B(V-V_0)} - 1\right).$$

The ventricular activation $e(t)$ is Stergiopulos's double Hill function, its duration scaled with the square root of the RR interval. The atria contract with a short activation after the P wave. The vessels are four elastic compartments (systemic arteries and veins, pulmonary arteries and veins); flows between them follow the resistance law ($Q = \Delta P / R$), and the four valves are diodes that pass only forward flow (with an extra backward leak conductance for regurgitation). The eight volume equations are solved with the explicit Euler method in 0.2 ms steps. A rhythm generator produces P and QRS events and handles the AV node's refractory period, the blocks and the user's extra beats. The ECG is a cardiac dipole in which each wave is a Gaussian with an amplitude and a direction; each lead is the projection of that dipole on its own direction, so Einthoven's law $\text{II} = \text{I} + \text{III}$ holds automatically.

### Validation

- **Conservation:** total blood volume stays constant to machine precision over 100,000 steps (20 s, 885 mL); left and right cardiac output are equal (5.311 and 5.310 L/min).
- **Normal values:** 120/80 mmHg, EDV 123 mL, ESV 49 mL, EF 60%, cardiac output 5.31 L/min; pulmonary artery 25/10, left atrium 8.5, central venous 3.0 mmHg.
- **Physical laws:** the circulation's Ohm's law (mean pressure drop / flow) returns the entered resistance as 1.1000; the diastolic decay time of aortic pressure is 1.395 s, consistent with RC = 1.375 s. A line fitted to the end-systolic points has slope 3.00 and intercept 10.0 mL, matching the entered Ees and V₀.
- **Physiology:** raising blood volume from 750 to 1050 mL increases EDV from 113 to 133 and stroke volume from 67 to 80 mL (Frank–Starling). In mitral regurgitation the total stroke volume of 76.5 mL = 72.3 forward + 4.2 backward. In aortic stenosis the peak ventricle–aorta gradient is 44 mmHg. In complete block the ventricle beats at 38 /min with an output of 3.20 L/min. For heart rates of 50, 72, 110, 150, 200 /min the output is 4.2, 5.3, 6.3, 6.6, 5.8 L/min: it rises, then falls.
- **Electrical:** Einthoven's law holds to 2 × 10⁻¹⁶; the axis recovered from leads I and aVF for a dipole at −45° is −44.9°. The interval between the two sinus beats around a PVC is exactly 2 × RR (compensatory pause).
- **Measurement and flow:** with a perfect ear, Korotkoff measurement errs by 1.5 mmHg at 2 mmHg/s and 7.9 mmHg at 10 mmHg/s. Narrowing a radius by 10% cuts Poiseuille flow to 0.656; at 5 L/min the mean velocity is 33 cm/s in the aorta and 0.33 mm/s in the capillaries. All 21 tests can also be run from inside the page.

Sources: J. E. Hall and M. E. Hall, *Guyton and Hall Textbook of Medical Physiology* (2020); H. Suga, K. Sagawa and A. A. Shoukas, “Load independence of the instantaneous pressure–volume ratio of the canine left ventricle”, *Circ. Res.* 32, 314 (1973); N. Stergiopulos, J.-J. Meister and N. Westerhof, “Determinants of stroke volume and systolic and diastolic aortic pressure”, *Am. J. Physiol.* 270, H2050 (1996); B. W. Smith et al., “Minimal haemodynamic system model including ventricular interaction and valve dynamics”, *Med. Eng. Phys.* 26, 131 (2004); P. E. McSharry et al., “A dynamical model for generating synthetic electrocardiogram signals”, *IEEE Trans. Biomed. Eng.* 50, 289 (2003); [2024 ESC hypertension guidelines](https://doi.org/10.1093/eurheartj/ehae178); Ş. Şengül et al., the PatenT2 study, *J. Hypertens.* (2016); J. A. Goldbogen et al., [“Extreme bradycardia and tachycardia in the world's largest animal”](https://doi.org/10.1073/pnas.1914273116), *PNAS* (2019).

### Simplifications

This is a lumped (zero-dimensional) model: there is no pressure-wave propagation or reflection and no dicrotic notch, so mean arterial pressure comes out a little higher than in reality (≈ 100 mmHg). Baroreflexes and hormones are not modelled: heart rate and vascular resistance do not change by themselves in haemorrhage or exercise; in the presets they are set by hand. Valves are linear resistances that open and close instantly (in real stenosis the gradient grows with the square of the flow). There is no septal interaction between the ventricles and no pericardium. The ECG comes from a model in which the waves are Gaussians, not from a real heart; QT is derived from heart rate by Bazett's relation. Normal values and animal heart rates are approximate. This page is for education and cannot be used for medical diagnosis or treatment.

This simulation was prepared with the help of AI (Claude). The whole series: [Bilim Lab](/en/posts/bilim-lab/).
