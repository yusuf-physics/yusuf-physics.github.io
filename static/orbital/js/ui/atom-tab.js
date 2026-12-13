/* Atom simülatörü sekmesi */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};
  var E = function () { return AOS.Electron; };
  var $ = function (id) { return document.getElementById(id); };

  var state = { Z: 6, N: 6, E: 6 };
  var view = 'orbital';
  var selOrb = null; // {n,l,m}
  var viewer = null, bohrAnim = null;
  var lastKey = '';

  var ANION_NAMES = { H: 'hidrür', C: 'karbür', N: 'nitrür', O: 'oksit', F: 'florür', Si: 'silisür', P: 'fosfür', S: 'sülfür', Cl: 'klorür', As: 'arsenür', Se: 'selenür', Br: 'bromür', Te: 'tellürür', I: 'iyodür', At: 'astatür' };
  var ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
  var SHELL_NAMES = ['K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R'];
  var L_COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#cc5de8', '#ffd43b'];

  // ------------------------------------------------------------
  function el() { return AOS.el(state.Z); }
  function charge() { return state.Z - state.E; }

  function log(msg, cls) {
    var box = $('atom-log');
    var d = document.createElement('div');
    if (cls) d.className = cls;
    var t = new Date();
    d.innerHTML = '<time>' + String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0') + '</time>' + msg;
    box.insertBefore(d, box.firstChild);
    while (box.children.length > 60) box.removeChild(box.lastChild);
  }

  function speciesSymbolHtml(Z, A, q) {
    var e = AOS.el(Z);
    return '<sup>' + A + '</sup>' + (e ? e.sym : '?') + AOS.chargeHtml(q);
  }

  function isotopeName(Z, A) {
    if (Z === 1 && A === 1) return 'Protiyum (hidrojen-1)';
    if (Z === 1 && A === 2) return 'Döteryum (hidrojen-2, D)';
    if (Z === 1 && A === 3) return 'Trityum (hidrojen-3, T)';
    var e = AOS.el(Z);
    return (e ? e.name : '?') + '-' + A;
  }

  function speciesName(Z, Ne) {
    var e = AOS.el(Z), q = Z - Ne;
    if (!e) return '?';
    if (Ne === 0) return 'Çıplak çekirdek (tamamen iyonlaşmış ' + e.name.toLowerCase() + ')';
    if (q === 0) return e.name + ' atomu (nötr)';
    if (q > 0) {
      var multi = (e.cat === 'transition' || e.cat === 'post-transition' || e.cat === 'lanthanide' || e.cat === 'actinide') && e.ox && e.ox.filter(function (x) { return x > 0; }).length > 1;
      var nm = multi && q < ROMAN.length ? e.name + '(' + ROMAN[q] + ') iyonu' : e.name + ' katyonu';
      if (Ne === 1 && Z > 1) nm += ' – hidrojen benzeri iyon';
      return nm;
    }
    var an = ANION_NAMES[e.sym];
    if (an && e.ox && e.ox.indexOf(q) >= 0) return an.charAt(0).toUpperCase() + an.slice(1) + ' iyonu (' + e.name.toLowerCase() + ' anyonu)';
    return e.name + ' anyonu';
  }

  function speciesType(Z, Ne) {
    var q = Z - Ne;
    if (Ne === 0) return { t: 'Çıplak çekirdek', cls: 'warn' };
    if (q === 0) return { t: 'Nötr atom', cls: 'good' };
    if (q > 0) return { t: 'Katyon (+' + q + ')', cls: 'info' };
    return { t: 'Anyon (' + q + ')', cls: 'info' };
  }

  // ------------------------------------------------------------
  function setState(Z, N, Ne, reason, quiet) {
    var prev = { Z: state.Z, N: state.N, E: state.E };
    Z = AOS.clamp(Math.round(Z), 1, 118);
    N = AOS.clamp(Math.round(N), 0, 320);
    Ne = AOS.clamp(Math.round(Ne), 0, Z + 4);
    state = { Z: Z, N: N, E: Ne };
    if (!quiet) describeChange(prev, state, reason);
    if (prev.Z !== Z || prev.E !== Ne) selOrb = null;
    render();
  }
  AOS.setAtom = function (Z, A, Ne) {
    var N = A != null ? A - Z : AOS.Nuclear.mostStableA(Z) - Z;
    setState(Z, N, Ne != null ? Ne : Z, 'select');
  };

  function describeChange(p, c, reason) {
    var ep = AOS.el(p.Z), ec = AOS.el(c.Z);
    var Ap = p.Z + p.N, Ac = c.Z + c.N;
    var msgs = [];
    if (reason === 'select') {
      log('<b>' + speciesSymbolHtml(c.Z, Ac, c.Z - c.E) + '</b> seçildi: ' + speciesName(c.Z, c.E) + ', ' + isotopeName(c.Z, Ac) + '.', 'good');
      return;
    }
    if (p.Z !== c.Z) {
      msgs.push('<b>Proton ' + (c.Z > p.Z ? 'eklendi' : 'çıkarıldı') + '</b>: atom numarası ' + p.Z + ' → ' + c.Z + '. Element değişti: <b>' + ep.name + ' → ' + ec.name + '</b>. (Kimliği belirleyen proton sayısıdır.)');
      if (c.E === p.E && c.Z !== c.E) msgs.push('Elektron sayısı değişmediği için tür artık ' + (c.Z > c.E ? 'katyon' : 'anyon') + ': ' + speciesSymbolHtml(c.Z, Ac, c.Z - c.E) + '.');
    }
    if (p.N !== c.N && p.Z === c.Z) {
      msgs.push('<b>Nötron ' + (c.N > p.N ? 'eklendi' : 'çıkarıldı') + '</b>: ' + isotopeName(p.Z, Ap) + ' → <b>' + isotopeName(c.Z, Ac) + '</b>. Kimyasal özellikler neredeyse aynı kalır; kütle ve çekirdek kararlılığı değişir.');
    }
    if (p.E !== c.E && p.Z === c.Z) {
      if (c.E < p.E) {
        var ie = E().ionizationEnergy(c.Z, p.E);
        msgs.push('<b>Elektron koparıldı</b> (iyonlaşma): ' + speciesSymbolHtml(c.Z, Ac, c.Z - p.E) + ' → ' + speciesSymbolHtml(c.Z, Ac, c.Z - c.E) + '. Gereken enerji ≈ <b>' + AOS.fmt(ie.value, 0) + ' kJ/mol</b> (' + AOS.fmt(ie.value / AOS.CONST.eV_kJmol, 2) + ' eV, ' + ie.source + ').');
      } else {
        var ea = E().electronAffinity(c.Z, p.E);
        var txt = ea.value == null ? 'enerji açığa çıkmaz – oluşan anyon gaz fazında bağlı değildir' : (ea.value >= 0 ? AOS.fmt(ea.value, 0) + ' kJ/mol enerji açığa çıkar' : AOS.fmt(-ea.value, 0) + ' kJ/mol enerji gerekir (itme baskın)');
        msgs.push('<b>Elektron eklendi</b>: ' + speciesSymbolHtml(c.Z, Ac, c.Z - p.E) + ' → ' + speciesSymbolHtml(c.Z, Ac, c.Z - c.E) + '. ' + txt + ' (' + ea.source + ').');
      }
    }
    var nuc = AOS.Nuclear.analyze(c.Z, c.N);
    if (nuc.unbound) msgs.push('<span style="color:#ffa94d">⚠ Bu çekirdek bağlı değil: ' + (nuc.modes[0] === 'n' ? 'nötron' : 'proton') + ' anında salınır.</span>');
    if (msgs.length) log(msgs.join(' '), nuc.unbound ? 'warn' : '');
  }

  // ------------------------------------------------------------
  function render() {
    var e = el(), q = charge(), A = state.Z + state.N;
    $('in-p').value = state.Z; $('in-n').value = state.N; $('in-e').value = state.E;
    var occ = E().configFor(state.Z, state.E);
    var nuc = AOS.Nuclear.analyze(state.Z, state.N);
    var list = E().occList(occ, 'madelung');
    if (!selOrb) {
      var last = E().lastElectronQN(occ);
      selOrb = last ? { n: last.n, l: last.l, m: last.l === 0 ? 0 : (last.l === 1 ? 1 : 0) } : { n: 1, l: 0, m: 0 };
    }
    renderInfo(e, occ, nuc, q, A);
    renderOrbitalList(occ);
    renderView(occ);
    renderCharts(occ, nuc);
    document.querySelectorAll('#ptable .cell').forEach(function (c) { c.classList.toggle('cur', +c.dataset.z === state.Z); });
  }

  // ---------------------------- BİLGİ PANELİ ----------------------------
  function kv(rows) {
    return '<table class="kv">' + rows.filter(Boolean).map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>';
  }
  function val(x, unit, d) { return x == null ? '<span class="muted">bilinmiyor</span>' : AOS.fmt(x, d == null ? 2 : d) + (unit ? ' ' + unit : ''); }
  function KtoC(K) { return K == null ? '' : ' <span class="muted">(' + AOS.fmt(K - 273.15, 1) + ' °C)</span>'; }

  function renderInfo(e, occ, nuc, q, A) {
    var cat = AOS.CATEGORY[e.cat] || { tr: e.cat, color: '#888' };
    var st = speciesType(state.Z, state.E);
    var html = '';

    // --- Kimlik ---
    html += '<div class="card"><div class="el-hero">' +
      '<div class="el-tile" style="border-color:' + cat.color + ';background:linear-gradient(160deg,' + cat.color + '33, transparent)">' +
      '<div class="z">' + e.z + '</div><div class="a">A=' + A + '</div>' +
      '<div class="sym">' + e.sym + AOS.chargeHtml(q) + '</div><div class="nm">' + e.name + '</div><div class="ms">' + AOS.fmt(e.mass, 3) + ' u</div></div>' +
      '<div><div class="ttl">' + speciesName(state.Z, state.E) + '</div>' +
      '<div class="sub">' + isotopeName(state.Z, A) + ' · <span style="color:' + cat.color + '">' + cat.tr + '</span></div>' +
      '<div style="margin-top:6px"><span class="tag ' + st.cls + '">' + st.t + '</span> ' +
      (nuc.unbound ? '<span class="tag bad">Bağlı olmayan çekirdek</span>' : nuc.stable ? '<span class="tag good">Kararlı çekirdek</span>' : '<span class="tag warn">Radyoaktif</span>') + '</div>' +
      '<div class="small muted" style="margin-top:6px">Gösterim: <span class="mono" style="font-size:15px;color:#fff">' + speciesSymbolHtml(state.Z, A, q) + '</span> · ' +
      'p⁺ = ' + state.Z + ', n⁰ = ' + state.N + ', e⁻ = ' + state.E + '</div></div></div>';
    var iso = AOS.el(state.E);
    var isoTxt = '';
    if (q !== 0 && iso && state.E > 0) isoTxt = 'Bu tür <b>' + iso.name + '</b> atomuyla (' + state.E + ' elektron) <b>izoelektroniktir</b>.';
    var core = E().nobleCore(occ);
    var cfgPlain = E().formatConfig(occ, { full: true });
    var nobleMatch = null;
    E().NOBLE.forEach(function (ng) { if (ng[0] === state.E) nobleMatch = ng[1]; });
    if (nobleMatch && q !== 0) isoTxt += ' <span class="tag good">Soy gaz dizilimi (' + nobleMatch + ')</span>';
    if (isoTxt) html += '<div class="note">' + isoTxt + '</div>';
    html += '</div>';

    // --- Çekirdek ---
    var N = AOS.Nuclear;
    var modes = nuc.modes.map(function (m) { return '<b>' + (N.MODE_TR[m] || m) + '</b>'; }).join(', ');
    var dtr = '';
    if (!nuc.stable && nuc.modes.length) {
      var d = N.daughter(state.Z, state.N, nuc.modes[0]);
      if (d.Z >= 1) dtr = N.nuclideLabel(d.Z, d.Z + d.N, true) + ' (' + AOS.el(d.Z).name + ') + ' + d.emitted;
    }
    var stab;
    if (nuc.unbound) stab = '<span class="tag bad">Bağlı değil</span>';
    else if (nuc.stable) stab = '<span class="tag good">Kararlı</span>';
    else stab = '<span class="tag warn">Radyoaktif</span>' + (nuc.predicted ? ' <span class="tag info">model tahmini</span>' : '');
    html += '<details class="card" open><summary>Çekirdek</summary>';
    html += '<div class="kpis"><div class="kpi"><div class="v">' + AOS.fmt(nuc.BperA, 3) + '</div><div class="k">MeV / nükleon</div></div>' +
      '<div class="kpi"><div class="v">' + AOS.fmt(nuc.B, 1) + '</div><div class="k">Toplam bağ enerjisi (MeV)</div></div>' +
      '<div class="kpi"><div class="v">' + AOS.fmt(nuc.mass, 4) + '</div><div class="k">Atom kütlesi (u)</div></div></div>';
    html += kv([
      ['Kararlılık', stab],
      nuc.abundance != null ? ['Doğal bolluk', AOS.fmt(nuc.abundance, nuc.abundance < 1 ? 4 : 2) + ' %'] : null,
      !nuc.stable ? ['Bozunma türü', modes || '—'] : null,
      !nuc.stable ? ['Yarı ömür', N.formatHalfLife(nuc.halfLife) + (nuc.halfLifeEstimated ? ' <span class="tag info">Viola–Seaborg tahmini</span>' : '')] : null,
      dtr ? ['Ürün (kız çekirdek)', dtr] : null,
      ['N / Z oranı', AOS.fmt(nuc.NZ, 3) + ' <span class="muted">(kararlılık vadisi ≈ ' + AOS.fmt((A - N.betaStableZ(A)) / Math.max(N.betaStableZ(A), 1), 2) + ')</span>'],
      ['Kütle eksikliği', AOS.fmt(nuc.massDefect, 5) + ' u = ' + AOS.fmt(nuc.massDefect * AOS.CONST.u_MeV, 2) + ' MeV/c²'],
      ['Bağ enerjisi kaynağı', nuc.Bsource],
      ['Çekirdek yarıçapı', AOS.fmt(nuc.radius, 2) + ' fm <span class="muted">(R = 1,2·A<sup>1/3</sup>; atomdan ~' + AOS.sci((e.rAt || 100) * 1000 / nuc.radius, 2) + ' kat küçük)</span>'],
      ['Son nötron ayırma enerjisi Sₙ', nuc.q.Sn != null ? AOS.fmt(nuc.q.Sn, 2) + ' MeV' : '—'],
      ['Son proton ayırma enerjisi Sₚ', nuc.q.Sp != null ? AOS.fmt(nuc.q.Sp, 2) + ' MeV' : '—'],
      ['Q değerleri (MeV)', 'β⁻: ' + AOS.fmt(nuc.q.betaMinus, 2) + ' · EC: ' + AOS.fmt(nuc.q.ec, 2) + ' · α: ' + AOS.fmt(nuc.q.alpha, 2)],
      (nuc.magicZ || nuc.magicN) ? ['Sihirli sayılar', (nuc.magicZ && nuc.magicN ? '<span class="tag good">Çift sihirli</span> ' : '') + (nuc.magicZ ? 'Z = ' + state.Z + ' ' : '') + (nuc.magicN ? 'N = ' + state.N : '') + ' <span class="muted">(dolu çekirdek kabuğu → ek kararlılık)</span>'] : null
    ]);
    if (!nuc.stable && nuc.modes[0] && N.MODE_EXPLAIN[nuc.modes[0]]) html += '<div class="note warn">' + N.MODE_EXPLAIN[nuc.modes[0]] + '</div>';
    if (nuc.note) html += '<div class="note">' + nuc.note + '</div>';
    if (nuc.predicted && !nuc.unbound) html += '<div class="small muted">Bu çekirdek veri tablosunda yok; bozunma türü Weizsäcker kütle formülünden hesaplanan Q değerleri ve kararlılık vadisine uzaklıkla tahmin edildi.</div>';
    var isos = N.knownIsotopes(state.Z);
    if (isos.length) {
      html += '<h4>Bilinen izotoplar</h4><div>' + isos.map(function (i) {
        var cls = 'chip click ' + (i.stable ? 'stable' : 'radio') + (i.a === A ? ' cur' : '');
        var t = i.stable ? 'kararlı' + (i.ab != null ? ', %' + AOS.fmt(i.ab, 3) : '') : (i.modes || []).join('/') + ', T½ ' + N.formatHalfLife(i.t);
        return '<span class="' + cls + '" data-iso="' + i.a + '" title="' + t + '">' + N.nuclideLabel(state.Z, i.a, true) + '</span>';
      }).join('') + '</div><div class="small muted">Yeşil: kararlı · turuncu: radyoaktif. Tıklayarak seçin.</div>';
    }
    html += '</details>';

    // --- Elektron dizilimi ---
    var unp = E().unpairedCount(occ);
    var term = E().termSymbol(occ, state.Z, state.E);
    var val2 = E().valenceInfo(state.Z, occ);
    var lq = E().lastElectronQN(occ);
    var shells = E().shellCounts(occ);
    html += '<details class="card" open><summary>Elektron dizilimi</summary>';
    html += '<div class="mono" style="font-size:16px;color:#fff;margin-bottom:4px">' + E().formatConfig(occ, { html: true }) + '</div>';
    html += '<div class="small muted mono" style="margin-bottom:8px">' + E().formatConfig(occ, { html: true, full: true }) + '</div>';
    if (state.E === state.Z && E().EXCEPTIONS[state.Z]) html += '<div class="note warn"><b>Aufbau istisnası!</b> Madelung kuralı ' + E().formatConfig(E().aufbau(state.Z), { html: true }) + ' öngörür. ' + E().EXCEPTION_REASON[state.Z] + '</div>';
    if (q > 0 && state.E > 0 && (e.block === 'd' || e.block === 'f')) html += '<div class="note">Geçiş metali katyonlarında elektronlar önce en dıştaki <b>ns</b> orbitalinden koparılır (4s, 3d\'den önce boşalır) – çünkü iyonda (n−1)d orbitali ns\'den daha düşük enerjilidir.</div>';
    html += '<h4>Orbital diyagramı <span class="small muted">(kutuya tıkla → 3B görüntüle)</span></h4><div class="obox-wrap">';
    E().occList(occ).forEach(function (s) {
      var boxes = E().orbitalBoxes(s.n, s.l, s.e);
      html += '<div class="obox-group"><div class="obox-row">' + boxes.map(function (b) {
        var sel = selOrb && selOrb.n === s.n && selOrb.l === s.l && selOrb.m === b.m;
        return '<div class="obox' + (sel ? ' sel' : '') + '" data-n="' + s.n + '" data-l="' + s.l + '" data-m="' + b.m + '" title="' + AOS.Orbitals.orbitalName(s.n, s.l, b.m) + '">' +
          (b.up ? '<span class="up">↑</span>' : '') + (b.down ? '<span class="dn">↓</span>' : '') + '</div>';
      }).join('') + '</div><div class="lab">' + s.label + '</div></div>';
    });
    html += '</div>';
    var muSO = Math.sqrt(unp * (unp + 2));
    html += kv([
      ['Kabuklara dağılım', shells.map(function (c, i) { return SHELL_NAMES[i] + ':' + c; }).join(' · ') || '—'],
      ['Değerlik elektronu', val2.count + (val2.subshells.length ? ' <span class="muted">(' + val2.subshells.map(function (s) { return s.label + AOS.sup(s.e); }).join(' ') + ')</span>' : '')],
      ['Eşleşmemiş elektron', unp + ' → <b>' + (unp ? 'Paramanyetik' : 'Diyamanyetik') + '</b>' + (unp ? ' <span class="muted">(μ<sub>spin</sub> = √(n(n+2)) = ' + AOS.fmt(muSO, 2) + ' μ<sub>B</sub>)</span>' : '')],
      ['Temel hal terim sembolü', '<span class="mono" style="font-size:15px">' + term.text + '</span>' + (term.S != null ? ' <span class="muted">(S = ' + AOS.fmt(term.S, 1) + ', L = ' + term.L + ', J = ' + AOS.fmt(term.J, 1) + ')</span>' : '')],
      lq ? ['Son elektronun kuantum sayıları', 'n = ' + lq.n + ', ℓ = ' + lq.l + ', mℓ = ' + lq.ml + ', mₛ = ' + lq.ms + ' <span class="muted">(' + lq.label + ')</span>'] : null
    ]);
    // Slater tablosu
    var rows = E().occList(occ).map(function (s) {
      var z = E().slaterZeff(state.Z, occ, s.n, s.l);
      var rmean = AOS.Orbitals.meanRadius(s.n, s.l, Math.max(z.zeff, 0.1)) * AOS.CONST.a0_pm;
      var en = -AOS.CONST.Ry_eV * z.zeff * z.zeff / (z.nstar * z.nstar);
      return '<tr><td>' + s.label + AOS.sup(s.e) + '</td><td>' + AOS.fmt(z.sigma, 2) + '</td><td><b>' + AOS.fmt(z.zeff, 2) + '</b></td><td>' + AOS.fmt(rmean, 0) + '</td><td>' + AOS.fmt(en, 1) + '</td></tr>';
    }).join('');
    if (rows) html += '<h4>Etkin çekirdek yükü (Slater kuralları)</h4><table class="grid"><tr><th>Alt kabuk</th><th>Perdeleme σ</th><th>Z<sub>eff</sub></th><th>⟨r⟩ pm</th><th>E ≈ eV</th></tr>' + rows + '</table><div class="small muted">Z<sub>eff</sub> = Z − σ. İç elektronlar dış elektronları çekirdekten "perdeler". ⟨r⟩ ve E hidrojen benzeri yaklaşımla hesaplanmıştır.</div>';
    html += '</details>';

    // --- Enerjiler ---
    var ieNext = E().ionizationEnergy(state.Z, state.E);
    var eaNext = E().electronAffinity(state.Z, state.E);
    var totalIE = 0, ieSrc = 'deneysel';
    for (var k = state.Z; k > state.E; k--) { var r = E().ionizationEnergy(state.Z, k); totalIE += r.value || 0; if (r.source !== 'deneysel') ieSrc = 'kısmen tahmini'; }
    html += '<details class="card" open><summary>İyonlaşma ve elektron ilgisi</summary>';
    html += kv([
      ['Bir elektron daha koparmak', state.E > 0 ? '<b>' + AOS.fmt(ieNext.value, 1) + ' kJ/mol</b> = ' + AOS.fmt(ieNext.value / AOS.CONST.eV_kJmol, 2) + ' eV <span class="muted">(IE' + AOS.sub(ieNext.order) + ', ' + ieNext.source + ')</span>' : '—'],
      ['Bir elektron eklemek', eaNext.value == null ? '<span class="muted">Bağlı anyon oluşmaz (enerji kazancı yok)</span>' : (eaNext.value >= 0 ? AOS.fmt(eaNext.value, 1) + ' kJ/mol <span class="muted">açığa çıkar</span>' : AOS.fmt(-eaNext.value, 0) + ' kJ/mol <span class="muted">gerekir</span>') + ' <span class="muted">(' + eaNext.source + ')</span>'],
      q > 0 ? ['Nötrden bu iyona toplam enerji', AOS.fmt(totalIE, 0) + ' kJ/mol <span class="muted">(' + ieSrc + ')</span>'] : null,
      ['Birinci iyonlaşma enerjisi (nötr)', val(e.ie && e.ie[0], 'kJ/mol', 1)],
      ['Elektron ilgisi (nötr)', e.ea == null ? '<span class="muted">bağlı anyon yok</span>' : AOS.fmt(e.ea, 1) + ' kJ/mol']
    ]);
    if (q < -1) html += '<div class="note warn">Çoklu yüklü anyonlar (ör. O²⁻, N³⁻) <b>gaz fazında kararsızdır</b>: ikinci elektron, zaten negatif olan iyon tarafından itilir (EA₂ < 0). Bu iyonlar yalnızca iyonik kristal örgüsünde, örgü enerjisi sayesinde kararlıdır.</div>';
    if (q < 0 && e.ea == null && q === -1) html += '<div class="note warn">' + e.name + ' atomunun elektron ilgisi pozitif değildir; tek yüklü anyonu gaz fazında kendiliğinden elektron kaybeder.</div>';
    if (q > 0 && e.ox && e.ox.indexOf(q) >= 0) html += '<div class="note good">+' + q + ' yükü ' + e.name + ' için <b>yaygın bir yükseltgenme basamağıdır</b>.</div>';
    else if (q > 0 && e.ox && e.ox.length && Math.max.apply(null, e.ox) < q) html += '<div class="note warn">+' + q + ' yükü kimyasal bileşiklerde görülmez (en yüksek yaygın basamak +' + Math.max.apply(null, e.ox) + '). Bu kadar yüksek iyonlaşma ancak plazmada, hızlandırıcılarda ya da yıldızlarda gerçekleşir.</div>';
    if (q < 0 && e.ox && e.ox.indexOf(q) >= 0) html += '<div class="note good">' + q + ' yükü ' + e.name + ' için yaygın bir yükseltgenme basamağıdır.</div>';
    html += '</details>';

    // --- Kimyasal özellikler ---
    var ionR = e.ionic && e.ionic[String(q)];
    html += '<details class="card" open><summary>Kimyasal özellikler</summary>';
    html += kv([
      ['Kategori', '<span style="color:' + cat.color + '">' + cat.tr + '</span>'],
      ['Grup / Periyot / Blok', e.group + ' / ' + e.period + ' / ' + e.block],
      ['Elektronegatiflik (Pauling)', val(e.en, '', 2)],
      ['Yaygın yükseltgenme basamakları', e.ox && e.ox.length ? e.ox.map(function (x) { return (x > 0 ? '+' : '') + x; }).join(', ') : '—'],
      ['Atom yarıçapı', val(e.rAt, 'pm', 0)],
      ['Kovalent yarıçap', val(e.rCov, 'pm', 0)],
      ['van der Waals yarıçapı', val(e.rVdw, 'pm', 0)],
      q !== 0 ? ['İyon yarıçapı (bu yük)', ionR ? AOS.fmt(ionR, 1) + ' pm <span class="muted">(Shannon, KS 6) · atoma göre ' + (ionR < (e.rAt || ionR) ? 'küçük' : 'büyük') + '</span>' : '<span class="muted">tablo değeri yok</span>'] : null,
      e.ionic && Object.keys(e.ionic).length ? ['Bilinen iyon yarıçapları', Object.keys(e.ionic).map(function (k2) { var qq = parseInt(k2, 10); return e.sym + AOS.chargeSup(qq) + ': ' + e.ionic[k2] + ' pm'; }).join(' · ')] : null
    ]);
    html += '<div class="explain" style="margin-top:6px">' + reactivityText(e, q, occ) + '</div>';
    html += '<h4>Olası bileşikler ve bağ türü</h4>' + compoundsText(e);
    html += '</details>';

    // --- Fiziksel ---
    html += '<details class="card"><summary>Fiziksel özellikler <span class="small muted">(nötr element, 25 °C)</span></summary>';
    html += kv([
      ['Hal', AOS.PHASE_TR[e.phase] || e.phase],
      ['Görünüm', e.appearance || '—'],
      ['Erime noktası', e.mp != null ? AOS.fmt(e.mp, 2) + ' K' + KtoC(e.mp) : '<span class="muted">—</span>'],
      ['Kaynama noktası', e.bp != null ? AOS.fmt(e.bp, 2) + ' K' + KtoC(e.bp) : '<span class="muted">—</span>'],
      ['Yoğunluk', e.density != null ? AOS.sci(e.density, 4) + ' g/cm³' : '—'],
      ['Kristal yapı', AOS.CRYSTAL_TR[e.crystal] || '—'],
      ['Manyetik davranış (katı/sıvı)', AOS.MAGNETIC_TR[e.magnetic] || '—'],
      ['Isıl iletkenlik', val(e.thermal, 'W/(m·K)', 2)],
      ['Atomlaşma entalpisi', val(e.hAtom, 'kJ/mol', 1)],
      ['Yer kabuğunda bolluk', e.crust != null ? AOS.sci(e.crust, 3) + ' mg/kg' : '—'],
      ['Keşif', e.discovery || '—'],
      ['Kullanım alanları', e.uses || '—']
    ]);
    if (e.fact) html += '<div class="note">💡 ' + e.fact + '</div>';
    html += '</details>';

    // --- İletkenlik ---
    var et = { conductor: 'İletken (metal)', semimetal: 'Yarı metal', semiconductor: 'Yarı iletken', insulator: 'Yalıtkan', unknown: 'Bilinmiyor' }[e.elecType] || '—';
    html += '<details class="card" open><summary>Elektriksel iletkenlik</summary>';
    html += kv([
      ['Tür', '<b>' + et + '</b>'],
      ['İletkenlik σ', e.cond != null ? AOS.sci(e.cond, 3) + ' S/m' : '—'],
      ['Özdirenç ρ = 1/σ', e.cond ? AOS.sci(1e8 / e.cond, 3) + ' µΩ·cm' : '—'],
      ['Bant aralığı', e.bandGap != null ? AOS.fmt(e.bandGap, 2) + ' eV' : (e.elecType === 'conductor' ? '0 (bantlar örtüşür)' : '—')]
    ]);
    html += '<canvas class="chart short" id="chart-band"></canvas>';
    html += '<div class="explain">' + conductionText(e, q) + '</div>';
    html += '</details>';

    // --- Spektrum ---
    html += '<details class="card" open><summary>Emisyon spektrumu</summary><div id="spectrum-box"></div></details>';

    $('atom-info').innerHTML = html;
    // olaylar
    $('atom-info').querySelectorAll('[data-iso]').forEach(function (c) {
      c.addEventListener('click', function () { var a = +c.dataset.iso; setState(state.Z, a - state.Z, state.E, null); });
    });
    $('atom-info').querySelectorAll('.obox').forEach(function (b) {
      b.addEventListener('click', function () { selOrb = { n: +b.dataset.n, l: +b.dataset.l, m: +b.dataset.m }; $('chk-all').checked = false; if (view !== 'orbital' && view !== 'slice') setView('orbital'); render(); });
    });
    AOS.Charts.bandDiagram($('chart-band'), e.elecType, e.bandGap);
    renderSpectrum(e, q, A);
  }

  function reactivityText(e, q, occ) {
    var t = '';
    var c = e.cat;
    if (c === 'alkali') t = 'Tek değerlik elektronu (ns¹) çekirdekten iyi perdelenmiştir; IE₁ çok düşüktür. Elektronu kolayca vererek <b>+1</b> iyonu ve soy gaz dizilimi kazanır. Suyla şiddetle tepkimeye girip hidroksit ve H₂ oluşturur; gruptan aşağı inildikçe tepkime hızlanır.';
    else if (c === 'alkaline-earth') t = 'İki değerlik elektronunu (ns²) vererek <b>+2</b> iyonu oluşturur. Alkali metallerden daha az tepkimelidir. Oksitleri bazik karakterlidir.';
    else if (c === 'transition') t = 'Kısmen dolu d orbitalleri nedeniyle <b>çok sayıda yükseltgenme basamağı</b>, renkli bileşikler, kompleks iyon oluşumu ve katalitik etkinlik gösterir. Eşleşmemiş d elektronları manyetizmaya yol açar.';
    else if (c === 'post-transition') t = 'Metalik karakterli ama geçiş metallerinden daha yumuşak ve düşük erime noktalı. Ağır olanlarda "eylemsiz çift etkisi" nedeniyle grup değerliğinden 2 eksik yükseltgenme basamağı da kararlıdır.';
    else if (c === 'metalloid') t = 'Metal ile ametal arasında özellikler gösterir. Genelde kovalent bağ yapar, amfoter oksitler oluşturur; çoğu yarı iletkendir.';
    else if (c === 'nonmetal') t = 'Elektron alma ya da ortaklaşma eğilimi yüksektir. Diğer ametallerle <b>kovalent</b>, metallerle <b>iyonik</b> bağ yapar. Oksitleri asidik karakterlidir.';
    else if (c === 'halogen') t = 'Değerlik kabuğu ns²np⁵: okteti tamamlamak için bir elektron almaya çok isteklidir (yüksek elektron ilgisi). İki atomlu moleküller (X₂) oluşturur; metallerle tuz (halojenür) yapar. Flor en elektronegatif elementtir.';
    else if (c === 'noble-gas') t = 'Değerlik kabuğu tam dolu (ns²np⁶): çok yüksek IE, sıfıra yakın elektron ilgisi → kimyasal olarak <b>neredeyse eylemsiz</b>. Ağır soy gazlar (Kr, Xe) F ve O ile bileşik oluşturabilir.';
    else if (c === 'lanthanide') t = '4f orbitalleri iç kısımda kaldığından kimyasal davranışları birbirine çok benzer; tipik olarak <b>+3</b> iyonları oluşturur. "Lantanit büzülmesi" sonraki elementlerin yarıçapını etkiler.';
    else if (c === 'actinide') t = 'Tümü radyoaktiftir. 5f orbitalleri bağlanmaya daha fazla katılır; erken aktinitler çok sayıda yükseltgenme basamağı gösterir (U: +3…+6).';
    if (q !== 0) {
      var ne2 = E().occList(occ);
      var half = ne2.filter(function (s) { return s.l > 0 && s.e === 2 * s.l + 1; });
      var full = ne2.filter(function (s) { return s.l > 1 && s.e === 2 * (2 * s.l + 1); });
      if (half.length) t += ' Bu iyonda <b>yarı dolu</b> ' + half.map(function (s) { return s.label; }).join(', ') + ' alt kabuğu var → ek kararlılık (ör. Fe³⁺ 3d⁵, Mn²⁺ 3d⁵).';
      else if (full.length && q > 0) t += ' Bu iyonda <b>tam dolu</b> d alt kabuğu var (psödo soy gaz, ör. Zn²⁺, Ag⁺).';
    }
    return t;
  }

  function gcd(a, b) { return b ? gcd(b, a % b) : a; }
  function formula(cSym, cq, aSym, aq) {
    var a = Math.abs(aq), c = Math.abs(cq), g = gcd(a, c);
    var nc = a / g, na = c / g;
    var sub = function (n) { return n > 1 ? '<sub>' + n + '</sub>' : ''; };
    return cSym + sub(nc) + aSym + sub(na);
  }
  function compoundsText(e) {
    var pos = (e.ox || []).filter(function (x) { return x > 0; }), neg = (e.ox || []).filter(function (x) { return x < 0; });
    var out = [];
    function bondType(other) { var o = AOS.elSym(other); if (e.en == null || !o || o.en == null) return ''; var d = Math.abs(e.en - o.en); return d < 0.4 ? 'apolar kovalent' : d < 1.7 ? 'polar kovalent' : 'iyonik'; }
    if (e.cat === 'noble-gas') return '<div class="small">Normal koşullarda bileşik oluşturmaz' + (e.sym === 'Xe' || e.sym === 'Kr' ? ' (istisna: XeF₂, XeF₄, XeO₃, KrF₂ gibi).' : '.') + '</div>';
    if (pos.length) {
      var p = pos[0];
      out.push(['Oksit', formula(e.sym, p, 'O', -2), bondType('O')]);
      out.push(['Klorür', formula(e.sym, p, 'Cl', -1), bondType('Cl')]);
      if (e.sym !== 'H') out.push(['Florür', formula(e.sym, p, 'F', -1), bondType('F')]);
      if (e.cat === 'alkali' || e.cat === 'alkaline-earth') out.push(['Hidrür', formula(e.sym, p, 'H', -1), bondType('H')]);
    }
    if (neg.length) {
      var n = neg[0];
      if (e.sym !== 'H') out.push(['Hidrojenli bileşik', formula('H', 1, e.sym, n).replace(/^H(<sub>\d+<\/sub>)?(\w+)/, function (m) { return m; }), bondType('H')]);
      out.push(['Sodyum bileşiği', formula('Na', 1, e.sym, n), bondType('Na')]);
      out.push(['Magnezyum bileşiği', formula('Mg', 2, e.sym, n), bondType('Mg')]);
    }
    if (!out.length) return '<div class="small muted">Veri yok.</div>';
    return '<table class="grid"><tr><th>Bileşik</th><th>Formül (tahmini)</th><th>Bağ (Δχ)</th></tr>' + out.map(function (r) { return '<tr><td>' + r[0] + '</td><td class="mono">' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') + '</table><div class="small muted">Formüller en yaygın yükseltgenme basamağından çapraz kuralla türetilmiştir; gerçek bileşikler farklılık gösterebilir.</div>';
  }

  function conductionText(e, q) {
    var t = '';
    if (e.elecType === 'conductor') t = 'Metalik bağda değerlik elektronları tek tek atomlara ait değildir; tüm kristale yayılmış bir <b>"elektron denizi"</b> oluşturur. Değerlik ve iletim bantları örtüştüğü için en küçük gerilim bile elektronları hareket ettirir. Sıcaklık arttıkça atom titreşimleri elektronları saçar → direnç artar.';
    else if (e.elecType === 'semiconductor') t = 'Değerlik bandı dolu, iletim bandı boştur; aralarında küçük bir <b>bant aralığı</b> vardır. Isı ya da ışık bazı elektronları iletim bandına çıkarır (ve geride "boşluk" bırakır). Sıcaklık arttıkça iletkenlik <b>artar</b>. Katkılama (doping) ile iletkenlik milyonlarca kat değiştirilebilir – transistörler ve güneş pilleri bu ilkeyle çalışır.';
    else if (e.elecType === 'semimetal') t = 'Değerlik ve iletim bantları çok az örtüşür: az sayıda yük taşıyıcısı vardır. Metallerden çok daha düşük iletkenlik gösterir.' + (e.sym === 'C' ? ' Karbonun allotropları çok farklıdır: <b>grafit</b> katmanlar boyunca iletken (delokalize π elektronları), <b>elmas</b> ise geniş bant aralıklı (5,5 eV) bir yalıtkandır.' : '');
    else if (e.elecType === 'insulator') t = 'Elektronlar kovalent bağlarda ya da tek tek atomlarda/moleküllerde sıkıca tutulur; bant aralığı çok büyüktür ya da (gazlarda) serbest yük taşıyıcısı yoktur. Bu yüzden elektriği iletmez.';
    else t = 'Bu elementin katı hali için güvenilir veri yok (çok kısa ömürlü süper ağır element).';
    if (q !== 0) t += '<div class="note" style="margin-top:6px">Tek bir iyon bulk iletkenlik göstermez; ancak <b>iyonlar sulu çözeltide ya da erimiş tuzda hareket ederek elektriği iletir</b> (elektrolit iletkenliği). Yukarıdaki değerler nötr elementin katı/sıvı hali içindir.</div>';
    return t;
  }

  function renderSpectrum(e, q, A) {
    var box = $('spectrum-box');
    var html = '';
    var lines = null, note = '';
    if (state.E === 1) {
      var Mnuc = AOS.Nuclear.atomicMass(state.Z, state.N) - state.Z * AOS.CONST.m_e;
      var Rm = AOS.CONST.R_inf / (1 + AOS.CONST.m_e / Mnuc);
      var Z2 = state.Z * state.Z;
      lines = [];
      var series = [];
      [[1, 'Lyman'], [2, 'Balmer'], [3, 'Paschen'], [4, 'Brackett']].forEach(function (sr) {
        var n1 = sr[0], items = [];
        for (var n2 = n1 + 1; n2 <= n1 + 5; n2++) {
          var lam = 1e9 / (Rm * Z2 * (1 / (n1 * n1) - 1 / (n2 * n2)));
          items.push([n2, lam]);
          lines.push([lam, 1 / (n2 - n1), '']);
        }
        series.push([sr[1], n1, items]);
      });
      html += '<div class="spectrum-wrap"><canvas id="cv-spec"></canvas></div>';
      html += '<table class="grid" style="margin-top:6px"><tr><th>Seri</th><th>Geçişler (nₛ → n₁) ve dalga boyu (vakum)</th></tr>' + series.map(function (s) {
        return '<tr><td>' + s[0] + ' (n₁=' + s[1] + ')</td><td class="small">' + s[2].map(function (it) { var vis = it[1] >= 380 && it[1] <= 750; return '<span style="' + (vis ? 'color:' + AOS.Charts.wavelengthToColor(it[1]) + ';font-weight:700' : '') + '">' + it[0] + '→' + s[1] + ': ' + AOS.fmt(it[1], 2) + ' nm</span>'; }).join(' · ') + '</td></tr>';
      }).join('') + '</table>';
      note = 'Tek elektronlu (hidrojen benzeri) tür için çizgiler Rydberg formülüyle <b>tam</b> hesaplanır: 1/λ = R<sub>M</sub>·Z²·(1/n₁² − 1/n₂²). R<sub>M</sub> çekirdek kütlesine bağlıdır: nötron ekleyince (H → D) çizgiler ~0,03 % kısa dalga boyuna kayar (döteryumun keşfi bu izotop kaymasıyla olmuştur). Z² etkisi nedeniyle He⁺, Li²⁺ çizgileri UV bölgesine kayar.';
      var ion = AOS.CONST.Ry_eV * Z2 / (1 + AOS.CONST.m_e / Mnuc);
      note += ' İyonlaşma enerjisi: ' + AOS.fmt(ion, 3) + ' eV.';
    } else if (state.E === state.Z && AOS.SPECTRA && AOS.SPECTRA[e.sym]) {
      lines = AOS.SPECTRA[e.sym];
      html += '<div class="spectrum-wrap"><canvas id="cv-spec"></canvas></div>';
      html += '<div class="small" style="margin-top:4px">' + lines.slice().sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10).map(function (l) { return '<span style="color:' + AOS.Charts.wavelengthToColor(l[0]) + '">' + AOS.fmt(l[0], 2) + ' nm' + (l[2] ? ' (' + l[2] + ')' : '') + '</span>'; }).join(' · ') + '</div>';
      note = 'Elektronlar üst enerji seviyelerinden alt seviyelere inerken ΔE = hc/λ enerjili fotonlar yayar. Her elementin çizgi deseni bir "parmak izi"dir – yıldızların bileşimi bu yolla belirlenir.';
    } else {
      note = state.E === state.Z ? 'Bu element için görünür bölge çizgi verisi bulunmuyor.' : 'Çok elektronlu iyonlar için çizgi verisi bulunmuyor (spektrum nötr atomdan tamamen farklıdır). Tek elektronlu iyonlar (ör. He⁺, Li²⁺) için spektrum tam hesaplanır – elektron sayısını 1 yapın.';
    }
    if (AOS.FLAME && AOS.FLAME[e.sym]) {
      var f = AOS.FLAME[e.sym];
      html += '<div style="margin-top:8px"><span class="flame" style="background:' + f.color + ';color:' + f.color + '"></span>Alev testi rengi: <b>' + f.name + '</b></div>';
    }
    html += '<div class="explain" style="margin-top:6px">' + note + '</div>';
    box.innerHTML = html;
    if (lines && $('cv-spec')) AOS.Charts.spectrum($('cv-spec'), lines);
  }

  // ---------------------------- ORBİTAL LİSTESİ ----------------------------
  function renderOrbitalList(occ) {
    var box = $('orb-list');
    var list = E().occList(occ);
    // ilk boş alt kabuğu da ekle (uyarılmış durum keşfi için)
    var next = null;
    for (var i = 0; i < E().SUBSHELLS.length; i++) { var s = E().SUBSHELLS[i]; if (!occ[s.label]) { next = s; break; } }
    var items = list.map(function (s) { return { n: s.n, l: s.l, e: s.e }; });
    if (next) items.push({ n: next.n, l: next.l, e: 0 });
    if (!items.length) items.push({ n: 1, l: 0, e: 0 });
    box.innerHTML = items.map(function (s) {
      var ms = [];
      for (var m = s.l; m >= -s.l; m--) ms.push(m);
      return ms.map(function (m) {
        var on = selOrb && selOrb.n === s.n && selOrb.l === s.l && selOrb.m === m && !$('chk-all').checked;
        return '<button class="btn' + (on ? ' on' : '') + '" data-n="' + s.n + '" data-l="' + s.l + '" data-m="' + m + '" title="' + (s.e ? s.e + ' elektronlu alt kabuk' : 'boş orbital (uyarılmış durumda dolabilir)') + '" style="' + (s.e ? '' : 'opacity:.6') + '">' + AOS.Orbitals.orbitalNameHtml(s.n, s.l, m) + '</button>';
      }).join('');
    }).join('<span style="width:6px"></span>');
    box.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { selOrb = { n: +b.dataset.n, l: +b.dataset.l, m: +b.dataset.m }; $('chk-all').checked = false; render(); });
    });
  }

  function orbZeff(occ, n, l) {
    if (state.E === 1) return state.Z;
    var occ2 = occ;
    var label = n + E().L_LETTER[l];
    if (!occ[label]) { occ2 = Object.assign({}, occ); occ2[label] = 1; }
    return Math.max(0.5, E().slaterZeff(state.Z, occ2, n, l).zeff);
  }

  // ---------------------------- GÖRÜNÜMLER ----------------------------
  function setView(v) {
    view = v;
    document.querySelectorAll('[data-view]').forEach(function (b) { b.classList.toggle('on', b.dataset.view === v); });
    var c2 = $('atom-canvas2d');
    var use2d = v === 'bohr' || v === 'slice';
    c2.style.display = use2d ? 'block' : 'none';
    if (viewer && viewer.renderer) viewer.renderer.domElement.style.visibility = use2d ? 'hidden' : 'visible';
    lastKey = '';
    render();
  }

  function renderView(occ) {
    var key = view + '|' + state.Z + '|' + state.N + '|' + state.E + '|' + JSON.stringify(selOrb) + '|' + $('chk-all').checked + '|' + $('chk-phase').checked + '|' + $('rng-points').value + '|' + $('chk-axes').checked + '|' + $('sel-plane').value;
    if (key === lastKey) return;
    lastKey = key;
    if (bohrAnim) { cancelAnimationFrame(bohrAnim); bohrAnim = null; }
    $('atom-overlay').innerHTML = '';
    if (viewer) viewer.clearLabels();
    if (view === 'orbital') drawOrbital3D(occ);
    else if (view === 'nucleus') drawNucleus3D();
    else if (view === 'bohr') drawBohr(occ);
    else if (view === 'slice') drawSlice(occ);
  }

  function addAxes(THREE, L) {
    var g = new THREE.Group();
    var mat = new THREE.LineBasicMaterial({ color: 0x6677aa, transparent: true, opacity: 0.5 });
    [[L, 0, 0], [0, L, 0], [0, 0, L]].forEach(function (v) {
      var geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-v[0], -v[1], -v[2]), new THREE.Vector3(v[0], v[1], v[2])]);
      g.add(new THREE.Line(geo, mat));
    });
    viewer.root.add(g);
    // fizik ekseni: x → three x, y → three z, z → three y
    viewer.addLabel('x', new THREE.Vector3(L * 1.05, 0, 0), 'len');
    viewer.addLabel('z', new THREE.Vector3(0, L * 1.05, 0), 'len');
    viewer.addLabel('y', new THREE.Vector3(0, 0, L * 1.05), 'len');
  }

  function pointsMaterial(THREE, size) {
    return new THREE.PointsMaterial({ size: size, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
  }

  function drawOrbital3D(occ) {
    if (!viewer || !viewer.ok) return;
    var THREE = root.THREE;
    viewer.clear();
    var all = $('chk-all').checked;
    var nPts = +$('rng-points').value;
    var phase = $('chk-phase').checked;
    var extent = 1;
    var info = '';
    var legend = '';
    if (all && state.E > 0) {
      var list = E().occList(occ);
      var per = nPts / state.E;
      list.forEach(function (s) {
        var zeff = orbZeff(occ, s.n, s.l);
        var boxes = E().orbitalBoxes(s.n, s.l, s.e);
        boxes.forEach(function (b) {
          var cnt = (b.up ? 1 : 0) + (b.down ? 1 : 0);
          if (!cnt) return;
          var smp = AOS.Orbitals.sampleOrbital(s.n, s.l, b.m, zeff, Math.max(200, Math.round(per * cnt)), s.n * 97 + b.m * 13 + s.l * 7);
          extent = Math.max(extent, smp.extent * 0.75);
          var col = new THREE.Color(L_COLORS[s.l] || '#fff');
          var cols = new Float32Array(smp.count * 3);
          for (var i = 0; i < smp.count; i++) { cols[3 * i] = col.r; cols[3 * i + 1] = col.g; cols[3 * i + 2] = col.b; }
          var geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.BufferAttribute(smp.pos, 3));
          geo.setAttribute('color', new THREE.BufferAttribute(cols, 3));
          viewer.root.add(new THREE.Points(geo, pointsMaterial(THREE, 0.025 * Math.max(1, smp.extent / 10))));
        });
      });
      legend = ['s', 'p', 'd', 'f'].map(function (l, i) { return '<span class="sw" style="background:' + L_COLORS[i] + '"></span>' + l; }).join(' &nbsp;') + '<br><span class="muted">Her nokta bir elektronun bulunabileceği olası bir konum (|ψ|²)</span>';
      info = '<b>Tüm dolu orbitaller</b> (' + state.E + ' e⁻)<br><span class="muted">Her alt kabuk Slater Z<sub>eff</sub> ile ölçeklendi; iç kabuklar çekirdeğe çok yakın ve yoğundur.</span>';
    } else {
      var o = selOrb;
      var zeff2 = orbZeff(occ, o.n, o.l);
      var smp2 = AOS.Orbitals.sampleOrbital(o.n, o.l, o.m, zeff2, nPts);
      extent = smp2.extent * 0.8;
      var cP = new THREE.Color('#ff9f43'), cN = new THREE.Color('#4dabf7'), cU = new THREE.Color(L_COLORS[o.l] || '#fff');
      var cols2 = new Float32Array(smp2.count * 3);
      for (var j = 0; j < smp2.count; j++) {
        var c = phase ? (smp2.sign[j] > 0 ? cP : cN) : cU;
        cols2[3 * j] = c.r; cols2[3 * j + 1] = c.g; cols2[3 * j + 2] = c.b;
      }
      var geo2 = new THREE.BufferGeometry();
      geo2.setAttribute('position', new THREE.BufferAttribute(smp2.pos, 3));
      geo2.setAttribute('color', new THREE.BufferAttribute(cols2, 3));
      viewer.root.add(new THREE.Points(geo2, pointsMaterial(THREE, 0.03 * Math.max(1, smp2.extent / 8))));
      var rm = AOS.Orbitals.meanRadius(o.n, o.l, zeff2) * AOS.CONST.a0_pm;
      var rmp = AOS.Orbitals.mostProbableRadius(o.n, o.l, zeff2) * AOS.CONST.a0_pm;
      var occN = occ[o.n + E().L_LETTER[o.l]] || 0;
      info = '<b style="font-size:14px">' + AOS.Orbitals.orbitalNameHtml(o.n, o.l, o.m) + '</b> orbitali<br>n = ' + o.n + ', ℓ = ' + o.l + ', mℓ = ' + o.m +
        '<br>Radyal düğüm: ' + (o.n - o.l - 1) + ' · Açısal düğüm: ' + o.l +
        '<br>Z<sub>eff</sub> = ' + AOS.fmt(zeff2, 2) + (state.E === 1 ? ' (tam)' : ' (Slater)') +
        '<br>⟨r⟩ = ' + AOS.fmt(rm, 1) + ' pm · r<sub>en olası</sub> = ' + AOS.fmt(rmp, 1) + ' pm' +
        '<br>' + (occN ? 'Alt kabukta ' + occN + ' elektron' : '<span style="color:#ffa94d">Boş orbital (uyarılmış hal)</span>');
      legend = phase ? '<span class="sw" style="background:#ff9f43"></span>ψ > 0 &nbsp; <span class="sw" style="background:#4dabf7"></span>ψ < 0<br><span class="muted">Renk dalga fonksiyonunun işareti (fazı); bağ oluşumunda önemlidir</span>' : '';
    }
    // çekirdek
    var nucleus = new THREE.Mesh(new THREE.SphereGeometry(extent * 0.012 + 0.02, 16, 16), new THREE.MeshBasicMaterial({ color: 0xff5d5d }));
    viewer.root.add(nucleus);
    if ($('chk-axes').checked) addAxes(THREE, extent * 0.95);
    viewer.fit(extent);
    $('atom-topright').innerHTML = info + '<br><span class="muted">Ölçek: 1 birim = a₀ = 52,9 pm</span>';
    $('atom-topright').style.display = '';
    $('atom-legend').innerHTML = legend;
    $('atom-legend').style.display = legend ? '' : 'none';
  }

  function nucleonPositions(Z, N) {
    var A = Z + N, pts = [];
    // yoğun küre paketleme: Fibonacci kabukları
    var r0 = 0.62;
    var R = r0 * Math.cbrt(A) * 1.25;
    var placed = 0, shell = 0;
    if (A === 1) return [[0, 0, 0]];
    while (placed < A) {
      var rr = shell === 0 ? 0 : shell * 1.0;
      var cap = shell === 0 ? 1 : Math.max(1, Math.floor(4 * Math.PI * rr * rr / 1.15));
      for (var i = 0; i < cap && placed < A; i++, placed++) {
        if (shell === 0) { pts.push([0, 0, 0]); continue; }
        var y = 1 - 2 * (i + 0.5) / cap, rad = Math.sqrt(1 - y * y), th = i * 2.399963 + shell;
        pts.push([rr * rad * Math.cos(th), rr * y, rr * rad * Math.sin(th)]);
      }
      shell++;
    }
    // proton/nötronu karıştır (deterministik)
    var types = [];
    for (var k = 0; k < A; k++) types.push(k < Z ? 'p' : 'n');
    var s = 12345;
    for (var j = A - 1; j > 0; j--) { s = (s * 1103515245 + 12345) & 0x7fffffff; var t = s % (j + 1); var tmp = types[j]; types[j] = types[t]; types[t] = tmp; }
    return pts.map(function (p, i) { return [p[0], p[1], p[2], types[i]]; });
  }

  function drawNucleus3D() {
    if (!viewer || !viewer.ok) return;
    var THREE = root.THREE;
    viewer.clear();
    var pts = nucleonPositions(state.Z, state.N);
    var geo = new THREE.SphereGeometry(0.5, 20, 16);
    var mp = new THREE.MeshStandardMaterial({ color: 0xff4d4d, roughness: 0.35, metalness: 0.1 });
    var mn = new THREE.MeshStandardMaterial({ color: 0xc0c8d8, roughness: 0.45, metalness: 0.05 });
    var ip = new THREE.InstancedMesh(geo, mp, state.Z), inn = new THREE.InstancedMesh(geo, mn, Math.max(state.N, 1));
    var m = new THREE.Matrix4(), a = 0, b = 0, maxR = 1;
    pts.forEach(function (p) {
      m.makeTranslation(p[0], p[1], p[2]);
      maxR = Math.max(maxR, Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]) + 0.5);
      if (p[3] === 'p') ip.setMatrixAt(a++, m); else inn.setMatrixAt(b++, m);
    });
    inn.count = state.N;
    viewer.root.add(ip); if (state.N) viewer.root.add(inn);
    viewer.fit(maxR * 1.3);
    var nuc = AOS.Nuclear.analyze(state.Z, state.N);
    $('atom-topright').innerHTML = '<b>' + AOS.Nuclear.nuclideLabel(state.Z, state.Z + state.N, true) + ' çekirdeği</b><br>' + state.Z + ' proton, ' + state.N + ' nötron<br>Yarıçap ≈ ' + AOS.fmt(nuc.radius, 2) + ' fm (1 fm = 10⁻¹⁵ m)<br>Yoğunluk ≈ 2,3×10¹⁷ kg/m³<br><span class="muted">Güçlü çekirdek kuvveti (kısa menzilli) ile Coulomb itmesi arasındaki denge kararlılığı belirler.</span>';
    $('atom-legend').innerHTML = '<span class="sw" style="background:#ff4d4d"></span>proton &nbsp; <span class="sw" style="background:#c0c8d8"></span>nötron<br><span class="muted">Şematik paketleme (nükleonlar gerçekte kuantum bulutlarıdır)</span>';
    $('atom-legend').style.display = '';
  }

  function drawBohr(occ) {
    var cv = $('atom-canvas2d');
    var shells = E().shellCounts(occ);
    var t0 = performance.now();
    function frame(now) {
      var s = AOS.Charts.setup(cv), ctx = s.ctx, W = s.w, H = s.h;
      var cx = W / 2, cy = H / 2;
      var maxR = Math.min(W, H) / 2 - 24;
      var nS = Math.max(shells.length, 1);
      var rNuc = Math.min(34, 10 + Math.cbrt(state.Z + state.N) * 3.2);
      // çekirdek
      var pts = nucleonPositions(state.Z, state.N).slice().sort(function (a, b) { return a[2] - b[2]; });
      var sc = rNuc / Math.max(1, 0.62 * Math.cbrt(state.Z + state.N) * 1.6);
      pts.forEach(function (p) {
        ctx.beginPath(); ctx.arc(cx + p[0] * sc, cy + p[1] * sc, Math.max(2.2, sc * 0.5), 0, 7);
        ctx.fillStyle = p[3] === 'p' ? '#ff5d5d' : '#c0c8d8'; ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.stroke();
      });
      var t = (now - t0) / 1000;
      shells.forEach(function (cnt, i) {
        var r = rNuc + 14 + (maxR - rNuc - 14) * (i + 1) / nS;
        ctx.strokeStyle = 'rgba(120,150,255,.35)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
        ctx.fillStyle = '#9aa6cf'; ctx.font = '11px system-ui'; ctx.textAlign = 'left';
        ctx.fillText(SHELL_NAMES[i] + ' (n=' + (i + 1) + '): ' + cnt + ' e⁻', cx + r * 0.71 + 4, cy - r * 0.71);
        var w = 0.9 / Math.pow(i + 1, 1.2);
        for (var k = 0; k < cnt; k++) {
          var a = t * w + k * 2 * Math.PI / cnt + i * 0.4;
          var x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
          var g = ctx.createRadialGradient(x, y, 0, x, y, 9);
          g.addColorStop(0, 'rgba(120,200,255,1)'); g.addColorStop(1, 'rgba(77,171,247,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 9, 0, 7); ctx.fill();
          ctx.fillStyle = '#d0ebff'; ctx.beginPath(); ctx.arc(x, y, 3, 0, 7); ctx.fill();
        }
      });
      bohrAnim = requestAnimationFrame(frame);
    }
    bohrAnim = requestAnimationFrame(frame);
    $('atom-topright').innerHTML = '<b>Bohr modeli</b><br>Elektronlar kabuklara (n = 1, 2, 3…) yerleşir; kabuk kapasitesi 2n².<br><span class="muted">Tarihsel ve şematik bir modeldir: gerçekte elektronlar belirli yörüngelerde dönmez, olasılık bulutları (orbitaller) halinde bulunur.</span>';
    $('atom-legend').innerHTML = '<span class="sw" style="background:#ff5d5d"></span>proton <span class="sw" style="background:#c0c8d8"></span>nötron <span class="sw" style="background:#4dabf7"></span>elektron';
    $('atom-legend').style.display = '';
  }

  function drawSlice(occ) {
    var cv = $('atom-canvas2d');
    var s = AOS.Charts.setup(cv), ctx = s.ctx, W = s.w, H = s.h;
    var o = selOrb, zeff = orbZeff(occ, o.n, o.l);
    var half = AOS.Orbitals.radialExtent(o.n, o.l, zeff) * 0.9;
    var res = 220;
    var plane = $('sel-plane').value;
    var g = AOS.Orbitals.sliceGrid(o.n, o.l, o.m, zeff, half, res, plane);
    var img = ctx.createImageData(res, res);
    for (var i = 0; i < res * res; i++) {
      var v = g.grid[i] / (g.max || 1);
      var a = Math.pow(Math.abs(v), 0.8);
      var pos = v >= 0;
      img.data[4 * i] = pos ? 255 * a : 40 * a;
      img.data[4 * i + 1] = pos ? 150 * a : 160 * a;
      img.data[4 * i + 2] = pos ? 50 * a : 255 * a;
      img.data[4 * i + 3] = 255;
    }
    var off = document.createElement('canvas'); off.width = res; off.height = res;
    off.getContext('2d').putImageData(img, 0, 0);
    var size = Math.min(W, H) - 40;
    var x0 = (W - size) / 2, y0 = (H - size) / 2;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(off, x0, y0, size, size);
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.strokeRect(x0, y0, size, size);
    ctx.beginPath(); ctx.moveTo(x0, y0 + size / 2); ctx.lineTo(x0 + size, y0 + size / 2); ctx.moveTo(x0 + size / 2, y0); ctx.lineTo(x0 + size / 2, y0 + size); ctx.stroke();
    ctx.fillStyle = '#ddd'; ctx.font = '12px system-ui'; ctx.textAlign = 'center';
    ctx.fillText(plane === 'xy' ? 'x →' : 'x →', x0 + size - 16, y0 + size / 2 - 6);
    ctx.fillText(plane === 'xy' ? 'y ↑' : 'z ↑', x0 + size / 2 + 16, y0 + 14);
    ctx.textAlign = 'left';
    ctx.fillText('Kenar: ±' + AOS.fmt(half * AOS.CONST.a0_pm, 0) + ' pm', x0 + 6, y0 + size - 8);
    $('atom-topright').innerHTML = '<b>' + AOS.Orbitals.orbitalNameHtml(o.n, o.l, o.m) + '</b> – ' + plane + ' düzlemi kesiti<br>Turuncu: ψ > 0 · Mavi: ψ < 0 · Siyah çizgiler/halkalar: <b>düğümler</b> (ψ = 0, elektron bulunma olasılığı sıfır)<br>Radyal düğüm: ' + (o.n - o.l - 1) + ', açısal düğüm düzlemi/konisi: ' + o.l;
    $('atom-legend').style.display = 'none';
  }

  // ---------------------------- GRAFİKLER ----------------------------
  function renderCharts(occ, nuc) {
    // Radyal
    var series = [], rmaxAll = 0;
    var all = $('chk-all').checked;
    var items = all ? E().occList(occ).map(function (s) { return { n: s.n, l: s.l }; }) : [selOrb];
    items.forEach(function (o) { rmaxAll = Math.max(rmaxAll, AOS.Orbitals.radialExtent(o.n, o.l, orbZeff(occ, o.n, o.l))); });
    var markers = [];
    items.forEach(function (o) {
      var z = orbZeff(occ, o.n, o.l);
      var d = AOS.Orbitals.radialDistribution(o.n, o.l, z, rmaxAll, 300);
      series.push({ data: d.map(function (p) { return [p.r * AOS.CONST.a0_pm, p.P]; }), color: L_COLORS[o.l], label: o.n + E().L_LETTER[o.l], width: 2, fill: all ? null : 'rgba(92,225,230,0.08)' });
      if (!all) { var rmp = AOS.Orbitals.mostProbableRadius(o.n, o.l, z); var R = AOS.Orbitals.radial(o.n, o.l, z, rmp); markers.push({ x: rmp * AOS.CONST.a0_pm, y: rmp * rmp * R * R, label: 'r = ' + AOS.fmt(rmp * AOS.CONST.a0_pm, 0) + ' pm' }); }
    });
    AOS.Charts.lineChart($('chart-radial'), { series: series, xLabel: 'r (pm)', yLabel: 'P(r) = r²R²', markers: markers, yMin: 0 });
    $('radial-hint').textContent = all ? 'tüm dolu alt kabuklar' : AOS.Orbitals.orbitalName(selOrb.n, selOrb.l, selOrb.m);

    drawEnergyDiagram(occ);
    drawIEChart();
    drawBindingChart(nuc);
    drawSegre(nuc);
  }

  function drawEnergyDiagram(occ) {
    var cv = $('chart-energy');
    var s = AOS.Charts.setup(cv), ctx = s.ctx, W = s.w, H = s.h;
    var subs = E().SUBSHELLS;
    var lastIdx = 0;
    subs.forEach(function (x, i) { if (occ[x.label]) lastIdx = i; });
    var show = subs.slice(0, Math.min(subs.length, Math.max(lastIdx + 2, 4)));
    var maxBox = 7, colW = (W - 30) / 4;
    var rowH = (H - 20) / show.length;
    ctx.font = '11px system-ui';
    ctx.fillStyle = '#9aa6cf'; ctx.textAlign = 'left';
    ctx.save(); ctx.translate(10, H / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillText('Enerji →', 0, 0); ctx.restore();
    show.forEach(function (x, i) {
      var y = H - 14 - i * rowH;
      var k = 2 * x.l + 1;
      var bw = Math.min(16, (colW - 34) / maxBox), bh = Math.min(16, rowH - 3);
      var x0 = 26 + x.l * colW;
      ctx.fillStyle = L_COLORS[x.l]; ctx.textAlign = 'right';
      ctx.fillText(x.label, x0 + 22, y - bh / 2 + 4);
      var boxes = E().orbitalBoxes(x.n, x.l, occ[x.label] || 0);
      boxes.forEach(function (b, j) {
        var bx = x0 + 26 + j * bw;
        ctx.strokeStyle = 'rgba(200,210,255,.5)'; ctx.strokeRect(bx, y - bh, bw, bh);
        ctx.font = 'bold ' + Math.round(bh * 0.8) + 'px system-ui'; ctx.textAlign = 'center';
        if (b.up) { ctx.fillStyle = '#ffb86b'; ctx.fillText('↑', bx + bw * 0.33, y - bh * 0.18); }
        if (b.down) { ctx.fillStyle = '#74c0fc'; ctx.fillText('↓', bx + bw * 0.68, y - bh * 0.18); }
        ctx.font = '11px system-ui';
      });
    });
  }

  function drawIEChart() {
    var e = el();
    var cv = $('chart-ie');
    var data = [];
    for (var k = 1; k <= state.Z; k++) {
      var nE = state.Z - k + 1;
      var r = E().ionizationEnergy(state.Z, nE);
      data.push({ k: k, v: r.value, src: r.source });
    }
    var s = AOS.Charts.setup(cv), ctx = s.ctx, W = s.w, H = s.h;
    var pad = { l: 46, r: 8, t: 10, b: 30 };
    var vals = data.map(function (d) { return d.v; }).filter(function (v) { return v > 0; });
    if (!vals.length) return;
    var lmin = Math.floor(Math.log10(Math.min.apply(null, vals))), lmax = Math.ceil(Math.log10(Math.max.apply(null, vals)));
    if (lmax === lmin) lmax++;
    var n = data.length, bw = (W - pad.l - pad.r) / n;
    function Y(v) { return H - pad.b - (Math.log10(v) - lmin) / (lmax - lmin) * (H - pad.t - pad.b); }
    ctx.strokeStyle = 'rgba(140,160,255,.15)'; ctx.fillStyle = '#9aa6cf'; ctx.font = '10px system-ui';
    for (var e2 = lmin; e2 <= lmax; e2++) { var y = Y(Math.pow(10, e2)); ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText('10' + AOS.sup(e2), pad.l - 4, y + 3); }
    var cur = state.Z - state.E + 1; // sıradaki IE
    var occN = E().configFor(state.Z, state.Z);
    data.forEach(function (d, i) {
      var x = pad.l + i * bw;
      var y = Y(d.v);
      var isCur = d.k === cur;
      var done = d.k < cur;
      ctx.fillStyle = isCur ? '#ffe066' : d.src === 'deneysel' ? (done ? 'rgba(92,225,230,.35)' : '#5ce1e6') : (done ? 'rgba(167,139,250,.3)' : '#a78bfa');
      ctx.fillRect(x + bw * 0.12, y, Math.max(1, bw * 0.76), H - pad.b - y);
      if (n <= 30 || d.k % 5 === 0 || d.k === 1) { ctx.fillStyle = '#9aa6cf'; ctx.textAlign = 'center'; ctx.fillText(d.k, x + bw / 2, H - pad.b + 11); }
    });
    ctx.fillStyle = '#c3cbef'; ctx.textAlign = 'center'; ctx.fillText('Kaçıncı iyonlaşma (IEₖ) — kJ/mol', (W + pad.l) / 2, H - 4);
    ctx.textAlign = 'left'; ctx.fillStyle = '#5ce1e6'; ctx.fillText('■ deneysel', pad.l + 4, pad.t + 9);
    ctx.fillStyle = '#a78bfa'; ctx.fillText('■ tahmini', pad.l + 74, pad.t + 9);
    ctx.fillStyle = '#ffe066'; ctx.fillText('■ sıradaki', pad.l + 136, pad.t + 9);
    ctx.fillStyle = '#9aa6cf'; ctx.fillText('Büyük sıçramalar iç kabuğa (soy gaz çekirdeğine) geçişi gösterir.', pad.l + 4, pad.t + 22);
  }

  function drawBindingChart(nuc) {
    var N = AOS.Nuclear;
    var pts = [];
    var stable = AOS.NUCLIDES ? AOS.NUCLIDES.stable : {};
    Object.keys(stable).forEach(function (z) { stable[z].forEach(function (a) { var b = N.bindingEnergy(+z, a[0] - z); pts.push({ x: a[0], y: b.value / a[0], color: 'rgba(92,225,230,.55)', r: 1.8 }); }); });
    var curve = [];
    for (var A = 2; A <= 270; A += 2) { var Zs = Math.round(N.betaStableZ(A)); curve.push([A, N.semf(Zs, A - Zs) / A]); }
    var A0 = state.Z + state.N;
    AOS.Charts.lineChart($('chart-binding'), {
      series: [{ data: curve.filter(function (p) { return p[0] > 10; }), color: 'rgba(167,139,250,.8)', label: 'Weizsäcker (vadi)', width: 1.5, dash: [5, 4] }],
      points: pts, xLabel: 'Kütle numarası A', yLabel: 'B/A (MeV)', yMin: 0, yMax: 9.2, xMin: 0, xMax: 270,
      markers: [{ x: A0, y: Math.max(0, Math.min(9.2, nuc.BperA)), label: N.nuclideLabel(state.Z, A0) + ' ' + AOS.fmt(nuc.BperA, 2), color: '#ffe066' }],
      vlines: [{ x: 56, label: '⁵⁶Fe/⁶²Ni zirvesi', color: 'rgba(255,224,102,.5)' }]
    });
  }

  function drawSegre(nuc) {
    var cv = $('chart-segre');
    var s = AOS.Charts.setup(cv), ctx = s.ctx, W = s.w, H = s.h;
    var pad = { l: 40, r: 10, t: 10, b: 30 };
    var Nmax = Math.max(180, state.N + 10), Zmax = Math.max(120, state.Z + 5);
    function X(n) { return pad.l + n / Nmax * (W - pad.l - pad.r); }
    function Y(z) { return H - pad.b - z / Zmax * (H - pad.t - pad.b); }
    var cw = Math.max(1.5, (W - pad.l - pad.r) / Nmax), ch = Math.max(1.5, (H - pad.t - pad.b) / Zmax);
    ctx.strokeStyle = 'rgba(140,160,255,.15)'; ctx.fillStyle = '#9aa6cf'; ctx.font = '10px system-ui';
    for (var n = 0; n <= Nmax; n += 20) { ctx.beginPath(); ctx.moveTo(X(n), pad.t); ctx.lineTo(X(n), H - pad.b); ctx.stroke(); ctx.textAlign = 'center'; ctx.fillText(n, X(n), H - pad.b + 12); }
    for (var z = 0; z <= Zmax; z += 20) { ctx.beginPath(); ctx.moveTo(pad.l, Y(z)); ctx.lineTo(W - pad.r, Y(z)); ctx.stroke(); ctx.textAlign = 'right'; ctx.fillText(z, pad.l - 4, Y(z) + 3); }
    // sihirli sayılar
    ctx.strokeStyle = 'rgba(255,224,102,.18)';
    AOS.Nuclear.MAGIC.forEach(function (m) { if (m <= Nmax) { ctx.beginPath(); ctx.moveTo(X(m), pad.t); ctx.lineTo(X(m), H - pad.b); ctx.stroke(); } if (m <= Zmax) { ctx.beginPath(); ctx.moveTo(pad.l, Y(m)); ctx.lineTo(W - pad.r, Y(m)); ctx.stroke(); } });
    // N=Z
    ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(0), Y(0)); ctx.lineTo(X(Math.min(Nmax, Zmax)), Y(Math.min(Nmax, Zmax))); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.textAlign = 'left'; ctx.fillText('N = Z', X(Zmax * 0.75) + 4, Y(Zmax * 0.75));
    var modeCol = { 'β-': '#4dabf7', 'β+': '#ff6b6b', 'EC': '#ff6b6b', 'α': '#ffd43b', 'SF': '#51cf66', 'p': '#ff922b', 'n': '#748ffc' };
    (AOS.NUCLIDES.radio || []).forEach(function (r) { ctx.fillStyle = modeCol[r.modes[0]] || '#aaa'; ctx.fillRect(X(r.a - r.z) - cw / 2, Y(r.z) - ch / 2, cw, ch); });
    var st = AOS.NUCLIDES.stable;
    ctx.fillStyle = '#ffffff';
    Object.keys(st).forEach(function (z2) { st[z2].forEach(function (a) { ctx.fillRect(X(a[0] - z2) - cw / 2, Y(+z2) - ch / 2, cw, ch); }); });
    // mevcut
    var x0 = X(state.N), y0 = Y(state.Z);
    ctx.strokeStyle = '#5ce1e6'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x0, pad.t); ctx.lineTo(x0, H - pad.b); ctx.moveTo(pad.l, y0); ctx.lineTo(W - pad.r, y0); ctx.stroke();
    ctx.beginPath(); ctx.arc(x0, y0, 6, 0, 7); ctx.fillStyle = nuc.stable ? '#51cf66' : nuc.unbound ? '#ff6b6b' : '#ffa94d'; ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#fff'; ctx.font = 'bold 12px system-ui'; ctx.textAlign = x0 > W * 0.7 ? 'right' : 'left';
    ctx.fillText(AOS.Nuclear.nuclideLabel(state.Z, state.Z + state.N), x0 + (x0 > W * 0.7 ? -10 : 10), y0 - 8);
    ctx.font = '10px system-ui'; ctx.fillStyle = '#c3cbef'; ctx.textAlign = 'center';
    ctx.fillText('Nötron sayısı N', (W + pad.l) / 2, H - 4);
    ctx.save(); ctx.translate(10, H / 2); ctx.rotate(-Math.PI / 2); ctx.fillText('Proton sayısı Z', 0, 0); ctx.restore();
    // açıklama
    var lg = [['kararlı', '#fff'], ['β⁻', '#4dabf7'], ['β⁺/EC', '#ff6b6b'], ['α', '#ffd43b'], ['SF', '#51cf66']];
    ctx.textAlign = 'left'; var lx = pad.l + 8;
    lg.forEach(function (l) { ctx.fillStyle = l[1]; ctx.fillRect(lx, pad.t + 4, 9, 9); ctx.fillStyle = '#c3cbef'; ctx.fillText(l[0], lx + 12, pad.t + 12); lx += ctx.measureText(l[0]).width + 26; });
    ctx.fillStyle = '#9aa6cf'; ctx.fillText('Sarı çizgiler: sihirli sayılar (2, 8, 20, 28, 50, 82, 126)', pad.l + 8, pad.t + 26);
  }

  // ---------------------------- BAŞLATMA ----------------------------
  function init() {
    AOS.initElements();
    var dl = $('el-datalist');
    dl.innerHTML = AOS.ELEMENTS.map(function (e) { return '<option value="' + e.sym + ' – ' + e.name + ' (' + e.z + ')">'; }).join('');
    $('el-search').addEventListener('change', function () {
      var v = this.value.trim(); if (!v) return;
      var m = v.match(/^(\d+)/), z = null;
      if (m) z = +m[1];
      else {
        var sym = v.split(/[\s–-]/)[0];
        var e = AOS.ELEMENTS.filter(function (x) { return x.sym.toLowerCase() === sym.toLowerCase() || x.name.toLocaleLowerCase('tr') === v.toLocaleLowerCase('tr') || x.nameEn.toLowerCase() === v.toLowerCase(); })[0];
        if (!e) e = AOS.ELEMENTS.filter(function (x) { return x.name.toLocaleLowerCase('tr').indexOf(v.toLocaleLowerCase('tr')) === 0; })[0];
        if (e) z = e.z;
        var pm = v.match(/\((\d+)\)/); if (pm) z = +pm[1];
      }
      if (z && z >= 1 && z <= 118) { AOS.setAtom(z); this.value = ''; }
    });
    document.querySelectorAll('[data-op]').forEach(function (b) {
      b.addEventListener('click', function () {
        var op = b.dataset.op, Z = state.Z, N = state.N, Ne = state.E;
        if (op === 'p+') { Z++; if ($('chk-keepneutral').checked) Ne++; }
        if (op === 'p-') { if (Z <= 1) return log('Proton sayısı 1\'in altına inemez (proton olmadan element olmaz).', 'warn'); Z--; if ($('chk-keepneutral').checked) Ne--; }
        if (op === 'n+') N++;
        if (op === 'n-') { if (N <= 0) return; N--; }
        if (op === 'e+') { if (Ne >= Z + 4) return log('Bu simülasyonda en fazla 4 fazla elektron eklenebilir (çok yüklü anyonlar gaz fazında zaten bağlı değildir).', 'warn'); Ne++; }
        if (op === 'e-') { if (Ne <= 0) return log('Elektron kalmadı – çıplak çekirdek.', 'warn'); Ne--; }
        if (Z > 118) return log('Z > 118 henüz keşfedilmemiş/sentezlenmemiş.', 'warn');
        setState(Z, N, Ne);
      });
    });
    ['in-p', 'in-n', 'in-e'].forEach(function (id) {
      $(id).addEventListener('change', function () { setState(+$('in-p').value, +$('in-n').value, +$('in-e').value); });
    });
    $('btn-neutral').addEventListener('click', function () { setState(state.Z, state.N, state.Z); });
    $('btn-stable').addEventListener('click', function () { var a = AOS.Nuclear.mostStableA(state.Z); setState(state.Z, a - state.Z, state.E); });
    $('btn-decay').addEventListener('click', function () {
      var nuc = AOS.Nuclear.analyze(state.Z, state.N);
      if (nuc.stable) return log('Çekirdek kararlı – bozunmaz.', 'good');
      var mode = nuc.modes[0];
      var d = AOS.Nuclear.daughter(state.Z, state.N, mode);
      if (d.Z < 1) return log('Bozunma ürünü element değil.', 'warn');
      var pZ = state.Z, pA = state.Z + state.N;
      var newE = state.E + (mode === 'EC' ? -1 : 0);
      if (mode === 'SF') newE = Math.min(state.E, d.Z);
      newE = Math.max(0, Math.min(newE, d.Z + 4));
      setState(d.Z, d.N, newE, null, true);
      var q = d.Z - newE;
      log('☢ <b>' + (AOS.Nuclear.MODE_TR[mode] || mode) + '</b>: ' + AOS.Nuclear.nuclideLabel(pZ, pA, true) + ' → ' + AOS.Nuclear.nuclideLabel(d.Z, d.Z + d.N, true) + ' + ' + d.emitted + '. ' +
        (q !== 0 ? 'Atomun elektronları çekirdekle aynı kalmadığından tür artık ' + (q > 0 ? 'katyon' : 'anyon') + ' (' + AOS.el(d.Z).sym + AOS.chargeSup(q) + '); çevresinden elektron alıp/vererek nötrleşir.' : ''), 'warn');
    });
    $('btn-chain').addEventListener('click', function () {
      var ch = AOS.Nuclear.decayChain(state.Z, state.N);
      var txt = ch.map(function (c, i) {
        var s = AOS.Nuclear.nuclideLabel(c.Z, c.A, true);
        if (c.stable) return '<b style="color:#8ce99a">' + s + '</b>';
        return s + ' <span class="muted">(' + AOS.Nuclear.formatHalfLife(c.halfLife) + ')</span>' + (i < ch.length - 1 ? ' —' + (c.mode || '') + '→ ' : '');
      }).join(' ');
      log('⛓ Bozunma zinciri: ' + txt, 'warn');
      var last = ch[ch.length - 1];
      if (last && last.Z >= 1) setState(last.Z, last.N, last.Z, null, true);
    });
    $('btn-random').addEventListener('click', function () { AOS.setAtom(1 + Math.floor(Math.random() * 96)); });
    $('btn-clearlog').addEventListener('click', function () { $('atom-log').innerHTML = ''; });
    document.querySelectorAll('[data-view]').forEach(function (b) { b.addEventListener('click', function () { setView(b.dataset.view); }); });
    ['chk-all', 'chk-phase', 'chk-axes', 'rng-points', 'sel-plane'].forEach(function (id) { $(id).addEventListener('change', function () { render(); }); });
    $('chk-rotate').addEventListener('change', function () { if (viewer) viewer.autoRotate = this.checked; });
    // hazır örnekler
    function presetBtn(box, label, Z, A, Ne) {
      var b = document.createElement('button'); b.className = 'btn small'; b.innerHTML = label;
      b.addEventListener('click', function () { setState(Z, A - Z, Ne, 'select'); });
      $(box).appendChild(b);
    }
    [['H', 1, 1], ['He', 2, 4], ['Li', 3, 7], ['C', 6, 12], ['N', 7, 14], ['O', 8, 16], ['Na', 11, 23], ['Cl', 17, 35], ['Fe', 26, 56], ['Cu', 29, 63], ['Ag', 47, 107], ['Au', 79, 197], ['U', 92, 238]].forEach(function (p) { presetBtn('preset-atoms', p[0], p[1], p[2], p[1]); });
    [['H⁺', 1, 1, 0], ['H⁻', 1, 1, 2], ['Na⁺', 11, 23, 10], ['Mg²⁺', 12, 24, 10], ['Al³⁺', 13, 27, 10], ['Cl⁻', 17, 35, 18], ['O²⁻', 8, 16, 10], ['Fe²⁺', 26, 56, 24], ['Fe³⁺', 26, 56, 23], ['Cu⁺', 29, 63, 28], ['He⁺', 2, 4, 1], ['U⁹²⁺', 92, 238, 0]].forEach(function (p) { presetBtn('preset-ions', p[0], p[1], p[2], p[3]); });
    [['D', 1, 2], ['T', 1, 3], ['¹³C', 6, 13], ['¹⁴C', 6, 14], ['⁴⁰K', 19, 40], ['⁶⁰Co', 27, 60], ['⁹⁰Sr', 38, 90], ['¹³¹I', 53, 131], ['²²²Rn', 86, 222], ['²³⁵U', 92, 235], ['²³⁹Pu', 94, 239]].forEach(function (p) { presetBtn('preset-iso', p[0], p[1], p[2], p[1]); });

    viewer = new AOS.Viewer3D($('atom-viewer'), $('atom-overlay'));
    if (viewer.ok) viewer.rotSpeed = 0.25;
    window.addEventListener('resize', function () { lastKey = ''; render(); });
    log('Hoş geldiniz! Proton (+/−) elementi, nötron izotopu, elektron ise yükü değiştirir. Orbital kutularına tıklayarak 3B şekilleri inceleyin.', 'good');
    render();
  }

  AOS.AtomTab = { init: init, render: function () { lastKey = ''; render(); }, getState: function () { return state; } };
})(typeof window !== 'undefined' ? window : globalThis);
