/* Eriyen Zaman — sitenin arka planı.
 * Yukarıdan aşağı yavaşça akan zaman çizelgeleri: üstte dümdüz ve keskin,
 * aşağı indikçe ısınıp yumuşuyor, sarkıyor, çentiklerinden damlalar kopuyor,
 * yazıları aşağı doğru uzayıp eriyor; en altta da kaybolup yukarıda yeniden doğuyor.
 * Hareket azaltma tercihinde tek bir durağan kare çizer. */
(function () {
  var canvas = document.querySelector('.time-bg');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  if (!ctx) return;

  var root = document.documentElement;
  var reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var darkMQ = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : { matches: false };
  var en = (root.getAttribute('lang') || 'tr').toLowerCase().indexOf('en') === 0;

  var LABELS = en
    ? ['13.8 Gyr', '4.54 Gyr', '66 Myr', '300 kyr', '9600 BCE', '3200 BCE', '585 BCE', '1054', '1543', '1610', '1687',
       '1781', '1859', '1905', '1915', '1927', '1964', '1998', '2015', 'now', 't = 0', 'τ', 'Δt', 'dτ']
    : ['13,8 milyar yıl', '4,54 milyar yıl', '66 milyon yıl', '300 bin yıl', 'MÖ 9600', 'MÖ 3200', 'MÖ 585', '1054',
       '1543', '1610', '1687', '1781', '1859', '1905', '1915', '1927', '1964', '1998', '2015', 'şimdi', 't = 0', 'τ', 'Δt', 'dτ'];

  var W = 0, H = 0, DPR = 1, small = false;
  var GAP = 96, TICK = 44, SPEED = 7, SAG = 40, DRIP = 46, BASE = 0.16;
  var rows = [], drops = [];
  var ink = '#1b1d21', warm = '#a3621f', dark = false;
  var raf = 0, last = 0, running = false;

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }

  function readColors() {
    var cs = getComputedStyle(root);
    var t = cs.getPropertyValue('--text').trim();
    var bg = cs.getPropertyValue('--bg').trim();
    if (t) ink = t;
    var mm = /^#([0-9a-f]{6})$/i.exec(bg);
    if (mm) {
      var n = parseInt(mm[1], 16);
      dark = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 128;
    } else {
      dark = darkMQ.matches;
    }
    warm = dark ? '#d29a56' : '#a3621f';
    BASE = dark ? 0.15 : 0.17;
  }

  function makeRow(y) {
    var n = small ? 1 + (Math.random() < 0.5 ? 1 : 0) : 2 + Math.floor(Math.random() * 3);
    var hot = [];
    for (var i = 0; i < n; i++) {
      hot.push({ x: rnd(0.04, 0.96) * W, w: rnd(50, 140), s: rnd(0.45, 1), rate: rnd(0.07, 0.22), acc: Math.random() });
    }
    return {
      y: y, phase: rnd(0, TICK), seed: rnd(0, 6.283), hot: hot,
      label: Math.floor(Math.random() * LABELS.length), every: 3 + Math.floor(Math.random() * 2)
    };
  }

  function resize() {
    var w = canvas.clientWidth || window.innerWidth;
    var h = canvas.clientHeight || window.innerHeight;
    DPR = Math.min(window.devicePixelRatio || 1, 1.5);
    small = w < 760;
    GAP = small ? 78 : 96;
    TICK = small ? 38 : 44;
    SAG = clamp(h * 0.07, 26, 70);
    DRIP = clamp(h * 0.085, 32, 80);
    canvas.width = Math.round(w * DPR);
    canvas.height = Math.round(h * DPR);
    var first = !W;
    W = w; H = h;
    if (first) {
      rows = [];
      for (var y = -GAP * 0.5; y < H + GAP; y += GAP) rows.push(makeRow(y));
    } else {
      while (rows.length && rows[0].y > -GAP * 0.5) rows.unshift(makeRow(rows[0].y - GAP));
    }
  }

  function melt(y) { return smooth(H * 0.02, H * 0.9, y); }
  function fade(y) { return smooth(-30, 70, y) * (1 - smooth(H * 0.84, H * 1.02, y)); }

  function heat(r, x, widen) {
    var s = 0;
    for (var i = 0; i < r.hot.length; i++) {
      var h = r.hot[i], d = (x - h.x) / (h.w * widen);
      s += h.s * Math.exp(-d * d);
    }
    return s;
  }
  function sag(r, x, m) { return m * m * SAG * heat(r, x, 1) + m * 3 * Math.sin(x * 0.004 + r.seed); }
  function dripFactor(r, x) {
    var best = 0, bi = -1;
    for (var i = 0; i < r.hot.length; i++) {
      var h = r.hot[i], d = (x - h.x) / (h.w * 0.42);
      var v = h.s * Math.exp(-d * d) * (0.3 + 0.7 * h.acc);
      if (v > best) { best = v; bi = i; }
    }
    return best;
  }

  function step(dt) {
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      r.y += SPEED * dt;
      var m = melt(r.y);
      for (var j = 0; j < r.hot.length; j++) {
        var h = r.hot[j];
        h.acc += dt * h.rate * m * m;
        if (h.acc >= 1) {
          h.acc = 0.15;
          if (m > 0.35 && drops.length < 70 && fade(r.y) > 0.2) {
            var tx = r.phase + Math.round((h.x - r.phase) / TICK) * TICK;
            var base = r.y + sag(r, tx, m) + 9 + m * m * DRIP * h.s;
            drops.push({ x: tx, y: base, vy: 0, life: 3.5, a: fade(r.y) });
          }
        }
      }
    }
    while (rows.length && rows[rows.length - 1].y > H * 1.04) rows.pop();
    while (!rows.length || rows[0].y > -GAP * 0.5) rows.unshift(makeRow((rows.length ? rows[0].y : -GAP * 0.5) - GAP));
    for (var k = drops.length - 1; k >= 0; k--) {
      var d = drops[k];
      d.vy += 150 * dt; d.y += d.vy * dt; d.life -= dt;
      if (d.life <= 0 || d.y > H + 10) drops.splice(k, 1);
    }
  }

  function draw() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, W, H);
    ctx.lineCap = 'round';
    ctx.font = '500 11px Inter, system-ui, -apple-system, "Segoe UI", sans-serif';
    ctx.textBaseline = 'top';

    for (var i = 0; i < rows.length; i++) {
      var r = rows[i], m = melt(r.y), a = fade(r.y) * BASE;
      if (a < 0.003) continue;

      // çizgi
      ctx.globalAlpha = a;
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (var x = -8; x <= W + 8; x += 6) {
        var yy = r.y + sag(r, x, m);
        if (x === -8) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
      }
      ctx.stroke();

      // çentikler ve damlalar
      var idx = 0;
      for (var tx = r.phase; tx < W + TICK; tx += TICK, idx++) {
        var base = r.y + sag(r, tx, m);
        var major = (idx % r.every) === 0;
        var df = dripFactor(r, tx);
        var drip = m * m * DRIP * df;
        var tick = major ? 9 : 5, len = tick + drip;
        ctx.globalAlpha = a;
        ctx.strokeStyle = ink;
        ctx.lineWidth = major ? 1.1 : 0.9;
        ctx.beginPath(); ctx.moveTo(tx, base); ctx.lineTo(tx, base + tick); ctx.stroke();
        if (drip > 3) {
          // erimiş çentik: aşağı doğru kalınlaşan sıcak bir damla
          var rad = 1.1 + Math.min(2.6, drip / 20);
          ctx.globalAlpha = a * 1.25;
          ctx.strokeStyle = warm;
          ctx.lineWidth = 0.9 + rad * 0.35;
          ctx.beginPath(); ctx.moveTo(tx, base + tick * 0.5); ctx.lineTo(tx, base + len); ctx.stroke();
          ctx.globalAlpha = a * 1.6;
          ctx.fillStyle = warm;
          ctx.beginPath(); ctx.ellipse(tx, base + len + rad * 0.7, rad, rad * 1.4, 0, 0, 6.2832); ctx.fill();
        }
        if (major) {
          var lab = LABELS[(r.label + Math.floor(idx / r.every)) % LABELS.length];
          var hh = heat(r, tx, 1.3);
          var stretch = 1 + 2.4 * m * m * clamp(0.25 + 0.75 * hh, 0, 1.2);
          ctx.save();
          ctx.globalAlpha = a * (1.15 - 0.6 * m);
          ctx.fillStyle = ink;
          ctx.translate(tx + 4, base + 12);
          ctx.scale(1, stretch);
          ctx.fillText(lab, 0, 0);
          ctx.restore();
        }
      }
    }

    // kopan damlalar
    ctx.fillStyle = warm;
    for (var k = 0; k < drops.length; k++) {
      var d = drops[k];
      ctx.globalAlpha = BASE * 2.2 * d.a * Math.min(1, d.life / 1.2);
      ctx.beginPath(); ctx.ellipse(d.x, d.y, 2, 2.8 + Math.min(3.5, d.vy / 80), 0, 0, 6.2832); ctx.fill();
    }

    // yazının okunduğu orta sütunu biraz sakinleştir
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'destination-out';
    var cx = W / 2, half = Math.min(560, W / 2);
    var g = ctx.createLinearGradient(cx - half * 1.1, 0, cx + half * 1.1, 0);
    var k2 = small ? 0.45 : 0.55;
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(0.18, 'rgba(0,0,0,' + k2 + ')');
    g.addColorStop(0.82, 'rgba(0,0,0,' + k2 + ')');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
  }

  function frame(t) {
    raf = requestAnimationFrame(frame);
    if (!last) last = t;
    if (t - last < 33) return; // ~30 kare/s yeter
    var dt = Math.min(0.1, (t - last) / 1000);
    last = t;
    step(dt);
    draw();
  }

  function start() {
    if (running || reduce.matches || document.hidden) return;
    running = true; last = 0;
    raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }

  function still() {
    // durağan kare: farklı erime evrelerinde çizelgeler ve birkaç damla
    for (var i = 0; i < 240; i++) step(0.25);
    draw();
  }

  readColors();
  resize();
  if (reduce.matches) still(); else { for (var s = 0; s < 120; s++) step(0.2); draw(); start(); }

  var rt;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () { resize(); draw(); }, 120);
  });
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
  function onTheme() { readColors(); draw(); }
  if (window.MutationObserver) new MutationObserver(onTheme).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  if (darkMQ.addEventListener) darkMQ.addEventListener('change', onTheme);
  if (reduce.addEventListener) reduce.addEventListener('change', function () { if (reduce.matches) { stop(); still(); } else start(); });
})();
