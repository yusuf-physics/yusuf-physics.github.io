// Oyun: kurulum ekranı, koçlu ve yalın kip
import { Chess } from '../vendor/chess.js';
import { $, $$, esc, kayit, bildir, ses, acilisAd, kitapta, kis, rastgele } from './ortak.js';
import { motor, sayi, beklenti, yazi } from './motor.js';
import { Tahta, tasSvg, AD } from './tahta.js';
import * as K from './koc.js';
import { DERS, dersBul } from './dersler.js';

export const DUSUN = 5000; // motorun süresiz oyunda hamle başına düşünme süresi (ms)
let g = null; // etkin oyun
const BASL = new Chess().fen();
const GUVENLI = ['a-ispanyol', 'a-italyan', 'a-najdorf', 'a-karokann', 'a-vgr', 'a-slav', 'a-nimzo', 'a-grunfeld', 'a-katalan', 'a-fransiz', 'a-ingiliz'];
let kitap = null;
function kitapKur() { if (kitap) return; kitap = new Map(); for (const d of DERS.filter(d => d.k === 'acilis')) { const c = new Chess(); d.h.split(' ').slice(0, 16).forEach(s => { const k = kis(c.fen()), m = c.move(s); if (!kitap.has(k)) kitap.set(k, []); kitap.get(k).push([d.id, m.lan]); }); } }

export function kurulum(mod) {
  const s = $('#sayfa'), sr = kayit.v.suren; mod ||= sr?.mod || 'koclu';
  s.innerHTML = `<div class="kur"><div id="vit"></div><form id="kf"><h1>Karşında ayarsız Stockfish 19 var</h1><p style="margin-top:10px">Seviye düğmesi yok; motor her partide tam gücünde oynar. Amaç onu yenmek değil, her partiden öğrenerek çıkmak.</p>
${sr ? `<p class="sr"><a class="dg an" href="#oyun">Süren oyuna dön</a><span class="kck">${sr.mod === 'koclu' ? 'Koçlu' : 'Yalın'} oyun, ${Math.ceil(sr.h.length / 2)}. hamle</span></p>` : ''}
<fieldset><legend>Nasıl oynayacaksın?</legend><div class="mod"><label><input type="radio" name="mod" value="koclu" ${mod === 'koclu' ? 'checked' : ''}><b>Koçlu</b><span>Her hamlenin nedeni, tehditler, açılış, strateji, taktik ve oyun sonu bilgisi. Hamle geri alınabilir.</span></label><label><input type="radio" name="mod" value="yalin" ${mod === 'yalin' ? 'checked' : ''}><b>Yalın</b><span>Yardım, değerlendirme ve geri alma yok. Yalnız sen ve motor.</span></label></div></fieldset>
<fieldset><legend>Taşların</legend><div class="cip">${[['w', 'Beyaz'], ['b', 'Siyah'], ['r', 'Rastgele']].map(([v, a], i) => `<label><input type="radio" name="renk" value="${v}" ${i ? '' : 'checked'}>${a}</label>`).join('')}</div></fieldset>
<fieldset><legend>Süre</legend><div class="cip">${[['0', 'Süresiz'], ['10+5', '10 dk + 5 sn'], ['30+20', '30 dk + 20 sn'], ['90+30', '90 dk + 30 sn']].map(([v, a], i) => `<label><input type="radio" name="sure" value="${v}" ${i ? '' : 'checked'}>${a}</label>`).join('')}</div></fieldset>
<fieldset><legend><label for="ac">Çalışmak istediğin açılış</label></legend><select id="ac"><option value="">Fark etmez</option>${DERS.filter(d => d.k === 'acilis').map(d => `<option value="${d.id}">${esc(d.ad)}</option>`).join('')}</select></fieldset>
<p class="sr" style="margin-top:24px"><button class="dg an" type="submit">Oyunu başlat</button></p></form></div>`;
  const v = document.createElement('div'); $('#vit').append(v); $('#vit').className = 'vit'; const t = new Tahta(v, { durgun: true });
  t.kur('1n1Rkb1r/p4ppp/4q3/4p1B1/4P3/8/PPP2PPP/2K5 b k - 1 17', false); t.isaretle({ son: ['d1', 'd8'], sah: 'e8' }); v.insertAdjacentHTML('afterend', '<p class="kck" style="margin-top:8px">Morphy, Paris 1858: iki taş kalmış, ikisi de mat ediyor. <a href="#ders/p-opera">Partiyi izle</a></p>');
  $('#kf').onsubmit = e => { e.preventDefault(); const f = new FormData(e.target); let r = f.get('renk'); if (r === 'r') r = Math.random() < .5 ? 'w' : 'b'; yeniOyun({ mod: f.get('mod'), renk: r, sure: f.get('sure'), acilis: $('#ac').value }); };
}
export function yeniOyun({ mod = 'koclu', renk = 'w', sure = '0', acilis = '', fen = null, hedef = null, ders = null }) {
  const [dk, ek] = sure === '0' ? [0, 0] : sure.split('+').map(Number);
  const o = { id: Date.now().toString(36), t: Date.now(), mod, renk, bas: fen, h: [], acilis, hedef, ders, saat: dk ? { w: dk * 60000, b: dk * 60000, i: ek * 1000 } : null, sure, not: {} };
  const basla = () => { kayit.v.suren = o; kayit.yaz(); g = null; location.hash === '#oyun' ? oyunSayfa() : location.hash = '#oyun'; };
  if (kayit.v.suren?.h.length > 3 && !confirm('Süren bir oyunun var. Bırakıp yenisine başlansın mı?')) return; basla();
}
export function oyunBirak() { if (!g) return; g.cik = true; clearInterval(g.sayac); motor.dur(); g = null; }

export function oyunSayfa() {
  const o = kayit.v.suren; if (!o) { location.hash = '#oyna'; return; }
  motor.ac().catch(h => bildir('Motor açılamadı: ' + h.message, 9000));
  const c = new Chess(o.bas || BASL), koc = o.mod === 'koclu'; o.h.forEach(u => K.oyna(c, u));
  g = { o, c, koc, bak: null, an: {}, sek: 'simdi', ip: 0 }; const G = g;
  $('#sayfa').innerHTML = `<div class="masa oyn"><section aria-label="Tahta"><div class="oyuncu" id="pu"></div><div class="ts"><div class="cubuk ${koc ? '' : 'yok'} ${o.renk === 'b' ? 'ters' : ''}" id="cub" title="Değerlendirme"><i></i></div><div id="tht"></div></div><div class="oyuncu" id="pa"></div><div class="alt-d" id="dug"></div></section><aside class="yan"><div class="kt" id="koc" ${koc ? '' : 'hidden'}></div><div class="kt"><h3>Hamleler</h3><div class="hml" id="hml"></div></div></aside></div>`;
  G.t = new Tahta($('#tht'), { yon: o.renk, oynar: r => r === o.renk && !G.bitti && G.bak === null && c.turn() === o.renk, hedefler: k => c.moves({ square: k, verbose: true }).map(m => m.to), hamle: (a, b, t) => benim(G, a + b + (t || '')) });
  G.t.kur(c.fen(), false); dugmeler(G); ciz(G);
  if (o.saat) { G.son = performance.now(); G.sayac = setInterval(() => saatIsle(G), 100); }
  if (c.isGameOver()) return bitir(G); sira(G);
}
function dugmeler(G) {
  const { o, koc } = G; $('#dug').innerHTML = `${koc ? '<button class="dg kc" data-a="geri" type="button">Geri al</button>' : '<button class="dg kc" data-a="teklif" type="button">Beraberlik öner</button>'}<button class="dg kc" data-a="cevir" type="button">Tahtayı çevir</button><button class="dg kc" data-a="terk" type="button">Terk et</button>${o.ders ? `<a class="dg kc" href="#ders/${o.ders}">Derse dön</a>` : ''}`;
  $('#dug').onclick = e => { const a = e.target.dataset?.a; if (a === 'geri') geriAl(G); else if (a === 'cevir') { G.t.cevir(); $('#cub').classList.toggle('ters', G.t.yon === 'b'); oyuncular(G); } else if (a === 'terk') { if (confirm('Oyunu terk ediyor musun?')) bitir(G, 'terk'); } else if (a === 'teklif') teklif(G); };
}
const sure = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return ms < 20000 ? (Math.max(0, ms) / 1000).toFixed(1).replace('.', ',') : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
function saatIsle(G) {
  if (G.bitti || G.cik) return; const n = performance.now(), d = n - G.son; G.son = n; if (!G.o.h.length && G.c.turn() === G.o.renk && !G.o.bas) return;
  const r = G.c.turn(); G.o.saat[r] -= d; for (const x of ['w', 'b']) { const e = $('#st' + x); if (e) { e.textContent = sure(G.o.saat[x]); e.classList.toggle('is', r === x); e.classList.toggle('az', r === x && G.o.saat[x] < 20000); } }
  if (G.o.saat[r] <= 0) bitir(G, 'sure');
}
function oyuncular(G) {
  const say = { w: {}, b: {} }; for (const t of G.c.board().flat()) if (t) say[t.color][t.type] = (say[t.color][t.type] || 0) + 1; const TAM = { q: 1, r: 2, b: 2, n: 2, p: 8 }, mz = K.malzeme(G.c);
  const satir = r => { const d = r === 'w' ? 'b' : 'w', al = Object.keys(TAM).flatMap(t => Array(Math.max(0, TAM[t] - (say[d][t] || 0))).fill(t)), f = r === 'w' ? mz : -mz, sen = r === G.o.renk; return `<span>${sen ? 'Sen' : 'Stockfish 19'}</span>${!sen && G.dusun ? '<span class="dus">düşünüyor…</span>' : ''}<span class="al" aria-label="Alınan taşlar">${G.o.bas ? '' : al.map(t => tasSvg(d, t)).join('')}${f > 0 ? `<b>+${f}</b>` : ''}</span>${G.o.saat ? `<span class="saat" id="st${r}">${sure(G.o.saat[r])}</span>` : ''}`; };
  const a = G.t.yon; $('#pa').innerHTML = satir(a); $('#pu').innerHTML = satir(a === 'w' ? 'b' : 'w');
}
function ciz(G) {
  if (G.cik) return; const { c, o } = G, h = c.history({ verbose: true }), n = G.bak ?? h.length, m = h[n - 1];
  oyuncular(G); const goster = G.bak === null ? c.fen() : n ? m.after : (o.bas || BASL); if (G.t.fen !== goster) G.t.kur(goster);
  const x = new Chess(goster); let sah = null; if (x.inCheck()) sah = x.findPiece({ type: 'k', color: x.turn() })[0]; G.t.isaretle({ son: m ? [m.from, m.to] : [], sah });
  $('#hml').innerHTML = hamleListe(h, n, i => G.koc ? o.not[i]?.ad : null, o.bas); $('#hml').onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; G.bak = i === h.length ? null : i; ciz(G); };
  const e = $('#hml [aria-current]'); if (e) { const l = $('#hml'); l.scrollTop = e.offsetTop - l.offsetTop - l.clientHeight / 2; }
  if (G.koc) { cubuk(G.deger ?? 0); kocCiz(G); if (G.bak !== null) G.t.okCiz([]); }
}
export function hamleListe(h, n, not, bas) {
  let s = '', no = bas ? +bas.split(' ')[5] || 1 : 1; if (!h.length) return '<span style="grid-column:1/-1">Henüz hamle yok.</span>';
  h.forEach((m, i) => { const N = K.NOT[not(i + 1)]; if (m.color === 'w' || !i) { s += `<span>${m.color === 'w' || i ? no : no}.</span>`; if (m.color === 'b') s += '<span>…</span>'; } s += `<button type="button" data-i="${i + 1}" class="${N?.[2] || ''}" ${n === i + 1 ? 'aria-current="true"' : ''}>${K.trSan(m.san)}${N?.[1] ? `<sup>${N[1]}</sup>` : ''}</button>`; if (m.color === 'b') no++; }); return s;
}
export function cubuk(cp, k = $('#cub')) { const w = beklenti(cp); k.firstElementChild.style.height = w + '%'; k.style.setProperty('--o', w + '%'); k.title = 'Değerlendirme ' + yazi(cp); }

/* ---- akış ---- */
const konumArg = G => ({ fen: G.o.bas, hamle: G.o.h });
async function sira(G) { if (G.cik || G.bitti) return; if (G.c.turn() === G.o.renk) { G.dusun = false; G.koc && kocHazirla(G); } else motorOyna(G); }
function kitapHamle(G) {
  if (G.o.bas || G.o.h.length > 15) return null; kitapKur(); let l = kitap.get(kis(G.c.fen())) || []; const a = G.o.acilis; if (a) { const x = l.filter(e => e[0] === a); if (x.length) return x[0][1]; if (G.o.h.length < 2) return null; }
  l = l.filter(e => GUVENLI.includes(e[0])); return l.length ? rastgele(l)[1] : null;
}
async function motorOyna(G) {
  const { c, o } = G; G.dusun = true; ciz(G); let u = null, r = null; const kt = kitapHamle(G), n = o.h.length;
  if (kt) { await new Promise(ok => setTimeout(ok, 450)); u = kt; if (G.koc && n) G.degerMotor = null; }
  else {
    const tekHamle = c.moves().length === 1;
    try { r = await motor.ara({ ...konumArg(G), ...(o.saat ? { saat: { w: Math.max(50, Math.round(o.saat.w)), b: Math.max(50, Math.round(o.saat.b)), i: o.saat.i } } : { ms: tekHamle ? 400 : DUSUN }), iptal: () => G.cik }); } catch (h) { bildir('Motor yanıt vermedi: ' + h.message, 9000); return; }
    u = r?.en;
  }
  if (G.cik || G.bitti || o.h.length !== n || !u) return;
  if (r?.hat[0]) { const s = sayi(r.hat[0]) * (c.turn() === 'w' ? 1 : -1); G.deger = s; if (G.koc) notla(G, n, s, r.hat[0].pv); }
  else if (G.koc && n) notla(G, n, null, null);
  const fen = c.fen(), m = K.oyna(c, u); o.h.push(m.lan); if (o.saat) o.saat[m.color] += o.saat.i; G.dusun = false; G.sonMotor = { fen, uci: m.lan, san: m.san, kitap: !!kt }; G.ip = 0; ses(c.inCheck() ? 'sah' : m.captured ? 'al' : 'hamle'); kayit.yaz(); G.bak = null;
  if (c.isGameOver()) return bitir(G); ciz(G); sira(G);
}
function benim(G, u) {
  const { c, o } = G; if (G.bitti || c.turn() !== o.renk) return false; const fen = c.fen(); let m; try { m = K.oyna(c, u); } catch { return false; }
  o.h.push(m.lan); if (o.saat) o.saat[m.color] += o.saat.i; G.once = { fen, uci: m.lan, san: m.san, n: o.h.length, on: G.on?.fen === fen ? G.on : null }; G.on = null; G.tehdit = null; G.t.okCiz([]); motor.dur(); ses(c.inCheck() ? 'sah' : m.captured ? 'al' : 'hamle'); kayit.yaz();
  if (c.isGameOver()) { bitir(G); return true; } sira(G); return true;
}
async function teklif(G) {
  if (G.c.turn() !== G.o.renk) return bildir('Beraberlik, sıra sendeyken önerilir.'); if (G.o.h.length < 60) return bildir('Stockfish: 30. hamleden önce beraberlik görüşmem.');
  const r = await motor.ara({ ...konumArg(G), ms: 1500 }); if (G.cik) return; const s = -sayi(r.hat[0]); if (s <= 15) bitir(G, 'anlasma'); else bildir('Stockfish beraberliği kabul etmedi.');
}
function geriAl(G) {
  const { c, o } = G; if (!o.h.length) return; motor.dur(); let k = c.turn() === o.renk ? 2 : 1; if (o.h.length < k) return; if (G.bitti) return;
  while (k--) { c.undo(); o.h.pop(); delete o.not[o.h.length + 1]; } o.geri = (o.geri || 0) + 1; G.bak = null; G.once = null; G.sonNot = null; G.tehdit = null; G.sonMotor = null; G.on = null; G.ip = 0; G.dusun = false; G.t.okCiz([]); kayit.yaz(); ciz(G); sira(G);
}
function bitir(G, ozel) {
  if (G.bitti) return; const { c, o } = G; G.bitti = true; G.dusun = false; clearInterval(G.sayac); motor.dur(); const ben = o.renk; let s, n;
  if (ozel === 'terk') { s = -1; n = 'Oyunu terk ettin.'; } else if (ozel === 'sure') { const k = c.turn() === ben; s = k ? -1 : 1; n = k ? 'Süren bitti.' : 'Motorun süresi bitti.'; } else if (ozel === 'anlasma') { s = 0; n = 'Anlaşmayla berabere.'; }
  else if (c.isCheckmate()) { s = c.turn() === ben ? -1 : 1; n = s > 0 ? 'Mat ettin.' : 'Mat oldun.'; } else { s = 0; n = c.isStalemate() ? 'Pat: berabere.' : c.isInsufficientMaterial() ? 'Yetersiz malzeme: berabere.' : c.isThreefoldRepetition() ? 'Üç kez aynı konum: berabere.' : 'Elli hamle kuralı: berabere.'; }
  const ks = { id: o.id, t: o.t, mod: o.mod, renk: ben, bas: o.bas, h: o.h, s, n, sure: o.sure, geri: o.geri || 0, ders: o.ders || undefined }; kayit.v.suren = null; if (o.h.length >= 2) { kayit.v.oyunlar.unshift(ks); if (kayit.v.oyunlar.length > 150) kayit.v.oyunlar.length = 150; } kayit.yaz(); ses('bit');
  G.bak = null; G.koc = false; ciz(G); $('#dug').innerHTML = '';
  const hd = o.hedef === 'kazan' ? (s > 0 ? 'Hedefe ulaştın.' : 'Hedef kazanmaktı; inceleme nerede kaçtığını gösterir.') : o.hedef === 'berabere' ? (s >= 0 ? 'Hedefe ulaştın: konumu tuttun.' : 'Hedef beraberlikti; inceleme hangi hamlede kaçtığını gösterir.') : '';
  const k = $('#koc'); k.hidden = false; k.innerHTML = `<h2>${s > 0 ? 'Kazandın' : s < 0 ? 'Kaybettin' : 'Berabere'}</h2><p>${esc(n)} ${hd}</p><p>Asıl ders şimdi başlıyor: inceleme her hamleni derin aramayla karşılaştırır, hatanın nedenini ve ne çalışman gerektiğini yazar.</p><p class="sr">${o.h.length >= 2 ? `<a class="dg an" href="#inceleme/${o.id}">Partiyi incele</a>` : ''}<a class="dg" href="#oyna">Yeni oyun</a>${o.ders ? `<a class="dg" href="#ders/${o.ders}">Derse dön</a>` : ''}</p>`; k.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

/* ---- koç ---- */
function notla(G, n, sonraBeyaz, cevap) { // n: benim hamlemin sırası
  const o = G.once; if (!o || o.n !== n) return; const isr = G.o.renk === 'w' ? 1 : -1, N = G.o.not;
  if (sonraBeyaz === null || (kitapta(new Chess(o.fen).fen()) && kitapta(G.c.fen()) && n <= 24 && !(o.on && sonraBeyaz !== null && beklenti(sayi(o.on.hat[0])) - beklenti(sonraBeyaz * isr) > 8))) { N[n] = { ad: 'kitap' }; G.sonNot = { ad: 'kitap', o }; return; }
  if (!o.on?.hat[0] || o.on.hat[0].d < 8) { G.sonNot = null; return; }
  const once = sayi(o.on.hat[0]), sonra = sonraBeyaz * isr, eni = o.on.hat[0].pv[0] === o.uci, r = K.not_(once, Math.min(sonra, eni ? sonra : once), eni, o.on.hat[1] ? sayi(o.on.hat[1]) : null); N[n] = { ad: r.ad, d: +r.d.toFixed(1) };
  G.sonNot = { ad: r.ad, o, once, sonra, cevap }; try { G.sonNot.neden = ['kusur', 'hata', 'vahim'].includes(r.ad) ? K.kotuNeden({ fen: o.fen, uci: o.uci, cevap, enPv: o.on.hat[0].pv, once, sonra }) : { metin: K.iyiNeden(o.fen, o.uci) }; } catch (h) { console.error(h); }
}
async function kocHazirla(G) {
  const fen = G.c.fen(), n = G.o.h.length, isr = G.o.renk === 'w' ? 1 : -1, eski = () => G.cik || G.bitti || G.o.h.length !== n; const guncel = hat => { if (eski()) return; G.on = { fen, hat: hat.slice() }; const s = sayi(hat[0]) * isr; if (hat[0].d >= 8) { G.deger = s; if (hat[0].d % 3 === 0 || !G._c || performance.now() - G._c > 700) { G._c = performance.now(); cubuk(s); G.sek === 'simdi' && !G.kilit && kocCiz(G); } } };
  let r = await motor.ara({ ...konumArg(G), cok: 3, ms: 700, iptal: eski, bilgi: guncel }).catch(() => null); if (!r || eski()) return; guncel(r.hat);
  if (!G.c.inCheck() && n) { // tehdit: sıra rakipte olsaydı?
    const p = fen.split(' '); p[1] = p[1] === 'w' ? 'b' : 'w'; p[3] = '-'; const tf = p.join(' '); const q = await motor.ara({ fen: tf, cok: 1, ms: 350, iptal: eski }).catch(() => null); if (eski()) return;
    if (q?.hat[0]) { const s = sayi(q.hat[0]), simdi = -sayi(r.hat[0]); if (beklenti(s) - beklenti(simdi) >= 14 && s > 60) { try { const x = K.motif(tf, q.hat[0].pv[0]); if (x.l.length) G.tehdit = { u: q.hat[0].pv[0], san: x.m.san, metin: x.l.slice(0, 2).map(y => y.metin).join(' '), hat: K.hatYaz(tf, q.hat[0].pv, 5) }; } catch { /* şah konumu */ } } }
    kocCiz(G);
  }
  r = await motor.ara({ ...konumArg(G), cok: 3, ms: 12000, iptal: eski, bilgi: guncel }).catch(() => null); if (r && !eski()) guncel(r.hat);
}
const goz = l => l.length ? `<ul class="goz">${l.map(x => `<li>${esc(x.metin)}${x.ders && dersBul(x.ders) ? ` <a href="#ders/${x.ders}">${esc(dersBul(x.ders).ad)}</a>` : ''}</li>`).join('')}</ul>` : '<p>Bu başlıkta öne çıkan bir şey yok.</p>';
function kocCiz(G) {
  const k = $('#koc'); if (!k || G.bitti || G.cik) return; const { c, o } = G, fen = c.fen(), ben = o.renk, sek = [['simdi', 'Şimdi'], ['acilis', 'Açılış'], ['strateji', 'Strateji'], ['taktik', 'Taktik'], ['orta', 'Oyun ortası'], ['son', 'Oyun sonu']]; let s = '';
  if (G.sek === 'simdi') s = simdi(G); else {
    const q = K.oku(fen, ben);
    if (G.sek === 'acilis') {
      const h = c.history({ verbose: true }); let ad = null, son = 0; h.forEach((m, i) => { const a = acilisAd(m.after); if (a) ad = a; if (kitapta(m.after)) son = i + 1; });
      const dv = c.moves({ verbose: true }).filter(m => kitapta(m.after)).slice(0, 8), kt = c.turn() === ben && son === h.length; const ds = ad && DERS.find(d => d.k === 'acilis' && ad.includes(d.ad.split(/[ :(]/)[0]));
      s = (ad ? `<p><b>${esc(ad)}</b>${h.length > son ? `<br><span class="kck">Bilinen teori ${Math.ceil(son / 2)}. hamlede bitti.</span>` : ''}</p>` : '<p>Oyun başlangıç konumunda ya da adı konmuş bir açılışa henüz girmedi.</p>') + (kt && dv.length ? `<p>Teoride devam eden hamleler:</p><ul class="goz">${dv.map(m => `<li><b>${K.trSan(m.san)}</b> ${esc(acilisAd(m.after) || '')}</li>`).join('')}</ul>` : '') + (ds ? `<p><a href="#ders/${ds.id}">${esc(ds.ad)} dersini aç</a></p>` : '') + '<h3 style="margin-top:14px">Açılış ilkeleri açısından</h3>' + goz(q.acilis);
    } else if (G.sek === 'taktik') s = taktik(fen, ben); else s = goz(q[G.sek]);
  }
  k.innerHTML = `<div class="sek" role="tablist">${sek.map(([a, b]) => `<button type="button" role="tab" aria-selected="${G.sek === a}" data-s="${a}">${b}</button>`).join('')}</div>${s}`;
  k.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.s) { G.sek = b.dataset.s; kocCiz(G); $(`#koc [data-s=${G.sek}]`)?.focus({ preventScroll: true }); } else if (b.dataset.i) { G.ip = +b.dataset.i; kocCiz(G); } else if (b.dataset.g) geriAl(G); else if (b.dataset.t) G.t.okCiz([{ a: G.tehdit.u.slice(0, 2), b: G.tehdit.u.slice(2, 4), r: 'tehdit' }]); };
}
function simdi(G) {
  const { c, o } = G, n = G.sonNot; let s = '';
  if (n) { const N = K.NOT[n.ad], kotu = 'uhv'.includes(N[2]); s += `<div class="nt ${N[2]}"><b>${K.trSan(n.o.san)}${N[1]}: ${N[0]}</b><p>${n.ad === 'kitap' ? 'Bilinen teoride bir hamle.' : esc(n.neden?.metin || '')}</p>${kotu && c.turn() === o.renk ? '<p><button class="dg kc" type="button" data-g="1">Geri al, başka hamle dene</button></p>' : ''}${kotu && n.neden && K.TEMA[n.neden.tema] ? `<p>${esc(K.TEMA[n.neden.tema][2])} <a href="#ders/${K.TEMA[n.neden.tema][1]}">Ders: ${esc(dersBul(K.TEMA[n.neden.tema][1]).ad)}</a></p>` : ''}</div>`; }
  if (G.dusun) return s + '<p>Stockfish düşünüyor. Bu arada kendi hesabını yap: sence en rahatsız edici yanıtı ne?</p>';
  if (G.sonMotor) { let m = ''; try { m = K.iyiNeden(G.sonMotor.fen, G.sonMotor.uci); } catch { /* */ } s += `<p><b>Stockfish ${K.trSan(G.sonMotor.san)} oynadı.</b> ${G.sonMotor.kitap ? 'Kitap hamlesi. ' : ''}${esc(m)}</p>`; }
  else if (!o.h.length) s += `<p><b>Oyun başlıyor.</b> Merkeze piyon sür, atları ve filleri çıkar, on hamle içinde rok at.${o.acilis ? ` Seçtiğin açılış: <a href="#ders/${o.acilis}">${esc(dersBul(o.acilis).ad)}</a>. İlk hamlesi ${K.trSan(dersBul(o.acilis).h.split(' ')[o.renk === 'w' ? 0 : 1])}.` : ''}</p>`;
  if (G.tehdit) s += `<div class="nt h"><b>Tehdit: ${K.trSan(G.tehdit.san)}</b><p>${esc(G.tehdit.metin)} <button class="dg kc" type="button" data-t="1">Tahtada göster</button></p></div>`;
  const e = G.on?.hat?.[0]; if (e && e.d >= 8) {
    s += `<p>${esc(K.degerYaz(G.deger, o.renk))} <span class="kck">(${yazi(G.deger)}, derinlik ${e.d})</span>. ${K.FAZ[K.faz(c)]} aşamasındasın.</p>`;
    let x; try { x = K.motif(c.fen(), e.pv[0]); } catch { return s; } const T = { catal: 'Bir çatal var.', acmaz: 'Açmaz fikrini ara.', acarak: 'Açarak saldırı ara.', sis: 'Bir şiş var.', mat: 'Mat var.', matTehdidi: 'Mat tehdidi yaratan bir hamle var.', feda: 'Feda düşün.', savunucu: 'Bir savunucuyu ortadan kaldır.', alis: 'Zorlayıcı bir alış var.', sah: 'Şah çekişlerini tara.', koru: 'Önce tehdit altındaki taşına bak.', rok: 'Şahının güvenliğini düşün.', gelisim: 'Oyuna girmemiş taşların var.', merkez: 'Merkezi düşün.', hat: 'Kalelerin için bir hat ara.', gecer: 'Geçer piyonu düşün.', karakol: 'Atına kalıcı bir kare ara.', sahAktif: 'Şahını oyuna kat.', saldiri: 'Rakibin savunmasız bir taşına bak.', terfi: 'Terfi yakın.', yedi: '7. yatayı düşün.', kafes: 'Rakip şahın kaçış karelerini say.' }, onem = e.d && G.on.hat[1] && beklenti(sayi(e)) - beklenti(sayi(G.on.hat[1])) > 12;
    const f = [`<b>1. ipucu:</b> ${T[x.l[0]?.tip] || 'Zorlayıcı bir hamle yok; en kötü duran taşını iyileştir.'}${onem ? ' Dikkat: yalnız bir hamle iyi.' : ''}`, `<b>2. ipucu:</b> ${x.m.piece === 'k' ? 'Şahınla' : AD[x.m.piece].charAt(0).toUpperCase() + K.tas.ILE[x.m.piece].slice(1)} oyna (${x.m.from}).`, `<b>Çözüm:</b> ${K.trSan(x.m.san)}. ${esc(x.l.slice(0, 2).map(y => y.metin).join(' '))}<br><span class="hat">${esc(K.hatYaz(c.fen(), e.pv, 7))}</span>${G.on.hat.slice(1).map(h => `<br><span class="kck">Öteki aday: ${esc(K.hatYaz(c.fen(), h.pv, 3))} (${yazi(sayi(h) * (o.renk === 'w' ? 1 : -1))})</span>`).join('')}`];
    s += f.slice(0, G.ip).map(y => `<p>${y}</p>`).join(''); G.t.okCiz(G.ip >= 3 ? [{ a: e.pv[0].slice(0, 2), b: e.pv[0].slice(2, 4), r: 'en' }] : (G.t._ok || []).filter(q => q.r !== 'en')); if (G.ip < 3) s += `<p><button class="dg kc" type="button" data-i="${G.ip + 1}">${['İpucu ver', 'Hangi taş?', 'Hamleyi göster'][G.ip]}</button></p>`;
  } else s += '<p class="kck">Konum inceleniyor…</p>'; return s;
}
function taktik(fen, ben) {
  const r = ben === 'w' ? 'b' : 'w', c = new Chess(fen), a = K.asili(fen, ben), b = K.asili(fen, r), l = [], kor = x => c.board().flat().filter(t => t && t.color === x && !'kp'.includes(t.type) && !(t.type === 'r' && 'a1h1a8h8'.includes(t.square)) && !c.attackers(t.square, x).length), y = kor(ben), z = kor(r), sq = L => L.map(t => `${t.square} ${AD[t.type]}`).join(', ');
  if (a.length) l.push({ metin: `Tehdit altındaki taşların: ${a.map(t => `${t.kare} ${AD[t.tip]}`).join(', ')}.`, ders: 't-asili' }); if (b.length) l.push({ metin: `Rakibin alınabilir görünen taşları: ${b.map(t => `${t.kare} ${AD[t.tip]}`).join(', ')}. Almadan önce ardından gelecek hamleyi hesapla.`, ders: 't-asili' });
  if (y.length) l.push({ metin: `Korumasız taşların: ${sq(y)}.`, ders: 't-catal' }); if (z.length) l.push({ metin: `Rakibin korumasız taşları: ${sq(z)}. ${z.length > 1 ? 'İkisine birden saldıran bir hamle var mı?' : 'Tempoyla saldırabilir misin?'}`, ders: 't-catal' });
  if (c.turn() === ben) { const m = c.moves({ verbose: true }), s = m.filter(q => q.san.includes('+')), al = m.filter(q => q.captured); l.push({ metin: s.length ? `Şah çekişlerin: ${s.map(q => K.trSan(q.san)).join(', ')}. Hepsine bir kez bak.` : 'Şah çekişin yok.', ders: 'o-hesap' }); if (al.length) l.push({ metin: `Alışların: ${al.slice(0, 10).map(q => K.trSan(q.san)).join(', ')}.`, ders: 'o-hesap' }); }
  return goz(l);
}
