/* Molekül motoru: VSEPR geometrisi, MO teorisi (iki atomlu), Z-matrisi, izotoplar, analiz */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  // ---------- vektör yardımcıları ----------
  function add(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function subv(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function mul(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function len(a) { return Math.sqrt(dot(a, a)); }
  function norm(a) { var l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function angleDeg(a, b, c) { // a-b-c açısı
    var u = norm(subv(a, b)), v = norm(subv(c, b));
    return Math.acos(AOS.clamp(dot(u, v), -1, 1)) * 180 / Math.PI;
  }
  function dihedralDeg(p0, p1, p2, p3) {
    var b0 = subv(p0, p1), b1 = norm(subv(p2, p1)), b2 = subv(p3, p2);
    var v = subv(b0, mul(b1, dot(b0, b1))), w = subv(b2, mul(b1, dot(b2, b1)));
    var x = dot(v, w), y = dot(cross(b1, v), w);
    return Math.atan2(y, x) * 180 / Math.PI;
  }
  var DEG = Math.PI / 180;
  AOS.Vec = { add: add, sub: subv, mul: mul, dot: dot, cross: cross, len: len, norm: norm, angleDeg: angleDeg, dihedralDeg: dihedralDeg };

  // ---------- element yardımcıları ----------
  function Z(sym) { var e = AOS.elSym(sym); return e ? e.z : 0; }
  function valence(sym) {
    var e = AOS.elSym(sym);
    if (!e) return 0;
    if (e.z === 2) return 2;
    if (e.block === 'f') return 3;
    if (e.group <= 2) return e.group;
    if (e.group >= 13) return e.group - 10;
    return e.group; // geçiş metalleri (d+s)
  }
  function EN(sym) { var e = AOS.elSym(sym); return e && e.en != null ? e.en : null; }
  function period(sym) { var e = AOS.elSym(sym); return e ? e.period : 1; }
  function isotopeLabel(sym, A) {
    if (!A) return sym;
    if (sym === 'H' && A === 2) return 'D';
    if (sym === 'H' && A === 3) return 'T';
    return AOS.sup(A) + sym;
  }
  function atomMass(sym, A) {
    var e = AOS.elSym(sym);
    if (!e) return 0;
    if (!A) return e.mass;
    return AOS.Nuclear.atomicMass(e.z, A - e.z);
  }
  function defaultA(sym) { var e = AOS.elSym(sym); return e ? AOS.Nuclear.mostStableA(e.z) : 1; }

  /** Hill formülü (anahtar olarak) */
  function hill(syms) {
    var c = {};
    syms.forEach(function (s) { c[s] = (c[s] || 0) + 1; });
    var keys = Object.keys(c);
    var order = [];
    if (c.C) { order.push('C'); if (c.H) order.push('H'); }
    keys.filter(function (k) { return order.indexOf(k) < 0; }).sort().forEach(function (k) { order.push(k); });
    return order.map(function (k) { return k + (c[k] > 1 ? c[k] : ''); }).join('');
  }
  function prettyFormula(str) { return str.replace(/(\d+)/g, function (m) { return AOS.sub(m); }); }
  function formulaHtml(str) { return str.replace(/(\d+)/g, '<sub>$1</sub>'); }

  // ---------- VSEPR ----------
  var GEOM = {
    '0,0': ['Tek atom', '—'], '1,0': ['Doğrusal (iki atomlu)', 'AX'], '1,1': ['Doğrusal (iki atomlu)', 'AXE'], '1,2': ['Doğrusal (iki atomlu)', 'AXE₂'], '1,3': ['Doğrusal (iki atomlu)', 'AXE₃'],
    '2,0': ['Doğrusal', 'AX₂'], '2,1': ['Açısal (V şekilli)', 'AX₂E'], '2,2': ['Açısal (V şekilli)', 'AX₂E₂'], '2,3': ['Doğrusal', 'AX₂E₃'],
    '3,0': ['Üçgen düzlem', 'AX₃'], '3,1': ['Üçgen piramit', 'AX₃E'], '3,2': ['T şekilli', 'AX₃E₂'],
    '4,0': ['Düzgün dörtyüzlü (tetrahedral)', 'AX₄'], '4,1': ['Tahterevalli (bozulmuş dörtyüzlü)', 'AX₄E'], '4,2': ['Kare düzlem', 'AX₄E₂'],
    '5,0': ['Üçgen çift piramit', 'AX₅'], '5,1': ['Kare piramit', 'AX₅E'], '6,0': ['Düzgün sekizyüzlü (oktahedral)', 'AX₆'],
    '6,1': ['Bozulmuş sekizyüzlü', 'AX₆E'], '7,0': ['Beşgen çift piramit', 'AX₇']
  };
  var ELECTRON_GEOM = { 1: 'Tek bölge', 2: 'Doğrusal', 3: 'Üçgen düzlem', 4: 'Dörtyüzlü', 5: 'Üçgen çift piramit', 6: 'Sekizyüzlü', 7: 'Beşgen çift piramit' };
  var HYBRID = { 1: 's', 2: 'sp', 3: 'sp²', 4: 'sp³', 5: 'sp³d', 6: 'sp³d²', 7: 'sp³d³' };
  var IDEAL_ANGLE = { 2: 180, 3: 120, 4: 109.47, 5: 90, 6: 90, 7: 72 };

  function geomName(X, E, single) {
    var g = GEOM[X + ',' + (E + single)] || ['?', '?'];
    if (!single) return g;
    return [g[0] + (E + single > 0 && X > 1 ? ' (radikal)' : ''), g[1] + ' (1 tek e⁻)'];
  }

  function lewisCenter(state) {
    var c = state.center.sym;
    var Vc = valence(c);
    var T = Vc - state.charge;
    var ligNeed = 0;
    state.ligands.forEach(function (l) { T += valence(l.sym); ligNeed += (l.sym === 'H' || l.sym === 'He') ? 2 : 8; });
    var ne = T - ligNeed;
    var notes = [];
    var deficit = 0;
    if (ne < 0) { deficit = -ne; ne = 0; notes.push('Elektron sayısı bağları doldurmaya yetmiyor: ' + deficit + ' bağ elektronu eksik, ortalama bağ derecesi düşüyor.'); }
    var lp = Math.floor(ne / 2), single = ne % 2;
    // π bağları: merkez okteti tamamlamaya çalışır (periyot 2), halojenler ve H hariç
    var orders = state.ligands.map(function () { return 1; });
    var count = ne + 2 * state.ligands.length;
    var cap = { O: 2, S: 2, Se: 2, N: 3, C: 3, P: 2 };
    var guard = 0;
    while (count + 2 <= 8 && guard < 20) {
      guard++;
      var best = -1, bestOrder = 99;
      state.ligands.forEach(function (l, i) {
        var c2 = cap[l.sym] || 1;
        if (orders[i] < c2 && orders[i] < bestOrder) { best = i; bestOrder = orders[i]; }
      });
      if (best < 0) break;
      orders[best]++; count += 2;
    }
    // rezonans: aynı ligandlar arasında ortalama
    var groups = {};
    state.ligands.forEach(function (l, i) { (groups[l.sym] = groups[l.sym] || []).push(i); });
    var resonance = false;
    Object.keys(groups).forEach(function (s) {
      var idx = groups[s];
      var tot = idx.reduce(function (a, i) { return a + orders[i]; }, 0);
      var avg = tot / idx.length;
      if (idx.some(function (i) { return orders[i] !== avg; })) resonance = true;
      idx.forEach(function (i) { orders[i] = avg; });
    });
    if (deficit) {
      var red = deficit / 2 / state.ligands.length;
      orders = orders.map(function (o) { return Math.max(0.5, o - red); });
    }
    var sumOrder = orders.reduce(function (a, b) { return a + b; }, 0);
    var fcCenter = Vc - ne - sumOrder;
    return { T: T, ne: ne, lp: lp, single: single, orders: orders, resonance: resonance, fcCenter: fcCenter, notes: notes, centerElectrons: ne + 2 * sumOrder };
  }

  function predictAngle(X, E, single, cSym, ligs, data) {
    if (data && data.angle) return data.angle;
    var allH = ligs.every(function (l) { return l.sym === 'H'; });
    var p = period(cSym);
    var enC = EN(cSym) || 2;
    var moreEN = ligs.every(function (l) { var e = EN(l.sym); return e != null && e > enC; });
    if (X === 2) {
      if (E === 0 && !single) return 180;
      if (E === 0 && single) return 134;
      if (E === 1 && !single) return 117;
      if (E === 1 && single) return 118;
      if (E === 2) { if (p >= 3 && allH) return 92.5; return moreEN ? 103 : 104.5; }
      return 180;
    }
    if (X === 3) {
      if (E === 0 && single) return p >= 3 ? 115 : 120;
      if (E === 0) return 120;
      if (E === 1) { if (p >= 3 && allH) return 93; return moreEN ? 102 : 107; }
    }
    return IDEAL_ANGLE[X + E + single] || 109.47;
  }

  /** VSEPR yön şablonları (y ekseni yukarı) */
  function vseprDirections(X, E, single, angle, data) {
    var lig = [], lp = [], sgl = [];
    var dom = E + single;
    var SN = X + dom;
    var t, i, a;
    function pushLP(list) { // ilk E tanesi LP, sonra tek elektron
      for (var k = 0; k < list.length; k++) (k < E ? lp : sgl).push(list[k]);
    }
    if (X === 0) {
      var tet = [[0, 1, 0], [0.9428, -0.3333, 0], [-0.4714, -0.3333, 0.8165], [-0.4714, -0.3333, -0.8165]];
      pushLP(tet.slice(0, dom));
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 1) {
      lig.push([0, -1, 0]);
      var b = 180 - 109.47;
      var ring = [];
      for (i = 0; i < dom; i++) {
        var ph = (i * 360 / Math.max(dom, 1)) * DEG;
        ring.push(dom === 1 ? [0, 1, 0] : [Math.sin(b * DEG) * Math.cos(ph), Math.cos(b * DEG), Math.sin(b * DEG) * Math.sin(ph)]);
      }
      pushLP(ring);
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 2 && (SN === 2 || dom === 3)) {
      lig.push([1, 0, 0], [-1, 0, 0]);
      for (i = 0; i < dom; i++) { a = i * 120 * DEG; (i < E ? lp : sgl).push([0, Math.cos(a), Math.sin(a)]); }
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 2) { // açısal
      t = angle / 2 * DEG;
      lig.push([Math.sin(t), -Math.cos(t), 0], [-Math.sin(t), -Math.cos(t), 0]);
      if (dom === 1) pushLP([[0, 1, 0]]);
      else { var al = 55 * DEG; pushLP([[0, Math.cos(al), Math.sin(al)], [0, Math.cos(al), -Math.sin(al)]]); }
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 3 && (dom <= 1)) { // üçgen düzlem / piramit
      var th = angle * DEG;
      var s2 = (2 / 3) * (1 - Math.cos(th));
      var beta = Math.asin(Math.sqrt(AOS.clamp(s2, 0, 1)));
      for (i = 0; i < 3; i++) {
        var phi = (90 + i * 120) * DEG;
        lig.push([Math.sin(beta) * Math.cos(phi), -Math.cos(beta), Math.sin(beta) * Math.sin(phi)]);
      }
      if (dom) pushLP([[0, 1, 0]]);
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 3 && dom === 2) { // T şekilli
      var axeq = (data && data.angles && data.angles.ax_eq) || 87.5;
      t = (90 - axeq) * DEG;
      lig.push([-1, 0, 0], [-Math.sin(t), Math.cos(t), 0], [-Math.sin(t), -Math.cos(t), 0]);
      pushLP([[0.5, 0, 0.866], [0.5, 0, -0.866]]);
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 4 && dom === 0) {
      var tetra = [[0, 1, 0]];
      for (i = 0; i < 3; i++) { var p2 = (90 + i * 120) * DEG, bb = 109.47 * DEG; tetra.push([Math.sin(bb) * Math.cos(p2), Math.cos(bb), Math.sin(bb) * Math.sin(p2)]); }
      return { lig: tetra, lp: lp, single: sgl };
    }
    if (X === 4 && dom === 1) { // tahterevalli
      var axax = (data && data.angles && data.angles.ax_ax) || 173;
      var eqeq = (data && data.angles && data.angles.eq_eq) || 102;
      t = (180 - axax) / 2 * DEG;
      var h = eqeq / 2 * DEG;
      lig.push([-Math.sin(t), Math.cos(t), 0], [-Math.sin(t), -Math.cos(t), 0], [-Math.cos(h), 0, Math.sin(h)], [-Math.cos(h), 0, -Math.sin(h)]);
      pushLP([[1, 0, 0]]);
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 4 && dom === 2) { // kare düzlem
      lig.push([1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]);
      pushLP([[0, 1, 0], [0, -1, 0]]);
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 2 && dom === 3) { /* yukarıda ele alındı */ }
    if (X === 5 && dom === 0) {
      lig.push([0, 1, 0], [0, -1, 0], [1, 0, 0], [-0.5, 0, 0.866], [-0.5, 0, -0.866]);
      return { lig: lig, lp: lp, single: sgl, axial: [0, 1] };
    }
    if (X === 5 && dom === 1) { // kare piramit
      var ae = (data && data.angles && data.angles.ax_eq) || 85;
      lig.push([0, 1, 0]);
      for (i = 0; i < 4; i++) { var pp = i * 90 * DEG; lig.push([Math.sin(ae * DEG) * Math.cos(pp), Math.cos(ae * DEG), Math.sin(ae * DEG) * Math.sin(pp)]); }
      pushLP([[0, -1, 0]]);
      return { lig: lig, lp: lp, single: sgl, axial: [0] };
    }
    if (X === 6 && dom === 0) {
      lig.push([1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]);
      return { lig: lig, lp: lp, single: sgl };
    }
    if (X === 7 || (X === 6 && dom === 1)) {
      lig.push([0, 1, 0]);
      if (X === 7) lig.push([0, -1, 0]);
      for (i = 0; i < 5; i++) { var q = i * 72 * DEG; lig.push([Math.cos(q), 0, Math.sin(q)]); }
      if (X === 6) pushLP([[0, -1, 0]]);
      return { lig: lig, lp: lp, single: sgl, axial: X === 7 ? [0, 1] : [0] };
    }
    // genel durum: küre üzerinde itme ile dağıt
    var dirs = spreadOnSphere(SN, []);
    lig = dirs.slice(0, X); pushLP(dirs.slice(X));
    return { lig: lig, lp: lp, single: sgl };
  }

  /** Sabit yönlere ek olarak n yeni yönü küre üzerinde itme ile yerleştir */
  function spreadOnSphere(n, fixed, seedDir) {
    if (n <= 0) return [];
    var dirs = [];
    var base = seedDir ? norm(seedDir) : [0, 1, 0];
    // başlangıç: taban yönün etrafında koni
    var perp = norm(Math.abs(base[0]) < 0.9 ? cross(base, [1, 0, 0]) : cross(base, [0, 1, 0]));
    var perp2 = cross(base, perp);
    for (var i = 0; i < n; i++) {
      var ph = 2 * Math.PI * i / n + 0.3;
      var spread = n === 1 ? 0 : 0.9;
      dirs.push(norm(add(base, add(mul(perp, spread * Math.cos(ph)), mul(perp2, spread * Math.sin(ph))))));
    }
    for (var it = 0; it < 300; it++) {
      for (var a = 0; a < n; a++) {
        var f = [0, 0, 0];
        var others = fixed.concat(dirs.filter(function (_, j) { return j !== a; }));
        others.forEach(function (o, k) {
          var d = subv(dirs[a], o), l = len(d) + 1e-6;
          var w = k < fixed.length ? 1.0 : 1.25; // ortaklanmamış çiftler daha çok iter
          f = add(f, mul(d, w / (l * l * l)));
        });
        f = subv(f, mul(dirs[a], dot(f, dirs[a])));
        dirs[a] = norm(add(dirs[a], mul(f, 0.05)));
      }
    }
    return dirs;
  }

  function vseprBuild(state) {
    var lw = lewisCenter(state);
    var syms = [state.center.sym].concat(state.ligands.map(function (l) { return l.sym; }));
    var key = hill(syms) + '|' + state.charge;
    var data = AOS.VSEPR_DATA[key] || null;
    var X = state.ligands.length, E = lw.lp, single = lw.single;
    var angle = predictAngle(X, E, single, state.center.sym, state.ligands, data);
    var dirs = vseprDirections(X, E, single, angle, data);
    // heterojen AX4: 3 özdeş + 1 farklı ligand → piramit formülü (ör. CH3Cl)
    if (X === 4 && E + single === 0) {
      var cnt = {};
      state.ligands.forEach(function (l) { cnt[l.sym] = (cnt[l.sym] || 0) + 1; });
      var syms2 = Object.keys(cnt);
      if (syms2.length === 2 && (cnt[syms2[0]] === 3 || cnt[syms2[1]] === 3) && data && data.angle) {
        var triple = cnt[syms2[0]] === 3 ? syms2[0] : syms2[1];
        var pyr = vseprDirections(3, 1, 0, data.angle, null);
        var order = [], k = 0;
        state.ligands.forEach(function (l, i) { order[i] = l.sym === triple ? pyr.lig[k++] : [0, 1, 0]; });
        dirs.lig = order;
      }
    }
    var atoms = [{ sym: state.center.sym, A: state.center.A || null, pos: [0, 0, 0], fc: lw.fcCenter, lp: E, single: single, lpDirs: dirs.lp, singleDirs: dirs.single }];
    var bonds = [];
    state.ligands.forEach(function (l, i) {
      var order = lw.orders[i];
      var L;
      if (data && data.lenAx && dirs.axial) L = dirs.axial.indexOf(i) >= 0 ? data.lenAx : data.lenEq;
      else if (data && data.len && data.len[l.sym]) L = data.len[l.sym];
      else L = AOS.bondLengthEstimate(state.center.sym, l.sym, order);
      var d = dirs.lig[i] || [1, 0, 0];
      var lpCount = (l.sym === 'H' || l.sym === 'He') ? 0 : Math.max(0, Math.round(4 - order));
      var fc = (l.sym === 'H') ? 1 - order : valence(l.sym) - (8 - 2 * order) - order;
      atoms.push({ sym: l.sym, A: l.A || null, pos: mul(d, L), fc: fc, lp: lpCount });
      bonds.push({ i: 0, j: i + 1, order: order });
    });
    var mol = {
      kind: 'vsepr', state: state, atoms: atoms, bonds: bonds, charge: state.charge, key: key, data: data,
      vsepr: {
        X: X, E: E, single: single, SN: X + E + single, geom: geomName(X, E, single),
        electronGeom: ELECTRON_GEOM[X + E + single] || '—', hybrid: HYBRID[X + E + single] || '—', angle: angle,
        lewis: lw
      },
      notes: lw.notes.slice(),
      resonance: lw.resonance
    };
    if (single) mol.notes.push('Merkez atomda eşleşmemiş tek elektron var → radikal (paramanyetik).');
    if (lw.centerElectrons > 8 && period(state.center.sym) >= 3) mol.notes.push('Merkez atom çevresinde ' + lw.centerElectrons + ' elektron: genişletilmiş oktet (3. periyot ve sonrası). Modern görüşte d orbitallerinin katkısı küçüktür; bağlar 3 merkezli-4 elektronlu ve iyonik karakterlidir.');
    else if (lw.centerElectrons > 8) mol.notes.push('Uyarı: 2. periyot atomu ' + lw.centerElectrons + ' elektronla okteti aşıyor – bu tür gerçekte kararsız/varsayımsaldır.');
    if (lw.centerElectrons < 8 && state.center.sym !== 'H' && lw.centerElectrons > 0) mol.notes.push('Merkez atom çevresinde yalnızca ' + lw.centerElectrons + ' elektron: oktet eksik (elektron eksik bileşik, Lewis asidi olabilir).');
    if (period(state.center.sym) === 2 && E > 0 && X + E + single > 4) mol.notes.push('Uyarı: 2. periyot merkez atomu 4\'ten fazla elektron bölgesi taşıyamaz; bu tür varsayımsaldır.');
    finishLigandLP(mol);
    return mol;
  }

  /** Çevre atomların ortaklanmamış çift yönleri */
  function finishLigandLP(mol) {
    mol.atoms.forEach(function (a, idx) {
      if (a.lpDirs && idx === 0 && mol.kind === 'vsepr') return;
      var nb = neighbors(mol, idx).map(function (j) { return norm(subv(mol.atoms[j].pos, a.pos)); });
      var n = (a.lp || 0) + (a.single ? 1 : 0);
      if (!n) { a.lpDirs = []; a.singleDirs = []; return; }
      var seed = nb.length ? mul(nb.reduce(add, [0, 0, 0]), -1) : [0, 1, 0];
      if (len(seed) < 1e-3) seed = nb.length ? norm(cross(nb[0], [0.3, 1, 0.2])) : [0, 1, 0];
      var dirs = spreadOnSphere(n, nb, seed);
      a.lpDirs = dirs.slice(0, a.lp || 0);
      a.singleDirs = dirs.slice(a.lp || 0);
    });
  }
  function neighbors(mol, i) {
    var out = [];
    mol.bonds.forEach(function (b) { if (b.i === i) out.push(b.j); else if (b.j === i) out.push(b.i); });
    return out;
  }

  // ---------- MO teorisi (iki atomlu) ----------
  // Değerlik orbital iyonlaşma enerjileri (eV) – MO diyagramı çizimi için
  var VOIE = {
    H: { s: -13.6 }, He: { s: -24.6 }, Li: { s: -5.4, p: -3.5 }, Be: { s: -9.3, p: -6.0 }, B: { s: -14.0, p: -8.3 },
    C: { s: -19.4, p: -10.7 }, N: { s: -25.6, p: -13.2 }, O: { s: -32.4, p: -15.9 }, F: { s: -40.2, p: -18.7 },
    Ne: { s: -48.5, p: -21.6 }, Na: { s: -5.1, p: -3.0 }, K: { s: -4.3, p: -2.7 }, Cl: { s: -25.3, p: -13.7 },
    Br: { s: -24.1, p: -12.4 }, I: { s: -20.8, p: -11.3 }
  };
  function voie(sym, t) { var v = VOIE[sym]; if (v && v[t] != null) return v[t]; var e = AOS.elSym(sym); var ie = e && e.ie && e.ie[0] ? -e.ie[0] / 96.485 : -10; return t === 's' ? ie - 6 : ie; }

  function moScheme(a, b) {
    var za = Z(a), zb = Z(b);
    var ea = AOS.elSym(a), eb = AOS.elSym(b);
    var light = function (z) { return z <= 2; };
    var sblockMetal = function (e) { return e && e.block === 's' && e.z > 2; };
    var enA = EN(a), enB = EN(b);
    var dEN = (enA != null && enB != null) ? Math.abs(enA - enB) : 0;
    if ((sblockMetal(ea) && eb && (eb.cat === 'halogen' || eb.group === 16)) || (sblockMetal(eb) && ea && (ea.cat === 'halogen' || ea.group === 16))) {
      if (dEN > 1.7) return { type: 'ionic' };
    }
    if (light(za) && light(zb)) return { type: '1s' };
    if (light(za) || light(zb)) {
      var X = light(za) ? b : a;
      var ex = AOS.elSym(X);
      if (ex.block === 's') return { type: 'sH', X: X };
      return { type: 'HX', X: X };
    }
    var mixing = (ea.period === 2 && eb.period === 2 && za + zb <= 14) || (ea.block === 's' && eb.block === 's');
    var nLabel = ea.period === eb.period ? String(ea.period) : '';
    return { type: 'p', mixing: mixing, n: nLabel };
  }

  function moLevels(scheme, a, b) {
    var L = [];
    function lv(name, type, deg, nameHtml) { L.push({ name: name, type: type, deg: deg, cap: 2 * deg, e: 0, html: nameHtml || name }); }
    if (scheme.type === '1s') { lv('σ1s', 'b', 1, 'σ<sub>1s</sub>'); lv('σ*1s', 'a', 1, 'σ*<sub>1s</sub>'); }
    else if (scheme.type === 'sH') { var ns = period(scheme.X) + 's'; lv('σ', 'b', 1, 'σ'); lv('σ*', 'a', 1, 'σ*'); }
    else if (scheme.type === 'HX') {
      var n = period(scheme.X);
      lv(n + 's(' + scheme.X + ')', 'n', 1, n + 's<sub>(' + scheme.X + ')</sub> bağ yapmayan');
      lv('σ', 'b', 1, 'σ');
      lv('π(' + scheme.X + ')', 'n', 2, n + 'p<sub>x,y</sub> bağ yapmayan');
      lv('σ*', 'a', 1, 'σ*');
    } else if (scheme.type === 'p') {
      var k = scheme.n;
      lv('σ' + k + 's', 'b', 1, 'σ<sub>' + k + 's</sub>');
      lv('σ*' + k + 's', 'a', 1, 'σ*<sub>' + k + 's</sub>');
      if (scheme.mixing) { lv('π' + k + 'p', 'b', 2, 'π<sub>' + k + 'p</sub>'); lv('σ' + k + 'p', 'b', 1, 'σ<sub>' + k + 'p</sub>'); }
      else { lv('σ' + k + 'p', 'b', 1, 'σ<sub>' + k + 'p</sub>'); lv('π' + k + 'p', 'b', 2, 'π<sub>' + k + 'p</sub>'); }
      lv('π*' + k + 'p', 'a', 2, 'π*<sub>' + k + 'p</sub>');
      lv('σ*' + k + 'p', 'a', 1, 'σ*<sub>' + k + 'p</sub>');
    }
    return L;
  }

  function diatomicBuild(state) {
    var a = state.a.sym, b = state.b.sym;
    var scheme = moScheme(a, b);
    var syms = [a, b];
    var key = hill(syms) + '|' + state.charge;
    var data = AOS.DIATOMIC_DATA[key] || null;
    var totalE = Z(a) + Z(b) - state.charge;
    var mol = { kind: 'diatomic', state: state, charge: state.charge, key: key, data: data, scheme: scheme, notes: [], totalElectrons: totalE };
    var ve;
    if (scheme.type === '1s') ve = totalE;
    else ve = valence(a) + valence(b) - state.charge;
    mol.valenceElectrons = ve;
    var bo = 0, unpaired = 0, levels = [];
    if (scheme.type !== 'ionic') {
      levels = moLevels(scheme, a, b);
      var left = Math.max(0, ve), overflow = 0;
      levels.forEach(function (l) { var put = Math.min(l.cap, left); l.e = put; left -= put; });
      overflow = left;
      var nb = 0, na = 0;
      levels.forEach(function (l) {
        if (l.type === 'b') nb += l.e; else if (l.type === 'a') na += l.e;
        unpaired += l.e <= l.deg ? l.e : l.cap - l.e;
      });
      bo = (nb - na) / 2;
      if (overflow > 0) mol.notes.push('Elektronlar değerlik MO\'larını aştı: ' + overflow + ' elektron daha yüksek (Rydberg) orbitallere gider – kararsız tür.');
      if (ve < 0) mol.notes.push('Değerlik elektronu kalmadı.');
      mol.config = levels.filter(function (l) { return l.e > 0; }).map(function (l) { return '(' + l.name + ')' + AOS.sup(l.e); }).join('');
      mol.configHtml = levels.filter(function (l) { return l.e > 0; }).map(function (l) { return '(' + l.html + ')<sup>' + l.e + '</sup>'; }).join(' ');
    } else {
      // iyonik model: elektron transferi
      var en1 = EN(a), en2 = EN(b);
      var metal = en1 < en2 ? a : b;
      bo = 1; unpaired = (totalE % 2);
      mol.notes.push('Elektronegatiflik farkı büyük: bağ büyük ölçüde iyoniktir (' + metal + '⁺ ve ' + (metal === a ? b : a) + '⁻ iyonlarının elektrostatik çekimi). MO şeması yerine iyonik model kullanılır.');
      mol.config = 'İyonik bağ';
      mol.configHtml = 'İyonik bağ (elektron aktarımı)';
    }
    mol.levels = levels;
    mol.bondOrder = bo;
    mol.unpaired = unpaired;
    mol.magnetic = unpaired > 0 ? 'Paramanyetik' : 'Diyamanyetik';

    // bağ uzunluğu ve enerjisi
    var r = null, D0 = null, est = false;
    if (data && data.r != null && !data.unbound) { r = data.r; D0 = data.D0; }
    if (bo <= 0) {
      r = data && data.r ? data.r : null; D0 = data && data.D0 != null ? data.D0 : 0;
      mol.notes.push('Bağ derecesi ' + AOS.fmt(bo, 1) + ': kimyasal bağ oluşmaz' + (data && data.weak ? ' (yalnızca çok zayıf etkileşim).' : '; atomlar ayrı kalmayı tercih eder.'));
    } else if (r == null || D0 == null) {
      // aynı atom çifti için başka bir yükte referans
      var ref = null;
      [-2, -1, 0, 1, 2].forEach(function (q) {
        var d = AOS.DIATOMIC_DATA[hill(syms) + '|' + q];
        if (!ref && d && d.r && d.D0 && !d.unbound) {
          var lv2 = moLevels(scheme, a, b), ve2 = (scheme.type === '1s' ? Z(a) + Z(b) - q : valence(a) + valence(b) - q), left2 = ve2, nb2 = 0, na2 = 0;
          lv2.forEach(function (l) { var put = Math.min(l.cap, Math.max(left2, 0)); left2 -= put; if (l.type === 'b') nb2 += put; else if (l.type === 'a') na2 += put; });
          var bo2 = (nb2 - na2) / 2;
          if (bo2 > 0) ref = { r: d.r, D0: d.D0, bo: bo2 };
        }
      });
      if (scheme.type === 'ionic') ref = ref || null;
      if (ref) {
        if (r == null) r = ref.r - 71 * Math.log10(bo / ref.bo);
        if (D0 == null) D0 = ref.D0 * bo / ref.bo;
      } else {
        if (r == null) r = AOS.bondLengthEstimate(a, b, Math.max(1, Math.round(bo))) - (bo > Math.round(bo) ? 5 : 0);
        if (D0 == null) { var be = AOS.bondEnthalpy(a, b, Math.max(1, Math.min(3, Math.round(bo)))); D0 = be.value; }
      }
      est = true;
    }
    mol.r = r; mol.D0 = D0; mol.estimated = est;
    var pa = r ? [-r / 2, 0, 0] : [-60, 0, 0], pb = r ? [r / 2, 0, 0] : [60, 0, 0];
    if (r && r > 600) { pa = [-150, 0, 0]; pb = [150, 0, 0]; }
    mol.atoms = [{ sym: a, A: state.a.A || null, pos: pa, fc: 0, lp: 0 }, { sym: b, A: state.b.A || null, pos: pb, fc: 0, lp: 0 }];
    mol.bonds = bo > 0 ? [{ i: 0, j: 1, order: bo }] : [];
    // gösterim için ortaklanmamış çiftler (Lewis): basit oktet tahmini
    var lewisBO = Math.max(0, Math.min(3, Math.round(bo)));
    mol.atoms.forEach(function (at) {
      if (at.sym === 'H' || at.sym === 'He') { at.lp = at.sym === 'He' && bo <= 0 ? 1 : 0; return; }
      var v = valence(at.sym);
      at.lp = Math.max(0, Math.min(4 - lewisBO, Math.floor((v - lewisBO) / 2)));
    });
    // biçimsel yük dağıtımı: yük daha elektronegatif atomda (−) / daha az elektronegatifte (+)
    if (state.charge) {
      var enA2 = EN(a) || 0, enB2 = EN(b) || 0;
      var tgt = state.charge < 0 ? (enA2 >= enB2 ? 0 : 1) : (enA2 >= enB2 ? 1 : 0);
      mol.atoms[tgt].fc = state.charge;
    }
    finishLigandLP(mol);
    return mol;
  }

  // ---------- Z-matrisi / xyz ----------
  function zmatToXyz(z) {
    var pos = [];
    z.forEach(function (row, i) {
      if (i === 0) { pos.push([0, 0, 0]); return; }
      var ia = row[1], r = row[2];
      if (i === 1) { pos.push(add(pos[ia], [r, 0, 0])); return; }
      var ja = row[3], ang = row[4] * DEG;
      var kpos, dih;
      if (i === 2 || row[5] === undefined) {
        // sahte dihedral referansı
        kpos = add(pos[ja], [0, 1, 0]);
        var test = cross(subv(pos[ja], kpos), subv(pos[ia], pos[ja]));
        if (len(test) < 1e-6) kpos = add(pos[ja], [0, 0, 1]);
        dih = 0;
      } else { kpos = pos[row[5]]; dih = row[6] * DEG; }
      var A = pos[ia], B = pos[ja];
      var bc = norm(subv(A, B));
      var n = norm(cross(subv(B, kpos), bc));
      var m = cross(n, bc);
      var d2 = [-r * Math.cos(ang), r * Math.sin(ang) * Math.cos(dih), r * Math.sin(ang) * Math.sin(dih)];
      pos.push(add(A, add(mul(bc, d2[0]), add(mul(m, d2[1]), mul(n, d2[2])))));
    });
    return pos;
  }

  /** Kütüphane tanımından zmat durumu oluştur (konumlar bir kez hesaplanır) */
  function zmatState(def) {
    var syms, pos;
    if (def.xyz) { syms = def.xyz.map(function (r) { return r[0]; }); pos = def.xyz.map(function (r) { return [r[1], r[2], r[3]]; }); }
    else { syms = def.z.map(function (r) { return r[0]; }); pos = zmatToXyz(def.z); }
    // ağırlık merkezine taşı
    var c = [0, 0, 0];
    pos.forEach(function (p) { c = add(c, p); });
    c = mul(c, 1 / pos.length);
    pos = pos.map(function (p) { return subv(p, c); });
    var fcs = def.fc || {};
    return {
      kind: 'zmat', name: def.name, formula: def.formula, charge: def.charge || 0, data: def.data || {},
      atoms: syms.map(function (s, i) { return { sym: s, A: null, pos: pos[i], fc: fcs[i] || 0 }; }),
      bonds: def.bonds.map(function (b) { return { i: b[0], j: b[1], order: b[2] }; }),
      baseCharge: def.charge || 0, ops: []
    };
  }

  function zmatBuild(state) {
    var mol = {
      kind: 'zmat', state: state, charge: state.charge, data: state.data,
      atoms: state.atoms.map(function (a) { return { sym: a.sym, A: a.A, pos: a.pos.slice(), fc: a.fc }; }),
      bonds: state.bonds.map(function (b) { return { i: b.i, j: b.j, order: b.order }; }),
      notes: [], resonance: !!(state.data && state.data.resonance)
    };
    mol.atoms.forEach(function (a, i) {
      var sumB = 0;
      mol.bonds.forEach(function (b) { if (b.i === i || b.j === i) sumB += b.order; });
      var v = valence(a.sym);
      var ne = v - a.fc - sumB;
      if (a.sym === 'H') { a.lp = 0; return; }
      a.lp = Math.max(0, Math.round(ne / 2 - 1e-9));
      if (Math.abs(ne - 2 * Math.round(ne / 2)) > 0.6) a.single = 1;
    });
    var syms = mol.atoms.map(function (a) { return a.sym; });
    mol.key = hill(syms) + '|' + state.charge;
    var unp = (totalElectrons(mol) % 2);
    if (state.charge !== state.baseCharge && unp) mol.notes.push('Molekülden elektron ' + (state.charge > state.baseCharge ? 'koparıldı' : 'eklendi') + ' → radikal ' + (state.charge > state.baseCharge ? 'katyon' : 'anyon') + '. Elektron en yüksek dolu molekül orbitalinden (HOMO) ' + (state.charge > state.baseCharge ? 'koparılır; genelde O/N ortaklanmamış çifti ya da π bağı.' : 'en düşük boş orbitale (LUMO, genelde π*) eklenir; bağlar zayıflar.') + ' Geometri yeniden optimize edilmedi.');
    finishLigandLP(mol);
    return mol;
  }

  // ---------- iyonik kristal ----------
  function ionicBuild(state) {
    var d = AOS.IONIC.filter(function (x) { return x.id === state.id; })[0];
    return { kind: 'ionic', state: state, data: d, atoms: [], bonds: [], charge: 0, notes: [], key: d.id };
  }

  function bornHaber(d) {
    var cat = AOS.elSym(d.cat), an = AOS.elSym(d.an);
    var steps = [];
    var subl = cat.hAtom * d.nc;
    steps.push({ label: 'Metalin süblimleşmesi (' + d.nc + ' ' + d.cat + '(k) → ' + d.cat + '(g))', v: subl });
    var ie = 0;
    for (var i = 0; i < d.qc; i++) ie += (cat.ie[i] || 0);
    steps.push({ label: d.cat + ' iyonlaşma enerjisi (IE₁' + (d.qc > 1 ? '…IE' + AOS.sub(d.qc) : '') + ')' + (d.nc > 1 ? ' × ' + d.nc : ''), v: ie * d.nc });
    var atom = an.hAtom * d.na;
    steps.push({ label: 'Ametalin atomlaşması (' + d.na + ' ' + d.an + '(g) oluşumu)', v: atom });
    var ea = -(an.ea || 0);
    if (d.qa === -2) ea += -(AOS.EA2[d.an] || 0);
    steps.push({ label: d.an + ' elektron ilgisi' + (d.qa === -2 ? ' (EA₁ + EA₂)' : '') + (d.na > 1 ? ' × ' + d.na : ''), v: ea * d.na });
    var sum = steps.reduce(function (a, s) { return a + s.v; }, 0);
    var U = sum - d.dHf; // ΔHf = Σ − U
    return { steps: steps, sum: sum, U: U, dHf: d.dHf };
  }

  function latticeTheory(d) {
    var cat = AOS.elSym(d.cat), an = AOS.elSym(d.an);
    var rc = cat.ionic && cat.ionic[String(d.qc)], ra = an.ionic && an.ionic[String(d.qa)];
    if (!rc || !ra) return null;
    var r0 = (rc + ra) * 1e-12;
    var nu = d.nc + d.na;
    var kap = 1.2025e-4 * nu * d.qc * Math.abs(d.qa) / r0 * (1 - 3.45e-11 / r0) / 1000;
    var res = { rc: rc, ra: ra, r0pm: rc + ra, kapustinskii: kap };
    if (d.lattice && AOS.MADELUNG[d.lattice]) {
      var M = AOS.MADELUNG[d.lattice];
      var coreOf = function (z, q) { var c = AOS.Electron.nobleCore(AOS.Electron.configFor(z, z - q)); return c ? c.sym : 'He'; };
      var nC = AOS.BORN_N[coreOf(cat.z, d.qc)] || 9, nA = AOS.BORN_N[coreOf(an.z, d.qa)] || 9;
      var n = (nC * d.nc + nA * d.na) / (d.nc + d.na);
      var e = 1.602176634e-19, eps = 8.8541878128e-12;
      var zz = d.lattice === 'fluorite' ? d.qc * 1 : d.qc * Math.abs(d.qa);
      var bl = AOS.CONST.NA * M * zz * e * e / (4 * Math.PI * eps * r0) * (1 - 1 / n) / 1000;
      res.bornLande = bl; res.madelung = M; res.bornN = n;
    }
    return res;
  }

  // ---------- ortak analiz ----------
  function totalElectrons(mol) {
    return mol.atoms.reduce(function (s, a) { return s + Z(a.sym); }, 0) - mol.charge;
  }
  function valenceElectrons(mol) {
    return mol.atoms.reduce(function (s, a) { return s + valence(a.sym); }, 0) - mol.charge;
  }
  function molarMass(mol) {
    return mol.atoms.reduce(function (s, a) { return s + atomMass(a.sym, a.A); }, 0) - mol.charge * AOS.CONST.m_e;
  }
  function composition(mol) {
    var m = {}, tot = 0;
    mol.atoms.forEach(function (a) { var mm = atomMass(a.sym, a.A); m[a.sym] = (m[a.sym] || 0) + mm; tot += mm; });
    return Object.keys(m).map(function (k) { return { sym: k, pct: 100 * m[k] / tot }; });
  }

  function bondTable(mol) {
    return mol.bonds.map(function (b) {
      var A = mol.atoms[b.i], B = mol.atoms[b.j];
      var L = len(subv(A.pos, B.pos));
      var be;
      if (mol.kind === 'diatomic') be = { value: mol.D0, estimated: mol.estimated, d0: true };
      else be = AOS.bondEnthalpy(A.sym, B.sym, b.order);
      var ea = EN(A.sym), eb = EN(B.sym);
      var dEN = (ea != null && eb != null) ? Math.abs(ea - eb) : null;
      var ionic = dEN != null ? 100 * (1 - Math.exp(-dEN * dEN / 4)) : null;
      var type = dEN == null ? '—' : dEN < 0.4 ? 'Apolar kovalent' : dEN < 1.7 ? 'Polar kovalent' : 'İyonik karakterli';
      var sigma = b.order > 0 ? 1 : 0, pi = Math.max(0, Math.round(b.order) - 1);
      return { i: b.i, j: b.j, a: A.sym, b: B.sym, order: b.order, length: L, energy: be.value, estimated: be.estimated, dEN: dEN, ionic: ionic, type: type, sigma: sigma, pi: pi, resonance: b.order % 1 !== 0 };
    });
  }

  function angleTable(mol) {
    var groups = {};
    mol.atoms.forEach(function (c, ci) {
      var nb = neighbors(mol, ci);
      for (var x = 0; x < nb.length; x++) for (var y = x + 1; y < nb.length; y++) {
        var a = mol.atoms[nb[x]], b = mol.atoms[nb[y]];
        var names = [a.sym, b.sym].sort();
        var label = names[0] + '–' + c.sym + '–' + names[1];
        var ang = angleDeg(a.pos, c.pos, b.pos);
        (groups[label] = groups[label] || []).push({ v: ang, i: nb[x], c: ci, j: nb[y] });
      }
    });
    var out = [];
    Object.keys(groups).forEach(function (k) {
      // farklı değerleri ayrı listele (ör. eksenel/ekvatoral)
      var vals = groups[k].slice().sort(function (p, q) { return p.v - q.v; });
      var clusters = [];
      vals.forEach(function (v) {
        var c = clusters.filter(function (cl) { return Math.abs(cl.v - v.v) < 1.5; })[0];
        if (c) { c.n++; c.items.push(v); } else clusters.push({ v: v.v, n: 1, items: [v] });
      });
      clusters.forEach(function (cl) { out.push({ label: k, value: cl.v, count: cl.n, items: cl.items }); });
    });
    return out.sort(function (a, b) { return a.label < b.label ? -1 : 1; });
  }

  /** Kısmi yükler (basit elektronegatiflik farkı modeli) ve dipol vektörü */
  function dipole(mol) {
    var q = mol.atoms.map(function () { return 0; });
    mol.bonds.forEach(function (b) {
      var ea = EN(mol.atoms[b.i].sym), eb = EN(mol.atoms[b.j].sym);
      if (ea == null || eb == null) return;
      var d = 0.18 * (eb - ea) * Math.min(b.order, 1.5);
      q[b.i] += d; q[b.j] -= d;
    });
    // ortaklanmamış çift katkısı (merkezden LP yönüne ~0,5 D başına)
    var mu = [0, 0, 0];
    mol.atoms.forEach(function (a, i) { mu = add(mu, mul(a.pos, q[i] / 100)); }); // e·Å
    mol.atoms.forEach(function (a) {
      if (a.sym === 'H' || !a.lpDirs || !a.lpDirs.length) return;
      if (neighbors(mol, mol.atoms.indexOf(a)).length < 2) return;
      a.lpDirs.forEach(function (d) { mu = add(mu, mul(d, -0.5 / AOS.CONST.debye_eA * 0.6)); });
    });
    var muD = mul(mu, AOS.CONST.debye_eA); // fizik: − → + yönü
    return { charges: q, vec: muD, mag: len(muD) };
  }

  function atomTable(mol) {
    return mol.atoms.map(function (a, i) {
      var nb = neighbors(mol, i).length;
      var dom = nb + (a.lp || 0) + (a.single ? 1 : 0);
      var hyb = a.sym === 'H' ? 's' : (nb === 0 ? '—' : HYBRID[dom] || '—');
      var geom = GEOM[nb + ',' + (a.lp || 0)];
      return { i: i, sym: a.sym, A: a.A, label: isotopeLabel(a.sym, a.A), fc: a.fc, lp: a.lp || 0, single: a.single || 0, neighbors: nb, domains: dom, hybrid: hyb, geom: geom ? geom[0] : '—', axe: geom ? geom[1] : '—' };
    });
  }

  function imf(mol, polar) {
    var list = [{ name: 'London (dağılma) kuvvetleri', why: 'Tüm moleküllerde; elektron bulutunun anlık kutuplanması. Molekül büyüdükçe güçlenir.' }];
    var hasHdonor = false, hasAcceptor = false;
    mol.bonds.forEach(function (b) {
      var A = mol.atoms[b.i].sym, B = mol.atoms[b.j].sym;
      if ((A === 'H' && /^(N|O|F)$/.test(B)) || (B === 'H' && /^(N|O|F)$/.test(A))) hasHdonor = true;
    });
    mol.atoms.forEach(function (a) { if (/^(N|O|F)$/.test(a.sym) && a.lp > 0) hasAcceptor = true; });
    if (mol.charge) list.push({ name: 'İyon–dipol etkileşimi', why: 'Yüklü tür polar çözücü molekülleriyle (ör. su) güçlü etkileşir.' });
    if (polar) list.push({ name: 'Dipol–dipol etkileşimi', why: 'Kalıcı dipol momenti olan moleküller birbirini yönlenerek çeker.' });
    if (hasHdonor && hasAcceptor) list.push({ name: 'Hidrojen bağı', why: 'N/O/F\'ye bağlı H, komşu moleküldeki N/O/F ortaklanmamış çiftine çekilir (~10–40 kJ/mol).' });
    else if (hasAcceptor && !mol.charge) list.push({ name: 'Hidrojen bağı alıcısı', why: 'N/O/F üzerinde ortaklanmamış çift var: sudan H-bağı kabul edebilir (suda çözünürlüğü artırır).' });
    return list;
  }

  function vibrations(mol) {
    var base = null;
    if (mol.kind === 'diatomic' && mol.data && mol.data.we) base = [[mol.data.we, 'Gerilme titreşimi']];
    else if (mol.data && mol.data.vib) base = mol.data.vib;
    if (!base) return null;
    // indirgenmiş kütle oranıyla izotop kayması
    function redMass(useIso) {
      var tot = 0, n = 0;
      mol.bonds.forEach(function (b) {
        var A = mol.atoms[b.i], B = mol.atoms[b.j];
        var ma = useIso ? atomMass(A.sym, A.A) : atomMass(A.sym, defaultA(A.sym));
        var mb = useIso ? atomMass(B.sym, B.A) : atomMass(B.sym, defaultA(B.sym));
        tot += ma * mb / (ma + mb); n++;
      });
      return n ? tot / n : 1;
    }
    var mu0 = redMass(false), mu1 = redMass(true);
    var f = Math.sqrt(mu0 / mu1);
    var shifted = mol.atoms.some(function (a) { return a.A && a.A !== defaultA(a.sym); });
    var modes = base.map(function (m) { return { freq: m[0] * f, base: m[0], desc: m[1] }; });
    var zpe = modes.reduce(function (s, m) { return s + 0.5 * m.freq; }, 0);
    var zpe0 = modes.reduce(function (s, m) { return s + 0.5 * m.base; }, 0);
    return { modes: modes, factor: f, shifted: shifted, zpe_cm: zpe, zpe0_cm: zpe0, exact: mol.kind === 'diatomic' };
  }

  function nameOf(mol) {
    if (mol.kind === 'ionic') return mol.data.name;
    if (mol.kind === 'diatomic' && mol.data) return mol.data.name;
    if (mol.kind === 'vsepr' && mol.data) return mol.data.name;
    if (mol.kind === 'zmat') {
      if (mol.state.charge === mol.state.baseCharge && !mol.state.ops.length) return mol.state.name;
      if (AOS.ZMAT_NAMES[mol.key]) return AOS.ZMAT_NAMES[mol.key];
      return mol.state.name + ' türevi';
    }
    return null;
  }

  function displayFormula(mol) {
    if (mol.kind === 'ionic') return { text: prettyFormula(mol.data.id), html: formulaHtml(mol.data.id) };
    var parts;
    if (mol.kind === 'zmat' && !mol.state.ops.length && mol.state.formula) {
      parts = mol.state.formula;
      return { text: parts + AOS.chargeSup(mol.charge), html: parts + AOS.chargeHtml(mol.charge) };
    }
    var atoms = mol.atoms.map(function (a) { return isotopeLabel(a.sym, a.A); });
    var str;
    var noIso = mol.atoms.every(function (a) { return !a.A; });
    var hk = hill(mol.atoms.map(function (a) { return a.sym; }));
    if (mol.state && mol.state.disp && mol.state.disp.hill === hk && noIso) {
      str = mol.state.disp.formula;
      return { text: prettyFormula(str) + AOS.chargeSup(mol.charge), html: formulaHtml(str) + AOS.chargeHtml(mol.charge) };
    }
    if (mol.kind !== 'diatomic' && atoms.every(function (x) { return x === atoms[0]; })) {
      str = atoms[0] + atoms.length;
      return { text: prettyFormula(str) + AOS.chargeSup(mol.charge), html: formulaHtml(str) + AOS.chargeHtml(mol.charge) };
    }
    if (mol.kind === 'vsepr') {
      var c = atoms[0], ligs = atoms.slice(1);
      var cnt = {}, order = [];
      ligs.forEach(function (l) { if (!cnt[l]) order.push(l); cnt[l] = (cnt[l] || 0) + 1; });
      var ligStr = order.map(function (l) { return l + (cnt[l] > 1 ? cnt[l] : ''); }).join('');
      var cEl = AOS.elSym(mol.atoms[0].sym);
      var Hfirst = ligs.length && ligs.every(function (l) { return /^(H|D|T|²H|³H)$/.test(l); }) && cEl && (cEl.group === 16 || cEl.group === 17);
      str = Hfirst ? ligStr + c : c + ligStr;
    } else if (mol.kind === 'diatomic') {
      str = atoms[0] === atoms[1] ? atoms[0] + '2' : atoms[0] + atoms[1];
      // klasik yazım: H önde (HF, HCl) ama OH, LiH, NaCl
      var s0 = mol.atoms[0].sym, s1 = mol.atoms[1].sym;
      if (atoms[0] !== atoms[1] && s1 === 'H' && !(s0 === 'O' || AOS.elSym(s0).block === 's')) str = atoms[1] + atoms[0];
    } else {
      str = hill(atoms);
    }
    str = str.replace(/(\D)(\d+)/g, '$1$2');
    return { text: prettyFormula(str) + AOS.chargeSup(mol.charge), html: formulaHtml(str) + AOS.chargeHtml(mol.charge) };
  }

  /** Molekül oluştur */
  function build(state) {
    var mol;
    if (state.kind === 'vsepr') mol = vseprBuild(state);
    else if (state.kind === 'diatomic') mol = diatomicBuild(state);
    else if (state.kind === 'zmat') mol = zmatBuild(state);
    else mol = ionicBuild(state);
    mol.name = nameOf(mol);
    mol.formula = displayFormula(mol);
    return mol;
  }

  function analyze(mol) {
    if (mol.kind === 'ionic') {
      return { bornHaber: bornHaber(mol.data), theory: latticeTheory(mol.data), molarMass: AOS.elSym(mol.data.cat).mass * mol.data.nc + AOS.elSym(mol.data.an).mass * mol.data.na };
    }
    var dp = dipole(mol);
    var polarComputed = dp.mag > 0.1;
    var expDip = mol.data && mol.data.dipole != null && mol.charge === ((mol.state && mol.state.baseCharge) || 0) ? mol.data.dipole : null;
    if (mol.kind === 'vsepr' || mol.kind === 'diatomic') expDip = mol.data && mol.data.dipole != null ? mol.data.dipole : null;
    var polar = expDip != null ? expDip > 0.05 : polarComputed;
    var te = totalElectrons(mol);
    var unp = mol.kind === 'diatomic' ? mol.unpaired : (mol.kind === 'vsepr' ? (mol.vsepr.single + mol.atoms.reduce(function (s, a, i) { return s + (i > 0 && a.single ? 1 : 0); }, 0)) : te % 2);
    var vib = vibrations(mol);
    var ie = null;
    if (mol.data && mol.data.ie) ie = mol.data.ie;
    else if (AOS.MOLECULE_IE[mol.key]) ie = AOS.MOLECULE_IE[mol.key];
    return {
      totalElectrons: te, valenceElectrons: valenceElectrons(mol), molarMass: molarMass(mol), composition: composition(mol),
      bonds: bondTable(mol), angles: angleTable(mol), atoms: atomTable(mol), dipole: dp, dipoleExp: expDip, polar: polar,
      unpaired: unp, magnetic: unp > 0 ? 'Paramanyetik (radikal)' : 'Diyamanyetik', imf: imf(mol, polar), vib: vib, ie: ie
    };
  }

  // ---------- işlemler ----------
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function addElectron(state, d) {
    var s = clone(state);
    s.charge -= d;
    return { state: s, msg: d > 0 ? 'Bir elektron eklendi (yük ' + s.charge + ').' : 'Bir elektron koparıldı (yük ' + s.charge + ').' };
  }

  function protonate(state) {
    var s = clone(state);
    if (s.kind === 'vsepr') {
      var lw = lewisCenter(s);
      if (lw.lp < 1) return { state: state, error: 'Merkez atomda ortaklanmamış elektron çifti yok – H⁺ bağlanamaz (Lewis bazı değil).' };
      s.ligands.push({ sym: 'H' }); s.charge += 1;
      return { state: s, msg: 'H⁺ merkez atomun ortaklanmamış çiftine koordine kovalent (datif) bağla bağlandı.' };
    }
    if (s.kind === 'diatomic') {
      // OH- + H+ → H2O gibi: VSEPR'e dönüştür
      var heavy = s.a.sym === 'H' ? s.b : s.a;
      var other = s.a.sym === 'H' ? s.a : s.b;
      if (heavy.sym === 'H') { return { state: state, error: 'H₂ protonlanırsa H₃⁺ oluşur (üç merkezli iki elektronlu bağ) – bu simülasyonda desteklenmiyor.' }; }
      var ns = { kind: 'vsepr', center: { sym: heavy.sym, A: heavy.A || null }, ligands: [{ sym: other.sym, A: other.A || null }, { sym: 'H' }], charge: s.charge + 1 };
      var lw2 = lewisCenter({ kind: 'vsepr', center: ns.center, ligands: [ns.ligands[0]], charge: s.charge });
      if (lw2.lp < 1) return { state: state, error: 'Ortaklanmamış çift yok – protonlanamaz.' };
      return { state: ns, msg: 'H⁺ bağlandı; iki atomlu tür üç atomlu hale geldi.' };
    }
    if (s.kind === 'zmat') {
      var mol = zmatBuild(s);
      var cand = mol.atoms.map(function (a, i) { return { a: a, i: i }; }).filter(function (x) { return x.a.lp > 0; });
      if (!cand.length) return { state: state, error: 'Ortaklanmamış çift bulunamadı.' };
      var pref = s.data && s.data.basic != null ? cand.filter(function (x) { return x.i === s.data.basic; })[0] : null;
      if (!pref || s.ops.length) {
        cand.sort(function (p, q) { function sc(x) { return (x.a.sym === 'N' ? 3 : x.a.sym === 'O' ? 2 : 1) + (x.a.fc < 0 ? 5 : 0) + (x.i === (s.data && s.data.basic) ? 1 : 0); } return sc(q) - sc(p); });
        pref = cand[0];
      }
      var at = mol.atoms[pref.i];
      var dir = at.lpDirs[0];
      var L = AOS.bondLengthEstimate(at.sym, 'H', 1);
      s.atoms.push({ sym: 'H', A: null, pos: add(at.pos, mul(dir, L)), fc: 0 });
      s.atoms[pref.i].fc += 1;
      s.bonds.push({ i: pref.i, j: s.atoms.length - 1, order: 1 });
      s.charge += 1; s.ops.push('H+');
      return { state: s, msg: 'H⁺, ' + at.sym + ' atomunun ortaklanmamış çiftine bağlandı (' + at.sym + ' biçimsel yükü +1).' };
    }
    return { state: state, error: 'Bu tür için desteklenmiyor.' };
  }

  function deprotonate(state) {
    var s = clone(state);
    if (s.kind === 'vsepr') {
      var idx = -1;
      for (var i = s.ligands.length - 1; i >= 0; i--) if (s.ligands[i].sym === 'H') { idx = i; break; }
      if (idx < 0) return { state: state, error: 'Merkeze bağlı H atomu yok.' };
      s.ligands.splice(idx, 1); s.charge -= 1;
      if (s.ligands.length === 1) {
        return { state: { kind: 'diatomic', a: s.center, b: s.ligands[0], charge: s.charge }, msg: 'H⁺ koparıldı; bağ elektron çifti merkez atomda kaldı.' };
      }
      return { state: s, msg: 'H⁺ koparıldı; bağ elektron çifti merkez atomda ortaklanmamış çift olarak kaldı.' };
    }
    if (s.kind === 'diatomic') {
      if (s.a.sym === 'H' || s.b.sym === 'H') {
        if (s.a.sym === 'H' && s.b.sym === 'H') return { state: state, error: 'H₂ → H⁻ + H⁺ çok endotermiktir; desteklenmiyor.' };
        return { state: state, error: 'Tek atom kalır (ör. HCl → Cl⁻ + H⁺). Bunu Atom sekmesinde inceleyebilirsiniz.' };
      }
      return { state: state, error: 'H atomu yok.' };
    }
    if (s.kind === 'zmat') {
      var mol = zmatBuild(s);
      var Hs = [];
      mol.bonds.forEach(function (b) {
        var hi = mol.atoms[b.i].sym === 'H' ? b.i : (mol.atoms[b.j].sym === 'H' ? b.j : -1);
        if (hi < 0) return;
        var other = hi === b.i ? b.j : b.i;
        var os = mol.atoms[other].sym;
        var score = (os === 'O' ? 5 : os === 'S' ? 4 : os === 'N' ? 3 : 1) + (mol.atoms[other].fc > 0 ? 10 : 0) + (s.data && s.data.acidicH === hi ? 2 : 0);
        Hs.push({ h: hi, other: other, score: score });
      });
      if (!Hs.length) return { state: state, error: 'H atomu yok.' };
      Hs.sort(function (a, b) { return b.score - a.score; });
      var t = Hs[0];
      s.atoms[t.other].fc -= 1;
      s.atoms.splice(t.h, 1);
      s.bonds = s.bonds.filter(function (b) { return b.i !== t.h && b.j !== t.h; }).map(function (b) { return { i: b.i > t.h ? b.i - 1 : b.i, j: b.j > t.h ? b.j - 1 : b.j, order: b.order }; });
      s.charge -= 1; s.ops.push('-H+');
      // karboksilat rezonansı: aynı C'ye bağlı iki O
      return { state: s, msg: 'En asidik H⁺ (' + mol.atoms[t.other].sym + '–H) koparıldı; ' + mol.atoms[t.other].sym + ' biçimsel yükü −1.' };
    }
    return { state: state, error: 'Bu tür için desteklenmiyor.' };
  }

  /** Seçili atomun çekirdeğini değiştir: dp proton, dn nötron */
  function changeNucleus(state, atomIndex, dp, dn) {
    var s = clone(state);
    var ref;
    if (s.kind === 'vsepr') ref = atomIndex === 0 ? s.center : s.ligands[atomIndex - 1];
    else if (s.kind === 'diatomic') ref = atomIndex === 0 ? s.a : s.b;
    else if (s.kind === 'zmat') ref = s.atoms[atomIndex];
    if (!ref) return { state: state, error: 'Önce bir atom seçin (3B görünümde atoma tıklayın).' };
    var el = AOS.elSym(ref.sym);
    var A = ref.A || defaultA(ref.sym);
    var Zn = el.z + dp, An = A + dp + dn;
    if (Zn < 1) return { state: state, error: 'Proton sayısı 0 olamaz.' };
    if (An - Zn < 0) return { state: state, error: 'Nötron sayısı negatif olamaz.' };
    if (Zn > 118) return { state: state, error: 'Z > 118 desteklenmiyor.' };
    var newSym = AOS.el(Zn).sym;
    var msg;
    if (dp) {
      ref.sym = newSym;
      s.charge += dp; // elektron sayısı korunur
      ref.A = An === defaultA(newSym) ? null : An;
      if (s.kind === 'zmat' && ref.fc != null) ref.fc += dp;
      msg = 'Çekirdek dönüşümü: ' + el.sym + ' → ' + newSym + '. Elektron sayısı korunduğu için molekülün yükü ' + (dp > 0 ? 'arttı' : 'azaldı') + ' (yük ' + s.charge + ').';
    } else {
      ref.A = An === defaultA(ref.sym) ? null : An;
      msg = 'İzotop değişti: ' + isotopeLabel(ref.sym, An) + '. Kimyasal davranış neredeyse aynı; kütle ve titreşim frekansları değişir.';
    }
    var nuc = AOS.Nuclear.analyze(Zn, An - Zn);
    var warn = null;
    if (nuc.unbound) warn = 'Uyarı: ' + AOS.Nuclear.nuclideLabel(Zn, An) + ' çekirdeği bağlı değil – anında parçalanır.';
    else if (!nuc.stable) warn = AOS.Nuclear.nuclideLabel(Zn, An) + ' radyoaktiftir (' + (nuc.modes[0] || '?') + ', T½ = ' + AOS.Nuclear.formatHalfLife(nuc.halfLife) + ') → radyoaktif izotopolog.';
    return { state: s, msg: msg, warn: warn };
  }

  function stateFromDef(def) {
    if (def.kind === 'zmat') return zmatState(def);
    var s = clone(def);
    if (def.formula) s.disp = { formula: def.formula, hill: hill(def.kind === 'vsepr' ? [def.center].concat(def.ligands.map(function (l) { return l.sym; })) : [def.a, def.b]) };
    if (s.kind === 'vsepr') { s.center = { sym: def.center, A: null }; s.ligands = def.ligands.map(function (l) { return { sym: l.sym, A: null }; }); }
    if (s.kind === 'diatomic') { s.a = { sym: def.a, A: null }; s.b = { sym: def.b, A: null }; }
    return s;
  }

  /** Bağ enerjilerinden tepkime entalpisi */
  function reactionEnthalpy(rx) {
    function side(list) {
      var tot = 0, rows = [];
      list.forEach(function (it) {
        var coef = it[0], id = it[1];
        var def = AOS.MOLECULES.filter(function (m) { return m.id === id; })[0];
        if (!def) return;
        var mol = build(stateFromDef(def.def));
        var sum = 0, desc = {};
        mol.bonds.forEach(function (b) {
          var A = mol.atoms[b.i].sym, B = mol.atoms[b.j].sym;
          var be = AOS.bondEnthalpy(A, B, b.order).value || 0;
          sum += be;
          var sym = { 1: '–', 2: '=', 3: '≡' }[b.order] || '…';
          var k = [A, B].sort().join(sym);
          desc[k] = desc[k] || { n: 0, e: be }; desc[k].n++;
        });
        tot += coef * sum;
        rows.push({ coef: coef, id: id, formula: mol.formula, sum: sum, desc: desc });
      });
      return { total: tot, rows: rows };
    }
    var L = side(rx.left), R = side(rx.right);
    return { left: L, right: R, dH: L.total - R.total, exp: rx.dHexp };
  }

  AOS.MolEngine = {
    build: build, analyze: analyze, stateFromDef: stateFromDef, addElectron: addElectron, protonate: protonate,
    deprotonate: deprotonate, changeNucleus: changeNucleus, reactionEnthalpy: reactionEnthalpy, voie: voie,
    lewisCenter: lewisCenter, valence: valence, hill: hill, isotopeLabel: isotopeLabel, atomMass: atomMass,
    neighbors: neighbors, zmatToXyz: zmatToXyz, bornHaber: bornHaber, latticeTheory: latticeTheory, defaultA: defaultA,
    totalElectrons: totalElectrons, GEOM: GEOM
  };
})(typeof window !== 'undefined' ? window : globalThis);
