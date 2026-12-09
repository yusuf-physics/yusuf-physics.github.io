/* DFT yardımcıları: pseudopotansiyel kütüphaneleri, POTCAR sonek açıklamaları, girdi şablonları */
(function () {
  'use strict';
  var BOHR = 0.529177210903; // Å

  // Kütüphaneler: herkese açık ve hâlihazırda kullanılan siteler
  var KUTUPHANELER = [
    { ad: 'SSSP Efficiency (Materials Cloud)', url: 'https://www.materialscloud.org/discover/sssp/table/efficiency',
      not: 'Quantum ESPRESSO için doğrulanmış, element başına tek seçim: UPF dosyası + önerilen ecutwfc/ecutrho. Yüksek verimli hesaplar için ilk tercih.', kod: 'QE' },
    { ad: 'SSSP Precision (Materials Cloud)', url: 'https://www.materialscloud.org/discover/sssp/table/precision',
      not: 'Aynı protokolün daha hassas (daha yüksek kesme enerjili) seçimi; fonon, elastik sabit ve hassas karşılaştırmalar için.', kod: 'QE' },
    { ad: 'PseudoDojo', url: 'https://www.pseudo-dojo.org/',
      not: 'ONCVPSP norm-korumalı ve JTH PAW tabloları; skaler-göreli (SR) ve tam göreli (FR, spin-yörünge) sürümler; düşük/normal/yüksek kesme ipuçları. UPF (QE) ve psp8 (ABINIT) biçimleri.', kod: 'QE · ABINIT' },
    { ad: 'Quantum ESPRESSO pseudopotansiyel tablosu', url: 'https://pseudopotentials.quantum-espresso.org/legacy_tables',
      not: 'QE sitesindeki element tablosu: pslibrary, GBRV, SG15, Hartwigsen-Goedecker-Hutter ve diğer UPF dosyaları; dosya adındaki etiketler (pbe/pz, rrkjus/kjpaw, spn/dn) fonksiyoneli ve yarı-çekirdek durumlarını gösterir.', kod: 'QE' },
    { ad: 'pslibrary (A. Dal Corso)', url: 'https://github.com/dalcorso/pslibrary',
      not: 'ld1.x ile üretilen PAW ve ultrasoft kütüphanesi; tam göreli "rel-" sürümleriyle spin-yörünge hesapları için. Kaynak girdileri yayımlanmıştır, kendi pseudopotansiyelinizi üretebilirsiniz.', kod: 'QE' },
    { ad: 'SG15 ONCV (Schlipf–Gygi)', url: 'http://www.quantum-simulation.org/potentials/sg15_oncv/',
      not: 'Optimize edilmiş norm-korumalı Vanderbilt (ONCV) pseudopotansiyelleri; hibrit fonksiyoneller ve GW için uygundur (QE, Qbox, ABINIT).', kod: 'QE · Qbox' },
    { ad: 'GBRV ultrasoft', url: 'https://www.physics.rutgers.edu/gbrv/',
      not: 'Garrity–Bennett–Rabe–Vanderbilt: yüksek verimli hesaplar için düşük kesme enerjisinde (yaklaşık 40 Ry / 200 Ry) çalışacak şekilde tasarlanmış ultrasoft set (QE ve ABINIT).', kod: 'QE · ABINIT' },
    { ad: 'ABINIT pseudopotansiyel tabloları (JTH PAW)', url: 'https://www.abinit.org/psp-tables',
      not: 'Jollet–Torrent–Holzwarth PAW atom verileri ve ABINIT ile uyumlu diğer tablolar.', kod: 'ABINIT' },
    { ad: 'CP2K veri deposu (GTH / Goedecker)', url: 'https://github.com/cp2k/cp2k-data',
      not: 'Goedecker–Teter–Hutter pseudopotansiyelleri ve Gauss baz setleri (CP2K, BigDFT).', kod: 'CP2K' },
    { ad: 'VASP — Available PAW potentials', url: 'https://www.vasp.at/wiki/index.php/Available_PAW_potentials',
      not: 'VASP\'nin önerdiği POTCAR listesi ve ENMAX değerleri. POTCAR dosyaları lisanslıdır; yalnızca VASP lisansıyla portaldan indirilir.', kod: 'VASP' },
    { ad: 'NIST — elektronik yapı için atom referans verileri', url: 'https://www.nist.gov/pml/atomic-reference-data-electronic-structure-calculations',
      not: 'LDA/LSD/RLDA ile hesaplanmış atom toplam ve orbital enerjileri; kendi pseudopotansiyelinizi ya da kodunuzu doğrulamak için referans.', kod: 'Referans' }
  ];

  var POTCAR_SONEK = {
    '_pv': 'yarı-çekirdek p durumları değerlik olarak dahil',
    '_sv': 'yarı-çekirdek s ve p durumları değerlik olarak dahil',
    '_d': 'dolu d kabuğu değerlik olarak dahil',
    '_3': 'f elektronları çekirdekte (üç değerlikli iyon)',
    '_2': 'f elektronları çekirdekte (iki değerlikli iyon)',
    '_h': 'sert (hard) — daha kısa bağlar/oksitler için, yüksek ENCUT',
    '_s': 'yumuşak (soft) — düşük ENCUT, daha az hassas',
    '_GW': 'GW / optik hesaplar için iyileştirilmiş saçılma özellikleri'
  };

  function potcarAcikla(ad) {
    if (!ad) return '';
    var i = ad.indexOf('_');
    if (i < 0) return 'standart değerlik';
    var sonek = ad.slice(i);
    return POTCAR_SONEK[sonek] || sonek;
  }

  var METAL = { alkali: 1, toprak: 1, gecis: 1, gsonrasi: 1, lantanit: 1, aktinit: 1 };

  // Basit yapı tanımları (başlangıç geometrisi; gevşetme gerekir)
  function yapi(e) {
    var a = e.orgu, k = e.kristal;
    if (!a || !k) return null;
    var y = { a: a, tip: k };
    if (k === 'BCC') { y.ibrav = 3; y.atomlar = [[0, 0, 0]]; y.ad = 'cisim merkezli kübik (bcc)'; y.vektor = [[-.5, .5, .5], [.5, -.5, .5], [.5, .5, -.5]]; }
    else if (k === 'FCC') { y.ibrav = 2; y.atomlar = [[0, 0, 0]]; y.ad = 'yüzey merkezli kübik (fcc)'; y.vektor = [[0, .5, .5], [.5, 0, .5], [.5, .5, 0]]; }
    else if (k === 'SC') { y.ibrav = 1; y.atomlar = [[0, 0, 0]]; y.ad = 'basit kübik (sc)'; y.vektor = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; }
    else if (k === 'DIA') { y.ibrav = 2; y.atomlar = [[0, 0, 0], [.25, .25, .25]]; y.ad = 'elmas yapısı'; y.vektor = [[0, .5, .5], [.5, 0, .5], [.5, .5, 0]]; }
    else if (k === 'HEX') { y.ibrav = 4; y.ca = 1.633; y.atomlar = [[1 / 3, 2 / 3, .25], [2 / 3, 1 / 3, .75]]; y.ad = 'sıkı paketlenmiş altıgen (hcp, ideal c/a varsayıldı)'; y.vektor = [[1, 0, 0], [-.5, Math.sqrt(3) / 2, 0], [0, 0, 1.633]]; }
    else return { tip: k, a: a, desteksiz: true };
    return y;
  }

  var KRISTAL_AD = { BCC: 'cisim merkezli kübik (bcc)', FCC: 'yüzey merkezli kübik (fcc)', HEX: 'altıgen (hcp)', SC: 'basit kübik', DIA: 'elmas', CUB: 'kübik (karmaşık / moleküler)', TET: 'tetragonal', ORC: 'ortorombik', RHL: 'rombohedral', MCL: 'monoklinik' };

  function f(x, n) { return (Math.round(x * Math.pow(10, n)) / Math.pow(10, n)).toFixed(n); }

  function qeGirdi(e) {
    var y = yapi(e);
    if (!y || y.desteksiz) return null;
    var metal = !!METAL[e.kat];
    var mag = e.dft && e.dft.magmom && metal;
    var L = [];
    L.push('! ' + e.ad + ' (' + e.s + ') — ' + y.ad + ', a = ' + y.a + ' Å (deneysel, başlangıç değeri)');
    L.push('! Pseudopotansiyeli SSSP / PseudoDojo tablosundan indirip adını ATOMIC_SPECIES satırına yazın;');
    L.push('! ecutwfc ve ecutrho değerlerini o tablodaki öneriye göre ayarlayın.');
    L.push('&CONTROL');
    L.push("  calculation = 'vc-relax'");
    L.push("  prefix = '" + e.s.toLowerCase() + "'");
    L.push("  pseudo_dir = './pseudo'");
    L.push("  outdir = './tmp'");
    L.push('  tprnfor = .true.');
    L.push('  tstress = .true.');
    L.push('/');
    L.push('&SYSTEM');
    L.push('  ibrav = ' + y.ibrav);
    L.push('  celldm(1) = ' + f(y.a / BOHR, 4) + '   ! ' + y.a + ' Å');
    if (y.ca) L.push('  celldm(3) = ' + y.ca + '   ! ideal c/a — gerçek değeri kontrol edin');
    L.push('  nat = ' + y.atomlar.length);
    L.push('  ntyp = 1');
    L.push('  ecutwfc = 50    ! Ry — SSSP önerisiyle değiştirin');
    L.push('  ecutrho = 400   ! Ry — US/PAW için genellikle 8–12 × ecutwfc');
    if (metal) { L.push("  occupations = 'smearing'"); L.push("  smearing = 'mv'"); L.push('  degauss = 0.02'); }
    if (mag) { L.push('  nspin = 2'); L.push('  starting_magnetization(1) = 0.5'); }
    L.push('/');
    L.push('&ELECTRONS');
    L.push('  conv_thr = 1.0d-9');
    L.push('  mixing_beta = 0.4');
    L.push('/');
    L.push('&IONS');
    L.push('/');
    L.push('&CELL');
    L.push("  press_conv_thr = 0.5");
    L.push('/');
    L.push('ATOMIC_SPECIES');
    L.push('  ' + e.s + '  ' + (e.kutle || 0) + '  ' + e.s + '.upf');
    L.push(y.tip === 'DIA' ? 'ATOMIC_POSITIONS alat' : 'ATOMIC_POSITIONS crystal');
    y.atomlar.forEach(function (p) { L.push('  ' + e.s + '  ' + p.map(function (v) { return f(v, 6); }).join('  ')); });
    var k = metal ? 14 : 8; if (y.ibrav === 4) k = metal ? 12 : 8;
    L.push('K_POINTS automatic');
    L.push('  ' + k + ' ' + k + ' ' + (y.ibrav === 4 ? Math.round(k / 1.6) : k) + '  0 0 0');
    return L.join('\n');
  }

  function vaspGirdi(e) {
    var y = yapi(e);
    if (!y || y.desteksiz) return null;
    var d = e.dft || {};
    var metal = !!METAL[e.kat];
    var P = [];
    P.push(e.s + ' ' + y.ad);
    P.push('  ' + f(y.a, 4));
    y.vektor.forEach(function (v) { P.push('  ' + v.map(function (x) { return f(x, 6).padStart(10); }).join(' ')); });
    P.push('  ' + e.s);
    P.push('  ' + y.atomlar.length);
    P.push('Direct');
    // Doğrudan koordinatlar ilkel hücreye göre (fcc/bcc/elmas için 0 ve 1/4 aynı kalır)
    y.atomlar.forEach(function (p) { P.push('  ' + p.map(function (v) { return f(v, 6); }).join('  ')); });
    var I = [];
    I.push('# INCAR — Materials Project (MPRelaxSet) ayarlarına dayalı başlangıç');
    I.push('PREC = Accurate');
    I.push('ENCUT = 520');
    I.push('EDIFF = 1E-6');
    I.push('ISIF = 3 ; IBRION = 2 ; NSW = 99');
    I.push('ISMEAR = ' + (metal ? '1 ; SIGMA = 0.1' : '0 ; SIGMA = 0.05'));
    I.push('LASPH = .TRUE.');
    if (d.magmom) { I.push('ISPIN = 2'); I.push('MAGMOM = ' + y.atomlar.length + '*' + d.magmom); }
    if (d.hubbard_u) {
      I.push('# Oksit/florürlerde DFT+U (MP değerleri, Dudarev):');
      I.push('# LDAU = .TRUE. ; LDAUTYPE = 2 ; LDAUL = 2 ; LDAUU = ' + (d.hubbard_u.O || d.hubbard_u.F) + ' ; LDAUJ = 0');
    }
    var pot = d.mp_potcar || d.pbe54;
    return { poscar: P.join('\n'), incar: I.join('\n'), potcar: pot ? ('PAW_PBE ' + pot + '  (POTCAR klasöründen: ' + pot + '/POTCAR)') : null };
  }

  function notlar(e) {
    var n = [], d = e.dft || {};
    if (e.z > 103) n.push({ t: 'uyari', m: 'Süper ağır element: yaygın pseudopotansiyel kütüphanelerinde bulunmaz; çalışmalar tam göreli (Dirac–Kohn–Sham) tüm-elektron yöntemleriyle yapılır.' });
    else if (e.z > 86 && e.kat !== 'aktinit' && !d.mp_potcar) n.push({ t: 'uyari', m: 'Bu element için standart SSSP/PseudoDojo kapsamı sınırlıdır; kullanmadan önce tabloları kontrol edin.' });
    if (e.kat === 'lantanit' || e.kat === 'aktinit') n.push({ t: 'uyari', m: (e.kat === 'lantanit' ? '4f' : '5f') + ' elektronları lokalizedir: standart GGA bunları fazla delokalize eder. Seçenekler: f-çekirdekte pseudopotansiyel (VASP _3/_2), DFT+U (U ≈ 5–8 eV tipik), hibrit fonksiyonel ya da DMFT. Spin-yörünge etkisi önemlidir.' });
    if (d.magmom) n.push({ t: 'bilgi', m: 'Manyetik olabilir: spin-polarize hesap yapın (QE: nspin = 2, starting_magnetization; VASP: ISPIN = 2, MAGMOM = ' + d.magmom + ' μB başlangıç). Antiferromanyetik düzenler için süper hücre gerekir.' });
    if (d.hubbard_u) n.push({ t: 'bilgi', m: 'Materials Project, bu elementin oksit ve florürlerinde Hubbard U = ' + (d.hubbard_u.O || d.hubbard_u.F) + ' eV (d orbitali, Dudarev yöntemi) kullanır. QE 7.1+ sözdizimi: "HUBBARD {ortho-atomic}" kartında "U ' + e.s + '-' + (e.periyot === 4 ? '3d' : e.periyot === 5 ? '4d' : '5d') + ' ' + (d.hubbard_u.O || d.hubbard_u.F) + '". U değerini kendi sisteminiz için doğrusal tepki (hp.x) ile hesaplamak daha güvenilirdir.' });
    if (e.z >= 55 && e.z <= 103) n.push({ t: 'bilgi', m: 'Ağır element: göreli etkiler belirgindir. Bant yapısı, topolojik özellikler ve manyetik anizotropi için tam göreli (FR) pseudopotansiyel ve spin-yörünge (QE: lspinorb = .true., noncolin = .true.; VASP: LSORBIT = .TRUE.) kullanın.' });
    if (e.kat === 'soygaz' || (e.faz === 'gaz' && e.kat !== 'soygaz') || e.s === 'C' || e.s === 'I' || e.s === 'Br' || e.s === 'P' || e.s === 'S' || e.s === 'Se' || e.s === 'Te') n.push({ t: 'bilgi', m: 'Katı fazı zayıf (van der Waals) etkileşimlerle bir arada duruyorsa ya da katmanlıysa (grafit, siyah fosfor…) dağılma düzeltmesi ekleyin: DFT-D3 (QE: vdw_corr = \'grimme-d3\'; VASP: IVDW = 11) veya vdW-DF/rVV10.' });
    if (e.s === 'H' || e.s === 'He' || e.s === 'Li') n.push({ t: 'bilgi', m: 'Hafif atom: sıfır nokta titreşim enerjisi ve nükleer kuantum etkileri yapıyı etkileyebilir (fonon hesabı, gerekirse yol-integrali MD).' });
    if (e.kat === 'gecis' && e.periyot === 4 && e.grup <= 7) n.push({ t: 'bilgi', m: 'Erken 3d metali: 3s/3p yarı-çekirdek durumlarını değerlikte tutan pseudopotansiyeller (QE "spn", VASP _pv/_sv) daha güvenilirdir.' });
    if (e.kat === 'alkali' || e.kat === 'toprak') n.push({ t: 'bilgi', m: 'Alkali / toprak alkali: yarı-çekirdek s ve p durumlarını içeren pseudopotansiyel (QE "spn", VASP _sv/_pv) özellikle iyonik bileşiklerde önerilir.' });
    if (e.kat === 'gsonrasi' || e.s === 'Ge') n.push({ t: 'bilgi', m: 'Dolu d kabuğu (n−1)d¹⁰ değerlik bandına yakındır; "dn" ya da VASP _d pseudopotansiyelleri bant boşluklarını ve örgü sabitlerini iyileştirir.' });
    return n;
  }

  window.DFT = { KUTUPHANELER: KUTUPHANELER, potcarAcikla: potcarAcikla, qeGirdi: qeGirdi, vaspGirdi: vaspGirdi, notlar: notlar, yapi: yapi, KRISTAL_AD: KRISTAL_AD, METAL: METAL };
})();
