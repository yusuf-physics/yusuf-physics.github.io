/* Kimya Simülatörü — hesap motoru
 * Karışımı bileşenlerine ayırır (güçlü iyonlar + asit-baz sistemleri + diğer türler),
 * yük denkliğiyle pH'ı çözer, çözünme/seyrelme ısısını, redoks tepkimelerini,
 * gaz çıkışını ve Ksp'ye göre çökelmeyi hesaplar. Tarayıcıda ve Node'da çalışır.
 * Tüm değerler 25 °C, ideal çözelti (aktivite katsayısı = 1) varsayımıyla yaklaşıktır.
 */
(function (root) {
  'use strict';

  var KW = 1e-14;
  var MOLAR_HACIM = 24.45; // L/mol, 25 °C, 1 atm
  var LOG10 = Math.log(10);

  /* ---------- Güçlü iyonlar (yükleri) ---------- */
  var ION = {
    Na: 1, K: 1, Li: 1, Ag: 1, AgAm: 1,
    Ca: 2, Mg: 2, Ba: 2, Cu: 2, Fe2: 2, Pb: 2, Zn: 2, Mn: 2, Hg: 2, CuAm: 2, ZnAm: 2,
    Cl: -1, Br: -1, I: -1, NO3: -1, MnO4: -1, IO3: -1, OCN: -1, AlOH4: -1, DS: -1,
    S2O3: -2, S4O6: -2, Cr2O7: -2, ZnOH4: -2
  };

  /* ---------- Asit-baz sistemleri ----------
   * z0: tamamen protonlanmış türün yükü; pKa: art arda proton kayıpları;
   * dH: her proton kaybının entalpisi (kJ/mol, yaklaşık). */
  var SYS = {
    SO4: { ad: 'sülfürik asit / sülfat', z0: 0, pKa: [-3, 1.99], dH: [0, -22.4] },
    Ac: { ad: 'asetik asit / asetat', z0: 0, pKa: [4.76], dH: [-0.4] },
    CO3: { ad: 'karbonik asit / karbonat', z0: 0, pKa: [6.35, 10.33], dH: [9.2, 14.7] },
    NH4: { ad: 'amonyum / amonyak', z0: 1, pKa: [9.25], dH: [52.2] },
    PO4: { ad: 'fosforik asit / fosfat', z0: 0, pKa: [2.15, 7.20, 12.35], dH: [-8.0, 3.6, 16.0] },
    Cit: { ad: 'sitrik asit / sitrat', z0: 0, pKa: [3.13, 4.76, 6.40], dH: [4.1, 2.2, -3.4] },
    Ox: { ad: 'oksalik asit / oksalat', z0: 0, pKa: [1.25, 4.27], dH: [-3.9, -6.9] },
    F: { ad: 'hidroflorik asit / florür', z0: 0, pKa: [3.17], dH: [-13.3] },
    For: { ad: 'formik asit / format', z0: 0, pKa: [3.75], dH: [-0.2] },
    Bor: { ad: 'borik asit / borat', z0: 0, pKa: [9.24], dH: [13.8] },
    Asc: { ad: 'askorbik asit / askorbat', z0: 0, pKa: [4.10, 11.6], dH: [0, 0] },
    Sulf: { ad: 'sülfamik asit / sülfamat', z0: 0, pKa: [1.0], dH: [0] },
    OCl: { ad: 'hipokloröz asit / hipoklorit', z0: 0, pKa: [7.53], dH: [13.8] },
    H2O2: { ad: 'hidrojen peroksit', z0: 0, pKa: [11.62], dH: [34] },
    NO2: { ad: 'nitröz asit / nitrit', z0: 0, pKa: [3.35], dH: [11] },
    SO3: { ad: 'sülfüröz asit / sülfit', z0: 0, pKa: [1.86, 7.2], dH: [-17.8, 3.6] },
    S: { ad: 'hidrojen sülfür / sülfür', z0: 0, pKa: [7.0, 13.9], dH: [22, 50] },
    CN: { ad: 'hidrojen siyanür / siyanür', z0: 0, pKa: [9.21], dH: [43.6] },
    Cya: { ad: 'siyanürik asit', z0: 0, pKa: [6.88, 11.4], dH: [0, 0] },
    Sil: { ad: 'silisik asit / silikat', z0: 0, pKa: [9.84, 13.2], dH: [0, 0] },
    Fat: { ad: 'yağ asidi / sabun', z0: 0, pKa: [8.5], dH: [0] },
    Fe3: { ad: 'demir(III)', z0: 3, pKa: [2.2], dH: [40] },
    Al: { ad: 'alüminyum(III)', z0: 3, pKa: [5.0], dH: [49] }
  };

  /* ---------- Çözünürlük çarpımları (25 °C) ----------
   * k: katyon kaynağı (güçlü iyon ya da {s:sistem,i:tür}), x: anyon kaynağı ('OH' pH'tan) */
  var KSP = [
    { f: 'AgCl', ad: 'gümüş klorür', k: 'Ag', a: 1, x: 'Cl', b: 1, ksp: 1.8e-10, renk: '#f4f4f0', not: 'beyaz, peynirimsi; ışıkta morarır' },
    { f: 'AgBr', ad: 'gümüş bromür', k: 'Ag', a: 1, x: 'Br', b: 1, ksp: 5.0e-13, renk: '#f1ecc8', not: 'krem renkli' },
    { f: 'AgI', ad: 'gümüş iyodür', k: 'Ag', a: 1, x: 'I', b: 1, ksp: 8.5e-17, renk: '#f2e27a', not: 'açık sarı' },
    { f: 'Ag2CO3', ad: 'gümüş karbonat', k: 'Ag', a: 2, x: { s: 'CO3', i: 2 }, b: 1, ksp: 8.5e-12, renk: '#efe6b8', not: 'soluk sarı' },
    { f: 'Ag3PO4', ad: 'gümüş fosfat', k: 'Ag', a: 3, x: { s: 'PO4', i: 3 }, b: 1, ksp: 8.9e-17, renk: '#f0d35a', not: 'sarı' },
    { f: 'Ag2S', ad: 'gümüş sülfür', k: 'Ag', a: 2, x: { s: 'S', i: 2 }, b: 1, ksp: 6e-50, renk: '#1d1d1d', not: 'siyah' },
    { f: 'Ag2O', ad: 'gümüş oksit', k: 'Ag', a: 2, x: 'OH', b: 2, ksp: 4e-16, renk: '#5a4632', not: 'kahverengi (AgOH → Ag₂O)' },
    { f: 'Ag2SO4', ad: 'gümüş sülfat', k: 'Ag', a: 2, x: { s: 'SO4', i: 2 }, b: 1, ksp: 1.2e-5, renk: '#f6f6f2', not: 'beyaz' },
    { f: 'PbI2', ad: 'kurşun(II) iyodür', k: 'Pb', a: 1, x: 'I', b: 2, ksp: 7.1e-9, renk: '#f5c400', not: 'parlak sarı ("altın yağmuru")' },
    { f: 'PbCl2', ad: 'kurşun(II) klorür', k: 'Pb', a: 1, x: 'Cl', b: 2, ksp: 1.7e-5, renk: '#f5f5f5', not: 'beyaz, sıcakta çözünür' },
    { f: 'PbSO4', ad: 'kurşun(II) sülfat', k: 'Pb', a: 1, x: { s: 'SO4', i: 2 }, b: 1, ksp: 2.5e-8, renk: '#f5f5f5', not: 'beyaz' },
    { f: 'PbCO3', ad: 'kurşun(II) karbonat', k: 'Pb', a: 1, x: { s: 'CO3', i: 2 }, b: 1, ksp: 7.4e-14, renk: '#f5f5f5', not: 'beyaz' },
    { f: 'Pb(OH)2', ad: 'kurşun(II) hidroksit', k: 'Pb', a: 1, x: 'OH', b: 2, ksp: 1.4e-20, renk: '#f0f0f0', not: 'beyaz' },
    { f: 'PbS', ad: 'kurşun(II) sülfür', k: 'Pb', a: 1, x: { s: 'S', i: 2 }, b: 1, ksp: 3e-28, renk: '#1a1a1a', not: 'siyah' },
    { f: 'BaSO4', ad: 'baryum sülfat', k: 'Ba', a: 1, x: { s: 'SO4', i: 2 }, b: 1, ksp: 1.1e-10, renk: '#fafafa', not: 'beyaz, çok ince' },
    { f: 'BaCO3', ad: 'baryum karbonat', k: 'Ba', a: 1, x: { s: 'CO3', i: 2 }, b: 1, ksp: 5.1e-9, renk: '#fafafa', not: 'beyaz' },
    { f: 'Ba3(PO4)2', ad: 'baryum fosfat', k: 'Ba', a: 3, x: { s: 'PO4', i: 3 }, b: 2, ksp: 1.3e-29, renk: '#fafafa', not: 'beyaz' },
    { f: 'BaC2O4', ad: 'baryum oksalat', k: 'Ba', a: 1, x: { s: 'Ox', i: 2 }, b: 1, ksp: 1.6e-7, renk: '#fafafa', not: 'beyaz' },
    { f: 'CaCO3', ad: 'kalsiyum karbonat', k: 'Ca', a: 1, x: { s: 'CO3', i: 2 }, b: 1, ksp: 3.4e-9, renk: '#f7f7f3', not: 'beyaz (kireç, tebeşir)' },
    { f: 'CaSO4', ad: 'kalsiyum sülfat', k: 'Ca', a: 1, x: { s: 'SO4', i: 2 }, b: 1, ksp: 4.9e-5, renk: '#f7f7f3', not: 'beyaz (alçı)' },
    { f: 'Ca(OH)2', ad: 'kalsiyum hidroksit', k: 'Ca', a: 1, x: 'OH', b: 2, ksp: 5.5e-6, renk: '#f7f7f3', not: 'beyaz (kireç sütü)' },
    { f: 'Ca3(PO4)2', ad: 'kalsiyum fosfat', k: 'Ca', a: 3, x: { s: 'PO4', i: 3 }, b: 2, ksp: 2.1e-33, renk: '#f7f7f3', not: 'beyaz' },
    { f: 'CaC2O4', ad: 'kalsiyum oksalat', k: 'Ca', a: 1, x: { s: 'Ox', i: 2 }, b: 1, ksp: 2.3e-9, renk: '#f7f7f3', not: 'beyaz (böbrek taşının ana bileşeni)' },
    { f: 'CaF2', ad: 'kalsiyum florür', k: 'Ca', a: 1, x: { s: 'F', i: 1 }, b: 2, ksp: 3.9e-11, renk: '#f7f7f3', not: 'beyaz' },
    { f: 'Ca(sabun)2', ad: 'kireç sabunu (kalsiyum stearat)', k: 'Ca', a: 1, x: { s: 'Fat', i: 1 }, b: 2, ksp: 1e-14, renk: '#e9e6da', not: 'gri-beyaz kir tabakası' },
    { f: 'MgCO3', ad: 'magnezyum karbonat', k: 'Mg', a: 1, x: { s: 'CO3', i: 2 }, b: 1, ksp: 6.8e-6, renk: '#f7f7f3', not: 'beyaz' },
    { f: 'Mg(OH)2', ad: 'magnezyum hidroksit', k: 'Mg', a: 1, x: 'OH', b: 2, ksp: 5.6e-12, renk: '#f7f7f3', not: 'beyaz (magnezya sütü)' },
    { f: 'Mg3(PO4)2', ad: 'magnezyum fosfat', k: 'Mg', a: 3, x: { s: 'PO4', i: 3 }, b: 2, ksp: 1e-24, renk: '#f7f7f3', not: 'beyaz' },
    { f: 'Mg(sabun)2', ad: 'magnezyum sabunu', k: 'Mg', a: 1, x: { s: 'Fat', i: 1 }, b: 2, ksp: 1e-12, renk: '#e9e6da', not: 'kir tabakası' },
    { f: 'Cu(OH)2', ad: 'bakır(II) hidroksit', k: 'Cu', a: 1, x: 'OH', b: 2, ksp: 2.2e-20, renk: '#4fa6e0', not: 'açık mavi, jelimsi' },
    { f: 'CuCO3', ad: 'bazik bakır karbonat', k: 'Cu', a: 1, x: { s: 'CO3', i: 2 }, b: 1, ksp: 1.4e-10, renk: '#5fb8a6', not: 'mavi-yeşil (malakit/patina)' },
    { f: 'CuS', ad: 'bakır(II) sülfür', k: 'Cu', a: 1, x: { s: 'S', i: 2 }, b: 1, ksp: 6e-37, renk: '#151515', not: 'siyah' },
    { f: 'Cu3(PO4)2', ad: 'bakır(II) fosfat', k: 'Cu', a: 3, x: { s: 'PO4', i: 3 }, b: 2, ksp: 1.4e-37, renk: '#6fb0d8', not: 'mavi' },
    { f: 'Fe(OH)3', ad: 'demir(III) hidroksit', k: { s: 'Fe3', i: 0 }, a: 1, x: 'OH', b: 3, ksp: 2.8e-39, renk: '#9a4a1c', not: 'kızıl kahverengi, pas renginde' },
    { f: 'FePO4', ad: 'demir(III) fosfat', k: { s: 'Fe3', i: 0 }, a: 1, x: { s: 'PO4', i: 3 }, b: 1, ksp: 1.3e-22, renk: '#efe3b0', not: 'soluk sarı' },
    { f: 'Fe(OH)2', ad: 'demir(II) hidroksit', k: 'Fe2', a: 1, x: 'OH', b: 2, ksp: 4.9e-17, renk: '#6f8f5a', not: 'koyu yeşil; havada kahverengiye döner' },
    { f: 'FeS', ad: 'demir(II) sülfür', k: 'Fe2', a: 1, x: { s: 'S', i: 2 }, b: 1, ksp: 6e-19, renk: '#1b1b1b', not: 'siyah' },
    { f: 'FeCO3', ad: 'demir(II) karbonat', k: 'Fe2', a: 1, x: { s: 'CO3', i: 2 }, b: 1, ksp: 3.1e-11, renk: '#cfd8c0', not: 'grimsi yeşil' },
    { f: 'Zn(OH)2', ad: 'çinko hidroksit', k: 'Zn', a: 1, x: 'OH', b: 2, ksp: 3e-17, renk: '#f7f7f3', not: 'beyaz, jelimsi' },
    { f: 'ZnCO3', ad: 'çinko karbonat', k: 'Zn', a: 1, x: { s: 'CO3', i: 2 }, b: 1, ksp: 1.5e-10, renk: '#f7f7f3', not: 'beyaz' },
    { f: 'ZnS', ad: 'çinko sülfür', k: 'Zn', a: 1, x: { s: 'S', i: 2 }, b: 1, ksp: 2e-25, renk: '#f4f4ef', not: 'beyaz' },
    { f: 'Al(OH)3', ad: 'alüminyum hidroksit', k: { s: 'Al', i: 0 }, a: 1, x: 'OH', b: 3, ksp: 3e-34, renk: '#f2f2ee', not: 'beyaz, jelatinimsi' },
    { f: 'AlPO4', ad: 'alüminyum fosfat', k: { s: 'Al', i: 0 }, a: 1, x: { s: 'PO4', i: 3 }, b: 1, ksp: 9.8e-21, renk: '#f2f2ee', not: 'beyaz' },
    { f: 'Mn(OH)2', ad: 'mangan(II) hidroksit', k: 'Mn', a: 1, x: 'OH', b: 2, ksp: 2e-13, renk: '#d9c3b0', not: 'açık pembe-bej; havada kahverengileşir' },
    { f: 'HgS', ad: 'cıva(II) sülfür', k: 'Hg', a: 1, x: { s: 'S', i: 2 }, b: 1, ksp: 4e-53, renk: '#1a1a1a', not: 'siyah' },
    // Çok çözünen tuzlar: doymuş çözelti sınırı (fazlası katı kalır)
    { f: 'NaCl', ad: 'sodyum klorür (çözünmeyen fazla)', k: 'Na', a: 1, x: 'Cl', b: 1, ksp: 37.8, renk: '#f4f4f2', not: 'beyaz kristaller; çözelti doymuş (~%26)' },
    { f: 'KCl', ad: 'potasyum klorür (çözünmeyen fazla)', k: 'K', a: 1, x: 'Cl', b: 1, ksp: 23, renk: '#f4f4f2', not: 'beyaz kristaller; çözelti doymuş' },
    { f: 'KNO3', ad: 'potasyum nitrat (çözünmeyen fazla)', k: 'K', a: 1, x: 'NO3', b: 1, ksp: 9.5, renk: '#f4f4f2', not: 'beyaz kristaller; çözelti doymuş' },
    { f: 'NaHCO3', ad: 'sodyum bikarbonat (çözünmeyen fazla)', k: 'Na', a: 1, x: { s: 'CO3', i: 1 }, b: 1, ksp: 1.4, renk: '#f4f4f2', not: 'beyaz toz; çözelti doymuş (~%9)' },
  ];

  /* ---------- Gaz ve uçucu ürün verileri ----------
   * KH: Henry sabiti (mol/L·atm); kacis: kötü senaryoda ortama karışan oran. */
  var GAZ = {
    Cl2: { ad: 'klor gazı', f: 'Cl2', mm: 70.90, renk: '#cfe04a', KH: 0.062, kacis: 1, twa: 0.5, stel: 1, idlh: 10, lc50: 293 },
    NH2Cl: { ad: 'monokloramin', f: 'NH2Cl', mm: 51.48, renk: null, KH: 0.1, kacis: 0.4, twa: 0.5, stel: 1, idlh: 10 },
    NHCl2: { ad: 'dikloramin', f: 'NHCl2', mm: 85.92, renk: null, KH: 0.03, kacis: 0.6, twa: 0.3, stel: 1, idlh: 5 },
    NCl3: { ad: 'azot triklorür', f: 'NCl3', mm: 120.37, renk: '#e9d24a', KH: 0.01, kacis: 0.8, twa: 0.1, stel: 0.3, idlh: 2, patlayici: true },
    H2: { ad: 'hidrojen', f: 'H2', mm: 2.016, renk: null, KH: 7.8e-4, kacis: 1, lel: 40000 },
    O2: { ad: 'oksijen', f: 'O2', mm: 32.00, renk: null, KH: 1.3e-3, kacis: 1, oksijen: true },
    CO2: { ad: 'karbondioksit', f: 'CO2', mm: 44.01, renk: null, KH: 0.034, kacis: 1, twa: 5000, stel: 30000, idlh: 40000 },
    H2S: { ad: 'hidrojen sülfür', f: 'H2S', mm: 34.08, renk: null, KH: 0.10, kacis: 1, twa: 1, stel: 5, idlh: 100, lel: 40000 },
    HCN: { ad: 'hidrojen siyanür', f: 'HCN', mm: 27.03, renk: null, KH: 9.0, kacis: 1, twa: 4.7, stel: 4.7, idlh: 50 },
    SO2: { ad: 'kükürt dioksit', f: 'SO2', mm: 64.07, renk: null, KH: 1.23, kacis: 0.5, twa: 0.25, stel: 0.25, idlh: 100 },
    NO: { ad: 'azot monoksit (havada NO₂\'ye döner)', f: 'NO', mm: 30.01, renk: null, KH: 1.9e-3, kacis: 1, twa: 25, stel: 25, idlh: 100 },
    NO2: { ad: 'azot dioksit', f: 'NO2', mm: 46.01, renk: '#9c4a1a', KH: 0.012, kacis: 1, twa: 0.2, stel: 1, idlh: 13 },
    NOCl: { ad: 'nitrozil klorür', f: 'NOCl', mm: 65.46, renk: '#e0a030', KH: 0.05, kacis: 1, twa: 0.5, stel: 1, idlh: 10 },
    HCl: { ad: 'hidrojen klorür', f: 'HCl', mm: 36.46, renk: null, KH: 1e3, kacis: 1, twa: 2, stel: 2, idlh: 50 },
    NH3: { ad: 'amonyak', f: 'NH3', mm: 17.03, renk: null, KH: 59, kacis: 0.15, twa: 25, stel: 35, idlh: 300 },
    CHCl3: { ad: 'kloroform buharı', f: 'CHCl3', mm: 119.38, renk: null, KH: 0.25, kacis: 0.5, twa: 10, stel: 50, idlh: 500 },
    HNO3: { ad: 'nitrik asit dumanı', f: 'HNO3', mm: 63.01, renk: '#d9a04a', KH: 2e5, kacis: 0.02, twa: 2, stel: 4, idlh: 25 },
    I2: { ad: 'iyot buharı', f: 'I2', mm: 253.8, renk: '#7a3fa0', KH: 3, kacis: 0.05, twa: 0.01, stel: 0.1, idlh: 2 },
    H2O: { ad: 'su buharı', f: 'H2O', mm: 18.02, renk: '#ffffff', KH: 1e9, kacis: 0 }
  };

  var ELEKTROT = { // standart indirgenme potansiyelleri (V)
    Li: -3.04, K: -2.93, Na: -2.71, Mg: -2.37, Al: -1.66, Zn: -0.76, Fe2: -0.44, Pb: -0.13, Cu: 0.34, Ag: 0.80, Hg: 0.85
  };
  var METAL_ADI = { Li: 'lityum', K: 'potasyum', Na: 'sodyum', Mg: 'magnezyum', Al: 'alüminyum', Zn: 'çinko', Fe2: 'demir', Pb: 'kurşun', Cu: 'bakır', Ag: 'gümüş', Hg: 'cıva' };
  var METAL_SP = { Li: 'Li0', K: 'K0', Na: 'Na0', Mg: 'Mg0', Al: 'Al0', Zn: 'Zn0', Fe2: 'Fe0', Pb: 'Pb0', Cu: 'Cu0', Ag: 'Ag0', Hg: 'Hg0' };
  var METAL_YUK = { Li: 1, K: 1, Na: 1, Mg: 2, Al: 3, Zn: 2, Fe2: 2, Pb: 2, Cu: 2, Ag: 1, Hg: 2 };
  var METAL_MM = { Li: 6.94, K: 39.10, Na: 22.99, Mg: 24.31, Al: 26.98, Zn: 65.38, Fe2: 55.85, Pb: 207.2, Cu: 63.55, Ag: 107.87, Hg: 200.59 };
  var METAL_RENK = { Cu: '#b4572e', Ag: '#c9c9c9', Pb: '#7d7f86', Fe2: '#55575c', Zn: '#a9aeb4', Hg: '#c0c4c8' };

  /* ---------- Yardımcılar ---------- */
  function sayi(x, b) {
    if (!isFinite(x)) return '—';
    b = b == null ? 3 : b;
    var a = Math.abs(x);
    if (a === 0) return '0';
    if (a >= 1e5 || a < 1e-3) {
      var e = Math.floor(Math.log10(a)); var m = x / Math.pow(10, e);
      return m.toFixed(2).replace('.', ',') + '×10' + ust(String(e));
    }
    var d = a >= 100 ? 0 : a >= 10 ? 1 : a >= 1 ? 2 : 3;
    d = Math.min(d, b);
    return x.toFixed(d).replace('.', ',');
  }
  var UST = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
  var ALT = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  function ust(s) { return s.split('').map(function (c) { return UST[c] || c; }).join(''); }
  /** 'SO4^2-' → SO₄²⁻ ; katsayılar (boşluktan sonra gelen rakamlar) normal kalır */
  function fm(s) {
    if (!s) return '';
    return s.replace(/\^([0-9]*[+-])/g, function (_, q) { return ust(q); })
      .replace(/([A-Za-z\)\]])([0-9]+)/g, function (_, l, n) { return l + n.split('').map(function (c) { return ALT[c]; }).join(''); });
  }

  function kopya(h) {
    return {
      V: h.V, W: h.W, ion: Object.assign({}, h.ion), sys: Object.assign({}, h.sys), sp: Object.assign({}, h.sp)
    };
  }
  function metalIyon(H, M, x) { if (M === 'Al') ekle(H.sys, 'Al', x); else ekle(H.ion, M, x); }
  function ekle(obj, k, v) { obj[k] = (obj[k] || 0) + v; if (Math.abs(obj[k]) < 1e-15) obj[k] = 0; }

  function alfalar(S, h) {
    var t = [1];
    for (var i = 0; i < S.pKa.length; i++) t.push(t[i] * Math.pow(10, -S.pKa[i]) / h);
    var top = 0; for (var j = 0; j < t.length; j++) top += t[j];
    for (var k = 0; k < t.length; k++) t[k] /= top;
    return t;
  }

  function yukDenge(h, H, V) {
    var s = h - KW / h, k;
    for (k in H.ion) if (H.ion[k] > 0 && ION[k] != null) s += ION[k] * H.ion[k] / V;
    for (k in H.sys) {
      var n = H.sys[k]; if (!(n > 0)) continue;
      var S = SYS[k], a = alfalar(S, h), z = 0;
      for (var i = 0; i < a.length; i++) z += a[i] * (S.z0 - i);
      s += z * n / V;
    }
    return s;
  }

  /** Yük denkliğinden pH (ikiye bölme, log h üzerinde). */
  function pHcoz(H) {
    var V = H.V;
    if (!(V > 1e-7)) return null;
    var lo = -16.5, hi = 2.5;
    for (var it = 0; it < 70; it++) {
      var mid = (lo + hi) / 2;
      if (yukDenge(Math.pow(10, mid), H, V) > 0) hi = mid; else lo = mid;
    }
    return -(lo + hi) / 2;
  }

  function serbest(H, kaynak, pH) { // serbest iyon derişimi (mol/L)
    var V = H.V, h = Math.pow(10, -pH);
    if (kaynak === 'OH') return KW / h;
    if (typeof kaynak === 'string') return (H.ion[kaynak] || 0) / V;
    var n = H.sys[kaynak.s] || 0; if (!(n > 0)) return 0;
    return alfalar(SYS[kaynak.s], h)[kaynak.i] * n / V;
  }

  /** Asit-baz entalpi durumu (kJ): OH⁻ ve kısmen protonsuz türlerin "potansiyeli". */
  function entalpiDurumu(H, pH) {
    if (pH == null) return 0;
    var h = Math.pow(10, -pH), E = 55.8 * (KW / h) * H.V;
    for (var k in H.sys) {
      var n = H.sys[k]; if (!(n > 0)) continue;
      var S = SYS[k], a = alfalar(S, h), cum = 0, e = 0;
      for (var i = 1; i < a.length; i++) { cum += S.dH[i - 1]; e += a[i] * cum; }
      E += e * n;
    }
    return E;
  }

  /* ---------- Bileşenden havuza ---------- */
  function bilesenMiktar(kim, form, miktar) {
    // miktar: sıvı/çözelti → mL, katı → g, gaz → L
    var r = { kutle: 0, cozunen: 0, mol: 0, suMol: 0, hacimL: 0 };
    if (form.tip === 'kati') {
      r.kutle = miktar; r.cozunen = miktar * (form.w || 100) / 100; r.hacimL = 0;
      r.suMol = 0;
    } else if (form.tip === 'gaz') {
      r.mol = miktar / MOLAR_HACIM; r.cozunen = r.mol * kim.mm; r.kutle = r.cozunen; r.hacimL = 0;
      return r;
    } else {
      var d = form.d || 1;
      r.kutle = miktar * d; r.cozunen = r.kutle * (form.w == null ? 100 : form.w) / 100;
      r.hacimL = miktar / 1000;
      var suKutle = form.cozucu && form.cozucu !== 'su' ? 0 : (r.kutle - r.cozunen);
      r.suMol = Math.max(0, suKutle) / 18.015;
    }
    r.mol = kim.mm ? r.cozunen / kim.mm : 0;
    return r;
  }

  function havuzaEkle(H, tanim, n) {
    if (!tanim) return;
    var k;
    if (tanim.ion) for (k in tanim.ion) ekle(H.ion, k, tanim.ion[k] * n);
    if (tanim.sys) for (k in tanim.sys) ekle(H.sys, k, tanim.sys[k] * n);
    if (tanim.sp) for (k in tanim.sp) ekle(H.sp, k, tanim.sp[k] * n);
    if (tanim.su) H.W += tanim.su * n;
  }

  /* ---------- Ana değerlendirme ---------- */
  function karistir(bilesenler, secenek) {
    secenek = secenek || {};
    var DB = (root.KIMYA_VERI || {});
    var KIM = DB.kimyasallar || {};
    var odaM3 = secenek.odaM3 || 10;
    var T0 = secenek.T0 != null ? secenek.T0 : 25;

    var H = { V: 0, W: 0, ion: {}, sys: {}, sp: {} };
    var R = {
      adimlar: [], gazlar: {}, cokeltiler: [], uyarilar: [], katmanlar: [], renkler: [], kirlilik: 0,
      isiKJ: 0, isiDetay: [], kutle: 0, Cp: 0, etiketler: {}, maddeler: [], kuru: false, kopuk: false, alev: false,
      buhar: false, duman: [], depozit: [], bilgi: []
    };
    var bil = [];
    var aqHacim = 0, orgKatman = [];

    bilesenler.forEach(function (b) {
      var kim = KIM[b.id]; if (!kim) return;
      var form = kim.formlar[b.form || 0] || kim.formlar[0];
      var m = bilesenMiktar(kim, form, +b.miktar || 0);
      var x = { kim: kim, form: form, m: m, miktar: +b.miktar || 0 };
      bil.push(x);
      R.maddeler.push(kim.id);
      (kim.etiket || []).forEach(function (e) { R.etiketler[e] = (R.etiketler[e] || 0) + 1; });
      R.kutle += m.kutle;
      R.Cp += m.kutle * (form.cp || kim.cp || (form.tip === 'kati' ? 1.0 : 4.0));
      if (form.tip === 'kati' || form.tip === 'gaz') { /* hacme katkı yok */ }
      else if (kim.karisim === 'organik') { orgKatman.push({ kim: kim, hacim: m.hacimL, d: form.d || 0.8, n0: m.mol * ((kim.havuz.sp && kim.havuz.sp[Object.keys(kim.havuz.sp)[0]]) || 1) }); }
      else aqHacim += m.hacimL;
      H.W += m.suMol;
    });

    // Organik karışmaz katmanlar: iyonik kimya sulu fazda
    H.V = aqHacim;
    bil.forEach(function (x) {
      var n = x.m.mol;
      havuzaEkle(H, x.kim.havuz, n);
      if (x.form.ekstra) havuzaEkle(H, x.form.ekstra, n);
    });
    R.kuru = !(H.V > 1e-6);
    if (R.kuru && H.W > 0) { H.V = H.W * 18.015 / 1000; R.kuru = false; }

    // Başlangıç asit-baz entalpi durumu (her bileşen kendi başına)
    var E0 = 0;
    bil.forEach(function (x) {
      var h1 = { V: x.m.hacimL > 0 && x.kim.karisim !== 'organik' ? x.m.hacimL : (H.V || 0.1), W: 0, ion: {}, sys: {}, sp: {} };
      havuzaEkle(h1, x.kim.havuz, x.m.mol); if (x.form.ekstra) havuzaEkle(h1, x.form.ekstra, x.m.mol);
      if (h1.V > 0) cokeltiDongusu(h1, null);
      var p = pHcoz(h1); E0 += entalpiDurumu(h1, p);
    });

    function adim(o) { R.adimlar.push(o); }
    function isiEkle(kj, neden) { if (Math.abs(kj) < 1e-9) return; R.isiKJ += kj; R.isiDetay.push({ kj: kj, neden: neden }); }
    function gazEkle(id, anlik, potansiyel) {
      var g = R.gazlar[id] || (R.gazlar[id] = { anlik: 0, pot: 0, bas: 0 });
      g.anlik += anlik; g.pot += (potansiyel == null ? anlik : potansiyel);
    }
    function ph() { return pHcoz(H); }

    /* 1) Çözünme / seyrelme ısıları */
    bil.forEach(function (x) {
      var isi = x.kim.isi; if (!isi || !(x.m.mol > 0)) return;
      var r0 = x.form.tip === 'kati' ? 0 : (x.m.suMol / x.m.mol);
      var rS = H.W / x.m.mol;
      var f = function (r) { return isi.H * r / (r + (isi.a || 2)); };
      var dq = -(f(rS) - f(r0)) * x.m.mol; // salınan ısı (kJ)
      if (Math.abs(dq) > 0.01) isiEkle(dq, x.kim.ad + (dq > 0 ? ' çözünürken/seyrelirken ısı verir' : ' çözünürken ısı alır'));
      if (x.kim.id === 'h2so4' && (x.form.w || 0) >= 80 && rS > r0 + 0.5) {
        adim({ tip: 'isi', baslik: 'Derişik sülfürik asidin seyrelmesi', denklem: fm('H2SO4 + n H2O → H3O^+ + HSO4^- (aq)'),
          aciklama: 'Derişik H₂SO₄ suyla karışınca çok büyük seyrelme ısısı açığa çıkar. Su asidin üzerine dökülürse yüzeyde anında kaynar ve asit sıçratır. Kural: daima ASİT SUYA, yavaşça ve karıştırarak eklenir.', seviye: 3 });
      }
      if ((x.kim.id === 'naoh' || x.kim.id === 'koh') && x.form.tip === 'kati' && H.W > 0) {
        adim({ tip: 'isi', baslik: (x.kim.id === 'naoh' ? 'Sodyum' : 'Potasyum') + ' hidroksidin çözünmesi', denklem: fm(x.kim.id === 'naoh' ? 'NaOH(k) → Na^+ + OH^-' : 'KOH(k) → K^+ + OH^-'),
          aciklama: 'Katı hidroksit çözünürken kuvvetli ısı verir; az suda kaynamaya ve kostik sıçramaya yol açabilir.', seviye: 2 });
      }
    });

    /* 2) Suyla tepkime veren maddeler */
    [['Na0', 'Na', 184, 'sodyum', 'sarı-turuncu'], ['K0', 'K', 196, 'potasyum', 'mor-leylak'], ['Li0', 'Li', 222, 'lityum', 'kırmızı']].forEach(function (m) {
      var n = H.sp[m[0]] || 0; if (!(n > 0)) return;
      var su = H.W;
      if (su > 0) {
        var x = Math.min(n, su);
        H.sp[m[0]] -= x; ekle(H.ion, m[1], x); H.W -= x;
        if (!(H.V > 0)) H.V = Math.max(0.001, H.W * 0.018);
        gazEkle('H2', x / 2, x / 2); isiEkle(m[2] * x, m[3] + '-su tepkimesi');
        R.alev = true;
        adim({ tip: 'tehlike', baslik: 'Alkali metal suyla şiddetle tepkimeye girer', denklem: fm('2' + m[1] + ' + 2H2O → 2' + m[1] + 'OH + H2↑'),
          aciklama: sayi(x * m[2]) + ' kJ ısı ve ' + sayi(x / 2 * MOLAR_HACIM) + ' L hidrojen. Metal suyun üzerinde koşturur, eriyerek top hâline gelir; açığa çıkan hidrojen ' + m[4] + ' alevle tutuşur ve küçük patlamalarla kostik çözelti sıçratır. Oluşan çözelti kuvvetli bazdır.', seviye: 4 });
      }
      // alkolle (su yoksa) daha yavaş
      var alk = (H.sp.etanol || 0) + (H.sp.metanol || 0) + (H.sp.ipa || 0);
      var kalan = H.sp[m[0]] || 0;
      if (kalan > 0 && alk > 0) {
        var y = Math.min(kalan, alk); H.sp[m[0]] -= y; gazEkle('H2', y / 2, y / 2); isiEkle(60 * y, 'alkoksit oluşumu');
        adim({ tip: 'tehlike', baslik: 'Alkali metal + alkol → alkoksit + hidrojen', denklem: fm('2' + m[1] + ' + 2ROH → 2' + m[1] + 'OR + H2↑'),
          aciklama: 'Sudakinden yavaş ama yanıcı bir sıvı içinde hidrojen çıkar: yangın riski yüksektir.', seviye: 4 });
      }
    });
    if ((H.sp.CaO || 0) > 0 && H.W > 0) {
      var xc = Math.min(H.sp.CaO, H.W); H.sp.CaO -= xc; H.W -= xc; ekle(H.ion, 'Ca', xc);
      isiEkle(65.2 * xc, 'kirecin sönmesi');
      adim({ tip: 'isi', baslik: 'Kireç söndürme', denklem: fm('CaO + H2O → Ca(OH)2'), aciklama: 'Sönmemiş kireç suyla birleşirken 65 kJ/mol ısı verir; az suyla buhar çıkar, sıçrar, kapalı kapta basınç yapar. Ürün kostik kireç sütüdür.', seviye: 2 });
    }
    if ((H.sp.CO2s || 0) > 0) {
      var nk = H.sp.CO2s; H.sp.CO2s = 0;
      isiEkle(-25.2 * nk, 'kuru buzun süblimleşmesi');
      if (H.V > 0) { ekle(H.sys, 'CO3', nk); adim({ tip: 'gaz', baslik: 'Kuru buz sıvıda süblimleşir', denklem: fm('CO2(k) → CO2(g)'), aciklama: 'Kuru buz (−78,5 °C) sıvıda hızla gaza dönüşür; soğuk gaz havadaki nemi yoğunlaştırarak beyaz sis oluşturur. Bir kısmı çözünerek karbonik asit yapar ve pH\'ı düşürür. Kapalı kapta basınç patlatır.', seviye: 1 }); R.duman.push({ renk: '#ffffff', yog: 0.6 }); }
      else gazEkle('CO2', nk, nk);
    }

    var p0 = ph();
    var sulu = H.V > 0;
    if (sulu) {

    /* 3) Hızlı redoks tepkimeleri */
    // 3a) Hipoklorit + hidrojen peroksit → O2
    if ((H.sys.OCl || 0) > 0 && (H.sys.H2O2 || 0) > 0) {
      var x1 = Math.min(H.sys.OCl, H.sys.H2O2);
      ekle(H.sys, 'OCl', -x1); ekle(H.sys, 'H2O2', -x1); ekle(H.ion, 'Cl', x1);
      gazEkle('O2', x1, x1); isiEkle(141 * x1, 'hipoklorit-peroksit tepkimesi');
      adim({ tip: 'gaz', baslik: 'Hipoklorit peroksidi parçalar: oksijen çıkışı', denklem: fm('OCl^- + H2O2 → Cl^- + H2O + O2↑'),
        aciklama: sayi(x1 * MOLAR_HACIM) + ' L oksijen hızla köpürerek çıkar ve karışım ısınır. Klor gazı oluşturmaz ama ağartıcı etkiyi yok eder; kapalı kapta basınç yapar. Oksijence zengin hava, yakındaki yanıcıların daha kolay tutuşmasına yol açar.', seviye: 2 });
    }
    // 3b) Hipoklorit + amonyak/amonyum → kloraminler
    if ((H.sys.OCl || 0) > 0 && ((H.sys.NH4 || 0) > 0 || (H.sp.ure || 0) > 0)) {
      var N = H.sys.NH4 || 0, C = H.sys.OCl, a1 = 0, a2 = 0, a3 = 0;
      if (N > 0) {
        if (C <= N) a1 = C;
        else if (C <= 2 * N) { a2 = C - N; a1 = 2 * N - C; }
        else if (C <= 3 * N) { a3 = C - 2 * N; a2 = 3 * N - C; }
        else a3 = N;
        var Nk = a1 + a2 + a3, Ck = a1 + 2 * a2 + 3 * a3;
        ekle(H.sys, 'NH4', -Nk); ekle(H.sys, 'OCl', -Ck);
        if (a1) { ekle(H.sp, 'NH2Cl', a1); gazEkle('NH2Cl', 0, a1); }
        if (a2) { ekle(H.sp, 'NHCl2', a2); gazEkle('NHCl2', 0, a2); }
        if (a3) { ekle(H.sp, 'NCl3', a3); gazEkle('NCl3', 0, a3); }
        isiEkle(10 * Ck, 'kloramin oluşumu');
        adim({ tip: 'tehlike', baslik: 'Çamaşır suyu + amonyak: zehirli kloramin gazları', denklem: fm('NH3 + OCl^- → NH2Cl + OH^-') + ' ;  ' + fm('NH2Cl + OCl^- → NHCl2 + OH^-') + ' ;  ' + fm('NHCl2 + OCl^- → NCl3 + OH^-'),
          aciklama: 'Oluşan: ' + [a1 ? sayi(a1) + ' mol NH₂Cl' : '', a2 ? sayi(a2) + ' mol NHCl₂' : '', a3 ? sayi(a3) + ' mol NCl₃' : ''].filter(Boolean).join(', ') +
            '. Kloraminler gözleri, burnu ve akciğerleri yakar; ağır maruziyette akciğer ödemi (sıvı toplanması) saatler sonra bile gelişebilir. Klor fazlası olduğunda (oran > 2) oluşan azot triklorür (NCl₃) yağımsı, uçucu ve PATLAYICIDIR. Hiçbir oranda güvenli değildir.', seviye: 4 });
      }
      if ((H.sp.ure || 0) > 0 && (H.sys.OCl || 0) > 0) {
        var xu = Math.min(H.sp.ure * 0.3, H.sys.OCl / 3);
        ekle(H.sp, 'ure', -xu); ekle(H.sys, 'OCl', -xu * 3); ekle(H.sp, 'NCl3', xu * 0.3); ekle(H.sp, 'NH2Cl', xu); gazEkle('NH2Cl', 0, xu); gazEkle('NCl3', 0, xu * 0.3);
        adim({ tip: 'tehlike', baslik: 'Üre + hipoklorit → kloraminler (yavaş)', denklem: fm('CO(NH2)2 + OCl^- → kloroüre → NH2Cl, NCl3 ...'),
          aciklama: 'Üre (idrar, gübre) hipokloritle yavaşça kloramin ve az miktarda azot triklorür oluşturur. Havuzlardaki "klor kokusu" ve göz yanması aslında bu kloraminlerden gelir. Katı üre ile katı havuz kloru karışımı patlayabilir.', seviye: 3 });
      }
    }
    // 3c) Hipoklorit + iyodür
    if ((H.sys.OCl || 0) > 0 && (H.ion.I || 0) > 0) {
      var x3 = Math.min(H.sys.OCl, H.ion.I / 2);
      ekle(H.sys, 'OCl', -x3); ekle(H.ion, 'I', -2 * x3); ekle(H.ion, 'Cl', x3); ekle(H.sp, 'I2', x3);
      adim({ tip: 'renk', baslik: 'İyodür iyota yükseltgenir', denklem: fm('OCl^- + 2I^- + H2O → I2 + Cl^- + 2OH^-'),
        aciklama: 'Çözelti sarı-kahverengiye döner (I₂/I₃⁻). Nişasta varsa koyu mavi-siyah olur.', seviye: 1 });
      if ((H.sys.OCl || 0) > 0 && H.sp.I2 > 0) {
        var y3 = Math.min(H.sp.I2, H.sys.OCl / 5);
        ekle(H.sp, 'I2', -y3); ekle(H.sys, 'OCl', -5 * y3); ekle(H.ion, 'IO3', 2 * y3); ekle(H.ion, 'Cl', 5 * y3);
        if (y3 > 0) adim({ tip: 'renk', baslik: 'Fazla hipoklorit iyodu iyodata çevirir', denklem: fm('I2 + 5HOCl + H2O → 2IO3^- + 5Cl^- + 7H^+'), aciklama: 'Kahverengi renk yeniden kaybolur.', seviye: 0 });
      }
    }
    // 3d) Hipoklorit + siyanür (zararsızlaştırma)
    if ((H.sys.OCl || 0) > 0 && (H.sys.CN || 0) > 0) {
      var x4 = Math.min(H.sys.OCl, H.sys.CN);
      ekle(H.sys, 'OCl', -x4); ekle(H.sys, 'CN', -x4); ekle(H.ion, 'OCN', x4); ekle(H.ion, 'Cl', x4); isiEkle(300 * x4, 'siyanür oksidasyonu');
      adim({ tip: 'bilgi', baslik: 'Hipoklorit siyanürü siyanata yükseltger', denklem: fm('CN^- + OCl^- → OCN^- + Cl^-'),
        aciklama: 'Bu, endüstride siyanürlü atığı zararsızlaştırmanın standart yoludur ama YALNIZCA bazik ortamda (pH > 10) yapılır. Ortam asidikse önce zehirli HCN ve siyanojen klorür (ClCN) gazları çıkar.', seviye: p0 != null && p0 < 9 ? 4 : 1 });
    }
    // 3e) Hipoklorit + indirgenler
    [['S2O3', 'ion', 4, 'tiyosülfat', fm('S2O3^2- + 4OCl^- + H2O → 2SO4^2- + 4Cl^- + 2H^+')],
     ['SO3', 'sys', 1, 'sülfit / bisülfit', fm('HSO3^- + OCl^- → SO4^2- + Cl^- + H^+')],
     ['Asc', 'sys', 1, 'askorbik asit', fm('C6H8O6 + OCl^- → C6H6O6 + Cl^- + H2O')],
     ['Fe2', 'ion', 0.5, 'demir(II)', fm('2Fe^2+ + OCl^- + 2H^+ → 2Fe^3+ + Cl^- + H2O')],
     ['NO2', 'sys', 1, 'nitrit', fm('NO2^- + OCl^- → NO3^- + Cl^-')],
     ['S', 'sys', 4, 'sülfür', fm('HS^- + 4OCl^- → SO4^2- + 4Cl^- + H^+')]].forEach(function (r) {
      var kap = H[r[1]][r[0]] || 0; if (!(kap > 0) || !((H.sys.OCl || 0) > 0)) return;
      var x = Math.min(kap, H.sys.OCl / r[2]); if (!(x > 0)) return;
      var c = x * r[2];
      ekle(H.sys, 'OCl', -c); ekle(H.ion, 'Cl', c); ekle(H[r[1]], r[0], -x);
      if (r[0] === 'S2O3') ekle(H.sys, 'SO4', 2 * x);
      if (r[0] === 'SO3' || r[0] === 'S') ekle(H.sys, 'SO4', x);
      if (r[0] === 'Fe2') ekle(H.sys, 'Fe3', x);
      if (r[0] === 'NO2') ekle(H.ion, 'NO3', x);
      isiEkle(100 * c, r[3] + ' yükseltgenmesi');
      adim({ tip: 'isi', baslik: 'Hipoklorit ' + r[3] + ' tarafından indirgenir', denklem: r[4],
        aciklama: 'Ağartıcı (aktif klor) tükenir, karışım ısınır. İndirgen fazlaysa klor kokusu kaybolur; ' + (r[0] === 'S' ? 'ancak ortam asidikleşirse önce H₂S çıkabilir.' : 'klor fazlaysa ortam asitleşip klor gazı çıkabilir.'), seviye: 1 });
    });
    // 3f) Haloform: aseton, izopropanol, etanol + hipoklorit
    [['aseton', 3, 'aseton', fm('CH3COCH3 + 3OCl^- → CHCl3 + CH3COO^- + 2OH^-'), false, 300],
     ['ipa', 4, 'izopropil alkol', fm('(CH3)2CHOH + 4OCl^- → CHCl3 + CH3COO^- + Cl^- + 2OH^- + H2O'), true, 380],
     ['etanol', 4, 'etil alkol', fm('C2H5OH + 4OCl^- → CHCl3 + HCOO^- + Cl^- + 2OH^- + H2O'), true, 380]].forEach(function (r) {
      var a = H.sp[r[0]] || 0, oc = H.sys.OCl || 0; if (!(a > 0 && oc > 0)) return;
      var x = Math.min(a, oc / r[1]); if (!(x > 1e-9)) return;
      ekle(H.sp, r[0], -x); ekle(H.sys, 'OCl', -r[1] * x); ekle(H.sp, 'CHCl3', x);
      if (r[0] === 'aseton' || r[0] === 'ipa') ekle(H.sys, 'Ac', x); else ekle(H.sys, 'For', x);
      if (r[1] === 4) ekle(H.ion, 'Cl', x);
      // Asetat/format eklenirken bazik ürün sağlanmalı: OCl⁻ (bazik) yerine Ac⁻ + OH⁻ → ion dengesi sistem eklemesiyle kurulur
      gazEkle('CHCl3', 0, x);
      isiEkle(r[5] * x, 'haloform tepkimesi');
      adim({ tip: 'tehlike', baslik: 'Hipoklorit + ' + r[2] + ' → kloroform (haloform tepkimesi)', denklem: r[3],
        aciklama: sayi(x * 119.38) + ' g kloroform ve klorlu yan ürünler oluşabilir' + (r[4] ? ' (alkollerle tepkime yavaştır: dakikalar-saatler).' : ' (asetonla hızlı ve ısı veren bir tepkimedir; karışım kaynayabilir).') +
          ' Kloroform buharı baş dönmesi, bulantı ve bilinç kaybı yapar; karaciğer ve böbreğe zararlıdır, kanserojen şüphelisidir. Ortamda ayrıca hipokloröz asit ve klor buharı bulunur.', seviye: r[4] ? 2 : 3 });
    });
    if ((H.sp.metanol || 0) > 0 && (H.sys.OCl || 0) > 0) {
      adim({ tip: 'bilgi', baslik: 'Metanol + hipoklorit', denklem: fm('CH3OH + OCl^- → HCHO + ... → HCOO^-'), aciklama: 'Metanol yavaşça formaldehit ve formiata yükseltgenir; klorlu metil esterleri ve klor buharı oluşabilir. Kloroform oluşmaz ama ürünler toksiktir.', seviye: 2 });
    }

    // 3g) Permanganat tepkimeleri
    if ((H.ion.MnO4 || 0) > 0) {
      var pm = ph(); var asidik = pm != null && pm < 3;
      var eBasi = asidik ? 5 : 3; // MnO4⁻ başına elektron
      var eKap = H.ion.MnO4 * eBasi, eKul = 0;
      var urunler = [];
      var indir = [
        ['Fe2', 'ion', 1, function (x) { ekle(H.ion, 'Fe2', -x); ekle(H.sys, 'Fe3', x); }, 'Fe²⁺ → Fe³⁺'],
        ['I', 'ion', 1, function (x) { ekle(H.ion, 'I', -x); ekle(H.sp, 'I2', x / 2); }, 'I⁻ → I₂'],
        ['SO3', 'sys', 2, function (x) { ekle(H.sys, 'SO3', -x); ekle(H.sys, 'SO4', x); }, 'SO₃²⁻ → SO₄²⁻'],
        ['S2O3', 'ion', 8, function (x) { ekle(H.ion, 'S2O3', -x); ekle(H.sys, 'SO4', 2 * x); }, 'S₂O₃²⁻ → SO₄²⁻'],
        ['Asc', 'sys', 2, function (x) { ekle(H.sys, 'Asc', -x); }, 'askorbik asit → dehidroaskorbik asit'],
        ['NO2', 'sys', 2, function (x) { ekle(H.sys, 'NO2', -x); ekle(H.ion, 'NO3', x); }, 'NO₂⁻ → NO₃⁻'],
        ['H2O2', 'sys', 2, function (x) { ekle(H.sys, 'H2O2', -x); gazEkle('O2', x, x); }, 'H₂O₂ → O₂'],
        ['Ox', 'sys', 2, function (x) { ekle(H.sys, 'Ox', -x); gazEkle('CO2', 2 * x, 2 * x); }, 'C₂O₄²⁻ → CO₂ (ısıtınca)']
      ];
      if (asidik && (H.ion.Cl || 0) / H.V > 1 && Math.pow(10, -pm) > 1) {
        indir.push(['Cl', 'ion', 1, function (x) { ekle(H.ion, 'Cl', -x); gazEkle('Cl2', x / 2, x / 2); }, 'Cl⁻ → Cl₂ (klor gazı!)']);
      }
      indir.forEach(function (r) {
        var kap = H[r[1]][r[0]] || 0; if (!(kap > 0)) return;
        var kalanE = eKap - eKul; if (!(kalanE > 1e-12)) return;
        var x = Math.min(kap, kalanE / r[2]); if (!(x > 0)) return;
        r[3](x); eKul += x * r[2]; urunler.push(r[4]);
      });
      if (eKul > 0) {
        var nMn = eKul / eBasi;
        ekle(H.ion, 'MnO4', -nMn);
        if (asidik) ekle(H.ion, 'Mn', nMn); else ekle(H.sp, 'MnO2', nMn);
        isiEkle(120 * nMn, 'permanganat indirgenmesi');
        var clVar = urunler.some(function (u) { return u.indexOf('Cl₂') >= 0; });
        adim({ tip: clVar ? 'tehlike' : 'renk', baslik: 'Permanganat indirgenir (' + (asidik ? 'asidik: MnO₄⁻ → Mn²⁺, renksiz' : 'nötr/bazik: MnO₄⁻ → MnO₂, kahverengi çökelti') + ')',
          denklem: asidik ? fm('MnO4^- + 8H^+ + 5e^- → Mn^2+ + 4H2O') : fm('MnO4^- + 2H2O + 3e^- → MnO2 + 4OH^-'),
          aciklama: 'İndirgenen türler: ' + urunler.join(', ') + '. Mor renk ' + (H.ion.MnO4 > 1e-9 ? 'kısmen' : 'tamamen') + ' kaybolur.' + (clVar ? ' Derişik HCl ile permanganat KLOR GAZI üretir: laboratuvarda klor böyle elde edilir; ev ortamında son derece tehlikelidir.' : ''),
          seviye: clVar ? 4 : 1 });
        if (!asidik) { MnO2katalizKontrol = true; }
      }
    }
    var MnO2katalizKontrol = MnO2katalizKontrol || false;

    // 3h) Dikromat + indirgenler (asidik) — basit
    if ((H.ion.Cr2O7 || 0) > 0) {
      var pc = ph();
      if (pc != null && pc > 8) adim({ tip: 'renk', baslik: 'Dikromat bazik ortamda kromata dönüşür', denklem: fm('Cr2O7^2- + 2OH^- ⇌ 2CrO4^2- + H2O'), aciklama: 'Turuncu renk sarıya döner. İkisi de kanserojen Cr(VI) türleridir.', seviye: 0 });
      var redE = (H.sys.H2O2 || 0) * 2 + (H.sp.etanol || 0) * 4 + (H.ion.Fe2 || 0) + (H.ion.I || 0) + (H.sys.SO3 || 0) * 2;
      if (pc != null && pc < 3 && redE > 0) {
        var xd = Math.min(H.ion.Cr2O7, redE / 6);
        ekle(H.ion, 'Cr2O7', -xd);
        adim({ tip: 'renk', baslik: 'Dikromat Cr³⁺\'e indirgenir', denklem: fm('Cr2O7^2- + 14H^+ + 6e^- → 2Cr^3+ + 7H2O'), aciklama: 'Turuncu renk yeşile döner (eski alkol testlerinin ilkesi). Peroksitle önce mavi, kararsız CrO₅ oluşur ve O₂ çıkar.', seviye: 1 });
      }
    }

    // 3i) İyodür + peroksit (asidik) — iyot oluşumu
    if ((H.ion.I || 0) > 0 && (H.sys.H2O2 || 0) > 0) {
      var pi = ph();
      if (pi != null && pi < 5) {
        var x5 = Math.min(H.sys.H2O2, H.ion.I / 2);
        ekle(H.sys, 'H2O2', -x5); ekle(H.ion, 'I', -2 * x5); ekle(H.sp, 'I2', x5); isiEkle(150 * x5, 'iyodür yükseltgenmesi');
        adim({ tip: 'renk', baslik: 'Asidik ortamda peroksit iyodürü iyota çevirir', denklem: fm('H2O2 + 2I^- + 2H^+ → I2 + 2H2O'), aciklama: 'Çözelti sarıdan koyu kahverengiye döner ("iyot saati" deneylerinin temeli).', seviye: 1 });
      }
    }
    // 3j) İyot + askorbik asit / tiyosülfat
    if ((H.sp.I2 || 0) > 0 && (H.sys.Asc || 0) > 0) {
      var x6 = Math.min(H.sp.I2, H.sys.Asc);
      ekle(H.sp, 'I2', -x6); ekle(H.sys, 'Asc', -x6); ekle(H.ion, 'I', 2 * x6);
      adim({ tip: 'renk', baslik: 'C vitamini iyodu indirger', denklem: fm('C6H8O6 + I2 → C6H6O6 + 2I^- + 2H^+'), aciklama: 'Kahverengi/mavi renk kaybolur; C vitamini miktarı bu tepkimeyle ölçülür.', seviye: 0 });
    }
    if ((H.sp.I2 || 0) > 0 && (H.ion.S2O3 || 0) > 0) {
      var x7 = Math.min(H.sp.I2, H.ion.S2O3 / 2);
      ekle(H.sp, 'I2', -x7); ekle(H.ion, 'S2O3', -2 * x7); ekle(H.ion, 'S4O6', x7); ekle(H.ion, 'I', 2 * x7);
      adim({ tip: 'renk', baslik: 'Tiyosülfat iyodu indirger (iyodometri)', denklem: fm('I2 + 2S2O3^2- → 2I^- + S4O6^2-'), aciklama: 'İyot rengi kaybolur; analitik kimyadaki iyodometrik titrasyonun tepkimesidir.', seviye: 0 });
    }

    // 3k) Metal yer değiştirme (aktiflik sırası)
    var metalSirasi = ['Li', 'K', 'Na', 'Mg', 'Al', 'Zn', 'Fe2', 'Pb', 'Cu', 'Ag', 'Hg'];
    metalSirasi.forEach(function (M) {
      var sp = METAL_SP[M], nM = H.sp[sp] || 0; if (!(nM > 0) || !(H.V > 0)) return;
      ['Hg', 'Ag', 'Cu', 'Pb', 'Fe3'].forEach(function (N) {
        nM = H.sp[sp] || 0; if (!(nM > 0)) return;
        if (N === 'Fe3') {
          var f3 = H.sys.Fe3 || 0; if (!(f3 > 0) || ELEKTROT[M] >= 0.77) return;
          var xe = Math.min(f3, nM * METAL_YUK[M]);
          ekle(H.sys, 'Fe3', -xe); ekle(H.ion, 'Fe2', xe); ekle(H.sp, sp, -xe / METAL_YUK[M]); metalIyon(H, M, xe / METAL_YUK[M]);
          if (M === 'Fe2') { /* Fe + 2Fe3+ → 3Fe2+ : M iyonu Fe2 */ }
          isiEkle(50 * xe, 'demir(III) indirgenmesi');
          adim({ tip: 'renk', baslik: METAL_ADI[M] + ' demir(III) iyonlarını demir(II)\'ye indirger', denklem: fm(M === 'Fe2' ? 'Fe + 2Fe^3+ → 3Fe^2+' : M + ' + Fe^3+ → ' + M + '^n+ + Fe^2+'),
            aciklama: 'Sarı-kahverengi demir(III) rengi soluk yeşile döner; metal aşınır (devre kartı kazımanın ilkesi).', seviye: 1 });
          return;
        }
        var cN = H.ion[N] || 0; if (!(cN > 0)) return;
        if (!(ELEKTROT[N] > ELEKTROT[M] + 0.05) || N === M) return;
        var e = Math.min(cN * METAL_YUK[N], nM * METAL_YUK[M]);
        var xN = e / METAL_YUK[N], xM = e / METAL_YUK[M];
        ekle(H.ion, N, -xN); ekle(H.sp, METAL_SP[N], xN); ekle(H.sp, sp, -xM); metalIyon(H, M, xM);
        var dE = ELEKTROT[N] - ELEKTROT[M]; isiEkle(dE * 96.485 * e, 'metal yer değiştirme');
        R.depozit.push({ ad: METAL_ADI[N], renk: METAL_RENK[N] || '#999', mol: xN, g: xN * METAL_MM[N] });
        adim({ tip: 'cokelti', baslik: METAL_ADI[M][0].toUpperCase() + METAL_ADI[M].slice(1) + ', ' + METAL_ADI[N] + ' iyonlarını metal olarak çöktürür', denklem: fm((METAL_YUK[N] === METAL_YUK[M] ? '' : '') + (M === 'Fe2' ? 'Fe' : M) + ' + ' + (N === 'Fe2' ? 'Fe' : N) + '^' + (METAL_YUK[N] > 1 ? METAL_YUK[N] : '') + '+ → ' + (M === 'Fe2' ? 'Fe' : M) + '^' + (METAL_YUK[M] > 1 ? METAL_YUK[M] : '') + '+ + ' + (N === 'Fe2' ? 'Fe' : N)) + ' (denkleştirilmemiş)',
          aciklama: sayi(xN * METAL_MM[N]) + ' g ' + METAL_ADI[N] + ' metal yüzeyinde birikir (E° farkı ' + sayi(dE) + ' V). ' + (N === 'Cu' ? 'Bakır kırmızı-kahverengi bir tabaka hâlinde çöker, mavi renk solar.' : N === 'Ag' ? 'Parlak gümüş kristalleri "gümüş ağacı" şeklinde büyür.' : '') + (N === 'Hg' ? ' Cıva metal yüzeyde amalgam oluşturur.' : ''), seviye: 0 });
      });
    });

    // 3l) Nitrik asit + metaller (NOx)
    (function () {
      if (!((H.ion.NO3 || 0) > 0) || !(H.V > 0)) return;
      var pn = ph(); if (pn == null || pn > 1) return;
      var cNO3 = H.ion.NO3 / H.V, deris = cNO3 > 6;
      ['Cu', 'Ag', 'Hg', 'Zn', 'Mg', 'Fe2', 'Pb', 'Al'].forEach(function (M) {
        var sp = METAL_SP[M], nM = H.sp[sp] || 0; if (!(nM > 0)) return;
        if ((M === 'Fe2' || M === 'Al') && cNO3 > 8) {
          adim({ tip: 'bilgi', baslik: METAL_ADI[M] + ' derişik nitrik asitte pasifleşir', denklem: '', aciklama: 'Yüzeyde ince, koruyucu bir oksit tabakası oluşur ve tepkime durur (pasivasyon). Seyreltilirse tepkime şiddetle başlayabilir.', seviye: 1 });
          return;
        }
        // NOx yolu: her M → yük z ; elektron ihtiyacı z ; NO2 (1e) veya NO (3e)
        var z = METAL_YUK[M], eN = deris ? 1 : 3;
        var lo = 0, hi = nM;
        function dene(x) { var c = kopya(H); c.sp[sp] -= x; ekle(c.ion, M === 'Al' ? 'Na' : M, M === 'Al' ? 0 : x); if (M === 'Al') ekle(c.sys, 'Al', x); ekle(c.ion, 'NO3', -x * z / eN); return pHcoz(c); }
        if (dene(hi) < 1.5 && H.ion.NO3 >= hi * z / eN) lo = hi;
        else for (var it = 0; it < 40; it++) { var mid = (lo + hi) / 2; var pp = dene(mid); if (pp < 1.5 && H.ion.NO3 >= mid * z / eN) lo = mid; else hi = mid; }
        var x = lo; if (!(x > 1e-9)) return;
        H.sp[sp] -= x; if (M === 'Al') ekle(H.sys, 'Al', x); else ekle(H.ion, M, x); ekle(H.ion, 'NO3', -x * z / eN);
        var gaz = deris ? 'NO2' : 'NO', gm = x * z / eN; gazEkle(gaz, gm, gm);
        isiEkle(150 * x, 'metal + nitrik asit');
        adim({ tip: 'tehlike', baslik: METAL_ADI[M][0].toUpperCase() + METAL_ADI[M].slice(1) + ' + ' + (deris ? 'derişik' : 'seyreltik') + ' nitrik asit → ' + (deris ? 'NO₂ (kahverengi)' : 'NO (havada NO₂ olur)'),
          denklem: deris ? fm('Cu + 4HNO3 → Cu(NO3)2 + 2NO2↑ + 2H2O') + ' (Cu örneği)' : fm('3Cu + 8HNO3 → 3Cu(NO3)2 + 2NO↑ + 4H2O') + ' (Cu örneği)',
          aciklama: sayi(x * METAL_MM[M]) + ' g ' + METAL_ADI[M] + ' çözünür, ' + sayi(gm * MOLAR_HACIM) + ' L azot oksit çıkar. Kahverengi NO₂ dumanı çok zehirlidir: solunduğunda belirti vermeden saatler sonra akciğer ödemine yol açabilir. Nitrik asit, bakır ve gümüş gibi hidrojenden soy metalleri de çözer.' + (M === 'Cu' ? ' Çözelti mavi-yeşile döner.' : ''), seviye: 4 });
      });
    })();

    // 3m) Metal + asit → H2 (oksitleyici olmayan asitlerle)
    var metalAsit = { Mg: 5.5, Zn: 4.0, Fe2: 3.0, Al: 3.0, Pb: 1.0 };
    var metalAsitDH = { Mg: 467, Zn: 154, Fe2: 89, Al: 531, Pb: 2 };
    Object.keys(metalAsit).forEach(function (M) {
      var sp = METAL_SP[M], nM = H.sp[sp] || 0; if (!(nM > 0) || !(H.V > 0)) return;
      var hedef = metalAsit[M];
      function dene(x) { var c = kopya(H); c.sp[sp] -= x; if (M === 'Al') ekle(c.sys, 'Al', x); else ekle(c.ion, M, x); return pHcoz(c); }
      var pB = dene(0); if (pB == null || pB >= hedef) return;
      var lo = 0, hi = nM;
      if (dene(hi) < hedef) lo = hi;
      else for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2; if (dene(mid) < hedef) lo = mid; else hi = mid; }
      var x = lo; if (!(x > 1e-9)) return;
      H.sp[sp] -= x; if (M === 'Al') ekle(H.sys, 'Al', x); else ekle(H.ion, M, x);
      var h2 = x * METAL_YUK[M] / 2; gazEkle('H2', h2, h2); isiEkle(metalAsitDH[M] * x, METAL_ADI[M] + ' + asit');
      var yavas = (M === 'Fe2' || M === 'Al' || M === 'Pb');
      adim({ tip: 'gaz', baslik: METAL_ADI[M][0].toUpperCase() + METAL_ADI[M].slice(1) + ' asitte çözünür: hidrojen gazı', denklem: fm((M === 'Fe2' ? 'Fe' : M === 'Al' ? '2Al' : M) + ' + ' + (M === 'Al' ? '6' : '2') + 'H^+ → ' + (M === 'Fe2' ? 'Fe^2+' : M === 'Al' ? '2Al^3+' : M + '^2+') + ' + ' + (M === 'Al' ? '3' : '') + 'H2↑'),
        aciklama: sayi(x * METAL_MM[M]) + ' g ' + METAL_ADI[M] + ' çözünür, ' + sayi(h2 * MOLAR_HACIM) + ' L hidrojen çıkar' + (yavas ? ' (yavaş: dakikalar-saatler; alüminyumda oksit tabakası önce çözülmelidir)' : ' (hızlı köpürme)') + '. Hidrojen havayla %4–75 aralığında patlayıcı karışım oluşturur; kapalı yerde biriktirilmemeli, kıvılcım/alevden uzak tutulmalıdır.', seviye: h2 * MOLAR_HACIM > 1 ? 3 : 2 });
    });

    // 3n) Amfoter metaller + kuvvetli baz
    [['Al', 'AlOH4', 1, 1.5, 415, fm('2Al + 2OH^- + 6H2O → 2Al(OH)4^- + 3H2↑')], ['Zn', 'ZnOH4', 2, 1, 60, fm('Zn + 2OH^- + 2H2O → Zn(OH)4^2- + H2↑')]].forEach(function (r) {
      var sp = METAL_SP[r[0]], nM = H.sp[sp] || 0; if (!(nM > 0) || !(H.V > 0)) return;
      function dene(x) { var c = kopya(H); c.sp[sp] -= x; ekle(c.ion, r[1], x); return pHcoz(c); }
      var pB = dene(0); if (pB == null || pB < 12.3) return;
      var lo = 0, hi = nM;
      if (dene(hi) > 12.3) lo = hi;
      else for (var it = 0; it < 50; it++) { var mid = (lo + hi) / 2; if (dene(mid) > 12.3) lo = mid; else hi = mid; }
      var x = lo; if (!(x > 1e-9)) return;
      H.sp[sp] -= x; ekle(H.ion, r[1], x);
      var h2 = x * r[3]; gazEkle('H2', h2, h2); isiEkle(r[4] * x, METAL_ADI[r[0]] + ' + baz');
      adim({ tip: 'gaz', baslik: METAL_ADI[r[0]][0].toUpperCase() + METAL_ADI[r[0]].slice(1) + ' kuvvetli bazda çözünür: hidrojen', denklem: r[5],
        aciklama: sayi(x * METAL_MM[r[0]]) + ' g metal çözünür, ' + sayi(h2 * MOLAR_HACIM) + ' L hidrojen çıkar ve karışım ısınır. Alüminyum folyo + lavabo açıcı (NaOH) karışımı kaynayacak kadar ısınır ve yanıcı gaz üretir; kapalı şişede patlar.', seviye: 3 });
    });

    // 3o) Kral suyu
    (function () {
      if (!(H.V > 0)) return;
      var cN = (H.ion.NO3 || 0) / H.V, cC = (H.ion.Cl || 0) / H.V, pa = ph();
      if (cN > 1.5 && cC > 3 && pa != null && pa < 0) {
        var x = Math.min(H.ion.NO3, H.ion.Cl / 3) * 0.25;
        ekle(H.ion, 'NO3', -x); ekle(H.ion, 'Cl', -3 * x); gazEkle('NOCl', x, x); gazEkle('Cl2', x, x); R.duman.push({ renk: '#e8b23a', yog: 0.7 });
        adim({ tip: 'tehlike', baslik: 'Kral suyu (aqua regia) oluşur', denklem: fm('HNO3 + 3HCl → NOCl + Cl2 + 2H2O'),
          aciklama: 'Derişik nitrik ve hidroklorik asit karışımı turuncu-sarı, son derece aşındırıcı ve zehirli NOCl ile klor dumanı çıkarır; altın ve platini bile çözer. Karışım kararsızdır, saklanamaz; kapalı kapta basınç yaparak patlayabilir.', seviye: 4 });
      }
    })();

    // 3p) Tiyosülfat + asit → kükürt + SO2
    (function () {
      var t = H.ion.S2O3 || 0; if (!(t > 0) || !(H.V > 0)) return;
      var pt = ph(); if (pt == null || pt > 4.5) return;
      var f = pt < 2 ? 1 : (4.5 - pt) / 2.5;
      // asitlik tükenmesini izle: kademeli
      var x = 0, adimSay = 20;
      for (var i = 0; i < adimSay; i++) {
        var p2 = ph(); if (p2 == null || p2 > 4.5) break;
        var parca = Math.min(H.ion.S2O3 || 0, t * f / adimSay); if (!(parca > 0)) break;
        ekle(H.ion, 'S2O3', -parca); ekle(H.sp, 'S', parca); ekle(H.sys, 'SO3', parca); x += parca;
      }
      if (x > 0) adim({ tip: 'cokelti', baslik: 'Tiyosülfat asitte bozunur: kükürt bulanıklığı ve SO₂', denklem: fm('S2O3^2- + 2H^+ → S↓ + SO2↑ + H2O'),
        aciklama: sayi(x * 32.06) + ' g koloidal kükürt çözeltiyi süt beyazı-sarıya bulandırır ("kaybolan çarpı" deneyi). Keskin kokulu SO₂ açığa çıkar.', seviye: 2 });
      R.kirlilik += x * 32 / Math.max(0.01, H.V * 1000) * 50;
    })();

    // 3q) Nitrit + asit → NO/NO2
    (function () {
      var n = H.sys.NO2 || 0; if (!(n > 0) || !(H.V > 0)) return;
      var top = 0;
      for (var i = 0; i < 30; i++) {
        var pq = ph(); if (pq == null) break;
        var a0 = alfalar(SYS.NO2, Math.pow(10, -pq))[0];
        if (a0 < 0.02) break;
        var y = Math.min(H.sys.NO2, n * a0 / 10); if (!(y > 1e-10)) break;
        ekle(H.sys, 'NO2', -y); ekle(H.ion, 'NO3', y / 3); top += y;
      }
      if (top > 0) {
        gazEkle('NO', top * 2 / 3, top * 2 / 3); R.duman.push({ renk: '#a0522d', yog: Math.min(1, top * 20) });
        adim({ tip: 'tehlike', baslik: 'Nitrit asitte bozunur: azot oksitleri', denklem: fm('3HNO2 → HNO3 + 2NO↑ + H2O') + ' ;  ' + fm('2NO + O2 → 2NO2'),
          aciklama: sayi(top * 2 / 3 * MOLAR_HACIM) + ' L NO çıkar; havayla temas edince kahverengi, zehirli NO₂\'ye dönüşür. Nitrit ayrıca aminlerle kanserojen nitrozaminler oluşturabilir.', seviye: 3 });
      }
    })();

    // 3r) Derişik H2SO4 ile özel tepkimeler
    (function () {
      var asit = bil.filter(function (x) { return x.kim.id === 'h2so4' && (x.form.w || 0) >= 80; })[0];
      if (!asit) return;
      var nA = asit.m.mol, oranSu = H.W / nA;
      var seker = H.sp.seker || 0;
      if (seker > 0 && oranSu < 6) {
        var x = Math.min(seker, nA / 2);
        ekle(H.sp, 'seker', -x); ekle(H.sp, 'C', 12 * x); H.W += 11 * x; gazEkle('SO2', x * 0.6, x * 0.6); gazEkle('CO2', x * 0.3, x * 0.3); gazEkle('H2O', x * 4, x * 4);
        isiEkle(60 * 11 * x * 0.6, 'şekerin dehidrasyonu');
        R.buhar = true; R.duman.push({ renk: '#dddddd', yog: 0.8 });
        adim({ tip: 'tehlike', baslik: 'Derişik sülfürik asit şekeri kömürleştirir ("karbon yılanı")', denklem: fm('C12H22O11 → 12C + 11H2O') + ' (H₂SO₄ suyu çeker)',
          aciklama: sayi(12 * x * 12.01) + ' g siyah, süngerimsi karbon kütlesi buhar ve gazlarla kabarıp kaptan taşar. Karışım 100 °C\'yi aşar, SO₂ ve CO₂ çıkar. Asidin dehidrate edici gücü cilt ve göz için de aynı şekilde yıkıcıdır.', seviye: 3 });
      }
      var kl = bil.filter(function (x) { return ['nacl', 'kcl', 'cacl2', 'nh4cl'].indexOf(x.kim.id) >= 0 && x.form.tip === 'kati'; });
      if (kl.length && oranSu < 3) {
        var nCl = kl.reduce(function (s, x) { return s + x.m.mol * ((x.kim.havuz.ion && x.kim.havuz.ion.Cl) || 1); }, 0);
        var y = Math.min(nCl, nA);
        ekle(H.ion, 'Cl', -y); gazEkle('HCl', y, y); R.duman.push({ renk: '#f2f2f2', yog: 0.5 });
        adim({ tip: 'tehlike', baslik: 'Derişik sülfürik asit + klorür tuzu → HCl gazı', denklem: fm('NaCl + H2SO4 → NaHSO4 + HCl↑'),
          aciklama: sayi(y * MOLAR_HACIM) + ' L hidrojen klorür gazı çıkar; nemli havada beyaz, boğucu ve aşındırıcı duman yapar.', seviye: 3 });
      }
      if ((H.ion.MnO4 || 0) > 0 && oranSu < 3) {
        adim({ tip: 'tehlike', baslik: 'Permanganat + derişik sülfürik asit → Mn₂O₇', denklem: fm('2KMnO4 + H2SO4 → Mn2O7 + K2SO4 + H2O'),
          aciklama: 'Yeşilimsi, yağımsı mangan heptoksit oluşur: son derece kararsızdır, organik maddeyle temasında ya da hafif ısınmada PATLAR. Asla denenmemelidir.', seviye: 4 });
        R.alev = true;
      }
      var nitr = bil.filter(function (x) { return ['kno3', 'nh4no3'].indexOf(x.kim.id) >= 0; });
      if (nitr.length && oranSu < 3) {
        gazEkle('HNO3', 0, Math.min(nA, nitr[0].m.mol));
        adim({ tip: 'tehlike', baslik: 'Nitrat + derişik sülfürik asit → nitrik asit dumanı', denklem: fm('KNO3 + H2SO4 → KHSO4 + HNO3↑'), aciklama: 'Isıtılınca aşındırıcı nitrik asit buharı ve NO₂ çıkar. Organik maddelerle birlikte şiddetli yanma ve patlayıcı nitro bileşikleri riski vardır.', seviye: 4 });
      }
      var alk = (H.sp.etanol || 0) + (H.sp.metanol || 0) + (H.sp.ipa || 0) + (H.sp.gliserin || 0) + (H.sp.eg || 0);
      if (alk > 0 && oranSu < 6) {
        adim({ tip: 'isi', baslik: 'Derişik sülfürik asit + alkol', denklem: fm('ROH + H2SO4 → ROSO3H + H2O'), aciklama: 'Kuvvetli ısınma, sülfat esterleri ve ısıtıldığında eter/alken buharları (yanıcı) oluşur. Sıçrama ve yangın riski.', seviye: 3 });
      }
    })();

    // 3s) Peroksit bozunması (katalizörler)
    (function () {
      var p = H.sys.H2O2 || 0; if (!(p > 0)) return;
      var hizli = [], yavas = [];
      if ((H.sp.MnO2 || 0) > 0 || MnO2katalizKontrol) hizli.push('MnO₂');
      if ((H.sp.katalaz || 0) > 0) hizli.push('katalaz enzimi (maya)');
      var pk = ph();
      if ((H.ion.I || 0) > 0 && (pk == null || pk >= 5)) hizli.push('iyodür (I⁻)');
      if ((H.sys.Fe3 || 0) > 0 || (H.ion.Fe2 || 0) > 0) yavas.push('demir iyonları (Fenton)');
      if ((H.ion.Cu || 0) > 0) yavas.push('bakır iyonları');
      if ((H.sp.Ag0 || 0) > 0 || (H.sp.Fe0 || 0) > 0 || (H.sp.Cu0 || 0) > 0) yavas.push('metal yüzeyi');
      if (pk != null && pk > 11.5) yavas.push('kuvvetli bazik ortam');
      if (!hizli.length && !yavas.length) return;
      var f = hizli.length ? 1 : 0.3;
      var x = p * f;
      ekle(H.sys, 'H2O2', -x); H.W += x; gazEkle('O2', x / 2, x / 2); isiEkle(98.2 * x, 'H₂O₂ bozunması');
      var kopuk = (H.sp.deterjan || 0) > 0 || (H.ion.DS || 0) > 0;
      if (kopuk) R.kopuk = true;
      if ((H.ion.I || 0) > 0 && hizli.indexOf('iyodür (I⁻)') >= 0) ekle(H.sp, 'I2', Math.min(H.ion.I * 0.02, x * 0.01));
      adim({ tip: 'gaz', baslik: 'Hidrojen peroksit katalitik olarak bozunur' + (kopuk ? ' — "fil diş macunu"' : ''), denklem: fm('2H2O2 → 2H2O + O2↑'),
        aciklama: 'Katalizör: ' + hizli.concat(yavas).join(', ') + '. ' + sayi(x / 2 * MOLAR_HACIM) + ' L oksijen ' + (hizli.length ? 'saniyeler içinde' : 'zamanla (dakikalar-saatler)') + ' çıkar; ' + sayi(98.2 * x) + ' kJ ısı açığa çıkar.' +
          (kopuk ? ' Deterjan gazı hapsederek büyük bir köpük sütunu oluşturur.' : '') + ' %30\'luk ve üzeri peroksitle bu tepkime kaynama, buhar patlaması ve kabın parçalanmasıyla sonuçlanabilir.', seviye: (x / 2 * MOLAR_HACIM > 5 || (bil.some(function (b) { return b.kim.id === 'h2o2' && (b.form.w || 0) >= 30; }))) ? 3 : 1 });
    })();

    // 3t) Perasetik asit (peroksit + asetik asit) — denge
    (function () {
      var a = H.sys.Ac || 0, p = H.sys.H2O2 || 0; if (!(a > 0 && p > 0) || !(H.V > 0)) return;
      var cA = a / H.V, cP = p / H.V, cW = Math.max(5, H.W / H.V), K = 2.5;
      // K = x*cW / ((cA-x)(cP-x))  → yaklaşık çözüm
      var lo = 0, hi = Math.min(cA, cP);
      for (var it = 0; it < 50; it++) { var m = (lo + hi) / 2; if (m * cW / ((cA - m) * (cP - m)) < K) lo = m; else hi = m; }
      var x = lo * H.V;
      if (x > 1e-6) {
        ekle(H.sp, 'PAA', x);
        adim({ tip: 'tehlike', baslik: 'Sirke + hidrojen peroksit → perasetik asit (denge)', denklem: fm('CH3COOH + H2O2 ⇌ CH3COOOH + H2O'),
          aciklama: 'Denge (saatler-günler içinde) yaklaşık ' + sayi(x * 76.05) + ' g perasetik asit içerir. Perasetik asit güçlü bir dezenfektandır ama göz, cilt ve solunum yollarını yakar; keskin kokuludur. Bu iki ürün aynı yüzeye arka arkaya uygulanabilir ama aynı şişede karıştırılıp saklanmamalıdır.', seviye: 2 });
      }
    })();

    // 3u) Sabunlaşma (yağ + kuvvetli baz)
    (function () {
      var y = H.sp.yag || 0; if (!(y > 0) || !(H.V > 0)) return;
      var pb = ph(); if (pb == null || pb < 12) return;
      var lo = 0, hi = y;
      function dene(x) { var c = kopya(H); ekle(c.sys, 'Fat', 3 * x); return pHcoz(c); }
      if (dene(hi) > 11) lo = hi; else for (var it = 0; it < 40; it++) { var m = (lo + hi) / 2; if (dene(m) > 11) lo = m; else hi = m; }
      var x = lo; if (!(x > 1e-9)) return;
      ekle(H.sp, 'yag', -x); ekle(H.sys, 'Fat', 3 * x); ekle(H.sp, 'gliserin', x); isiEkle(20 * x, 'sabunlaşma');
      adim({ tip: 'bilgi', baslik: 'Sabunlaşma: yağ + kuvvetli baz → sabun + gliserin', denklem: fm('Trigliserit + 3NaOH → 3RCOONa + C3H5(OH)3'),
        aciklama: sayi(x * 885) + ' g yağ sabuna dönüşebilir (yavaş; ısıtıp karıştırınca saatler sürer). Ev yapımı sabunun ilkesidir; kostik soda çözeltisi cildi ve gözü ağır yaktığı için gözlük ve eldiven şarttır.', seviye: 1 });
    })();

    /* 4) Kompleksleşme (amonyak) */
    (function () {
      if (!(H.V > 0)) return;
      var pa = ph(); if (pa == null || pa < 9) return;
      [['Cu', 'CuAm', 4, 'tetraaminbakır(II)', 'koyu lacivert'], ['Ag', 'AgAm', 2, 'diaminsgümüş(I)', 'renksiz'], ['Zn', 'ZnAm', 4, 'tetraaminçinko(II)', 'renksiz']].forEach(function (r) {
        var m = H.ion[r[0]] || 0, n = H.sys.NH4 || 0; if (!(m > 0 && n > r[2] * m * 1.2)) return;
        ekle(H.ion, r[0], -m); ekle(H.ion, r[1], m); ekle(H.sys, 'NH4', -r[2] * m);
        adim({ tip: 'renk', baslik: r[3] + ' kompleksi oluşur', denklem: fm(r[0] + '^' + (r[2] === 4 ? '2' : '') + '+ + ' + r[2] + 'NH3 → [' + r[0] + '(NH3)' + r[2] + ']^' + (r[2] === 4 ? '2' : '') + '+'),
          aciklama: (r[0] === 'Cu' ? 'Önce açık mavi Cu(OH)₂ çöker, fazla amonyakta çözünerek göz alıcı koyu lacivert bir çözelti verir.' : r[0] === 'Ag' ? 'Gümüş çökeltileri (AgCl, Ag₂O) amonyakta çözünür. UYARI: amonyaklı gümüş çözeltileri bekletilirse kuruyunca çarpmaya duyarlı, patlayıcı gümüş nitrür ("fulminating silver") oluşturabilir; hazırlanır hazırlanmaz kullanılıp atılmalıdır.' : 'Çinko hidroksit fazla amonyakta çözünür.'),
          seviye: r[0] === 'Ag' ? 3 : 0 });
      });
    })();

    /* 5) Uçucu türler ve gaz çıkışı */
    (function () {
      if (!(H.V > 0)) return;
      // Klor dengesi: HOCl + H+ + Cl- ⇌ Cl2 + H2O  (K = 1/4,2e-4)
      var KCL = 1 / 4.2e-4, clTop = 0;
      for (var i = 0; i < 80; i++) {
        var oc = H.sys.OCl || 0, cl = H.ion.Cl || 0; if (!(oc > 1e-12 && cl > 1e-12)) break;
        var pc = ph(); var h = Math.pow(10, -pc);
        var a0 = alfalar(SYS.OCl, h)[0];
        var r = KCL * h * (cl / H.V); // [Cl2]/[HOCl]
        var fr = r * a0 / (1 + r * a0);
        if (fr < 1e-4) break;
        var y = Math.min(oc, cl) * fr * 0.5; if (!(y > 1e-12)) break;
        ekle(H.sys, 'OCl', -y); ekle(H.ion, 'Cl', -y); clTop += y;
        if (y < oc * 1e-5) break;
      }
      if (clTop > 1e-9) {
        gazEkle('Cl2', clTop, clTop); R.duman.push({ renk: '#c9db3c', yog: Math.min(1, clTop * 30) });
        isiEkle(-25 * clTop, 'klorun gaz fazına geçmesi');
        var lit = clTop * MOLAR_HACIM;
        adim({ tip: 'tehlike', baslik: 'Hipoklorit + asit: KLOR GAZI çıkar', denklem: fm('OCl^- + Cl^- + 2H^+ → Cl2↑ + H2O'),
          aciklama: sayi(clTop) + ' mol (' + sayi(lit) + ' L, ' + sayi(clTop * 70.9) + ' g) sarı-yeşil, keskin kokulu klor gazı. Klor gözleri, burnu, boğazı ve akciğerleri yakar; yüksek derişimde akciğer ödemi ve ölüme yol açar. Çamaşır suyu asla tuz ruhu, kireç çözücü, sirke, limon tuzu ya da asidik tuvalet temizleyicileriyle karıştırılmaz.', seviye: 4 });
      }

      // CO2: doygunluğun (0,034 M) üzerindeki kısım hemen köpürür
      var co2 = 0;
      for (var j = 0; j < 60; j++) {
        var n = H.sys.CO3 || 0; if (!(n > 0)) break;
        var pp = ph(); var a = alfalar(SYS.CO3, Math.pow(10, -pp))[0];
        var cH2CO3 = a * n / H.V;
        if (cH2CO3 <= 0.034 * 1.0001) break;
        var y2 = (cH2CO3 - 0.034) * H.V; ekle(H.sys, 'CO3', -y2); co2 += y2;
        if (y2 < 1e-10) break;
      }
      if (co2 > 1e-9) {
        gazEkle('CO2', co2, co2); isiEkle(-19.4 * co2, 'CO₂\'nin çözeltiden ayrılması');
        var buyuk = co2 * MOLAR_HACIM;
        adim({ tip: 'gaz', baslik: 'Karbonat asitle tepkimeye girer: karbondioksit köpürmesi', denklem: fm('HCO3^- + H^+ → H2O + CO2↑') + ' ;  ' + fm('CO3^2- + 2H^+ → H2O + CO2↑'),
          aciklama: sayi(buyuk) + ' L CO₂ hızla köpürür. CO₂ zehirli değildir ama havadan ağırdır; kapalı ve küçük yerlerde oksijeni yerinden ederek boğulmaya yol açabilir. Kapalı şişede yapılırsa şişe patlar.', seviye: buyuk > 20 ? 2 : 1 });
      }

      // Uçucu zayıf asitler/bazlar: potansiyel (kötü senaryo) ve anlık
      [['S', 'H2S', 0, 0.10, 'Sülfür + asit: hidrojen sülfür', fm('S^2- + 2H^+ → H2S↑'), 'Çürük yumurta kokulu, son derece zehirli gaz. 100 ppm üzerinde koku alma duyusunu felç eder, bu yüzden "kokmuyor" demek güvenli olduğu anlamına gelmez; 700 ppm üzeri birkaç nefeste öldürebilir.', 4],
       ['CN', 'HCN', 0, 9.0, 'Siyanür + asit: HİDROJEN SİYANÜR', fm('CN^- + H^+ → HCN↑'), 'Hücresel solunumu durduran, çok hızlı etkili ölümcül gaz. Siyanür tuzları asla asitlerle aynı yerde bulunmamalıdır.', 4],
       ['SO3', 'SO2', 0, 1.23, 'Sülfit/bisülfit + asit: kükürt dioksit', fm('HSO3^- + H^+ → H2O + SO2↑'), 'Keskin, boğucu kokulu gaz; astımlılarda düşük derişimde bile ağır nefes darlığı (bronkospazm) yapar.', 3]].forEach(function (r) {
        var n = H.sys[r[0]] || 0; if (!(n > 0)) return;
        var pp = ph(); var a = alfalar(SYS[r[0]], Math.pow(10, -pp))[0];
        var c = a * n / H.V; if (c < 1e-6) return;
        var anlik = Math.max(0, c - r[3]) * H.V;
        if (anlik > 0) ekle(H.sys, r[0], -anlik);
        var pot = a * n;
        gazEkle(r[1], anlik, pot);
        var lit = pot * MOLAR_HACIM;
        var seviye = r[7];
        if (bilesenler.length === 1 || pot < 1e-5) seviye = Math.min(seviye, 2);
        if (pot > 1e-6 && (anlik > 0 || p0 == null || Math.abs(pp - (p0 || 7)) > 0.5 || a > 0.3)) adim({ tip: seviye >= 3 ? 'tehlike' : 'gaz', baslik: r[4], denklem: r[5],
          aciklama: 'Çözeltideki ' + GAZ[r[1]].f.replace(/(\d)/g, function (d) { return ALT[d]; }) + ' miktarı: ' + sayi(pot) + ' mol (' + sayi(lit) + ' L)' + (anlik > 0 ? ', bunun ' + sayi(anlik * MOLAR_HACIM) + ' L\'si hemen kabarcıklarla çıkar' : '; zamanla buharlaşır') + '. ' + r[6], seviye: seviye });
      });
      // Amonyak buharı
      var nN = H.sys.NH4 || 0;
      if (nN > 0) {
        var pn = ph(); var aN = alfalar(SYS.NH4, Math.pow(10, -pn))[1];
        var cN = aN * nN / H.V; var pAtm = cN / 59;
        if (pAtm > 1e-5) {
          gazEkle('NH3', 0, aN * nN);
          R.gazlar.NH3.bas = pAtm * 1e6;
          var amonyakEkli = bil.some(function (b) { return b.kim.id === 'nh3'; });
          if (amonyakEkli) R.gazlar.NH3.icsel = true;
          if (!amonyakEkli || pAtm > 0.02) adim({ icsel: amonyakEkli, tip: 'gaz', baslik: (amonyakEkli ? 'Amonyak buharı' : 'Amonyum tuzu + baz → amonyak gazı'), denklem: fm('NH4^+ + OH^- → NH3↑ + H2O'),
            aciklama: 'Sıvı yüzeyindeki amonyak buhar basıncı ≈ ' + sayi(pAtm * 1e6) + ' ppm. Keskin, göz yaşartıcı koku; yüksek derişimde solunum yollarını yakar.', seviye: pAtm > 0.01 ? 2 : 1 });
        }
      }
    })();

    /* 6) Çökelme (Ksp) */
    if (H.V > 0) cokeltiDongusu(H, R.cokeltiler);
    // Çökelti adımları (ihmal edilebilir miktarları ele)
    R.cokeltiler = R.cokeltiler.filter(function (c) { return c.g >= 1e-3; });
    R.cokeltiler.forEach(function (c) {
      var kendi = bil.some(function (b) { return b.kim.formul && b.kim.formul.replace(/·.*$/, '') === c.f; });
      c.kendi = kendi;
      adim({ tip: 'cokelti', baslik: kendi ? c.ad + ' büyük ölçüde çözünmeden kalır' : c.ad + ' çöker', denklem: fm(c.f) + '↓',
        aciklama: sayi(c.g) + ' g ' + (kendi ? 'katı dipte kalır / askıda durur (' + c.not + ').' : c.not + ' çökelti oluşur.') + (/^(Pb|Ba|Hg)/.test(c.f) ? ' Ağır metal bileşiğidir: toksik atık olarak ayrı toplanmalıdır.' : ''), seviye: /^(Pb|Hg)/.test(c.f) ? 2 : 0 });
    });
    }

    /* 7) Son durum */
    var pS = ph();
    R.pH = pS;
    var E1 = 0;
    if (pS != null) E1 = entalpiDurumu(H, pS);
    R.E1 = E1;
    var qAB = R.kuru ? 0 : E0 - E1;
    if (Math.abs(qAB) > 0.05) isiEkle(qAB, qAB > 0 ? 'nötürleşme / proton aktarımı' : 'proton aktarımı (ısı alan)');
    if (qAB > 1) {
      adim({ tip: 'isi', baslik: 'Asit-baz nötürleşmesi', denklem: fm('H3O^+ + OH^- → 2H2O') + '  (ΔH ≈ −55,8 kJ/mol)',
        aciklama: 'Proton aktarımıyla yaklaşık ' + sayi(qAB) + ' kJ ısı açığa çıkar. Oluşan tuz çözeltide iyonlar hâlinde kalır.', seviye: qAB > 30 ? 2 : 1 });
    }

    // Sıcaklık
    var Cp = Math.max(R.Cp, 1);
    var dT = R.isiKJ * 1000 / Cp;
    var T = T0 + dT;
    R.T = T; R.dT = dT;
    if (T >= 100 && H.W > 0) {
      R.buhar = true;
      // kaynamaya giden ısı: buharlaşma
      var fazla = (T - 100) * Cp / 1000; var buharMol = Math.min(H.W, fazla / 40.7);
      R.buharMol = buharMol; R.T = 100 + Math.max(0, (fazla - buharMol * 40.7) * 1000 / Cp);
      if (H.W > buharMol * 1.5) R.T = Math.min(R.T, 105);
    }
    R.havuz = H;
    R.Cp = Cp;

    // Renk, indikatör
    renkHesapla(R, H, pS);

    // Organik katmanlar (tepkimeyle tükenen kısım düşülür)
    orgKatman.forEach(function (o) {
      var sp = o.kim.havuz && o.kim.havuz.sp && Object.keys(o.kim.havuz.sp)[0];
      if (sp && o.n0 > 0) o.hacim *= Math.max(0, Math.min(1, (H.sp[sp] || 0) / o.n0));
    });
    R.katmanlar = orgKatman.filter(function (o) { return o.hacim > 1e-6; });

    /* 8) Etiket temelli tehlike kuralları */
    var KURAL = (root.KIMYA_VERI && root.KIMYA_VERI.kurallar) || [];
    KURAL.forEach(function (k) {
      try {
        var sonuc = k.kosul(bil, H, R);
        if (sonuc) {
          var o = typeof sonuc === 'object' ? sonuc : {};
          adim({ tip: 'tehlike', baslik: o.baslik || k.baslik, denklem: o.denklem || k.denklem || '', aciklama: o.aciklama || k.aciklama, seviye: o.seviye != null ? o.seviye : k.seviye, kural: true, icsel: !!k.icsel });
          if (k.alev) R.alev = true;
        }
      } catch (e) { /* kural hatası */ }
    });

    /* 9) Tekil taban çizgisi: her madde tek başına ne yapardı? */
    var tekGaz = {}, tekBaslik = {};
    if (!secenek.tekil && bilesenler.length > 1) {
      bilesenler.forEach(function (b) {
        var rr = karistir([b], { tekil: true, odaM3: odaM3, T0: T0 });
        Object.keys(rr.gazlar).forEach(function (k) { tekGaz[k] = (tekGaz[k] || 0) + rr.gazlar[k].pot; });
        rr.adimlar.forEach(function (a) { tekBaslik[a.baslik] = Math.max(tekBaslik[a.baslik] || 0, a.seviye); });
      });
      R.adimlar.forEach(function (a) { if (tekBaslik[a.baslik] != null && tekBaslik[a.baslik] >= a.seviye) a.icsel = true; });
    }

    /* 10) Gaz → oda derişimi, risk */
    var odaL = odaM3 * 1000;
    Object.keys(R.gazlar).forEach(function (id) {
      var g = R.gazlar[id], G = GAZ[id]; if (!G) return;
      g.L = g.pot * MOLAR_HACIM; g.Lanlik = g.anlik * MOLAR_HACIM; g.g = g.pot * G.mm;
      g.ppm = g.pot * G.kacis * MOLAR_HACIM / odaL * 1e6;
      g.seviye = gazSeviye(G, g.ppm);
      var fark = Math.max(0, g.pot - (tekGaz[id] || 0));
      g.ppmKarisim = fark * G.kacis * MOLAR_HACIM / odaL * 1e6;
      g.seviyeKarisim = gazSeviye(G, g.ppmKarisim);
    });

    var maxS = 0;
    R.adimlar.forEach(function (a) { if (!a.icsel && a.seviye > maxS) maxS = a.seviye; });
    Object.keys(R.gazlar).forEach(function (id) { var g = R.gazlar[id]; var sv = g.seviyeKarisim != null ? g.seviyeKarisim : g.seviye; if (!g.icsel && sv > maxS) maxS = sv; });
    if (R.T > 60) maxS = Math.max(maxS, 2);
    if (R.T >= 95) maxS = Math.max(maxS, 3);
    R.karisimRisk = maxS;

    var icsel = 0;
    bil.forEach(function (x) { var r = x.form.risk != null ? x.form.risk : x.kim.risk || 0; if (r > icsel) icsel = r; });
    var asindirici = pS != null && (pS < 2 || pS > 11.5) ? 3 : (pS != null && (pS < 3 || pS > 10.5) ? 2 : 0);
    R.icselRisk = icsel;
    R.genelRisk = Math.max(maxS, Math.min(icsel, 4), asindirici);
    R.asindirici = asindirici;
    R.tepkimeVar = R.adimlar.some(function (a) { return a.tip !== 'bilgi' || a.seviye > 0; });
    R.ozet = ozetYaz(R);
    R.hacimL = H.V + orgKatman.reduce(function (s, o) { return s + o.hacim; }, 0);
    return R;
  }


  /** Ksp'ye göre çökelme döngüsü: H havuzunu değiştirir, çökeltileri liste'ye ekler. */
  function cokeltiDongusu(H, liste) {
    for (var dongu = 0; dongu < 12; dongu++) {
      var pp = pHcoz(H); if (pp == null) return;
      var enIyi = null, enLog = 0;
      KSP.forEach(function (k) {
        var cK = serbest(H, k.k, pp), cX = serbest(H, k.x, pp);
        if (!(cK > 0 && cX > 0)) return;
        var lq = k.a * Math.log10(cK) + k.b * Math.log10(cX) - Math.log10(k.ksp);
        if (lq > 0.02 && lq > enLog) { enLog = lq; enIyi = k; }
      });
      if (!enIyi) return;
      var k = enIyi;
      var maxK = typeof k.k === 'string' ? H.ion[k.k] : H.sys[k.k.s];
      var maxX = k.x === 'OH' ? Infinity : (typeof k.x === 'string' ? H.ion[k.x] : H.sys[k.x.s]);
      var smax = Math.min(maxK / k.a, maxX / k.b);
      var cikar = function (c, s) {
        if (typeof k.k === 'string') ekle(c.ion, k.k, -k.a * s); else ekle(c.sys, k.k.s, -k.a * s);
        if (k.x !== 'OH') { if (typeof k.x === 'string') ekle(c.ion, k.x, -k.b * s); else ekle(c.sys, k.x.s, -k.b * s); }
      };
      var lQ = function (s) {
        var c = kopya(H); cikar(c, s); var p = pHcoz(c);
        var a = serbest(c, k.k, p), b = serbest(c, k.x, p);
        if (!(a > 0 && b > 0)) return -99;
        return k.a * Math.log10(a) + k.b * Math.log10(b) - Math.log10(k.ksp);
      };
      var lo = 0, hi = smax * 0.999999;
      if (lQ(hi) > 0) lo = hi;
      else for (var it = 0; it < 50; it++) { var m = (lo + hi) / 2; if (lQ(m) > 0) lo = m; else hi = m; }
      var s = lo; if (!(s > 1e-12)) return;
      cikar(H, s);
      if (liste) {
        var mm = cokeltiMM(k.f);
        var var0 = liste.filter(function (c) { return c.f === k.f; })[0];
        if (var0) { var0.mol += s; var0.g += s * mm; }
        else liste.push({ f: k.f, ad: k.ad, mol: s, g: s * mm, renk: k.renk, not: k.not });
      }
    }
  }

  function gazSeviye(G, ppm) {
    if (!(ppm > 0)) return 0;
    if (G.oksijen) return ppm > 15000 ? 2 : (ppm > 2000 ? 1 : 0);
    if (G.lel && !G.idlh) return ppm > G.lel ? 4 : ppm > G.lel * 0.1 ? 3 : ppm > G.lel * 0.01 ? 2 : 1;
    if (G.idlh && ppm > G.idlh) return 4;
    if (G.stel && ppm > G.stel) return 3;
    if (G.twa && ppm > G.twa) return 2;
    if (G.twa && ppm > G.twa * 0.1) return 1;
    return 0;
  }

  function cokeltiMM(f) {
    return formulKutle(f.replace(/\(sabun\)/g, '(C18H35O2)')) || 100;
  }

  var ATOM = { H: 1.008, He: 4.003, Li: 6.94, Be: 9.012, B: 10.81, C: 12.011, N: 14.007, O: 15.999, F: 18.998, Ne: 20.18, Na: 22.99, Mg: 24.305, Al: 26.982, Si: 28.085, P: 30.974, S: 32.06, Cl: 35.45, Ar: 39.95, K: 39.098, Ca: 40.078, Ti: 47.867, Cr: 51.996, Mn: 54.938, Fe: 55.845, Co: 58.933, Ni: 58.693, Cu: 63.546, Zn: 65.38, Br: 79.904, Ag: 107.87, I: 126.90, Ba: 137.33, Hg: 200.59, Pb: 207.2, Sn: 118.71, Sr: 87.62 };
  /** Formülü element sayılarına ayırır: 'CuSO4·5H2O' → {Cu:1,S:1,O:9,H:10} */
  function formulCoz(f) {
    if (!f) return null;
    var parca = f.split(/[·.]/), top = {};
    for (var p = 0; p < parca.length; p++) {
      var s = parca[p], kat = 1, m = s.match(/^(\d+)(.*)$/);
      if (m) { kat = +m[1]; s = m[2]; }
      var r = tekCoz(s); if (!r) return null;
      for (var k in r) top[k] = (top[k] || 0) + r[k] * kat;
    }
    return top;
  }
  function tekCoz(s) {
    var yigin = [{}], i = 0;
    while (i < s.length) {
      var c = s[i];
      if (c === '(' || c === '[') { yigin.push({}); i++; continue; }
      if (c === ')' || c === ']') {
        i++; var n = ''; while (i < s.length && /\d/.test(s[i])) n += s[i++];
        var ust = yigin.pop(), kat = n ? +n : 1, hedef = yigin[yigin.length - 1];
        for (var k in ust) hedef[k] = (hedef[k] || 0) + ust[k] * kat; continue;
      }
      var m = s.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
      if (!m) return null;
      if (!ATOM[m[1]]) return null;
      var t = yigin[yigin.length - 1]; t[m[1]] = (t[m[1]] || 0) + (m[2] ? +m[2] : 1);
      i += m[0].length;
    }
    return yigin.length === 1 ? yigin[0] : null;
  }
  function formulKutle(f) {
    var r = formulCoz(f); if (!r) return null;
    var t = 0; for (var k in r) t += ATOM[k] * r[k]; return t;
  }

  /* ---------- Renk ---------- */
  function hex2rgb(h) { h = h.replace('#', ''); return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)]; }
  function rgb2hex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function indikatorRengi(tur, pH) {
    var tab = {
      fenolftalein: [[-5, '#f7fbff', 0.02], [8.2, '#f7fbff', 0.02], [9.0, '#f4a6d0', 0.6], [10, '#d6247e', 0.95], [13, '#e04090', 0.6], [14.5, '#f7fbff', 0.1]],
      universal: [[-5, '#c0182b', 0.9], [2, '#e2301f', 0.9], [4, '#f28c1e', 0.9], [5.5, '#f5d21b', 0.9], [7, '#4caf50', 0.9], [8.5, '#2a8f8f', 0.9], [10, '#2457b5', 0.9], [12, '#4a2c91', 0.9], [14.5, '#3a1f6e', 0.95]],
      lahana: [[-5, '#d3123a', 0.85], [2, '#e0245c', 0.85], [4, '#b83a8f', 0.8], [6, '#7b4ea8', 0.8], [7, '#5a5bb3', 0.8], [8, '#3d6fc0', 0.8], [9.5, '#2a9d8f', 0.8], [11, '#5cb85c', 0.85], [13, '#d6c22a', 0.9], [14.5, '#e0b21a', 0.9]],
      turnusol: [[-5, '#d33a3a', 0.8], [4.5, '#d33a3a', 0.8], [8.3, '#3f5fd0', 0.8], [14.5, '#3f5fd0', 0.8]],
      metiloranj: [[-5, '#d8282a', 0.85], [3.1, '#d8282a', 0.85], [4.4, '#f2b01e', 0.85], [14.5, '#f2b01e', 0.85]],
      btb: [[-5, '#e8d21f', 0.8], [6.0, '#e8d21f', 0.8], [7.0, '#3f9f63', 0.8], [7.6, '#2c5fc0', 0.85], [14.5, '#2c5fc0', 0.85]]
    }[tur];
    if (!tab) return null;
    for (var i = 1; i < tab.length; i++) {
      if (pH <= tab[i][0]) {
        var a = tab[i - 1], b = tab[i], t = (pH - a[0]) / (b[0] - a[0]);
        var ca = hex2rgb(a[1]), cb = hex2rgb(b[1]);
        return { renk: rgb2hex([0, 1, 2].map(function (j) { return ca[j] + (cb[j] - ca[j]) * t; })), yog: a[2] + (b[2] - a[2]) * t };
      }
    }
    var s = tab[tab.length - 1]; return { renk: s[1], yog: s[2] };
  }

  function renkHesapla(R, H, pH) {
    var V = H.V || 0.001, list = [];
    function ek(renk, c, olcek) { if (c > 0) list.push({ renk: renk, w: Math.min(1, c * olcek) }); }
    var cu = (H.ion.Cu || 0) / V; ek('#3d93d6', cu, 4);
    ek('#1b2fa8', (H.ion.CuAm || 0) / V, 15);
    ek('#c58a1d', (H.sys.Fe3 || 0) / V, 6);
    ek('#a9cf8f', (H.ion.Fe2 || 0) / V, 2);
    ek('#8a1fa0', (H.ion.MnO4 || 0) / V, 300);
    ek('#f2a7b8', (H.ion.Mn || 0) / V, 0.3);
    ek('#e8791a', (H.ion.Cr2O7 || 0) / V, 30);
    var i2 = (H.sp.I2 || 0) / V;
    if (i2 > 0) {
      if ((H.sp.nisasta || 0) > 0) { ek('#141b4a', i2, 500); R.bilgi.push('İyot–nişasta kompleksi: koyu mavi-siyah renk.'); }
      else ek('#9a4e17', i2, 60);
    }
    ek('#e6e8a0', (H.sys.OCl || 0) / V, 0.5);
    if ((H.sp.MnO2 || 0) > 0) R.kirlilik += 0.8;
    if ((H.sp.C || 0) > 0) R.kirlilik += 1;
    if ((H.sp.S || 0) > 0) ek('#f1ecc0', (H.sp.S || 0) / V, 20);
    // indikatörler
    var ind = ['fenolftalein', 'universal', 'lahana', 'turnusol', 'metiloranj', 'btb'];
    ind.forEach(function (t) {
      if ((H.sp[t] || 0) > 0 && pH != null) {
        var r = indikatorRengi(t, pH); if (r) { list.push({ renk: r.renk, w: r.yog }); R.indikator = { tur: t, renk: r.renk, pH: pH }; }
      }
    });
    // Bileşenlerin kendi renkleri (koyu sıvılar)
    var temel = [220, 236, 246];
    if (!list.length) { R.sivisRenk = rgb2hex(temel); R.sivisOpak = 0.35; return; }
    var top = 0, c = [0, 0, 0];
    list.forEach(function (x) { var r = hex2rgb(x.renk); top += x.w; for (var j = 0; j < 3; j++) c[j] += r[j] * x.w; });
    var opak = Math.min(0.95, 0.35 + top * 0.6);
    var t = Math.min(1, top);
    var mix = [0, 1, 2].map(function (j) { return temel[j] * (1 - t) + (c[j] / top) * t; });
    R.sivisRenk = rgb2hex(mix); R.sivisOpak = opak;
  }

  /* ---------- Özet metin ---------- */
  var SEVIYE_AD = ['Belirgin tepkime yok', 'Düşük', 'Orta', 'Yüksek', 'Çok yüksek / hayati tehlike'];
  function ozetYaz(R) {
    var t = [];
    var tehlike = R.adimlar.filter(function (a) { return a.seviye >= 3; });
    if (!R.adimlar.length && !Object.keys(R.gazlar).length && !R.cokeltiler.length) {
      t.push('Bu maddeler arasında belirgin bir kimyasal tepkime beklenmez; karışım yalnızca seyrelir ya da fiziksel olarak karışır.');
    } else {
      R.adimlar.slice(0, 4).forEach(function (a) { t.push(a.baslik + '.'); });
    }
    if (R.pH != null) t.push('Son pH ≈ ' + sayi(R.pH, 1) + (R.pH < 2 ? ' (kuvvetli asidik, aşındırıcı)' : R.pH > 12 ? ' (kuvvetli bazik, aşındırıcı)' : R.pH < 5 ? ' (asidik)' : R.pH > 9 ? ' (bazik)' : ' (yaklaşık nötr)') + '.');
    if (Math.abs(R.dT) >= 1) t.push('Sıcaklık ' + (R.dT > 0 ? 'artışı' : 'düşüşü') + ' ≈ ' + sayi(Math.abs(R.dT), 0) + ' °C' + (R.buhar ? ' — kaynama ve sıçrama!' : '') + '.');
    return t.join(' ');
  }

  /* ---------- Titrasyon ve oran tarama yardımcıları ---------- */
  function tara(idA, formA, idB, formB, toplam, adim, secenek) {
    var KIM = root.KIMYA_VERI.kimyasallar;
    var sonuc = [];
    for (var i = 0; i <= adim; i++) {
      var f = i / adim;
      var r = karistir([{ id: idA, form: formA, miktar: toplam * (1 - f) }, { id: idB, form: formB, miktar: toplam * f }], secenek);
      var gazTop = 0, zehir = 0;
      Object.keys(r.gazlar).forEach(function (k) { gazTop += r.gazlar[k].pot; if (k !== 'CO2' && k !== 'O2' && k !== 'H2O') zehir += r.gazlar[k].pot; });
      sonuc.push({ f: f, pH: r.pH, T: r.T, gaz: gazTop * MOLAR_HACIM, zehir: zehir * MOLAR_HACIM, risk: r.genelRisk, krisk: r.karisimRisk, cokelti: r.cokeltiler.reduce(function (s, c) { return s + c.g; }, 0) });
    }
    return sonuc;
  }
  function titre(idA, formA, hacimA, idB, formB, maxB, adim) {
    var out = [];
    for (var i = 0; i <= adim; i++) {
      var v = maxB * i / adim;
      var r = karistir([{ id: idA, form: formA, miktar: hacimA }, { id: idB, form: formB, miktar: v }], { hizli: true });
      out.push({ v: v, pH: r.pH, T: r.T });
    }
    return out;
  }

  var API = {
    karistir: karistir, pHcoz: pHcoz, alfalar: alfalar, SYS: SYS, ION: ION, KSP: KSP, GAZ: GAZ,
    fm: fm, sayi: sayi, formulCoz: formulCoz, formulKutle: formulKutle, ATOM: ATOM, indikatorRengi: indikatorRengi,
    SEVIYE_AD: SEVIYE_AD, tara: tara, titre: titre, MOLAR_HACIM: MOLAR_HACIM, gazSeviye: gazSeviye
  };
  root.KimyaMotor = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
})(typeof window !== 'undefined' ? window : globalThis);
