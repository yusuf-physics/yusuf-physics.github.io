/* Periyodik Tablo — arayüz */
(function () {
  'use strict';
  var E = window.ELEMENTLER, D = window.DFT;
  var bySym = {}; E.forEach(function (e) { bySym[e.s] = e; });
  var $ = function (s) { return document.querySelector(s); };
  var KAT = {
    alkali: 'Alkali metal', toprak: 'Toprak alkali metal', gecis: 'Geçiş metali', gsonrasi: 'Geçiş sonrası metal',
    yarimetal: 'Yarı metal', ametal: 'Ametal', halojen: 'Halojen', soygaz: 'Soy gaz', lantanit: 'Lantanit', aktinit: 'Aktinit', bilinmeyen: 'Bilinmeyen'
  };
  var KAT_SIRA = ['alkali', 'toprak', 'gecis', 'gsonrasi', 'yarimetal', 'ametal', 'halojen', 'soygaz', 'lantanit', 'aktinit'];
  var BLOK_RENK = { s: '#ff8787', p: '#74c0fc', d: '#ffe066', f: '#f783ac' };
  var FAZ_RENK = { 'katı': '#74c0fc', 'sıvı': '#63e6be', 'gaz': '#ff8787', 'bilinmiyor': '#868e96' };
  var KRISTAL_RENK = { BCC: '#ff8787', FCC: '#74c0fc', HEX: '#ffe066', DIA: '#63e6be', SC: '#ffc078', CUB: '#d0a2ff', TET: '#f783ac', ORC: '#8ce99a', RHL: '#a5d8ff', MCL: '#e599f7' };
  var DFT_RENK = { mag: '#ff8787', u: '#ffc078', f: '#f783ac', std: '#74c0fc', yok: '#868e96' };
  var DFT_AD = { mag: 'Manyetik başlangıç (MAGMOM)', u: 'DFT+U (oksit/florür) + manyetik', f: 'f-elektron sistemi', std: 'Standart (spin-polarize gerekmez)', yok: 'Standart kütüphanelerde yok' };
  var ISI = {
    en_p: { ad: 'Elektronegatiflik (Pauling)', b: '' },
    kutle: { ad: 'Atom kütlesi', b: 'u' },
    yogunluk: { ad: 'Yoğunluk', b: 'g/cm³', log: true },
    erime: { ad: 'Erime noktası', b: 'K' },
    kaynama: { ad: 'Kaynama noktası', b: 'K' },
    r_at: { ad: 'Atom yarıçapı', b: 'pm' },
    r_kov: { ad: 'Kovalent yarıçap', b: 'pm' },
    ie1: { ad: '1. iyonlaşma enerjisi', b: 'eV', f: function (e) { return e.ie && e.ie[0]; } },
    ea: { ad: 'Elektron ilgisi', b: 'eV' },
    isil_iletkenlik: { ad: 'Isıl iletkenlik', b: 'W/(m·K)', log: true },
    kabuk_bolluk: { ad: 'Yer kabuğunda bolluk', b: 'mg/kg', log: true },
    kesif_yil: { ad: 'Keşif yılı', b: '' }
  };
  var durum = { mod: 'kat', T: 298, secili: null, sekme: 'genel', vurgu: null, sira: 'z', ters: false };

  /* ---------- yardımcılar ---------- */
  function katla(s) { return (s || '').toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i'); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sayi(v, n) {
    if (v == null || v === '') return '—';
    if (typeof v !== 'number') return esc(v);
    var a = Math.abs(v);
    if (a !== 0 && (a < 1e-3 || a >= 1e7)) {
      var u = Math.floor(Math.log10(a)), m = v / Math.pow(10, u);
      return m.toLocaleString('tr-TR', { maximumFractionDigits: 3 }) + ' × 10<sup>' + u + '</sup>';
    }
    return v.toLocaleString('tr-TR', { maximumFractionDigits: n == null ? 4 : n });
  }
  function birim(v, b, n) { return v == null ? '—' : sayi(v, n) + (b ? ' ' + b : ''); }
  function sicaklik(K) { return K == null ? '—' : sayi(K, 2) + ' K <span class="kucuk-not">(' + sayi(K - 273.15, 2) + ' °C)</span>'; }
  function ust(s) { return esc(s).replace(/([spdf])(\d+)/g, '$1<sup>$2</sup>'); }
  function deger(e, k) { return ISI[k] && ISI[k].f ? ISI[k].f(e) : e[k]; }
  function faz(e, T) {
    if (e.erime == null && e.kaynama == null) return 'bilinmiyor';
    if (e.s === 'He' && T < 4.2) return 'sıvı';
    if (e.erime != null && T < e.erime) return 'katı';
    if (e.kaynama != null && T < e.kaynama) return 'sıvı';
    if (e.kaynama == null && e.erime != null) return 'sıvı';
    return 'gaz';
  }
  function dftSinif(e) {
    var d = e.dft || {};
    if (e.z > 103 || (!d.mp_potcar && !d.pbe54)) return 'yok';
    if (e.kat === 'lantanit' || e.kat === 'aktinit') return 'f';
    if (d.hubbard_u) return 'u';
    if (d.magmom) return 'mag';
    return 'std';
  }
  // Viridis benzeri renk ölçeği
  var OLCEK = ['#440154', '#472c7a', '#3b518b', '#2c718e', '#21908d', '#27ad81', '#5cc863', '#aadc32', '#fde725'];
  function olcekRenk(t) {
    t = Math.max(0, Math.min(1, t)); var i = t * (OLCEK.length - 1), a = Math.floor(i), b = Math.min(a + 1, OLCEK.length - 1), k = i - a;
    function h(c) { return [parseInt(c.substr(1, 2), 16), parseInt(c.substr(3, 2), 16), parseInt(c.substr(5, 2), 16)]; }
    var x = h(OLCEK[a]), y = h(OLCEK[b]);
    return 'rgb(' + [0, 1, 2].map(function (j) { return Math.round(x[j] + (y[j] - x[j]) * k); }).join(',') + ')';
  }
  function bildir(m) { var b = $('#bildirim'); b.textContent = m; b.classList.remove('gizli'); clearTimeout(bildir.t); bildir.t = setTimeout(function () { b.classList.add('gizli'); }, 1800); }
  function kopyala(metin) {
    function eski() { var t = document.createElement('textarea'); t.value = metin; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (x) { } t.remove(); bildir('Kopyalandı'); }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(metin).then(function () { bildir('Kopyalandı'); }, eski); else eski();
  }

  /* ---------- tablo ---------- */
  var tablo = $('#tablo');
  function tabloKur() {
    tablo.style.gridTemplateRows = '18px repeat(7, var(--h)) calc(var(--h) * .35) repeat(2, var(--h))';
    var h = '';
    for (var g = 1; g <= 18; g++) h += '<div class="grup-no" style="grid-column:' + g + ';grid-row:1">' + g + '</div>';
    h += '<div class="orta-bilgi" id="orta-bilgi"></div>';
    h += '<div class="yer-tutucu" data-seri="lantanit" style="grid-column:3;grid-row:7">57–71</div>';
    h += '<div class="yer-tutucu" data-seri="aktinit" style="grid-column:3;grid-row:8">89–103</div>';
    E.forEach(function (e) {
      var satir = e.y <= 7 ? e.y + 1 : e.y + 1;
      h += '<div class="hucre" tabindex="0" role="button" data-s="' + e.s + '" style="grid-column:' + e.x + ';grid-row:' + satir + '" aria-label="' + esc(e.ad) + ', atom numarası ' + e.z + '">' +
        '<span class="z">' + e.z + '</span><span class="rozet"></span><span class="sem">' + e.s + '</span><span class="ad">' + esc(e.ad.replace(/ \(.+\)$/, '')) + '</span><span class="deger"></span></div>';
    });
    tablo.innerHTML = h;
    tablo.addEventListener('click', function (ev) {
      var c = ev.target.closest('.hucre'); if (c) return ac(c.dataset.s);
      var y = ev.target.closest('.yer-tutucu'); if (y) { durum.vurgu = durum.vurgu === y.dataset.seri ? null : y.dataset.seri; boya(); }
    });
    tablo.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList.contains('hucre')) { ev.preventDefault(); ac(ev.target.dataset.s); } });
    tablo.addEventListener('mouseover', function (ev) { var c = ev.target.closest('.hucre'); if (c) ortaBilgi(bySym[c.dataset.s]); });
    ortaBilgi(bySym.Fe);
  }
  function ortaBilgi(e) {
    var o = $('#orta-bilgi'); if (!o || !e) return;
    var v = '';
    if (ISI[durum.mod]) v = ' · ' + ISI[durum.mod].ad + ': <b>' + birim(deger(e, durum.mod), ISI[durum.mod].b) + '</b>';
    if (durum.mod === 'faz') v = ' · ' + durum.T + ' K\'de <b>' + faz(e, durum.T) + '</b>';
    o.innerHTML = '<span class="buyuk">' + e.z + ' ' + e.s + ' · ' + esc(e.ad) + '</span><br>' + esc(KAT[e.kat]) + (e.tahmini ? ' (öngörülen)' : '') + ' · ' + sayi(e.kutle) + ' u · <span class="ek">' + ust(e.eks || '') + '</span>' + v;
  }

  function hucreRenk(e) {
    var m = durum.mod;
    if (m === 'kat') return { r: 'var(--' + e.kat + ')' };
    if (m === 'blok') return { r: BLOK_RENK[e.blok] || '#868e96' };
    if (m === 'faz') return { r: FAZ_RENK[faz(e, durum.T)] };
    if (m === 'kristal') return { r: KRISTAL_RENK[e.kristal] || '#868e96', soluk: !e.kristal };
    if (m === 'dft') return { r: DFT_RENK[dftSinif(e)] };
    return null;
  }
  var aralik = {};
  function isiAralik(k) {
    if (aralik[k]) return aralik[k];
    var log = ISI[k].log, vs = E.map(function (e) { return deger(e, k); }).filter(function (v) { return v != null && (!log || v > 0); });
    if (log) vs = vs.map(Math.log10);
    return (aralik[k] = { min: Math.min.apply(null, vs), max: Math.max.apply(null, vs) });
  }
  function boya() {
    var m = durum.mod, isi = ISI[m], q = katla($('#ara').value.trim());
    var eslesen = null;
    if (q) eslesen = E.filter(function (e) { return eslesir(e, q); }).map(function (e) { return e.s; });
    tablo.querySelectorAll('.hucre').forEach(function (c) {
      var e = bySym[c.dataset.s], d = c.querySelector('.deger'), r = c.querySelector('.rozet');
      c.classList.remove('isi', 'koyu', 'soluk', 'yok');
      c.style.background = ''; c.style.removeProperty('--r');
      d.textContent = ''; r.textContent = '';
      if (isi) {
        var v = deger(e, m);
        if (v == null || (isi.log && v <= 0)) { c.classList.add('yok'); c.style.setProperty('--r', '#555'); }
        else {
          var a = isiAralik(m), t = ((isi.log ? Math.log10(v) : v) - a.min) / (a.max - a.min || 1);
          c.classList.add('isi'); if (t < .45) c.classList.add('koyu');
          c.style.background = olcekRenk(t);
          d.textContent = kisa(v);
        }
      } else {
        var h = hucreRenk(e); c.style.setProperty('--r', h.r);
        if (h.soluk) c.classList.add('yok');
        if (m === 'kat' || m === 'blok') d.textContent = e.kutle != null ? (e.kutle < 1000 ? +e.kutle.toFixed(e.kutle > 200 ? 0 : 3) : e.kutle) : '';
        if (m === 'faz') d.textContent = faz(e, durum.T);
        if (m === 'kristal') d.textContent = e.kristal ? e.kristal + (e.orgu ? ' ' + e.orgu : '') : '';
        if (m === 'dft') { d.textContent = e.dft && e.dft.mp_potcar || ''; if (e.dft && e.dft.hubbard_u) r.textContent = 'U'; }
      }
      var gizle = (eslesen && eslesen.indexOf(e.s) < 0) || (durum.vurgu && grupAnahtar(e) !== durum.vurgu);
      if (gizle) c.classList.add('soluk');
    });
    lejant();
  }
  function kisa(v) {
    var a = Math.abs(v);
    if (a >= 1e4 || (a < .01 && a > 0)) return v.toExponential(1).replace('e+', 'e');
    if (a >= 100) return Math.round(v).toString();
    return (+v.toFixed(2)).toString().replace('.', ',');
  }
  function grupAnahtar(e) {
    var m = durum.mod;
    if (m === 'kat') return e.kat;
    if (m === 'blok') return e.blok;
    if (m === 'faz') return faz(e, durum.T);
    if (m === 'kristal') return e.kristal || 'yok';
    if (m === 'dft') return dftSinif(e);
    return null;
  }
  function lejant() {
    var m = durum.mod, l = $('#lejant'), h = '';
    var ogeler = null;
    if (m === 'kat') ogeler = KAT_SIRA.map(function (k) { return [k, KAT[k], 'var(--' + k + ')']; });
    if (m === 'blok') ogeler = ['s', 'p', 'd', 'f'].map(function (k) { return [k, k + ' bloku', BLOK_RENK[k]]; });
    if (m === 'faz') ogeler = ['katı', 'sıvı', 'gaz', 'bilinmiyor'].map(function (k) { return [k, k.charAt(0).toLocaleUpperCase('tr') + k.slice(1), FAZ_RENK[k]]; });
    if (m === 'kristal') ogeler = Object.keys(KRISTAL_RENK).map(function (k) { return [k, k + ' — ' + D.KRISTAL_AD[k], KRISTAL_RENK[k]]; });
    if (m === 'dft') ogeler = Object.keys(DFT_RENK).map(function (k) { return [k, DFT_AD[k], DFT_RENK[k]]; });
    if (ogeler) h = ogeler.map(function (o) { return '<span class="l' + (durum.vurgu === o[0] ? ' etkin' : '') + '" data-k="' + o[0] + '"><span class="k" style="background:' + o[2] + '"></span>' + esc(o[1]) + '</span>'; }).join('');
    else {
      var a = isiAralik(m), isi = ISI[m];
      var bas = isi.log ? Math.pow(10, a.min) : a.min, son = isi.log ? Math.pow(10, a.max) : a.max;
      h = '<span class="olcek-kutu">' + sayi(bas, 3) + ' <span class="olcek" style="background:linear-gradient(90deg,' + OLCEK.join(',') + ')"></span> ' + sayi(son, 3) + ' ' + esc(isi.b) + (isi.log ? ' (log ölçek)' : '') + '</span>';
    }
    if (m === 'dft') h += '<span class="kucuk-not" style="flex-basis:100%;text-align:center">Hücredeki yazı: Materials Project\'in VASP POTCAR seçimi · U: MP oksit/florür Hubbard U değeri var</span>';
    l.innerHTML = h;
  }
  $('#lejant').addEventListener('click', function (ev) {
    var x = ev.target.closest('.l'); if (!x) return;
    durum.vurgu = durum.vurgu === x.dataset.k ? null : x.dataset.k; boya();
  });

  /* ---------- arama ---------- */
  function eslesir(e, q) {
    if (/^\d+$/.test(q)) return e.z === +q;
    return katla(e.s) === q || katla(e.ad).indexOf(q) >= 0 || katla(e.en).indexOf(q) >= 0 || katla(KAT[e.kat]).indexOf(q) >= 0 || (q.length > 1 && katla(e.s).indexOf(q) === 0);
  }
  $('#ara').addEventListener('input', function () { boya(); liste(); });
  $('#ara').addEventListener('keydown', function (ev) {
    if (ev.key !== 'Enter') return;
    var q = katla(this.value.trim()); if (!q) return;
    var tam = E.filter(function (e) { return katla(e.s) === q || katla(e.ad) === q || katla(e.en) === q || String(e.z) === q; })[0];
    var ilk = tam || E.filter(function (e) { return eslesir(e, q); })[0];
    if (ilk) ac(ilk.s);
  });

  /* ---------- liste ---------- */
  function liste() {
    var q = katla($('#ara').value.trim());
    var L = E.filter(function (e) { return !q || eslesir(e, q); }).slice();
    var k = durum.sira;
    L.sort(function (a, b) {
      var x = a[k], y = b[k];
      if (x == null) return 1; if (y == null) return -1;
      var r = typeof x === 'string' ? x.localeCompare(y, 'tr') : x - y;
      return durum.ters ? -r : r;
    });
    $('#liste').innerHTML = L.map(function (e) {
      return '<tr data-s="' + e.s + '"><td>' + e.z + '</td><td><span class="sem-k" style="background:color-mix(in srgb,var(--' + e.kat + ') 25%,transparent)">' + e.s + '</span></td><td>' + esc(e.ad) + ' <span class="kucuk-not">' + esc(e.en) + '</span></td><td>' + sayi(e.kutle) + '</td><td>' + esc(KAT[e.kat]) + '</td><td>' + sayi(e.en_p) + '</td><td>' + sayi(e.erime, 1) + '</td><td>' + sayi(e.yogunluk) + '</td></tr>';
    }).join('');
  }
  $('#liste').addEventListener('click', function (ev) { var r = ev.target.closest('tr'); if (r) ac(r.dataset.s); });
  document.querySelectorAll('.liste th').forEach(function (th) {
    th.addEventListener('click', function () { var k = th.dataset.sira; durum.ters = durum.sira === k ? !durum.ters : false; durum.sira = k; liste(); });
  });
  document.querySelectorAll('[data-gorunum]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-gorunum]').forEach(function (x) { x.classList.toggle('etkin', x === b); });
      var l = b.dataset.gorunum === 'liste';
      $('#tablo-kutu').classList.toggle('gizli', l); $('#lejant').classList.toggle('gizli', l); $('#liste-kutu').classList.toggle('gizli', !l);
      if (l) liste();
      try { localStorage.setItem('pt-gorunum', b.dataset.gorunum); } catch (x) { }
    });
  });

  /* ---------- mod / sıcaklık ---------- */
  $('#mod').addEventListener('change', function () {
    durum.mod = this.value; durum.vurgu = null;
    $('#sicaklik-kutu').classList.toggle('gizli', durum.mod !== 'faz');
    boya(); ortaBilgi(durum.secili ? bySym[durum.secili] : bySym.Fe);
  });
  $('#sicaklik').addEventListener('input', function () {
    durum.T = +this.value; $('#sicaklik-deger').textContent = durum.T + ' K (' + Math.round(durum.T - 273.15) + ' °C)'; boya();
  });

  /* ---------- detay paneli ---------- */
  var SEKMELER = [['genel', 'Genel'], ['ozellik', 'Özellikler'], ['elektron', 'Elektronik yapı'], ['izotop', 'İzotoplar'], ['dft', 'DFT · Pseudopotansiyel'], ['baglanti', 'Bağlantılar']];
  function ac(s, sekme) {
    var e = bySym[s]; if (!e) return;
    durum.secili = s; if (sekme) durum.sekme = sekme;
    if (location.hash !== '#' + s) {
      if (location.hash.length > 1) history.replaceState(null, '', '#' + s); else history.pushState(null, '', '#' + s);
    }
    var k = $('#d-kutu'); k.style.setProperty('--r', 'var(--' + e.kat + ')');
    k.innerHTML = '<span class="z">' + e.z + '</span><span class="sem">' + e.s + '</span><span class="m">' + sayi(e.kutle, 3) + '</span>';
    $('#d-baslik').textContent = e.ad;
    $('#d-alt').innerHTML = esc(e.en) + ' · ' + esc(KAT[e.kat]) + (e.tahmini ? ' (öngörülen)' : '') + ' · ' + (e.grup ? e.grup + '. grup, ' : '') + e.periyot + '. periyot, ' + e.blok + ' bloku';
    $('#d-sekmeler').innerHTML = SEKMELER.map(function (x) { return '<button role="tab" data-sekme="' + x[0] + '" class="' + (x[0] === durum.sekme ? 'etkin' : '') + '">' + x[1] + '</button>'; }).join('');
    sekmeCiz(e);
    $('#detay').classList.remove('gizli'); $('#perde').classList.remove('gizli');
    document.body.style.overflow = 'hidden';
    ortaBilgi(e);
  }
  function kapat(gecmis) {
    $('#detay').classList.add('gizli'); $('#perde').classList.add('gizli'); document.body.style.overflow = '';
    var s = durum.secili; durum.secili = null;
    if (gecmis !== false && location.hash) history.pushState(null, '', location.pathname + location.search);
    var c = s && tablo.querySelector('[data-s="' + s + '"]'); if (c && !$('#tablo-kutu').classList.contains('gizli')) c.focus({ preventScroll: true });
  }
  function komsu(d) { if (!durum.secili) return; var z = bySym[durum.secili].z + d; if (z < 1) z = 118; if (z > 118) z = 1; ac(E[z - 1].s); }
  $('#d-kapat').addEventListener('click', function () { kapat(); });
  $('#perde').addEventListener('click', function () { kapat(); });
  $('#d-onceki').addEventListener('click', function () { komsu(-1); });
  $('#d-sonraki').addEventListener('click', function () { komsu(1); });
  $('#d-sekmeler').addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    durum.sekme = b.dataset.sekme;
    this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('etkin', x === b); });
    sekmeCiz(bySym[durum.secili]); $('#d-govde').scrollTop = 0;
  });
  $('#d-govde').addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-kopyala]'); if (b) { kopyala(document.getElementById(b.dataset.kopyala).textContent); return; }
    var g = ev.target.closest('[data-git]'); if (g) { ev.preventDefault(); ac(g.dataset.git, g.dataset.sekme); }
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT') return;
    if (durum.secili) {
      if (ev.key === 'Escape') kapat();
      else if (ev.key === 'ArrowRight') komsu(1);
      else if (ev.key === 'ArrowLeft') komsu(-1);
    } else if (ev.key === '/') { ev.preventDefault(); $('#ara').focus(); }
  });
  // Mobilde kaydırarak element değiştirme
  (function () {
    var x0 = null, y0 = 0;
    $('#d-govde').addEventListener('touchstart', function (e) { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
    $('#d-govde').addEventListener('touchend', function (e) {
      if (x0 == null) return; var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0; x0 = null;
      if (Math.abs(dx) > 80 && Math.abs(dy) < 40 && !e.target.closest('pre,.izo-kutu,table')) komsu(dx < 0 ? 1 : -1);
    }, { passive: true });
  })();
  window.addEventListener('popstate', hashOku);
  function hashOku() {
    var s = decodeURIComponent(location.hash.slice(1));
    if (s && bySym[s]) ac(s); else if (durum.secili) kapat(false);
  }

  function satirlar(L) {
    return '<table class="tablo-ozellik">' + L.filter(function (r) { return r && r[1] != null && r[1] !== '—' && r[1] !== ''; }).map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</table>';
  }
  function yb(e) {
    if (!e.yb) return '—';
    return '<span class="etiketler">' + e.yb.map(function (o) { return '<span class="etiket' + (e.yb_ana && e.yb_ana.indexOf(o) >= 0 ? ' ana' : '') + '">' + (o > 0 ? '+' + o : o) + '</span>'; }).join('') + '</span>';
  }

  function sekmeCiz(e) {
    var g = $('#d-govde'), s = durum.sekme, h = '';
    if (s === 'genel') {
      h += '<p class="ozet-tr">' + esc(e.tr) + '</p>';
      h += '<h3>Temel bilgiler</h3>' + satirlar([
        ['Atom numarası (Z)', e.z], ['Sembol', '<b>' + e.s + '</b>'], ['Ad (Türkçe / İngilizce)', esc(e.ad) + ' / ' + esc(e.en)],
        ['Kategori', esc(KAT[e.kat]) + (e.tahmini ? ' <span class="kucuk-not">(öngörülen)</span>' : '')],
        ['Grup · periyot · blok', (e.grup || '—') + ' · ' + e.periyot + ' · ' + e.blok],
        ['Standart atom kütlesi', sayi(e.kutle, 6) + ' u' + (e.kutle_hata ? ' <span class="kucuk-not">± ' + e.kutle_hata + '</span>' : '')],
        ['Faz (298 K)', esc(faz(e, 298))],
        ['Elektron dizilimi', '<span class="ek">' + ust(e.eks) + '</span>'],
        ['Görünüş', esc(e.gorunus)],
        ['Keşfeden', esc(e.kesfeden)], ['Keşif yılı / yeri', (e.kesif_yil || '—') + (e.kesif_yer ? ' · ' + esc(e.kesif_yer) : '')],
        ['Adlandıran', esc(e.adlandiran)], ['Adın kökeni', esc(e.ad_koken)],
        ['CAS numarası', esc(e.cas)], ['Radyoaktif', e.radyoaktif ? 'Evet — kararlı izotopu yok' : 'Hayır'],
        ['Goldschmidt sınıfı', esc({ litophile: 'litofil (kayaç seven)', siderophile: 'siderofil (demir seven)', chalcophile: 'kalkofil (kükürt seven)', atmophile: 'atmofil (gaz)', synthetic: 'yapay' }[e.goldschmidt] || e.goldschmidt)]
      ]);
      if (e.ozet) h += '<h3>Özet (Wikipedia, İngilizce)</h3><p class="ing">' + esc(e.ozet) + '</p>';
      if (e.aciklama || e.kullanim || e.elde) {
        h += '<details class="ing"><summary>Açıklama, kullanım ve elde ediliş (İngilizce kaynak metni)</summary>';
        if (e.aciklama) h += '<p><b>Description.</b> ' + esc(e.aciklama) + '</p>';
        if (e.kullanim) h += '<p><b>Uses.</b> ' + esc(e.kullanim) + '</p>';
        if (e.elde) h += '<p><b>Sources.</b> ' + esc(e.elde) + '</p>';
        h += '</details>';
      }
    } else if (s === 'ozellik') {
      h += '<h3>Termodinamik</h3>' + satirlar([
        ['Yoğunluk', e.yogunluk != null ? sayi(e.yogunluk) + ' g/cm³' + (e.faz === 'gaz' ? ' <span class="kucuk-not">(gaz, STP)</span>' : '') : null],
        ['Erime noktası', e.erime != null ? sicaklik(e.erime) : null], ['Kaynama noktası', e.kaynama != null ? sicaklik(e.kaynama) : null],
        ['Erime ısısı', e.erime_isisi != null ? birim(e.erime_isisi, 'kJ/mol') : null], ['Buharlaşma ısısı', e.buhar_isisi != null ? birim(e.buhar_isisi, 'kJ/mol') : null],
        ['Özgül ısı', e.oz_isi != null ? birim(e.oz_isi, 'J/(g·K)') : null], ['Molar ısı kapasitesi', e.molar_isi != null ? birim(e.molar_isi, 'J/(mol·K)') : null],
        ['Molar hacim', e.molar_hacim != null ? birim(e.molar_hacim, 'cm³/mol') : null]
      ]);
      h += '<h3>Katı hâl ve taşınım</h3>' + satirlar([
        ['Kristal yapı', e.kristal ? esc(D.KRISTAL_AD[e.kristal] || e.kristal) + ' <span class="kucuk-not">(' + e.kristal + ')</span>' : null],
        ['Örgü sabiti (a)', e.orgu != null ? birim(e.orgu, 'Å') : null],
        ['Isıl iletkenlik', e.isil_iletkenlik != null ? birim(e.isil_iletkenlik, 'W/(m·K)') : null],
        ['Elektriksel özdirenç', e.ozdirenc != null ? birim(e.ozdirenc, 'Ω·m') : null],
        ['Ses hızı', e.ses_hizi != null ? birim(e.ses_hizi, 'm/s') : null],
        ['Hacim modülü', e.hacim_mod != null ? birim(e.hacim_mod, 'GPa') : null], ['Young modülü', e.young != null ? birim(e.young, 'GPa') : null],
        ['Mohs sertliği', e.mohs != null ? sayi(e.mohs) : null]
      ]);
      h += '<h3>Bolluk</h3>' + satirlar([
        ['Yer kabuğu', e.kabuk_bolluk != null ? birim(e.kabuk_bolluk, 'mg/kg') : null],
        ['Deniz suyu', e.deniz_bolluk != null ? birim(e.deniz_bolluk, 'mg/L') : null]
      ]);
      h += '<p class="kucuk-not">Değerler oda koşullarındaki en kararlı allotropa aittir; kaynaklar arasında küçük farklar olabilir. Gaz elementlerin örgü sabiti düşük sıcaklıktaki katı fazına aittir.</p>';
    } else if (s === 'elektron') {
      h += '<h3>Elektron dizilimi</h3>' + satirlar([
        ['Soy gaz gösterimi', '<span class="ek">' + ust(e.eks) + '</span>' + (String(e.eks).charAt(0) === '*' ? ' <span class="kucuk-not">(* öngörülen)</span>' : '')],
        ['Tam dizilim', '<span class="ek">' + ust(e.ek) + '</span>'],
        ['Kabuk başına elektron', e.kabuk ? e.kabuk.join(', ') : null]
      ]);
      h += '<div class="izgara2" style="margin-top:10px"><div class="svg-kutu">' + bohr(e) + '</div><div><h3 style="margin-top:4px">Değerlik orbitalleri</h3>' + orbitaller(e) + '<p class="kucuk-not">Hund kuralına göre doldurulmuş kutu diyagramı (temel durum).</p></div></div>';
      h += '<h3>Yükseltgenme basamakları</h3>' + yb(e) + '<p class="kucuk-not">Vurgulananlar en yaygın olanlar.</p>';
      h += '<h3>Atomik özellikler</h3>' + satirlar([
        ['Elektronegatiflik (Pauling)', e.en_p != null ? sayi(e.en_p) : null], ['Elektronegatiflik (Allen)', e.en_allen != null ? birim(e.en_allen, 'eV') : null],
        ['Elektron ilgisi', e.ea != null ? birim(e.ea, 'eV') + ' <span class="kucuk-not">(' + sayi(e.ea * 96.485, 1) + ' kJ/mol)</span>' : null],
        ['1. iyonlaşma enerjisi', e.ie && e.ie[0] != null ? birim(e.ie[0], 'eV') + ' <span class="kucuk-not">(' + sayi(e.ie[0] * 96.485, 1) + ' kJ/mol)</span>' : null],
        ['Atom yarıçapı', e.r_at != null ? birim(e.r_at, 'pm') : null], ['Kovalent yarıçap (Pyykkö)', e.r_kov != null ? birim(e.r_kov, 'pm') : null],
        ['van der Waals yarıçapı', e.r_vdw != null ? birim(e.r_vdw, 'pm') : null], ['Metalik yarıçap', e.r_met != null ? birim(e.r_met, 'pm') : null],
        ['Dipol polarizebilite', e.polarize != null ? birim(e.polarize, 'a.u. (a₀³)') : null]
      ]);
      if (e.ie && e.ie.length > 1) h += '<h3>Ardışık iyonlaşma enerjileri</h3><div class="svg-kutu">' + ieGrafik(e) + '</div>';
    } else if (s === 'izotop') {
      if (!e.izotop || !e.izotop.length) h += '<p>İzotop verisi yok.</p>';
      else {
        h += '<div class="izo-kutu"><table class="izo-tablo"><thead><tr><th>İzotop</th><th>Kütle (u)</th><th>Doğal bolluk</th><th>Yarı ömür</th><th>Spin</th><th>g-çarpanı</th><th>Q (barn)</th></tr></thead><tbody>';
        e.izotop.forEach(function (i) {
          h += '<tr><td><sup>' + i.a + '</sup>' + e.s + '</td><td>' + sayi(i.m, 6) + '</td><td>' + (i.bol != null ? sayi(i.bol, 4) + ' %' : '—') + '</td><td>' + (i.kararli ? '<span class="kararli">kararlı</span>' : yariOmur(i.yo)) + '</td><td>' + esc(i.spin || '—') + '</td><td>' + (i.g != null ? sayi(i.g, 4) : '—') + '</td><td>' + (i.q != null ? sayi(i.q, 4) : '—') + '</td></tr>';
        });
        h += '</tbody></table></div><p class="kucuk-not">Kararlı izotoplar ve yarı ömrü bir günden uzun olanlar gösterilir. Spin ≠ 0 olan çekirdekler NMR\'da görünür; g-çarpanı ve kuadrupol momenti (Q) NMR/EPR ve aşırı ince yapı hesaplarında (ör. QE GIPAW) kullanılır.</p>';
      }
    } else if (s === 'dft') h += dftSekme(e);
    else if (s === 'baglanti') h += baglantilar(e);
    g.innerHTML = h;
  }
  var BIRIM_TR = { year: 'yıl', kyear: 'bin yıl', Myear: 'milyon yıl', Gyear: 'milyar yıl', Tyear: '× 10¹² yıl', Pyear: '× 10¹⁵ yıl', Eyear: '× 10¹⁸ yıl', Zyear: '× 10²¹ yıl', Yyear: '× 10²⁴ yıl', day: 'gün', hour: 'saat', min: 'dakika', sec: 's', msec: 'ms', usec: 'µs', nsec: 'ns' };
  function yariOmur(y) { if (!y) return '—'; var b = BIRIM_TR[y.b] || y.b; return sayi(y.d, 4) + (b.charAt(0) === '×' ? ' ' : ' ') + b; }

  function bohr(e) {
    var k = e.kabuk || [], n = k.length, W = 260, c = W / 2, r0 = 22, dr = (c - r0 - 10) / Math.max(n, 1);
    var s = '<svg viewBox="0 0 ' + W + ' ' + W + '" role="img" aria-label="Bohr modeli: ' + k.join(', ') + '">';
    s += '<circle cx="' + c + '" cy="' + c + '" r="' + (r0 - 6) + '" fill="var(--' + e.kat + ')" opacity=".9"/><text x="' + c + '" y="' + (c + 5) + '" text-anchor="middle" font-size="14" font-weight="700" fill="#111">' + e.s + '</text>';
    k.forEach(function (sayisi, i) {
      var r = r0 + dr * (i + 1);
      s += '<circle cx="' + c + '" cy="' + c + '" r="' + r + '" fill="none" stroke="var(--cizgi)" stroke-width="1.2"/>';
      for (var j = 0; j < sayisi; j++) {
        var a = (j / sayisi) * Math.PI * 2 - Math.PI / 2 + i * .3;
        s += '<circle cx="' + (c + r * Math.cos(a)).toFixed(1) + '" cy="' + (c + r * Math.sin(a)).toFixed(1) + '" r="' + (sayisi > 24 ? 2.2 : 3) + '" fill="var(--vurgu)"/>';
      }
    });
    return s + '</svg><div class="kucuk-not" style="text-align:center">Bohr modeli · kabuklar: ' + k.join(' · ') + '</div>';
  }
  function orbitaller(e) {
    var t = String(e.eks || '').replace('*', '').replace(/\[[A-Za-z]+\]/, '').trim();
    if (!t) return '';
    var KUTU = { s: 1, p: 3, d: 5, f: 7 };
    return '<div class="orbitaller">' + t.split(/\s+/).map(function (p) {
      var m = p.match(/^(\d)([spdf])(\d*)$/); if (!m) return '';
      var n = KUTU[m[2]], el = m[3] === '' ? 1 : +m[3], kutular = [];
      for (var i = 0; i < n; i++) kutular.push((el > i ? '↑' : '') + (el > n + i ? '↓' : ''));
      return '<div class="orb"><div class="kutular">' + kutular.map(function (k) { return '<span class="kutu">' + k + '</span>'; }).join('') + '</div><span class="et">' + m[1] + m[2] + '<sup>' + el + '</sup></span></div>';
    }).join('') + '</div>';
  }
  function ieGrafik(e) {
    var v = e.ie.filter(function (x) { return x != null; }), W = 520, H = 180, p = 34, max = Math.log10(Math.max.apply(null, v)), min = Math.log10(Math.min.apply(null, v)) - .2;
    var bw = (W - p - 10) / v.length, s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="İyonlaşma enerjileri">';
    v.forEach(function (x, i) {
      var hh = (Math.log10(x) - min) / (max - min) * (H - 50), X = p + i * bw + 4, Y = H - 22 - hh;
      s += '<rect x="' + X + '" y="' + Y + '" width="' + (bw - 8) + '" height="' + hh + '" rx="3" fill="var(--vurgu)" opacity="' + (.45 + .55 * (i + 1) / v.length) + '"/>';
      s += '<text x="' + (X + (bw - 8) / 2) + '" y="' + (Y - 4) + '" text-anchor="middle" font-size="10.5" fill="var(--yazi)">' + (x >= 100 ? Math.round(x) : x.toFixed(1)) + '</text>';
      s += '<text x="' + (X + (bw - 8) / 2) + '" y="' + (H - 7) + '" text-anchor="middle" font-size="10.5" fill="var(--soluk)">' + (i + 1) + '.</text>';
    });
    return s + '<text x="4" y="14" font-size="10.5" fill="var(--soluk)">eV (log)</text></svg>';
  }

  function dftSekme(e) {
    var d = e.dft || {}, h = '', y = D.yapi(e);
    h += '<div class="bilgi">Bu sekme, <b>yoğunluk fonksiyoneli teorisi (DFT)</b> hesaplarına başlarken gereken element bilgilerini ve pseudopotansiyel kütüphanelerine bağlantıları toplar. Kesme enerjileri pseudopotansiyele özgüdür: değerleri her zaman indirdiğiniz dosyanın tablosundan alın ve yakınsama testi yapın.</div>';
    h += '<h3>Özet</h3><div class="dft-ozet">';
    h += '<div class="k"><small>Değerlik dizilimi</small><b>' + ust(String(e.eks || '').replace('*', '')) + '</b></div>';
    if (d.mp_potcar) h += '<div class="k"><small>VASP POTCAR (Materials Project)</small><b>' + esc(d.mp_potcar) + '</b><small>' + esc(D.potcarAcikla(d.mp_potcar)) + '</small></div>';
    if (d.pbe54 && d.pbe54 !== d.mp_potcar) h += '<div class="k"><small>PBE.54 temel set</small><b>' + esc(d.pbe54) + '</b><small>' + esc(D.potcarAcikla(d.pbe54)) + '</small></div>';
    if (d.pbe64 && d.pbe64 !== d.pbe54) h += '<div class="k"><small>PBE.64 temel set</small><b>' + esc(d.pbe64) + '</b><small>' + esc(D.potcarAcikla(d.pbe64)) + '</small></div>';
    if (d.hubbard_u) h += '<div class="k"><small>Hubbard U (MP, oksit/florür)</small><b>' + (d.hubbard_u.O || d.hubbard_u.F) + ' eV</b><small>d orbitali, Dudarev</small></div>';
    if (d.magmom) h += '<div class="k"><small>Başlangıç manyetik moment</small><b>' + d.magmom + ' μB</b><small>MP varsayılanı' + (d.magmom_iyon ? '; ' + Object.keys(d.magmom_iyon).map(function (k) { return k + ': ' + d.magmom_iyon[k]; }).join(', ') : '') + '</small></div>';
    if (e.kristal) h += '<div class="k"><small>Kristal yapı (deneysel)</small><b>' + esc(e.kristal) + (e.orgu ? ', a = ' + e.orgu + ' Å' : '') + '</b><small>' + esc(D.KRISTAL_AD[e.kristal] || '') + '</small></div>';
    h += '<div class="k"><small>Metalik mi?</small><b>' + (D.METAL[e.kat] ? 'Evet' : 'Hayır') + '</b><small>' + (D.METAL[e.kat] ? 'smearing kullanın' : 'sabit doluluk / küçük smearing') + '</small></div>';
    h += '</div>';
    var n = D.notlar(e);
    if (n.length) { h += '<h3>Hesap notları</h3>'; n.forEach(function (x) { h += '<div class="' + x.t + '">' + esc(x.m) + '</div>'; }); }

    h += '<h3>Pseudopotansiyel kütüphaneleri</h3><div class="bag-liste">';
    D.KUTUPHANELER.forEach(function (k) {
      h += '<a class="bag" href="' + k.url + '" target="_blank" rel="noopener"><span class="ok">↗</span><strong>' + esc(k.ad) + ' <span class="etiket">' + esc(k.kod) + '</span></strong><small>' + esc(k.not) + '</small></a>';
    });
    h += '</div><p class="kucuk-not">Tablolarda ' + e.s + ' satırını bulun. SSSP ve PseudoDojo sayfaları element tablosu olarak açılır; dosyayı indirip <code>pseudo_dir</code> klasörüne koyun.</p>';

    h += '<h3>' + esc(e.ad) + ' içeren yapılar</h3><div class="bag-liste">';
    h += '<a class="bag" href="https://next-gen.materialsproject.org/materials?formula=' + e.s + '" target="_blank" rel="noopener"><span class="ok">↗</span><strong>Materials Project — ' + e.s + ' elementel fazları</strong><small>DFT ile hesaplanmış yapılar, bant yapısı, durum yoğunluğu, elastik sabitler; CIF/POSCAR indirme.</small></a>';
    h += '<a class="bag" href="https://next-gen.materialsproject.org/materials?chemsys=' + e.s + '-*" target="_blank" rel="noopener"><span class="ok">↗</span><strong>Materials Project — ' + e.s + ' içeren ikili bileşikler</strong><small>' + e.s + '-X kimyasal sistemleri.</small></a>';
    h += '<a class="bag" href="https://oqmd.org/materials/composition/' + e.s + '" target="_blank" rel="noopener"><span class="ok">↗</span><strong>OQMD — ' + e.s + '</strong><small>Open Quantum Materials Database: oluşum enerjileri ve kararlılık.</small></a>';
    h += '<a class="bag" href="https://www.crystallography.net/cod/result.php?el1=' + e.s + '&strictmin=1&strictmax=1" target="_blank" rel="noopener"><span class="ok">↗</span><strong>COD — deneysel kristal yapılar</strong><small>Crystallography Open Database\'de yalnız ' + e.s + ' içeren CIF\'ler.</small></a>';
    h += '</div>';

    var qe = D.qeGirdi(e);
    if (qe) {
      h += '<h3>Quantum ESPRESSO girdi şablonu (pw.x)</h3><p class="kucuk-not">' + esc(y.ad) + ' yapısı için başlangıç girdisi. Örgü sabiti deneysel değerdir; <code>vc-relax</code> ile gevşetin, kesme enerjisi ve k-noktası yakınsamasını test edin.</p>';
      h += '<div class="kod-kutu"><button class="dugme kucuk kopyala" data-kopyala="qe-kod">Kopyala</button><pre id="qe-kod">' + esc(qe) + '</pre></div>';
      var v = D.vaspGirdi(e);
      h += '<h3>VASP başlangıç dosyaları</h3>';
      h += '<div class="kod-kutu"><button class="dugme kucuk kopyala" data-kopyala="poscar-kod">Kopyala</button><pre id="poscar-kod">' + esc(v.poscar) + '</pre></div>';
      h += '<div class="kod-kutu"><button class="dugme kucuk kopyala" data-kopyala="incar-kod">Kopyala</button><pre id="incar-kod">' + esc(v.incar) + '</pre></div>';
      if (v.potcar) h += '<p class="kucuk-not">POTCAR: <code>' + esc(v.potcar) + '</code></p>';
    } else if (e.kristal) {
      h += '<h3>Girdi şablonu</h3><div class="bilgi">' + esc(D.KRISTAL_AD[e.kristal] || e.kristal) + ' yapısı çok atomlu ya da düşük simetrili bir birim hücre gerektirir. Başlangıç yapısını Materials Project ya da COD\'den CIF olarak indirip <code>cif2cell</code>, ASE veya pymatgen ile QE/VASP girdisine çevirin.</div>';
    }
    h += '<h3>Kaynak</h3><p class="kucuk-not">POTCAR seçimleri, Hubbard U ve MAGMOM değerleri pymatgen\'in Materials Project girdi setlerinden (MPRelaxSet, PBE54Base, PBE64Base, VASPIncarBase) alınmıştır. Kristal yapı ve örgü sabiti: mendeleev.</p>';
    return h;
  }

  var WEBEL = { Aluminum: 'aluminium', Cesium: 'caesium' };
  function baglantilar(e) {
    var en = e.en, ad = e.ad.replace(/ \(.+\)$/, '');
    var L = [
      ['Vikipedi (Türkçe)', 'https://tr.wikipedia.org/w/index.php?search=' + encodeURIComponent(ad + ' (element)') + '&title=%C3%96zel:Ara&go=Git', 'Türkçe ansiklopedi maddesi'],
      ['Wikipedia (English)', e.wiki || 'https://en.wikipedia.org/wiki/' + en, 'Ayrıntılı İngilizce madde'],
      ['PubChem', 'https://pubchem.ncbi.nlm.nih.gov/element/' + e.z, 'NIH: özellikler, güvenlik, bileşikler, kaynakça'],
      ['Royal Society of Chemistry', 'https://www.rsc.org/periodic-table/element/' + e.z + '/' + en.toLowerCase(), 'Tarihçe, kullanım, izotoplar, podcast'],
      ['WebElements', 'https://www.webelements.com/' + (WEBEL[en] || en.toLowerCase()) + '/', 'Fiziksel, atomik, kristal ve termokimyasal veriler'],
      ['NIST — atom spektrumları (ASD)', 'https://physics.nist.gov/cgi-bin/ASD/energy1.pl?spectrum=' + e.s + '+I&units=1&format=0&output=0&page_size=15&multiplet_ordered=0&conf_out=on&term_out=on&level_out=on&j_out=on&submit=Retrieve+Data', 'Nötr atomun enerji seviyeleri ve terimleri'],
      ['NIST — iyonlaşma enerjileri', 'https://physics.nist.gov/cgi-bin/ASD/ie.pl?spectra=' + e.s + '&units=1&at_num_out=on&el_name_out=on&ion_charge_out=on&ip_out=on&submit=Retrieve+Data', 'Tüm iyonlaşma basamakları, kaynaklarıyla'],
      ['Materials Project', 'https://next-gen.materialsproject.org/materials?formula=' + e.s, 'Hesaplanmış kristal yapılar ve özellikler'],
      ['Mineraller (mindat)', 'https://www.mindat.org/chemsearch.php?inc=' + e.s, e.ad + ' içeren mineraller']
    ];
    var h = '<div class="bag-liste">';
    L.forEach(function (x) { h += '<a class="bag" href="' + x[1] + '" target="_blank" rel="noopener"><span class="ok">↗</span><strong>' + esc(x[0]) + '</strong><small>' + esc(x[2]) + '</small></a>'; });
    h += '</div><h3>Komşular</h3><div class="etiketler">';
    var kom = [];
    E.forEach(function (o) {
      if (o.z === e.z) return;
      if ((o.x === e.x && Math.abs(o.y - e.y) === 1 && o.y <= 7 && e.y <= 7) || (o.y === e.y && Math.abs(o.x - e.x) === 1)) kom.push(o);
    });
    kom.forEach(function (o) { h += '<a href="#' + o.s + '" class="etiket" data-git="' + o.s + '">' + o.s + ' · ' + esc(o.ad) + '</a>'; });
    return h + '</div>';
  }

  /* ---------- tema, kurulum ---------- */
  function tema(t) { document.documentElement.dataset.theme = t; try { localStorage.setItem('pt-tema', t); } catch (x) { } }
  $('#tema').addEventListener('click', function () { tema(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'); });
  try {
    var kt = localStorage.getItem('pt-tema'); if (kt) tema(kt); else if (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches) tema('light');
  } catch (x) { }
  var kurOlay = null;
  window.addEventListener('beforeinstallprompt', function (ev) { ev.preventDefault(); kurOlay = ev; $('#kur').classList.remove('gizli'); });
  $('#kur').addEventListener('click', function () { if (kurOlay) { kurOlay.prompt(); kurOlay = null; $('#kur').classList.add('gizli'); } });
  var android = /\bPeriyodikTabloApp\b/.test(navigator.userAgent);
  if (android) { $('#apk').classList.add('gizli'); document.querySelectorAll('.dipnot a[href^="/posts"]').forEach(function (a) { a.href = 'https://yusuf-physics.github.io/posts/periyodik-tablo/'; }); }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(function () { });

  /* ---------- başlat ---------- */
  tabloKur(); boya();
  try { if (localStorage.getItem('pt-gorunum') === 'liste') document.querySelector('[data-gorunum="liste"]').click(); } catch (x) { }
  hashOku();
})();
