/* Ortak yardımcılar, fiziksel sabitler ve element erişimi */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  AOS.CONST = {
    u_MeV: 931.49410242,        // 1 u = 931.494 MeV/c²
    m_p: 1.007276466621,        // proton kütlesi (u)
    m_n: 1.00866491595,         // nötron kütlesi (u)
    m_e: 0.000548579909065,     // elektron kütlesi (u)
    m_H: 1.00782503207,         // ¹H atom kütlesi (u)
    m_e_kg: 9.1093837015e-31,
    u_kg: 1.66053906660e-27,
    a0_pm: 52.917721090,        // Bohr yarıçapı (pm)
    Ry_eV: 13.605693122994,     // Rydberg enerjisi (eV)
    R_inf: 10973731.568160,     // Rydberg sabiti (1/m)
    eV_kJmol: 96.485332,        // 1 eV = 96.485 kJ/mol
    cm1_eV: 1.239841984e-4,     // 1 cm⁻¹ = 1.2398e-4 eV
    hc_eVnm: 1239.841984,       // h·c (eV·nm)
    debye_eA: 4.80320471,       // 1 e·Å = 4.8032 D
    NA: 6.02214076e23
  };

  AOS.SUPERSCRIPT = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '−': '⁻' };
  AOS.SUBSCRIPT = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋' };
  AOS.sup = function (s) { return String(s).split('').map(function (c) { return AOS.SUPERSCRIPT[c] || c; }).join(''); };
  AOS.sub = function (s) { return String(s).split('').map(function (c) { return AOS.SUBSCRIPT[c] || c; }).join(''); };

  /** Yük gösterimi: +2 -> "²⁺", -1 -> "⁻" */
  AOS.chargeSup = function (q) {
    if (!q) return '';
    var n = Math.abs(q);
    return AOS.sup((n > 1 ? n : '') + (q > 0 ? '+' : '-'));
  };
  /** HTML yük gösterimi */
  AOS.chargeHtml = function (q) {
    if (!q) return '';
    var n = Math.abs(q);
    return '<sup>' + (n > 1 ? n : '') + (q > 0 ? '+' : '−') + '</sup>';
  };

  AOS.fmt = function (x, d) {
    if (x === null || x === undefined || (typeof x === 'number' && !isFinite(x))) return '—';
    if (d === undefined) d = 2;
    return Number(x).toLocaleString('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d });
  };
  /** Bilimsel gösterim (tr) */
  AOS.sci = function (x, d) {
    if (x === null || x === undefined || !isFinite(x)) return '—';
    if (x === 0) return '0';
    if (d === undefined) d = 3;
    var e = Math.floor(Math.log10(Math.abs(x)));
    if (e >= -2 && e < 5) return AOS.fmt(x, Math.max(0, d - 1 - Math.max(e, 0)));
    var m = x / Math.pow(10, e);
    return AOS.fmt(m, d - 1) + '×10' + AOS.sup(String(e).replace('-', '−'));
  };

  AOS.clamp = function (x, a, b) { return Math.max(a, Math.min(b, x)); };
  AOS.esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };

  /** Element tablosu (iki parçadan birleştirilir) */
  AOS.initElements = function () {
    if (AOS.ELEMENTS && AOS.ELEMENTS.length) return AOS.ELEMENTS;
    AOS.ELEMENTS = (AOS.ELEMENTS_A || []).concat(AOS.ELEMENTS_B || []);
    AOS.BY_SYM = {};
    AOS.ELEMENTS.forEach(function (e) { AOS.BY_SYM[e.sym] = e; });
    return AOS.ELEMENTS;
  };
  AOS.el = function (z) { AOS.initElements(); return AOS.ELEMENTS[z - 1] || null; };
  AOS.elSym = function (sym) { AOS.initElements(); return AOS.BY_SYM[sym] || null; };

  AOS.CATEGORY = {
    'alkali': { tr: 'Alkali metal', color: '#ff6b6b' },
    'alkaline-earth': { tr: 'Toprak alkali metal', color: '#ffa94d' },
    'transition': { tr: 'Geçiş metali', color: '#ffd43b' },
    'post-transition': { tr: 'Zayıf metal (geçiş sonrası)', color: '#8ce99a' },
    'metalloid': { tr: 'Yarı metal (metaloid)', color: '#38d9a9' },
    'nonmetal': { tr: 'Ametal', color: '#4dabf7' },
    'halogen': { tr: 'Halojen', color: '#74c0fc' },
    'noble-gas': { tr: 'Soy gaz', color: '#b197fc' },
    'lanthanide': { tr: 'Lantanit', color: '#f783ac' },
    'actinide': { tr: 'Aktinit', color: '#e599f7' }
  };
  AOS.PHASE_TR = { gas: 'Gaz', liquid: 'Sıvı', solid: 'Katı', unknown: 'Bilinmiyor' };
  AOS.CRYSTAL_TR = {
    hcp: 'Hekzagonal sıkı paketli (hcp)', bcc: 'Hacim merkezli kübik (bcc)', fcc: 'Yüzey merkezli kübik (fcc)',
    diamond: 'Elmas kübik', hex: 'Hekzagonal', rhombohedral: 'Rombohedral', orthorhombic: 'Ortorombik',
    monoclinic: 'Monoklinik', tetragonal: 'Tetragonal', cubic: 'Kübik'
  };
  AOS.MAGNETIC_TR = {
    diamagnetic: 'Diyamanyetik', paramagnetic: 'Paramanyetik', ferromagnetic: 'Ferromanyetik', antiferromagnetic: 'Antiferromanyetik'
  };

  /** CPK / Jmol renkleri (molekül görünümü için) */
  AOS.CPK = {
    H: '#ffffff', D: '#e0e0ff', T: '#d0d0ff', He: '#d9ffff', Li: '#cc80ff', Be: '#c2ff00', B: '#ffb5b5', C: '#505050', N: '#3050f8', O: '#ff0d0d',
    F: '#90e050', Ne: '#b3e3f5', Na: '#ab5cf2', Mg: '#8aff00', Al: '#bfa6a6', Si: '#f0c8a0', P: '#ff8000', S: '#ffff30', Cl: '#1ff01f',
    Ar: '#80d1e3', K: '#8f40d4', Ca: '#3dff00', Ti: '#bfc2c7', Fe: '#e06633', Cu: '#c88033', Zn: '#7d80b0', Br: '#a62929', Kr: '#5cb8d1',
    Rb: '#702eb0', Sr: '#00ff00', I: '#940094', Xe: '#429eb0', Cs: '#57178f', Ba: '#00c900', Se: '#ffa100', As: '#bd80e3', Ge: '#668f8f',
    Sn: '#668080', Sb: '#9e63b5', Te: '#d47a00', Ga: '#c28f8f', In: '#a67573', Au: '#ffd123', Ag: '#c0c0c0', Pt: '#d0d0e0', Hg: '#b8b8d0', Pb: '#575961'
  };
  AOS.cpk = function (sym) { return AOS.CPK[sym] || '#ff1493'; };
})(typeof window !== 'undefined' ? window : globalThis);
