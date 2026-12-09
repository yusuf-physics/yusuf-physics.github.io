/* Çevrimdışı önbellek */
var SURUM = 'periyodik-v1';
var DOSYALAR = ['./', 'index.html', 'css/stil.css', 'js/veri.js', 'js/dft.js', 'js/uygulama.js', 'ikon.svg', 'ikon-192.png', 'ikon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(SURUM).then(function (c) { return c.addAll(DOSYALAR); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== SURUM && x.indexOf('periyodik-') === 0; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (/\.apk$/.test(e.request.url)) return;
  e.respondWith(fetch(e.request).then(function (r) { var k = r.clone(); caches.open(SURUM).then(function (c) { c.put(e.request, k); }); return r; }).catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
