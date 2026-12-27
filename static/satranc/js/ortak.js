// Ortak yardımcılar: kayıt, ses, bildiri, açılış tablosu
export const $ = (s, k = document) => k.querySelector(s), $$ = (s, k = document) => [...k.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const AD = 'satranc-odasi', BOS = { v: 1, oyunlar: [], bul: {}, hata: [], ders: {}, ayar: { ses: true }, suren: null };
let v; try { v = { ...BOS, ...JSON.parse(localStorage.getItem(AD) || '{}') }; } catch { v = structuredClone(BOS); }
export const kayit = {
  get v() { return v; },
  yaz() { for (let i = 0; i < 6; i++) try { localStorage.setItem(AD, JSON.stringify(v)); return true; } catch { const e = v.oyunlar.findLast?.(o => o.an) || null; if (e) delete e.an; else break; } bildir('Tarayıcı kayda izin vermiyor; bu sayfa kapanınca ilerlemen silinir.'); return false; },
  disa() { return JSON.stringify(v); },
  ice(s) { const y = JSON.parse(s); if (y?.v !== 1 || !Array.isArray(y.oyunlar) || !Array.isArray(y.hata)) throw new Error('Bu bir Satranç Odası yedeği değil.'); v = { ...BOS, ...y }; this.yaz(); }
};
let bt; export function bildir(m, ms = 4200) { const e = $('#bildiri'); e.textContent = m; e.hidden = false; clearTimeout(bt); bt = setTimeout(() => e.hidden = true, ms); }
let ac; export function ses(t) {
  if (!v.ayar.ses) return; try {
    ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume(); const z = ac.currentTime, [f, s, g] = { hamle: [180, .06, .5], al: [120, .1, .7], sah: [420, .12, .25], iyi: [660, .16, .2], kotu: [150, .22, .3], bit: [330, .4, .25] }[t] || [200, .06, .4];
    const o = ac.createOscillator(), k = ac.createGain(); o.type = t === 'hamle' || t === 'al' ? 'triangle' : 'sine'; o.frequency.setValueAtTime(f * 1.6, z); o.frequency.exponentialRampToValueAtTime(f, z + s * .5); k.gain.setValueAtTime(g * .5, z); k.gain.exponentialRampToValueAtTime(.001, z + s); o.connect(k).connect(ac.destination); o.start(z); o.stop(z + s);
  } catch { /* ses yok */ }
}
export const indir = (ad, metin, tur = 'text/plain') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([metin], { type: tur })); a.download = ad; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); };
// Açılış tablosu (konum özeti -> ad)
const oz = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
export const kis = f => f.split(' ').slice(0, 2).join(' ');
let ak; export const acilisYukle = () => ak ||= fetch(new URL('../veri/acilis.json', import.meta.url)).then(r => r.json()).then(j => (tablo = j)).catch(() => (tablo = { ad: [''], p: {} }));
let tablo = null;
export const kitapta = fen => !!tablo && oz(kis(fen)) in tablo.p;
export const acilisAd = fen => { const i = tablo?.p[oz(kis(fen))]; return i ? tablo.ad[i] : null; };
export const tarih = t => new Date(t).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
export const rastgele = a => a[Math.floor(Math.random() * a.length)];
