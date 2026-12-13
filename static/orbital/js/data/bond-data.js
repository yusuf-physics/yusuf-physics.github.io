/* Bağ verileri: kovalent yarıçaplar, ortalama bağ entalpileri, iki atomlu moleküller, VSEPR türleri, iyonik bileşikler */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  // Pyykkö kovalent yarıçapları (pm): [tekli, ikili, üçlü]
  AOS.PYYKKO = {
    H: [32], He: [46], Li: [133, 124], Be: [102, 90, 85], B: [85, 78, 73], C: [75, 67, 60], N: [71, 60, 54],
    O: [63, 57, 53], F: [64, 59, 53], Ne: [67, 96], Na: [155, 160], Mg: [139, 132, 127], Al: [126, 113, 111],
    Si: [116, 107, 102], P: [111, 102, 94], S: [103, 94, 95], Cl: [99, 95, 93], Ar: [96, 107, 96], K: [196, 193],
    Ca: [171, 147, 133], Ga: [124, 117, 121], Ge: [121, 111, 114], As: [121, 114, 106], Se: [116, 107, 107],
    Br: [114, 109, 110], Kr: [117, 121, 108], Rb: [210, 202], Sr: [185, 157, 139], Sn: [140, 130, 132],
    Sb: [140, 133, 127], Te: [136, 128, 121], I: [133, 129, 125], Xe: [131, 135, 122], Cs: [232, 209], Ba: [196, 161, 149]
  };

  // Ortalama bağ entalpileri (kJ/mol, 298 K, gaz fazı; genel kimya ders kitabı değerleri)
  // Anahtar: alfabetik sıralı semboller + bağ derecesi, ör. "C-H|1"
  var BE = {
    'H-H|1': 436, 'F-H|1': 567, 'Cl-H|1': 431, 'Br-H|1': 366, 'H-I|1': 299, 'C-H|1': 413, 'H-N|1': 391, 'H-O|1': 463,
    'H-S|1': 347, 'H-P|1': 322, 'H-Si|1': 323, 'B-H|1': 389, 'H-Se|1': 276, 'Ge-H|1': 288, 'Li-H|1': 238, 'Be-H|1': 226,
    'C-C|1': 347, 'C-C|2': 614, 'C-C|3': 839, 'C-N|1': 305, 'C-N|2': 615, 'C-N|3': 891, 'C-O|1': 358, 'C-O|2': 799,
    'C-O|3': 1072, 'C-F|1': 485, 'C-Cl|1': 339, 'Br-C|1': 276, 'C-I|1': 240, 'C-S|1': 259, 'C-S|2': 577, 'C-Si|1': 301,
    'C-P|1': 264, 'N-N|1': 160, 'N-N|2': 418, 'N-N|3': 941, 'N-O|1': 201, 'N-O|2': 607, 'F-N|1': 272, 'Cl-N|1': 200,
    'O-O|1': 146, 'O-O|2': 495, 'F-O|1': 190, 'Cl-O|1': 203, 'I-O|1': 234, 'O-Si|1': 452, 'O-S|1': 265, 'O-S|2': 523,
    'O-P|1': 335, 'O-P|2': 544, 'B-O|1': 536, 'F-F|1': 154, 'Cl-Cl|1': 239, 'Br-Br|1': 193, 'I-I|1': 149, 'Cl-F|1': 253,
    'Br-F|1': 237, 'F-I|1': 280, 'Cl-I|1': 208, 'Br-I|1': 175, 'Br-Cl|1': 218, 'S-S|1': 266, 'S-S|2': 418, 'F-S|1': 327,
    'Cl-S|1': 253, 'Br-S|1': 218, 'P-P|1': 201, 'F-P|1': 490, 'Cl-P|1': 326, 'Br-P|1': 264, 'Si-Si|1': 226, 'F-Si|1': 565,
    'Cl-Si|1': 381, 'B-F|1': 646, 'B-Cl|1': 456, 'F-Xe|1': 133, 'O-Xe|1': 84, 'Be-Cl|1': 461, 'Al-Cl|1': 421,
    'Li-Li|1': 105, 'Na-Na|1': 72, 'K-K|1': 50, 'Se-Se|1': 172, 'Te-Te|1': 126, 'As-As|1': 146, 'Ge-Ge|1': 188,
    'B-B|1': 293, 'Be-Be|1': 59, 'Al-Al|1': 133, 'Mg-Mg|1': 8, 'Xe-Xe|1': 0
  };

  function key(a, b, order) { var s = [a, b].sort(); return s[0] + '-' + s[1] + '|' + order; }

  /**
   * Ortalama bağ entalpisi. Kesirli dereceler (rezonans) için doğrusal ara değer.
   * Tablo yoksa Pauling formülü: D(A–B) = ½[D(A–A)+D(B–B)] + 96,5·(Δχ)²
   */
  AOS.bondEnthalpy = function (a, b, order) {
    order = order || 1;
    var lo = Math.floor(order), hi = Math.ceil(order);
    function get(o) {
      if (o <= 0) return 0;
      var v = BE[key(a, b, o)];
      if (v != null) return { v: v, est: false };
      if (o === 1) {
        var aa = BE[key(a, a, 1)], bb = BE[key(b, b, 1)];
        var ea = AOS.elSym(a), eb = AOS.elSym(b);
        if (aa != null && bb != null && ea && eb && ea.en != null && eb.en != null) {
          var d = ea.en - eb.en;
          return { v: (aa + bb) / 2 + 96.5 * d * d, est: true };
        }
        return null;
      }
      var s = get(1);
      if (!s) return null;
      return { v: s.v * (o === 2 ? 1.75 : 2.4), est: true }; // kaba ölçek
    }
    if (lo === hi) { var g = get(lo); return g ? { value: g.v, estimated: g.est } : { value: null, estimated: true }; }
    var gl = get(lo), gh = get(hi);
    if (!gl || !gh) return { value: null, estimated: true };
    var f = order - lo;
    return { value: (lo === 0 ? 0 : gl.v) * (1 - f) + gh.v * f, estimated: true, resonance: true };
  };

  /** Pyykkö yarıçaplarından bağ uzunluğu tahmini (pm); kesirli derece için ara değer */
  AOS.bondLengthEstimate = function (a, b, order) {
    order = order || 1;
    function rad(s, o) {
      var p = AOS.PYYKKO[s];
      if (p) return p[Math.min(o, p.length) - 1];
      var e = AOS.elSym(s);
      var r1 = e && e.rCov ? e.rCov : 150;
      return r1 - (o - 1) * 8;
    }
    var lo = Math.max(1, Math.floor(order)), hi = Math.max(1, Math.ceil(order));
    var Llo = rad(a, lo) + rad(b, lo), Lhi = rad(a, hi) + rad(b, hi);
    if (lo === hi) return Llo;
    return Llo + (Lhi - Llo) * (order - lo);
  };

  /*
   * İki atomlu türler: r (pm), D0 (kJ/mol, 0 K ayrışma enerjisi), we (titreşim, cm⁻¹), dipole (D), ie (eV), ea (eV)
   * Anahtar: "formül|yük"
   */
  AOS.DIATOMIC_DATA = {
    'H2|0': { name: 'Hidrojen molekülü', r: 74.14, D0: 432.1, we: 4401.2, ie: 15.43, mp: 13.99, bp: 20.27, note: 'Evrendeki en basit ve en bol molekül.' },
    'H2|1': { name: 'Hidrojen molekül iyonu', r: 105.7, D0: 255.5, we: 2321.7, note: 'Tek elektronlu en basit kimyasal bağ; bağ derecesi ½.' },
    'H2|-1': { name: 'H₂⁻', r: null, D0: null, note: 'Gaz fazında kararsız: fazla elektron hemen kopar (otoiyonlaşma).', unbound: true },
    'He2|1': { name: 'Dihelyum katyonu', r: 108.1, D0: 229, we: 1698.5, note: 'He₂ bağlanmazken He₂⁺ bağ derecesi ½ ile kararlıdır.' },
    'He2|0': { name: 'Dihelyum', r: 5200, D0: 0.0001, note: 'Bağ derecesi 0: yalnızca son derece zayıf van der Waals etkileşimi (~52 Å uzaklıkta).', unbound: true },
    'HHe|1': { name: 'Helyum hidrür iyonu', r: 77.4, D0: 178, note: 'Evrende oluşan ilk molekül olduğu düşünülür.' },
    'Li2|0': { name: 'Dilityum', r: 267.3, D0: 101.9, we: 351.4, ie: 5.11 },
    'Be2|0': { name: 'Diberilyum', r: 245, D0: 11.1, note: 'Basit MO teorisi bağ derecesini 0 verir; gerçekte çok zayıf bağlıdır (elektron korelasyonu).', weak: true },
    'B2|0': { name: 'Dibor', r: 159.0, D0: 290, we: 1051.3, note: 'Paramanyetik: iki eşleşmemiş π elektronu (s–p karışımının kanıtı).' },
    'C2|0': { name: 'Dikarbon', r: 124.25, D0: 599, we: 1854.7, note: 'Alevlerde ve kuyrukluyıldızlarda görülen mavi-yeşil "Swan bantları"nın kaynağı.' },
    'N2|0': { name: 'Azot molekülü', r: 109.77, D0: 941.6, we: 2358.6, ie: 15.58, mp: 63.15, bp: 77.36, note: 'Üçlü bağ nedeniyle çok kararlı; atmosferin %78\'i.' },
    'N2|1': { name: 'Azot molekül iyonu', r: 111.6, D0: 840.7, we: 2207, note: 'Kutup ışıklarındaki mavi-mor ışığın kaynağı.' },
    'O2|0': { name: 'Oksijen molekülü', r: 120.75, D0: 493.6, we: 1580.2, ie: 12.07, ea: 0.448, mp: 54.36, bp: 90.19, note: 'Paramanyetiktir: sıvı oksijen mıknatısa yapışır. Lewis yapısı bunu açıklayamaz, MO teorisi açıklar.' },
    'O2|1': { name: 'Dioksijenil katyonu', r: 111.6, D0: 642.9, we: 1904.7, note: 'O₂⁺[PtF₆]⁻ tuzu, soy gaz bileşiklerinin keşfine yol açtı.' },
    'O2|-1': { name: 'Süperoksit iyonu', r: 134, D0: 395, we: 1090, note: 'KO₂ gibi süperoksitlerde bulunur; bağ derecesi 1,5.' },
    'O2|-2': { name: 'Peroksit iyonu', r: 149, D0: null, we: 770, note: 'Na₂O₂, H₂O₂ türevlerinde; bağ derecesi 1. Gaz fazında kararsız, kristalde kararlı.' },
    'F2|0': { name: 'Flor molekülü', r: 141.19, D0: 154.6, we: 916.6, ie: 15.70, mp: 53.48, bp: 85.03, note: 'Bağ enerjisi beklenenden düşük: küçük atomlardaki ortaklanmamış çiftlerin itmesi.' },
    'Ne2|0': { name: 'Dineon', r: 310, D0: 0.35, note: 'Bağ derecesi 0; yalnızca van der Waals.', unbound: true },
    'Cl2|0': { name: 'Klor molekülü', r: 198.8, D0: 239.2, we: 559.7, ie: 11.48, mp: 171.6, bp: 239.11 },
    'Br2|0': { name: 'Brom molekülü', r: 228.1, D0: 190.2, we: 325.3, ie: 10.52, mp: 265.8, bp: 332.0 },
    'I2|0': { name: 'İyot molekülü', r: 266.6, D0: 148.8, we: 214.5, ie: 9.31, mp: 386.85, bp: 457.4 },
    'Na2|0': { name: 'Disodyum', r: 307.9, D0: 72.0, we: 159.1 },
    'K2|0': { name: 'Dipotasyum', r: 390.5, D0: 49.6, we: 92.0 },
    'CO|0': { name: 'Karbon monoksit', r: 112.83, D0: 1071.8, we: 2169.8, dipole: 0.112, ie: 14.01, mp: 68.13, bp: 81.6, note: 'Bilinen en güçlü kimyasal bağlardan biri. Hemoglobine O₂\'den ~200 kat sıkı bağlandığı için zehirlidir.' },
    'CO|1': { name: 'Karbon monoksit katyonu', r: 111.5, D0: 805, we: 2214.2 },
    'NO|0': { name: 'Azot monoksit', r: 115.08, D0: 626.8, we: 1904.2, dipole: 0.159, ie: 9.26, ea: 0.026, mp: 109.5, bp: 121.4, note: 'Radikal (1 eşleşmemiş elektron). Vücutta damar genişletici sinyal molekülü.' },
    'NO|1': { name: 'Nitrozonyum katyonu', r: 106.3, D0: 1047, we: 2376.4, note: 'N₂ ve CO ile izoelektronik; bağ derecesi 3.' },
    'NO|-1': { name: 'Nitroksil anyonu', r: 125.8, D0: null, note: 'O₂ ile izoelektronik, triplet temel hal.' },
    'CN|0': { name: 'Siyano radikali', r: 117.2, D0: 750, we: 2068.6, ea: 3.86 },
    'CN|-1': { name: 'Siyanür iyonu', r: 116, D0: null, note: 'N₂ ve CO ile izoelektronik; çok zehirli (sitokrom c oksidazı bloke eder).' },
    'FH|0': { name: 'Hidrojen florür', r: 91.68, D0: 566, we: 4138.3, dipole: 1.826, ie: 16.03, mp: 189.6, bp: 292.7, note: 'Güçlü hidrojen bağları yapar; sulu çözeltisi zayıf asittir ama camı aşındırır.' },
    'ClH|0': { name: 'Hidrojen klorür', r: 127.46, D0: 427.6, we: 2990.9, dipole: 1.109, ie: 12.75, mp: 158.9, bp: 188.1, note: 'Sudaki çözeltisi hidroklorik asittir (kuvvetli asit).' },
    'BrH|0': { name: 'Hidrojen bromür', r: 141.4, D0: 362.5, we: 2648.98, dipole: 0.827, ie: 11.67, mp: 186.9, bp: 206.4 },
    'HI|0': { name: 'Hidrojen iyodür', r: 160.9, D0: 294.7, we: 2309.0, dipole: 0.448, ie: 10.39, mp: 222.4, bp: 237.6 },
    'HO|0': { name: 'Hidroksil radikali', r: 96.97, D0: 423.8, we: 3737.8, dipole: 1.66, ie: 13.02, ea: 1.83, note: 'Atmosferin "deterjanı": kirleticileri oksitleyen çok reaktif radikal.' },
    'HO|-1': { name: 'Hidroksit iyonu', r: 96.4, D0: 460, note: 'Bazların ortak iyonu.' },
    'HLi|0': { name: 'Lityum hidrür', r: 159.5, D0: 234, we: 1405.6, dipole: 5.88, note: 'Büyük ölçüde iyonik karakterli (Li⁺H⁻).' },
    'ClNa|0': { name: 'Sodyum klorür (gaz molekülü)', r: 236.1, D0: 408, we: 366, dipole: 9.00, note: 'Gaz fazındaki NaCl molekülü; katı hali iyonik kristaldir.' },
    'ClF|0': { name: 'Klor monoflorür', r: 162.8, D0: 252.5, we: 786.2, dipole: 0.888 },
    'ClI|0': { name: 'İyot monoklorür', r: 232.1, D0: 207.7, we: 384.3, dipole: 1.24 }
  };

  /*
   * VSEPR türleri için deneysel veriler. Anahtar: "Hill formülü|yük".
   * angle: X–A–X açısı (°); angles: {ad: değer} birden fazla açı; len: {ligand: pm}; bde: ilk bağ ayrışma enerjisi (kJ/mol)
   */
  AOS.VSEPR_DATA = {
    'H2O|0': { name: 'Su', angle: 104.5, len: { H: 95.8 }, dipole: 1.85, ie: 12.62, mp: 273.15, bp: 373.15, bde: 497, pKa: 15.7, uses: 'Yaşamın çözücüsü; evrensel çözücü olarak bilinir.', vib: [[3657, 'O–H simetrik gerilme'], [1595, 'H–O–H bükülme'], [3756, 'O–H asimetrik gerilme']], note: 'Hidrojen bağları sayesinde yüksek kaynama noktası, buzun suda yüzmesi ve yüksek ısı kapasitesi.' },
    'H2O|1': { name: 'Su radikal katyonu', angle: 110.5, len: { H: 99.9 }, note: 'Elektron, oksijenin bağ yapmayan 1b₁ (p) orbitalinden koparılır; açı genişler.' },
    'H3O|1': { name: 'Hidronyum iyonu', angle: 113, len: { H: 97.6 }, note: 'Sulu çözeltilerde asitliğin taşıyıcısı (H⁺ aslında H₃O⁺ olarak bulunur). pH = −log[H₃O⁺].' },
    'H2S|0': { name: 'Hidrojen sülfür', angle: 92.1, len: { H: 133.6 }, dipole: 0.97, ie: 10.46, mp: 191.0, bp: 213.6, note: 'Çürük yumurta kokusu; zehirli. Açının 90°\'ye yakın olması S\'nin p orbitallerini kullandığını gösterir (Drago kuralı).' },
    'H2Se|0': { name: 'Hidrojen selenür', angle: 91, len: { H: 146 }, dipole: 0.24 },
    'H3N|0': { name: 'Amonyak', angle: 106.7, len: { H: 101.2 }, dipole: 1.47, ie: 10.07, mp: 195.4, bp: 239.8, bde: 450, vib: [[3337, 'N–H simetrik gerilme'], [950, 'Şemsiye (inversiyon) titreşimi'], [3444, 'N–H asimetrik gerilme'], [1627, 'H–N–H bükülme']], note: 'Gübre üretiminin temeli (Haber–Bosch). Azot atomu şemsiye gibi ters yüz olabilir (inversiyon, 24 GHz).' },
    'H4N|1': { name: 'Amonyum iyonu', angle: 109.47, len: { H: 103 }, note: 'CH₄ ile izoelektronik ve aynı (tetrahedral) geometride.' },
    'H2N|-1': { name: 'Amid iyonu', angle: 104, len: { H: 103 }, note: 'H₂O ile izoelektronik; çok güçlü baz.' },
    'H3N|1': { name: 'Amonyak radikal katyonu', angle: 120, len: { H: 102 }, note: 'Ortaklanmamış çiftten bir elektron koparılınca molekül düzlemselleşir.' },
    'H3P|0': { name: 'Fosfin', angle: 93.5, len: { H: 142 }, dipole: 0.58, ie: 9.87, mp: 140.5, bp: 185.4, note: 'Zehirli gaz. NH₃\'e göre çok daha küçük açı (Drago kuralı).' },
    'AsH3|0': { name: 'Arsin', angle: 92.1, len: { H: 151.9 }, dipole: 0.20 },
    'CH4|0': { name: 'Metan', angle: 109.47, len: { H: 108.7 }, dipole: 0, ie: 12.61, mp: 90.7, bp: 111.7, bde: 439, vib: [[2917, 'C–H simetrik gerilme'], [1534, 'H–C–H bükülme (E)'], [3019, 'C–H asimetrik gerilme (T₂)'], [1306, 'H–C–H bükülme (T₂)']], note: 'Doğal gazın ana bileşeni; güçlü bir sera gazı.' },
    'CH3|1': { name: 'Metil katyonu (karbokatyon)', angle: 120, len: { H: 108.7 }, note: 'Boş p orbitalli düzlemsel karbokatyon; organik tepkimelerde ara ürün.' },
    'CH3|0': { name: 'Metil radikali', angle: 120, len: { H: 107.9 }, note: 'Neredeyse düzlemsel; tek elektron p orbitalinde.' },
    'CH3|-1': { name: 'Metil anyonu (karbanyon)', angle: 108, len: { H: 110 }, note: 'NH₃ ile izoelektronik; piramidal.' },
    'H4Si|0': { name: 'Silan', angle: 109.47, len: { H: 148.1 }, dipole: 0, mp: 88, bp: 161, note: 'Havada kendiliğinden tutuşur; yarı iletken üretiminde Si kaynağı.' },
    'BH3|0': { name: 'Boran', angle: 120, len: { H: 119 }, dipole: 0, note: 'Elektron eksik (B çevresinde 6 elektron); dimerleşip diboran (B₂H₆) oluşturur.' },
    'BH4|-1': { name: 'Tetrahidroborat (borohidrür)', angle: 109.47, len: { H: 123.9 }, note: 'NaBH₄ olarak indirgen.' },
    'BF3|0': { name: 'Bor triflorür', angle: 120, len: { F: 130.7 }, dipole: 0, mp: 146.5, bp: 172, note: 'Lewis asidi: boş p orbitali elektron çifti kabul eder (ör. NH₃ ile).' },
    'BF4|-1': { name: 'Tetrafloroborat', angle: 109.47, len: { F: 140 } },
    'BeCl2|0': { name: 'Berilyum klorür (gaz)', angle: 180, len: { Cl: 179.1 }, dipole: 0, note: 'Gaz fazında doğrusal monomer; katıda polimer zincirler.' },
    'BeH2|0': { name: 'Berilyum hidrür (gaz)', angle: 180, len: { H: 132.6 }, dipole: 0 },
    'CO2|0': { name: 'Karbondioksit', angle: 180, len: { O: 116.0 }, dipole: 0, ie: 13.78, mp: 194.7, bp: 194.7, bde: 532, vib: [[1388, 'C=O simetrik gerilme (IR-pasif)'], [667, 'O=C=O bükülme'], [2349, 'C=O asimetrik gerilme']], note: 'Polar bağlara rağmen doğrusal simetri nedeniyle apolar. 194,7 K\'de süblimleşir (kuru buz). Bükülme ve asimetrik titreşimleri kızılötesi soğurur → sera etkisi.' },
    'CS2|0': { name: 'Karbon disülfür', angle: 180, len: { S: 155.3 }, dipole: 0, mp: 161.6, bp: 319.4 },
    'CHN|0': { name: 'Hidrojen siyanür', angle: 180, len: { H: 106.6, N: 115.3 }, dipole: 2.98, mp: 259.9, bp: 299, note: 'Çok zehirli; acı badem kokusu.' },
    'N2O|0': { name: 'Diazot monoksit (güldürücü gaz)', angle: 180, len: { N: 112.8, O: 118.4 }, dipole: 0.16, mp: 182.3, bp: 184.7, note: 'Anestezik ve güçlü sera gazı.' },
    'N3|-1': { name: 'Azid iyonu', angle: 180, len: { N: 116 }, note: 'CO₂ ile izoelektronik. Hava yastıklarında NaN₃.' },
    'O2S|0': { name: 'Kükürt dioksit', angle: 119.5, len: { O: 143.1 }, dipole: 1.63, ie: 12.35, mp: 202.5, bp: 263.1, note: 'Asit yağmurlarının nedeni; volkanik gaz.' },
    'O3S|0': { name: 'Kükürt trioksit', angle: 120, len: { O: 141.8 }, dipole: 0, mp: 290, bp: 318 },
    'O3|0': { name: 'Ozon', angle: 116.8, len: { O: 127.8 }, dipole: 0.53, ie: 12.53, mp: 81, bp: 161, note: 'Stratosferde UV ışınlarını soğurur; iki rezonans yapısı.' },
    'NO2|0': { name: 'Azot dioksit', angle: 134.1, len: { O: 119.7 }, dipole: 0.32, ie: 9.75, mp: 262, bp: 294, note: 'Kahverengi radikal gaz; tek elektron açıyı 120°\'nin üzerine çıkarır. Dimerleşerek N₂O₄ oluşturur.' },
    'NO2|1': { name: 'Nitronyum iyonu', angle: 180, len: { O: 115 }, note: 'CO₂ ile izoelektronik → doğrusal. Aromatik nitrolamada elektrofil.' },
    'NO2|-1': { name: 'Nitrit iyonu', angle: 115.4, len: { O: 123.6 }, note: 'O₃ ile izoelektronik; et ürünlerinde koruyucu.' },
    'NO3|-1': { name: 'Nitrat iyonu', angle: 120, len: { O: 124.5 }, note: 'Üç eşdeğer rezonans yapısı; bağ derecesi 1⅓.' },
    'CO3|-2': { name: 'Karbonat iyonu', angle: 120, len: { O: 129 }, note: 'Kireçtaşı (CaCO₃) ve sert suyun iyonu; bağ derecesi 1⅓.' },
    'O4S|-2': { name: 'Sülfat iyonu', angle: 109.47, len: { O: 149 }, note: 'Bağ uzunluğu tekli S–O bağından kısa: bağlar kısmen iyonik/ikili karakterli.' },
    'O4P|-3': { name: 'Fosfat iyonu', angle: 109.47, len: { O: 154 }, note: 'DNA omurgasında ve ATP\'de bulunur.' },
    'ClO4|-1': { name: 'Perklorat iyonu', angle: 109.47, len: { O: 144 } },
    'ClO3|-1': { name: 'Klorat iyonu', angle: 107, len: { O: 149 } },
    'ClO2|0': { name: 'Klor dioksit', angle: 117.6, len: { O: 147 }, dipole: 1.78, note: 'Radikal; su arıtmada dezenfektan.' },
    'F2O|0': { name: 'Oksijen diflorür', angle: 103.1, len: { F: 140.5 }, dipole: 0.30 },
    'Cl2O|0': { name: 'Diklor monoksit', angle: 110.9, len: { Cl: 169.6 }, dipole: 0.78, note: 'Büyük Cl atomlarının sterik itmesi açıyı genişletir.' },
    'F3N|0': { name: 'Azot triflorür', angle: 102.2, len: { F: 136.5 }, dipole: 0.23, note: 'NH₃\'e göre çok küçük dipol: N–F bağ dipolleri ortaklanmamış çiftin dipolüne zıt yönlüdür.' },
    'Cl3P|0': { name: 'Fosfor triklorür', angle: 100.3, len: { Cl: 204.3 }, dipole: 0.56 },
    'Cl5P|0': { name: 'Fosfor pentaklorür', angles: { ax_eq: 90, eq_eq: 120 }, len: { Cl: 207 }, lenAx: 214, lenEq: 202, dipole: 0 },
    'F5P|0': { name: 'Fosfor pentaflorür', angles: { ax_eq: 90, eq_eq: 120 }, len: { F: 155 }, lenAx: 158, lenEq: 153, dipole: 0, note: 'Berry psödorotasyonu ile eksenel/ekvatoral F\'ler hızla yer değiştirir.' },
    'F4S|0': { name: 'Kükürt tetraflorür', angles: { eq_eq: 101.6, ax_ax: 173.1 }, len: { F: 159 }, lenAx: 164.6, lenEq: 154.5, dipole: 0.63 },
    'F6S|0': { name: 'Kükürt heksaflorür', angle: 90, len: { F: 156.1 }, dipole: 0, mp: 223, bp: 209, note: 'Çok kararlı, yalıtkan gaz (yüksek gerilim şalterleri). En güçlü sera gazı (CO₂\'nin ~23 500 katı).' },
    'ClF3|0': { name: 'Klor triflorür', angles: { ax_eq: 87.5 }, len: { F: 165 }, lenAx: 169.8, lenEq: 159.8, dipole: 0.6, note: 'T şekilli; son derece reaktif ve tehlikeli florlayıcı.' },
    'BrF3|0': { name: 'Brom triflorür', angles: { ax_eq: 86.2 }, len: { F: 175 }, lenAx: 181, lenEq: 172, dipole: 1.19 },
    'F2Xe|0': { name: 'Ksenon diflorür', angle: 180, len: { F: 197.7 }, dipole: 0, note: 'Soy gazların da bileşik oluşturabildiğini gösteren ilk örneklerden.' },
    'F4Xe|0': { name: 'Ksenon tetraflorür', angle: 90, len: { F: 195.3 }, dipole: 0, note: 'Kare düzlem: iki ortaklanmamış çift birbirine zıt (180°) konumdadır.' },
    'I3|-1': { name: 'Triiyodür iyonu', angle: 180, len: { I: 292 }, note: 'Nişasta-iyot testindeki mavi rengin sorumlusu.' },
    'BrF5|0': { name: 'Brom pentaflorür', angles: { ax_eq: 84.8 }, len: { F: 172 }, lenAx: 168.9, lenEq: 177.4, dipole: 1.51 },
    'F7I|0': { name: 'İyot heptaflorür', angles: { ax_eq: 90, eq_eq: 72 }, len: { F: 183 }, lenAx: 178.6, lenEq: 185.8, dipole: 0 },
    'Cl4I|-1': { name: 'Tetrakloroiyodat', angle: 90, len: { Cl: 252 } },
    'AlCl3|0': { name: 'Alüminyum klorür (gaz monomer)', angle: 120, len: { Cl: 206 }, dipole: 0 },
    'F4Si|0': { name: 'Silisyum tetraflorür', angle: 109.47, len: { F: 155.4 }, dipole: 0 },
    'CCl4|0': { name: 'Karbon tetraklorür', angle: 109.47, len: { Cl: 176.6 }, dipole: 0, mp: 250, bp: 349.9 },
    'CF4|0': { name: 'Tetraflorometan', angle: 109.47, len: { F: 131.5 }, dipole: 0 },
    'CH3Cl|0': { name: 'Klorometan', angle: 110.5, len: { H: 109, Cl: 178.5 }, dipole: 1.87, mp: 175.4, bp: 249 },
    'CH2Cl2|0': { name: 'Diklorometan', angle: 112, len: { H: 108.7, Cl: 177.2 }, dipole: 1.60, mp: 176, bp: 312.8 },
    'CHCl3|0': { name: 'Kloroform', angle: 110.9, len: { H: 107.3, Cl: 176.2 }, dipole: 1.04, mp: 209.6, bp: 334.3 },
    'F6P|-1': { name: 'Heksaflorofosfat', angle: 90, len: { F: 158 } },
    'O3Xe|0': { name: 'Ksenon trioksit', angle: 103, len: { O: 176 }, note: 'Patlayıcı ksenon oksidi.' }
  };

  // Moleküler türlerin deneysel iyonlaşma enerjileri (eV) – ek
  AOS.MOLECULE_IE = { 'C6H6|0': 9.24, 'C2H6O|0': 10.48, 'CH4O|0': 10.84, 'C2H4|0': 10.51, 'C2H2|0': 11.40, 'C2H6|0': 11.52, 'C2H4O2|0': 10.65 };

  // İkinci elektron ilgileri (kJ/mol, endotermik) – Born–Haber için
  AOS.EA2 = { O: -798, S: -590 };

  /*
   * İyonik bileşikler. dHf: standart oluşum entalpisi (kJ/mol). lattice: kristal yapı.
   * Madelung sabitleri: kaya tuzu 1,74756; CsCl 1,76267; florit 2,51939
   */
  AOS.IONIC = [
    { id: 'NaCl', name: 'Sodyum klorür (sofra tuzu)', cat: 'Na', an: 'Cl', qc: 1, qa: -1, nc: 1, na: 1, dHf: -411.2, lattice: 'rocksalt', mp: 1074, bp: 1686, sol: 36.0, uLit: 787, color: 'Renksiz/beyaz', hard: 2.5, note: 'Her Na⁺ altı Cl⁻ ile, her Cl⁻ altı Na⁺ ile çevrilidir (koordinasyon sayısı 6).' },
    { id: 'KCl', name: 'Potasyum klorür', cat: 'K', an: 'Cl', qc: 1, qa: -1, nc: 1, na: 1, dHf: -436.5, lattice: 'rocksalt', mp: 1043, bp: 1690, sol: 34.0, uLit: 717, color: 'Beyaz', hard: 2.5, note: 'Gübre ve tuz ikamesi.' },
    { id: 'LiF', name: 'Lityum florür', cat: 'Li', an: 'F', qc: 1, qa: -1, nc: 1, na: 1, dHf: -616.0, lattice: 'rocksalt', mp: 1118, bp: 1949, sol: 0.13, uLit: 1037, color: 'Beyaz', hard: 4, note: 'Küçük iyonlar → çok yüksek örgü enerjisi → suda az çözünür.' },
    { id: 'NaF', name: 'Sodyum florür', cat: 'Na', an: 'F', qc: 1, qa: -1, nc: 1, na: 1, dHf: -576.6, lattice: 'rocksalt', mp: 1266, bp: 1977, sol: 4.0, uLit: 923, color: 'Beyaz', hard: 3.5, note: 'Diş macunlarında florür kaynağı.' },
    { id: 'KBr', name: 'Potasyum bromür', cat: 'K', an: 'Br', qc: 1, qa: -1, nc: 1, na: 1, dHf: -393.8, lattice: 'rocksalt', mp: 1007, bp: 1708, sol: 67.8, uLit: 682, color: 'Beyaz', hard: 2, note: 'Kızılötesi spektroskopide pencere/pelet malzemesi.' },
    { id: 'CsCl', name: 'Sezyum klorür', cat: 'Cs', an: 'Cl', qc: 1, qa: -1, nc: 1, na: 1, dHf: -443.0, lattice: 'cscl', mp: 919, bp: 1576, sol: 191, uLit: 659, color: 'Beyaz', hard: 2, note: 'Büyük Cs⁺ iyonu sekiz Cl⁻ ile çevrilir (koordinasyon sayısı 8).' },
    { id: 'MgO', name: 'Magnezyum oksit', cat: 'Mg', an: 'O', qc: 2, qa: -2, nc: 1, na: 1, dHf: -601.6, lattice: 'rocksalt', mp: 3125, bp: 3870, sol: 0.0086, uLit: 3850, color: 'Beyaz', hard: 5.5, note: '2+ ve 2− yükler örgü enerjisini NaCl\'nin ~5 katına çıkarır → erime noktası 2852 °C.' },
    { id: 'CaO', name: 'Kalsiyum oksit (sönmemiş kireç)', cat: 'Ca', an: 'O', qc: 2, qa: -2, nc: 1, na: 1, dHf: -634.9, lattice: 'rocksalt', mp: 2886, bp: 3123, sol: null, uLit: 3401, color: 'Beyaz', hard: 4, note: 'Suyla şiddetle tepkimeye girip Ca(OH)₂ oluşturur.' },
    { id: 'CaF2', name: 'Kalsiyum florür (fluorit)', cat: 'Ca', an: 'F', qc: 2, qa: -1, nc: 1, na: 2, dHf: -1228.0, lattice: 'fluorite', mp: 1691, bp: 2806, sol: 0.0016, uLit: 2651, color: 'Renksiz (safsızlıkla mor)', hard: 4, note: 'Mohs sertlik ölçeğinde 4 numara; UV optiklerinde kullanılır.' },
    { id: 'MgCl2', name: 'Magnezyum klorür', cat: 'Mg', an: 'Cl', qc: 2, qa: -1, nc: 1, na: 2, dHf: -641.3, lattice: null, mp: 987, bp: 1685, sol: 54.3, uLit: 2526, color: 'Beyaz', hard: null, note: 'Katmanlı (CdCl₂ tipi) yapı; tofu yapımında pıhtılaştırıcı.' },
    { id: 'Al2O3', name: 'Alüminyum oksit (korundum)', cat: 'Al', an: 'O', qc: 3, qa: -2, nc: 2, na: 3, dHf: -1675.7, lattice: null, mp: 2345, bp: 3250, sol: 0, uLit: 15916, color: 'Beyaz (Cr ile yakut, Fe/Ti ile safir)', hard: 9, note: 'Mohs 9 sertliği; yakut ve safir aslında safsızlık içeren korundumdur.' }
  ];
  AOS.MADELUNG = { rocksalt: 1.74756, cscl: 1.76267, fluorite: 2.51939 };
  // Born üsleri (iyonun soy gaz dizilimine göre)
  AOS.BORN_N = { He: 5, Ne: 7, Ar: 9, Kr: 10, Xe: 12 };

  // Bağ enerjisinden tepkime entalpisi örnekleri (deneysel ΔH°, gaz fazı, kJ)
  AOS.REACTIONS = [
    { id: 'ch4-burn', name: 'Metanın yanması', left: [[1, 'CH4'], [2, 'O2']], right: [[1, 'CO2'], [2, 'H2O']], dHexp: -802.3 },
    { id: 'h2-burn', name: 'Hidrojenin yanması', left: [[2, 'H2'], [1, 'O2']], right: [[2, 'H2O']], dHexp: -483.6 },
    { id: 'haber', name: 'Haber–Bosch (amonyak sentezi)', left: [[1, 'N2'], [3, 'H2']], right: [[2, 'NH3']], dHexp: -91.8 },
    { id: 'hcl', name: 'Hidrojen klorür oluşumu', left: [[1, 'H2'], [1, 'Cl2']], right: [[2, 'HCl']], dHexp: -184.6 },
    { id: 'hydrog', name: 'Etenin hidrojenlenmesi', left: [[1, 'C2H4'], [1, 'H2']], right: [[1, 'C2H6']], dHexp: -136.3 },
    { id: 'acet-hyd', name: 'Etinin tam hidrojenlenmesi', left: [[1, 'C2H2'], [2, 'H2']], right: [[1, 'C2H6']], dHexp: -311.4 },
    { id: 'chlorin', name: 'Metanın klorlanması', left: [[1, 'CH4'], [1, 'Cl2']], right: [[1, 'CH3Cl'], [1, 'HCl']], dHexp: -99.6 },
    { id: 'etoh-burn', name: 'Etanolün yanması', left: [[1, 'C2H5OH'], [3, 'O2']], right: [[2, 'CO2'], [3, 'H2O']], dHexp: -1277.6 },
    { id: 'h2o2', name: 'Hidrojen peroksitin bozunması', left: [[2, 'H2O2']], right: [[2, 'H2O'], [1, 'O2']], dHexp: -211.0 },
    { id: 'co-burn', name: 'Karbon monoksitin yanması', left: [[2, 'CO'], [1, 'O2']], right: [[2, 'CO2']], dHexp: -566.0 }
  ];
})(typeof window !== 'undefined' ? window : globalThis);
