/* Molekül kütüphanesi
 * kind: 'diatomic' (MO teorisi), 'vsepr' (tek merkezli, VSEPR ile dinamik geometri),
 *       'zmat' (çok merkezli; Z-matrisi ya da xyz, pm), 'ionic' (iyonik kristal)
 * Z-matrisi satırı: [sembol, bağlı atom, uzunluk(pm), açı atomu, açı(°), dihedral atomu, dihedral(°)]
 */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  function D(a, b, charge) { return { kind: 'diatomic', a: a, b: b, charge: charge || 0 }; }
  function V(center, ligands, charge, formula) {
    return {
      formula: formula,
      kind: 'vsepr', center: center, charge: charge || 0,
      ligands: ligands.map(function (l) { return typeof l === 'string' ? { sym: l } : l; })
    };
  }
  function rep(sym, n) { var a = []; for (var i = 0; i < n; i++) a.push(sym); return a; }

  // Benzen koordinatları
  var benzene = [];
  for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; benzene.push(['C', 139.7 * Math.cos(a), 139.7 * Math.sin(a), 0]); }
  for (i = 0; i < 6; i++) { var b = i * Math.PI / 3; benzene.push(['H', 248.1 * Math.cos(b), 248.1 * Math.sin(b), 0]); }

  AOS.MOLECULE_CATEGORIES = [
    ['diatomic', 'İki atomlu (MO teorisi)'],
    ['vsepr', 'VSEPR – tek merkez atomlu'],
    ['ion', 'Çok atomlu iyonlar'],
    ['organic', 'Organik moleküller'],
    ['inorganic', 'Diğer çok merkezli'],
    ['ionic', 'İyonik kristaller']
  ];

  AOS.MOLECULES = [
    // ---- İki atomlu ----
    { id: 'H2', cat: 'diatomic', def: D('H', 'H') },
    { id: 'He2', cat: 'diatomic', def: D('He', 'He', 1), label: 'He₂⁺ / He₂' },
    { id: 'HeH', cat: 'diatomic', def: D('He', 'H', 1), label: 'HeH⁺' },
    { id: 'Li2', cat: 'diatomic', def: D('Li', 'Li') },
    { id: 'B2', cat: 'diatomic', def: D('B', 'B') },
    { id: 'C2', cat: 'diatomic', def: D('C', 'C') },
    { id: 'N2', cat: 'diatomic', def: D('N', 'N') },
    { id: 'O2', cat: 'diatomic', def: D('O', 'O') },
    { id: 'F2', cat: 'diatomic', def: D('F', 'F') },
    { id: 'Ne2', cat: 'diatomic', def: D('Ne', 'Ne') },
    { id: 'Cl2', cat: 'diatomic', def: D('Cl', 'Cl') },
    { id: 'Br2', cat: 'diatomic', def: D('Br', 'Br') },
    { id: 'I2', cat: 'diatomic', def: D('I', 'I') },
    { id: 'CO', cat: 'diatomic', def: D('C', 'O') },
    { id: 'NO', cat: 'diatomic', def: D('N', 'O') },
    { id: 'CN-', cat: 'diatomic', def: D('C', 'N', -1), label: 'CN⁻' },
    { id: 'HF', cat: 'diatomic', def: D('H', 'F') },
    { id: 'HCl', cat: 'diatomic', def: D('H', 'Cl') },
    { id: 'HBr', cat: 'diatomic', def: D('H', 'Br') },
    { id: 'HI', cat: 'diatomic', def: D('H', 'I') },
    { id: 'OH', cat: 'diatomic', def: D('O', 'H'), label: 'OH (radikal)' },
    { id: 'LiH', cat: 'diatomic', def: D('Li', 'H') },
    { id: 'NaCl-g', cat: 'diatomic', def: D('Na', 'Cl'), label: 'NaCl (gaz)' },
    { id: 'ClF', cat: 'diatomic', def: D('Cl', 'F') },

    // ---- VSEPR ----
    { id: 'H2O', cat: 'vsepr', def: V('O', ['H', 'H']) },
    { id: 'H2S', cat: 'vsepr', def: V('S', ['H', 'H']) },
    { id: 'NH3', cat: 'vsepr', def: V('N', rep('H', 3)) },
    { id: 'PH3', cat: 'vsepr', def: V('P', rep('H', 3)) },
    { id: 'CH4', cat: 'vsepr', def: V('C', rep('H', 4)) },
    { id: 'SiH4', cat: 'vsepr', def: V('Si', rep('H', 4)) },
    { id: 'BH3', cat: 'vsepr', def: V('B', rep('H', 3)) },
    { id: 'BF3', cat: 'vsepr', def: V('B', rep('F', 3)) },
    { id: 'BeCl2', cat: 'vsepr', def: V('Be', ['Cl', 'Cl']) },
    { id: 'CO2', cat: 'vsepr', def: V('C', ['O', 'O']) },
    { id: 'CS2', cat: 'vsepr', def: V('C', ['S', 'S']) },
    { id: 'HCN', cat: 'vsepr', def: V('C', ['H', 'N'], 0, 'HCN') },
    { id: 'N2O', cat: 'vsepr', def: V('N', ['N', 'O'], 0, 'N2O') },
    { id: 'SO2', cat: 'vsepr', def: V('S', ['O', 'O']) },
    { id: 'SO3', cat: 'vsepr', def: V('S', rep('O', 3)) },
    { id: 'O3', cat: 'vsepr', def: V('O', ['O', 'O']) },
    { id: 'NO2', cat: 'vsepr', def: V('N', ['O', 'O']) },
    { id: 'ClO2', cat: 'vsepr', def: V('Cl', ['O', 'O']) },
    { id: 'OF2', cat: 'vsepr', def: V('O', ['F', 'F']) },
    { id: 'NF3', cat: 'vsepr', def: V('N', rep('F', 3)) },
    { id: 'PCl3', cat: 'vsepr', def: V('P', rep('Cl', 3)) },
    { id: 'PCl5', cat: 'vsepr', def: V('P', rep('Cl', 5)) },
    { id: 'PF5', cat: 'vsepr', def: V('P', rep('F', 5)) },
    { id: 'SF4', cat: 'vsepr', def: V('S', rep('F', 4)) },
    { id: 'SF6', cat: 'vsepr', def: V('S', rep('F', 6)) },
    { id: 'ClF3', cat: 'vsepr', def: V('Cl', rep('F', 3)) },
    { id: 'BrF5', cat: 'vsepr', def: V('Br', rep('F', 5)) },
    { id: 'XeF2', cat: 'vsepr', def: V('Xe', ['F', 'F']) },
    { id: 'XeF4', cat: 'vsepr', def: V('Xe', rep('F', 4)) },
    { id: 'XeO3', cat: 'vsepr', def: V('Xe', rep('O', 3)) },
    { id: 'IF7', cat: 'vsepr', def: V('I', rep('F', 7)) },
    { id: 'CH3Cl', cat: 'vsepr', def: V('C', ['Cl', 'H', 'H', 'H'], 0, 'CH3Cl') },
    { id: 'CH2Cl2', cat: 'vsepr', def: V('C', ['Cl', 'Cl', 'H', 'H'], 0, 'CH2Cl2') },
    { id: 'CHCl3', cat: 'vsepr', def: V('C', ['H', 'Cl', 'Cl', 'Cl']) },
    { id: 'CCl4', cat: 'vsepr', def: V('C', rep('Cl', 4)) },

    // ---- İyonlar ----
    { id: 'H3O+', cat: 'ion', def: V('O', rep('H', 3), 1) },
    { id: 'NH4+', cat: 'ion', def: V('N', rep('H', 4), 1) },
    { id: 'OH-', cat: 'ion', def: D('O', 'H', -1), label: 'OH⁻' },
    { id: 'NO2+', cat: 'ion', def: V('N', ['O', 'O'], 1) },
    { id: 'NO2-', cat: 'ion', def: V('N', ['O', 'O'], -1) },
    { id: 'NO3-', cat: 'ion', def: V('N', rep('O', 3), -1) },
    { id: 'CO3--', cat: 'ion', def: V('C', rep('O', 3), -2) },
    { id: 'SO4--', cat: 'ion', def: V('S', rep('O', 4), -2) },
    { id: 'PO4---', cat: 'ion', def: V('P', rep('O', 4), -3) },
    { id: 'ClO4-', cat: 'ion', def: V('Cl', rep('O', 4), -1) },
    { id: 'ClO3-', cat: 'ion', def: V('Cl', rep('O', 3), -1) },
    { id: 'BF4-', cat: 'ion', def: V('B', rep('F', 4), -1) },
    { id: 'PF6-', cat: 'ion', def: V('P', rep('F', 6), -1) },
    { id: 'I3-', cat: 'ion', def: V('I', ['I', 'I'], -1) },
    { id: 'N3-', cat: 'ion', def: V('N', ['N', 'N'], -1) },
    { id: 'BH4-', cat: 'ion', def: V('B', rep('H', 4), -1) },
    { id: 'ICl4-', cat: 'ion', def: V('I', rep('Cl', 4), -1) },

    // ---- Organik ----
    {
      id: 'C2H6', cat: 'organic', def: {
        kind: 'zmat', name: 'Etan', formula: 'C₂H₆',
        z: [['C'], ['C', 0, 153.5], ['H', 0, 109.4, 1, 111.2], ['H', 0, 109.4, 1, 111.2, 2, 120], ['H', 0, 109.4, 1, 111.2, 2, -120],
          ['H', 1, 109.4, 0, 111.2, 2, 180], ['H', 1, 109.4, 0, 111.2, 5, 120], ['H', 1, 109.4, 0, 111.2, 5, -120]],
        bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1], [1, 5, 1], [1, 6, 1], [1, 7, 1]],
        data: { dipole: 0, ie: 11.52, mp: 90.4, bp: 184.6, electrolyte: 'non', note: 'C–C tekli bağı etrafında serbest dönme vardır; çapraz (staggered) konformasyon tutulmuş olandan ~12 kJ/mol daha kararlıdır.', uses: 'Etilen üretimi için hammadde; doğal gazın bileşeni.', vib: [[2954, 'C–H simetrik gerilme'], [995, 'C–C gerilme'], [1388, 'CH₃ şemsiye']] }
      }
    },
    {
      id: 'C2H4', cat: 'organic', def: {
        kind: 'zmat', name: 'Eten (etilen)', formula: 'C₂H₄',
        z: [['C'], ['C', 0, 133.9], ['H', 0, 108.6, 1, 121.3], ['H', 0, 108.6, 1, 121.3, 2, 180], ['H', 1, 108.6, 0, 121.3, 2, 0], ['H', 1, 108.6, 0, 121.3, 2, 180]],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]],
        data: { dipole: 0, ie: 10.51, mp: 104, bp: 169.5, electrolyte: 'non', note: 'C=C ikili bağı bir σ ve bir π bağından oluşur; π bağı dönmeyi engeller, bu yüzden molekül düzlemseldir (cis/trans izomerliği bu yüzden vardır).', uses: 'Polietilen (plastik) üretimi; meyve olgunlaştırma hormonu.', vib: [[1623, 'C=C gerilme'], [3026, 'C–H gerilme'], [949, 'CH₂ düzlem dışı sallanma']] }
      }
    },
    {
      id: 'C2H2', cat: 'organic', def: {
        kind: 'zmat', name: 'Etin (asetilen)', formula: 'C₂H₂',
        xyz: [['C', 0, 0, 60.15], ['C', 0, 0, -60.15], ['H', 0, 0, 166.15], ['H', 0, 0, -166.15]],
        bonds: [[0, 1, 3], [0, 2, 1], [1, 3, 1]],
        data: { dipole: 0, ie: 11.40, mp: 192.4, bp: 189, electrolyte: 'non', note: 'Üçlü bağ: 1 σ + 2 π. sp hibritleşmesi nedeniyle doğrusal. C–H bağı alkanlara göre daha asidiktir (pKa ≈ 25).', uses: 'Oksi-asetilen kaynağı (~3300 °C alev).', vib: [[1974, 'C≡C gerilme'], [3374, 'C–H simetrik gerilme'], [3289, 'C–H asimetrik gerilme']] }
      }
    },
    {
      id: 'C6H6', cat: 'organic', def: {
        kind: 'zmat', name: 'Benzen', formula: 'C₆H₆', xyz: benzene,
        bonds: [[0, 1, 1.5], [1, 2, 1.5], [2, 3, 1.5], [3, 4, 1.5], [4, 5, 1.5], [5, 0, 1.5], [0, 6, 1], [1, 7, 1], [2, 8, 1], [3, 9, 1], [4, 10, 1], [5, 11, 1]],
        data: { dipole: 0, ie: 9.24, mp: 278.7, bp: 353.2, electrolyte: 'non', resonance: true, note: 'Altı π elektronu halka boyunca delokalizedir (aromatiklik, Hückel 4n+2 kuralı). Tüm C–C bağları eşit (139,7 pm): tekli (154) ile ikili (134) arası. Rezonans kararlılığı ≈ 150 kJ/mol.', uses: 'Plastik, naylon, ilaç ve boya sentezinde temel hammadde; kanserojendir.', vib: [[3062, 'C–H gerilme'], [992, 'Halka "nefes alma" titreşimi'], [1596, 'C=C halka gerilmesi']] }
      }
    },
    {
      id: 'CH3OH', cat: 'organic', def: {
        kind: 'zmat', name: 'Metanol', formula: 'CH₃OH',
        z: [['C'], ['O', 0, 142.7], ['H', 1, 95.6, 0, 108.5], ['H', 0, 109.4, 1, 109.5, 2, 180], ['H', 0, 109.4, 1, 109.5, 3, 120], ['H', 0, 109.4, 1, 109.5, 3, -120]],
        bonds: [[0, 1, 1], [1, 2, 1], [0, 3, 1], [0, 4, 1], [0, 5, 1]],
        data: { dipole: 1.69, ie: 10.84, mp: 175.6, bp: 337.8, electrolyte: 'non', acidicH: 2, basic: 1, pKa: 15.5, note: 'En basit alkol; hidrojen bağı yapar. Zehirlidir (vücutta formaldehit ve formik aside dönüşür).', uses: 'Çözücü, antifriz, biyodizel ve formaldehit üretimi.', vib: [[3681, 'O–H gerilme'], [1033, 'C–O gerilme'], [2844, 'C–H gerilme']] }
      }
    },
    {
      id: 'C2H5OH', cat: 'organic', def: {
        kind: 'zmat', name: 'Etanol', formula: 'C₂H₅OH',
        z: [['C'], ['C', 0, 151.2], ['O', 1, 143.1, 0, 107.8], ['H', 2, 97.1, 1, 108.0, 0, 180], ['H', 1, 109.5, 0, 110.0, 2, 120], ['H', 1, 109.5, 0, 110.0, 2, -120],
          ['H', 0, 109.4, 1, 110.5, 2, 180], ['H', 0, 109.4, 1, 110.5, 6, 120], ['H', 0, 109.4, 1, 110.5, 6, -120]],
        bonds: [[0, 1, 1], [1, 2, 1], [2, 3, 1], [1, 4, 1], [1, 5, 1], [0, 6, 1], [0, 7, 1], [0, 8, 1]],
        data: { dipole: 1.69, ie: 10.48, mp: 159, bp: 351.4, electrolyte: 'non', acidicH: 3, basic: 2, pKa: 15.9, note: 'Hidrojen bağı nedeniyle eşit kütleli propandan (231 K) çok yüksek kaynama noktası.', uses: 'Alkollü içkiler, dezenfektan, yakıt (biyoetanol), çözücü.', vib: [[3676, 'O–H gerilme'], [1066, 'C–O gerilme'], [2984, 'C–H gerilme']] }
      }
    },
    {
      id: 'CH3COOH', cat: 'organic', def: {
        kind: 'zmat', name: 'Asetik asit (etanoik asit)', formula: 'CH₃COOH',
        z: [['C'], ['C', 0, 152], ['O', 1, 121.4, 0, 126.6], ['O', 1, 136.4, 0, 110.6, 2, 180], ['H', 3, 97, 1, 106.6, 2, 0],
          ['H', 0, 109, 1, 109.5, 2, 0], ['H', 0, 109, 1, 109.5, 5, 120], ['H', 0, 109, 1, 109.5, 5, -120]],
        bonds: [[0, 1, 1], [1, 2, 2], [1, 3, 1], [3, 4, 1], [0, 5, 1], [0, 6, 1], [0, 7, 1]],
        data: { dipole: 1.74, ie: 10.65, mp: 289.8, bp: 391.1, electrolyte: 'weak', acidicH: 4, basic: 2, pKa: 4.76, note: 'Zayıf asit: sulu çözeltide moleküllerin yalnızca ~%1\'i iyonlaşır. Konjuge bazı asetat iyonu rezonansla kararlıdır.', uses: 'Sirkenin (%4–8) etken maddesi; PET ve vinil asetat üretimi.', vib: [[1788, 'C=O gerilme'], [3583, 'O–H gerilme'], [1182, 'C–O gerilme']] }
      }
    },
    {
      id: 'HCOOH', cat: 'organic', def: {
        kind: 'zmat', name: 'Formik asit (metanoik asit)', formula: 'HCOOH',
        z: [['C'], ['O', 0, 120.3], ['O', 0, 134.3, 1, 124.9], ['H', 2, 97.2, 0, 106.3, 1, 0], ['H', 0, 109.7, 1, 124.1, 2, 180]],
        bonds: [[0, 1, 2], [0, 2, 1], [2, 3, 1], [0, 4, 1]],
        data: { dipole: 1.41, mp: 281.5, bp: 373.9, electrolyte: 'weak', acidicH: 3, basic: 1, pKa: 3.75, note: 'Karınca ve ısırgan otunun yakıcı salgısı.', uses: 'Deri tabaklama, hayvan yemi koruyucu.', vib: [[1770, 'C=O gerilme'], [3570, 'O–H gerilme']] }
      }
    },
    {
      id: 'H2CO', cat: 'organic', def: {
        kind: 'zmat', name: 'Formaldehit (metanal)', formula: 'H₂CO',
        z: [['C'], ['O', 0, 120.8], ['H', 0, 111.6, 1, 121.75], ['H', 0, 111.6, 1, 121.75, 2, 180]],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1]],
        data: { dipole: 2.33, ie: 10.88, mp: 181, bp: 254, electrolyte: 'non', basic: 1, note: 'En basit aldehit; H–C–H açısı (116,5°) ideal 120°\'den küçük çünkü C=O ikili bağı daha fazla yer kaplar.', uses: 'Reçine üretimi; sulu çözeltisi (formalin) doku koruyucu.', vib: [[1746, 'C=O gerilme'], [2783, 'C–H simetrik gerilme']] }
      }
    },
    {
      id: 'C3H6O', cat: 'organic', def: {
        kind: 'zmat', name: 'Aseton (propanon)', formula: '(CH₃)₂CO',
        z: [['C'], ['O', 0, 121.3], ['C', 0, 152, 1, 121.7], ['C', 0, 152, 1, 121.7, 2, 180],
          ['H', 2, 109, 0, 110, 1, 0], ['H', 2, 109, 0, 110, 4, 120], ['H', 2, 109, 0, 110, 4, -120],
          ['H', 3, 109, 0, 110, 1, 0], ['H', 3, 109, 0, 110, 7, 120], ['H', 3, 109, 0, 110, 7, -120]],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [2, 5, 1], [2, 6, 1], [3, 7, 1], [3, 8, 1], [3, 9, 1]],
        data: { dipole: 2.88, ie: 9.70, mp: 178.5, bp: 329.2, electrolyte: 'non', basic: 1, note: 'En basit keton; hem polar hem apolar maddeleri çözebilir.', uses: 'Oje çıkarıcı, çözücü, plastik üretimi.', vib: [[1731, 'C=O gerilme']] }
      }
    },
    {
      id: 'urea', cat: 'organic', def: {
        kind: 'zmat', name: 'Üre (karbamit)', formula: 'CO(NH₂)₂',
        z: [['C'], ['O', 0, 126], ['N', 0, 137, 1, 121.5], ['N', 0, 137, 1, 121.5, 2, 180],
          ['H', 2, 101, 0, 119, 1, 0], ['H', 2, 101, 0, 121, 1, 180], ['H', 3, 101, 0, 119, 1, 0], ['H', 3, 101, 0, 121, 1, 180]],
        bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [2, 4, 1], [2, 5, 1], [3, 6, 1], [3, 7, 1]],
        data: { dipole: 4.56, mp: 406, electrolyte: 'non', basic: 1, note: '1828\'de Wöhler tarafından inorganik maddeden sentezlenen ilk organik bileşik ("yaşam gücü" teorisinin sonu). N atomları rezonans nedeniyle neredeyse düzlemseldir.', uses: 'En yaygın azotlu gübre; memelilerde azot atığı.' }
      }
    },
    // ---- Diğer çok merkezli ----
    {
      id: 'H2O2', cat: 'inorganic', def: {
        kind: 'zmat', name: 'Hidrojen peroksit', formula: 'H₂O₂',
        z: [['O'], ['O', 0, 147.5], ['H', 0, 95.0, 1, 94.8], ['H', 1, 95.0, 0, 94.8, 2, 111.5]],
        bonds: [[0, 1, 1], [0, 2, 1], [1, 3, 1]],
        data: { dipole: 2.26, ie: 10.58, mp: 272.7, bp: 423.4, electrolyte: 'weak', acidicH: 2, basic: 0, pKa: 11.75, note: 'Düzlemsel değildir: iki O–H bağı arasında ~111° dihedral açı (açık kitap şekli). Zayıf O–O bağı nedeniyle kolay bozunur.', uses: 'Ağartıcı, antiseptik, roket yakıtı oksitleyicisi.' }
      }
    },
    {
      id: 'N2H4', cat: 'inorganic', def: {
        kind: 'zmat', name: 'Hidrazin', formula: 'N₂H₄',
        z: [['N'], ['N', 0, 144.7], ['H', 0, 102.1, 1, 109.2], ['H', 0, 102.1, 1, 109.2, 2, -112], ['H', 1, 102.1, 0, 109.2, 2, 90], ['H', 1, 102.1, 0, 109.2, 4, 112]],
        bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]],
        data: { dipole: 1.85, mp: 275, bp: 387, electrolyte: 'weak', basic: 0, note: 'Gauche konformasyonu tercih eder (ortaklanmamış çiftlerin itmesi).', uses: 'Uydu itici yakıtı (monopropellant).' }
      }
    },
    {
      id: 'HNO3', cat: 'inorganic', def: {
        kind: 'zmat', name: 'Nitrik asit', formula: 'HNO₃',
        z: [['N'], ['O', 0, 140.6], ['O', 0, 121.1, 1, 113.9], ['O', 0, 119.9, 1, 115.9, 2, 180], ['H', 1, 96.4, 0, 102.2, 2, 0]],
        bonds: [[0, 1, 1], [0, 2, 1.5], [0, 3, 1.5], [1, 4, 1]],
        fc: { 0: 1, 2: -0.5, 3: -0.5 },
        data: { dipole: 2.17, mp: 231, bp: 356, electrolyte: 'strong', acidicH: 4, pKa: -1.4, resonance: true, note: 'Kuvvetli asit ve güçlü oksitleyici. İki terminal N–O bağı rezonans nedeniyle eşdeğerdir.', uses: 'Gübre (amonyum nitrat), patlayıcı ve boya üretimi.' }
      }
    },
    {
      id: 'H2SO4', cat: 'inorganic', def: {
        kind: 'zmat', name: 'Sülfürik asit', formula: 'H₂SO₄',
        xyz: [['S', 0, 0, 0], ['O', 0, 125.1, 67.5], ['O', 0, -125.1, 67.5], ['O', 121.7, 0, -99.8], ['O', -121.7, 0, -99.8], ['H', 145.5, 92.0, -119.3], ['H', -145.5, -92.0, -119.3]],
        bonds: [[0, 1, 2], [0, 2, 2], [0, 3, 1], [0, 4, 1], [3, 5, 1], [4, 6, 1]],
        data: { dipole: 2.73, mp: 283.5, bp: 610, electrolyte: 'strong', acidicH: 5, pKa: -3, note: 'Burada S=O ikili bağlarıyla (genişletilmiş oktet) gösterilmiştir; modern hesaplamalar bu bağların büyük ölçüde S⁺–O⁻ iyonik karakterli olduğunu gösterir. Güçlü nem çekicidir.', uses: 'Dünyada en çok üretilen kimyasal: gübre, akü asidi, petrol rafinasyonu.' }
      }
    },

    // ---- İyonik kristaller ----
    { id: 'NaCl', cat: 'ionic', def: { kind: 'ionic', id: 'NaCl' } },
    { id: 'KCl', cat: 'ionic', def: { kind: 'ionic', id: 'KCl' } },
    { id: 'LiF', cat: 'ionic', def: { kind: 'ionic', id: 'LiF' } },
    { id: 'NaF', cat: 'ionic', def: { kind: 'ionic', id: 'NaF' } },
    { id: 'KBr', cat: 'ionic', def: { kind: 'ionic', id: 'KBr' } },
    { id: 'CsCl', cat: 'ionic', def: { kind: 'ionic', id: 'CsCl' } },
    { id: 'MgO', cat: 'ionic', def: { kind: 'ionic', id: 'MgO' } },
    { id: 'CaO', cat: 'ionic', def: { kind: 'ionic', id: 'CaO' } },
    { id: 'CaF2', cat: 'ionic', def: { kind: 'ionic', id: 'CaF2' } },
    { id: 'MgCl2', cat: 'ionic', def: { kind: 'ionic', id: 'MgCl2' } },
    { id: 'Al2O3', cat: 'ionic', def: { kind: 'ionic', id: 'Al2O3' } }
  ];

  // Protonlama/deprotonlama ile oluşan çok merkezli türlerin adları (Hill formülü|yük)
  AOS.ZMAT_NAMES = {
    'C2H3O2|-1': 'Asetat iyonu', 'CHO2|-1': 'Format iyonu', 'C2H5O|-1': 'Etoksit iyonu', 'CH3O|-1': 'Metoksit iyonu',
    'NO3|-1': 'Nitrat iyonu', 'HO4S|-1': 'Hidrojen sülfat (bisülfat) iyonu', 'O4S|-2': 'Sülfat iyonu', 'HO2|-1': 'Hidroperoksit iyonu',
    'H5N2|1': 'Hidrazinyum iyonu', 'C2H7O|1': 'Protonlanmış etanol (etiloksonyum)', 'CH5O|1': 'Metiloksonyum iyonu',
    'C2H5O2|1': 'Protonlanmış asetik asit', 'CH3O|1': 'Protonlanmış formaldehit', 'C3H7O|1': 'Protonlanmış aseton',
    'CH5N2O|1': 'Uronyum iyonu', 'H3O2|1': 'Protonlanmış hidrojen peroksit'
  };
})(typeof window !== 'undefined' ? window : globalThis);
