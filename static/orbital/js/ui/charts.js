/* 2B tuval grafik yardımcıları */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};

  function setup(canvas) {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = canvas.clientWidth || canvas.parentNode.clientWidth || 300, h = canvas.clientHeight || 200;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    }
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = '11px system-ui, sans-serif';
    return { ctx: ctx, w: w, h: h };
  }

  function niceTicks(min, max, n) {
    var span = max - min;
    if (span <= 0) return [min];
    var step = Math.pow(10, Math.floor(Math.log10(span / n)));
    var err = span / n / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var t = [], v = Math.ceil(min / step) * step;
    for (; v <= max + step * 1e-6; v += step) t.push(Math.abs(v) < step * 1e-9 ? 0 : v);
    return t;
  }
  function fmtTick(v) {
    if (Math.abs(v) >= 1e5 || (Math.abs(v) < 1e-2 && v !== 0)) return v.toExponential(0);
    return String(Math.round(v * 1000) / 1000).replace('.', ',');
  }

  /**
   * Genel çizgi grafik.
   * opt: { series:[{data:[[x,y]], color, label, fill, width, dash}], xLabel, yLabel, yLog, xMin, xMax, yMin, yMax, markers:[{x,y,label,color}], vlines:[{x,label,color}] , points:[{x,y,color,r}]}
   */
  function lineChart(canvas, opt) {
    var s = setup(canvas), ctx = s.ctx, W = s.w, H = s.h;
    var pad = { l: 52, r: 12, t: 12, b: 34 };
    var xs = [], ys = [];
    (opt.series || []).forEach(function (se) { se.data.forEach(function (p) { xs.push(p[0]); ys.push(p[1]); }); });
    (opt.points || []).forEach(function (p) { xs.push(p.x); ys.push(p.y); });
    if (!xs.length) return;
    var yT = opt.yLog ? function (v) { return Math.log10(Math.max(v, 1e-12)); } : function (v) { return v; };
    var xmin = opt.xMin != null ? opt.xMin : Math.min.apply(null, xs), xmax = opt.xMax != null ? opt.xMax : Math.max.apply(null, xs);
    var ymin = opt.yMin != null ? opt.yMin : Math.min.apply(null, ys.map(yT)), ymax = opt.yMax != null ? opt.yMax : Math.max.apply(null, ys.map(yT));
    if (opt.yLog) { if (opt.yMin != null) ymin = yT(opt.yMin); if (opt.yMax != null) ymax = yT(opt.yMax); }
    if (ymax === ymin) { ymax += 1; ymin -= 1; }
    if (xmax === xmin) { xmax += 1; xmin -= 1; }
    var yr = ymax - ymin; if (opt.yMin == null) ymin -= yr * 0.04; if (opt.yMax == null) ymax += yr * 0.06;
    function X(v) { return pad.l + (v - xmin) / (xmax - xmin) * (W - pad.l - pad.r); }
    function Y(v) { return H - pad.b - (yT(v) - ymin) / (ymax - ymin) * (H - pad.t - pad.b); }
    function Yraw(v) { return H - pad.b - (v - ymin) / (ymax - ymin) * (H - pad.t - pad.b); }
    // ızgara
    ctx.strokeStyle = 'rgba(140,160,255,0.12)'; ctx.fillStyle = '#9aa6cf'; ctx.lineWidth = 1;
    niceTicks(xmin, xmax, 6).forEach(function (t) {
      var x = X(t); ctx.beginPath(); ctx.moveTo(x, pad.t); ctx.lineTo(x, H - pad.b); ctx.stroke();
      ctx.textAlign = 'center'; ctx.fillText(fmtTick(t), x, H - pad.b + 14);
    });
    if (opt.yLog) {
      for (var e = Math.ceil(ymin); e <= ymax; e++) {
        var y = Yraw(e); ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
        ctx.textAlign = 'right'; ctx.fillText('10' + AOS.sup(String(e).replace('-', '−')), pad.l - 5, y + 4);
      }
    } else {
      niceTicks(ymin, ymax, 5).forEach(function (t) {
        var y = Yraw(t); ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(W - pad.r, y); ctx.stroke();
        ctx.textAlign = 'right'; ctx.fillText(fmtTick(t), pad.l - 5, y + 4);
      });
    }
    ctx.strokeStyle = 'rgba(200,210,255,0.5)';
    ctx.beginPath(); ctx.moveTo(pad.l, pad.t); ctx.lineTo(pad.l, H - pad.b); ctx.lineTo(W - pad.r, H - pad.b); ctx.stroke();
    if (opt.xLabel) { ctx.textAlign = 'center'; ctx.fillStyle = '#c3cbef'; ctx.fillText(opt.xLabel, (pad.l + W - pad.r) / 2, H - 4); }
    if (opt.yLabel) { ctx.save(); ctx.translate(11, (pad.t + H - pad.b) / 2); ctx.rotate(-Math.PI / 2); ctx.textAlign = 'center'; ctx.fillStyle = '#c3cbef'; ctx.fillText(opt.yLabel, 0, 0); ctx.restore(); }
    ctx.save();
    ctx.beginPath(); ctx.rect(pad.l, pad.t, W - pad.l - pad.r, H - pad.t - pad.b); ctx.clip();
    (opt.vlines || []).forEach(function (v) {
      ctx.strokeStyle = v.color || '#ffe066'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.moveTo(X(v.x), pad.t); ctx.lineTo(X(v.x), H - pad.b); ctx.stroke(); ctx.setLineDash([]);
      if (v.label) { ctx.fillStyle = v.color || '#ffe066'; ctx.textAlign = 'left'; ctx.fillText(v.label, X(v.x) + 4, pad.t + 12); }
    });
    (opt.series || []).forEach(function (se) {
      if (!se.data.length) return;
      ctx.strokeStyle = se.color || '#5ce1e6'; ctx.lineWidth = se.width || 2;
      if (se.dash) ctx.setLineDash(se.dash);
      ctx.beginPath();
      se.data.forEach(function (p, i) { var x = X(p[0]), y = Y(p[1]); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke(); ctx.setLineDash([]);
      if (se.fill) {
        ctx.lineTo(X(se.data[se.data.length - 1][0]), H - pad.b); ctx.lineTo(X(se.data[0][0]), H - pad.b); ctx.closePath();
        ctx.fillStyle = se.fill; ctx.fill();
      }
    });
    (opt.points || []).forEach(function (p) {
      ctx.fillStyle = p.color || '#fff'; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), p.r || 2, 0, Math.PI * 2); ctx.fill();
    });
    (opt.markers || []).forEach(function (m) {
      var x = X(m.x), y = Y(m.y);
      ctx.fillStyle = m.color || '#ffe066'; ctx.strokeStyle = '#000';
      ctx.beginPath(); ctx.arc(x, y, m.r || 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (m.label) { ctx.font = 'bold 11px system-ui'; ctx.textAlign = x > W * 0.7 ? 'right' : 'left'; ctx.fillText(m.label, x + (x > W * 0.7 ? -8 : 8), y - 7); ctx.font = '11px system-ui'; }
    });
    ctx.restore();
    // açıklama
    var lx = W - pad.r - 6, ly = pad.t + 12;
    (opt.series || []).filter(function (s2) { return s2.label; }).forEach(function (se) {
      ctx.textAlign = 'right'; ctx.fillStyle = se.color || '#5ce1e6'; ctx.fillText(se.label, lx, ly); ly += 14;
    });
    return { X: X, Y: Y, pad: pad, W: W, H: H };
  }

  /** Dalga boyunu (nm) yaklaşık RGB'ye çevir */
  function wavelengthToColor(nm) {
    var r = 0, g = 0, b = 0;
    if (nm >= 380 && nm < 440) { r = -(nm - 440) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = -(nm - 510) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = -(nm - 645) / 65; }
    else if (nm <= 780) { r = 1; }
    var f = nm < 420 ? 0.3 + 0.7 * (nm - 380) / 40 : nm > 700 ? 0.3 + 0.7 * (780 - nm) / 80 : 1;
    f = Math.max(0.15, f);
    return 'rgb(' + Math.round(255 * Math.pow(r * f, 0.8)) + ',' + Math.round(255 * Math.pow(g * f, 0.8)) + ',' + Math.round(255 * Math.pow(b * f, 0.8)) + ')';
  }

  /** Emisyon spektrumu */
  function spectrum(canvas, lines, opt) {
    opt = opt || {};
    var s = setup(canvas), ctx = s.ctx, W = s.w, H = s.h;
    var lo = 380, hi = 750;
    ctx.fillStyle = '#05070f'; ctx.fillRect(0, 0, W, H);
    if (opt.absorption) {
      for (var x = 0; x < W; x++) { ctx.fillStyle = wavelengthToColor(lo + (hi - lo) * x / W); ctx.fillRect(x, 0, 1, H - 14); }
    }
    lines.forEach(function (l) {
      if (l[0] < lo || l[0] > hi) return;
      var x2 = (l[0] - lo) / (hi - lo) * W;
      ctx.globalAlpha = opt.absorption ? 1 : Math.max(0.35, Math.min(1, l[1]));
      ctx.fillStyle = opt.absorption ? '#000' : wavelengthToColor(l[0]);
      ctx.fillRect(x2 - 1, 0, 2.2, H - 14);
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = '#9aa6cf'; ctx.font = '10px system-ui';
    [400, 450, 500, 550, 600, 650, 700].forEach(function (nm) {
      var x3 = (nm - lo) / (hi - lo) * W; ctx.textAlign = 'center'; ctx.fillText(nm, x3, H - 3);
    });
  }

  /** Bant diyagramı: iletken / yarı iletken / yalıtkan */
  function bandDiagram(canvas, type, gap) {
    var s = setup(canvas), ctx = s.ctx, W = s.w, H = s.h;
    var cols = [['İletken (metal)', 'conductor', 0], ['Yarı metal', 'semimetal', -0.2], ['Yarı iletken', 'semiconductor', 1.1], ['Yalıtkan', 'insulator', 5.5]];
    var cw = W / cols.length;
    cols.forEach(function (c, i) {
      var x = i * cw + 12, w = cw - 24;
      var active = c[1] === type;
      var g = c[1] === type && gap != null ? gap : c[2];
      var top = 22, bot = H - 30, mid = (top + bot) / 2;
      var gp = Math.max(-12, Math.min(70, g * 12));
      // değerlik bandı
      ctx.globalAlpha = active ? 1 : 0.35;
      ctx.fillStyle = '#4dabf7'; ctx.fillRect(x, mid + gp / 2, w, bot - mid - gp / 2);
      // iletim bandı
      ctx.fillStyle = 'rgba(255,140,66,0.35)'; ctx.fillRect(x, top, w, mid - gp / 2 - top);
      if (c[1] === 'conductor') { ctx.fillStyle = '#ff8c42'; ctx.fillRect(x, mid - 18, w, 18); }
      if (c[1] === 'semiconductor') { ctx.fillStyle = '#ff8c42'; for (var k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + w * (0.2 + 0.2 * k), mid - gp / 2 - 6, 2.5, 0, 7); ctx.fill(); } }
      ctx.strokeStyle = active ? '#5ce1e6' : 'rgba(255,255,255,.2)'; ctx.lineWidth = active ? 2 : 1; ctx.strokeRect(x - 3, top - 4, w + 6, bot - top + 8);
      ctx.fillStyle = '#e6ebff'; ctx.textAlign = 'center'; ctx.font = (active ? 'bold ' : '') + '11px system-ui';
      ctx.fillText(c[0], x + w / 2, H - 12);
      if (gp > 8) { ctx.fillStyle = '#ffe066'; ctx.fillText('Eg' + (active && gap != null ? ' = ' + String(gap).replace('.', ',') + ' eV' : ''), x + w / 2, mid + 4); }
      ctx.globalAlpha = 1;
    });
    ctx.fillStyle = '#9aa6cf'; ctx.textAlign = 'left'; ctx.font = '10px system-ui';
    ctx.fillText('↑ iletim bandı', 4, 12);
  }

  AOS.Charts = { setup: setup, lineChart: lineChart, spectrum: spectrum, wavelengthToColor: wavelengthToColor, bandDiagram: bandDiagram, niceTicks: niceTicks };
})(typeof window !== 'undefined' ? window : globalThis);
