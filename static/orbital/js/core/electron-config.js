/* Elektron dizilimi, Hund kuralı, terim sembolü, Slater kuralları */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};
  var L_LETTER = ['s', 'p', 'd', 'f', 'g', 'h'];
  var TERM_LETTER = ['S', 'P', 'D', 'F', 'G', 'H', 'I', 'K', 'L', 'M', 'N', 'O', 'Q', 'R', 'T', 'U', 'V'];

  // Madelung (n + l, sonra n) sıralaması
  var SUBSHELLS = [];
  (function () {
    var list = [];
    for (var n = 1; n <= 8; n++) for (var l = 0; l < n && l <= 4; l++) list.push({ n: n, l: l });
    list.sort(function (a, b) { return (a.n + a.l) - (b.n + b.l) || a.n - b.n; });
    list.forEach(function (s) {
      s.label = s.n + L_LETTER[s.l];
      s.cap = 2 * (2 * s.l + 1);
      SUBSHELLS.push(s);
    });
  })();
  var SUB_BY_LABEL = {};
  SUBSHELLS.forEach(function (s, i) { s.madelung = i; SUB_BY_LABEL[s.label] = s; });

  var NOBLE = [[2, 'He'], [10, 'Ne'], [18, 'Ar'], [36, 'Kr'], [54, 'Xe'], [86, 'Rn'], [118, 'Og']];

  // Nötr atomlarda Aufbau (Madelung) kuralının istisnaları (NIST)
  var EXCEPTIONS = {
    24: '[Ar]3d5 4s1', 29: '[Ar]3d10 4s1', 41: '[Kr]4d4 5s1', 42: '[Kr]4d5 5s1', 44: '[Kr]4d7 5s1',
    45: '[Kr]4d8 5s1', 46: '[Kr]4d10', 47: '[Kr]4d10 5s1', 57: '[Xe]5d1 6s2', 58: '[Xe]4f1 5d1 6s2',
    64: '[Xe]4f7 5d1 6s2', 78: '[Xe]4f14 5d9 6s1', 79: '[Xe]4f14 5d10 6s1', 89: '[Rn]6d1 7s2',
    90: '[Rn]6d2 7s2', 91: '[Rn]5f2 6d1 7s2', 92: '[Rn]5f3 6d1 7s2', 93: '[Rn]5f4 6d1 7s2',
    96: '[Rn]5f7 6d1 7s2', 103: '[Rn]5f14 7s2 7p1'
  };
  var EXCEPTION_REASON = {
    24: 'Yarı dolu 3d⁵ alt kabuğu ek değiş-tokuş (exchange) kararlılığı sağlar; bir 4s elektronu 3d\'ye geçer.',
    29: 'Tam dolu 3d¹⁰ alt kabuğu daha kararlıdır; bir 4s elektronu 3d\'ye geçer.',
    41: '4d ve 5s enerjileri çok yakındır; elektron-elektron itmesi 4d⁴5s¹ dizilimini kayırır.',
    42: 'Yarı dolu 4d⁵ alt kabuğu kararlılığı.',
    44: '4d–5s enerji yakınlığı nedeniyle 4d⁷5s¹.',
    45: '4d–5s enerji yakınlığı nedeniyle 4d⁸5s¹.',
    46: 'Tam dolu 4d¹⁰ en kararlı durumdur; 5s boş kalır (benzersiz bir istisna).',
    47: 'Tam dolu 4d¹⁰ alt kabuğu kararlılığı.',
    57: '5d orbitali bu noktada 4f\'ten daha düşük enerjilidir.',
    58: '4f ve 5d enerjileri neredeyse eşittir.',
    64: 'Yarı dolu 4f⁷ alt kabuğunu korumak için elektron 5d\'ye yerleşir.',
    78: 'Görelilik (relativistik) etkiler 6s\'yi daraltır, 5d⁹6s¹ en düşük enerjilidir.',
    79: 'Tam dolu 5d¹⁰ ve relativistik 6s daralması (altının rengi de bu etkiden gelir).',
    89: '6d orbitali 5f\'ten daha düşük enerjilidir.',
    90: '6d orbitali 5f\'ten daha düşük enerjilidir.',
    91: '5f ve 6d enerjileri yakındır.', 92: '5f ve 6d enerjileri yakındır.', 93: '5f ve 6d enerjileri yakındır.',
    96: 'Yarı dolu 5f⁷ alt kabuğu kararlılığı.',
    103: 'Relativistik etkiler 7p₁/₂ orbitalini 6d\'nin altına indirir.'
  };
  // Hund kurallarının yanlış sonuç verdiği bilinen nötr atom temel terimleri
  var TERM_OVERRIDE = { 58: '¹G₄' };

  function emptyOcc() { var o = {}; SUBSHELLS.forEach(function (s) { o[s.label] = 0; }); return o; }

  function parseConfig(str) {
    var occ = emptyOcc();
    var m = str.match(/^\[(\w+)\]\s*(.*)$/);
    if (m) {
      var ng = NOBLE.filter(function (x) { return x[1] === m[1]; })[0];
      var core = aufbau(ng[0]);
      for (var k in core) occ[k] = core[k];
      str = m[2];
    }
    str.split(/\s+/).filter(Boolean).forEach(function (tok) {
      var t = tok.match(/^(\d)([spdfg])(\d+)$/);
      if (t) occ[t[1] + t[2]] = parseInt(t[3], 10);
    });
    return occ;
  }

  /** Saf Madelung doldurması */
  function aufbau(nElec) {
    var occ = emptyOcc();
    var left = nElec;
    for (var i = 0; i < SUBSHELLS.length && left > 0; i++) {
      var s = SUBSHELLS[i];
      var put = Math.min(s.cap, left);
      occ[s.label] = put;
      left -= put;
    }
    return occ;
  }

  function neutralConfig(Z) {
    if (EXCEPTIONS[Z]) return parseConfig(EXCEPTIONS[Z]);
    return aufbau(Z);
  }

  // İyonlaşmada elektron koparma önceliği: n + ofset(l); büyük olan önce koparılır.
  // (4p > 4s > 3d > 3p ; 6s > 5d > 4f > 5p)
  var REMOVE_OFF = [0, 0.3, 0.6, 1.4, 1.8];
  function removalKey(s) { return s.n + REMOVE_OFF[s.l]; }

  /**
   * Z protonlu, nElec elektronlu tür için temel hal dizilimi.
   * Katyonlar: nötr dizilimden en dış (en yüksek enerjili iyon orbitali) elektronlar koparılır.
   * Anyonlar: Madelung sırasına göre sıradaki boş yere eklenir.
   */
  function configFor(Z, nElec) {
    if (Z < 1) return aufbau(Math.max(0, nElec));
    var occ = neutralConfig(Z);
    var cur = Z;
    while (cur > nElec) {
      var best = null;
      SUBSHELLS.forEach(function (s) {
        if (occ[s.label] > 0 && (!best || removalKey(s) > removalKey(best))) best = s;
      });
      occ[best.label]--;
      cur--;
    }
    while (cur < nElec) {
      var target = null;
      for (var i = 0; i < SUBSHELLS.length; i++) {
        if (occ[SUBSHELLS[i].label] < SUBSHELLS[i].cap) { target = SUBSHELLS[i]; break; }
      }
      if (!target) break;
      occ[target.label]++;
      cur++;
    }
    return occ;
  }

  /** Dolu alt kabuklar listesi (n, sonra l sırasında) */
  function occList(occ, order) {
    var list = SUBSHELLS.filter(function (s) { return occ[s.label] > 0; }).map(function (s) {
      return { n: s.n, l: s.l, label: s.label, e: occ[s.label], cap: s.cap, madelung: s.madelung };
    });
    if (order === 'madelung') list.sort(function (a, b) { return a.madelung - b.madelung; });
    else list.sort(function (a, b) { return a.n - b.n || a.l - b.l; });
    return list;
  }

  function nobleCore(occ) {
    var total = 0; for (var k in occ) total += occ[k];
    for (var i = NOBLE.length - 1; i >= 0; i--) {
      var ngZ = NOBLE[i][0];
      if (ngZ >= total) continue;
      var core = aufbau(ngZ);
      var ok = true;
      for (var key in core) if (core[key] > 0 && occ[key] !== core[key]) { ok = false; break; }
      if (ok) return { sym: NOBLE[i][1], z: ngZ, occ: core };
    }
    return null;
  }

  function formatConfig(occ, opts) {
    opts = opts || {};
    var list = occList(occ, opts.order);
    var core = opts.full ? null : nobleCore(occ);
    var parts = [];
    if (core) parts.push('[' + core.sym + ']');
    list.forEach(function (s) {
      if (core && core.occ[s.label] === s.e) return;
      parts.push(opts.html ? s.label + '<sup>' + s.e + '</sup>' : s.label + AOS.sup(s.e));
    });
    if (!parts.length) return opts.html ? '<i>elektron yok (çıplak çekirdek)</i>' : '— (çıplak çekirdek)';
    return parts.join(opts.html ? ' ' : ' ');
  }

  /** Hund kuralına göre orbital kutuları: her alt kabuk için [{m, up, down}] */
  function orbitalBoxes(n, l, e) {
    var boxes = [];
    for (var m = l; m >= -l; m--) boxes.push({ m: m, up: false, down: false });
    var k = boxes.length;
    for (var i = 0; i < e; i++) {
      if (i < k) boxes[i].up = true; else boxes[i - k].down = true;
    }
    return boxes;
  }

  function unpairedCount(occ) {
    var u = 0;
    occList(occ).forEach(function (s) {
      var k = 2 * s.l + 1;
      u += s.e <= k ? s.e : 2 * k - s.e;
    });
    return u;
  }

  function fracStr(x) {
    if (Math.abs(x - Math.round(x)) < 1e-9) return String(Math.round(x));
    return Math.round(2 * x) + '/2';
  }

  /** Hund kurallarıyla temel hal terim sembolü ^{2S+1}L_J */
  function termSymbol(occ, Z, nElec) {
    if (Z && nElec === Z && TERM_OVERRIDE[Z]) return { text: TERM_OVERRIDE[Z], S: null, L: null, J: null, override: true };
    var S = 0, L = 0, moreThanHalf = false, any = false;
    occList(occ).forEach(function (s) {
      var k = 2 * s.l + 1;
      if (s.e === 0 || s.e === 2 * k) return;
      any = true;
      var boxes = orbitalBoxes(s.n, s.l, s.e);
      var ml = 0, ms = 0;
      boxes.forEach(function (b) { if (b.up) { ml += b.m; ms += 0.5; } if (b.down) { ml += b.m; ms -= 0.5; } });
      S += Math.abs(ms); L += Math.abs(ml);
      if (s.e > k && s.l > 0) moreThanHalf = true;
    });
    if (!any) return { text: '¹S₀', S: 0, L: 0, J: 0 };
    var J = moreThanHalf ? L + S : Math.abs(L - S);
    var mult = Math.round(2 * S + 1);
    var Jtxt = fracStr(J);
    var JSub = Jtxt.split('').map(function (c) { return c === '/' ? '/' : (AOS.SUBSCRIPT[c] || c); }).join('');
    return { text: AOS.sup(mult) + (TERM_LETTER[L] || '?') + JSub, S: S, L: L, J: J, mult: mult };
  }

  // Slater kuralları: etkin çekirdek yükü
  var NSTAR = { 1: 1, 2: 2, 3: 3, 4: 3.7, 5: 4.0, 6: 4.2, 7: 4.3, 8: 4.4 };
  function slaterGroup(s) { return s.l <= 1 ? s.n + 's p' : s.n + L_LETTER[s.l]; }
  function slaterGroupOrder() {
    var g = [];
    for (var n = 1; n <= 8; n++) {
      g.push({ key: n + 's p', n: n, sp: true });
      if (n >= 3) g.push({ key: n + 'd', n: n, sp: false });
      if (n >= 4) g.push({ key: n + 'f', n: n, sp: false });
      if (n >= 5) g.push({ key: n + 'g', n: n, sp: false });
    }
    // Slater sırası: 1s|2sp|3sp|3d|4sp|4d|4f|5sp|5d|5f|6sp ...
    return g.sort(function (a, b) {
      function rank(x) { return x.sp ? x.n : (x.key.slice(-1) === 'd' ? x.n + 0.5 : x.key.slice(-1) === 'f' ? x.n + 0.6 : x.n + 0.7); }
      return rank(a) - rank(b);
    });
  }
  var SLATER_ORDER = slaterGroupOrder();
  var SLATER_RANK = {}; SLATER_ORDER.forEach(function (g, i) { SLATER_RANK[g.key] = i; });

  /** Belirli bir alt kabuk elektronunun gördüğü perdeleme ve Z_eff */
  function slaterZeff(Z, occ, n, l) {
    var target = { n: n, l: l };
    var tKey = slaterGroup(target), tRank = SLATER_RANK[tKey];
    var sigma = 0;
    occList(occ).forEach(function (s) {
      var key = slaterGroup(s), rank = SLATER_RANK[key];
      var count = s.e;
      if (key === tKey) {
        if (s.n === n && s.l === l) count -= 1; // kendisi hariç
        else if (!(l <= 1 && s.l <= 1)) count -= 0; // farklı ama aynı grup (s/p)
        sigma += count * (n === 1 ? 0.30 : 0.35);
      } else if (rank > tRank) {
        // sağdaki gruplar perdelemez
      } else if (l <= 1) {
        if (s.n === n - 1) sigma += count * 0.85;
        else if (s.n <= n - 2) sigma += count * 1.0;
        else sigma += count * 1.0; // aynı n'de solda kalan d/f (olası değil)
      } else {
        sigma += count * 1.0;
      }
    });
    if (occ[n + L_LETTER[l]] === 0) {
      // boş orbital için: elektronun eklenmiş olduğu varsayılır, kendisi hariç tutulur zaten
    }
    var zeff = Z - sigma;
    return { zeff: zeff, sigma: sigma, nstar: NSTAR[n] || n };
  }

  /** Slater toplam elektronik enerji tahmini (eV) */
  function slaterTotalEnergy(Z, nElec) {
    if (nElec <= 0) return 0;
    var occ = configFor(Z, nElec);
    var E = 0;
    occList(occ).forEach(function (s) {
      var r = slaterZeff(Z, occ, s.n, s.l);
      E += -s.e * AOS.CONST.Ry_eV * Math.pow(Math.max(r.zeff, 0), 2) / (r.nstar * r.nstar);
    });
    return E;
  }

  /**
   * Z protonlu ve nElec elektronlu türden bir elektron koparma enerjisi (kJ/mol).
   * Önce deneysel ardışık iyonlaşma enerjileri, yoksa hidrojen benzeri (tam) veya Slater tahmini.
   */
  function ionizationEnergy(Z, nElec) {
    if (nElec <= 0) return { value: null, source: 'yok' };
    var el = AOS.el(Z);
    var idx = Z - nElec; // 0 -> IE1
    if (idx >= 0 && el && el.ie && el.ie[idx] != null) return { value: el.ie[idx], source: 'deneysel', order: idx + 1 };
    if (nElec === 1) {
      return { value: AOS.CONST.Ry_eV * Z * Z * AOS.CONST.eV_kJmol, source: 'hidrojen benzeri (tam)', order: idx + 1 };
    }
    var dE = slaterTotalEnergy(Z, nElec - 1) - slaterTotalEnergy(Z, nElec);
    return { value: dE * AOS.CONST.eV_kJmol, source: 'Slater tahmini', order: idx + 1 };
  }

  /** nElec elektronlu türe bir elektron eklenince açığa çıkan enerji (kJ/mol, + = ekzotermik) */
  function electronAffinity(Z, nElec) {
    var el = AOS.el(Z);
    if (nElec === Z - 1) { var ie = ionizationEnergy(Z, Z); return { value: ie.value, source: 'IE₁ (ters işlem)' }; }
    if (nElec === Z) {
      if (el && el.ea != null) return { value: el.ea, source: 'deneysel' };
      return { value: null, source: 'bağlı anyon oluşmaz' };
    }
    if (nElec < Z) { var ie2 = ionizationEnergy(Z, nElec + 1); return { value: ie2.value, source: ie2.source + ' (ters işlem)' }; }
    // çoklu anyon: elektron-elektron itmesi baskın, gaz fazında bağlı değil
    var dE = slaterTotalEnergy(Z, nElec) - slaterTotalEnergy(Z, nElec + 1);
    return { value: Math.min(dE * AOS.CONST.eV_kJmol, -100), source: 'kaba tahmin – gaz fazında bağlı değil' };
  }

  function valenceInfo(Z, occ) {
    var list = occList(occ);
    if (!list.length) return { count: 0, subshells: [] };
    var nmax = Math.max.apply(null, list.map(function (s) { return s.n; }));
    var el = AOS.el(Z);
    var block = el ? el.block : 's';
    var val = list.filter(function (s) {
      if (s.n === nmax) return true;
      if ((block === 'd' || block === 'f') && s.l === 2 && s.n === nmax - 1 && s.e < 10) return true;
      if (block === 'f' && s.l === 3 && s.n === nmax - 2 && s.e < 14) return true;
      return false;
    });
    var count = val.reduce(function (a, s) { return a + s.e; }, 0);
    return { count: count, subshells: val, nmax: nmax };
  }

  /** En son yerleşen (en yüksek enerjili) elektronun kuantum sayıları */
  function lastElectronQN(occ) {
    var best = null;
    SUBSHELLS.forEach(function (s) { if (occ[s.label] > 0 && (!best || removalKey(s) > removalKey(best))) best = s; });
    if (!best) return null;
    var e = occ[best.label], k = 2 * best.l + 1;
    var boxes = orbitalBoxes(best.n, best.l, e);
    var idx = e <= k ? e - 1 : e - 1 - k;
    return { n: best.n, l: best.l, ml: boxes[idx].m, ms: e <= k ? '+½' : '−½', label: best.label };
  }

  function shellCounts(occ) {
    var shells = [];
    for (var k in occ) {
      if (!occ[k]) continue;
      var n = parseInt(k, 10);
      shells[n - 1] = (shells[n - 1] || 0) + occ[k];
    }
    for (var i = 0; i < shells.length; i++) shells[i] = shells[i] || 0;
    return shells;
  }

  AOS.Electron = {
    SUBSHELLS: SUBSHELLS, SUB_BY_LABEL: SUB_BY_LABEL, L_LETTER: L_LETTER, NOBLE: NOBLE,
    EXCEPTIONS: EXCEPTIONS, EXCEPTION_REASON: EXCEPTION_REASON,
    aufbau: aufbau, neutralConfig: neutralConfig, configFor: configFor, parseConfig: parseConfig,
    occList: occList, nobleCore: nobleCore, formatConfig: formatConfig, orbitalBoxes: orbitalBoxes,
    unpairedCount: unpairedCount, termSymbol: termSymbol, slaterZeff: slaterZeff,
    slaterTotalEnergy: slaterTotalEnergy, ionizationEnergy: ionizationEnergy, electronAffinity: electronAffinity,
    valenceInfo: valenceInfo, lastElectronQN: lastElectronQN, shellCounts: shellCounts, removalKey: removalKey
  };
})(typeof window !== 'undefined' ? window : globalThis);
