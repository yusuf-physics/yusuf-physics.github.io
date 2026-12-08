/* Harita projeksiyonları — D3 ile kanvas üzerinde raster yeniden izdüşüm */
(function () {
  'use strict';
  var d3 = window.d3;
  var LISTE = [
    ['ortografik', 'Ortografik (küre)', function () { return d3.geoOrthographic().clipAngle(90); }, 'Azimutal · perspektif', 'Dünyayı sonsuz uzaklıktan bakılmış bir küre olarak gösterir. Ne alanı ne açıyı korur; ama en "gerçekçi" çembersel görünümdür.', true],
    ['uydu', 'Uydu perspektifi', function () { return d3.geoSatellite().distance(1.6).tilt(0).clipAngle(Math.acos(1 / 1.6) * 180 / Math.PI - 1e-3); }, 'Azimutal · perspektif', 'Yaklaşık 3800 km yükseklikteki bir uydudan görülen manzara. Ufka doğru güçlü kısalma vardır.', true],
    ['stereografik', 'Stereografik', function () { return d3.geoStereographic().clipAngle(140); }, 'Azimutal · konformal (açı korur)', 'Kürenin bir kutbundan düzleme izdüşüm. Daireler daire kalır, açılar korunur; kutup haritalarında ve astronomide kullanılır.', true],
    ['azimutal-uzaklik', 'Azimutal eşit uzaklık', function () { return d3.geoAzimuthalEquidistant().clipAngle(180 - 1e-3); }, 'Azimutal · eşit uzaklık', 'Merkezden her noktaya uzaklık ve yön doğrudur. Birleşmiş Milletler amblemindeki harita (kutup merkezli) budur.', true],
    ['azimutal-alan', 'Lambert azimutal eşit alan', function () { return d3.geoAzimuthalEqualArea().clipAngle(180 - 1e-3); }, 'Azimutal · eşit alan', 'Alanları doğru gösteren çembersel projeksiyon; Avrupa istatistik haritalarında (ETRS89-LAEA) kullanılır.', true],
    ['gnomonik', 'Gnomonik', function () { return d3.geoGnomonic().clipAngle(65); }, 'Azimutal · perspektif', 'Kürenin merkezinden izdüşüm: tüm büyük daireler (en kısa yollar) düz çizgi olur. Denizcilikte rota çizmek için kullanılır.', true],
    ['esdikdortgen', 'Eşdikdörtgen (Plate Carrée)', function () { return d3.geoEquirectangular(); }, 'Silindirik', 'Boylam ve enlem doğrudan x ve y olur. En basit projeksiyon; uydu dokuları ve yükselti verileri bu biçimde saklanır.'],
    ['mercator', 'Mercator', function () { return d3.geoMercator(); }, 'Silindirik · konformal', 'Pusula rotaları düz çizgidir, açılar korunur; fakat kutuplara doğru alanlar çok büyür (Grönland Afrika kadar görünür, gerçekte 14 kat küçüktür). Web haritalarının temeli.'],
    ['transvers-mercator', 'Transvers Mercator', function () { return d3.geoTransverseMercator(); }, 'Silindirik · konformal', 'Silindir yan yatırılmıştır; merkez meridyen boyunca bozulma çok azdır. UTM koordinat sistemi bunu kullanır.'],
    ['miller', 'Miller silindirik', function () { return d3.geoMiller(); }, 'Silindirik · uzlaşma', 'Mercator\'un kutuplardaki aşırı büyümesini azaltan uzlaşma projeksiyonu; kutuplar da gösterilebilir.'],
    ['esit-alan-silindir', 'Gall–Peters (eşit alan)', function () { return d3.geoCylindricalEqualArea().parallel(45); }, 'Silindirik · eşit alan', 'Alanları doğru gösterir; şekiller ekvatorda dikey, kutuplarda yatay uzar. Mercator\'a tepki olarak savunulmuştur.'],
    ['mollweide', 'Mollweide', function () { return d3.geoMollweide(); }, 'Psödosilindirik · eşit alan', 'Elips biçimli eşit alan dünya haritası; kozmik mikrodalga arka plan gibi tüm gök haritalarında da kullanılır.'],
    ['robinson', 'Robinson', function () { return d3.geoRobinson(); }, 'Psödosilindirik · uzlaşma', 'Ne alanı ne açıyı tam korur ama genel görünüşü dengelidir; National Geographic 1988–1998 arasında kullandı.'],
    ['esit-dunya', 'Equal Earth', function () { return d3.geoEqualEarth(); }, 'Psödosilindirik · eşit alan', '2018\'de tasarlanmış, Robinson\'a benzeyen ama alanları tam koruyan modern dünya haritası.'],
    ['winkel', 'Winkel Tripel', function () { return d3.geoWinkel3(); }, 'Değiştirilmiş azimutal · uzlaşma', 'Alan, açı ve uzaklık bozulmalarının toplamını en aza indirir; National Geographic\'in 1998\'den beri standart dünya haritası.'],
    ['dogal-dunya', 'Natural Earth', function () { return d3.geoNaturalEarth1(); }, 'Psödosilindirik · uzlaşma', 'Küçük ölçekli fiziki dünya haritaları için tasarlanmış, göze hoş gelen uzlaşma projeksiyonu.'],
    ['eckert4', 'Eckert IV', function () { return d3.geoEckert4(); }, 'Psödosilindirik · eşit alan', 'Yuvarlak köşeli, eşit alanlı; kutuplar nokta değil çizgidir.'],
    ['sinuzoidal', 'Sinüzoidal', function () { return d3.geoSinusoidal(); }, 'Psödosilindirik · eşit alan', 'Paraleller doğru uzunluktadır; kenarlarda şekiller çok bozulur. MODIS uydu verileri bu biçimde dağıtılır.'],
    ['goode', 'Goode homolosin (kesintili)', function () { return d3.geoInterruptedHomolosine(); }, 'Kesintili · eşit alan', 'Okyanuslardan kesilerek kıtaların bozulması azaltılmıştır ("portakal kabuğu").'],
    ['aitoff', 'Aitoff', function () { return d3.geoAitoff(); }, 'Değiştirilmiş azimutal', 'Azimutal eşit uzaklık projeksiyonunun yatay olarak iki kat gerilmesiyle elde edilir.'],
    ['hammer', 'Hammer', function () { return d3.geoHammer(); }, 'Değiştirilmiş azimutal · eşit alan', 'Lambert azimutal eşit alanın gerilmiş hâli; kenarlarda Mollweide\'den daha az kayma vardır.'],
    ['van-der-grinten', 'Van der Grinten', function () { return d3.geoVanDerGrinten(); }, 'Polikonik · uzlaşma', 'Tüm dünyayı bir dairede gösterir; National Geographic 1922–1988 arasında kullandı.'],
    ['bonne', 'Bonne (kalp biçimli)', function () { return d3.geoBonne().parallel(45); }, 'Psödokonik · eşit alan', 'Kalp biçimli eşit alan projeksiyonu; 19. yüzyılda kıta haritalarında yaygındı.'],
    ['albers', 'Albers konik eşit alan', function () { return d3.geoConicEqualArea().parallels([20, 50]); }, 'Konik · eşit alan', 'Orta enlemlerde doğu–batı uzanan ülkeler için (ABD, Türkiye) idealdir; iki standart paralel vardır.'],
    ['lambert-konik', 'Lambert konik konformal', function () { return d3.geoConicConformal().parallels([30, 60]).clipExtent(null); }, 'Konik · konformal', 'Havacılık haritalarında kullanılır; açıları korur, standart paraleller arasında bozulma azdır.'],
    ['kelebek', 'Waterman kelebek', function () { return d3.geoPolyhedralWaterman(); }, 'Çokyüzlü · kesintili', 'Kesik bir sekizyüzlüye izdüşüm; dünyayı kelebek kanatları gibi açar ve hem alan hem şekil bozulmasını düşük tutar.'],
    ['armadillo', 'Armadillo', function () { return d3.geoArmadillo(); }, 'Ortografik türevi', 'Dünyayı kıvrılmış bir bant gibi gösteren eğlenceli, üç boyutlu görünümlü projeksiyon.'],
  ];
  var aktif = LISTE[0], doku = null, cv, ctx, W = 0, H = 0, dpr = 1;
  var rot = [-35, -30, 0], k = 1, sinirlar = null, kiyi = null, sinir = null, ciziliyor = false, istek = null, kalite = 1, donT = null, basladi = false;
  var $ = function (s) { return document.querySelector(s); };
  var yerler = (window.HARITA_YERLER || []).filter(function (r) {
    return r[1] === 'okyanus' || (r[5] && ['sira', 'col', 'plato'].indexOf(r[1]) >= 0) || (r[1] === 'zirve' && r[4] >= 5600) || r[0] === 'Mariana Çukuru' || (r[1] === 'deniz' && r[5] && /Akdeniz|Karadeniz|Hazar/.test(r[0])) || (r[1] === 'gol' && r[4] != null && r[4] < -1000);
  });

  function projeksiyonKur() {
    var p = aktif[2]();
    var m = 16, sol = W > 900 && !document.getElementById('panel-proj').classList.contains('kapali') ? 310 : 0;
    p.rotate(rot);
    if (p.precision) p.precision(0.3);
    try { p.fitExtent([[m + sol, m + 40], [W - m, H - m - 30]], { type: 'Sphere' }); } catch (e) { p.scale(Math.min(W, H) / 4).translate([W / 2, H / 2]); }
    if (aktif[0] === 'mercator' || aktif[0] === 'transvers-mercator') { p.scale(Math.min(W - sol, H) / (2 * Math.PI) * 1.05).translate([(W + sol) / 2, H / 2]); }
    if (aktif[0] === 'gnomonik') p.scale(Math.min(W, H) / 4);
    if (aktif[0] === 'lambert-konik') p.scale(Math.min(W - sol, H) / 5).translate([(W + sol) / 2, H / 2]);
    p.scale(p.scale() * k);
    return p;
  }

  function ciz(hizli) {
    if (!doku || !W) return;
    var p = projeksiyonKur(), adim = hizli ? 3 : 1;
    var w = Math.ceil(W * dpr / adim), h = Math.ceil(H * dpr / adim), olc = adim / dpr;
    var img = ctx.createImageData(w, h), o = img.data, D = doku.d, DW = doku.w, DH = doku.h;
    var inv = p.invert, kapali = p.clipAngle ? p.clipAngle() : null, merkez = [-rot[0], -rot[1]];
    var mc = ciz._mask || (ciz._mask = document.createElement('canvas')); mc.width = w; mc.height = h;
    var mx = mc.getContext('2d'); mx.setTransform(1 / olc, 0, 0, 1 / olc, 0, 0); mx.fillStyle = '#fff'; mx.beginPath(); d3.geoPath(p, mx)({ type: 'Sphere' }); mx.fill();
    var maske = mx.getImageData(0, 0, w, h).data;
    var bgR = 5, bgG = 7, bgB = 13;
    for (var y = 0; y < h; y++) {
      var sy = (y + 0.5) * olc;
      for (var x = 0; x < w; x++) {
        var sx = (x + 0.5) * olc, i = (y * w + x) * 4;
        if (maske[i + 3] < 128) { o[i + 3] = 0; continue; }
        var ll = inv([sx, sy]), ok = ll && isFinite(ll[0]) && isFinite(ll[1]);
        if (ok) {
          if (kapali && d3.geoDistance(ll, merkez) * 180 / Math.PI > kapali) ok = false;
          else { var g = p(ll); if (!g || Math.abs(g[0] - sx) > 1 || Math.abs(g[1] - sy) > 1) ok = false; }
        }
        if (!ok) { o[i] = bgR; o[i + 1] = bgG; o[i + 2] = bgB; o[i + 3] = 0; continue; }
        var lon = ll[0], lat = ll[1];
        var tx = Math.floor(((lon + 180) / 360 - Math.floor((lon + 180) / 360)) * DW), ty = Math.floor((90 - lat) / 180 * DH);
        if (ty < 0) ty = 0; if (ty >= DH) ty = DH - 1; if (tx >= DW) tx = DW - 1;
        var j = (ty * DW + tx) * 4;
        o[i] = D[j]; o[i + 1] = D[j + 1]; o[i + 2] = D[j + 2]; o[i + 3] = 255;
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (adim === 1) ctx.putImageData(img, 0, 0);
    else {
      var tmp = ciz._tmp || (ciz._tmp = document.createElement('canvas')); tmp.width = w; tmp.height = h; tmp.getContext('2d').putImageData(img, 0, 0);
      ctx.imageSmoothingEnabled = true; ctx.drawImage(tmp, 0, 0, cv.width, cv.height);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var path = d3.geoPath(p, ctx);
    // küre çerçevesi + atmosfer
    ctx.beginPath(); path({ type: 'Sphere' }); ctx.strokeStyle = 'rgba(160,200,245,.55)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.save(); ctx.beginPath(); path({ type: 'Sphere' }); ctx.clip();
    if ($('#p-ag').checked) {
      ctx.beginPath(); path(d3.geoGraticule10()); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 0.6; ctx.stroke();
      ctx.beginPath(); path({ type: 'LineString', coordinates: d3.range(-180, 181, 2).map(function (l) { return [l, 0]; }) }); ctx.strokeStyle = 'rgba(255,210,122,.6)'; ctx.lineWidth = 1; ctx.stroke();
    }
    if (!hizli) {
      if ($('#p-kiyi').checked && kiyi) { ctx.beginPath(); path(kiyi); ctx.strokeStyle = 'rgba(15,40,75,.75)'; ctx.lineWidth = 0.6; ctx.stroke(); }
      if ($('#p-sinir').checked && sinir) { ctx.beginPath(); path(sinir); ctx.strokeStyle = 'rgba(255,240,220,.7)'; ctx.lineWidth = 0.6; ctx.setLineDash([3, 2]); ctx.stroke(); ctx.setLineDash([]); }
      if ($('#p-tissot').checked) {
        var daire = d3.geoCircle().radius(4);
        for (var la = -60; la <= 60; la += 30) for (var lo = -180; lo < 180; lo += 30) { ctx.beginPath(); path(daire.center([lo, la])()); ctx.fillStyle = 'rgba(255,80,110,.45)'; ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 0.8; ctx.stroke(); }
      }
    }
    ctx.restore();
    if (!hizli) {
      if ($('#p-ad').checked) {
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        yerler.forEach(function (r) {
          var ll = [r[2], r[3]];
          if (kapali && d3.geoDistance(ll, merkez) * 180 / Math.PI > kapali - 2) return;
          var q = p(ll); if (!q || q[0] < 0 || q[1] < 0 || q[0] > W || q[1] > H) return;
          var back = p.invert && p.invert(q); if (back && d3.geoDistance(back, ll) > 0.02) return;
          var t = r[1], buyuk = t === 'okyanus';
          ctx.font = (buyuk ? 'italic 500 14px ' : t === 'sira' || t === 'col' ? '600 11px ' : '500 11px ') + 'system-ui, sans-serif';
          ctx.fillStyle = buyuk || t === 'deniz' || t === 'gol' || t === 'nehir' || t === 'cukur' ? '#cfe6ff' : t === 'zirve' ? '#fff3dc' : '#ffe2b0';
          var s = buyuk || t === 'sira' || t === 'col' ? r[0].toLocaleUpperCase('tr') : r[0];
          if (t === 'zirve') { ctx.fillText('▲', q[0], q[1] - 7); }
          ctx.shadowColor = 'rgba(0,0,0,.9)'; ctx.shadowBlur = 4; ctx.fillText(s, q[0], q[1] + (t === 'zirve' ? 5 : 0)); ctx.shadowBlur = 0;
        });
      }
    }
    $('#p-lon').value = Math.round(-rot[0]); $('#p-lat').value = Math.round(-rot[1]);
    $('#p-lon-d').textContent = Math.round(-rot[0]) + '°'; $('#p-lat-d').textContent = Math.round(-rot[1]) + '°';
    cv._p = p;
  }
  function planla(hizli) {
    if (istek) cancelAnimationFrame(istek);
    istek = requestAnimationFrame(function () { istek = null; ciz(hizli); if (hizli) { clearTimeout(ciz._t); ciz._t = setTimeout(function () { ciz(false); }, 180); } });
  }
  function boyut() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  }
  function listeCiz() {
    $('#proj-liste').innerHTML = LISTE.map(function (p, i) { return '<button data-i="' + i + '" aria-pressed="' + (p === aktif) + '">' + p[1] + '</button>'; }).join('');
    $('#proj-bilgi').innerHTML = '<b>' + aktif[1] + '</b> — ' + aktif[3] + '<br>' + aktif[4];
  }
  function baslat() {
    if (!basladi) {
      basladi = true;
      cv = $('#proj'); ctx = cv.getContext('2d');
      listeCiz();
      $('#proj-liste').addEventListener('click', function (e) { var b = e.target.closest('[data-i]'); if (!b) return; aktif = LISTE[+b.dataset.i]; k = 1; if (!aktif[5] && rot[1] !== 0 && Math.abs(rot[1]) > 0) rot = [rot[0], 0, 0]; listeCiz(); planla(false); });
      ['#p-ag', '#p-kiyi', '#p-sinir', '#p-tissot', '#p-ad'].forEach(function (s) { $(s).addEventListener('change', function () { planla(false); }); });
      $('#p-lon').addEventListener('input', function () { rot[0] = -this.value; planla(true); });
      $('#p-lat').addEventListener('input', function () { rot[1] = -this.value; planla(true); });
      $('#p-sifirla').addEventListener('click', function () { rot = [-35, -30, 0]; k = 1; if (!aktif[5]) rot = [0, 0, 0]; planla(false); });
      $('#p-png').addEventListener('click', function () { ciz(false); var a = document.createElement('a'); a.download = 'dunya-' + aktif[0] + '.png'; a.href = cv.toDataURL('image/png'); a.click(); });
      $('#p-don').addEventListener('change', function () {
        clearInterval(donT); if (!this.checked) return;
        donT = setInterval(function () { if (window.HaritaMod !== 'proj' || ciziliyor) return; rot[0] += 1.2; planla(true); }, 60);
      });
      // sürükleme ile döndürme
      var son = null;
      cv.addEventListener('pointerdown', function (e) { son = [e.clientX, e.clientY]; ciziliyor = true; cv.setPointerCapture(e.pointerId); });
      cv.addEventListener('pointermove', function (e) {
        if (son) {
          var p = cv._p, s = 120 / (p ? p.scale() : 200);
          rot[0] += (e.clientX - son[0]) * s * 0.6; rot[1] -= (e.clientY - son[1]) * s * 0.6;
          rot[1] = Math.max(-90, Math.min(90, rot[1]));
          son = [e.clientX, e.clientY]; planla(true); return;
        }
        var p2 = cv._p; if (!p2) return; var r = cv.getBoundingClientRect(), q = [e.clientX - r.left, e.clientY - r.top], ll = p2.invert(q);
        if (!ll || !isFinite(ll[0]) || !isFinite(ll[1])) return; var g = p2(ll); if (!g || Math.abs(g[0] - q[0]) > 1 || Math.abs(g[1] - q[1]) > 1) return;
        var f = function (v, a, b) { return Math.abs(v).toFixed(2).replace('.', ',') + '° ' + (v >= 0 ? a : b); };
        document.getElementById('d-lat').textContent = f(ll[1], 'K', 'G'); document.getElementById('d-lon').textContent = f(ll[0], 'D', 'B');
        clearTimeout(baslat._y); baslat._y = setTimeout(function () { if (window.HaritaYukselti) window.HaritaYukselti(ll[0], ll[1], 5).then(function (v) { document.getElementById('d-yuk').textContent = v == null ? '—' : (Math.round(v).toLocaleString('tr-TR') + ' m'); }); }, 60);
      });
      var birak = function () { if (son) { son = null; ciziliyor = false; planla(false); } };
      cv.addEventListener('pointerup', birak); cv.addEventListener('pointercancel', birak);
      cv.addEventListener('wheel', function (e) { e.preventDefault(); k = Math.max(0.4, Math.min(12, k * Math.exp(-e.deltaY * 0.0015))); planla(true); }, { passive: false });
      window.addEventListener('resize', function () { if (window.HaritaMod === 'proj') { boyut(); planla(false); } });
      var im = new Image();
      im.onload = function () {
        var c = document.createElement('canvas'); c.width = im.width; c.height = im.height; var g = c.getContext('2d'); g.drawImage(im, 0, 0);
        doku = { w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }; planla(false);
      };
      im.src = 'veri/doku.jpg';
      fetch('veri/sinirlar.json').then(function (r) { return r.json(); }).then(function (j) {
        j.features.forEach(function (f) { if (f.properties.t === 'kiyi') kiyi = f; else sinir = f; }); planla(false);
      }).catch(function () { });
    }
    boyut(); planla(false);
  }
  function git(ll) { rot = [-ll[0], aktif[5] ? -ll[1] : 0, 0]; k = Math.max(k, aktif[5] ? 1.6 : 2); planla(false); }
  window.Projeksiyon = { baslat: baslat, git: git };
})();
