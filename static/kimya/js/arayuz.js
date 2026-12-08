/* Kimya Simülatörü — arayüz */
(function () {
  'use strict';
  var V = window.KIMYA_VERI, M = window.KimyaMotor, MAT = window.KIMYA_MATRIS;
  var KIM = V.kimyasallar;
  var fm = M.fm, sayi = M.sayi;
  var KISA = ['Ek risk yok', 'Düşük', 'Orta', 'Yüksek', 'Çok yüksek'];
  var KAT = {}; V.kategoriler.forEach(function (k) { KAT[k.id] = k; });

  /* ---------- yardımcılar ---------- */
  function $(s, k) { return (k || document).querySelector(s); }
  function $$(s, k) { return Array.prototype.slice.call((k || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function birim(f) { return f.tip === 'kati' ? 'g' : f.tip === 'gaz' ? 'L' : 'mL'; }
  function rozet(s, metin) { return '<span class="risk r' + s + '" data-s="' + s + '">' + esc(metin || KISA[s]) + '</span>'; }
  function normal(s) {
    return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, function (c) { return { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' }[c]; }).replace(/[^a-z0-9]/g, '');
  }
  function css(v) { return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
  function karanlik() { return document.documentElement.getAttribute('data-theme') !== 'light'; }
  function paletim() {
    return karanlik() ? ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef', '#eb6263']
      : ['#257de0', '#f47230', '#00b894', '#f2a600', '#ee7fac', '#008a17', '#6a4ce2', '#ec4647'];
  }
  function riskRenk(s) { return css('--r' + s); }
  function yuvarla(x) { if (!(x > 0)) return 0; var e = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x / e) * e; }
  function sayiG(x, b) { return sayi(x, b == null ? 2 : b); }
  function kisaAd(k) { var a = k.ad.replace(/\s*\(.*\)\s*/g, ''); return a.length > 28 ? a.slice(0, 26) + '…' : a; }

  var arananlar = V.liste.map(function (k) {
    return { k: k, s: normal([k.ad, k.id, k.formul].concat(k.diger || []).join(' ')), f: normal(k.formul) };
  });
  function ara(q, n) {
    q = normal(q); if (!q) return [];
    var r = [];
    arananlar.forEach(function (a) {
      var i = a.s.indexOf(q); if (i < 0) return;
      var p = (normal(a.k.ad).indexOf(q) === 0 ? 0 : 2) + (a.f === q ? -1 : 0) + i / 200;
      r.push({ k: a.k, p: p });
    });
    r.sort(function (a, b) { return a.p - b.p; });
    return r.slice(0, n || 12).map(function (x) { return x.k; });
  }
  function aramaKutusu(input, kutu, sec) {
    var sonuc = [], aktif = 0;
    function goster() {
      sonuc = ara(input.value, 14);
      if (!sonuc.length) { kutu.classList.add('gizli'); return; }
      aktif = Math.min(aktif, sonuc.length - 1);
      kutu.innerHTML = sonuc.map(function (k, i) {
        return '<div data-i="' + i + '" class="' + (i === aktif ? 'sec' : '') + '"><i class="nokta" style="background:' + KAT[k.kat].renk + '"></i>' + esc(k.ad) + '<small>' + esc(fm(k.formul)) + '</small></div>';
      }).join('');
      kutu.classList.remove('gizli');
    }
    input.addEventListener('input', function () { aktif = 0; goster(); });
    input.addEventListener('focus', goster);
    input.addEventListener('blur', function () { setTimeout(function () { kutu.classList.add('gizli'); }, 150); });
    input.addEventListener('keydown', function (e) {
      if (kutu.classList.contains('gizli')) return;
      if (e.key === 'ArrowDown') { aktif = Math.min(sonuc.length - 1, aktif + 1); goster(); e.preventDefault(); }
      else if (e.key === 'ArrowUp') { aktif = Math.max(0, aktif - 1); goster(); e.preventDefault(); }
      else if (e.key === 'Enter' && sonuc[aktif]) { sec(sonuc[aktif]); input.value = ''; kutu.classList.add('gizli'); e.preventDefault(); }
      else if (e.key === 'Escape') kutu.classList.add('gizli');
    });
    kutu.addEventListener('mousedown', function (e) {
      var d = e.target.closest('[data-i]'); if (!d) return;
      e.preventDefault(); sec(sonuc[+d.dataset.i]); input.value = ''; kutu.classList.add('gizli');
    });
  }
  function maddeSecici(sel, secili) {
    var h = '';
    V.kategoriler.forEach(function (c) {
      h += '<optgroup label="' + esc(c.ad) + '">';
      V.liste.forEach(function (k) { if (k.kat === c.id) h += '<option value="' + k.id + '"' + (k.id === secili ? ' selected' : '') + '>' + esc(k.ad) + '</option>'; });
      h += '</optgroup>';
    });
    sel.innerHTML = h;
  }
  function formSecici(sel, id, secili) {
    sel.innerHTML = KIM[id].formlar.map(function (f, i) { return '<option value="' + i + '"' + (i === secili ? ' selected' : '') + '>' + esc(f.ad) + ' (' + birim(f) + ')</option>'; }).join('');
  }

  /* ---------- sekmeler ve adres ---------- */
  var SEKMELER = [['lab', 'Laboratuvar'], ['maddeler', 'Maddeler'], ['matris', 'Uyumluluk matrisi'], ['oran', 'Oran tarayıcı'], ['titrasyon', 'Titrasyon'], ['deneyler', 'Hazır deneyler'], ['rehber', 'Güvenlik rehberi']];
  var aktifSekme = 'lab';
  function sekmeAc(id, adresGuncelle) {
    if (!$('#s-' + id)) id = 'lab';
    aktifSekme = id;
    $$('.sekmeler button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.s === id ? 'true' : 'false'); });
    $$('.sayfa').forEach(function (s) { s.classList.toggle('aktif', s.id === 's-' + id); });
    if (id === 'matris') matrisCiz();
    if (id === 'oran' && !oranVeri) oranCalistir();
    if (id === 'titrasyon' && !titreVeri) titreCalistir();
    if (id === 'oran' || id === 'titrasyon') setTimeout(function () { grafikleriYenile(); }, 0);
    if (adresGuncelle !== false) adresYaz();
    window.scrollTo(0, 0);
  }
  function adresYaz() {
    var h = '#' + aktifSekme;
    if (aktifSekme === 'lab' && D.bil.length) h += '?' + D.bil.map(function (b) { return b.id + ':' + b.form + ':' + +b.miktar.toPrecision(4); }).join(',') + '&oda=' + D.oda + '&t=' + D.T0;
    if (aktifSekme === 'maddeler' && seciliMadde) h += '/' + seciliMadde;
    if (location.hash !== h) history.replaceState(null, '', h);
  }
  function adresOku() {
    var h = decodeURIComponent(location.hash.slice(1));
    if (!h) return false;
    var m = h.match(/^([a-z]+)(?:\/([a-z0-9]+))?(?:\?(.*))?$/);
    if (!m) return false;
    if (m[1] === 'lab' && m[3]) {
      var q = {}; m[3].split('&').forEach(function (p, i) { if (i === 0 && p.indexOf('=') < 0) q.b = p; else { var kv = p.split('='); q[kv[0]] = kv[1]; } });
      D.bil = (q.b || '').split(',').map(function (s) { var p = s.split(':'); return { id: p[0], form: +p[1] || 0, miktar: +p[2] }; })
        .filter(function (b) { return KIM[b.id] && KIM[b.id].formlar[b.form] && b.miktar >= 0; });
      if (+q.oda > 0) D.oda = +q.oda;
      if (q.t != null && isFinite(+q.t)) D.T0 = +q.t;
    }
    if (m[1] === 'maddeler' && m[2] && KIM[m[2]]) seciliMadde = m[2];
    sekmeAc(m[1], false);
    return true;
  }

  /* ---------- tema ---------- */
  function temaUygula(t) {
    document.documentElement.setAttribute('data-theme', t);
    try { localStorage.setItem('kimya-tema', t); } catch (e) { }
    if (sonR) beherCiz(sonR);
    if (aktifSekme === 'matris') matrisCiz();
    grafikleriYenile();
  }

  /* =====================================================================
     LABORATUVAR
     ===================================================================== */
  var D = { bil: [], oda: 10, T0: 25 };
  var sonR = null;

  function bilesenEkle(id, form, miktar) {
    var k = KIM[id]; if (!k) return;
    form = form || 0;
    if (D.bil.length >= 8) { alert('En çok 8 bileşen eklenebilir.'); return; }
    D.bil.push({ id: id, form: form, miktar: miktar != null ? miktar : k.formlar[form].vars });
    labCiz();
  }
  function oranUygula(a, b) {
    if (D.bil.length < 2) return;
    var x = D.bil[0], y = D.bil[1];
    var top = x.miktar + y.miktar || (KIM[x.id].formlar[x.form].vars + KIM[y.id].formlar[y.form].vars);
    x.miktar = yuvarla(top * a / (a + b)); y.miktar = yuvarla(top * b / (a + b));
    labCiz();
  }

  function labCiz() {
    var kap = $('#bilesenler');
    if (!D.bil.length) {
      kap.innerHTML = '<div class="bos-durum">Yukarıdaki kutuya bir madde adı yazın (ör. <b>çamaşır suyu</b>, <b>tuz ruhu</b>, <b>sirke</b>, <b>H2O2</b>) ya da aşağıdaki hızlı seçimlerden ekleyin. En çok 8 bileşen karıştırılabilir.</div>';
    } else {
      var topM = 0; D.bil.forEach(function (b) { topM += b.miktar; });
      kap.innerHTML = D.bil.map(function (b, i) {
        var k = KIM[b.id], f = k.formlar[b.form], u = birim(f);
        var maks = Math.max(f.vars * 5, b.miktar * 1.5, 1);
        var mol = 0;
        if (f.tip === 'kati') mol = b.miktar * (f.w || 100) / 100 / k.mm;
        else if (f.tip === 'gaz') mol = b.miktar / M.MOLAR_HACIM;
        else mol = b.miktar * (f.d || 1) * (f.w == null || (k.id === 'su') ? 100 : f.w) / 100 / k.mm;
        return '<div class="bilesen" data-i="' + i + '">' +
          '<div class="bilesen-bas"><i class="nokta" style="background:' + KAT[k.kat].renk + '"></i><strong data-ac="' + k.id + '" title="Madde kartını aç">' + esc(k.ad) + '</strong>' +
          '<span class="sira">' + esc(fm(k.formul)) + '</span><button class="mini" data-sil="' + i + '" title="Kaldır" aria-label="Kaldır">✕</button></div>' +
          '<div class="bilesen-satir"><select data-form="' + i + '" aria-label="Form">' + k.formlar.map(function (ff, j) { return '<option value="' + j + '"' + (j === b.form ? ' selected' : '') + '>' + esc(ff.ad) + '</option>'; }).join('') + '</select>' +
          '<div class="miktar"><input type="number" min="0" step="any" value="' + +b.miktar.toPrecision(4) + '" data-mik="' + i + '" aria-label="Miktar"><span>' + u + '</span></div></div>' +
          '<input type="range" min="0" max="' + maks + '" step="' + (maks / 200) + '" value="' + b.miktar + '" data-kay="' + i + '" aria-label="Miktar kaydırıcı">' +
          '<div class="bilesen-alt"><span>≈ ' + sayiG(mol, 3) + ' mol ' + esc(fm(k.formul)) + '</span><span>' + (D.bil.length > 1 && topM > 0 ? '%' + sayi(b.miktar / topM * 100, 0) + ' pay' : '') + '</span></div></div>';
      }).join('');
    }
    // oran satırı
    var or = $('#oran-satir');
    if (D.bil.length >= 2) {
      var en = Math.min.apply(null, D.bil.map(function (b) { return b.miktar; }).filter(function (x) { return x > 0; })) || 1;
      or.innerHTML = '<b>Karışım oranı:</b> ' + D.bil.map(function (b) { return sayi(b.miktar / en, 2); }).join(' : ') +
        ' <span class="kucuk-not">(' + D.bil.map(function (b) { return birim(KIM[b.id].formlar[b.form]); }).join(' : ') + ')</span>' +
        '<div class="hizli" style="margin-top:6px">' + [[1, 1], [1, 2], [2, 1], [1, 4], [4, 1], [1, 10], [10, 1]].map(function (p) { return '<button data-oran="' + p[0] + ',' + p[1] + '">' + p[0] + ':' + p[1] + '</button>'; }).join('') + '</div>';
      or.classList.remove('gizli');
    } else or.classList.add('gizli');
    hesapla();
  }

  function hesapla() {
    adresYaz();
    if (!D.bil.length) { sonR = null; $('#sonuc').innerHTML = ''; beherCiz(null); olcuYaz(null); return; }
    var R = M.karistir(D.bil.map(function (b) { return { id: b.id, form: b.form, miktar: b.miktar }; }), { odaM3: D.oda, T0: D.T0 });
    sonR = R;
    beherCiz(R); olcuYaz(R); sonucYaz(R);
  }

  function olcuYaz(R) {
    var o = $('#olcer');
    if (!R) { o.innerHTML = ''; return; }
    var gazL = 0; Object.keys(R.gazlar).forEach(function (k) { gazL += R.gazlar[k].L || 0; });
    o.innerHTML =
      '<div class="olcu"><small>pH</small><b>' + (R.pH == null ? '—' : sayi(R.pH, 2)) + '</b><div class="alt">' + (R.pH == null ? 'sulu faz yok' : R.pH < 2 ? 'kuvvetli asidik' : R.pH < 6.5 ? 'asidik' : R.pH <= 7.5 ? 'nötr' : R.pH <= 12 ? 'bazik' : 'kuvvetli bazik') + '</div>' +
      (R.pH == null ? '' : '<div class="ph-serit"><i style="left:' + Math.max(0, Math.min(100, R.pH / 14 * 100)) + '%"></i></div>') + '</div>' +
      '<div class="olcu"><small>Sıcaklık</small><b>' + sayi(R.T, 1) + ' °C</b><div class="alt">' + (Math.abs(R.dT) < 0.05 ? 'değişim yok' : (R.dT > 0 ? '▲ +' : '▼ −') + sayi(Math.abs(R.dT), 1) + ' °C' + (R.dT > 0 ? ' (ekzotermik)' : ' (endotermik)')) + '</div></div>' +
      '<div class="olcu"><small>Isı</small><b>' + sayi(R.isiKJ, 2) + ' kJ</b><div class="alt">' + (R.isiKJ > 0.01 ? 'açığa çıkan' : R.isiKJ < -0.01 ? 'soğurulan' : '—') + ' · Cp ≈ ' + sayi(R.Cp, 0) + ' J/K</div></div>' +
      '<div class="olcu"><small>Hacim / gaz</small><b>' + sayi(R.hacimL * 1000, 0) + ' mL</b><div class="alt">' + (gazL > 0 ? sayi(gazL, 2) + ' L gaz açığa çıkar' : 'gaz çıkışı yok') + '</div></div>';
  }

  /* ---------- beher çizimi ---------- */
  function beherCiz(R) {
    var svg = $('#beher');
    var W = 300, H = 360, x0 = 60, x1 = 240, yT = 70, yB = 320;
    var kapasiteler = [50, 100, 250, 500, 1000, 2000, 5000, 10000, 25000];
    var hac = R ? R.hacimL * 1000 : 0;
    var kap = kapasiteler.find(function (c) { return c >= hac * 1.3; }) || 25000;
    var ic = yB - yT - 20; // kullanılabilir yükseklik
    var cam = css('--cam'), yazi = css('--muted');
    var s = '<defs><clipPath id="ic"><path d="M' + (x0 + 3) + ' ' + yT + ' L' + (x0 + 3) + ' ' + (yB - 14) + ' Q' + (x0 + 3) + ' ' + (yB - 3) + ' ' + (x0 + 14) + ' ' + (yB - 3) + ' L' + (x1 - 14) + ' ' + (yB - 3) + ' Q' + (x1 - 3) + ' ' + (yB - 3) + ' ' + (x1 - 3) + ' ' + (yB - 14) + ' L' + (x1 - 3) + ' ' + yT + ' Z"/></clipPath>' +
      '<linearGradient id="parlak" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".25" stop-color="#fff" stop-opacity="0"/><stop offset=".85" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>' +
      '<radialGradient id="kor"><stop offset="0" stop-color="#ff5a1f" stop-opacity=".55"/><stop offset="1" stop-color="#ff5a1f" stop-opacity="0"/></radialGradient>' +
      '<filter id="bulut" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="7"/></filter></defs>';
    // ısı parıltısı
    if (R && R.dT > 15) s += '<ellipse cx="150" cy="' + (yB + 10) + '" rx="' + Math.min(150, 60 + R.dT) + '" ry="28" fill="url(#kor)" opacity="' + Math.min(1, R.dT / 60) + '"/>';
    if (R && R.dT < -5) s += '<ellipse cx="150" cy="' + (yB + 10) + '" rx="110" ry="22" fill="#7cc7ff" opacity="' + Math.min(.5, -R.dT / 30) + '" filter="url(#bulut)"/>';
    var sivi = '';
    var yuzey = yB - 3;
    if (R && hac > 0) {
      var top = Math.max(4, ic * hac / kap);
      yuzey = yB - 3 - top;
      // katmanlar: yoğunluğa göre sırala (ağır alta)
      var aq = Math.max(0, R.hacimL - R.katmanlar.reduce(function (t, k) { return t + k.hacim; }, 0));
      var parcalar = [{ h: aq, d: 1.0 + (R.pH != null && (R.pH < 1 || R.pH > 13) ? 0.05 : 0), renk: R.sivisRenk, op: R.sivisOpak, ad: 'sulu faz' }]
        .concat(R.katmanlar.map(function (k) { return { h: k.hacim, d: k.d || 0.8, renk: k.kim.renk || '#e7d9a8', op: 0.45, ad: k.kim.ad }; }))
        .filter(function (p) { return p.h > 0; })
        .sort(function (a, b) { return b.d - a.d; });
      var y = yB - 3;
      parcalar.forEach(function (p) {
        var hh = top * p.h / R.hacimL;
        sivi += '<rect x="0" y="' + (y - hh) + '" width="' + W + '" height="' + (hh + 1) + '" fill="' + p.renk + '" fill-opacity="' + p.op + '"><title>' + esc(p.ad) + '</title></rect>';
        if (parcalar.length > 1) sivi += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + (y - hh) + '" y2="' + (y - hh) + '" stroke="#fff" stroke-opacity=".35" stroke-dasharray="4 3"/>';
        y -= hh;
      });
      sivi += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + yuzey + '" y2="' + yuzey + '" stroke="#fff" stroke-opacity=".5"/>';
      // köpük
      if (R.kopuk) {
        var kh = Math.min(70, 18 + top * 0.25);
        sivi += '<g>';
        for (var i = 0; i < 46; i++) { var cx = x0 + 6 + Math.random() * (x1 - x0 - 12), cy = yuzey - Math.random() * kh, r = 3 + Math.random() * 6; sivi += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#fff" fill-opacity=".8" stroke="#ccc" stroke-opacity=".4"/>'; }
        sivi += '</g>';
      }
    }
    // çökelti
    if (R && R.cokeltiler.length) {
      var yy = yB - 3;
      R.cokeltiler.slice().sort(function (a, b) { return b.g - a.g; }).forEach(function (c) {
        var hh = Math.max(3, Math.min(40, 6 * Math.log10(1 + c.g * 30)));
        var nok = '';
        for (var j = 0; j < 40; j++) nok += '<circle cx="' + (x0 + 6 + Math.random() * (x1 - x0 - 12)) + '" cy="' + (yy - Math.random() * hh) + '" r="' + (1 + Math.random() * 1.8) + '" fill="' + c.renk + '"/>';
        sivi += '<rect x="0" y="' + (yy - hh) + '" width="' + W + '" height="' + hh + '" fill="' + c.renk + '" fill-opacity=".85"><title>' + esc(c.ad + ' (' + c.f + ')') + '</title></rect>' + nok;
        // asılı parçacıklar
        if (yuzey < yy - hh - 10) for (var q = 0; q < 18; q++) sivi += '<circle cx="' + (x0 + 8 + Math.random() * (x1 - x0 - 16)) + '" cy="' + (yuzey + 6 + Math.random() * (yy - hh - yuzey - 10)) + '" r="1.3" fill="' + c.renk + '" opacity=".8"><animate attributeName="cy" dur="' + (4 + Math.random() * 4) + 's" values="' + (yuzey + 10) + ';' + (yy - hh) + '" repeatCount="indefinite"/></circle>';
        yy -= hh;
      });
    }
    // metal kaplama / çöken metal
    if (R && R.depozit.length) R.depozit.forEach(function (d, i) {
      sivi += '<rect x="' + (x0 + 30 + i * 40) + '" y="' + (yB - 12) + '" width="34" height="9" rx="3" fill="' + d.renk + '"><title>' + esc(d.ad) + '</title></rect>';
    });
    // katı / metal parçalar
    if (R) D.bil.forEach(function (b, i) {
      var k = KIM[b.id], f = k.formlar[b.form];
      if (f.tip !== 'kati' || !(b.miktar > 0)) return;
      if (k.kat === 'metal') sivi += '<path d="M' + (x0 + 40 + i * 30) + ' ' + (yB - 4) + ' l8 -14 l16 -3 l8 12 l-6 5 z" fill="#9aa3ad" stroke="#6b737c"><title>' + esc(k.ad) + '</title></path>';
      else if (R.kuru || hac <= 0) sivi += '<path d="M' + (x0 + 25) + ' ' + (yB - 3) + ' Q150 ' + (yB - 30 - Math.min(40, b.miktar)) + ' ' + (x1 - 25) + ' ' + (yB - 3) + ' Z" fill="#eeeae0" opacity=".9"><title>' + esc(k.ad) + ' (katı)</title></path>';
    });
    // kabarcıklar
    var gazMol = 0; if (R) Object.keys(R.gazlar).forEach(function (k) { var g = R.gazlar[k]; if (!g.icsel) gazMol += g.anlik || 0; });
    if (R && gazMol > 0 && hac > 0) {
      var nb = Math.min(40, 6 + Math.round(Math.log10(1 + gazMol * 1000) * 9));
      for (var b2 = 0; b2 < nb; b2++) {
        var bx = x0 + 10 + Math.random() * (x1 - x0 - 20), br = 1.5 + Math.random() * 3, dur = 1 + Math.random() * 2;
        sivi += '<circle cx="' + bx + '" cy="' + (yB - 6) + '" r="' + br + '" fill="none" stroke="#fff" stroke-opacity=".8"><animate attributeName="cy" from="' + (yB - 6) + '" to="' + (yuzey + 2) + '" dur="' + dur + 's" begin="' + (-Math.random() * dur) + 's" repeatCount="indefinite"/></circle>';
      }
    }
    s += '<g clip-path="url(#ic)">' + sivi + '</g>';
    // cam
    s += '<path d="M' + (x0 - 8) + ' ' + (yT - 8) + ' Q' + x0 + ' ' + (yT - 6) + ' ' + x0 + ' ' + yT + ' L' + x0 + ' ' + (yB - 16) + ' Q' + x0 + ' ' + yB + ' ' + (x0 + 16) + ' ' + yB + ' L' + (x1 - 16) + ' ' + yB + ' Q' + x1 + ' ' + yB + ' ' + x1 + ' ' + (yB - 16) + ' L' + x1 + ' ' + (yT - 8) + '" fill="url(#parlak)" stroke="' + cam + '" stroke-width="3" stroke-linejoin="round"/>';
    // ölçek çizgileri
    for (var t = 1; t <= 4; t++) {
      var ty = yB - 3 - ic * t / 5;
      s += '<line x1="' + (x1 - 34) + '" x2="' + (x1 - 6) + '" y1="' + ty + '" y2="' + ty + '" stroke="' + cam + '" stroke-width="1.5"/><text x="' + (x1 - 38) + '" y="' + (ty + 4) + '" text-anchor="end" font-size="10" fill="' + yazi + '">' + (kap * t / 5 >= 1000 ? sayi(kap * t / 5000, 1) + ' L' : sayi(kap * t / 5, 0)) + '</text>';
    }
    s += '<text x="' + (x0 + 10) + '" y="' + (yT + 14) + '" font-size="10" fill="' + yazi + '">' + (kap >= 1000 ? kap / 1000 + ' L' : kap + ' mL') + '</text>';
    // duman, buhar, alev
    if (R) {
      R.duman.forEach(function (d, i) {
        for (var j = 0; j < 4; j++) {
          var cx = 110 + j * 28 + i * 9, dur = 3 + j * 0.7;
          s += '<ellipse cx="' + cx + '" cy="' + (yT - 10) + '" rx="' + (18 + 6 * d.yog) + '" ry="' + (12 + 5 * d.yog) + '" fill="' + d.renk + '" opacity="0" filter="url(#bulut)">' +
            '<animate attributeName="cy" values="' + (yT - 5) + ';' + (yT - 70) + '" dur="' + dur + 's" begin="' + (-j * 0.8) + 's" repeatCount="indefinite"/>' +
            '<animate attributeName="opacity" values="0;' + Math.min(0.85, 0.35 + d.yog * 0.4) + ';0" dur="' + dur + 's" begin="' + (-j * 0.8) + 's" repeatCount="indefinite"/></ellipse>';
        }
      });
      if (R.buhar) for (var w = 0; w < 3; w++) {
        var sx = 120 + w * 30;
        s += '<path d="M' + sx + ' ' + (yT - 4) + ' q-10 -14 0 -28 q10 -14 0 -28" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0"><animate attributeName="opacity" values="0;.6;0" dur="2.4s" begin="' + (-w * 0.8) + 's" repeatCount="indefinite"/><animateTransform attributeName="transform" type="translate" values="0 0;0 -20" dur="2.4s" begin="' + (-w * 0.8) + 's" repeatCount="indefinite"/></path>';
      }
      if (R.alev) {
        s += '<g transform="translate(150 ' + (Math.min(yuzey, yT + 20)) + ')"><path d="M-45 0 C-40 -40 -15 -50 -10 -90 C5 -60 20 -55 15 -100 C40 -60 50 -30 45 0 Z" fill="#ff8a1f" opacity=".85"><animateTransform attributeName="transform" type="scale" values="1 1;1.05 .9;.95 1.08;1 1" dur=".7s" repeatCount="indefinite"/></path>' +
          '<path d="M-25 0 C-20 -25 -5 -35 0 -60 C10 -35 25 -25 22 0 Z" fill="#ffd34a"><animateTransform attributeName="transform" type="scale" values="1 1;.95 1.1;1.05 .92;1 1" dur=".55s" repeatCount="indefinite"/></path></g>';
      }
      // gaz kimliği etiketi
      var gz = Object.keys(R.gazlar).filter(function (k) { return !R.gazlar[k].icsel && R.gazlar[k].pot > 0; });
      if (gz.length) s += '<text x="150" y="22" text-anchor="middle" font-size="13" font-weight="600" fill="' + css('--text') + '">↑ ' + gz.map(function (k) { return fm(M.GAZ[k] ? M.GAZ[k].f : k); }).join(', ') + '</text>';
    } else {
      s += '<text x="150" y="200" text-anchor="middle" font-size="13" fill="' + yazi + '">Boş beher</text>';
    }
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    svg.innerHTML = s;
    // gösterge altı açıklama
    var acik = [];
    if (R) {
      if (R.indikator) acik.push('İndikatör (' + esc(KIM[R.indikator.tur] ? KIM[R.indikator.tur].ad : R.indikator.tur) + ') rengi');
      if (R.katmanlar.length) acik.push(R.katmanlar.length + ' karışmayan organik katman');
      if (R.cokeltiler.length) acik.push('çökelti: ' + R.cokeltiler.map(function (c) { return esc(fm(c.f)); }).join(', '));
      if (R.kopuk) acik.push('köpürme');
      if (R.alev) acik.push('<b>alev / tutuşma</b>');
      if (R.buhar) acik.push('kaynama / buhar');
      if (R.duman.length) acik.push('duman / renkli gaz');
    }
    $('#beher-not').innerHTML = acik.join(' · ');
  }

  /* ---------- sonuç paneli ---------- */
  var KORUMA_GAZ = 'Ortamı hemen terk edin, kapıyı kapatın, dışarıdan havalandırın; gaz dağılmadan geri dönmeyin.';
  function sonucYaz(R) {
    var h = '';
    var rk = R.genelRisk;
    h += '<div class="risk-kart" style="--rk:' + riskRenk(rk) + '"><div class="risk-ikili">' + rozet(rk) + '<span>genel risk</span></div>' +
      '<h2>' + esc(M.SEVIYE_AD[rk]) + '</h2><div class="ozet">' + esc(R.ozet) + '</div>' +
      '<div class="risk-cubuk">' + [0, 1, 2, 3, 4].map(function (i) { return '<span style="' + (i <= rk ? 'background:' + riskRenk(rk) : '') + '"></span>'; }).join('') + '</div>' +
      '<div class="risk-ikili"><span>Karışımın getirdiği risk:</span>' + rozet(R.karisimRisk) + '<span>Maddelerin tek başına riski:</span>' + rozet(R.icselRisk) + (R.asindirici ? '<span>Aşındırıcılık:</span>' + rozet(R.asindirici) : '') + '</div></div>';

    // adımlar
    if (R.adimlar.length) {
      h += '<div class="panel"><h3>Ne olur? — tepkime adımları</h3><div class="adimlar">' + R.adimlar.map(function (a) {
        return '<div class="adim' + (a.icsel ? ' icsel' : '') + '" style="--rk:' + riskRenk(a.seviye || 0) + '"><div class="adim-bas"><strong>' + esc(a.baslik) + '</strong>' + rozet(a.seviye || 0, a.seviye ? null : 'Bilgi') + '</div>' +
          (a.denklem ? '<div class="denk">' + esc(a.denklem) + '</div>' : '') + '<p>' + esc(a.aciklama) + (a.icsel ? ' <i>(maddenin kendi özelliği)</i>' : '') + '</p></div>';
      }).join('') + '</div></div>';
    } else {
      h += '<div class="panel"><h3>Ne olur?</h3><p>Belirgin bir kimyasal tepkime beklenmez: maddeler yalnızca seyrelir ya da fiziksel olarak karışır.</p></div>';
    }

    // gazlar
    var gk = Object.keys(R.gazlar).filter(function (k) { return R.gazlar[k].pot > 0 || R.gazlar[k].L > 0; });
    if (gk.length) {
      h += '<div class="panel"><h3>Açığa çıkan gazlar — ' + D.oda + ' m³ odada</h3><table class="tablo"><thead><tr><th>Gaz</th><th>Miktar</th><th>Oda derişimi</th><th>Durum</th></tr></thead><tbody>' +
        gk.map(function (k) {
          var g = R.gazlar[k], G = M.GAZ[k] || { ad: k, f: k };
          var sin = [];
          if (G.twa) sin.push(['TWA', G.twa]); if (G.stel) sin.push(['STEL', G.stel]); if (G.idlh) sin.push(['IDLH', G.idlh]); if (G.lel) sin.push(['LEL', G.lel]);
          var maks = Math.max(g.ppm, sin.length ? sin[sin.length - 1][1] : 1) * 3;
          var lp = function (v) { return Math.max(0, Math.min(100, Math.log10(1 + v) / Math.log10(1 + maks) * 100)); };
          return '<tr><td><b>' + esc(fm(G.f)) + '</b><br><span class="kucuk-not">' + esc(G.ad) + (g.icsel ? ' · maddenin kendi buharı' : '') + '</span></td>' +
            '<td>' + sayi(g.L, 3) + ' L<br><span class="kucuk-not">' + sayi(g.g, 3) + ' g · ' + sayi(g.pot, 3) + ' mol</span></td>' +
            '<td>' + sayi(g.ppm, 3) + ' ppm<div class="ppm-bar" title="logaritmik ölçek"><i style="width:' + lp(g.ppm) + '%;background:' + riskRenk(g.seviye) + '"></i>' + sin.map(function (s) { return '<em style="left:' + lp(s[1]) + '%" title="' + s[0] + ' = ' + s[1] + ' ppm"></em>'; }).join('') + '</div>' +
            '<span class="kucuk-not">' + sin.map(function (s) { return s[0] + ' ' + sayi(s[1], 3); }).join(' · ') + '</span></td><td>' + rozet(g.seviye) + '</td></tr>';
        }).join('') + '</tbody></table><p class="kucuk-not">Gazın odaya eşit dağıldığı, havalandırma olmadığı ve en kötü durumda çözeltiden tamamen kaçtığı varsayılır. Kaynağın hemen yanındaki derişim çok daha yüksektir. TWA: 8 saatlik ortalama sınır · STEL: 15 dk kısa süreli sınır · IDLH: hayat ve sağlık için hemen tehlikeli · LEL: alt patlama sınırı.</p></div>';
    }

    // çökeltiler
    if (R.cokeltiler.length) {
      h += '<div class="panel"><h3>Çökelti / katı ürün</h3><table class="tablo"><thead><tr><th></th><th>Madde</th><th>Miktar</th><th>Görünüm</th></tr></thead><tbody>' + R.cokeltiler.map(function (c) {
        return '<tr><td><i class="nokta" style="width:14px;height:14px;background:' + c.renk + ';border:1px solid var(--line)"></i></td><td><b>' + esc(fm(c.f)) + '</b><br><span class="kucuk-not">' + esc(c.ad) + '</span></td><td>' + sayi(c.g, 3) + ' g<br><span class="kucuk-not">' + sayi(c.mol, 3) + ' mol</span></td><td>' + esc(c.not || '') + (c.kendi ? ' <i>(çözünmeyen kısım)</i>' : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>';
    }
    if (R.depozit.length) h += '<div class="panel"><h3>Metal çökmesi</h3><ul class="liste">' + R.depozit.map(function (d) { return '<li>' + esc(d.ad) + ': ' + sayi(d.g, 3) + ' g</li>'; }).join('') + '</ul></div>';

    // çözelti bileşimi ve ısı
    var kom = bilesimTablo(R);
    var isi = '';
    if (R.isiDetay && R.isiDetay.length) {
      var mx = Math.max.apply(null, R.isiDetay.map(function (d) { return Math.abs(d.kj); })) || 1;
      isi = '<table class="tablo"><tbody>' + R.isiDetay.map(function (d) {
        return '<tr><td>' + esc(d.neden) + '<div class="ppm-bar" style="min-width:0"><i style="width:' + Math.abs(d.kj) / mx * 100 + '%;background:' + (d.kj > 0 ? paletim()[1] : paletim()[0]) + '"></i></div></td><td style="text-align:right;white-space:nowrap">' + (d.kj > 0 ? '+' : '') + sayi(d.kj, 3) + ' kJ</td></tr>';
      }).join('') + '<tr><td><b>Toplam</b> (artı: ısı veren)</td><td style="text-align:right"><b>' + sayi(R.isiKJ, 3) + ' kJ</b></td></tr></tbody></table>';
    }
    h += '<div class="iki-sutun"><div class="panel"><h3>Son çözeltinin bileşimi</h3>' + kom + '</div><div class="panel"><h3>Isı dengesi</h3>' + (isi || '<p class="kucuk-not">Kayda değer ısı alışverişi yok.</p>') +
      '<p class="kucuk-not">Başlangıç ' + sayi(D.T0, 0) + ' °C · Son ≈ ' + sayi(R.T, 1) + ' °C · Isı kaybı yok varsayılır (yalıtılmış kap).</p></div></div>';

    // ek bilgiler
    if (R.bilgi.length || R.uyarilar.length) h += '<div class="panel"><h3>Notlar</h3><ul class="liste">' + R.uyarilar.concat(R.bilgi).map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></div>';

    // koruma ve ilk yardım
    var kor = [], ily = [], seen = {};
    function ekle(arr, s) { if (s && !seen[s]) { seen[s] = 1; arr.push(s); } }
    if (R.karisimRisk >= 3 && gk.some(function (k) { return !R.gazlar[k].icsel && R.gazlar[k].seviye >= 3; })) ekle(kor, KORUMA_GAZ);
    if (R.alev) ekle(kor, 'Tutuşma riski: yakındaki yanıcıları uzaklaştırın; yangında suyla değil uygun söndürücüyle (CO₂/kuru kimyevi toz) müdahale edin.');
    if (R.buhar || R.dT > 30) ekle(kor, 'Kaynama ve sıçrama riski: kabı ısıya dayanıklı seçin, yüz siperliği takın, eklemeyi yavaş ve küçük porsiyonlarla yapın ("asit suya eklenir").');
    D.bil.forEach(function (b) { var k = KIM[b.id]; (k.korunma || []).forEach(function (s) { ekle(kor, s); }); (k.ilkyardim || []).forEach(function (s) { ekle(ily, s); }); });
    h += '<div class="iki-sutun"><div class="panel"><h3>Nasıl korunulur?</h3><ul class="liste">' + kor.slice(0, 14).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="panel"><h3>İlk yardım</h3><ul class="liste">' + ily.slice(0, 12).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul><p class="kucuk-not">Acil durumda <b>112</b>; zehirlenmede Ulusal Zehir Danışma Merkezi <b>114</b>.</p></div></div>';
    $('#sonuc').innerHTML = h;
  }

  function bilesimTablo(R) {
    var H = R.havuz; if (!H || !(H.V > 0)) return '<p class="kucuk-not">Sulu faz yok (kuru karışım).</p>';
    var satir = [];
    var IAD = { Na: 'Na⁺ sodyum', K: 'K⁺ potasyum', Li: 'Li⁺ lityum', Ag: 'Ag⁺ gümüş', AgAm: '[Ag(NH₃)₂]⁺ diaminogümüş', Ca: 'Ca²⁺ kalsiyum', Mg: 'Mg²⁺ magnezyum', Ba: 'Ba²⁺ baryum', Cu: 'Cu²⁺ bakır(II)', Fe2: 'Fe²⁺ demir(II)', Pb: 'Pb²⁺ kurşun(II)', Zn: 'Zn²⁺ çinko', Mn: 'Mn²⁺ mangan(II)', Hg: 'Hg²⁺ cıva(II)', CuAm: '[Cu(NH₃)₄]²⁺ tetraamin bakır', ZnAm: '[Zn(NH₃)₄]²⁺', Cl: 'Cl⁻ klorür', Br: 'Br⁻ bromür', I: 'I⁻ iyodür', NO3: 'NO₃⁻ nitrat', MnO4: 'MnO₄⁻ permanganat', IO3: 'IO₃⁻ iyodat', OCN: 'OCN⁻ siyanat', AlOH4: '[Al(OH)₄]⁻ aluminat', DS: 'deterjan anyonu', S2O3: 'S₂O₃²⁻ tiyosülfat', S4O6: 'S₄O₆²⁻ tetrationat', Cr2O7: 'Cr₂O₇²⁻ dikromat', ZnOH4: '[Zn(OH)₄]²⁻ çinkat' };
    Object.keys(H.ion).forEach(function (k) { if (H.ion[k] > 1e-9) satir.push({ ad: IAD[k] || k, c: H.ion[k] / H.V }); });
    var h = R.pH == null ? 1e-7 : Math.pow(10, -R.pH);
    Object.keys(H.sys).forEach(function (k) {
      var n = H.sys[k]; if (!(n > 1e-9)) return; var S = M.SYS[k]; if (!S) return;
      var a = M.alfalar(S, h), en = 0; for (var i = 1; i < a.length; i++) if (a[i] > a[en]) en = i;
      var dag = a.length > 1 ? ' — %' + sayi(a[en] * 100, 0) + ' ' + (en === 0 ? 'protonlu (asit) form' : en + '. proton kaybetmiş form') : '';
      satir.push({ ad: S.ad + dag, c: n / H.V });
    });
    satir.sort(function (a, b) { return b.c - a.c; });
    var oh = R.pH == null ? '' : '<tr><td>H₃O⁺ / OH⁻</td><td>' + sayi(h, 2) + ' / ' + sayi(1e-14 / h, 2) + '</td></tr>';
    return '<table class="tablo"><thead><tr><th>Tür</th><th>mol/L</th></tr></thead><tbody>' + satir.slice(0, 14).map(function (s) { return '<tr><td>' + esc(s.ad) + '</td><td>' + sayi(s.c, 3) + '</td></tr>'; }).join('') + oh + '</tbody></table>' +
      '<p class="kucuk-not">Sulu faz hacmi ≈ ' + sayi(H.V * 1000, 0) + ' mL. Güçlü iyonlar ve asit-baz çiftleri; tür dağılımı son pH\'a göre.</p>';
  }

  /* =====================================================================
     MADDELER
     ===================================================================== */
  var seciliMadde = null, katFiltre = null;
  var ELEMENT_RENK = { H: '#e8e8e8', C: '#6b6b6b', N: '#5b7bd5', O: '#e5534b', Na: '#b07fd6', K: '#9a5fc8', Cl: '#5ec95e', S: '#e6c84a', P: '#f08c3a', F: '#a6e05a', Ca: '#8fa1a8', Mg: '#5fb08a', Fe: '#d07a45', Cu: '#d08a4a', Zn: '#8f8fbf', Ag: '#c8c8c8', Pb: '#58606e', Ba: '#4fb090', B: '#f2a7a7', Si: '#d8b77c', I: '#9a3aa3', Mn: '#9c7ac7', Cr: '#8a99c7', Al: '#b9a7a7', Hg: '#b8b8d0', Li: '#c77fd6' };
  function maddeListeCiz() {
    var q = normal($('#madde-ara').value);
    var liste = V.liste.filter(function (k) { return (!katFiltre || k.kat === katFiltre) && (!q || arananlar.find(function (a) { return a.k === k; }).s.indexOf(q) >= 0); });
    $('#madde-liste').innerHTML = liste.map(function (k) {
      return '<div class="madde-satir' + (k.id === seciliMadde ? ' sec' : '') + '" data-id="' + k.id + '"><i class="nokta" style="background:' + KAT[k.kat].renk + '"></i><span>' + esc(k.ad) + '</span><small>' + esc(fm(k.formul)) + '</small></div>';
    }).join('') || '<div class="kucuk-not" style="padding:10px">Sonuç yok.</div>';
    $('#madde-sayi').textContent = liste.length + ' / ' + V.liste.length + ' madde';
  }
  function filtreCiz() {
    $('#kat-filtre').innerHTML = '<button aria-pressed="' + (!katFiltre) + '" data-k="">Tümü</button>' + V.kategoriler.map(function (c) {
      return '<button aria-pressed="' + (katFiltre === c.id) + '" data-k="' + c.id + '"><i class="nokta" style="background:' + c.renk + '"></i>' + esc(c.ad) + '</button>';
    }).join('');
  }
  function maddeAc(id) {
    seciliMadde = id; var k = KIM[id]; if (!k) return;
    maddeListeCiz(); adresYaz();
    var h = '<div class="panel"><div class="detay-bas"><div style="flex:1;min-width:240px"><span class="etiket" style="background:' + KAT[k.kat].renk + ';color:#fff">' + esc(KAT[k.kat].ad) + '</span>' +
      '<h2>' + esc(k.ad) + '</h2><div class="formul">' + esc(fm(k.formul)) + '</div>' +
      '<div class="diger-ad">' + esc((k.diger || []).join(' · ')) + '</div>' +
      '<div style="margin-top:8px">' + rozet(k.risk != null ? k.risk : 0, 'Risk ' + (k.risk != null ? k.risk : 0) + '/4') + ' <span class="kucuk-not">Mol kütlesi ' + sayi(k.mm, 4) + ' g/mol</span></div>' +
      '<div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap"><button class="dugme ana" data-lab="' + k.id + '">Laboratuvara ekle</button><button class="dugme" data-labtek="' + k.id + '">Yalnız bunu incele</button></div></div>' +
      '<div class="nfpa" title="NFPA 704">' + nfpaSvg(k.nfpa) + '</div>' +
      '<div class="piktolar">' + (k.ghs || []).map(function (g) { return '<div class="pikto">' + ghsSvg(g) + '<div>' + esc(V.ghs[g] ? V.ghs[g].ad : g) + '</div></div>'; }).join('') + '</div></div>';
    h += '<div class="bolumler">';
    h += bolum('Açıklama', '<p>' + esc(k.aciklama) + '</p>');
    h += bolum('Neyden oluşur? (kimyasal bileşim)', '<p>' + esc(k.bilesim) + '</p>' + elementBar(k.formul));
    h += bolum('Görünüm', '<p>' + esc(k.gorunum) + '</p>');
    h += bolum('Nerede kullanılır?', '<p>' + esc(k.kullanim) + '</p>');
    h += bolum('Zararları', liste(k.zarar));
    h += bolum('Nasıl korunulur?', liste(k.korunma));
    h += bolum('İlk yardım', liste(k.ilkyardim));
    h += bolum('Depolama', '<p>' + esc(k.depolama) + '</p>');
    h += bolum('Kesinlikle karıştırılmaması gerekenler', '<p>' + esc(k.uyumsuz) + '</p>');
    h += bolum('Tehlike ifadeleri (H kodları)', (k.h || []).length ? '<table class="tablo"><tbody>' + k.h.map(function (c) { return '<tr><td style="white-space:nowrap"><b>' + esc(c) + '</b></td><td>' + esc(V.hkod[c] || '') + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="kucuk-not">Sınıflandırılmamış.</p>');
    var sn = k.sinir || {};
    h += bolum('Maruziyet sınırları', Object.keys(sn).length ? '<table class="tablo"><tbody>' + Object.keys(sn).map(function (x) { return '<tr><td><b>' + esc(x) + '</b></td><td>' + esc(sn[x]) + '</td></tr>'; }).join('') + '</tbody></table>' : '<p class="kucuk-not">Belirlenmiş mesleki sınır yok.</p>');
    h += bolum('Simülatördeki formlar', '<table class="tablo"><thead><tr><th>Form</th><th>Derişim</th><th>Yoğunluk</th></tr></thead><tbody>' + k.formlar.map(function (f) {
      return '<tr><td>' + esc(f.ad) + '</td><td>' + (f.tip === 'kati' ? (f.w && f.w < 100 ? '%' + sayi(f.w, 3) + ' etken (katı)' : 'katı') : f.tip === 'gaz' ? 'gaz' : f.w == null || f.w >= 100 ? 'saf sıvı' : '%' + sayi(f.w, 3) + ' (kütlece)') + '</td><td>' + (f.d ? sayi(f.d, 3) + ' g/mL' : '—') + '</td></tr>';
    }).join('') + '</tbody></table>');
    h += bolum('Matristeki en tehlikeli eşleşmeler', tehlikeliEsler(id));
    h += '</div></div>';
    $('#madde-detay').innerHTML = h;
  }
  function bolum(b, ic) { return '<div class="bolum panel" style="background:var(--panel-2)"><h4>' + esc(b) + '</h4>' + ic + '</div>'; }
  function liste(a) { return a && a.length ? '<ul class="liste">' + a.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ul>' : '<p class="kucuk-not">—</p>'; }
  function elementBar(f) {
    var c = M.formulCoz(f); if (!c) return '';
    var top = 0, p = []; Object.keys(c).forEach(function (e) { var m = M.ATOM[e] * c[e]; top += m; p.push({ e: e, n: c[e], m: m }); });
    p.sort(function (a, b) { return b.m - a.m; });
    return '<div class="element-bar">' + p.map(function (x) { return '<span style="flex:' + x.m + ';background:' + (ELEMENT_RENK[x.e] || '#bbb') + '" title="' + x.e + ' %' + sayi(x.m / top * 100, 3) + '">' + (x.m / top > 0.06 ? x.e : '') + '</span>'; }).join('') + '</div>' +
      '<table class="tablo element-tab"><thead><tr><th>Element</th><th>Atom sayısı</th><th>Kütlece %</th></tr></thead><tbody>' + p.map(function (x) { return '<tr><td><i class="nokta" style="display:inline-block;background:' + (ELEMENT_RENK[x.e] || '#bbb') + '"></i> ' + x.e + '</td><td>' + x.n + '</td><td>' + sayi(x.m / top * 100, 3) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function tehlikeliEsler(id) {
    var i = MAT.ids.indexOf(id); if (i < 0) return '';
    var N = MAT.ids.length, r = [];
    for (var j = 0; j < N; j++) { if (j === i) continue; var s = +MAT.seviye[i * N + j]; if (s >= 2) r.push({ j: j, s: s, e: MAT.etiketler[MAT.etiket[i * N + j]] }); }
    r.sort(function (a, b) { return b.s - a.s; });
    if (!r.length) return '<p class="kucuk-not">Varsayılan miktarlarda orta veya yüksek riskli eşleşme bulunmadı.</p>';
    return '<div class="esles">' + r.slice(0, 16).map(function (x) { var o = KIM[MAT.ids[x.j]]; return '<div data-cift="' + id + ',' + o.id + '">' + rozet(x.s) + '<span><b>' + esc(kisaAd(o)) + '</b> — ' + esc(x.e) + '</span></div>'; }).join('') + '</div>' + (r.length > 16 ? '<p class="kucuk-not">+' + (r.length - 16) + ' eşleşme daha (Uyumluluk matrisine bakın).</p>' : '');
  }

  /* ---------- GHS ve NFPA çizimleri ---------- */
  var GHS_IC = {
    '01': '<circle cx="50" cy="58" r="14" fill="#000"/><path d="M50 22 l4 14 l12-8 l-5 13 l14 2 l-12 8" fill="none" stroke="#000" stroke-width="4"/><path d="M30 36 l6 6 M70 40 l-6 5 M28 60 l7 0" stroke="#000" stroke-width="4"/>',
    '02': '<path d="M50 22 C40 40 30 46 34 62 C37 74 63 74 66 62 C69 50 58 46 58 34 C52 42 50 48 46 46 C44 38 50 30 50 22 Z" fill="#000"/><rect x="30" y="70" width="40" height="5" fill="#000"/>',
    '03': '<circle cx="50" cy="60" r="12" fill="none" stroke="#000" stroke-width="5"/><path d="M50 24 C44 34 38 38 40 48 C44 42 48 44 50 36 C52 44 56 42 60 48 C62 38 56 34 50 24 Z" fill="#000"/><rect x="30" y="76" width="40" height="4" fill="#000"/>',
    '04': '<rect x="38" y="30" width="24" height="44" rx="10" fill="#000"/><rect x="45" y="24" width="10" height="8" fill="#000"/>',
    '05': '<path d="M30 30 l6 10 M44 30 l6 10" stroke="#000" stroke-width="3"/><path d="M28 44 h14 v6 h-14 z M48 44 h20 v6 h-20z" fill="#000"/><path d="M34 52 q2 4 0 8 M56 52 q3 5 -2 10" stroke="#000" stroke-width="3" fill="none"/><path d="M26 70 h48 v6 h-48z" fill="#000"/><path d="M58 64 l6 6" stroke="#000" stroke-width="3"/>',
    '06': '<ellipse cx="50" cy="44" rx="15" ry="14" fill="#000"/><rect x="42" y="54" width="16" height="8" fill="#000"/><circle cx="44" cy="44" r="4" fill="#fff"/><circle cx="56" cy="44" r="4" fill="#fff"/><path d="M28 66 L72 78 M28 78 L72 66" stroke="#000" stroke-width="5"/>',
    '07': '<rect x="45" y="26" width="10" height="34" rx="3" fill="#000"/><circle cx="50" cy="70" r="6" fill="#000"/>',
    '08': '<circle cx="50" cy="30" r="7" fill="#000"/><path d="M36 78 L38 44 Q50 36 62 44 L64 78 Z" fill="#000"/><path d="M50 46 l-6 6 l6 6 l6 -6 z" fill="#fff"/>',
    '09': '<path d="M30 72 h44" stroke="#000" stroke-width="3"/><path d="M38 72 V40 M38 48 l-6 -6 M38 52 l6 -6" stroke="#000" stroke-width="3"/><path d="M52 64 q10 -10 18 0 q-8 8 -18 0 z M70 64 l5 -4 v8 z" fill="#000"/>'
  };
  function ghsSvg(g) {
    return '<svg viewBox="0 0 100 100" role="img" aria-label="GHS ' + g + '"><path d="M50 4 L96 50 L50 96 L4 50 Z" fill="#fff" stroke="#e01b24" stroke-width="7" stroke-linejoin="round"/>' + (GHS_IC[g] || '') + '</svg>';
  }
  function nfpaSvg(n) {
    if (!n) return '';
    var o = 'stroke="#222" stroke-width="2"';
    function t(x, y, v, c) { return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="' + (String(v).length > 2 ? 13 : 22) + '" font-weight="700" fill="' + (c || '#111') + '">' + esc(v) + '</text>'; }
    return '<svg viewBox="0 0 100 100" role="img" aria-label="NFPA 704: sağlık ' + n[0] + ', yanıcılık ' + n[1] + ', tepkime ' + n[2] + '">' +
      '<path d="M50 2 L74 26 L50 50 L26 26 Z" fill="#e5302b" ' + o + '/><path d="M26 26 L50 50 L26 74 L2 50 Z" fill="#2b5fd9" ' + o + '/><path d="M74 26 L98 50 L74 74 L50 50 Z" fill="#f2d21c" ' + o + '/><path d="M50 50 L74 74 L50 98 L26 74 Z" fill="#fff" ' + o + '/>' +
      t(50, 34, n[1], '#fff') + t(26, 58, n[0], '#fff') + t(74, 58, n[2]) + (n[3] ? t(50, 81, n[3] === 'W' ? 'W̶' : n[3]) : '') + '</svg>';
  }

  /* =====================================================================
     MATRİS
     ===================================================================== */
  var matrisHucre = 12, matrisSol = 190, matrisUst = 150, matrisHover = null, matrisMin = 0;
  function matrisCiz() {
    var cv = $('#matris'); if (!cv) return;
    var N = MAT.ids.length, c = matrisHucre;
    var w = matrisSol + N * c + 10, h = matrisUst + N * c + 10, dpr = window.devicePixelRatio || 1;
    cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    x.clearRect(0, 0, w, h);
    var renk = [css('--panel-3'), riskRenk(1), riskRenk(2), riskRenk(3), riskRenk(4)], yz = css('--muted'), panel = css('--panel');
    x.font = '10.5px ' + css('--sans');
    for (var i = 0; i < N; i++) {
      var k = KIM[MAT.ids[i]], hv = matrisHover && (matrisHover[0] === i || matrisHover[1] === i);
      x.fillStyle = hv ? css('--text') : yz;
      x.textAlign = 'right'; x.textBaseline = 'middle';
      x.fillText(kisaAd(k), matrisSol - 12, matrisUst + i * c + c / 2);
      x.save(); x.translate(matrisSol + i * c + c / 2, matrisUst - 12); x.rotate(-Math.PI / 3); x.textAlign = 'left'; x.fillText(kisaAd(k), 0, 0); x.restore();
      x.fillStyle = KAT[k.kat].renk;
      x.fillRect(matrisSol - 8, matrisUst + i * c, 5, c - 1); x.fillRect(matrisSol + i * c, matrisUst - 8, c - 1, 5);
    }
    for (i = 0; i < N; i++) for (var j = 0; j < N; j++) {
      var s = +MAT.seviye[i * N + j];
      x.fillStyle = i === j ? panel : renk[s];
      x.globalAlpha = s < matrisMin && i !== j ? 0.2 : 1;
      x.fillRect(matrisSol + j * c, matrisUst + i * c, c - 1, c - 1);
    }
    x.globalAlpha = 1;
    if (matrisHover) {
      x.strokeStyle = css('--text'); x.lineWidth = 1;
      x.strokeRect(matrisSol + .5, matrisUst + matrisHover[0] * c + .5, N * c - 1, c - 1);
      x.strokeRect(matrisSol + matrisHover[1] * c + .5, matrisUst + .5, c - 1, N * c - 1);
    }
  }
  function matrisOlay() {
    var cv = $('#matris'), ip = $('#ipucu');
    function hucre(e) {
      var r = cv.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top, N = MAT.ids.length;
      var j = Math.floor((mx - matrisSol) / matrisHucre), i = Math.floor((my - matrisUst) / matrisHucre);
      return i >= 0 && j >= 0 && i < N && j < N ? [i, j] : null;
    }
    cv.addEventListener('mousemove', function (e) {
      var hc = hucre(e);
      if (!hc || hc[0] === hc[1]) { ip.classList.add('gizli'); if (matrisHover) { matrisHover = null; matrisCiz(); } return; }
      if (!matrisHover || matrisHover[0] !== hc[0] || matrisHover[1] !== hc[1]) { matrisHover = hc; matrisCiz(); }
      var N = MAT.ids.length, a = KIM[MAT.ids[hc[0]]], b = KIM[MAT.ids[hc[1]]], s = +MAT.seviye[hc[0] * N + hc[1]];
      ip.innerHTML = '<b>' + esc(a.ad) + '</b> + <b>' + esc(b.ad) + '</b><div style="margin:6px 0">' + rozet(s) + '</div>' + esc(MAT.etiketler[MAT.etiket[hc[0] * N + hc[1]]]) + '<div class="kucuk-not" style="margin-top:4px">Tıklayın: laboratuvarda aç</div>';
      ip.classList.remove('gizli');
      var px = e.clientX + 16, py = e.clientY + 16;
      if (px + 330 > innerWidth) px = e.clientX - 330; if (py + 140 > innerHeight) py = e.clientY - 140;
      ip.style.left = px + 'px'; ip.style.top = py + 'py'; ip.style.top = py + 'px';
    });
    cv.addEventListener('mouseleave', function () { ip.classList.add('gizli'); matrisHover = null; matrisCiz(); });
    cv.addEventListener('click', function (e) { var hc = hucre(e); if (!hc || hc[0] === hc[1]) return; ip.classList.add('gizli'); ciftAc(MAT.ids[hc[0]], MAT.ids[hc[1]]); });
  }
  function matrisTablo() {
    var N = MAT.ids.length, r = [];
    for (var i = 0; i < N; i++) for (var j = i + 1; j < N; j++) { var s = +MAT.seviye[i * N + j]; if (s >= 3) r.push([i, j, s]); }
    r.sort(function (a, b) { return b[2] - a[2]; });
    var say = [0, 0, 0, 0, 0]; for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) say[+MAT.seviye[i * N + j]]++;
    $('#matris-ozet').innerHTML = N + ' madde · ' + (N * (N - 1) / 2) + ' ikili karışım hesaplandı. ' + [4, 3, 2, 1, 0].map(function (s) { return rozet(s, KISA[s] + ': ' + say[s]); }).join(' ');
    $('#matris-tablo').innerHTML = '<table class="tablo"><thead><tr><th>Seviye</th><th>Madde A</th><th>Madde B</th><th>Ne olur?</th></tr></thead><tbody>' + r.map(function (x) {
      var a = KIM[MAT.ids[x[0]]], b = KIM[MAT.ids[x[1]]];
      return '<tr data-cift="' + a.id + ',' + b.id + '" style="cursor:pointer"><td>' + rozet(x[2]) + '</td><td>' + esc(a.ad) + '</td><td>' + esc(b.ad) + '</td><td>' + esc(MAT.etiketler[MAT.etiket[x[0] * N + x[1]]]) + '</td></tr>';
    }).join('') + '</tbody></table>';
  }
  function ciftAc(a, b) {
    D.bil = []; [a, b].forEach(function (id) { D.bil.push({ id: id, form: 0, miktar: KIM[id].formlar[0].vars }); });
    sekmeAc('lab'); labCiz();
  }

  /* =====================================================================
     GRAFİK (kanvas çizgi grafiği, ortak artı imleci)
     ===================================================================== */
  var grafikler = [];
  function Grafik(kap, ayar) {
    this.kap = kap; this.ayar = ayar; this.cv = document.createElement('canvas'); kap.appendChild(this.cv);
    this.hover = null; grafikler.push(this);
    var self = this;
    this.cv.addEventListener('mousemove', function (e) { var i = self.indeks(e); (ayar.grup || [self]).forEach(function (g) { g.hover = i; g.ciz(); }); ipucuGoster(e, ayar.ipucu ? ayar.ipucu(i) : ''); });
    this.cv.addEventListener('mouseleave', function () { (ayar.grup || [self]).forEach(function (g) { g.hover = null; g.ciz(); }); $('#ipucu').classList.add('gizli'); });
    this.cv.addEventListener('click', function (e) { if (ayar.tikla) ayar.tikla(self.indeks(e)); });
    this.cv.style.cursor = ayar.tikla ? 'pointer' : 'crosshair';
  }
  Grafik.prototype.boyut = function () { return { w: this.cv.clientWidth || 400, h: this.cv.clientHeight || 220, l: (this.veri && this.veri.sol) || 52, r: 14, t: 12, b: 34 }; };
  Grafik.prototype.indeks = function (e) {
    var r = this.cv.getBoundingClientRect(), b = this.boyut(), d = this.veri; if (!d) return null;
    var xv = this.xmin + (e.clientX - r.left - b.l) / (b.w - b.l - b.r) * (this.xmax - this.xmin), en = 0, ed = Infinity;
    for (var i = 0; i < d.x.length; i++) { var dd = Math.abs(d.x[i] - xv); if (dd < ed) { ed = dd; en = i; } }
    return en;
  };
  Grafik.prototype.ver = function (d) { this.veri = d; this.ciz(); };
  Grafik.prototype.ciz = function () {
    var d = this.veri, cv = this.cv; if (!d || !cv.isConnected) return;
    var b = this.boyut(), dpr = window.devicePixelRatio || 1;
    if (!cv.clientWidth) return;
    cv.width = b.w * dpr; cv.height = b.h * dpr;
    var x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, b.w, b.h);
    var xmin = d.xmin != null ? d.xmin : Math.min.apply(null, d.x), xmax = d.xmax != null ? d.xmax : Math.max.apply(null, d.x);
    var ys = []; d.seriler.forEach(function (s) { s.y.forEach(function (v) { if (v != null && isFinite(v)) ys.push(v); }); });
    var ymin = d.ymin != null ? d.ymin : Math.min.apply(null, ys.length ? ys : [0]), ymax = d.ymax != null ? d.ymax : Math.max.apply(null, ys.concat([ymin + 1e-9]));
    if (d.ymin == null || d.ymax == null) { var pad = (ymax - ymin) * 0.08 || 1; if (d.ymax == null) ymax += pad; if (d.ymin == null && ymin !== 0) ymin -= pad; }
    this.xmin = xmin; this.xmax = xmax;
    var X = function (v) { return b.l + (v - xmin) / (xmax - xmin || 1) * (b.w - b.l - b.r); };
    var Y = function (v) { return b.h - b.b - (v - ymin) / (ymax - ymin || 1) * (b.h - b.t - b.b); };
    var yz = css('--faint'), cizgi = css('--line'), metin = css('--muted');
    x.font = '11px ' + css('--sans'); x.lineWidth = 1;
    // bantlar
    (d.bantlar || []).forEach(function (bt) { x.fillStyle = bt.renk; x.globalAlpha = 0.16; var y1 = Y(Math.min(ymax, bt.y1)), y0 = Y(Math.max(ymin, bt.y0)); x.fillRect(b.l, y1, b.w - b.l - b.r, y0 - y1); x.globalAlpha = 1; x.fillStyle = metin; x.textAlign = 'right'; x.fillText(bt.ad, b.w - b.r - 4, y1 + 12); });
    // ızgara
    var tk = d.yTik || tikler(ymin, ymax, 5);
    x.strokeStyle = cizgi; x.fillStyle = yz; x.textAlign = 'right'; x.textBaseline = 'middle';
    tk.forEach(function (v) { var y = Math.round(Y(v)) + .5; x.beginPath(); x.moveTo(b.l, y); x.lineTo(b.w - b.r, y); x.stroke(); x.fillText(d.yBicim ? d.yBicim(v) : sayi(v, 3), b.l - 6, y); });
    x.textAlign = 'center'; x.textBaseline = 'top';
    tikler(xmin, xmax, 6).forEach(function (v) { x.fillText(d.xBicim ? d.xBicim(v) : sayi(v, 3), X(v), b.h - b.b + 6); });
    x.fillStyle = metin; x.textAlign = 'left'; x.fillText(d.xEt || '', b.l, b.h - 14 + 2);
    // seriler
    d.seriler.forEach(function (s) {
      x.strokeStyle = s.renk; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); var ilk = true;
      for (var i = 0; i < d.x.length; i++) {
        var v = s.y[i]; if (v == null || !isFinite(v)) { ilk = true; continue; }
        var px = X(d.x[i]), py = Y(v);
        if (ilk) { x.moveTo(px, py); ilk = false; }
        else if (s.basamak) { x.lineTo(px, Y(s.y[i - 1])); x.lineTo(px, py); }
        else x.lineTo(px, py);
      }
      x.stroke();
    });
    // işaretler (dikey çizgiler)
    (d.isaretler || []).forEach(function (m) { var px = Math.round(X(m.x)) + .5; x.strokeStyle = metin; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(px, b.t); x.lineTo(px, b.h - b.b); x.stroke(); x.setLineDash([]); x.fillStyle = metin; x.textAlign = 'left'; x.textBaseline = 'top'; x.fillText(m.ad, px + 4, b.t + 2); });
    // artı imleci
    if (this.hover != null && d.x[this.hover] != null) {
      var hx = Math.round(X(d.x[this.hover])) + .5;
      x.strokeStyle = metin; x.beginPath(); x.moveTo(hx, b.t); x.lineTo(hx, b.h - b.b); x.stroke();
      var panel = css('--panel');
      d.seriler.forEach(function (s) { var v = s.y[this.hover]; if (v == null || !isFinite(v)) return; x.beginPath(); x.arc(hx, Y(v), 4.5, 0, 7); x.fillStyle = s.renk; x.fill(); x.lineWidth = 2; x.strokeStyle = panel; x.stroke(); x.lineWidth = 1; }, this);
    }
  };
  function tikler(a, b, n) {
    var ad = (b - a) / n; if (!(ad > 0)) return [a];
    var e = Math.pow(10, Math.floor(Math.log10(ad))), m = ad / e; var s = (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * e;
    var r = []; for (var v = Math.ceil(a / s) * s; v <= b + s * 1e-6; v += s) r.push(Math.abs(v) < s * 1e-9 ? 0 : v); return r;
  }
  function ipucuGoster(e, h) {
    var ip = $('#ipucu'); if (!h) { ip.classList.add('gizli'); return; }
    ip.innerHTML = h; ip.classList.remove('gizli');
    var px = e.clientX + 16, py = e.clientY + 12; if (px + 300 > innerWidth) px = e.clientX - 300; if (py + 160 > innerHeight) py = e.clientY - 160;
    ip.style.left = px + 'px'; ip.style.top = py + 'px';
  }
  function grafikleriYenile() { grafikler.forEach(function (g) { if (g.veri && g.veri.renkYenile) g.veri.renkYenile(g.veri); g.ciz(); }); }
  function lejant(seriler) { return '<div class="lejant">' + seriler.map(function (s) { return '<span><i style="background:' + s.renk + ';height:3px;width:16px"></i>' + esc(s.ad) + '</span>'; }).join('') + '</div>'; }

  /* =====================================================================
     ORAN TARAYICI
     ===================================================================== */
  var oranVeri = null, oranG = {};
  function oranKur() {
    maddeSecici($('#oran-a'), 'naocl'); maddeSecici($('#oran-b'), 'hcl');
    formSecici($('#oran-af'), 'naocl', 0); formSecici($('#oran-bf'), 'hcl', 0);
    $('#oran-a').addEventListener('change', function () { formSecici($('#oran-af'), this.value, 0); });
    $('#oran-b').addEventListener('change', function () { formSecici($('#oran-bf'), this.value, 0); });
    $('#oran-calis').addEventListener('click', oranCalistir);
    var grup = [];
    ['ph', 't', 'gaz', 'risk'].forEach(function (k) {
      oranG[k] = new Grafik($('#og-' + k), { grup: grup, ipucu: oranIpucu, tikla: oranTikla }); grup.push(oranG[k]);
    });
  }
  function oranCalistir() {
    var a = $('#oran-a').value, af = +$('#oran-af').value, b = $('#oran-b').value, bf = +$('#oran-bf').value, top = +$('#oran-top').value || 200;
    var r = M.tara(a, af, b, bf, top, 60, { odaM3: D.oda, T0: D.T0 });
    oranVeri = { a: a, af: af, b: b, bf: bf, top: top, r: r };
    var x = r.map(function (p) { return p.f * 100; });
    var P = paletim();
    var xb = function (v) { return '%' + sayi(v, 3); };
    var ua = birim(KIM[a].formlar[af]), ub = birim(KIM[b].formlar[bf]);
    var xet = KIM[b].ad.split(' (')[0] + ' payı (toplam ' + top + ' birim; A: ' + ua + ', B: ' + ub + ')';
    oranG.ph.ver({ x: x, xBicim: xb, xEt: xet, ymin: 0, ymax: 14, yTik: [0, 2, 4, 6, 8, 10, 12, 14], seriler: [{ ad: 'pH', renk: P[0], y: r.map(function (p) { return p.pH; }) }] });
    oranG.t.ver({ x: x, xBicim: xb, xEt: xet, seriler: [{ ad: 'Sıcaklık', renk: P[1], y: r.map(function (p) { return p.T; }) }], yBicim: function (v) { return sayi(v, 3) + '°'; } });
    var gs = [{ ad: 'Toplam gaz', renk: P[2], y: r.map(function (p) { return p.gaz; }) }, { ad: 'Zehirli gaz', renk: P[4], y: r.map(function (p) { return p.zehir; }) }];
    oranG.gaz.ver({ x: x, xBicim: xb, xEt: xet, ymin: 0, seriler: gs });
    $('#og-gaz-lej').innerHTML = lejant(gs);
    oranG.risk.ver({ x: x, xBicim: xb, xEt: xet, ymin: 0, ymax: 4.2, yTik: [0, 1, 2, 3, 4], sol: 92, yBicim: function (v) { return v + ' ' + (KISA[v] || ''); }, bantlar: [], seriler: [{ ad: 'Karışım riski', renk: P[6], y: r.map(function (p) { return p.krisk; }), basamak: true }] });
    // en tehlikeli oran
    var en = 0; r.forEach(function (p, i) { if (p.krisk > r[en].krisk || (p.krisk === r[en].krisk && p.zehir > r[en].zehir)) en = i; });
    var ka = KIM[a], kb = KIM[b];
    $('#oran-ozet').innerHTML = r[en].krisk > 0 ? 'En tehlikeli bölge: <b>' + esc(kb.ad) + '</b> payı ≈ %' + sayi(r[en].f * 100, 2) + ' (' + sayi(top * (1 - r[en].f), 3) + ' ' + ua + ' ' + esc(kisaAd(ka)) + ' + ' + sayi(top * r[en].f, 3) + ' ' + ub + ' ' + esc(kisaAd(kb)) + ') ' + rozet(r[en].krisk) + '. Grafikte bir noktaya tıklayarak o oranı laboratuvarda açabilirsiniz.' : 'Bu iki madde hiçbir oranda kayda değer ek risk oluşturmuyor. Grafikte bir noktaya tıklayarak o oranı laboratuvarda açabilirsiniz.';
    // tablo görünümü
    $('#oran-tablo').innerHTML = '<table class="tablo"><thead><tr><th>B payı</th><th>A miktarı</th><th>B miktarı</th><th>pH</th><th>T (°C)</th><th>Gaz (L)</th><th>Zehirli (L)</th><th>Çökelti (g)</th><th>Risk</th></tr></thead><tbody>' +
      r.filter(function (p, i) { return i % 5 === 0; }).map(function (p) { return '<tr><td>%' + sayi(p.f * 100, 3) + '</td><td>' + sayi(top * (1 - p.f), 3) + ' ' + ua + '</td><td>' + sayi(top * p.f, 3) + ' ' + ub + '</td><td>' + (p.pH == null ? '—' : sayi(p.pH, 2)) + '</td><td>' + sayi(p.T, 3) + '</td><td>' + sayi(p.gaz, 3) + '</td><td>' + sayi(p.zehir, 3) + '</td><td>' + sayi(p.cokelti, 3) + '</td><td>' + rozet(p.krisk) + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function oranIpucu(i) {
    if (i == null || !oranVeri) return ''; var p = oranVeri.r[i], o = oranVeri;
    return '<b>' + sayi(o.top * (1 - p.f), 3) + ' ' + birim(KIM[o.a].formlar[o.af]) + ' ' + esc(kisaAd(KIM[o.a])) + ' + ' + sayi(o.top * p.f, 3) + ' ' + birim(KIM[o.b].formlar[o.bf]) + ' ' + esc(kisaAd(KIM[o.b])) + '</b>' +
      '<table class="tablo" style="margin-top:4px"><tbody><tr><td>pH</td><td>' + (p.pH == null ? '—' : sayi(p.pH, 2)) + '</td></tr><tr><td>Sıcaklık</td><td>' + sayi(p.T, 3) + ' °C</td></tr><tr><td>Toplam gaz</td><td>' + sayi(p.gaz, 3) + ' L</td></tr><tr><td>Zehirli gaz</td><td>' + sayi(p.zehir, 3) + ' L</td></tr><tr><td>Risk</td><td>' + rozet(p.krisk) + '</td></tr></tbody></table>';
  }
  function oranTikla(i) {
    if (i == null || !oranVeri) return; var p = oranVeri.r[i], o = oranVeri;
    D.bil = [{ id: o.a, form: o.af, miktar: +(o.top * (1 - p.f)).toPrecision(4) }, { id: o.b, form: o.bf, miktar: +(o.top * p.f).toPrecision(4) }];
    sekmeAc('lab'); labCiz();
  }

  /* =====================================================================
     TİTRASYON
     ===================================================================== */
  var titreVeri = null, titreG = {};
  var TITRE_HAZIR = [
    ['HCl (0,1 M) ← NaOH (0,1 M)', 'hcl', 'naoh'], ['Sirke ← NaOH', 'asetik', 'naoh'], ['Fosforik asit ← NaOH', 'h3po4', 'naoh'],
    ['Sitrik asit ← NaOH', 'sitrik', 'naoh'], ['Amonyak ← HCl', 'nh3', 'hcl'], ['Çamaşır sodası ← HCl', 'na2co3', 'hcl'], ['Karbonat (kabartma tozu) ← HCl', 'nahco3', 'hcl'], ['Sülfürik asit ← NaOH', 'h2so4', 'naoh']
  ];
  function enIyiForm(id, hedef) { // en seyreltik çözelti formu
    var f = KIM[id].formlar, en = 0, ew = Infinity;
    f.forEach(function (x, i) { if (x.tip === 'sol' || x.tip === 'saf') { var w = x.w == null ? 100 : x.w; if (Math.abs(Math.log(w / (hedef || 0.4))) < ew) { ew = Math.abs(Math.log(w / (hedef || 0.4))); en = i; } } });
    return en;
  }
  function titreKur() {
    maddeSecici($('#tit-a'), 'asetik'); maddeSecici($('#tit-b'), 'naoh');
    formSecici($('#tit-af'), 'asetik', enIyiForm('asetik', 5)); formSecici($('#tit-bf'), 'naoh', enIyiForm('naoh', 0.4));
    $('#tit-a').addEventListener('change', function () { formSecici($('#tit-af'), this.value, enIyiForm(this.value)); });
    $('#tit-b').addEventListener('change', function () { formSecici($('#tit-bf'), this.value, enIyiForm(this.value)); });
    $('#tit-hazir').innerHTML = TITRE_HAZIR.map(function (t, i) { return '<button data-th="' + i + '">' + esc(t[0]) + '</button>'; }).join('');
    $('#tit-hazir').addEventListener('click', function (e) {
      var b = e.target.closest('[data-th]'); if (!b) return; var t = TITRE_HAZIR[+b.dataset.th];
      $('#tit-a').value = t[1]; formSecici($('#tit-af'), t[1], enIyiForm(t[1])); $('#tit-b').value = t[2]; formSecici($('#tit-bf'), t[2], enIyiForm(t[2]));
      titreCalistir();
    });
    $('#tit-calis').addEventListener('click', titreCalistir);
    var grup = [];
    titreG.ph = new Grafik($('#tg-ph'), { grup: grup, ipucu: titreIpucu }); grup.push(titreG.ph);
    titreG.t = new Grafik($('#tg-t'), { grup: grup, ipucu: titreIpucu }); grup.push(titreG.t);
  }
  function titreCalistir() {
    var a = $('#tit-a').value, af = +$('#tit-af').value, b = $('#tit-b').value, bf = +$('#tit-bf').value, va = +$('#tit-va').value || 25, vb = +$('#tit-vb').value || 50;
    var r = M.titre(a, af, va, b, bf, vb, 240);
    var x = r.map(function (p) { return p.v; }), ph = r.map(function (p) { return p.pH; });
    // eşdeğerlik noktaları: dpH/dV yerel maksimumları
    var tur = []; for (var i = 1; i < r.length; i++) tur.push((ph[i] - ph[i - 1]) / (x[i] - x[i - 1]));
    var maks = Math.max.apply(null, tur.map(Math.abs)), es = [];
    for (i = 1; i < tur.length - 1; i++) {
      var t = Math.abs(tur[i]);
      if (t >= Math.abs(tur[i - 1]) && t > Math.abs(tur[i + 1]) && t > maks * 0.12 && t > 0.15) es.push({ v: (x[i] + x[i + 1]) / 2, pH: (ph[i] + ph[i + 1]) / 2, egim: t });
    }
    es = es.slice(0, 3);
    var IND = [['Metil oranj', 3.1, 4.4, '#f28c1e'], ['Bromtimol mavisi', 6.0, 7.6, '#3f9f63'], ['Fenolftalein', 8.2, 10.0, '#d6247e']];
    titreVeri = { a: a, b: b, af: af, bf: bf, va: va, r: r, es: es };
    var P = paletim();
    titreG.ph.ver({ x: x, ymin: 0, ymax: 14, yTik: [0, 2, 4, 6, 8, 10, 12, 14], xEt: 'Eklenen ' + KIM[b].ad.split(' (')[0] + ' (mL)', xBicim: function (v) { return sayi(v, 3); },
      bantlar: IND.map(function (n) { return { y0: n[1], y1: n[2], renk: n[3], ad: n[0] }; }),
      isaretler: es.map(function (e, i) { return { x: e.v, ad: 'E' + (i + 1) }; }),
      seriler: [{ ad: 'pH', renk: P[0], y: ph }] });
    titreG.t.ver({ x: x, xEt: 'Eklenen titrant (mL)', xBicim: function (v) { return sayi(v, 3); }, yBicim: function (v) { return sayi(v, 3) + '°'; }, seriler: [{ ad: 'Sıcaklık', renk: P[1], y: r.map(function (p) { return p.T; }) }] });
    var ka = KIM[a], kb = KIM[b];
    var h = '<b>' + sayi(va, 3) + ' mL ' + esc(ka.formlar[af].ad + ' ' + kisaAd(ka)) + '</b> üzerine <b>' + esc(kb.formlar[bf].ad + ' ' + kisaAd(kb)) + '</b> ekleniyor. Başlangıç pH ' + sayi(ph[0], 2) + ', son pH ' + sayi(ph[ph.length - 1], 2) + '.';
    if (es.length) {
      h += '<table class="tablo" style="margin-top:8px"><thead><tr><th>Nokta</th><th>Hacim</th><th>pH</th><th>Uygun indikatör</th></tr></thead><tbody>' + es.map(function (e, i) {
        var uy = IND.filter(function (n) { return e.pH >= n[1] - 0.8 && e.pH <= n[2] + 0.8; }).map(function (n) { return n[0]; });
        return '<tr><td>E' + (i + 1) + '</td><td>' + sayi(e.v, 3) + ' mL</td><td>' + sayi(e.pH, 2) + '</td><td>' + (uy.join(', ') || 'pH metre önerilir') + '</td></tr>';
      }).join('') + '</tbody></table>';
      var e1 = es[0], cA = null;
      h += '<p class="kucuk-not">Eşdeğerlik noktası, eğimin (dpH/dV) en büyük olduğu yerdir. Yarı-eşdeğerlikte pH ≈ pKa olur (zayıf asit/baz için). ' + (e1 ? 'E1\'in yarısında (' + sayi(e1.v / 2, 3) + ' mL) pH ≈ ' + sayi(ph[Math.round(r.length * e1.v / 2 / x[x.length - 1])] || 0, 2) + '.' : '') + '</p>';
    } else h += '<p class="kucuk-not">Bu aralıkta belirgin bir eşdeğerlik noktası yok. Titrant hacmini artırmayı ya da farklı derişimler seçmeyi deneyin.</p>';
    $('#tit-ozet').innerHTML = h;
  }
  function titreIpucu(i) {
    if (i == null || !titreVeri) return ''; var p = titreVeri.r[i];
    return '<b>' + sayi(p.v, 3) + ' mL</b> eklendi<br>pH ' + (p.pH == null ? '—' : sayi(p.pH, 2)) + ' · ' + sayi(p.T, 3) + ' °C';
  }

  /* =====================================================================
     DENEYLER
     ===================================================================== */
  function deneylerCiz() {
    var gruplar = {};
    V.deneyler.forEach(function (d, i) { (gruplar[d.grup] = gruplar[d.grup] || []).push([d, i]); });
    $('#deney-kap').innerHTML = Object.keys(gruplar).map(function (g) {
      return '<div class="deney-grup"><h3>' + esc(g) + '</h3><div class="deneyler">' + gruplar[g].map(function (x) {
        var d = x[0], r = M.karistir(d.bilesen.map(function (b) { return { id: b[0], form: b[1], miktar: b[2] }; }), { odaM3: 10 });
        return '<div class="deney" data-d="' + x[1] + '"><strong><span>' + esc(d.ad) + '</span>' + rozet(r.genelRisk) + '</strong><p>' + esc(d.bilesen.map(function (b) { var k = KIM[b[0]], f = k.formlar[b[1]]; return b[2] + ' ' + birim(f) + ' ' + kisaAd(k); }).join(' + ')) + '</p><p>' + esc(d.not) + '</p></div>';
      }).join('') + '</div></div>';
    }).join('');
  }

  /* =====================================================================
     REHBER
     ===================================================================== */
  function rehberCiz() {
    $('#ghs-izgara').innerHTML = Object.keys(V.ghs).map(function (g) { return '<div>' + ghsSvg(g) + '<div><b>GHS' + g + ' — ' + esc(V.ghs[g].ad) + '</b><div class="kucuk-not">' + esc(V.ghs[g].aciklama) + '</div></div></div>'; }).join('');
    var na = V.nfpaAciklama;
    $('#nfpa-rehber').innerHTML = '<div style="display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap"><div class="nfpa">' + nfpaSvg([3, 2, 1, 'OX']) + '</div><div class="prose" style="flex:1;min-width:260px">' +
      '<p><b>Mavi (sol):</b> sağlık · <b>Kırmızı (üst):</b> yanıcılık · <b>Sarı (sağ):</b> kararsızlık/tepkime · <b>Beyaz (alt):</b> özel tehlike. Her biri 0 (tehlikesiz) ile 4 (en tehlikeli) arası.</p></div></div>' +
      '<table class="tablo" style="margin-top:10px"><thead><tr><th>Derece</th><th>Sağlık (mavi)</th><th>Yanıcılık (kırmızı)</th><th>Kararsızlık (sarı)</th></tr></thead><tbody>' + [0, 1, 2, 3, 4].map(function (i) { return '<tr><td><b>' + i + '</b></td><td>' + esc(na.saglik[i]) + '</td><td>' + esc(na.yanicilik[i]) + '</td><td>' + esc(na.kararsizlik[i]) + '</td></tr>'; }).join('') + '</tbody></table>' +
      '<p class="kucuk-not">Beyaz bölüm: ' + Object.keys(na.ozel).map(function (k) { return '<b>' + k + '</b> ' + esc(na.ozel[k]); }).join(' · ') + '</p>';
    $('#gaz-tablo').innerHTML = '<table class="tablo"><thead><tr><th>Gaz</th><th>TWA (ppm)</th><th>STEL (ppm)</th><th>IDLH (ppm)</th><th>LEL (ppm)</th></tr></thead><tbody>' + Object.keys(M.GAZ).map(function (k) {
      var G = M.GAZ[k]; return '<tr><td><b>' + esc(fm(G.f)) + '</b> ' + esc(G.ad) + '</td><td>' + (G.twa != null ? sayi(G.twa, 3) : '—') + '</td><td>' + (G.stel != null ? sayi(G.stel, 3) : '—') + '</td><td>' + (G.idlh != null ? sayi(G.idlh, 3) : '—') + '</td><td>' + (G.lel != null ? sayi(G.lel, 3) : '—') + '</td></tr>';
    }).join('') + '</tbody></table>';
    var N = MAT.ids.length, ev = ['naocl', 'hcl', 'asetik', 'sitrik', 'nh3', 'h2o2', 'naoh', 'etanol', 'aseton', 'sulfamik', 'tcca', 'caocl2', 'kmno4', 'nano2', 'na2s', 'nacn', 'deterjan', 'benzin', 'h2so4', 'al', 'eg'], r = [];
    for (var i = 0; i < N; i++) for (var j = i + 1; j < N; j++) { var a = MAT.ids[i], b = MAT.ids[j]; if (ev.indexOf(a) >= 0 && ev.indexOf(b) >= 0 && +MAT.seviye[i * N + j] >= 3) r.push([i, j, +MAT.seviye[i * N + j]]); }
    r.sort(function (a, b) { return b[2] - a[2]; });
    $('#asla').innerHTML = r.slice(0, 30).map(function (x) { var a = KIM[MAT.ids[x[0]]], b = KIM[MAT.ids[x[1]]]; return '<div data-cift="' + a.id + ',' + b.id + '">' + rozet(x[2]) + '<span><b>' + esc(kisaAd(a)) + ' + ' + esc(kisaAd(b)) + '</b> — ' + esc(MAT.etiketler[MAT.etiket[x[0] * N + x[1]]]) + '</span></div>'; }).join('');
  }

  /* =====================================================================
     KURULUM
     ===================================================================== */
  function kur() {
    // tema
    var t = 'dark'; try { t = localStorage.getItem('kimya-tema') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); } catch (e) { }
    document.documentElement.setAttribute('data-theme', t);
    $('#tema').addEventListener('click', function () { temaUygula(karanlik() ? 'light' : 'dark'); });
    // sekmeler
    $('.sekmeler').innerHTML = SEKMELER.map(function (s) { return '<button role="tab" data-s="' + s[0] + '">' + s[1] + '</button>'; }).join('');
    $('.sekmeler').addEventListener('click', function (e) { var b = e.target.closest('[data-s]'); if (b) sekmeAc(b.dataset.s); });
    // laboratuvar
    aramaKutusu($('#ekle-ara'), $('#ekle-oneri'), function (k) { bilesenEkle(k.id); });
    $('#hizli').innerHTML = ['su', 'naocl', 'hcl', 'asetik', 'nh3', 'h2o2', 'naoh', 'nahco3', 'sitrik', 'etanol', 'universal'].map(function (id) { return '<button data-ekle="' + id + '">+ ' + esc(kisaAd(KIM[id])) + '</button>'; }).join('');
    var bk = $('#bilesenler');
    bk.addEventListener('input', function (e) {
      var t = e.target, i;
      if (t.dataset.mik != null) { i = +t.dataset.mik; D.bil[i].miktar = Math.max(0, +t.value || 0); var s = $('[data-kay="' + i + '"]'); if (s) s.value = D.bil[i].miktar; hesapla(); altYenile(); }
      if (t.dataset.kay != null) { i = +t.dataset.kay; D.bil[i].miktar = +(+t.value).toPrecision(3); var m = $('[data-mik="' + i + '"]'); if (m) m.value = D.bil[i].miktar; hesapla(); altYenile(); }
    });
    bk.addEventListener('change', function (e) {
      var t = e.target;
      if (t.dataset.form != null) { var i = +t.dataset.form, b = D.bil[i]; var eski = KIM[b.id].formlar[b.form]; b.form = +t.value; var yeni = KIM[b.id].formlar[b.form]; if (birim(eski) !== birim(yeni)) b.miktar = yeni.vars; labCiz(); }
      if (t.dataset.mik != null || t.dataset.kay != null) labCiz();
    });
    bk.addEventListener('click', function (e) {
      var s = e.target.closest('[data-sil]'); if (s) { D.bil.splice(+s.dataset.sil, 1); labCiz(); return; }
      var a = e.target.closest('[data-ac]'); if (a) { sekmeAc('maddeler'); maddeAc(a.dataset.ac); }
    });
    document.addEventListener('click', function (e) {
      var t = e.target.closest('[data-ekle]'); if (t) { bilesenEkle(t.dataset.ekle); return; }
      t = e.target.closest('[data-oran]'); if (t) { var p = t.dataset.oran.split(','); oranUygula(+p[0], +p[1]); return; }
      t = e.target.closest('[data-cift]'); if (t) { var c = t.dataset.cift.split(','); ciftAc(c[0], c[1]); return; }
      t = e.target.closest('[data-lab]'); if (t) { bilesenEkle(t.dataset.lab); sekmeAc('lab'); return; }
      t = e.target.closest('[data-labtek]'); if (t) { D.bil = []; bilesenEkle(t.dataset.labtek); sekmeAc('lab'); return; }
      t = e.target.closest('[data-d]'); if (t) { var d = V.deneyler[+t.dataset.d]; D.bil = d.bilesen.map(function (b) { return { id: b[0], form: b[1], miktar: b[2] }; }); sekmeAc('lab'); labCiz(); return; }
    });
    $('#temizle').addEventListener('click', function () { D.bil = []; labCiz(); });
    $('#rastgele').addEventListener('click', function () {
      var N = MAT.ids.length, i, j, s; var deneme = 0;
      do { i = Math.floor(Math.random() * N); j = Math.floor(Math.random() * N); s = +MAT.seviye[i * N + j]; deneme++; } while ((i === j || (s < 2 && Math.random() < 0.7)) && deneme < 200);
      ciftAc(MAT.ids[i], MAT.ids[j]);
    });
    $('#paylas').addEventListener('click', function () {
      adresYaz(); var u = location.href;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { $('#paylas').textContent = 'Bağlantı kopyalandı ✓'; setTimeout(function () { $('#paylas').textContent = 'Bağlantıyı kopyala'; }, 1800); }, function () { prompt('Bağlantı:', u); });
    });
    $('#oda').value = D.oda; $('#t0').value = D.T0;
    $('#oda').addEventListener('change', function () { D.oda = Math.max(0.1, +this.value || 10); hesapla(); });
    $('#t0').addEventListener('change', function () { D.T0 = Math.max(-20, Math.min(90, +this.value || 25)); hesapla(); });
    // maddeler
    filtreCiz();
    $('#kat-filtre').addEventListener('click', function (e) { var b = e.target.closest('[data-k]'); if (!b) return; katFiltre = b.dataset.k || null; filtreCiz(); maddeListeCiz(); });
    $('#madde-ara').addEventListener('input', maddeListeCiz);
    $('#madde-liste').addEventListener('click', function (e) { var r = e.target.closest('[data-id]'); if (r) maddeAc(r.dataset.id); });
    // matris
    matrisOlay(); matrisTablo();
    $('#matris-min').addEventListener('change', function () { matrisMin = +this.value; matrisCiz(); });
    $('#matris-boyut').addEventListener('input', function () { matrisHucre = +this.value; matrisCiz(); });
    // diğer
    oranKur(); titreKur(); deneylerCiz(); rehberCiz();
    window.addEventListener('resize', function () { grafikleriYenile(); });
    window.addEventListener('hashchange', function () { if (adresOku()) { if (aktifSekme === 'lab') labCiz(); if (aktifSekme === 'maddeler' && seciliMadde) maddeAc(seciliMadde); } });
    // başlangıç
    if (!adresOku()) { sekmeAc('lab', false); D.bil = [{ id: 'naocl', form: 0, miktar: 100 }, { id: 'hcl', form: 0, miktar: 50 }]; }
    $('#oda').value = D.oda; $('#t0').value = D.T0;
    labCiz();
    maddeListeCiz(); maddeAc(seciliMadde || 'h2o2');
    if (aktifSekme !== 'maddeler') adresYaz();
    kurulumDugmesi();
  }
  function altYenile() {
    var topM = 0; D.bil.forEach(function (b) { topM += b.miktar; });
    $$('.bilesen').forEach(function (el) {
      var i = +el.dataset.i, b = D.bil[i]; if (!b) return; var k = KIM[b.id], f = k.formlar[b.form];
      var mol = f.tip === 'kati' ? b.miktar * (f.w || 100) / 100 / k.mm : f.tip === 'gaz' ? b.miktar / M.MOLAR_HACIM : b.miktar * (f.d || 1) * (f.w == null || k.id === 'su' ? 100 : f.w) / 100 / k.mm;
      var sp = el.querySelectorAll('.bilesen-alt span');
      sp[0].textContent = '≈ ' + sayiG(mol, 3) + ' mol ' + fm(k.formul); sp[1].textContent = D.bil.length > 1 && topM > 0 ? '%' + sayi(b.miktar / topM * 100, 0) + ' pay' : '';
    });
    if (D.bil.length >= 2) {
      var en = Math.min.apply(null, D.bil.map(function (b) { return b.miktar; }).filter(function (x) { return x > 0; })) || 1;
      var bb = $('#oran-satir'); bb.firstChild.nextSibling.textContent = ' ' + D.bil.map(function (b) { return sayi(b.miktar / en, 2); }).join(' : ') + ' ';
    }
  }
  function kurulumDugmesi() {
    var olay = null, d = $('#kur');
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); olay = e; d.classList.remove('gizli'); });
    d.addEventListener('click', function () { if (olay) { olay.prompt(); olay = null; d.classList.add('gizli'); } });
    if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) navigator.serviceWorker.register('sw.js').catch(function () { });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
