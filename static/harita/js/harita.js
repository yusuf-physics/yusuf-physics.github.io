/* Fiziki Dünya Haritası — MapLibre küre görünümü */
import * as ml from '../lib/maplibre-gl.mjs';

const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png';
const $ = (s) => document.querySelector(s);
const TUR_AD = {
  okyanus: 'Okyanus', deniz: 'Deniz', korfez: 'Körfez', bogaz: 'Boğaz', cukur: 'Çukur / çöküntü', zirve: 'Dağ zirvesi', volkan: 'Volkan',
  sira: 'Dağ sırası / sırt', plato: 'Plato / yayla', col: 'Çöl', ova: 'Ova', havza: 'Havza', nehir: 'Nehir', gol: 'Göl', ada: 'Ada',
  yarimada: 'Yarımada', buzul: 'Buzul / buz örtüsü', kanyon: 'Kanyon', selale: 'Şelale / doğal anıt'
};
// Hipsometrik renk ölçeği (m → renk); batimetri dahil
const RENKLER = [
  [-11000, '#081840'], [-7000, '#102860'], [-5000, '#183e80'], [-3000, '#265ca0'], [-1000, '#4682c0'], [-200, '#6eaadc'], [-50, '#96c8eb'], [-0.5, '#b0daf2'],
  [0, '#468046'], [100, '#629852'], [300, '#96b464'], [600, '#d4ce82'], [1000, '#deb870'], [1500, '#c6965a'], [2000, '#aa7648'], [3000, '#8c5c3e'],
  [4000, '#968076'], [5000, '#dcd6d2'], [6500, '#ffffff']
];
const fmt = (x, b = 0) => Number(x).toLocaleString('tr-TR', { maximumFractionDigits: b, minimumFractionDigits: b });
function dms(v, poz, neg) { const a = Math.abs(v), d = Math.floor(a), m = Math.floor((a - d) * 60), s = Math.round(((a - d) * 60 - m) * 60); return d + '°' + String(m).padStart(2, '0') + '′' + String(s).padStart(2, '0') + '″ ' + (v >= 0 ? poz : neg); }
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function normal(s) { return String(s || '').toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, (c) => ({ 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i' }[c])).replace(/[^a-z0-9]/g, ''); }

/* ---------- Çevrimdışı fiziki doku: eşdikdörtgen görüntüden Mercator karoları ---------- */
let dokuP = null;
function dokuYukle() {
  return dokuP ||= new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
      res({ w: im.width, h: im.height, d: x.getImageData(0, 0, im.width, im.height).data });
    };
    im.onerror = rej; im.src = 'veri/doku.jpg';
  });
}
ml.addProtocol('doku', async (params) => {
  const m = params.url.match(/doku:\/\/(\d+)\/(\d+)\/(\d+)/);
  const z = +m[1], tx = +m[2], ty = +m[3], S = 256, n = S * Math.pow(2, z);
  const D = await dokuYukle();
  const c = document.createElement('canvas'); c.width = S; c.height = S;
  const x = c.getContext('2d'), img = x.createImageData(S, S), o = img.data;
  const cols = new Float32Array(S);
  for (let px = 0; px < S; px++) cols[px] = ((tx * S + px + 0.5) / n) * D.w - 0.5;
  for (let py = 0; py < S; py++) {
    const lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * (ty * S + py + 0.5) / n))) * 180 / Math.PI;
    const ry = Math.max(0, Math.min(D.h - 1.001, (90 - lat) / 180 * D.h - 0.5));
    const y0 = Math.floor(ry), fy = ry - y0;
    for (let px = 0; px < S; px++) {
      let rx = cols[px]; if (rx < 0) rx += D.w;
      const x0 = Math.floor(rx) % D.w, x1 = (x0 + 1) % D.w, fx = rx - Math.floor(rx);
      const i00 = (y0 * D.w + x0) * 4, i01 = (y0 * D.w + x1) * 4, i10 = ((y0 + 1) * D.w + x0) * 4, i11 = ((y0 + 1) * D.w + x1) * 4, k = (py * S + px) * 4;
      for (let ch = 0; ch < 3; ch++) o[k + ch] = (D.d[i00 + ch] * (1 - fx) + D.d[i01 + ch] * fx) * (1 - fy) + (D.d[i10 + ch] * (1 - fx) + D.d[i11 + ch] * fx) * fy;
      o[k + 3] = 255;
    }
  }
  x.putImageData(img, 0, 0);
  const blob = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.9));
  return { data: await blob.arrayBuffer() };
});

/* ---------- Yükselti okuma (terrarium karoları + küresel yedek ızgara) ---------- */
const karoOnbellek = new Map();
function karo(z, x, y) {
  const k = z + '/' + x + '/' + y;
  if (karoOnbellek.has(k)) return karoOnbellek.get(k);
  const p = fetch(DEM.replace('{z}', z).replace('{x}', x).replace('{y}', y))
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.blob(); })
    .then((b) => createImageBitmap(b))
    .then((bm) => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(bm, 0, 0); return g.getImageData(0, 0, 256, 256).data; })
    .catch(() => null);
  karoOnbellek.set(k, p);
  if (karoOnbellek.size > 400) karoOnbellek.delete(karoOnbellek.keys().next().value);
  return p;
}
let izgaraP = null;
function izgara() {
  return izgaraP ||= new Promise((res) => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); res({ w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }); };
    im.onerror = () => res(null); im.src = 'veri/yukselti.png';
  });
}
async function yukselti(lng, lat, z) {
  lng = ((lng + 540) % 360) - 180;
  const latc = Math.max(-85.05, Math.min(85.05, lat));
  const n = Math.pow(2, z);
  const fx = (lng + 180) / 360 * n, fy = (1 - Math.log(Math.tan(Math.PI / 4 + latc * Math.PI / 360)) / Math.PI) / 2 * n;
  const tx = Math.min(n - 1, Math.floor(fx)), ty = Math.min(n - 1, Math.floor(fy));
  const d = await karo(z, tx, ty);
  if (d) {
    const px = Math.min(255, Math.floor((fx - tx) * 256)), py = Math.min(255, Math.floor((fy - ty) * 256)), i = (py * 256 + px) * 4;
    return d[i] * 256 + d[i + 1] + d[i + 2] / 256 - 32768;
  }
  const g = await izgara(); if (!g) return null;
  const gx = Math.floor((lng + 180) / 360 * g.w) % g.w, gy = Math.max(0, Math.min(g.h - 1, Math.floor((90 - lat) / 180 * g.h))), i = (gy * g.w + gx) * 4;
  return g.d[i] * 256 + g.d[i + 1] - 32768;
}
window.HaritaYukselti = yukselti;

/* ---------- Harita ---------- */
const reliefIfade = ['interpolate', ['linear'], ['elevation']].concat(...RENKLER.map(([e, c]) => [e, c]));
function altlikKaynak(t) {
  if (t === 'uydu') return { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 18, attribution: 'Esri, Maxar, Earthstar Geographics' };
  if (t === 'topo') return { type: 'raster', tiles: ['https://a.tile.opentopomap.org/{z}/{x}/{y}.png', 'https://b.tile.opentopomap.org/{z}/{x}/{y}.png', 'https://c.tile.opentopomap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 17, attribution: '© OpenTopoMap (CC-BY-SA), © OpenStreetMap' };
  return { type: 'raster', tiles: ['doku://{z}/{x}/{y}'], tileSize: 256, maxzoom: 6 };
}
function agGeo() {
  const f = [];
  for (let lon = -180; lon < 180; lon += 15) { const c = []; for (let lat = -80; lat <= 80; lat += 2) c.push([lon, lat]); f.push({ type: 'Feature', properties: { t: lon === 0 ? 'ana' : 'b' }, geometry: { type: 'LineString', coordinates: c } }); }
  for (let lat = -75; lat <= 75; lat += 15) { const c = []; for (let lon = -180; lon <= 180; lon += 2) c.push([lon, lat]); f.push({ type: 'Feature', properties: { t: lat === 0 ? 'ana' : 'e' }, geometry: { type: 'LineString', coordinates: c } }); }
  [[23.44, 'Yengeç Dönencesi'], [-23.44, 'Oğlak Dönencesi'], [66.56, 'Kuzey Kutup Dairesi'], [-66.56, 'Güney Kutup Dairesi']].forEach(([lat]) => { const c = []; for (let lon = -180; lon <= 180; lon += 2) c.push([lon, lat]); f.push({ type: 'Feature', properties: { t: 'donence' }, geometry: { type: 'LineString', coordinates: c } }); });
  return { type: 'FeatureCollection', features: f };
}
const stil = {
  version: 8,
  projection: { type: 'globe' },
  sky: { 'sky-color': '#0b1d3a', 'horizon-color': '#4a7fb5', 'fog-color': '#9cc3e6', 'sky-horizon-blend': 0.6, 'horizon-fog-blend': 0.6, 'fog-ground-blend': 0.8, 'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 7, 0] },
  sources: {
    altlik: altlikKaynak('doku'),
    dem: { type: 'raster-dem', tiles: [DEM], tileSize: 256, maxzoom: 15, encoding: 'terrarium' },
    demArazi: { type: 'raster-dem', tiles: [DEM], tileSize: 256, maxzoom: 15, encoding: 'terrarium' },
    goller: { type: 'geojson', data: 'veri/goller.json' },
    nehirler: { type: 'geojson', data: 'veri/nehirler.json' },
    sinirlar: { type: 'geojson', data: 'veri/sinirlar.json' },
    ag: { type: 'geojson', data: agGeo() },
    profil: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }
  },
  layers: [
    { id: 'arka', type: 'background', paint: { 'background-color': '#0a1a3a' } },
    { id: 'altlik', type: 'raster', source: 'altlik', paint: { 'raster-fade-duration': 150 } },
    { id: 'relief', type: 'color-relief', source: 'dem', paint: { 'color-relief-color': reliefIfade, 'color-relief-opacity': 0.85 } },
    { id: 'golge', type: 'hillshade', source: 'dem', paint: { 'hillshade-illumination-direction': 315, 'hillshade-exaggeration': 0.6, 'hillshade-shadow-color': 'rgba(20,16,10,0.75)', 'hillshade-highlight-color': 'rgba(255,255,240,0.35)', 'hillshade-accent-color': 'rgba(40,30,20,0.3)' } },
    { id: 'goller', type: 'fill', source: 'goller', paint: { 'fill-color': '#7fb6e3', 'fill-opacity': 0.9, 'fill-outline-color': '#4f86b8' } },
    { id: 'nehirler', type: 'fill', source: 'nehirler', paint: { 'fill-color': '#5c9bd6', 'fill-opacity': 0.95, 'fill-outline-color': '#5c9bd6' } },
    { id: 'kiyi', type: 'line', source: 'sinirlar', filter: ['==', ['get', 't'], 'kiyi'], paint: { 'line-color': '#1c3d63', 'line-width': ['interpolate', ['linear'], ['zoom'], 0, 0.4, 6, 1.2], 'line-opacity': 0.8 } },
    { id: 'sinir', type: 'line', source: 'sinirlar', filter: ['==', ['get', 't'], 'sinir'], layout: { visibility: 'none' }, paint: { 'line-color': '#f2e6d0', 'line-width': ['interpolate', ['linear'], ['zoom'], 0, 0.5, 6, 1.4], 'line-dasharray': [3, 2], 'line-opacity': 0.8 } },
    { id: 'ag', type: 'line', source: 'ag', layout: { visibility: 'none' }, paint: { 'line-color': ['match', ['get', 't'], 'ana', '#ffd27a', 'donence', '#ff9e7a', '#ffffff'], 'line-width': ['match', ['get', 't'], 'ana', 1.2, 0.7], 'line-opacity': 0.45, 'line-dasharray': ['match', ['get', 't'], 'donence', ['literal', [4, 3]], ['literal', [1, 0]]] } },
    { id: 'profil-cizgi', type: 'line', source: 'profil', paint: { 'line-color': '#ff4f6d', 'line-width': 3 } }
  ]
};

const map = new ml.Map({
  container: 'harita', style: stil, center: [35, 30], zoom: 2.1, minZoom: 0.5, maxZoom: 16, hash: 'konum',
  maxPitch: 80, attributionControl: false, renderWorldCopies: false
});
map.addControl(new ml.NavigationControl({ visualizePitch: true }), 'bottom-right');
map.addControl(new ml.ScaleControl({ maxWidth: 120, unit: 'metric' }), 'bottom-right');
window.HaritaMap = map;

map.on('load', () => { $('#yukleniyor').classList.add('gizli'); });
setTimeout(() => $('#yukleniyor').classList.add('gizli'), 8000);
map.on('error', (e) => { if (e && e.error && /terrarium|arcgis|opentopo/.test(String(e.error.url || e.error.message || ''))) return; });

/* ---------- Adlar ---------- */
const yerler = (window.HARITA_YERLER || []).map((r, i) => ({ i, ad: r[0], tur: r[1], lng: r[2], lat: r[3], yuk: r[4], not: r[5] }));
function esik(y) {
  if (y.tur === 'okyanus') return 0;
  if (y.tur === 'sira' || y.tur === 'col') return y.not ? 1.8 : 2.6;
  if (y.tur === 'deniz') return 2;
  if (y.tur === 'zirve' || y.tur === 'volkan') return y.yuk >= 8000 ? 3.2 : y.not ? 3.4 : 4.5;
  if (y.tur === 'cukur') return y.not ? 2.6 : 3.6;
  if (y.tur === 'plato' || y.tur === 'havza' || y.tur === 'ova' || y.tur === 'buzul') return y.not ? 2.4 : 3.4;
  if (y.tur === 'ada' || y.tur === 'yarimada') return y.not ? 2.8 : 3.6;
  if (y.tur === 'nehir' || y.tur === 'gol') return y.not ? 3 : 4;
  return 3.8;
}
const isaretler = yerler.map((y) => {
  const el = document.createElement('div');
  el.className = 'etk etk-' + y.tur;
  el.innerHTML = esc(y.ad) + ((y.tur === 'zirve' || y.tur === 'volkan') && y.yuk ? '<small>' + fmt(y.yuk) + ' m</small>' : '');
  el.title = TUR_AD[y.tur] || '';
  el.addEventListener('click', (e) => { e.stopPropagation(); yerAc(y); });
  const m = new ml.Marker({ element: el, anchor: 'center', opacityWhenCovered: 0 }).setLngLat([y.lng, y.lat]);
  return { y, m, esik: esik(y), ekli: false };
});
function adlariGuncelle() {
  const goster = $('#k-ad').checked, z = map.getZoom();
  isaretler.forEach((s) => {
    const ac = goster && z >= s.esik;
    if (ac && !s.ekli) { s.m.addTo(map); s.ekli = true; } else if (!ac && s.ekli) { s.m.remove(); s.ekli = false; }
  });
}
map.on('zoomend', adlariGuncelle); map.on('load', adlariGuncelle);

let acikPopup = null;
async function yerAc(y, ucus) {
  if (ucus) map.flyTo({ center: [y.lng, y.lat], zoom: Math.max(map.getZoom(), y.tur === 'okyanus' ? 2 : (y.tur === 'zirve' || y.tur === 'volkan' || y.tur === 'selale') ? 9 : y.tur === 'gol' || y.tur === 'nehir' ? 6 : 4.5), speed: 1.4, essential: true });
  if (acikPopup) acikPopup.remove();
  const yk = y.yuk != null ? (y.yuk < 0 ? (y.tur === 'gol' || y.tur === 'deniz' || y.tur === 'okyanus' || y.tur === 'korfez' || y.tur === 'bogaz' ? 'En büyük derinlik ≈ ' + fmt(-y.yuk) + ' m' : 'Yükselti ' + fmt(y.yuk) + ' m (deniz seviyesinin altında)') : 'Yükselti ' + fmt(y.yuk) + ' m') : '';
  const h = '<div class="pop"><div class="tur">' + esc(TUR_AD[y.tur] || '') + '</div><h4>' + esc(y.ad) + '</h4>' + (yk ? '<div>' + yk + '</div>' : '') + (y.not ? '<p>' + esc(y.not) + '</p>' : '') +
    '<div class="koord">' + dms(y.lat, 'K', 'G') + ' · ' + dms(y.lng, 'D', 'B') + '</div><div class="koord" id="pop-dem">Yükselti modeli: ölçülüyor…</div></div>';
  acikPopup = new ml.Popup({ offset: 14, maxWidth: '320px' }).setLngLat([y.lng, y.lat]).setHTML(h).addTo(map);
  const v = await yukselti(y.lng, y.lat, 10); const d = document.getElementById('pop-dem');
  if (d) d.textContent = v == null ? 'Yükselti modeli: veri yok' : 'Yükselti modeli (bu nokta): ' + fmt(v) + ' m';
}

/* ---------- Arama ---------- */
const aranan = yerler.map((y) => ({ y, s: normal(y.ad) }));
(function () {
  const inp = $('#ara'), kutu = $('#oneri'); let sonuc = [], aktif = 0;
  function ciz() {
    const q = normal(inp.value);
    const k = inp.value.match(/^\s*(-?\d+(?:[.,]\d+)?)\s*[,; ]\s*(-?\d+(?:[.,]\d+)?)\s*$/);
    sonuc = [];
    if (k) sonuc.push({ koord: [+k[2].replace(',', '.'), +k[1].replace(',', '.')] });
    if (q) { const g = {}; aranan.forEach((a) => { const i = a.s.indexOf(q); if (i >= 0 && !g[a.y.ad]) { g[a.y.ad] = 1; sonuc.push({ y: a.y, p: i + (a.y.not ? 0 : 0.5) }); } }); }
    sonuc.sort((a, b) => (a.koord ? -1 : b.koord ? 1 : a.p - b.p)); sonuc = sonuc.slice(0, 12);
    if (!sonuc.length) { kutu.classList.add('gizli'); return; }
    aktif = Math.min(aktif, sonuc.length - 1);
    kutu.innerHTML = sonuc.map((s, i) => '<div data-i="' + i + '" class="' + (i === aktif ? 'sec' : '') + '">' + (s.koord ? 'Koordinata git: ' + s.koord[1] + ', ' + s.koord[0] : esc(s.y.ad) + '<small>' + esc(TUR_AD[s.y.tur]) + '</small>') + '</div>').join('');
    kutu.classList.remove('gizli');
  }
  function sec(s) {
    kutu.classList.add('gizli'); inp.blur();
    if (window.HaritaMod === 'proj') { window.Projeksiyon && window.Projeksiyon.git(s.koord || [s.y.lng, s.y.lat]); return; }
    if (s.koord) { map.flyTo({ center: s.koord, zoom: 8 }); return; }
    yerAc(s.y, true);
  }
  inp.addEventListener('input', () => { aktif = 0; ciz(); });
  inp.addEventListener('focus', ciz);
  inp.addEventListener('blur', () => setTimeout(() => kutu.classList.add('gizli'), 150));
  inp.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { aktif = Math.min(sonuc.length - 1, aktif + 1); ciz(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { aktif = Math.max(0, aktif - 1); ciz(); e.preventDefault(); }
    else if (e.key === 'Enter' && sonuc[aktif]) { sec(sonuc[aktif]); e.preventDefault(); }
    else if (e.key === 'Escape') kutu.classList.add('gizli');
  });
  kutu.addEventListener('mousedown', (e) => { const d = e.target.closest('[data-i]'); if (d) { e.preventDefault(); sec(sonuc[+d.dataset.i]); } });
})();

/* ---------- Kontroller ---------- */
function bagla(id, f) { const el = $(id); el.addEventListener('input', () => f(el)); el.addEventListener('change', () => f(el)); }
function gorunur(katman, acik) { if (map.getLayer(katman)) map.setLayoutProperty(katman, 'visibility', acik ? 'visible' : 'none'); }
$('#lejant').style.background = 'linear-gradient(90deg,' + (() => {
  const ol = (e) => { const s = [[-8000, 0], [-2000, 0.25], [0, 0.42], [1000, 0.58], [3000, 0.8], [6000, 1]]; for (let i = 1; i < s.length; i++) if (e <= s[i][0]) { const a = s[i - 1], b = s[i]; return a[1] + (e - a[0]) / (b[0] - a[0]) * (b[1] - a[1]); } return 1; };
  return RENKLER.filter(([e]) => e >= -8000 && e <= 6500).map(([e, c]) => c + ' ' + (Math.min(1, Math.max(0, ol(e))) * 100).toFixed(1) + '%').join(',');
})() + ')';
map.on('load', () => {
  bagla('#k-kure', (el) => map.setProjection({ type: el.checked ? 'globe' : 'mercator' }));
  bagla('#k-3b', (el) => {
    if (el.checked) { map.setTerrain({ source: 'demArazi', exaggeration: +$('#k-abarti').value }); if (map.getPitch() < 30) map.easeTo({ pitch: 60, zoom: Math.max(map.getZoom(), 6), duration: 1200 }); }
    else { map.setTerrain(null); map.easeTo({ pitch: 0, duration: 800 }); }
  });
  bagla('#k-abarti', (el) => { $('#k-abarti-d').textContent = fmt(+el.value, 1) + '×'; if ($('#k-3b').checked) map.setTerrain({ source: 'demArazi', exaggeration: +el.value }); });
  bagla('#k-renk', (el) => gorunur('relief', el.checked));
  bagla('#k-renk-op', (el) => { $('#k-renk-op-d').textContent = '%' + Math.round(el.value * 100); map.setPaintProperty('relief', 'color-relief-opacity', +el.value); });
  bagla('#k-golge', (el) => gorunur('golge', el.checked));
  bagla('#k-gunes', (el) => { $('#k-gunes-d').textContent = el.value + '°'; map.setPaintProperty('golge', 'hillshade-illumination-direction', +el.value); });
  bagla('#k-golge-s', (el) => { $('#k-golge-s-d').textContent = '%' + Math.round(el.value * 100); map.setPaintProperty('golge', 'hillshade-exaggeration', +el.value); });
  bagla('#k-nehir', (el) => gorunur('nehirler', el.checked));
  bagla('#k-gol', (el) => gorunur('goller', el.checked));
  bagla('#k-kiyi', (el) => gorunur('kiyi', el.checked));
  bagla('#k-sinir', (el) => gorunur('sinir', el.checked));
  bagla('#k-ag', (el) => gorunur('ag', el.checked));
  bagla('#k-ad', adlariGuncelle);
  $('#k-altlik').addEventListener('change', (e) => {
    const t = e.target.value;
    map.removeLayer('altlik'); map.removeSource('altlik');
    if (t !== 'yok') { map.addSource('altlik', altlikKaynak(t)); map.addLayer({ id: 'altlik', type: 'raster', source: 'altlik', paint: { 'raster-fade-duration': 150 } }, 'relief'); }
    else { map.addSource('altlik', altlikKaynak('doku')); map.addLayer({ id: 'altlik', type: 'raster', source: 'altlik', layout: { visibility: 'none' } }, 'relief'); }
    if (t === 'uydu' || t === 'topo') { $('#k-renk-op').value = 0.25; } else { $('#k-renk-op').value = 0.85; }
    $('#k-renk-op').dispatchEvent(new Event('input'));
  });
});
const ucus = { 'git-tr': { center: [35.2, 39], zoom: 5.3, pitch: 0, bearing: 0 }, 'git-everest': { center: [86.925, 27.988], zoom: 10.5, pitch: 60, bearing: -20 }, 'git-mariana': { center: [142.2, 11.35], zoom: 6, pitch: 0, bearing: 0 }, 'git-dunya': { center: [35, 25], zoom: 1.4, pitch: 0, bearing: 0 } };
Object.keys(ucus).forEach((k) => $('#' + k).addEventListener('click', () => {
  if (k === 'git-everest' && !$('#k-3b').checked) { $('#k-3b').checked = true; map.setTerrain({ source: 'demArazi', exaggeration: +$('#k-abarti').value }); }
  map.flyTo(Object.assign({ speed: 1.3, essential: true }, ucus[k]));
}));

/* Kendiliğinden dönme */
let donuyor = false, etkilesim = false;
function don() {
  if (!donuyor) return;
  if (!etkilesim && !map.isMoving() && window.HaritaMod !== 'proj') { const c = map.getCenter(); map.jumpTo({ center: [c.lng + 0.12 * Math.max(0.15, 3 - map.getZoom()) / 3, c.lat] }); }
  requestAnimationFrame(don);
}
$('#k-don').addEventListener('change', (e) => { donuyor = e.target.checked; if (donuyor) requestAnimationFrame(don); });
['mousedown', 'touchstart', 'wheel'].forEach((ev) => map.getCanvasContainer().addEventListener(ev, () => { etkilesim = true; clearTimeout(window._etkT); window._etkT = setTimeout(() => { etkilesim = false; }, 2500); }, { passive: true }));

/* İmleç altındaki yükselti */
let imlecIs = 0;
map.on('mousemove', (e) => {
  const { lng, lat } = e.lngLat;
  $('#d-lat').textContent = dms(lat, 'K', 'G'); $('#d-lon').textContent = dms(((lng + 540) % 360) - 180, 'D', 'B');
  const is = ++imlecIs;
  clearTimeout(window._yukT);
  window._yukT = setTimeout(async () => {
    const z = Math.max(2, Math.min(12, Math.round(map.getZoom()) + 2));
    const v = await yukselti(lng, lat, z);
    if (is !== imlecIs) return;
    $('#d-yuk').textContent = v == null ? '—' : (v < 0 ? fmt(v) + ' m (derinlik)' : fmt(v) + ' m');
  }, 40);
});
map.on('zoom', () => { $('#d-zoom').textContent = fmt(map.getZoom(), 1); });
$('#d-zoom').textContent = fmt(map.getZoom(), 1);

/* Haritaya tıklayınca nokta bilgisi */
map.on('click', async (e) => {
  if (profilDurum) return profilTik(e);
  const { lng, lat } = e.lngLat;
  if (acikPopup) acikPopup.remove();
  acikPopup = new ml.Popup({ offset: 6 }).setLngLat(e.lngLat).setHTML('<div class="pop"><div class="tur">Seçilen nokta</div><div class="koord">' + dms(lat, 'K', 'G') + ' · ' + dms(lng, 'D', 'B') + '</div><h4 id="nokta-yuk">…</h4></div>').addTo(map);
  const v = await yukselti(lng, lat, Math.max(3, Math.min(13, Math.round(map.getZoom()) + 2)));
  const el = document.getElementById('nokta-yuk'); if (el) el.textContent = v == null ? 'Veri yok' : v < 0 ? 'Derinlik ' + fmt(-v) + ' m' : 'Yükselti ' + fmt(v) + ' m';
});

/* ---------- Yükselti profili ---------- */
let profilDurum = 0, profilA = null, profilVeri = null, profilIsaret = null, profilNoktalar = [];
const R_DUNYA = 6371.0088;
function buyukDaire(a, b, n) {
  const r = Math.PI / 180, f1 = a[1] * r, l1 = a[0] * r, f2 = b[1] * r, l2 = b[0] * r;
  const d = 2 * Math.asin(Math.sqrt(Math.sin((f2 - f1) / 2) ** 2 + Math.cos(f1) * Math.cos(f2) * Math.sin((l2 - l1) / 2) ** 2));
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    if (d < 1e-9) { out.push([a[0], a[1]]); continue; }
    const A = Math.sin((1 - t) * d) / Math.sin(d), B = Math.sin(t * d) / Math.sin(d);
    const x = A * Math.cos(f1) * Math.cos(l1) + B * Math.cos(f2) * Math.cos(l2), y = A * Math.cos(f1) * Math.sin(l1) + B * Math.cos(f2) * Math.sin(l2), z = A * Math.sin(f1) + B * Math.sin(f2);
    out.push([Math.atan2(y, x) / r, Math.atan2(z, Math.hypot(x, y)) / r]);
  }
  return { noktalar: out, km: d * R_DUNYA };
}
$('#profil-dugme').addEventListener('click', () => {
  profilDurum = profilDurum ? 0 : 1;
  $('#profil-dugme').classList.toggle('aktif', !!profilDurum);
  $('#yonerge').classList.toggle('gizli', !profilDurum); $('#yonerge').textContent = 'Profilin başlangıç noktasına tıklayın';
  map.getCanvas().style.cursor = profilDurum ? 'crosshair' : '';
});
$('#pr-kapat').addEventListener('click', () => { $('#profil').classList.add('gizli'); map.getSource('profil').setData({ type: 'FeatureCollection', features: [] }); profilNoktalar.forEach((m) => m.remove()); profilNoktalar = []; if (profilIsaret) profilIsaret.remove(); });
function nokta(lngLat, renk) { const el = document.createElement('div'); el.style.cssText = 'width:12px;height:12px;border-radius:50%;background:' + renk + ';border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.4)'; return new ml.Marker({ element: el }).setLngLat(lngLat).addTo(map); }
async function profilTik(e) {
  const p = [e.lngLat.lng, e.lngLat.lat];
  if (profilDurum === 1) {
    profilNoktalar.forEach((m) => m.remove()); profilNoktalar = [nokta(p, '#ff4f6d')]; profilA = p; profilDurum = 2;
    $('#yonerge').textContent = 'Şimdi bitiş noktasına tıklayın'; return;
  }
  profilNoktalar.push(nokta(p, '#ff4f6d'));
  profilDurum = 0; $('#profil-dugme').classList.remove('aktif'); $('#yonerge').classList.add('gizli'); map.getCanvas().style.cursor = '';
  const N = 320, g = buyukDaire(profilA, p, N);
  // antimeridyeni geçen çizgi için boylamları sürekli yap
  const kesintisiz = g.noktalar.map((c) => c.slice()); for (let i = 1; i < kesintisiz.length; i++) { while (kesintisiz[i][0] - kesintisiz[i - 1][0] > 180) kesintisiz[i][0] -= 360; while (kesintisiz[i][0] - kesintisiz[i - 1][0] < -180) kesintisiz[i][0] += 360; }
  map.getSource('profil').setData({ type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: kesintisiz } });
  const latOrt = (profilA[1] + p[1]) / 2;
  const hedefM = Math.max(5, g.km * 1000 / N), z = Math.max(2, Math.min(12, Math.round(Math.log2(40075016 * Math.cos(latOrt * Math.PI / 180) / (256 * hedefM)))));
  $('#profil').classList.remove('gizli'); $('#pr-ozet').textContent = 'Ölçülüyor…';
  const y = await Promise.all(g.noktalar.map((c) => yukselti(c[0], c[1], z)));
  profilVeri = { n: g.noktalar, y: y.map((v) => (v == null ? 0 : v)), km: g.km };
  let mx = -Infinity, mn = Infinity, tir = 0, ini = 0;
  profilVeri.y.forEach((v, i) => { mx = Math.max(mx, v); mn = Math.min(mn, v); if (i) { const d = v - profilVeri.y[i - 1]; if (d > 0) tir += d; else ini -= d; } });
  $('#pr-ozet').innerHTML = 'Uzunluk <b>' + fmt(g.km, g.km < 10 ? 2 : 0) + ' km</b> · En yüksek <b>' + fmt(mx) + ' m</b> · En alçak <b>' + fmt(mn) + ' m</b> · Toplam tırmanış <b>' + fmt(tir) + ' m</b> · İniş <b>' + fmt(ini) + ' m</b>';
  profilCiz(null);
}
function profilCiz(hi) {
  const cv = $('#pr-cv'), d = profilVeri; if (!d) return;
  const dpr = devicePixelRatio || 1, W = cv.clientWidth, H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
  const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
  const L = 56, Rr = 10, T = 10, B = 26;
  let mn = Math.min(...d.y), mx = Math.max(...d.y); if (mx - mn < 50) mx = mn + 50; const pad = (mx - mn) * 0.08; mn -= pad; mx += pad;
  const X = (i) => L + i / (d.y.length - 1) * (W - L - Rr), Y = (v) => H - B - (v - mn) / (mx - mn) * (H - T - B);
  x.font = '11px system-ui'; x.fillStyle = '#747c88'; x.strokeStyle = 'rgba(255,255,255,.08)'; x.textAlign = 'right'; x.textBaseline = 'middle';
  const adim = (() => { const r = (mx - mn) / 4, e = Math.pow(10, Math.floor(Math.log10(r))), m = r / e; return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * e; })();
  for (let v = Math.ceil(mn / adim) * adim; v <= mx; v += adim) { const yy = Math.round(Y(v)) + 0.5; x.beginPath(); x.moveTo(L, yy); x.lineTo(W - Rr, yy); x.stroke(); x.fillText(fmt(v) + ' m', L - 6, yy); }
  x.textAlign = 'center'; x.textBaseline = 'top';
  for (let k = 0; k <= 5; k++) x.fillText(fmt(d.km * k / 5, d.km < 20 ? 1 : 0) + ' km', L + k / 5 * (W - L - Rr), H - B + 6);
  // deniz seviyesi
  if (mn < 0) { x.strokeStyle = 'rgba(120,180,240,.6)'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(L, Y(0)); x.lineTo(W - Rr, Y(0)); x.stroke(); x.setLineDash([]); }
  // alan dolgu: kara kahverengi, deniz mavi
  const gr = x.createLinearGradient(0, Y(mx), 0, Y(mn));
  gr.addColorStop(0, 'rgba(214,180,120,.55)'); gr.addColorStop(Math.max(0, Math.min(1, (Y(0) - Y(mx)) / (Y(mn) - Y(mx)))), 'rgba(120,160,90,.45)'); gr.addColorStop(1, 'rgba(40,90,160,.55)');
  x.fillStyle = gr; x.beginPath(); x.moveTo(X(0), Y(mn)); d.y.forEach((v, i) => x.lineTo(X(i), Y(v))); x.lineTo(X(d.y.length - 1), Y(mn)); x.closePath(); x.fill();
  x.strokeStyle = '#f0c27a'; x.lineWidth = 2; x.beginPath(); d.y.forEach((v, i) => (i ? x.lineTo(X(i), Y(v)) : x.moveTo(X(i), Y(v)))); x.stroke(); x.lineWidth = 1;
  if (hi != null) {
    const hx = Math.round(X(hi)) + 0.5; x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.moveTo(hx, T); x.lineTo(hx, H - B); x.stroke();
    x.fillStyle = '#f0c27a'; x.beginPath(); x.arc(hx, Y(d.y[hi]), 4.5, 0, 7); x.fill(); x.strokeStyle = '#12161e'; x.lineWidth = 2; x.stroke(); x.lineWidth = 1;
  }
  cv._olcek = { L, Rr, W };
}
$('#pr-cv').addEventListener('mousemove', (e) => {
  const d = profilVeri, cv = $('#pr-cv'); if (!d || !cv._olcek) return;
  const r = cv.getBoundingClientRect(), o = cv._olcek;
  const i = Math.max(0, Math.min(d.y.length - 1, Math.round((e.clientX - r.left - o.L) / (o.W - o.L - o.Rr) * (d.y.length - 1))));
  profilCiz(i);
  if (!profilIsaret) { const el = document.createElement('div'); el.style.cssText = 'width:12px;height:12px;border-radius:50%;background:#f0c27a;border:2px solid #12161e'; profilIsaret = new ml.Marker({ element: el }); }
  profilIsaret.setLngLat(d.n[i]).addTo(map);
  const ip = $('#ipucu'); ip.classList.remove('gizli'); ip.innerHTML = '<b>' + fmt(d.y[i]) + ' m</b> · ' + fmt(d.km * i / (d.y.length - 1), 1) + ' km';
  ip.style.left = (e.clientX + 14) + 'px'; ip.style.top = (e.clientY - 34) + 'px';
});
$('#pr-cv').addEventListener('mouseleave', () => { $('#ipucu').classList.add('gizli'); if (profilIsaret) profilIsaret.remove(); profilCiz(null); });
window.addEventListener('resize', () => profilCiz(null));

/* ---------- Mod geçişi, panel, tam ekran, kurulum ---------- */
window.HaritaMod = 'kure';
function modSec(m) {
  window.HaritaMod = m;
  $('#mod-kure').setAttribute('aria-pressed', m === 'kure'); $('#mod-proj').setAttribute('aria-pressed', m === 'proj');
  $('#harita').classList.toggle('gizli', m !== 'kure'); $('#proj-kap').classList.toggle('gizli', m !== 'proj');
  $('#panel-kure').classList.toggle('gizli', m !== 'kure'); $('#panel-proj').classList.toggle('gizli', m !== 'proj');
  $('#d-zoom-kap').classList.toggle('gizli', m !== 'kure');
  if (m === 'proj') { $('#profil').classList.add('gizli'); window.Projeksiyon && window.Projeksiyon.baslat(); } else { map.resize(); }
}
$('#mod-kure').addEventListener('click', () => modSec('kure'));
$('#mod-proj').addEventListener('click', () => modSec('proj'));
if (/[?&]mod=proj/.test(location.search)) modSec('proj');
document.querySelectorAll('[data-kapat]').forEach((b) => b.addEventListener('click', () => { const p = b.closest('.panel'); p.classList.toggle('kapali'); b.textContent = p.classList.contains('kapali') ? '⟩' : '⟨'; window.dispatchEvent(new Event('resize')); }));
$('#tam').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); });
let kurOlay = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); kurOlay = e; $('#kur').classList.remove('gizli'); });
$('#kur').addEventListener('click', () => { if (kurOlay) { kurOlay.prompt(); kurOlay = null; $('#kur').classList.add('gizli'); } });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
