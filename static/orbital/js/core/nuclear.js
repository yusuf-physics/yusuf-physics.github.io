/* Çekirdek fiziği: bağ enerjisi (Weizsäcker), kararlılık, bozunma türleri, yarı ömür */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};
  var C = AOS.CONST;

  // Yarı-deneysel kütle formülü katsayıları (MeV)
  var SEMF = { aV: 15.75, aS: 17.8, aC: 0.711, aA: 23.7, aP: 11.18 };
  var MAGIC = [2, 8, 20, 28, 50, 82, 126];
  var HE4_B = 28.295674;

  // Hafif çekirdekler için iç tablo (bağlı olmayan/çok kısa ömürlü türler)
  var LIGHT = {
    '0-1': { t: 613.9, modes: ['β-'], note: 'Serbest nötron yaklaşık 15 dakikada protona bozunur.' },
    '1-1': { stable: true, ab: 99.9885 },
    '2-2': { t: null, modes: ['p'], unbound: true, note: 'Diproton (²He) bağlı değildir; çekirdek kuvveti iki protonu tutmaya yetmez.' },
    '0-2': { t: null, modes: ['n'], unbound: true, note: 'Dinötron bağlı değildir.' },
    '1-4': { t: 1.4e-22, modes: ['n'], unbound: true }, '1-5': { t: 8e-23, modes: ['n'], unbound: true },
    '1-6': { t: 3e-22, modes: ['n'], unbound: true }, '1-7': { t: 2e-23, modes: ['n'], unbound: true },
    '2-5': { t: 7e-22, modes: ['n'], unbound: true }, '2-7': { t: 3e-21, modes: ['n'], unbound: true },
    '2-6': { t: 0.8067, modes: ['β-'] }, '2-8': { t: 0.1191, modes: ['β-'] },
    '3-4': { t: 9e-23, modes: ['p'], unbound: true }, '3-5': { t: 3.7e-22, modes: ['p'], unbound: true },
    '3-8': { t: 0.8399, modes: ['β-'] }, '3-9': { t: 0.1782, modes: ['β-'] },
    '4-6': { t: 5e-21, modes: ['p'], unbound: true },
    '4-8': { t: 8.19e-17, modes: ['α'], note: '⁸Be iki alfa parçacığına ayrılır; bu yüzden yıldızlarda karbon üçlü-alfa süreciyle oluşur.' },
    '5-8': { t: 0.77, modes: ['β+'] }, '5-9': { t: 8e-19, modes: ['p'], unbound: true },
    '6-9': { t: 0.1265, modes: ['β+'] }, '6-10': { t: 19.3, modes: ['β+'] }
  };

  function semf(Z, N) {
    var A = Z + N;
    if (A <= 0) return 0;
    var B = SEMF.aV * A - SEMF.aS * Math.pow(A, 2 / 3) - SEMF.aC * Z * (Z - 1) / Math.pow(A, 1 / 3)
      - SEMF.aA * (N - Z) * (N - Z) / A;
    var d = SEMF.aP / Math.sqrt(A);
    if (Z % 2 === 0 && N % 2 === 0) B += d; else if (Z % 2 === 1 && N % 2 === 1) B -= d;
    return B;
  }

  function measuredB(Z, N) {
    var t = AOS.NUCLIDES && AOS.NUCLIDES.binding;
    if (!t) return null;
    var v = t[Z + '-' + (Z + N)];
    return v == null ? null : v;
  }

  /** Toplam bağ enerjisi (MeV): ölçülmüş varsa o, yoksa SEMF */
  function bindingEnergy(Z, N) {
    if (Z + N <= 1) return { value: 0, source: 'tek nükleon' };
    var m = measuredB(Z, N);
    if (m != null) return { value: m, source: 'ölçülmüş (AME2020)' };
    return { value: Math.max(semf(Z, N), -1e9), source: 'Weizsäcker formülü (tahmini)' };
  }

  /** Farklarda tutarlılık: ikisi de ölçülmüşse ölçüm, değilse SEMF */
  function dB(Z1, N1, Z2, N2) {
    var a = measuredB(Z1, N1), b = measuredB(Z2, N2);
    if (Z2 + N2 <= 1) b = 0;
    if (Z1 + N1 <= 1) a = 0;
    if (a != null && b != null) return a - b;
    return (Z1 + N1 <= 1 ? 0 : semf(Z1, N1)) - (Z2 + N2 <= 1 ? 0 : semf(Z2, N2));
  }

  /** Nötr atom kütlesi (u) */
  function atomicMass(Z, N) {
    if (Z === 0) return N * C.m_n;
    if (Z === 1 && N === 0) return C.m_H;
    var B = bindingEnergy(Z, N).value;
    return Z * C.m_H + N * C.m_n - B / C.u_MeV;
  }

  function stableList(Z) { return (AOS.NUCLIDES && AOS.NUCLIDES.stable && AOS.NUCLIDES.stable[Z]) || []; }
  function radioEntry(Z, A) {
    var r = AOS.NUCLIDES && AOS.NUCLIDES.radio;
    if (!r) return null;
    for (var i = 0; i < r.length; i++) if (r[i].z === Z && r[i].a === A) return r[i];
    return null;
  }
  function knownIsotopes(Z) {
    var out = stableList(Z).map(function (x) { return { a: x[0], ab: x[1], stable: true }; });
    ((AOS.NUCLIDES && AOS.NUCLIDES.radio) || []).forEach(function (r) {
      if (r.z === Z) out.push({ a: r.a, ab: r.ab || null, stable: false, t: r.t, modes: r.modes });
    });
    return out.sort(function (a, b) { return a.a - b.a; });
  }
  /** En kararlı / en bol izotop kütle numarası */
  function mostStableA(Z) {
    var s = stableList(Z);
    if (s.length) return s.slice().sort(function (a, b) { return b[1] - a[1]; })[0][0];
    var r = ((AOS.NUCLIDES && AOS.NUCLIDES.radio) || []).filter(function (x) { return x.z === Z; });
    if (r.length) {
      var withAb = r.filter(function (x) { return x.ab; });
      if (withAb.length) return withAb.sort(function (a, b) { return b.ab - a.ab; })[0].a;
      return r.sort(function (a, b) { return (b.t || 0) - (a.t || 0); })[0].a;
    }
    var el = AOS.el(Z);
    if (el) return Math.round(el.mass);
    return Math.round(Z * (2 + 0.0155 * Math.pow(2.5 * Z, 2 / 3)));
  }

  /** β-kararlılık vadisinde verilen A için en kararlı Z */
  function betaStableZ(A) { return A / (1.98 + 0.0155 * Math.pow(A, 2 / 3)); }

  /** Viola–Seaborg alfa yarı ömrü (s) */
  function violaSeaborg(Z, N, Qa) {
    if (Qa <= 0) return Infinity;
    var Zd = Z - 2;
    var hind = 0;
    if (Z % 2 === 1) hind += 0.772; if (N % 2 === 1) hind += 1.066;
    var log = (1.66175 * Zd - 8.5166) / Math.sqrt(Qa) - 0.20228 * Zd - 33.9069 + hind;
    return Math.pow(10, log);
  }

  function qValues(Z, N) {
    var dmnH = (C.m_n - C.m_H) * C.u_MeV; // 0.782 MeV
    var q = {};
    q.betaMinus = N >= 1 ? dB(Z + 1, N - 1, Z, N) + dmnH : -Infinity;
    q.ec = Z >= 1 ? dB(Z - 1, N + 1, Z, N) - dmnH : -Infinity;
    q.betaPlus = q.ec - 1.022;
    q.alpha = (Z >= 2 && N >= 2) ? dB(Z - 2, N - 2, Z, N) + HE4_B : -Infinity;
    q.Sn = N >= 1 ? dB(Z, N, Z, N - 1) : null;
    q.Sp = Z >= 1 ? dB(Z, N, Z - 1, N) : null;
    q.S2n = N >= 2 ? dB(Z, N, Z, N - 2) : null;
    q.S2p = Z >= 2 ? dB(Z, N, Z - 2, N) : null;
    return q;
  }

  var MODE_TR = {
    'β-': 'Beta eksi (β⁻) bozunması', 'β+': 'Pozitron (β⁺) yayımı', 'EC': 'Elektron yakalama (EC)',
    'α': 'Alfa (α) bozunması', 'SF': 'Kendiliğinden fisyon (SF)', 'p': 'Proton yayımı', 'n': 'Nötron yayımı', 'IT': 'İzomerik geçiş (γ)'
  };
  var MODE_EXPLAIN = {
    'β-': 'Çekirdekte nötron fazlası var: bir nötron → proton + elektron + antinötrino (n → p + e⁻ + ν̄ₑ). Atom numarası 1 artar, kütle numarası değişmez.',
    'β+': 'Çekirdekte proton fazlası var: bir proton → nötron + pozitron + nötrino (p → n + e⁺ + νₑ). Atom numarası 1 azalır.',
    'EC': 'Çekirdek iç kabuktan (genelde K kabuğu) bir elektron yakalar: p + e⁻ → n + νₑ. Atom numarası 1 azalır, ardından X-ışını yayımlanır.',
    'α': 'Çekirdek bir ⁴He çekirdeği (2p + 2n) fırlatır. Ağır çekirdeklerde Coulomb itmesi baskın olduğundan yaygındır. Z 2, A 4 azalır.',
    'SF': 'Çok ağır çekirdek kendiliğinden iki orta kütleli çekirdeğe ve birkaç nötrona bölünür.',
    'p': 'Proton damlama çizgisinin ötesi: son proton çekirdeğe bağlı değil (Sₚ < 0) ve hemen salınır.',
    'n': 'Nötron damlama çizgisinin ötesi: son nötron bağlı değil (Sₙ < 0), ~10⁻²¹ s içinde salınır.',
    'IT': 'Uyarılmış çekirdek gama ışını yayarak temel hale iner.'
  };

  /** Bozunma sonrası ürün */
  function daughter(Z, N, mode) {
    switch (mode) {
      case 'β-': return { Z: Z + 1, N: N - 1, emitted: 'e⁻ + ν̄ₑ', dE: +1 };
      case 'β+': return { Z: Z - 1, N: N + 1, emitted: 'e⁺ + νₑ', dE: 0 };
      case 'EC': return { Z: Z - 1, N: N + 1, emitted: 'νₑ (+ X-ışını)', dE: -1 };
      case 'α': return { Z: Z - 2, N: N - 2, emitted: '⁴He²⁺ (α)', dE: 0 };
      case 'p': return { Z: Z - 1, N: N, emitted: 'p', dE: 0 };
      case 'n': return { Z: Z, N: N - 1, emitted: 'n', dE: 0 };
      case 'SF': {
        // basit asimetrik fisyon: hafif parça ~ A·0.42, 2-3 nötron
        var A = Z + N, nFree = 2 + (A % 2), Zl = Math.round(Z * 0.42), Al = Math.round((A - nFree) * 0.42);
        return { Z: Zl, N: Al - Zl, emitted: 'ağır parça (Z=' + (Z - Zl) + ', A=' + (A - nFree - Al) + ') + ' + nFree + ' n', dE: 0 };
      }
      default: return { Z: Z, N: N, emitted: 'γ', dE: 0 };
    }
  }

  /** Nükleit analizi */
  function analyze(Z, N) {
    var A = Z + N;
    var key = Z + '-' + A;
    var B = bindingEnergy(Z, N);
    var res = {
      Z: Z, N: N, A: A, B: B.value, Bsource: B.source, BperA: A > 0 ? B.value / A : 0,
      mass: atomicMass(Z, N), radius: 1.2 * Math.pow(Math.max(A, 1), 1 / 3),
      magicZ: MAGIC.indexOf(Z) >= 0, magicN: MAGIC.indexOf(N) >= 0,
      q: qValues(Z, N), stable: false, known: false, modes: [], halfLife: null, abundance: null, note: null,
      predicted: false, unbound: false
    };
    res.massDefect = Z * C.m_p + N * C.m_n - (res.mass - Z * C.m_e);
    res.NZ = Z > 0 ? N / Z : Infinity;

    if (A === 0) { res.unbound = true; res.note = 'Çekirdek yok.'; return res; }
    var light = LIGHT[key];
    if (light) {
      res.known = true;
      if (light.stable) { res.stable = true; res.abundance = light.ab; return res; }
      res.halfLife = light.t; res.modes = light.modes.slice(); res.note = light.note || null; res.unbound = !!light.unbound;
      return res;
    }
    var st = stableList(Z).filter(function (x) { return x[0] === A; })[0];
    if (st) { res.stable = true; res.known = true; res.abundance = st[1]; return res; }
    var r = radioEntry(Z, A);
    if (r) {
      res.known = true; res.halfLife = r.t; res.modes = (r.modes || []).slice(); res.abundance = r.ab || null; res.note = r.note || null;
      return res;
    }
    if (Z === 0) { res.unbound = true; res.modes = ['n']; res.halfLife = 1e-22; res.note = 'Yalnızca nötronlardan oluşan çekirdek bağlı değildir.'; return res; }

    // Tahmin
    res.predicted = true;
    var q = res.q;
    if (q.Sp !== null && q.Sp < 0 && (q.Sn === null || q.Sp < q.Sn)) {
      res.unbound = true; res.modes = ['p']; res.halfLife = 1e-20;
      return res;
    }
    if (q.Sn !== null && q.Sn < 0) {
      res.unbound = true; res.modes = ['n']; res.halfLife = 1e-21;
      return res;
    }
    var stable = stableList(Z).map(function (x) { return x[0]; });
    var neutronRich;
    if (stable.length) {
      var minA = Math.min.apply(null, stable), maxA = Math.max.apply(null, stable);
      if (A > maxA) neutronRich = true;
      else if (A < minA) neutronRich = false;
      else neutronRich = q.betaMinus > q.ec;
    } else {
      neutronRich = Z < betaStableZ(A);
    }
    var modes = [];
    if (Z >= 84 || (Z > 60 && q.alpha > 5.5 && !neutronRich)) {
      if (q.alpha > 0) modes.push('α');
    }
    if (neutronRich) { if (q.betaMinus > 0 || !modes.length) modes.push('β-'); }
    else { if (q.ec > 0 || !modes.length) modes.push(q.betaPlus > 0 ? 'β+' : 'EC'); }
    var sfCand = Z >= 98 && Z * Z / A > 37.5;
    // ağır ve nötronca zengin değilse alfa baskın
    if (modes[0] !== 'α' && modes.indexOf('α') > 0) {
      var tA = violaSeaborg(Z, N, q.alpha);
      if (tA > 1e12) modes.splice(modes.indexOf('α'), 1); else if (!neutronRich) { modes.splice(modes.indexOf('α'), 1); modes.unshift('α'); }
    }
    if (!modes.length) modes = [neutronRich ? 'β-' : 'β+'];
    if (sfCand) { if (Z >= 100) modes.unshift('SF'); else modes.push('SF'); }
    res.modes = modes;
    if (modes[0] === 'α') res.halfLife = violaSeaborg(Z, N, q.alpha), res.halfLifeEstimated = true;
    var dist = Math.abs(Z - betaStableZ(A));
    res.distanceFromValley = dist;
    return res;
  }

  /** Yarı ömrü Türkçe okunur biçimde yaz */
  function formatHalfLife(t) {
    if (t === null || t === undefined) return 'bilinmiyor';
    if (!isFinite(t)) return 'kararlı';
    var y = 31557600;
    if (t < 1e-15) return AOS.sci(t, 2) + ' s (anında)';
    if (t < 1e-6) return AOS.sci(t, 3) + ' s';
    if (t < 1e-3) return AOS.fmt(t * 1e6, 2) + ' µs';
    if (t < 1) return AOS.fmt(t * 1e3, 2) + ' ms';
    if (t < 120) return AOS.fmt(t, 2) + ' saniye';
    if (t < 7200) return AOS.fmt(t / 60, 2) + ' dakika';
    if (t < 172800) return AOS.fmt(t / 3600, 2) + ' saat';
    if (t < y) return AOS.fmt(t / 86400, 2) + ' gün';
    var yr = t / y;
    if (yr < 1e3) return AOS.fmt(yr, 2) + ' yıl';
    if (yr < 1e6) return AOS.fmt(yr / 1e3, 2) + ' bin yıl';
    if (yr < 1e9) return AOS.fmt(yr / 1e6, 2) + ' milyon yıl';
    if (yr < 1e12) return AOS.fmt(yr / 1e9, 2) + ' milyar yıl';
    return AOS.sci(yr, 3) + ' yıl (evrenin yaşından çok daha uzun)';
  }

  /** Bozunma zinciri: kararlı çekirdeğe varıncaya dek ana kolu izler */
  function decayChain(Z, N, maxSteps) {
    maxSteps = maxSteps || 40;
    var chain = [];
    for (var i = 0; i < maxSteps; i++) {
      var a = analyze(Z, N);
      chain.push({ Z: Z, N: N, A: Z + N, stable: a.stable, halfLife: a.halfLife, mode: a.modes[0] || null, predicted: a.predicted });
      if (a.stable || !a.modes.length) break;
      if (a.halfLife && a.halfLife > 1e24 && a.known) break; // pratikte kararlı (ör. Bi-209)
      if (a.modes[0] === 'SF') break;
      var d = daughter(Z, N, a.modes[0]);
      Z = d.Z; N = d.N;
      if (Z < 0 || N < 0) break;
    }
    return chain;
  }

  /** İzotop gösterimi: ¹⁴C */
  function nuclideLabel(Z, A, html) {
    var el = AOS.el(Z);
    var sym = Z === 0 ? 'n' : (el ? el.sym : '?');
    if (Z === 1 && A === 2 && !html) return '²H (D)';
    if (Z === 1 && A === 3 && !html) return '³H (T)';
    return html ? '<sup>' + A + '</sup>' + sym : AOS.sup(A) + sym;
  }

  AOS.Nuclear = {
    SEMF: SEMF, MAGIC: MAGIC, MODE_TR: MODE_TR, MODE_EXPLAIN: MODE_EXPLAIN,
    semf: semf, bindingEnergy: bindingEnergy, atomicMass: atomicMass, analyze: analyze, qValues: qValues,
    daughter: daughter, decayChain: decayChain, formatHalfLife: formatHalfLife, stableList: stableList,
    knownIsotopes: knownIsotopes, mostStableA: mostStableA, betaStableZ: betaStableZ, nuclideLabel: nuclideLabel,
    violaSeaborg: violaSeaborg
  };
})(typeof window !== 'undefined' ? window : globalThis);
