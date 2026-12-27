// Stockfish 19 yönetimi. Güç ayarı bilerek yoktur: "Skill Level", "UCI_LimitStrength" gibi seçenekler hiç kullanılmaz.
const PARCA = 4, BOYUT = 79092922, KASA = 'satranc-motor-19', ANAHTAR = new URL('../motor/stockfish-19.wasm', import.meta.url).href;
const yol = d => new URL('../motor/' + d, import.meta.url).href;
export const IPLIK = Math.max(1, Math.min(8, (navigator.hardwareConcurrency || 2) - 1));
const mobil = matchMedia('(pointer:coarse)').matches;

class Isci {
  constructor(js, wasm, iplik, hash) {
    this.bek = null; this.kuyruk = Promise.resolve(); this.mpv = 0;
    this.w = new Worker(js + (wasm ? '#' + encodeURIComponent(wasm) : ''));
    this.w.onmessage = e => this.satir(typeof e.data === 'string' ? e.data : '');
    this.hazir = new Promise((ok, hata) => {
      this.w.onerror = e => { this.oldu = true; hata(new Error(e.message || 'motor açılamadı')); this.bek?.bitir(); };
      this.acilis = l => { if (l === 'uciok') { this.yaz('setoption name Hash value ' + hash); if (iplik > 1) this.yaz('setoption name Threads value ' + iplik); this.yaz('isready'); } if (l === 'readyok') { this.acilis = null; ok(this); } };
      setTimeout(() => hata(new Error('motor yanıt vermedi')), 120000);
    });
    this.hazir.catch(() => {});
    this.yaz('uci');
  }
  yaz(x) { this.w.postMessage(x); }
  satir(l) {
    for (const s of l.split('\n')) {
      if (this.acilis) { this.acilis(s.trim()); continue; }
      const b = this.bek; if (!b) continue;
      if (s.startsWith('info') && s.includes(' pv ')) {
        const g = k => { const m = s.match(new RegExp(' ' + k + ' (-?\\d+)')); return m ? +m[1] : null; };
        if (/(upper|lower)bound/.test(s)) continue;
        const i = (g('multipv') || 1) - 1, mat = g('mate');
        b.hat[i] = { mat, cp: mat === null ? g('cp') : null, d: g('depth'), pv: s.split(' pv ')[1].trim().split(/\s+/), dugum: g('nodes'), nps: g('nps') };
        if (i === 0) { const x = b.iz[b.iz.length - 1], h = b.hat[0].pv[0]; if (!x || x.h !== h) b.iz.push({ h, d: b.hat[0].d }); }
        b.bilgi && i === b.cok - 1 && b.bilgi(b.hat);
      } else if (s.startsWith('bestmove')) { const u = s.split(' ')[1]; b.bitir(u); }
    }
  }
  // Aramalar sıraya girer; yeni arama öncelikliyse süren aramayı keser.
  ara(o) {
    if (o.kes !== false) this.dur();
    const is = this.kuyruk.then(() => new Promise(ok => {
      if (o.iptal?.() || this.oldu) return ok(null);
      const b = this.bek = { hat: [], iz: [], cok: o.cok || 1, bilgi: o.bilgi, bitir: u => { if (this.bek === b) this.bek = null; clearTimeout(b.t); ok({ hat: b.hat.filter(Boolean), iz: b.iz, en: u && u !== '(none)' ? u : null }); } };
      if (this.mpv !== b.cok) this.yaz('setoption name MultiPV value ' + (this.mpv = b.cok));
      this.yaz('position ' + (o.fen ? 'fen ' + o.fen : 'startpos') + (o.hamle?.length ? ' moves ' + o.hamle.join(' ') : ''));
      this.yaz('go' + (o.saat ? ` wtime ${o.saat.w} btime ${o.saat.b} winc ${o.saat.i} binc ${o.saat.i}` : '') + (o.ms ? ' movetime ' + o.ms : '') + (o.derin ? ' depth ' + o.derin : '') + (o.dugum ? ' nodes ' + o.dugum : ''));
    }));
    this.kuyruk = is.catch(() => {}); return is;
  }
  dur() { if (this.bek) this.yaz('stop'); }
  yeni() { this.kuyruk = this.kuyruk.then(() => this.yaz('ucinewgame')); }
  kapat() { this.oldu = true; this.bek?.bitir(); this.w.terminate(); }
}

export const motor = {
  isci: null, tam: false, durum: 'kapali', oran: 0, dinle: new Set(), _tamSoz: null,
  bildir() { this.dinle.forEach(f => f(this)); },
  get ad() { return this.tam ? `Stockfish 19 · tam ağ · ${IPLIK} çekirdek` : 'Stockfish 19 · küçük ağ'; },
  async ac() {
    if (this.isci) return this.isci.hazir;
    this.durum = 'aciliyor'; this.bildir();
    const i = this.isci = new Isci(yol('stockfish-19-lite-single.js'), null, 1, 32);
    try { await i.hazir; } catch (h) { this.isci = null; this.durum = 'hata'; this.hata = h.message; this.bildir(); throw h; }
    if (this.durum === 'aciliyor') { this.durum = 'kucuk'; this.bildir(); }
    const c = navigator.connection;
    const kayitli = await this.kayitli();
    if (globalThis.crossOriginIsolated && (kayitli || !(c && (c.saveData || c.type === 'cellular')))) this.tamAc();
    else if (!globalThis.crossOriginIsolated) this.durum = 'yalitimsiz';
    else this.durum = 'izin';
    this.bildir(); return i;
  },
  async kayitli() { try { return !!(await (await caches.open(KASA)).match(ANAHTAR)); } catch { return false; } },
  tamAc() {
    return this._tamSoz ||= (async () => {
      try {
        const b = await this.indir(); this.durum = 'kuruluyor'; this.bildir();
        const url = URL.createObjectURL(b);
        const y = new Isci(yol('stockfish-19.js'), url, IPLIK, mobil ? 64 : 256); await y.hazir;
        // Hazır olunca değiş: süren arama varsa bitmesini bekle, oyuna ara vermeden güçlü motora geç.
        const eski = this.isci; await eski.kuyruk; this.isci = y; this.tam = true; this.durum = 'tam'; eski.kapat();
      } catch (h) { this.durum = 'tamHata'; this.hata = h.message; this._tamSoz = null; }
      this.bildir();
    })();
  },
  async indir() {
    let kasa = null; try { kasa = await caches.open(KASA); const r = await kasa.match(ANAHTAR); if (r) return await r.blob(); } catch { /* gizli pencere */ }
    this.durum = 'iniyor'; let top = 0, son = 0; this.bildir();
    const bildir = n => { top += n; if (top - son > 1e6) { son = top; this.oran = top / BOYUT; this.bildir(); } };
    const oku = (async function* () {
      for (let p = 0; p < PARCA; p++) {
        const r = await fetch(yol('stockfish-19.wasm.gz.parca' + p)); if (!r.ok) throw new Error('indirme hatası ' + r.status);
        const o = r.body.getReader(); for (;;) { const { done, value } = await o.read(); if (done) break; bildir(value.length); yield value; }
      }
    })();
    const kaynak = new ReadableStream({ async pull(k) { try { const { done, value } = await oku.next(); done ? k.close() : k.enqueue(value); } catch (h) { k.error(h); } } });
    const akis = kaynak.pipeThrough(new DecompressionStream('gzip'));
    const blob = await new Response(akis, { headers: { 'Content-Type': 'application/wasm' } }).blob();
    this.oran = 1; try { await kasa?.put(ANAHTAR, new Response(blob, { headers: { 'Content-Type': 'application/wasm' } })); navigator.storage?.persist?.(); } catch { /* yer yoksa her açılışta iner */ }
    return blob;
  },
  async ara(o) { await this.ac(); return this.isci.ara(o); },
  dur() { this.isci?.dur(); },
  yeni() { this.isci?.yeni(); }
};

// Servis çalışanı: ilk ziyarette bir kez sayfayı yeniler, böylece çok çekirdekli motor çalışır.
export async function yalitim() {
  if (!('serviceWorker' in navigator) || !isSecureContext) return;
  try {
    const kur = (async () => { await navigator.serviceWorker.register(new URL('../sw.js', import.meta.url)); await navigator.serviceWorker.ready; return true; })();
    if (!await Promise.race([kur, new Promise(ok => setTimeout(() => ok(false), 6000))])) return; // yanıt yoksa tek çekirdekle devam
    if (!globalThis.crossOriginIsolated && !sessionStorage.getItem('satranc-yenile')) { sessionStorage.setItem('satranc-yenile', '1'); location.reload(); await new Promise(() => {}); }
  } catch { /* tek çekirdekle devam */ }
}

// Puan yardımcıları: hepsi beyaz açısından. mat -> büyük sayı
export const sayi = h => h ? (h.mat !== null ? (h.mat > 0 ? 10000 - h.mat : -10000 - h.mat) : h.cp) : 0;
export const beklenti = cp => 50 + 50 * (2 / (1 + Math.exp(-0.00368208 * Math.max(-1500, Math.min(1500, cp)))) - 1);
export const yazi = cp => Math.abs(cp) > 9000 ? (cp > 0 ? '+M' : '−M') + (10000 - Math.abs(cp)) : (cp > 0 ? '+' : cp < 0 ? '−' : '') + (Math.abs(cp) / 100).toFixed(2).replace('.', ',');
