// Bu klasöre özel servis çalışanı.
// 1) Sayfayı "cross-origin isolated" yapar: motor ancak böyle birden çok çekirdek kullanabilir (GitHub Pages başlık ayarına izin vermez).
// 2) Çevrimdışı oynamak için dosyaların bir kopyasını tutar (önce ağ, ağ yoksa kopya).
const KASA = 'satranc-kabuk-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('satranc-kabuk-') && k !== KASA) await caches.delete(k);
  await self.clients.claim();
})()));
const basliklar = r => {
  if (!r || r.status === 0 || r.type === 'opaque') return r;
  const h = new Headers(r.headers);
  h.set('Cross-Origin-Opener-Policy', 'same-origin'); h.set('Cross-Origin-Embedder-Policy', 'require-corp'); h.set('Cross-Origin-Resource-Policy', 'same-origin');
  return new Response([101, 204, 205, 304].includes(r.status) ? null : r.body, { status: r.status, statusText: r.statusText, headers: h });
};
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/satranc/')) return;
  if (u.pathname.includes('.wasm.gz.parca')) return; // büyük ağ ayrı kasada, motor.js yönetir
  e.respondWith((async () => {
    const kasa = await caches.open(KASA), anahtar = u.origin + u.pathname;
    try {
      const r = await fetch(q);
      if (r.ok && r.status === 200 && !q.headers.has('range')) e.waitUntil(kasa.put(anahtar, r.clone()).catch(() => {}));
      return basliklar(r);
    } catch (h) {
      const k = await kasa.match(anahtar) || (u.pathname.endsWith('/') && await kasa.match(anahtar + 'index.html'));
      if (k) return basliklar(k);
      throw h;
    }
  })());
});
