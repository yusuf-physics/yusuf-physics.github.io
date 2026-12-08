/* Çevrimdışı önbellek: uygulama dosyaları + ziyaret edilen yükselti karoları */
var SURUM = 'harita-v1';
var DOSYALAR = ['./', 'index.html', 'css/harita.css', 'js/harita.js', 'js/projeksiyon.js', 'lib/maplibre-gl.mjs', 'lib/maplibre-gl-worker.mjs', 'lib/maplibre-gl.css', 'lib/d3.min.js', 'lib/d3-geo-projection.min.js',
  'veri/yerler.js', 'veri/doku.jpg', 'veri/yukselti.png', 'veri/sinirlar.json', 'veri/nehirler.json', 'veri/goller.json', 'ikon.svg', 'ikon-192.png', 'ikon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(DOSYALAR); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== SURUM && x !== 'harita-karolar'; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var u = e.request.url;
  if (u.indexOf('elevation-tiles-prod') >= 0) { // karolar: önce önbellek
    e.respondWith(caches.open('harita-karolar').then(function (c) { return c.match(e.request).then(function (m) { return m || fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; }); }); }));
    return;
  }
  if (u.indexOf(self.location.origin) !== 0) return;
  e.respondWith(fetch(e.request).then(function (r) { var k = r.clone(); caches.open(SURUM).then(function (c) { c.put(e.request, k); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
