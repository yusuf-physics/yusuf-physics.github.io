/* Hidrojen benzeri dalga fonksiyonları: radyal kısım, reel küresel harmonikler, Monte Carlo örnekleme */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  function factorial(n) { var f = 1; for (var i = 2; i <= n; i++) f *= i; return f; }

  /** Genelleştirilmiş Laguerre polinomu L_k^α(x) */
  function laguerre(k, alpha, x) {
    if (k === 0) return 1;
    var L0 = 1, L1 = 1 + alpha - x;
    for (var i = 1; i < k; i++) {
      var L2 = ((2 * i + 1 + alpha - x) * L1 - (i + alpha) * L0) / (i + 1);
      L0 = L1; L1 = L2;
    }
    return L1;
  }

  /** Radyal dalga fonksiyonu R_nl(r), r Bohr yarıçapı (a₀) biriminde, Z etkin yük */
  function radial(n, l, Z, r) {
    var rho = 2 * Z * r / n;
    var norm = Math.sqrt(Math.pow(2 * Z / n, 3) * factorial(n - l - 1) / (2 * n * factorial(n + l)));
    return norm * Math.pow(rho, l) * Math.exp(-rho / 2) * laguerre(n - l - 1, 2 * l + 1, rho);
  }

  /** İlişkili Legendre P_l^m(x), m ≥ 0 (Condon–Shortley fazı olmadan) */
  function legendre(l, m, x) {
    var pmm = 1;
    if (m > 0) {
      var s = Math.sqrt(Math.max(0, (1 - x) * (1 + x))), f = 1;
      for (var i = 1; i <= m; i++) { pmm *= f * s; f += 2; }
    }
    if (l === m) return pmm;
    var pmmp1 = x * (2 * m + 1) * pmm;
    if (l === m + 1) return pmmp1;
    var pll = 0;
    for (var ll = m + 2; ll <= l; ll++) {
      pll = (x * (2 * ll - 1) * pmmp1 - (ll + m - 1) * pmm) / (ll - m);
      pmm = pmmp1; pmmp1 = pll;
    }
    return pll;
  }

  /** Reel küresel harmonik Y_lm(θ, φ) */
  function realY(l, m, theta, phi) {
    var am = Math.abs(m);
    var K = Math.sqrt((2 * l + 1) / (4 * Math.PI) * factorial(l - am) / factorial(l + am));
    var P = legendre(l, am, Math.cos(theta));
    if (m === 0) return K * P;
    if (m > 0) return Math.SQRT2 * K * Math.cos(m * phi) * P;
    return Math.SQRT2 * K * Math.sin(am * phi) * P;
  }

  /** Kartezyen noktada ψ (fizik konvansiyonu: z kutup ekseni) */
  function psi(n, l, m, Z, x, y, z) {
    var r = Math.sqrt(x * x + y * y + z * z);
    if (r < 1e-12) r = 1e-12;
    var theta = Math.acos(AOS.clamp(z / r, -1, 1));
    var phi = Math.atan2(y, x);
    return radial(n, l, Z, r) * realY(l, m, theta, phi);
  }

  var ORBITAL_NAMES = {
    0: { 0: 's' },
    1: { 1: 'pₓ', '-1': 'p_y', 0: 'p_z' },
    2: { 0: 'd_z²', 1: 'd_xz', '-1': 'd_yz', 2: 'd_x²−y²', '-2': 'd_xy' },
    3: { 0: 'f_z³', 1: 'f_xz²', '-1': 'f_yz²', 2: 'f_z(x²−y²)', '-2': 'f_xyz', 3: 'f_x(x²−3y²)', '-3': 'f_y(3x²−y²)' }
  };
  function orbitalName(n, l, m) {
    var t = ORBITAL_NAMES[l];
    if (t && t[m] !== undefined) return n + t[m].replace('_', '');
    return n + (AOS.Electron ? AOS.Electron.L_LETTER[l] : 'l' + l) + '(m=' + m + ')';
  }
  function orbitalNameHtml(n, l, m) {
    var t = ORBITAL_NAMES[l];
    if (t && t[m] !== undefined) {
      var s = t[m];
      var i = s.indexOf('_');
      if (i >= 0) return n + s.slice(0, i) + '<sub>' + s.slice(i + 1) + '</sub>';
      if (s.length > 1) return n + s[0] + '<sub>' + s.slice(1).replace('ₓ', 'x') + '</sub>';
      return n + s;
    }
    return n + AOS.Electron.L_LETTER[l] + '<sub>m=' + m + '</sub>';
  }

  /** Radyal dağılımın %99.9'unu içeren yarıçap */
  function radialExtent(n, l, Z) {
    var rmax = (3 * n * n + 10 * n) / Math.max(Z, 0.3);
    var steps = 1500, dr = rmax / steps, cum = 0, tot = 0, vals = [];
    for (var i = 0; i <= steps; i++) {
      var r = i * dr, R = radial(n, l, Z, r), p = r * r * R * R;
      vals.push(p); tot += p;
    }
    for (var j = 0; j <= steps; j++) { cum += vals[j]; if (cum / tot > 0.999) return j * dr; }
    return rmax;
  }

  /** Radyal olasılık dağılımı P(r) = r²R² için grafik verisi */
  function radialDistribution(n, l, Z, rmax, steps) {
    steps = steps || 400;
    var out = [];
    for (var i = 0; i <= steps; i++) {
      var r = rmax * i / steps, R = radial(n, l, Z, r);
      out.push({ r: r, P: r * r * R * R, R: R });
    }
    return out;
  }

  function rng(seed) {
    var s = seed >>> 0 || 1;
    return function () { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 1e9) / 1e9; };
  }

  /**
   * |ψ|² olasılık yoğunluğundan Monte Carlo örnekleme.
   * Radyal kısım ters CDF ile, açısal kısım reddetme yöntemiyle örneklenir.
   * Dönüş: { pos: Float32Array(3N), sign: Int8Array(N), extent }
   */
  function sampleOrbital(n, l, m, Z, count, seed) {
    var rand = rng(seed || (n * 1000 + l * 100 + (m + 10) * 7 + 13));
    var rmax = radialExtent(n, l, Z) * 1.05;
    var steps = 2000, cdf = new Float64Array(steps + 1), tot = 0;
    for (var i = 0; i <= steps; i++) {
      var r = rmax * i / steps, R = radial(n, l, Z, r);
      tot += r * r * R * R; cdf[i] = tot;
    }
    for (i = 0; i <= steps; i++) cdf[i] /= tot;
    // açısal maksimum
    var ymax = 0;
    for (var a = 0; a <= 90; a++) for (var b = 0; b < 180; b++) {
      var y = realY(l, m, Math.PI * a / 90, 2 * Math.PI * b / 180);
      if (y * y > ymax) ymax = y * y;
    }
    ymax *= 1.05;
    var pos = new Float32Array(count * 3), sign = new Int8Array(count);
    var k = 0, guard = 0;
    while (k < count && guard < count * 200) {
      guard++;
      var ct = 2 * rand() - 1, ph = 2 * Math.PI * rand();
      var th = Math.acos(ct);
      var Y = realY(l, m, th, ph);
      if (rand() * ymax > Y * Y) continue;
      // radyal ters CDF (ikili arama)
      var u = rand(), lo = 0, hi = steps;
      while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (cdf[mid] < u) lo = mid; else hi = mid; }
      var rr = rmax * (lo + (u - cdf[lo]) / Math.max(cdf[hi] - cdf[lo], 1e-12)) / steps;
      var st = Math.sin(th);
      var x = rr * st * Math.cos(ph), yy = rr * st * Math.sin(ph), z = rr * ct;
      // Three.js'de y yukarı: fizik z → three y
      pos[3 * k] = x; pos[3 * k + 1] = z; pos[3 * k + 2] = yy;
      var R = radial(n, l, Z, rr);
      sign[k] = (R * Y >= 0) ? 1 : -1;
      k++;
    }
    return { pos: pos.subarray(0, k * 3), sign: sign.subarray(0, k), count: k, extent: rmax };
  }

  /** xz düzleminde ψ kesiti (ızgara) */
  function sliceGrid(n, l, m, Z, half, res, plane) {
    var g = new Float32Array(res * res), maxAbs = 0;
    for (var j = 0; j < res; j++) {
      for (var i = 0; i < res; i++) {
        var u = -half + 2 * half * (i + 0.5) / res, v = half - 2 * half * (j + 0.5) / res;
        var val = plane === 'xy' ? psi(n, l, m, Z, u, v, 0) : psi(n, l, m, Z, u, 0, v);
        g[j * res + i] = val;
        if (Math.abs(val) > maxAbs) maxAbs = Math.abs(val);
      }
    }
    return { grid: g, max: maxAbs, res: res, half: half };
  }

  /** Beklenen yarıçap <r> (hidrojen benzeri, a₀) */
  function meanRadius(n, l, Z) { return (3 * n * n - l * (l + 1)) / (2 * Z); }
  /** En olası yarıçap (sayısal) */
  function mostProbableRadius(n, l, Z) {
    var rmax = radialExtent(n, l, Z), best = 0, br = 0;
    for (var i = 1; i <= 2000; i++) {
      var r = rmax * i / 2000, R = radial(n, l, Z, r), p = r * r * R * R;
      if (p > best) { best = p; br = r; }
    }
    return br;
  }

  AOS.Orbitals = {
    radial: radial, realY: realY, psi: psi, legendre: legendre, laguerre: laguerre,
    sampleOrbital: sampleOrbital, sliceGrid: sliceGrid, radialDistribution: radialDistribution,
    radialExtent: radialExtent, meanRadius: meanRadius, mostProbableRadius: mostProbableRadius,
    orbitalName: orbitalName, orbitalNameHtml: orbitalNameHtml
  };
})(typeof window !== 'undefined' ? window : globalThis);
