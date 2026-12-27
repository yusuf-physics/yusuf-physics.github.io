import { Chess } from '../vendor/chess.js';
import { $, $$, esc, kayit, ses } from './ortak.js';
import { DERS, KAT, dersBul } from './dersler.js';
import { Tahta } from './tahta.js';
import { trSan } from './koc.js';
import { yeniOyun, hamleListe } from './oyun.js';

export function dersler(k) {
  const o = kayit.v.ders, n = Object.keys(o).filter(dersBul).length;
  $('#sayfa').innerHTML = `<div class="bas"><div><h1>Dersler</h1><p>${DERS.length} ders. ${n ? `${n} tanesini okudun.` : 'Her birinde oynatılabilir hamleler ve motora karşı deneyebileceğin bir konum var.'}</p></div></div>` + Object.entries(KAT).map(([id, [ad, ac]]) => `<section class="dk" id="k-${id}"><h2>${ad}</h2><p>${ac}</p><div class="dl">${DERS.filter(d => d.k === id).map(d => `<a href="#ders/${d.id}"><b>${esc(d.ad)}</b>${o[d.id] ? '<span class="ok_">okundu</span>' : ''}<span>${esc(d.oz)}</span></a>`).join('')}</div></section>`).join('');
  if (k) $('#k-' + CSS.escape(k))?.scrollIntoView();
}
export function dersSayfa(id) {
  const d = dersBul(id); if (!d) { location.hash = '#dersler'; return; }
  const c = new Chess(d.fen), F = [c.fen()], H = (d.h || '').split(' ').filter(Boolean).map(s => { const m = c.move(s); F.push(c.fen()); return m; }), y = d.y || {}, l = DERS.filter(x => x.k === d.k), i = l.indexOf(d); let n = 0;
  const bas = d.fen && d.hedef ? d.fen : F.at(-1), ac = { kazan: 'Bu konumu motora karşı kazan', berabere: 'Bu konumu motora karşı tut', oyna: d.fen ? 'Bu konumdan motora karşı oyna' : 'Hattın sonundan motora karşı oyna' }, bitti = new Chess(bas).isGameOver();
  $('#sayfa').innerHTML = `<div class="masa"><section aria-label="Tahta"><div class="ts"><div class="cubuk yok"></div><div id="tht"></div></div>${H.length ? '<div class="alt-d"><button class="dg kc" data-g="0" type="button">Baş</button><button class="dg kc" data-g="-" type="button">Geri</button><button class="dg kc an" data-g="+" type="button">İleri</button><button class="dg kc" data-g="c" type="button">Çevir</button></div>' : ''}</section>
<aside class="yan"><article class="dm"><p class="kck"><a href="#dersler/${d.k}">${KAT[d.k][0]}</a></p><h1>${esc(d.ad)}</h1><p style="margin-top:10px">${esc(d.oz)}</p></article>${H.length ? '<div class="kt"><div class="hml yat" id="hml"></div><p id="yr" style="min-height:3em;margin-top:10px"></p></div>' : ''}<article class="dm">${d.m.map(p => `<p>${esc(p)}</p>`).join('')}<h3>Aklında tut</h3><ul>${d.l.map(p => `<li>${esc(p)}</li>`).join('')}</ul></article>
<div class="sr">${d.k === 'acilis' ? '<button class="dg an" id="oy" type="button">Bu açılışı koçla oyna</button>' : !bitti && d.k !== 'parti' ? `<button class="dg an" id="oy" type="button">${ac[d.hedef || 'oyna']}</button>` : ''}${l[i + 1] ? `<a class="dg" href="#ders/${l[i + 1].id}">Sonraki: ${esc(l[i + 1].ad)}</a>` : '<a class="dg" href="#dersler">Bütün dersler</a>'}</div></aside></div>`;
  const t = new Tahta($('#tht'), { yon: d.fen && !H.length ? d.fen.split(' ')[1] : d.r, durgun: true });
  const git = k => { n = Math.max(0, Math.min(H.length, k)); const m = H[n - 1]; t.kur(F[n]); const q = new Chess(F[n]); t.isaretle({ son: m ? [m.from, m.to] : [], sah: q.inCheck() ? q.findPiece({ type: 'k', color: q.turn() })[0] : null }); if (!H.length) return; $('#hml').innerHTML = hamleListe(H, n, () => null, d.fen); $('#yr').textContent = y[n] || (n ? '' : 'İleri düğmesiyle ya da hamlelere dokunarak oynat.'); };
  git(0); const sol = $('#sayfa section'); sol.onclick = e => { const g = e.target.dataset?.g; if (!g) return; if (g === 'c') return t.cevir(); git(g === '+' ? n + 1 : g === '-' ? n - 1 : 0); if (g === '+' && H[n - 1]) ses(H[n - 1].captured ? 'al' : 'hamle'); }; if (H.length) $('#hml').onclick = e => { const b = e.target.closest('button'); b && git(+b.dataset.i); };
  const b = $('#oy'); if (b) b.onclick = () => d.k === 'acilis' ? yeniOyun({ mod: 'koclu', renk: d.r, acilis: d.id, ders: d.id }) : yeniOyun({ mod: 'koclu', renk: bas === d.fen ? (d.hedef === 'berabere' ? d.r : d.fen.split(' ')[1]) : d.r, fen: bas, hedef: d.hedef, ders: d.id });
  kayit.v.ders[id] = 1; kayit.yaz();
}
