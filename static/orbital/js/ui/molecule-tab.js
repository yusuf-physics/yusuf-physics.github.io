/* Moleküller ve bağlar sekmesi */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};
  var $ = function (id) { return document.getElementById(id); };
  var M = function () { return AOS.MolEngine; };

  var curId = 'H2O', state = null, mol = null, an = null;
  var viewer = null, atomMeshes = [], selected = [];
  var S = 0.01; // pm → sahne birimi (Å)

  function log(msg, cls) {
    var box = $('mol-log');
    var d = document.createElement('div'); if (cls) d.className = cls;
    d.innerHTML = msg; box.insertBefore(d, box.firstChild);
    while (box.children.length > 40) box.removeChild(box.lastChild);
  }

  function load(id) {
    var def = AOS.MOLECULES.filter(function (m) { return m.id === id; })[0];
    if (!def) return;
    curId = id; selected = [];
    state = M().stateFromDef(def.def);
    rebuild(true);
    document.querySelectorAll('#mol-list .btn').forEach(function (b) { b.classList.toggle('on', b.dataset.id === id); });
  }

  function rebuild(fit) {
    mol = M().build(state);
    an = M().analyze(mol);
    selected = selected.filter(function (i) { return i < mol.atoms.length; });
    render(fit);
  }

  function apply(res) {
    if (res.error) { log('⚠ ' + res.error, 'warn'); return; }
    state = res.state;
    if (res.msg) log(res.msg);
    if (res.warn) log('☢ ' + res.warn, 'warn');
    rebuild(false);
    log('→ <b>' + mol.formula.html + '</b> ' + (mol.name ? '(' + mol.name + ')' : '<span class="muted">(bilinen adı olmayan/varsayımsal tür)</span>'), 'good');
  }

  // ---------------------------- 3B ----------------------------
  function atomRadius(sym, fill) {
    var e = AOS.elSym(sym);
    if (fill) return ((e && e.rVdw) || 170) * S;
    var r = (e && e.rCov) || 100;
    return 0.16 + r * S * 0.28;
  }

  function cylinderBetween(THREE, a, b, radius, mat) {
    var dir = new THREE.Vector3().subVectors(b, a), L = dir.length();
    var geo = new THREE.CylinderGeometry(radius, radius, L, 14, 1);
    var m = new THREE.Mesh(geo, mat);
    m.position.copy(a).add(b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return m;
  }

  function draw3D(fit) {
    if (!viewer || !viewer.ok) return;
    var THREE = root.THREE;
    viewer.clear(); atomMeshes = [];
    if (mol.kind === 'ionic') { drawLattice(THREE, fit); return; }
    var fill = $('mv-fill').checked;
    var showCharges = $('mv-charges').checked;
    var maxR = 1;
    var V = function (p) { return new THREE.Vector3(p[0] * S, p[1] * S, p[2] * S); };
    var q = an.dipole.charges;
    mol.atoms.forEach(function (a, i) {
      var col = new THREE.Color(AOS.cpk(a.sym === 'H' && a.A === 2 ? 'D' : a.sym));
      if (showCharges) {
        var c = AOS.clamp(q[i] / 0.45, -1, 1);
        col = c < 0 ? new THREE.Color(1, 1 + c * 0.75, 1 + c * 0.75) : new THREE.Color(1 - c * 0.75, 1 - c * 0.55, 1);
      }
      var r = atomRadius(a.sym, fill);
      var mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.05, transparent: fill, opacity: fill ? 0.92 : 1 });
      if (selected.indexOf(i) >= 0) { mat.emissive = new THREE.Color(0x2266aa); mat.emissiveIntensity = 0.9; }
      var m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), mat);
      m.position.copy(V(a.pos)); m.userData.idx = i;
      viewer.root.add(m); atomMeshes.push(m);
      maxR = Math.max(maxR, m.position.length() + r);
      if ($('mv-labels').checked) {
        var lab = M().isotopeLabel(a.sym, a.A);
        var fc = a.fc && Math.abs(a.fc) > 0.01 ? (Math.abs(a.fc - Math.round(a.fc)) < 0.01 ? (a.fc > 0 ? '+' : '−') + (Math.abs(a.fc) > 1 ? Math.abs(Math.round(a.fc)) : '') : (a.fc > 0 ? '+' : '−') + AOS.fmt(Math.abs(a.fc), 2)) : '';
        viewer.addLabel(lab + (fc ? '<sup style="color:#ffa8a8">' + fc + '</sup>' : ''), m.position.clone().add(new THREE.Vector3(0, r + 0.12, 0)));
        if (showCharges) viewer.addLabel('δ' + (q[i] >= 0 ? '+' : '−') + AOS.fmt(Math.abs(q[i]), 2), m.position.clone().add(new THREE.Vector3(0, -r - 0.12, 0)), 'fc');
      }
    });
    if (!fill) {
      mol.bonds.forEach(function (b) {
        var A = mol.atoms[b.i], B = mol.atoms[b.j];
        var pa = V(A.pos), pb = V(B.pos);
        var dir = new THREE.Vector3().subVectors(pb, pa).normalize();
        // çoklu bağ için düzlem referansı
        var ref = null;
        M().neighbors(mol, b.i).concat(M().neighbors(mol, b.j)).forEach(function (k) {
          if (ref || k === b.i || k === b.j) return;
          var v = V(mol.atoms[k].pos).sub(pa);
          if (new THREE.Vector3().crossVectors(v, dir).length() > 0.1) ref = v;
        });
        if (!ref) ref = Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0);
        var perp = new THREE.Vector3().crossVectors(dir, new THREE.Vector3().crossVectors(dir, ref)).normalize().multiplyScalar(-1);
        var whole = Math.floor(b.order + 1e-6), frac = b.order - whole;
        var cA = new THREE.MeshStandardMaterial({ color: AOS.cpk(A.sym), roughness: 0.5 });
        var cB = new THREE.MeshStandardMaterial({ color: AOS.cpk(B.sym), roughness: 0.5 });
        var mid = pa.clone().add(pb).multiplyScalar(0.5);
        var n = whole + (frac > 0.01 ? 1 : 0);
        var rad = n > 1 ? 0.05 : 0.08;
        for (var k = 0; k < n; k++) {
          var off = perp.clone().multiplyScalar((k - (n - 1) / 2) * 0.16);
          var dashed = k === n - 1 && frac > 0.01;
          var a1 = pa.clone().add(off), b1 = pb.clone().add(off), m1 = mid.clone().add(off);
          if (dashed) {
            var mat = new THREE.MeshStandardMaterial({ color: 0xbbbbbb, transparent: true, opacity: 0.55 });
            var segs = 6;
            for (var s2 = 0; s2 < segs; s2 += 1) {
              if (s2 % 2) continue;
              var p1 = a1.clone().lerp(b1, (s2 + 0.15) / segs), p2 = a1.clone().lerp(b1, (s2 + 0.85) / segs);
              viewer.root.add(cylinderBetween(THREE, p1, p2, rad * 0.8, mat));
            }
          } else {
            viewer.root.add(cylinderBetween(THREE, a1, m1, rad, cA));
            viewer.root.add(cylinderBetween(THREE, m1, b1, rad, cB));
          }
        }
        if ($('mv-lengths').checked) viewer.addLabel(AOS.fmt(pa.distanceTo(pb) * 100, 1) + ' pm', mid.clone().add(perp.clone().multiplyScalar(0.22)), 'len');
      });
      // açılar
      if ($('mv-angles').checked) {
        an.angles.slice(0, 8).forEach(function (ang) {
          var it = ang.items[0];
          var c = V(mol.atoms[it.c].pos), a = V(mol.atoms[it.i].pos).sub(c).normalize(), b = V(mol.atoms[it.j].pos).sub(c).normalize();
          var pts = [], R = 0.42;
          var theta = Math.acos(AOS.clamp(a.dot(b), -1, 1));
          var axis = new THREE.Vector3().crossVectors(a, b);
          if (axis.length() < 1e-4) axis = Math.abs(a.y) < 0.9 ? new THREE.Vector3().crossVectors(a, new THREE.Vector3(0, 1, 0)) : new THREE.Vector3().crossVectors(a, new THREE.Vector3(1, 0, 0));
          axis.normalize();
          for (var t = 0; t <= 24; t++) { pts.push(a.clone().applyAxisAngle(axis, theta * t / 24).multiplyScalar(R).add(c)); }
          var geo = new THREE.BufferGeometry().setFromPoints(pts);
          viewer.root.add(new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xffe066 })));
          var midDir = a.clone().applyAxisAngle(axis, theta / 2).multiplyScalar(R + 0.28).add(c);
          viewer.addLabel(AOS.fmt(ang.value, 1) + '°', midDir, 'ang');
        });
      }
    }
    // ortaklanmamış çiftler
    if ($('mv-lp').checked) {
      var lpMat = new THREE.MeshStandardMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.32, depthWrite: false });
      var seMat = new THREE.MeshStandardMaterial({ color: 0xffa94d, transparent: true, opacity: 0.35, depthWrite: false });
      var dotMat = new THREE.MeshBasicMaterial({ color: 0xe5dbff });
      mol.atoms.forEach(function (a) {
        var base = V(a.pos), r = atomRadius(a.sym, fill);
        [[a.lpDirs || [], lpMat, 2], [a.singleDirs || [], seMat, 1]].forEach(function (set) {
          set[0].forEach(function (d) {
            var dir = new THREE.Vector3(d[0], d[1], d[2]).normalize();
            var lobe = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 14), set[1]);
            lobe.scale.set(0.75, 1.35, 0.75);
            lobe.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
            lobe.position.copy(base).add(dir.clone().multiplyScalar(r + 0.2));
            viewer.root.add(lobe);
            var side = new THREE.Vector3().crossVectors(dir, Math.abs(dir.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)).normalize();
            for (var k = 0; k < set[2]; k++) {
              var dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), dotMat);
              dot.position.copy(lobe.position).add(dir.clone().multiplyScalar(0.06)).add(side.clone().multiplyScalar(set[2] === 2 ? (k ? 0.07 : -0.07) : 0));
              viewer.root.add(dot);
            }
            maxR = Math.max(maxR, lobe.position.length() + 0.3);
          });
        });
      });
    }
    // dipol
    if ($('mv-dipole').checked && an.polar && !mol.charge) {
      var v = new THREE.Vector3(an.dipole.vec[0], an.dipole.vec[1], an.dipole.vec[2]);
      if (v.length() > 0.02) {
        var mag = an.dipoleExp != null ? an.dipoleExp : an.dipole.mag;
        var dir2 = v.clone().normalize().multiplyScalar(-1); // kimyacı oku: + → −
        var Lr = 0.6 + Math.min(mag, 4) * 0.35;
        // ağırlık merkezi
        var cm = new THREE.Vector3(), tm = 0;
        mol.atoms.forEach(function (a) { var w = M().atomMass(a.sym, a.A); cm.add(V(a.pos).multiplyScalar(w)); tm += w; });
        cm.multiplyScalar(1 / tm);
        var start = cm.clone().sub(dir2.clone().multiplyScalar(Lr / 2));
        var arrow = new THREE.ArrowHelper(dir2, start, Lr, 0xff6b9d, 0.22, 0.13);
        viewer.root.add(arrow);
        viewer.addLabel('μ = ' + AOS.fmt(mag, 2) + ' D', start.clone().add(dir2.clone().multiplyScalar(Lr + 0.2)), 'fc');
      }
    }
    // ölçüm çizgileri
    if (selected.length >= 2) {
      var pts2 = selected.map(function (i) { return V(mol.atoms[i].pos); });
      var mline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts2), new THREE.LineDashedMaterial({ color: 0x5ce1e6, dashSize: 0.08, gapSize: 0.05 }));
      mline.computeLineDistances();
      viewer.root.add(mline);
    }
    if (fit) viewer.fit(Math.max(maxR, 1.2) * 1.1);
    $('mol-legend').innerHTML = legendHtml();
  }

  function legendHtml() {
    var syms = {};
    mol.atoms.forEach(function (a) { syms[a.sym] = 1; });
    var h = Object.keys(syms).map(function (s) { return '<span class="sw" style="background:' + AOS.cpk(s) + '"></span>' + s; }).join(' &nbsp;');
    if ($('mv-lp').checked) h += '<br><span class="sw" style="background:#a78bfa"></span>ortaklanmamış çift <span class="sw" style="background:#ffa94d"></span>tek elektron';
    if ($('mv-dipole').checked && an && an.polar && !mol.charge) h += '<br><span style="color:#ff6b9d">➜</span> dipol (δ+ → δ−)';
    return h;
  }

  function drawLattice(THREE, fit) {
    var d = mol.data;
    var cat = AOS.elSym(d.cat), anel = AOS.elSym(d.an);
    var rc = (cat.ionic[String(d.qc)] || 100) * S, ra = (anel.ionic[String(d.qa)] || 150) * S;
    var matC = new THREE.MeshStandardMaterial({ color: AOS.cpk(d.cat), roughness: 0.3 });
    var matA = new THREE.MeshStandardMaterial({ color: AOS.cpk(d.an), roughness: 0.3 });
    var sc = 0.55; // iyonları biraz küçült (yapı görünsün)
    var pts = [];
    var a = 0;
    if (d.lattice === 'rocksalt') {
      a = 2 * (rc + ra);
      for (var i = -1; i <= 1; i++) for (var j = -1; j <= 1; j++) for (var k = -1; k <= 1; k++) pts.push([i * a / 2, j * a / 2, k * a / 2, (i + j + k) % 2 === 0 ? 'a' : 'c']);
    } else if (d.lattice === 'cscl') {
      a = 2 * (rc + ra) / Math.sqrt(3);
      for (i = 0; i <= 1; i++) for (j = 0; j <= 1; j++) for (k = 0; k <= 1; k++) pts.push([(i - 0.5) * a, (j - 0.5) * a, (k - 0.5) * a, 'a']);
      pts.push([0, 0, 0, 'c']);
    } else if (d.lattice === 'fluorite') {
      a = 4 * (rc + ra) / Math.sqrt(3);
      var fcc = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]];
      for (i = 0; i <= 1; i++) for (j = 0; j <= 1; j++) for (k = 0; k <= 1; k++) pts.push([(i - 0.5) * a, (j - 0.5) * a, (k - 0.5) * a, 'c']);
      [[0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]].forEach(function (f) { [0, 1].forEach(function (s) { var p = f.map(function (x, ix) { return x === 0 ? s : x; }); pts.push([(p[0] - 0.5) * a, (p[1] - 0.5) * a, (p[2] - 0.5) * a, 'c']); }); });
      for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) for (k = 0; k < 2; k++) pts.push([(0.25 + 0.5 * i - 0.5) * a, (0.25 + 0.5 * j - 0.5) * a, (0.25 + 0.5 * k - 0.5) * a, 'a']);
      void fcc;
    }
    if (!pts.length) {
      viewer.addLabel('Bu yapı için 3B örgü modeli yok (katmanlı/karmaşık yapı).', new THREE.Vector3(0, 0, 0), 'ang');
      viewer.fit(2);
      $('mol-legend').innerHTML = '';
      return;
    }
    pts.forEach(function (p) {
      var isC = p[3] === 'c';
      var m = new THREE.Mesh(new THREE.SphereGeometry((isC ? rc : ra) * sc, 28, 20), isC ? matC : matA);
      m.position.set(p[0], p[1], p[2]);
      viewer.root.add(m);
    });
    // birim hücre kenarları
    var h = d.lattice === 'rocksalt' ? a / 2 : a / 2;
    var box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 * h, 2 * h, 2 * h)), new THREE.LineBasicMaterial({ color: 0x5ce1e6, transparent: true, opacity: 0.6 }));
    viewer.root.add(box);
    // komşuluk çizgileri (kaya tuzu ve CsCl)
    var lineMat = new THREE.LineBasicMaterial({ color: 0x888888, transparent: true, opacity: 0.45 });
    var seg = [];
    pts.forEach(function (p, i2) { pts.forEach(function (q2, j2) { if (j2 <= i2 || p[3] === q2[3]) return; var dd = Math.hypot(p[0] - q2[0], p[1] - q2[1], p[2] - q2[2]); if (dd < (rc + ra) * 1.05) seg.push(new THREE.Vector3(p[0], p[1], p[2]), new THREE.Vector3(q2[0], q2[1], q2[2])); }); });
    if (seg.length) viewer.root.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(seg), lineMat));
    if (fit) viewer.fit(h * 2.2);
    $('mol-legend').innerHTML = '<span class="sw" style="background:' + AOS.cpk(d.cat) + '"></span>' + d.cat + AOS.chargeSup(d.qc) + ' &nbsp;<span class="sw" style="background:' + AOS.cpk(d.an) + '"></span>' + d.an + AOS.chargeSup(d.qa) + '<br><span class="muted">İyonlar %55 boyutta gösterildi · kenar: birim hücre (a ≈ ' + AOS.fmt(a * 100, 0) + ' pm)</span>';
  }

  // ---------------------------- LEWIS ----------------------------
  function project2D(points) {
    // PCA ile en iyi düzlem
    var n = points.length, c = [0, 0, 0];
    points.forEach(function (p) { c[0] += p[0] / n; c[1] += p[1] / n; c[2] += p[2] / n; });
    var C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    points.forEach(function (p) { var d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) C[i][j] += d[i] * d[j]; });
    function power(Mx, ortho) {
      var v = [0.6, 0.7, 0.4];
      for (var it = 0; it < 60; it++) {
        var w = [0, 1, 2].map(function (i) { return Mx[i][0] * v[0] + Mx[i][1] * v[1] + Mx[i][2] * v[2]; });
        if (ortho) { var dp = w[0] * ortho[0] + w[1] * ortho[1] + w[2] * ortho[2]; w = [w[0] - dp * ortho[0], w[1] - dp * ortho[1], w[2] - dp * ortho[2]]; }
        var l = Math.hypot(w[0], w[1], w[2]) || 1; v = [w[0] / l, w[1] / l, w[2] / l];
      }
      return v;
    }
    var e1 = power(C), e2 = power(C, e1);
    if (Math.hypot(e2[0], e2[1], e2[2]) < 0.5 || isNaN(e2[0])) e2 = Math.abs(e1[1]) < 0.9 ? AOS.Vec.norm(AOS.Vec.cross(e1, [0, 1, 0])) : AOS.Vec.norm(AOS.Vec.cross(e1, [1, 0, 0]));
    return { c: c, e1: e1, e2: e2, map: function (p) { var d = [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; return [d[0] * e1[0] + d[1] * e1[1] + d[2] * e1[2], d[0] * e2[0] + d[1] * e2[1] + d[2] * e2[2]]; } };
  }

  function drawLewis() {
    var cv = $('chart-lewis');
    var s = AOS.Charts.setup(cv), ctx = s.ctx, W = s.w, H = s.h;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (mol.kind === 'ionic') {
      var d = mol.data;
      var items = [];
      for (var i = 0; i < d.nc; i++) items.push(['c', d.cat, d.qc]);
      for (i = 0; i < d.na; i++) items.push(['a', d.an, d.qa]);
      var wOf = function (it) { return it[0] === 'a' ? 110 : 60; };
      var totW = items.reduce(function (t, it) { return t + wOf(it); }, 0);
      var sc0 = Math.min(1, (W - 20) / totW);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(sc0, sc0); ctx.translate(-totW / 2, -H / 2);
      var xc = 0;
      items.forEach(function (it, k) {
        var x = xc + wOf(it) / 2 - (it[0] === 'a' ? 5 : 0), y = H / 2; xc += wOf(it); void k;
        ctx.font = 'bold 26px system-ui'; ctx.fillStyle = AOS.cpk(it[1]) === '#ffffff' ? '#ddd' : '#e6ebff';
        ctx.fillText(it[1], x, y);
        if (it[0] === 'a') {
          ctx.fillStyle = '#c0b4ff';
          [[0, -24], [0, 24], [-26, 0], [26, 0]].forEach(function (o) { var dx = o[1] === 0 ? 0 : 5, dy = o[0] === 0 ? 0 : 5; ctx.beginPath(); ctx.arc(x + o[0] + (o[0] === 0 ? -5 : 0), y + o[1] + (o[1] === 0 ? -5 : 0), 2.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + o[0] + (o[0] === 0 ? 5 : 0), y + o[1] + (o[1] === 0 ? 5 : 0), 2.6, 0, 7); ctx.fill(); void dx; void dy; });
          ctx.strokeStyle = '#9aa6cf'; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.moveTo(x - 32, y - 34); ctx.lineTo(x - 38, y - 34); ctx.lineTo(x - 38, y + 34); ctx.lineTo(x - 32, y + 34); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x + 32, y - 34); ctx.lineTo(x + 38, y - 34); ctx.lineTo(x + 38, y + 34); ctx.lineTo(x + 32, y + 34); ctx.stroke();
        }
        ctx.font = 'bold 14px system-ui'; ctx.fillStyle = '#ffa8a8';
        ctx.fillText((Math.abs(it[2]) > 1 ? Math.abs(it[2]) : '') + (it[2] > 0 ? '+' : '−'), x + (it[0] === 'a' ? 46 : 20), y - 30);
      });
      ctx.restore();
      ctx.font = '12px system-ui'; ctx.fillStyle = '#9aa6cf';
      ctx.fillText('Metal e⁻ verir, ametal alır → iyonlar birbirini çeker', W / 2, H - 14);
      return;
    }
    var pr = project2D(mol.atoms.map(function (a) { return a.pos; }));
    var p2 = mol.atoms.map(function (a) { return pr.map(a.pos); });
    var xs = p2.map(function (p) { return p[0]; }), ys = p2.map(function (p) { return p[1]; });
    var minX = Math.min.apply(null, xs), maxX = Math.max.apply(null, xs), minY = Math.min.apply(null, ys), maxY = Math.max.apply(null, ys);
    var span = Math.max(maxX - minX, maxY - minY, 100);
    var sc = Math.min((W - 90) / Math.max(maxX - minX, 60), (H - 80) / Math.max(maxY - minY, 60), 1.15);
    var cx = W / 2 - (minX + maxX) / 2 * sc, cy = H / 2 + (minY + maxY) / 2 * sc;
    var P = function (p) { return [cx + p[0] * sc, cy - p[1] * sc]; };
    void span;
    // bağlar
    mol.bonds.forEach(function (b) {
      var a = P(p2[b.i]), c = P(p2[b.j]);
      var dx = c[0] - a[0], dy = c[1] - a[1], L = Math.hypot(dx, dy) || 1;
      var ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
      var sh = 13;
      var a2 = [a[0] + ux * sh, a[1] + uy * sh], c2 = [c[0] - ux * sh, c[1] - uy * sh];
      var whole = Math.floor(b.order + 1e-6), frac = b.order - whole, n = whole + (frac > 0.01 ? 1 : 0);
      for (var k = 0; k < n; k++) {
        var o = (k - (n - 1) / 2) * 5;
        ctx.strokeStyle = '#d0d8ff'; ctx.lineWidth = 2;
        if (k === n - 1 && frac > 0.01) ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(a2[0] + nx * o, a2[1] + ny * o); ctx.lineTo(c2[0] + nx * o, c2[1] + ny * o); ctx.stroke();
        ctx.setLineDash([]);
      }
    });
    // atomlar
    mol.atoms.forEach(function (a, i) {
      var p = P(p2[i]);
      ctx.font = 'bold 17px system-ui';
      ctx.fillStyle = a.sym === 'C' ? '#cfd6ee' : (AOS.cpk(a.sym) === '#ffffff' ? '#f1f3ff' : AOS.cpk(a.sym));
      ctx.fillText(M().isotopeLabel(a.sym, a.A), p[0], p[1]);
      // LP noktaları
      var dirs2 = (a.lpDirs || []).map(function (d) { return [d, 2]; }).concat((a.singleDirs || []).map(function (d) { return [d, 1]; }));
      var used = M().neighbors(mol, i).map(function (j) { var q = P(p2[j]); return Math.atan2(q[1] - p[1], q[0] - p[0]); });
      dirs2.forEach(function (dd, k) {
        var tip = pr.map([a.pos[0] + dd[0][0] * 100, a.pos[1] + dd[0][1] * 100, a.pos[2] + dd[0][2] * 100]);
        var base = p2[i];
        var vx = tip[0] - base[0], vy = -(tip[1] - base[1]);
        var ang;
        if (Math.hypot(vx, vy) < 25) {
          // düzleme dik: boş açılara yerleştir
          var cands = [0, 90, 180, 270, 45, 135, 225, 315].map(function (x) { return x * Math.PI / 180; });
          ang = cands.filter(function (c) { return used.every(function (u) { var d = Math.abs(((c - u + 3 * Math.PI) % (2 * Math.PI)) - Math.PI); return d > 0.6; }); })[0];
          if (ang === undefined) ang = k * 1.7;
        } else ang = Math.atan2(vy, vx);
        used.push(ang);
        dd.push(ang);
      });
      // aynı yöne izdüşen çiftleri (ör. H2O'nun düzlem üstü/altı çiftleri) aç
      for (var k1 = 0; k1 < dirs2.length; k1++) for (var k2 = 0; k2 < k1; k2++) {
        var dA = Math.atan2(Math.sin(dirs2[k1][2] - dirs2[k2][2]), Math.cos(dirs2[k1][2] - dirs2[k2][2]));
        if (Math.abs(dA) < 0.5) { var mid = dirs2[k2][2] + dA / 2; dirs2[k2][2] = mid - 0.75; dirs2[k1][2] = mid + 0.75; }
      }
      dirs2.forEach(function (dd) {
        var ang = dd[2];
        var r = 15, ox = Math.cos(ang) * r, oy = Math.sin(ang) * r, px = -Math.sin(ang) * 3.6, py = Math.cos(ang) * 3.6;
        ctx.fillStyle = dd[1] === 2 ? '#c0b4ff' : '#ffc078';
        if (dd[1] === 2) { ctx.beginPath(); ctx.arc(p[0] + ox + px, p[1] + oy + py, 2.4, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(p[0] + ox - px, p[1] + oy - py, 2.4, 0, 7); ctx.fill(); }
        else { ctx.beginPath(); ctx.arc(p[0] + ox, p[1] + oy, 2.8, 0, 7); ctx.fill(); }
      });
      if (a.fc && Math.abs(a.fc) > 0.01) {
        var t = Math.abs(a.fc - Math.round(a.fc)) < 0.01 ? (a.fc > 0 ? '+' : '−') + (Math.abs(a.fc) > 1 ? Math.round(Math.abs(a.fc)) : '') : (a.fc > 0 ? '+' : '−') + AOS.fmt(Math.abs(a.fc), 2).replace(/^0/, '');
        ctx.font = 'bold 11px system-ui'; ctx.fillStyle = '#ffa8a8';
        ctx.beginPath(); ctx.arc(p[0] + 15, p[1] - 14, 8.5, 0, 7); ctx.strokeStyle = '#ffa8a8'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillText(t, p[0] + 15, p[1] - 13.5);
      }
    });
    ctx.font = '11px system-ui'; ctx.fillStyle = '#9aa6cf'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    var txt = 'Değerlik elektronu: ' + an.valenceElectrons + (mol.resonance || (mol.vsepr && mol.vsepr.lewis.resonance) ? ' · kesikli çizgi = rezonans (kesirli bağ)' : '');
    ctx.fillText(txt, 8, H - 8);
    if (mol.charge) { ctx.textAlign = 'right'; ctx.font = 'bold 14px system-ui'; ctx.fillStyle = '#ffa8a8'; ctx.fillText('[ ]' + AOS.chargeSup(mol.charge), W - 10, 20); }
  }

  // ---------------------------- MO DİYAGRAMI ----------------------------
  function drawMO() {
    var cv = $('chart-mo');
    var s = AOS.Charts.setup(cv), ctx = s.ctx, W = s.w, H = s.h;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '12px system-ui';
    if (mol.kind === 'ionic') { $('mo-title').textContent = 'Born–Haber çevrimi'; drawBornHaber(ctx, W, H); return; }
    if (mol.kind !== 'diatomic' || mol.scheme.type === 'ionic') {
      $('mo-title').textContent = 'Molekül orbitalleri';
      ctx.fillStyle = '#9aa6cf';
      var lines = mol.kind === 'diatomic' ? ['İyonik bağ: elektron aktarımı baskın, MO şeması uygun değil.'] :
        ['Ayrıntılı MO diyagramı iki atomlu moleküller için gösterilir.', '', 'Çok atomlu moleküllerde bağlar, VSEPR geometrisi ve', 'hibrit orbitallerle (sp, sp², sp³…) açıklanır.',
          mol.kind === 'vsepr' ? 'Merkez atom hibritleşmesi: ' + mol.vsepr.hybrid + ' (' + mol.vsepr.SN + ' elektron bölgesi)' : '',
          'σ bağı: orbitallerin uç uca örtüşmesi · π bağı: yan yana p örtüşmesi.', 'İkili bağ = 1σ + 1π, üçlü bağ = 1σ + 2π.'];
      lines.forEach(function (l, i) { ctx.fillText(l, W / 2, 40 + i * 20); });
      // σ/π sayıları
      var sig = 0, pi = 0; an.bonds.forEach(function (b) { sig += b.sigma; pi += b.order - 1 > 0 ? b.order - 1 : 0; });
      ctx.fillStyle = '#5ce1e6'; ctx.font = 'bold 13px system-ui';
      ctx.fillText('Toplam: ' + sig + ' σ bağı, ' + AOS.fmt(pi, pi % 1 ? 2 : 0) + ' π bağı', W / 2, H - 24);
      return;
    }
    $('mo-title').textContent = 'Molekül orbital (MO) diyagramı';
    var a = mol.atoms[0].sym, b = mol.atoms[1].sym, sc = mol.scheme;
    var v = M().voie;
    var Es = function (x) { return v(x, 's'); }, Ep = function (x) { return v(x, 'p'); };
    var ao = { A: [], B: [] };
    var light = function (x) { return AOS.elSym(x).z <= 2; };
    function aoList(x) {
      var e = AOS.elSym(x);
      if (light(x)) return [{ t: '1s', E: Es(x), deg: 1 }];
      if (sc.type === 'sH' || sc.type === '1s') return [{ t: e.period + 's', E: Es(x), deg: 1 }];
      return [{ t: e.period + 's', E: Es(x), deg: 1 }, { t: e.period + 'p', E: Ep(x), deg: 3 }];
    }
    ao.A = aoList(a); ao.B = aoList(b);
    // AO elektronları (nötr atom)
    function fillAO(list, x) { var ve = light(x) ? AOS.elSym(x).z : M().valence(x); list.forEach(function (o) { var put = Math.min(o.deg * 2, ve); o.e = put; ve -= put; }); }
    fillAO(ao.A, a); fillAO(ao.B, b);
    // MO enerjileri (nitel)
    var lv = mol.levels;
    var mins = Math.min(Es(a), Es(b)), maxs = Math.max(Es(a), Es(b));
    var minp = Math.min(Ep(a), Ep(b)), maxp = Math.max(Ep(a), Ep(b));
    lv.forEach(function (l) {
      var n = l.name;
      if (sc.type === '1s' || sc.type === 'sH') { l.E = l.type === 'b' ? mins - 3 : maxs + 3.5; if (sc.type === 'sH') { var Ex = Es(sc.X), EH = Es(a === sc.X ? b : a); l.E = l.type === 'b' ? Math.min(Ex, EH) - 2 : Math.max(Ex, EH) + 3; } }
      else if (sc.type === 'HX') {
        var X = sc.X, EH2 = -13.6;
        if (n.indexOf('s(') > 0) l.E = Es(X);
        else if (n === 'σ') l.E = Math.min(EH2, Ep(X)) - 2.5;
        else if (n.indexOf('π') === 0) l.E = Ep(X);
        else l.E = Math.max(EH2, Ep(X)) + 3;
      } else {
        if (/^σ\d*s$/.test(n)) l.E = mins - 2.2;
        else if (/^σ\*\d*s$/.test(n)) l.E = maxs + (sc.mixing ? 1.0 : 1.6);
        else if (/^π\d*p$/.test(n)) l.E = minp - (sc.mixing ? 2.4 : 1.6);
        else if (/^σ\d*p$/.test(n)) l.E = minp - (sc.mixing ? 1.2 : 3.2);
        else if (/^π\*\d*p$/.test(n)) l.E = maxp + 2.0;
        else l.E = maxp + 4.2;
      }
    });
    var allE = lv.map(function (l) { return l.E; }).concat(ao.A.map(function (o) { return o.E; }), ao.B.map(function (o) { return o.E; }));
    var Emin = Math.min.apply(null, allE) - 1, Emax = Math.max.apply(null, allE) + 1;
    var Y = function (E) { return H - 26 - (E - Emin) / (Emax - Emin) * (H - 50); };
    var xA = W * 0.14, xB = W * 0.86, xM = W * 0.5;
    function level(x, y, deg, e, color, label, w) {
      w = w || 30;
      var gap = 6, tot = deg * w + (deg - 1) * gap, x0 = x - tot / 2;
      for (var k = 0; k < deg; k++) {
        var lx = x0 + k * (w + gap);
        ctx.strokeStyle = color; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(lx, y); ctx.lineTo(lx + w, y); ctx.stroke();
        var ne = e <= deg ? (k < e ? 1 : 0) : (k < e - deg ? 2 : 1);
        ctx.font = 'bold 15px system-ui';
        if (ne >= 1) { ctx.fillStyle = '#ffb86b'; ctx.fillText('↑', lx + w * (ne === 2 ? 0.33 : 0.5), y - 8); }
        if (ne === 2) { ctx.fillStyle = '#74c0fc'; ctx.fillText('↓', lx + w * 0.67, y - 8); }
      }
      if (label) { ctx.font = '11.5px system-ui'; ctx.fillStyle = color; ctx.textAlign = x < W * 0.3 ? 'right' : 'left'; if (x === xM) ctx.textAlign = 'left'; ctx.fillText(label, x === xM ? x + tot / 2 + 8 : (x < W * 0.3 ? x0 - 6 : x0 + tot + 6), y); ctx.textAlign = 'center'; }
      return { l: x0, r: x0 + tot };
    }
    // bağlantı çizgileri
    ctx.setLineDash([3, 4]); ctx.strokeStyle = 'rgba(160,170,220,.35)'; ctx.lineWidth = 1;
    lv.forEach(function (l) {
      var src = [];
      if (/s/.test(l.name) && !/\(/.test(l.name) || sc.type === '1s' || (sc.type === 'sH')) src = ['s'];
      if (/p/.test(l.name)) src = ['p'];
      if (sc.type === 'HX') src = l.name.indexOf('(') > 0 ? ['X' + (l.name[0] === 'π' ? 'p' : 's')] : ['Hs', 'Xp'];
      var yM = Y(l.E);
      function conn(list, x, side, t) { list.forEach(function (o) { if (o.t.slice(-1) === t) { ctx.beginPath(); ctx.moveTo(x + side * 16 * o.deg, Y(o.E)); ctx.lineTo(xM - side * (l.deg * 18 + 4), yM); ctx.stroke(); } }); }
      if (sc.type === 'HX') {
        var hList = light(a) ? ao.A : ao.B, xList = light(a) ? ao.B : ao.A, hx = light(a) ? xA : xB, xx = light(a) ? xB : xA, hs = light(a) ? 1 : -1;
        src.forEach(function (t) { if (t === 'Hs') conn(hList, hx, hs, 's'); if (t === 'Xp') conn(xList, xx, -hs, 'p'); if (t === 'Xs') conn(xList, xx, -hs, 's'); if (t === 'Xp' && l.name[0] === 'π') conn(xList, xx, -hs, 'p'); });
      } else src.forEach(function (t) { conn(ao.A, xA, 1, t); conn(ao.B, xB, -1, t); });
    });
    ctx.setLineDash([]);
    ao.A.forEach(function (o) { level(xA, Y(o.E), o.deg, o.e, '#9aa6cf', o.t, 22); });
    ao.B.forEach(function (o) { level(xB, Y(o.E), o.deg, o.e, '#9aa6cf', o.t, 22); });
    lv.forEach(function (l) { level(xM, Y(l.E), l.deg, l.e, l.type === 'b' ? '#51cf66' : l.type === 'a' ? '#ff6b6b' : '#ffd43b', l.name, 26); });
    ctx.font = 'bold 13px system-ui'; ctx.fillStyle = '#e6ebff';
    ctx.fillText(a, xA, 14); ctx.fillText(b, xB, 14);
    ctx.fillText(mol.formula.text, xM, 14);
    ctx.font = '11px system-ui'; ctx.fillStyle = '#9aa6cf';
    ctx.textAlign = 'right';
    ctx.fillText('Bağ derecesi = (bağlayıcı − karşı bağlayıcı) / 2 = ' + AOS.fmt(mol.bondOrder, 1), W - 6, H - 8);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#51cf66'; ctx.fillText('■ bağlayıcı', 6, H - 24);
    ctx.fillStyle = '#ff6b6b'; ctx.fillText('■ karşı bağlayıcı', 6, H - 38);
    if (sc.type === 'HX') { ctx.fillStyle = '#ffd43b'; ctx.fillText('■ bağ yapmayan', 6, H - 52); }
  }

  function drawBornHaber(ctx, W, H) {
    var bh = an.bornHaber;
    var steps = bh.steps;
    var levels = [0];
    var cur = 0;
    steps.forEach(function (s) { cur += s.v; levels.push(cur); });
    var final = bh.dHf;
    var all = levels.concat([final]);
    var mn = Math.min.apply(null, all), mx = Math.max.apply(null, all);
    var Y = function (v) { return 20 + (mx - v) / (mx - mn) * (H - 56); };
    var n = steps.length + 2, cw = (W - 30) / n;
    ctx.font = '10.5px system-ui';
    ctx.strokeStyle = 'rgba(255,255,255,.25)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(10, Y(0)); ctx.lineTo(W - 10, Y(0)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#9aa6cf'; ctx.textAlign = 'left'; ctx.fillText('elementler (0)', 12, Y(0) - 7);
    steps.forEach(function (s, i) {
      var x = 18 + (i + 0.5) * cw, y0 = Y(levels[i]), y1 = Y(levels[i + 1]);
      ctx.strokeStyle = s.v >= 0 ? '#ff8c42' : '#51cf66'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 5, y1 + (s.v >= 0 ? 7 : -7)); ctx.lineTo(x, y1); ctx.lineTo(x + 5, y1 + (s.v >= 0 ? 7 : -7)); ctx.stroke();
      ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.moveTo(x - cw * 0.4, y1); ctx.lineTo(x + cw * 0.6, y1); ctx.stroke();
      ctx.fillStyle = '#e6ebff'; ctx.textAlign = 'center';
      ctx.fillText((s.v >= 0 ? '+' : '') + Math.round(s.v), x, (y0 + y1) / 2 - 2);
      ctx.fillStyle = '#9aa6cf'; ctx.fillText(['Süblim.', 'İyonlaşma', 'Atomlaşma', 'E. ilgisi'][i] || '', x, H - 26);
    });
    var xU = 18 + (steps.length + 0.5) * cw;
    ctx.strokeStyle = '#ff6b9d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(xU, Y(levels[levels.length - 1])); ctx.lineTo(xU, Y(final)); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#ff6b9d'; ctx.textAlign = 'center';
    ctx.fillText('−U = −' + Math.round(bh.U), xU, (Y(levels[levels.length - 1]) + Y(final)) / 2);
    ctx.fillText('Örgü', xU, H - 26);
    var xF = 18 + (steps.length + 1.5) * cw;
    ctx.strokeStyle = '#5ce1e6'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(xF, Y(0)); ctx.lineTo(xF, Y(final)); ctx.stroke(); ctx.lineWidth = 1;
    ctx.fillStyle = '#5ce1e6'; ctx.fillText('ΔHf = ' + Math.round(final), xF, Y(final) + 12);
    ctx.fillText('Oluşum', xF, H - 26);
    ctx.fillStyle = '#9aa6cf'; ctx.fillText('kJ/mol · Hess yasası: ΔHf = ΔHsüb + ΣIE + ΔHatom + ΣEA − U', W / 2, H - 8);
  }

  // ---------------------------- BİLGİ PANELİ ----------------------------
  function kv(rows) {
    return '<table class="kv">' + rows.filter(Boolean).map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table>';
  }
  function KtoC(K) { return K == null ? '—' : AOS.fmt(K, 1) + ' K <span class="muted">(' + AOS.fmt(K - 273.15, 1) + ' °C)</span>'; }

  function renderInfo() {
    var h = '';
    var d = mol.data || {};
    if (mol.kind === 'ionic') return renderIonicInfo();
    // kimlik
    h += '<div class="card"><div class="ttl" style="font-size:22px;font-weight:700">' + mol.formula.html + '</div>' +
      '<div style="font-size:15px">' + (mol.name || '<span class="muted">Bilinen adı yok (varsayımsal / alışılmadık tür)</span>') + '</div>';
    var tags = [];
    tags.push(mol.charge ? '<span class="tag info">' + (mol.charge > 0 ? 'Katyon' : 'Anyon') + ' (' + (mol.charge > 0 ? '+' : '') + mol.charge + ')</span>' : '<span class="tag good">Nötr molekül</span>');
    if (an.unpaired) tags.push('<span class="tag warn">Radikal · ' + an.unpaired + ' eşleşmemiş e⁻</span>');
    tags.push(an.polar ? '<span class="tag info">Polar</span>' : '<span class="tag good">Apolar</span>');
    h += '<div style="margin-top:6px">' + tags.join(' ') + '</div>';
    h += '<div class="kpis"><div class="kpi"><div class="v">' + AOS.fmt(an.molarMass, 3) + '</div><div class="k">Molar kütle (g/mol)</div></div>' +
      '<div class="kpi"><div class="v">' + an.totalElectrons + '</div><div class="k">Toplam elektron</div></div>' +
      '<div class="kpi"><div class="v">' + an.valenceElectrons + '</div><div class="k">Değerlik elektronu</div></div></div>';
    h += '<div class="small">Kütlece bileşim: ' + an.composition.map(function (c) { return '<b>' + c.sym + '</b> %' + AOS.fmt(c.pct, 2); }).join(' · ') + '</div>';
    if (mol.atoms.some(function (a) { return a.A; })) h += '<div class="note">İzotop içeriyor: ' + mol.atoms.filter(function (a) { return a.A; }).map(function (a) { return M().isotopeLabel(a.sym, a.A); }).join(', ') + ' → molar kütle değişti.</div>';
    h += '</div>';

    // geometri
    h += '<details class="card" open><summary>Geometri (VSEPR) ve hibritleşme</summary>';
    if (mol.kind === 'vsepr') {
      var vs = mol.vsepr;
      h += kv([
        ['AXE gösterimi', '<b>' + vs.geom[1] + '</b> <span class="muted">(A: merkez, X: bağlı atom, E: ortaklanmamış çift)</span>'],
        ['Elektron bölgesi sayısı (sterik sayı)', vs.SN + (vs.single ? ' <span class="muted">(1 tek elektron dahil)</span>' : '')],
        ['Elektron geometrisi', vs.electronGeom],
        ['Molekül geometrisi', '<b>' + vs.geom[0] + '</b>'],
        ['Merkez atom hibritleşmesi', vs.hybrid],
        ['Merkez etrafındaki elektron', vs.lewis.centerElectrons + ' <span class="muted">(oktet: 8)</span>'],
        ['Bağ açısı', vs.X >= 2 ? AOS.fmt(vs.angle, 1) + '° ' + (mol.data && (mol.data.angle || mol.data.angles) ? '<span class="tag good">deneysel</span>' : '<span class="tag info">VSEPR tahmini</span>') : '—']
      ]);
      if (vs.E > 0 && vs.X >= 2 && vs.X + vs.E === 4) h += '<div class="explain">Ortaklanmamış çiftler çekirdeğe daha yakın ve daha geniş yer kaplar: itme sırası <b>OÇ–OÇ > OÇ–BÇ > BÇ–BÇ</b>. Bu yüzden açı ideal dörtyüzlü açıdan (109,5°) küçüktür (CH₄ 109,5° → NH₃ 106,7° → H₂O 104,5°).</div>';
    } else {
      h += '<div class="small muted">Çok merkezli molekül: her atomun geometrisi ayrı değerlendirilir (aşağıdaki atom tablosu).</div>';
    }
    // atom tablosu
    h += '<h4>Atomlar</h4><table class="grid"><tr><th>#</th><th>Atom</th><th>Biçimsel yük</th><th>OÇ</th><th>Hibrit</th><th>Yerel geometri</th></tr>' +
      an.atoms.map(function (a) {
        var fc = Math.abs(a.fc) < 0.01 ? '0' : (a.fc > 0 ? '+' : '') + AOS.fmt(a.fc, Math.abs(a.fc % 1) > 0.01 ? 2 : 0);
        return '<tr class="clickable' + (selected.indexOf(a.i) >= 0 ? ' hl' : '') + '" data-atom="' + a.i + '"><td>' + (a.i + 1) + '</td><td><b>' + a.label + '</b></td><td>' + fc + '</td><td>' + a.lp + (a.single ? ' +1e⁻' : '') + '</td><td>' + a.hybrid + '</td><td class="small">' + (a.neighbors >= 2 ? a.geom : '—') + '</td></tr>';
      }).join('') + '</table><div class="small muted">OÇ: ortaklanmamış elektron çifti. Satıra tıklayarak atomu seçin (çekirdek işlemleri için).</div>';
    h += '</details>';

    // bağlar
    h += '<details class="card" open><summary>Bağlar: uzunluk, derece, enerji</summary>';
    if (!an.bonds.length) h += '<div class="note warn">Bağ yok.</div>';
    else h += '<table class="grid"><tr><th>Bağ</th><th>Derece</th><th>Uzunluk</th><th>Enerji</th><th>Δχ</th><th>İyonik %</th><th>Tür</th></tr>' +
      dedupBonds(an.bonds).map(function (b) {
        var sym = { 1: '–', 2: '=', 3: '≡' }[b.order] || (b.order < 1 ? '⋯' : '⋯');
        return '<tr><td><b>' + b.a + sym + b.b + '</b>' + (b.count > 1 ? ' ×' + b.count : '') + '</td><td>' + AOS.fmt(b.order, b.order % 1 ? 2 : 0) + '</td><td>' + AOS.fmt(b.length, 1) + ' pm</td><td>' + (b.energy != null ? AOS.fmt(b.energy, 0) + (b.estimated ? '*' : '') : '—') + '</td><td>' + (b.dEN != null ? AOS.fmt(b.dEN, 2) : '—') + '</td><td>' + (b.ionic != null ? AOS.fmt(b.ionic, 0) : '—') + '</td><td class="small">' + b.type + '</td></tr>';
      }).join('') + '</table>';
    h += '<div class="small muted">Enerji: ' + (mol.kind === 'diatomic' ? 'bağ ayrışma enerjisi D₀ (kJ/mol)' : 'ortalama bağ entalpisi (kJ/mol, gaz fazı)') + '. * = tahmini/rezonans ara değeri. İyonik karakter: Pauling, %(1 − e<sup>−Δχ²/4</sup>).</div>';
    if (d.bde) h += '<div class="small">İlk bağın kırılma enerjisi (deneysel): <b>' + d.bde + ' kJ/mol</b> – ortalamadan farklıdır çünkü her bağ koptukça kalan parçanın elektronik yapısı değişir.</div>';
    var sig = 0, pi = 0; an.bonds.forEach(function (b) { sig += 1; pi += Math.max(0, b.order - 1); });
    h += '<div class="small" style="margin-top:4px">σ bağı: <b>' + sig + '</b> · π bağı: <b>' + AOS.fmt(pi, pi % 1 ? 2 : 0) + '</b></div>';
    if (mol.resonance || (mol.vsepr && mol.vsepr.lewis.resonance)) h += '<div class="note">Rezonans: π elektronları birden fazla atom üzerinde delokalizedir; bağ dereceleri kesirli ve bağlar eşit uzunluktadır.</div>';
    // açılar
    if (an.angles.length) {
      h += '<h4>Bağ açıları</h4><table class="grid"><tr><th>Açı</th><th>Değer</th><th>Adet</th></tr>' + an.angles.map(function (a) { return '<tr><td>' + a.label + '</td><td><b>' + AOS.fmt(a.value, 1) + '°</b></td><td>' + a.count + '</td></tr>'; }).join('') + '</table>';
    }
    h += '</details>';

    // MO
    if (mol.kind === 'diatomic') {
      h += '<details class="card" open><summary>Molekül orbital teorisi</summary>';
      h += kv([
        ['MO dizilimi', mol.scheme.type === 'ionic' ? 'İyonik model' : '<span class="mono">' + mol.configHtml + '</span>'],
        ['Bağ derecesi', '<b style="font-size:16px">' + AOS.fmt(mol.bondOrder, 1) + '</b>'],
        ['Eşleşmemiş elektron', mol.unpaired + ' → <b>' + mol.magnetic + '</b>'],
        ['Bağ uzunluğu', mol.r ? AOS.fmt(mol.r, 1) + ' pm ' + (mol.estimated ? '<span class="tag info">tahmini</span>' : '<span class="tag good">deneysel</span>') : '—'],
        ['Bağ ayrışma enerjisi D₀', mol.D0 != null ? AOS.fmt(mol.D0, 1) + ' kJ/mol = ' + AOS.fmt(mol.D0 / AOS.CONST.eV_kJmol, 2) + ' eV ' + (mol.estimated ? '<span class="tag info">tahmini</span>' : '') : '—'],
        mol.scheme.type === 'p' ? ['s–p karışımı', mol.scheme.mixing ? 'Var (π₂ₚ, σ₂ₚ\'nin altında – B₂, C₂, N₂ tipi)' : 'Yok (σ₂ₚ, π₂ₚ\'nin altında – O₂, F₂ tipi)'] : null
      ]);
      h += '<div class="explain">Elektron ekleyip çıkarmayı deneyin: <b>bağlayıcı</b> orbitalden elektron koparmak bağı zayıflatır (N₂ → N₂⁺), <b>karşı bağlayıcı</b> orbitalden koparmak güçlendirir (O₂ → O₂⁺: bağ derecesi 2 → 2,5, bağ 121 → 112 pm kısalır). O₂ → O₂⁻ (süperoksit) → O₂²⁻ (peroksit) serisinde bağ derecesi 2 → 1,5 → 1 düşer.</div>';
      if (mol.data && mol.data.note) h += '<div class="note">' + mol.data.note + '</div>';
      h += '</details>';
    }

    // polarite
    h += '<details class="card" open><summary>Polarite ve moleküller arası kuvvetler</summary>';
    h += kv([
      ['Dipol momenti', (an.dipoleExp != null ? '<b>' + AOS.fmt(an.dipoleExp, 2) + ' D</b> <span class="tag good">deneysel</span>' : '<b>≈ ' + AOS.fmt(an.dipole.mag, 2) + ' D</b> <span class="tag info">basit model</span>') + (mol.charge ? ' <span class="muted">(iyonlar için dipol orijine bağlıdır)</span>' : '')],
      ['Model dipolü (bağ dipolleri)', AOS.fmt(an.dipole.mag, 2) + ' D'],
      ['Polarite', an.polar ? '<b>Polar</b>' : '<b>Apolar</b>' + (an.bonds.some(function (b) { return b.dEN > 0.4; }) ? ' <span class="muted">(polar bağlar var ama simetri nedeniyle dipoller birbirini yok ediyor)</span>' : '')]
    ]);
    h += '<h4>Moleküller arası kuvvetler</h4><ul style="margin:4px 0 0 18px;padding:0">' + an.imf.map(function (f) { return '<li><b>' + f.name + '</b> – <span class="small">' + f.why + '</span></li>'; }).join('') + '</ul>';
    h += '<div class="small muted" style="margin-top:4px">Benzer çözer benzeri: polar maddeler suda, apolar maddeler apolar çözücülerde (hekzan, CCl₄) iyi çözünür.</div>';
    h += '</details>';

    // titreşim & izotop
    if (an.vib) {
      var vb = an.vib;
      h += '<details class="card" open><summary>Titreşimler ve izotop etkisi</summary>';
      h += '<table class="grid"><tr><th>Titreşim</th><th>Frekans (cm⁻¹)</th>' + (vb.shifted ? '<th>Normal izotop</th>' : '') + '</tr>' + vb.modes.map(function (m) { return '<tr><td>' + m.desc + '</td><td><b>' + AOS.fmt(m.freq, 0) + '</b></td>' + (vb.shifted ? '<td class="muted">' + AOS.fmt(m.base, 0) + '</td>' : '') + '</tr>'; }).join('') + '</table>';
      h += '<div class="small">Sıfır noktası enerjisi (ZPE ≈ ½Σhν): ' + AOS.fmt(vb.zpe_cm * AOS.CONST.cm1_eV * AOS.CONST.eV_kJmol, 1) + ' kJ/mol</div>';
      if (vb.shifted) {
        h += '<div class="note">İzotop değişimi: ν ∝ √(k/μ). Kuvvet sabiti k (elektronik yapı) aynı kalır, indirgenmiş kütle μ değişir → frekans ×' + AOS.fmt(vb.factor, 4) + (vb.exact ? '' : ' (çok atomlu molekülde ortalama indirgenmiş kütleyle yaklaşık)') + '.';
        if (mol.kind === 'diatomic' && mol.D0) {
          var dz = (vb.zpe0_cm - vb.zpe_cm) * AOS.CONST.cm1_eV * AOS.CONST.eV_kJmol;
          h += ' Ağır izotopun ZPE\'si daha düşük olduğu için bağ ayrışma enerjisi ~<b>' + AOS.fmt(dz, 1) + ' kJ/mol</b> ' + (dz >= 0 ? 'artar' : 'azalır') + ' (D₀ ≈ ' + AOS.fmt(mol.D0 + dz, 1) + ' kJ/mol). Bu "kinetik izotop etkisi"nin temelidir.';
        }
        h += '</div>';
      } else h += '<div class="small muted">İpucu: bir H atomunu seçip "+ nötron" ile döteryuma (D) çevirin – titreşim frekanslarının nasıl düştüğünü görün (H₂O → D₂O: 3657 → ~2660 cm⁻¹).</div>';
      h += '</details>';
    }

    // fiziksel & elektriksel
    h += '<details class="card" open><summary>Fiziksel ve elektriksel özellikler</summary>';
    var el = d.electrolyte;
    var elTxt = mol.charge ? 'İyon: çözeltide elektrik akımını taşır (elektrolit).' :
      el === 'strong' ? '<b>Kuvvetli elektrolit</b>: suda tamamen iyonlaşır → çözeltisi elektriği iyi iletir.' :
        el === 'weak' ? '<b>Zayıf elektrolit</b>: suda kısmen iyonlaşır → zayıf iletkenlik.' :
          (mol.key === 'H2O|0' ? 'Saf su çok zayıf iletkendir (öz-iyonlaşma: 10⁻⁷ M H₃O⁺); içindeki çözünmüş iyonlar iletkenliği sağlar.' :
            ['ClH|0', 'BrH|0', 'HI|0'].indexOf(mol.key) >= 0 ? '<b>Kuvvetli asit</b>: suda tamamen iyonlaşır → kuvvetli elektrolit.' :
              mol.key === 'FH|0' ? '<b>Zayıf asit</b> (güçlü H–F bağı ve H-bağları) → zayıf elektrolit.' :
                mol.key === 'H3N|0' ? '<b>Zayıf baz</b>: NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ → zayıf elektrolit.' :
                  'Moleküler madde: iyon ya da serbest elektron içermediğinden saf hali elektriği iletmez (yalıtkan / elektrolit olmayan).');
    h += kv([
      d.mp != null ? ['Erime noktası', KtoC(d.mp)] : null,
      d.bp != null ? ['Kaynama noktası', KtoC(d.bp)] : null,
      an.ie ? ['İyonlaşma enerjisi', AOS.fmt(an.ie, 2) + ' eV = ' + AOS.fmt(an.ie * AOS.CONST.eV_kJmol, 0) + ' kJ/mol'] : null,
      d.ea ? ['Elektron ilgisi', AOS.fmt(d.ea, 3) + ' eV'] : null,
      d.pKa != null ? ['pKa', AOS.fmt(d.pKa, 2) + ' <span class="muted">(' + (d.pKa < 0 ? 'kuvvetli asit' : d.pKa < 7 ? 'zayıf asit' : 'çok zayıf asit') + ')</span>'] : null,
      ['Elektriksel davranış', elTxt],
      d.uses ? ['Kullanım', d.uses] : null
    ]);
    if (mol.kind !== 'diatomic' && d.note) h += '<div class="note">' + d.note + '</div>';
    h += '</details>';

    if (mol.notes && mol.notes.length) h += '<div class="card"><h3>Notlar</h3>' + mol.notes.map(function (n) { return '<div class="note warn">' + n + '</div>'; }).join('') + '</div>';
    $('mol-info').innerHTML = h;
    $('mol-info').querySelectorAll('[data-atom]').forEach(function (r) { r.addEventListener('click', function () { toggleSelect(+r.dataset.atom); }); });
  }

  function dedupBonds(list) {
    var map = {}, out = [];
    list.forEach(function (b) {
      var k = [b.a, b.b].sort().join('|') + '|' + b.order + '|' + Math.round(b.length);
      if (map[k]) map[k].count++; else { map[k] = Object.assign({ count: 1 }, b); out.push(map[k]); }
    });
    return out;
  }

  function renderIonicInfo() {
    var d = mol.data, bh = an.bornHaber, th = an.theory;
    var h = '<div class="card"><div style="font-size:22px;font-weight:700">' + mol.formula.html + '</div><div style="font-size:15px">' + d.name + '</div>' +
      '<div style="margin-top:6px"><span class="tag info">İyonik kristal</span> <span class="tag good">' + d.cat + AOS.chargeSup(d.qc) + ' + ' + d.an + AOS.chargeSup(d.qa) + '</span></div>' +
      '<div class="kpis"><div class="kpi"><div class="v">' + AOS.fmt(an.molarMass, 2) + '</div><div class="k">Formül kütlesi (g/mol)</div></div>' +
      '<div class="kpi"><div class="v">' + Math.round(bh.U) + '</div><div class="k">Örgü enerjisi (kJ/mol)</div></div>' +
      '<div class="kpi"><div class="v">' + AOS.fmt(Math.abs(AOS.elSym(d.cat).en - AOS.elSym(d.an).en), 2) + '</div><div class="k">Δχ</div></div></div></div>';
    h += '<details class="card" open><summary>Born–Haber çevrimi (Hess yasası)</summary><table class="grid"><tr><th>Adım</th><th>kJ/mol</th></tr>' +
      bh.steps.map(function (s) { return '<tr><td>' + s.label + '</td><td>' + (s.v >= 0 ? '+' : '') + AOS.fmt(s.v, 1) + '</td></tr>'; }).join('') +
      '<tr><td>Standart oluşum entalpisi ΔH°f (deneysel)</td><td>' + AOS.fmt(d.dHf, 1) + '</td></tr>' +
      '<tr class="hl"><td><b>Örgü enerjisi U (hesaplanan)</b></td><td><b>' + AOS.fmt(bh.U, 0) + '</b></td></tr>' +
      '<tr><td>Literatür değeri</td><td>' + d.uLit + '</td></tr></table>' +
      '<div class="explain" style="margin-top:6px">İyonlaşma ve (O²⁻ için) ikinci elektron ilgisi enerji gerektirir; bu enerjiyi karşılayan, zıt yüklü iyonların kristal örgüde bir araya gelirken açığa çıkardığı büyük <b>örgü enerjisidir</b>. İyonik bağın "itici gücü" budur.</div></details>';
    if (th) {
      h += '<details class="card" open><summary>Kuramsal örgü enerjisi</summary>' + kv([
        ['İyon yarıçapları (Shannon)', d.cat + AOS.chargeSup(d.qc) + ': ' + th.rc + ' pm · ' + d.an + AOS.chargeSup(d.qa) + ': ' + th.ra + ' pm'],
        ['İyonlar arası uzaklık r₀', th.r0pm + ' pm'],
        ['Kapustinskii denklemi', AOS.fmt(th.kapustinskii, 0) + ' kJ/mol'],
        th.bornLande ? ['Born–Landé denklemi', AOS.fmt(th.bornLande, 0) + ' kJ/mol <span class="muted">(Madelung A = ' + th.madelung + ', Born üssü n ≈ ' + AOS.fmt(th.bornN, 1) + ')</span>'] : null
      ]) + '<div class="small muted">U ∝ |z⁺·z⁻| / (r⁺ + r⁻): yük büyüdükçe ve iyonlar küçüldükçe örgü enerjisi (ve erime noktası, sertlik) artar.</div></details>';
    }
    h += '<details class="card" open><summary>Özellikler</summary>' + kv([
      ['Kristal yapı', { rocksalt: 'Kaya tuzu (NaCl tipi), KS 6:6', cscl: 'Sezyum klorür tipi, KS 8:8', fluorite: 'Florit (CaF₂ tipi), KS 8:4' }[d.lattice] || 'Diğer'],
      ['Erime noktası', KtoC(d.mp)],
      ['Kaynama noktası', KtoC(d.bp)],
      ['Suda çözünürlük', d.sol == null ? 'Suyla tepkimeye girer' : AOS.fmt(d.sol, d.sol < 1 ? 4 : 1) + ' g / 100 mL'],
      ['Renk', d.color],
      d.hard ? ['Mohs sertliği', d.hard] : null,
      ['Elektriksel iletkenlik', 'Katı: <b>yalıtkan</b> (iyonlar örgüde sabit) · Erimiş ya da sulu çözelti: <b>iletken</b> (iyonlar hareketli)']
    ]) + '<div class="note">' + d.note + '</div><div class="explain">İyonik katılar sert ama kırılgandır: bir katman kaydığında aynı yüklü iyonlar karşı karşıya gelir ve iterek kristali kırar.</div></details>';
    $('mol-info').innerHTML = h;
  }

  // ---------------------------- seçim ----------------------------
  function toggleSelect(i) {
    var k = selected.indexOf(i);
    if (k >= 0) selected.splice(k, 1); else { selected.push(i); if (selected.length > 4) selected.shift(); }
    render(false);
  }
  function measureText() {
    var P = selected.map(function (i) { return mol.atoms[i].pos; });
    var L = selected.map(function (i) { return M().isotopeLabel(mol.atoms[i].sym, mol.atoms[i].A) + (i + 1); });
    if (selected.length === 1) return 'Seçili: ' + L[0];
    if (selected.length === 2) return L.join('–') + ' uzaklık: <b>' + AOS.fmt(AOS.Vec.len(AOS.Vec.sub(P[0], P[1])), 1) + ' pm</b>';
    if (selected.length === 3) return L.join('–') + ' açısı: <b>' + AOS.fmt(AOS.Vec.angleDeg(P[0], P[1], P[2]), 1) + '°</b>';
    if (selected.length === 4) return L.join('–') + ' dihedral: <b>' + AOS.fmt(AOS.Vec.dihedralDeg(P[0], P[1], P[2], P[3]), 1) + '°</b>';
    return '';
  }

  function render(fit) {
    $('mol-title').innerHTML = mol.formula.html + (mol.name ? ' — ' + mol.name : '');
    $('m-charge').textContent = (mol.charge > 0 ? '+' : '') + mol.charge;
    $('mol-measure').innerHTML = mol.kind === 'ionic' ? '' : measureText();
    var sel = selected.length ? selected[selected.length - 1] : null;
    $('m-selinfo').textContent = sel != null ? '(seçili: ' + M().isotopeLabel(mol.atoms[sel].sym, mol.atoms[sel].A) + (sel + 1) + ')' : '(3B\'de atoma tıklayın)';
    var isIonic = mol.kind === 'ionic';
    ['m-e-minus', 'm-e-plus', 'm-h-minus', 'm-h-plus', 'm-p-minus', 'm-p-plus', 'm-n-minus', 'm-n-plus'].forEach(function (id) { $(id).disabled = isIonic; });
    draw3D(fit);
    drawLewis();
    drawMO();
    renderInfo();
  }

  // ---------------------------- araçlar ----------------------------
  function bondPredictor() {
    var a = AOS.elSym($('bp-a').value), b = AOS.elSym($('bp-b').value);
    if (!a || !b) return;
    var out = '';
    var metal = function (e) { return ['alkali', 'alkaline-earth', 'transition', 'post-transition', 'lanthanide', 'actinide'].indexOf(e.cat) >= 0; };
    if (a.cat === 'noble-gas' || b.cat === 'noble-gas') {
      out = '<div class="note">Soy gazlar normal koşullarda bağ yapmaz' + ((a.sym === 'Xe' || b.sym === 'Xe') && (a.sym === 'F' || b.sym === 'F' || a.sym === 'O' || b.sym === 'O') ? ' – ancak Xe, F ve O ile bileşik oluşturabilir (XeF₂, XeF₄, XeO₃).' : '.') + '</div>';
      $('bp-out').innerHTML = out; return;
    }
    var dEN = (a.en != null && b.en != null) ? Math.abs(a.en - b.en) : null;
    var ionic = dEN != null ? 100 * (1 - Math.exp(-dEN * dEN / 4)) : null;
    var type, expl;
    if (metal(a) && metal(b)) { type = 'Metalik bağ (alaşım)'; expl = 'İki metal de değerlik elektronlarını ortak bir "elektron denizine" verir. Sonuç bir alaşım ya da metaller arası bileşiktir; iletkendir.'; }
    else if (dEN != null && dEN >= 1.7 && (metal(a) || metal(b))) { type = 'İyonik bağ'; expl = 'Metal elektron verir, ametal alır; zıt yüklü iyonlar kristal örgü oluşturur. Yüksek erime noktası, kırılgan, eriyik/çözelti halinde iletken.'; }
    else if (dEN != null && dEN < 0.4) { type = 'Apolar kovalent bağ'; expl = 'Elektronlar neredeyse eşit paylaşılır.'; }
    else { type = 'Polar kovalent bağ'; expl = 'Elektronlar paylaşılır ama daha elektronegatif atoma doğru kayar (δ−).'; }
    if (a.sym === b.sym) {
      if (metal(a)) { type = 'Metalik bağ'; expl = 'Saf metal: elektron denizi modeli.'; }
      else if (a.sym === 'C' || a.sym === 'Si' || a.sym === 'Ge' || a.sym === 'B') { type = 'Kovalent ağ (örgü) yapı'; expl = 'Her atom komşularına kovalent bağlanarak dev bir ağ oluşturur (elmas, grafit, silisyum).'; }
    }
    var lo = a.en != null && b.en != null ? (a.en < b.en ? a : b) : a, hi = lo === a ? b : a;
    var cq = (lo.ox || []).filter(function (x) { return x > 0; })[0], aq = (hi.ox || []).filter(function (x) { return x < 0; })[0];
    var formula = '—';
    if (a.sym === b.sym) formula = metal(a) ? a.sym + ' (metal)' : (['H', 'N', 'O', 'F', 'Cl', 'Br', 'I'].indexOf(a.sym) >= 0 ? a.sym + '₂' : a.sym + ' (katı)');
    else if (cq && aq) { var g = (function gcd(x, y) { return y ? gcd(y, x % y) : x; })(cq, -aq); var nc = -aq / g, na = cq / g; formula = lo.sym + (nc > 1 ? AOS.sub(nc) : '') + hi.sym + (na > 1 ? AOS.sub(na) : ''); }
    var Lb = AOS.bondLengthEstimate(a.sym, b.sym, 1);
    var be = AOS.bondEnthalpy(a.sym, b.sym, 1);
    out += '<div style="font-size:15px"><b>' + type + '</b></div>';
    out += kv([
      ['Elektronegatiflikler', a.sym + ': ' + (a.en != null ? AOS.fmt(a.en, 2) : '—') + ' · ' + b.sym + ': ' + (b.en != null ? AOS.fmt(b.en, 2) : '—')],
      ['Δχ', dEN != null ? AOS.fmt(dEN, 2) : '—'],
      ['İyonik karakter (Pauling)', ionic != null ? '%' + AOS.fmt(ionic, 0) : '—'],
      ['Olası formül', '<b>' + formula + '</b>' + (cq && aq && a.sym !== b.sym ? ' <span class="muted">(' + lo.sym + AOS.chargeSup(cq) + ', ' + hi.sym + AOS.chargeSup(aq) + ')</span>' : '')],
      ['Tekli bağ uzunluğu (tahmini)', AOS.fmt(Lb, 0) + ' pm <span class="muted">(kovalent yarıçaplar toplamı)</span>'],
      ['Bağ enerjisi', be.value != null ? AOS.fmt(be.value, 0) + ' kJ/mol' + (be.estimated ? ' <span class="muted">(Pauling denklemi)</span>' : ' <span class="muted">(ortalama tablo değeri)</span>') : '—'],
      ['Polarite yönü', dEN ? 'δ+ ' + lo.sym + ' → δ− ' + hi.sym : '—']
    ]);
    out += '<div class="explain">' + expl + '</div>';
    // Δχ ölçeği
    out += '<div style="margin-top:6px;height:10px;border-radius:5px;background:linear-gradient(90deg,#51cf66 0%,#ffd43b 12%,#ff922b 50%,#ff6b6b 100%);position:relative"><div style="position:absolute;left:' + Math.min(100, (dEN || 0) / 3.3 * 100) + '%;top:-4px;width:3px;height:18px;background:#fff"></div></div><div class="small muted row" style="justify-content:space-between"><span>0 apolar</span><span>0,4</span><span>1,7 iyonik</span><span>3,3</span></div>';
    $('bp-out').innerHTML = out;
  }

  function reactionView() {
    var rx = AOS.REACTIONS.filter(function (r) { return r.id === $('rx-sel').value; })[0];
    if (!rx) return;
    var r = M().reactionEnthalpy(rx);
    function side(sd) {
      return sd.rows.map(function (row) {
        return '<div class="small"><b>' + (row.coef > 1 ? row.coef + ' ' : '') + row.formula.html + '</b>: ' + Object.keys(row.desc).map(function (k) { return row.desc[k].n + '×(' + k + ' ' + Math.round(row.desc[k].e) + ')'; }).join(' + ') + ' = ' + Math.round(row.sum) + (row.coef > 1 ? ' × ' + row.coef : '') + '</div>';
      }).join('');
    }
    var lhs = rx.left.map(function (x) { var m = AOS.MOLECULES.filter(function (q) { return q.id === x[1]; })[0]; return (x[0] > 1 ? x[0] : '') + M().build(M().stateFromDef(m.def)).formula.html; }).join(' + ');
    var rhs = rx.right.map(function (x) { var m = AOS.MOLECULES.filter(function (q) { return q.id === x[1]; })[0]; return (x[0] > 1 ? x[0] : '') + M().build(M().stateFromDef(m.def)).formula.html; }).join(' + ');
    var err = r.dH - r.exp;
    $('rx-out').innerHTML = '<div style="font-size:15px;margin-bottom:6px">' + lhs + ' → ' + rhs + '</div>' +
      '<h4>Kırılan bağlar (+' + Math.round(r.left.total) + ' kJ)</h4>' + side(r.left) +
      '<h4>Oluşan bağlar (−' + Math.round(r.right.total) + ' kJ)</h4>' + side(r.right) +
      '<div class="kpis" style="margin-top:8px"><div class="kpi"><div class="v">' + Math.round(r.dH) + '</div><div class="k">ΔH (bağ enerjileri)</div></div><div class="kpi"><div class="v">' + r.exp + '</div><div class="k">ΔH deneysel</div></div><div class="kpi"><div class="v">' + (err > 0 ? '+' : '') + Math.round(err) + '</div><div class="k">fark</div></div></div>' +
      '<div class="explain">ΔH ≈ Σ(kırılan bağ enerjileri) − Σ(oluşan bağ enerjileri). ' + (r.dH < 0 ? '<b>Ekzotermik</b>: oluşan bağlar daha güçlü, enerji açığa çıkar.' : '<b>Endotermik</b>.') + ' Fark, ortalama bağ entalpilerinin moleküle özgü olmamasından kaynaklanır.</div>';
  }

  // ---------------------------- başlatma ----------------------------
  function init() {
    // liste
    function renderList(filter) {
      var f = (filter || '').toLocaleLowerCase('tr');
      var html = '';
      AOS.MOLECULE_CATEGORIES.forEach(function (c) {
        var items = AOS.MOLECULES.filter(function (m) { return m.cat === c[0]; }).map(function (m) {
          var built = M().build(M().stateFromDef(m.def));
          return { m: m, f: built.formula, name: built.name || '' };
        }).filter(function (x) { return !f || x.name.toLocaleLowerCase('tr').indexOf(f) >= 0 || x.f.text.toLowerCase().indexOf(f) >= 0 || x.m.id.toLowerCase().indexOf(f) >= 0; });
        if (!items.length) return;
        html += '<div class="cat">' + c[1] + '</div>' + items.map(function (x) { return '<button class="btn' + (x.m.id === curId ? ' on' : '') + '" data-id="' + x.m.id + '" title="' + AOS.esc(x.name) + '">' + (x.m.label || x.f.html) + '</button>'; }).join('');
      });
      $('mol-list').innerHTML = html || '<div class="muted small">Sonuç yok.</div>';
      $('mol-list').querySelectorAll('.btn').forEach(function (b) { b.addEventListener('click', function () { load(b.dataset.id); log('Yüklendi: <b>' + mol.formula.html + '</b> ' + (mol.name || '')); }); });
    }
    renderList('');
    $('mol-search').addEventListener('input', function () { renderList(this.value); });

    $('m-e-plus').addEventListener('click', function () { apply(M().addElectron(state, 1)); });
    $('m-e-minus').addEventListener('click', function () { apply(M().addElectron(state, -1)); });
    $('m-h-plus').addEventListener('click', function () { apply(M().protonate(state)); });
    $('m-h-minus').addEventListener('click', function () { apply(M().deprotonate(state)); });
    function nuc(dp, dn) {
      var sel = selected.length ? selected[selected.length - 1] : null;
      if (sel == null) return log('⚠ Önce bir atom seçin (3B görünümde atoma ya da atom tablosundaki satıra tıklayın).', 'warn');
      var res = M().changeNucleus(state, sel, dp, dn);
      apply(res);
    }
    $('m-p-plus').addEventListener('click', function () { nuc(1, 0); });
    $('m-p-minus').addEventListener('click', function () { nuc(-1, 0); });
    $('m-n-plus').addEventListener('click', function () { nuc(0, 1); });
    $('m-n-minus').addEventListener('click', function () { nuc(0, -1); });
    $('m-reset').addEventListener('click', function () { load(curId); log('Orijinal moleküle dönüldü.'); });
    ['mv-labels', 'mv-lp', 'mv-angles', 'mv-lengths', 'mv-dipole', 'mv-charges', 'mv-fill'].forEach(function (id) { $(id).addEventListener('change', function () { render(false); }); });
    $('mv-rotate').addEventListener('change', function () { if (viewer) viewer.autoRotate = this.checked; });

    viewer = new AOS.Viewer3D($('mol-viewer'), $('mol-overlay'));
    if (viewer.ok) {
      viewer.onClick(function (e) {
        var hit = viewer.pick(e, atomMeshes);
        if (hit) toggleSelect(hit.userData.idx);
        else if (selected.length) { selected = []; render(false); }
      });
    }
    // bağ tahmincisi
    AOS.initElements();
    var opts = AOS.ELEMENTS.slice(0, 86).map(function (e) { return '<option value="' + e.sym + '">' + e.sym + ' – ' + e.name + '</option>'; }).join('');
    $('bp-a').innerHTML = opts; $('bp-b').innerHTML = opts;
    $('bp-a').value = 'Na'; $('bp-b').value = 'Cl';
    $('bp-a').addEventListener('change', bondPredictor); $('bp-b').addEventListener('change', bondPredictor);
    bondPredictor();
    $('rx-sel').innerHTML = AOS.REACTIONS.map(function (r) { return '<option value="' + r.id + '">' + r.name + '</option>'; }).join('');
    $('rx-sel').addEventListener('change', reactionView);
    reactionView();
    load('H2O');
    log('Bir molekül seçin. Elektron ekle/çıkar → moleküler iyon; H⁺ ekle/çıkar → asit–baz; atom seçip proton/nötron değiştir → dönüşüm/izotop.', 'good');
  }

  AOS.MoleculeTab = { init: init, refresh: function () { if (mol) render(false); }, load: load };
})(typeof window !== 'undefined' ? window : globalThis);
