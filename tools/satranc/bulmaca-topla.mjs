// Üretilen ham bulmacaları denetler, etiketler ve static/satranc/veri/bulmacalar.json dosyasına yazar.
//   node bulmaca-topla.mjs ham1.jsonl ham2.jsonl mat3.txt …
globalThis.matchMedia = () => ({ matches: false });
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { Chess } from '../../static/satranc/vendor/chess.js';
const K = await import('../../static/satranc/js/koc.js');
const HEDEF = new URL('../../static/satranc/veri/bulmacalar.json', import.meta.url), g = new Map();
for (const d of process.argv.slice(2)) for (const l of readFileSync(d, 'utf8').trim().split('\n').filter(Boolean)) {
  let x; try { x = JSON.parse(l); } catch { continue; } const mat = typeof x.coz === 'string', coz = mat ? x.coz.split(' ') : x.coz; if (g.has(x.fen)) continue;
  const c = new Chess(x.fen), t = new Set(); let ok = true, n = 0;
  coz.forEach((u, i) => { if (!ok) return; try { const f = c.fen(); if (i % 2 === 0) { n++; const m = K.motif(f, u); if (i === 0) { if (!m.m.captured && !m.m.san.includes('+') && !m.m.promotion) t.add('sessiz'); if (m.l.some(y => y.tip === 'feda') || /fedası/.test(m.l.find(y => y.tip === 'alis')?.metin || '')) t.add('feda'); } m.l.forEach(y => { if (['catal', 'acmaz', 'acarak', 'sis'].includes(y.tip) && i < 4) t.add(y.tip); if (y.tip === 'terfi') t.add(m.m.promotion === 'q' ? 'terfi' : 'eksik'); }); } K.oyna(c, u); } catch { ok = false; } });
  if (!ok || (mat && !c.isCheckmate())) { console.log('atıldı', x.fen, coz.join(' ')); continue; }
  const o = K.ozellik(new Chess(x.fen)).tipler; if (!o.w && !o.b) t.add('piyon'); else if (/^r?$/.test(o.w) && /^r?$/.test(o.b)) t.add('kale'); if (!mat && c.isCheckmate()) t.add('mat'); if (n >= 5) t.add('uzun');
  let tur, sev; if (mat) { if (x.n === 3 ? !x.tek || x.yanit < 4 || x.tas < 7 : x.yanit < 3) continue; // uzun matlarda ara hamle ikizleri olabilir; sayfa onları motorla kabul eder
    tur = 'm' + x.n; const z = x.yanit + x.sec / 2 + (x.hamle > 30 ? 2 : 0); sev = Math.min(4, x.n - 2 + (z >= 12 ? 1 : 0)); }
  else { tur = x.t === 'b' ? 'b' : x.son || new Chess(x.fen).board().flat().filter(y => y && !'pk'.includes(y.type)).length <= 4 ? 's' : 'k'; const z = Math.log10(Math.max(1, x.cn)) + .35 * (n - 3); sev = z < 3 ? 1 : z < 4 ? 2 : z < 5 ? 3 : 4; }
  g.set(x.fen, [x.fen, coz.join(' '), tur, sev, [...t].join(' ')]);
}
// Yayındaki numaralar değişmesin: eskiler yerinde kalır, yeniler sona eklenir.
const eski = existsSync(HEDEF) ? JSON.parse(readFileSync(HEDEF, 'utf8')) : []; const v = new Set(eski.map(b => b[1])); const h = s => { let a = 7; for (const q of s) a = Math.imul(a ^ q.charCodeAt(0), 2654435761) >>> 0; return a; };
const yeni = [...g.values()].filter(b => !v.has(b[0])).sort((a, b) => h(a[0]) - h(b[0])); let no = eski.length; const son = [...eski, ...yeni.map(b => [String(++no), ...b])];
writeFileSync(HEDEF, '[' + son.map(b => JSON.stringify(b)).join(',\n') + ']'); const s = {}; son.forEach(b => { const k = b[3] + ' s' + b[4]; s[k] = (s[k] || 0) + 1; }); console.log(son.length, 'bulmaca', s);
