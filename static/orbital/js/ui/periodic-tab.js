/* Periyodik tablo ve trendler */
(function (root) {
  'use strict';
  var AOS = root.AOS = root.AOS || {};
  var $ = function (id) { return document.getElementById(id); };

  var PROPS = [
    { k: 'cat', name: 'Kategori', desc: 'Element sınıfları' },
    { k: 'block', name: 'Blok (s, p, d, f)', desc: 'Son elektronun girdiği alt kabuk' },
    { k: 'phase', name: 'Hal (25 °C)', desc: 'Oda koşullarındaki fiziksel hal' },
    { k: 'en', name: 'Elektronegatiflik', unit: '', desc: 'Pauling ölçeği · sağa ve yukarı doğru artar', get: function (e) { return e.en; } },
    { k: 'ie1', name: '1. iyonlaşma enerjisi', unit: 'kJ/mol', desc: 'Sağa ve yukarı doğru artar; soy gazlarda en yüksek', get: function (e) { return e.ie && e.ie[0]; } },
    { k: 'ea', name: 'Elektron ilgisi', unit: 'kJ/mol', desc: 'Halojenlerde en yüksek', get: function (e) { return e.ea; } },
    { k: 'rAt', name: 'Atom yarıçapı', unit: 'pm', desc: 'Sola ve aşağı doğru artar', get: function (e) { return e.rAt; } },
    { k: 'density', name: 'Yoğunluk', unit: 'g/cm³', log: true, desc: 'Logaritmik ölçek · en yoğun: Os, Ir', get: function (e) { return e.density; } },
    { k: 'mp', name: 'Erime noktası', unit: 'K', desc: 'En yüksek: karbon, tungsten', get: function (e) { return e.mp; } },
    { k: 'bp', name: 'Kaynama noktası', unit: 'K', get: function (e) { return e.bp; } },
    { k: 'cond', name: 'Elektriksel iletkenlik', unit: 'S/m', log: true, desc: 'Logaritmik ölçek · en iyi: Ag, Cu, Au', get: function (e) { return e.cond; } },
    { k: 'thermal', name: 'Isıl iletkenlik', unit: 'W/(m·K)', log: true, get: function (e) { return e.thermal; } },
    { k: 'mass', name: 'Atom kütlesi', unit: 'u', get: function (e) { return e.mass; } },
    { k: 'crust', name: 'Yer kabuğunda bolluk', unit: 'mg/kg', log: true, desc: 'Logaritmik ölçek · O, Si, Al, Fe en bol', get: function (e) { return e.crust; } },
    { k: 'zeff', name: 'Değerlik Zeff (Slater)', unit: '', desc: 'En dış elektronun hissettiği etkin çekirdek yükü', get: function (e) { var occ = AOS.Electron.configFor(e.z, e.z); var q = AOS.Electron.lastElectronQN(occ); return q ? AOS.Electron.slaterZeff(e.z, occ, q.n, q.l).zeff : null; } },
    { k: 'unpaired', name: 'Eşleşmemiş elektron', unit: '', desc: 'Nötr atomun temel halinde', get: function (e) { return AOS.Electron.unpairedCount(AOS.Electron.configFor(e.z, e.z)); } }
  ];

  function position(e) {
    if (e.cat === 'lanthanide' && e.z !== 71) return { r: 9, c: e.z - 57 + 3 };
    if (e.cat === 'actinide' && e.z !== 103) return { r: 10, c: e.z - 89 + 3 };
    if (e.z === 71 || e.z === 103) return { r: e.period, c: 3 };
    return { r: e.period, c: e.group };
  }

  function colorScale(t) {
    // viridis benzeri
    var stops = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
    t = AOS.clamp(t, 0, 1) * (stops.length - 1);
    var i = Math.min(Math.floor(t), stops.length - 2), f = t - i;
    var c = stops[i].map(function (v, k) { return Math.round(v + (stops[i + 1][k] - v) * f); });
    return 'rgb(' + c.join(',') + ')';
  }

  function build(container, mini, onPick) {
    AOS.initElements();
    var html = '';
    var cells = {};
    AOS.ELEMENTS.forEach(function (e) { var p = position(e); cells[p.r + ',' + p.c] = e; });
    for (var r = 1; r <= 10; r++) {
      if (r === 8) { for (var c0 = 1; c0 <= 18; c0++) html += '<div class="gap" style="aspect-ratio:auto;height:8px"></div>'; continue; }
      for (var c = 1; c <= 18; c++) {
        var e = cells[r + ',' + c];
        if (e) html += '<div class="cell" data-z="' + e.z + '"><div class="z">' + e.z + '</div><div class="s">' + e.sym + '</div><div class="v"></div></div>';
        else if ((r === 6 || r === 7) && c === 3) html += '<div class="lbl">' + (r === 6 ? '57–70' : '89–102') + '</div>';
        else if (r >= 9 && c < 3) html += '<div class="lbl">' + (c === 2 ? (r === 9 ? 'Lantanitler' : 'Aktinitler') : '') + '</div>';
        else html += '<div class="gap"></div>';
      }
    }
    container.innerHTML = html;
    container.querySelectorAll('.cell').forEach(function (cell) {
      cell.addEventListener('click', function () { onPick(+cell.dataset.z); });
      if (!mini) {
        cell.addEventListener('mousemove', function (ev) { showTip(ev, AOS.el(+cell.dataset.z)); });
        cell.addEventListener('mouseleave', function () { $('tooltip').style.display = 'none'; });
      }
    });
  }

  function showTip(ev, e) {
    var t = $('tooltip');
    var occ = AOS.Electron.configFor(e.z, e.z);
    t.innerHTML = '<b style="font-size:15px">' + e.z + ' · ' + e.sym + ' – ' + e.name + '</b><br>' + (AOS.CATEGORY[e.cat] || {}).tr +
      '<br><span class="mono">' + AOS.Electron.formatConfig(occ, { html: true }) + '</span>' +
      '<br>Kütle: ' + AOS.fmt(e.mass, 3) + ' u · χ: ' + (e.en != null ? AOS.fmt(e.en, 2) : '—') +
      '<br>IE₁: ' + (e.ie && e.ie[0] ? AOS.fmt(e.ie[0], 0) + ' kJ/mol' : '—') + ' · r: ' + (e.rAt || '—') + ' pm' +
      '<br>Hal: ' + (AOS.PHASE_TR[e.phase] || '—') + ' · Erime: ' + (e.mp ? AOS.fmt(e.mp, 0) + ' K' : '—');
    t.style.display = 'block';
    var x = ev.clientX + 14, y = ev.clientY + 14;
    if (x + 290 > window.innerWidth) x = ev.clientX - 300;
    if (y + 160 > window.innerHeight) y = ev.clientY - 170;
    t.style.left = x + 'px'; t.style.top = y + 'px';
  }

  function paint(container, prop) {
    var P = PROPS.filter(function (p) { return p.k === prop; })[0];
    var legend = '';
    var vals = {};
    if (P.get) {
      AOS.ELEMENTS.forEach(function (e) { var v = P.get(e); if (v != null && isFinite(v) && (!P.log || v > 0)) vals[e.z] = v; });
      var arr = Object.keys(vals).map(function (k) { return P.log ? Math.log10(vals[k]) : vals[k]; });
      var mn = Math.min.apply(null, arr), mx = Math.max.apply(null, arr);
      legend = '<span>' + (P.log ? AOS.sci(Math.pow(10, mn), 2) : AOS.fmt(mn, 1)) + '</span><span class="grad-bar" style="background:linear-gradient(90deg,' + [0, 0.25, 0.5, 0.75, 1].map(colorScale).join(',') + ')"></span><span>' + (P.log ? AOS.sci(Math.pow(10, mx), 2) : AOS.fmt(mx, 1)) + ' ' + (P.unit || '') + '</span><span class="muted">gri: veri yok</span>';
      container.querySelectorAll('.cell').forEach(function (c) {
        var z = +c.dataset.z, v = vals[z];
        if (v == null) { c.style.background = '#3a4060'; c.classList.add('nodata'); c.querySelector('.v').textContent = '—'; c.style.color = '#ccd'; return; }
        c.classList.remove('nodata');
        var t = ((P.log ? Math.log10(v) : v) - mn) / (mx - mn || 1);
        c.style.background = colorScale(t);
        c.style.color = t > 0.55 ? '#0b1020' : '#fff';
        c.querySelector('.v').textContent = P.log ? AOS.sci(v, 2) : AOS.fmt(v, v >= 100 ? 0 : 2);
      });
    } else {
      var cmap = {};
      if (prop === 'cat') { Object.keys(AOS.CATEGORY).forEach(function (k) { cmap[k] = AOS.CATEGORY[k].color; }); legend = Object.keys(AOS.CATEGORY).map(function (k) { return '<span><i style="background:' + AOS.CATEGORY[k].color + '"></i>' + AOS.CATEGORY[k].tr + '</span>'; }).join(''); }
      if (prop === 'block') { cmap = { s: '#ff8787', p: '#ffd43b', d: '#74c0fc', f: '#b197fc' }; legend = ['s', 'p', 'd', 'f'].map(function (b) { return '<span><i style="background:' + cmap[b] + '"></i>' + b + '-blok</span>'; }).join(''); }
      if (prop === 'phase') { cmap = { solid: '#adb5bd', liquid: '#4dabf7', gas: '#ffa94d', unknown: '#495057' }; legend = Object.keys(cmap).map(function (b) { return '<span><i style="background:' + cmap[b] + '"></i>' + AOS.PHASE_TR[b] + '</span>'; }).join(''); }
      container.querySelectorAll('.cell').forEach(function (c) {
        var e = AOS.el(+c.dataset.z);
        var key = e[prop];
        c.classList.remove('nodata');
        c.style.background = cmap[key] || '#495057';
        c.style.color = '#0b1020';
        c.querySelector('.v').textContent = prop === 'cat' ? '' : (prop === 'phase' ? (AOS.PHASE_TR[key] || '') : key);
        if (prop === 'cat') c.querySelector('.v').textContent = AOS.fmt(e.mass, e.mass > 100 ? 1 : 2);
      });
    }
    $('pt-legend').innerHTML = legend;
    $('pt-desc').textContent = P.desc || '';
    // trend grafiği
    var series = [];
    if (P.get) {
      var data = [];
      AOS.ELEMENTS.forEach(function (e) { var v = vals[e.z]; if (v != null) data.push([e.z, v]); });
      var marks = [2, 10, 18, 36, 54, 86].map(function (z) { return { x: z, label: AOS.el(z).sym, color: 'rgba(177,151,252,.5)' }; });
      AOS.Charts.lineChart($('chart-trend'), { series: [{ data: data, color: '#5ce1e6', width: 1.6 }], points: data.map(function (d) { return { x: d[0], y: d[1], color: '#5ce1e6', r: 2.2 }; }), xLabel: 'Atom numarası Z', yLabel: P.name + (P.unit ? ' (' + P.unit + ')' : ''), yLog: !!P.log, vlines: marks });
      $('trend-hint').textContent = P.name + ' · dikey çizgiler: soy gazlar (periyot sonları)';
    } else {
      var s = AOS.Charts.setup($('chart-trend'));
      s.ctx.fillStyle = '#9aa6cf'; s.ctx.textAlign = 'center'; s.ctx.fillText('Sayısal bir özellik seçin (ör. elektronegatiflik, iyonlaşma enerjisi, yarıçap).', s.w / 2, s.h / 2);
      $('trend-hint').textContent = '';
    }
    void series;
  }

  function init() {
    var sel = $('pt-prop');
    sel.innerHTML = PROPS.map(function (p) { return '<option value="' + p.k + '">' + p.name + '</option>'; }).join('');
    var pick = function (z) { AOS.setAtom(z); AOS.showTab('atom'); };
    build($('ptable'), false, pick);
    build($('ptable-mini'), true, function (z) { AOS.setAtom(z); $('pt-modal').classList.remove('open'); });
    paint($('ptable-mini'), 'cat');
    sel.addEventListener('change', function () { paint($('ptable'), sel.value); });
    paint($('ptable'), 'cat');
    $('btn-open-pt').addEventListener('click', function () { $('pt-modal').classList.add('open'); });
    $('pt-modal-close').addEventListener('click', function () { $('pt-modal').classList.remove('open'); });
    $('pt-modal').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('open'); });
  }

  AOS.PeriodicTab = { init: init, refresh: function () { paint($('ptable'), $('pt-prop').value); } };
})(typeof window !== 'undefined' ? window : globalThis);
