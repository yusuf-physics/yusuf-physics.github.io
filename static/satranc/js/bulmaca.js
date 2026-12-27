// Zor bulmacalar ve "Hatalarım" tekrar çalışması
import { Chess } from '../vendor/chess.js';
import { $, $$, esc, kayit, bildir, ses, rastgele, tarih } from './ortak.js';
import { motor, sayi } from './motor.js';
import { Tahta } from './tahta.js';
import * as K from './koc.js';
import { dersBul } from './dersler.js';
import { dogrula } from './inceleme.js';

let P = null, B = null; const TUR = { k: 'Kombinasyon', b: 'Kurtuluş', s: 'Oyun sonu', e: 'Klasik etüt', m3: '3 hamlede mat', m4: '4 hamlede mat', m5: '5 hamlede mat' };
const SEV = ['', 'Zor', 'Çok zor', 'Usta', 'Büyükusta'], TEM = { sessiz: 'Sessiz anahtar', feda: 'Feda', catal: 'Çatal', acmaz: 'Açmaz', acarak: 'Açarak saldırı', sis: 'Şiş', terfi: 'Terfi', eksik: 'Eksik terfi', piyon: 'Piyon oyun sonu', kale: 'Kale oyun sonu', mat: 'Mat saldırısı', uzun: 'Uzun hesap' };
const yukle = () => B ? Promise.resolve(B) : fetch(new URL('../veri/bulmacalar.json', import.meta.url)).then(r => { if (!r.ok) throw new Error('Bulmacalar yüklenemedi.'); return r.json(); }).then(j => B = j.map(([id, fen, coz, tur, sev, tem, ad]) => ({ id, fen, coz: coz.split(' '), tur, sev, tem: tem ? tem.split(' ') : [], ad })));
export function bulmacaBirak() { if (P) { P.cik = true; motor.dur(); P = null; } }
let suz = { tur: '', sev: '', tem: '', dur: '' };
const gecer = b => (!suz.tur || b.tur === suz.tur) && (!suz.sev || b.sev === +suz.sev) && (!suz.tem || b.tem.includes(suz.tem)) && (!suz.dur || (suz.dur === 'yeni' ? !(b.id in kayit.v.bul) : suz.dur === 'coz' ? kayit.v.bul[b.id] === 1 : kayit.v.bul[b.id] === 0));

export async function bulmacaListe(onS) {
  $('#sayfa').innerHTML = '<p>Bulmacalar yükleniyor…</p>'; await yukle(); if (onS && TUR[onS]) suz = { tur: onS, sev: '', tem: '', dur: '' };
  const d = kayit.v.bul, coz = Object.values(d).filter(x => x === 1).length, den = Object.keys(d).length, say = (f) => B.filter(f).length;
  const sec = (id, ad, l) => `<label><span class="gizli">${ad}</span><select id="${id}" aria-label="${ad}"><option value="">${ad}: hepsi</option>${l.map(([v, a]) => `<option value="${v}" ${String(suz[id]) === String(v) ? 'selected' : ''}>${a}</option>`).join('')}</select></label>`;
  $('#sayfa').innerHTML = `<div class="bas"><div><h1>Zor bulmacalar</h1><p>${B.length.toLocaleString('tr-TR')} bulmaca. Kolayı yok; her birinde yalnız bir hamle doğrudur.${den ? ` ${den} denedin, ${coz} tanesini ilk denemede çözdün.` : ''}</p></div><button class="dg an" id="rst" type="button">Rastgele bir tane</button></div>
<div class="sr">${sec('tur', 'Tür', Object.entries(TUR).filter(([k]) => say(b => b.tur === k)).map(([k, a]) => [k, `${a} (${say(b => b.tur === k)})`]))}${sec('sev', 'Zorluk', [1, 2, 3, 4].filter(i => say(b => b.sev === i)).map(i => [i, SEV[i]]))}${sec('tem', 'Tema', Object.entries(TEM).filter(([k]) => say(b => b.tem.includes(k))))}${sec('dur', 'Durum', [['yeni', 'Denenmemiş'], ['coz', 'İlk denemede çözülen'], ['yan', 'Yanlış yapılan']])}</div><p class="kck" id="ks"></p><div class="bg" id="bg"></div><p class="sr" style="justify-content:center"><button class="dg" id="dah" type="button">Daha fazla göster</button></p>`;
  let n = 0, l = []; const ekle = () => { const f = document.createDocumentFragment(); l.slice(n, n + 24).forEach(b => { const a = document.createElement('a'); a.href = '#bulmaca/' + b.id; const t = document.createElement('div'); const x = d[b.id]; a.append(t); a.insertAdjacentHTML('beforeend', `<b>${esc(b.ad || 'No. ' + b.id)}${x === 1 ? '<span class="c1">çözüldü</span>' : x === 0 ? '<span class="c0">yanlış</span>' : ''}</b><span>${b.fen.split(' ')[1] === 'w' ? 'Beyaz' : 'Siyah'} oynar. ${TUR[b.tur]}, ${SEV[b.sev].toLocaleLowerCase('tr')}</span>`); f.append(a); new Tahta(t, { durgun: true, cipl: true, yon: b.fen.split(' ')[1] }).kur(b.fen, false); }); $('#bg').append(f); n += 24; $('#dah').hidden = n >= l.length; };
  const yen = () => { l = karma(B.filter(gecer)); n = 0; $('#bg').innerHTML = ''; $('#ks').textContent = l.length ? `${l.length.toLocaleString('tr-TR')} bulmaca` : 'Bu süzgeçlere uyan bulmaca yok. Birini “hepsi”ne çevir.'; ekle(); }; yen(); $('#dah').onclick = ekle;
  for (const k of ['tur', 'sev', 'tem', 'dur']) $('#' + k).onchange = e => { suz[k] = e.target.value; yen(); }; $('#rst').onclick = () => { const y = l.filter(b => !(b.id in d)), z = y.length ? y : l; if (z.length) location.hash = '#bulmaca/' + rastgele(z).id; };
}
// Listede türler dönüşümlü gelsin; her türün en zorları önde
function karma(l) { const g = {}; l.forEach(b => (g[b.tur] ||= []).push(b)); const k = Object.values(g).map(x => x.sort((a, b) => b.sev - a.sev)), o = []; for (let i = 0; o.length < l.length; i++) for (const x of k) if (x[i]) o.push(x[i]); return o; }
const sonraki = id => { const l = karma(B.filter(gecer)), i = l.findIndex(b => b.id === id), y = [...l.slice(i + 1), ...l.slice(0, Math.max(0, i))]; return y.find(b => !(b.id in kayit.v.bul)) || y[0]; };

export async function bulmacaSayfa(id) {
  await yukle(); const b = B.find(x => x.id === id); if (!b) { $('#sayfa').innerHTML = '<h1>Bulmaca bulunamadı</h1><p><a href="#bulmacalar">Bütün bulmacalar</a></p>'; return; }
  const r = b.fen.split(' ')[1], n = sonraki(id), G = P = { b, c: new Chess(b.fen), i: 0, r, yan: false, bit: false, kal: b.tur[0] === 'm' ? +b.tur[1] : 0 };
  const gor = b.tur[0] === 'm' ? `${b.tur[1]} hamlede mat et` : b.tur === 'b' || b.tem.includes('ber') ? 'Kaybetmeyen tek hamleyi bul, beraberliği kurtar' : 'Kazandıran tek hamleyi bul';
  $('#sayfa').innerHTML = `<div class="masa"><section aria-label="Tahta"><div class="ts"><div class="cubuk yok"></div><div id="tht"></div></div><div class="alt-d"><button class="dg kc" data-a="ipucu" type="button">İpucu</button><button class="dg kc" data-a="coz" type="button">Çözümü göster</button><button class="dg kc" data-a="bas" type="button">Baştan</button><button class="dg kc" data-a="cev" type="button">Çevir</button></div></section>
<aside class="yan"><div class="dm"><p class="kck"><a href="#bulmacalar">Bulmacalar</a></p><h1>${esc(b.ad || 'No. ' + b.id)}</h1><p style="margin-top:10px"><b>${r === 'w' ? 'Beyaz' : 'Siyah'} oynar.</b> ${gor}.</p><p class="kck">${TUR[b.tur]}, ${SEV[b.sev].toLocaleLowerCase('tr')}</p></div><div class="kt" id="drm" aria-live="polite"><p>Hamleni yapmadan önce hattı sonuna kadar hesapla. Taşları sürükle ya da kareye dokun.</p></div><div class="sr"><a class="dg" href="#bulmaca/${n?.id || id}">Sonraki bulmaca</a></div></aside></div>`;
  G.t = new Tahta($('#tht'), { yon: r, oynar: x => x === r && G.c.turn() === r && !G.bit && !G.bek, hedefler: k => G.c.moves({ square: k, verbose: true }).map(m => m.to), hamle: (a, c, t) => { cevap(G, a + c + (t || '')); } }); G.t.kur(b.fen, false);
  $('.alt-d').onclick = e => { const a = e.target.dataset?.a; if (a === 'cev') G.t.cevir(); else if (a === 'bas') { const y = G.yan, k = kayit.v.bul[b.id]; bulmacaBirak(); bulmacaSayfa(id).then(() => { if (P) P.yan = y || k !== undefined; }); } else if (a === 'ipucu') ipucu(G); else if (a === 'coz') goster(G); };
}
const yaz = h => { const e = $('#drm'); if (e) e.innerHTML = h; };
function isle(G, d) { const v = kayit.v.bul; if (!(G.b.id in v)) { v[G.b.id] = d; kayit.v.bulG ||= {}; const g = new Date().toISOString().slice(0, 10); kayit.v.bulG[g] = (kayit.v.bulG[g] || 0) + 1; kayit.yaz(); } }
function boya(G, m, s) { const c = G.c; G.t.isaretle({ [s]: [m.from, m.to], sah: c.inCheck() ? c.findPiece({ type: 'k', color: c.turn() })[0] : null }); }
async function cevap(G, u) {
  if (G.bit || G.bek) return; const fen = G.c.fen(), dog = G.dal ? null : G.b.coz[G.i], c = G.c, m = K.oyna(c, u); G.t.kur(c.fen()); G.t.okCiz([]);
  const mat = c.isCheckmate(); let ok = m.lan === dog || (mat && (G.b.tur[0] === 'm' || !dog || true)), ek = '';
  if (!ok) {
    boya(G, m, 'son'); yaz('<p>Farklı bir yol. Motorla sınıyorum…</p>'); G.bek = true; let r = null; if (!c.isGameOver()) try { r = await motor.ara({ fen: c.fen(), ms: 2200, iptal: () => G.cik }); } catch { /* */ } G.bek = false; if (G.cik) return;
    const s = r?.hat[0] ? -sayi(r.hat[0]) : c.isGameOver() ? 0 : -9999;
    if (G.b.tur[0] === 'm') { if (s > 9000 && 10000 - s <= G.kal - 1 && G.i) { ok = true; G.dal = r.hat[0].pv; ek = 'Kitaptaki hamle başkaydı ama bu da zamanında mat ediyor. '; } }
    if (!ok) { G.yan = true; isle(G, 0); ses('kotu'); boya(G, m, 'kotu'); let ned = ''; if (G.b.tur[0] === 'm' && s > 9000) ned = `Bu da mat ediyor ama ${10000 - s + 1} hamle sürüyor; istenen ${G.kal}.`; else if (r?.hat[0]) try { ned = K.kotuNeden({ fen, uci: m.lan, cevap: r.hat[0].pv, enPv: [], once: s, sonra: s }).metin; if (G.b.tur === 'b' ? false : s > 60) ned = `Üstünlük sürüyor ama kazanç yok. ${ned}`; } catch { /* */ }
      yaz(`<h3>${K.trSan(m.san)} değil</h3><p>${esc(ned)}</p>${r?.hat[0] ? `<p class="hat">Rakibin yanıtı: ${esc(K.hatYaz(c.fen(), r.hat[0].pv, 6))}</p>` : ''}<button class="dg an kc" id="tek" type="button">Hamleyi geri al</button>`); $('#tek').onclick = () => { c.undo(); G.t.kur(c.fen()); G.t.isaretle({}); yaz('<p>Tekrar dene. Şahlar, alışlar, tehditler; sonra sessiz hamleler.</p>'); }; return; }
  }
  ses(c.inCheck() ? 'sah' : 'iyi'); boya(G, m, 'iyi'); G.i++; G.kal--; const son = G.dal ? mat : G.i >= G.b.coz.length; if (mat || son) return bitti(G, ek);
  const y = G.dal ? G.dal[0] : G.b.coz[G.i]; if (!y) return bitti(G, ek); yaz(`<h3>${K.trSan(m.san)} doğru</h3><p>${ek}Rakip yanıtlıyor; devamını da bul.</p>`); G.bek = true; await new Promise(o => setTimeout(o, 480)); if (G.cik) return; const n = K.oyna(c, y); G.i++; if (G.dal) G.dal = null, G.b = { ...G.b, coz: [...G.b.coz.slice(0, G.i), null] }; G.t.kur(c.fen()); boya(G, n, 'son'); ses(n.captured ? 'al' : 'hamle'); G.bek = false;
}
function ipucu(G) {
  if (G.bit || G.c.turn() !== G.r) return; const u = G.b.coz[G.i]; if (!u) return bildir('Bu noktada ipucu yok; mata giden zorlayıcı hamleyi ara.'); G.ip = G.ipI === G.i ? (G.ip || 0) + 1 : 1; G.ipI = G.i; G.yan = true; isle(G, 0); const m = K.motif(G.c.fen(), u);
  if (G.ip === 1) yaz(`<p><b>İpucu:</b> ${m.m.captured ? 'Hamle bir alış.' : m.m.san.includes('+') ? 'Hamle şah çekiyor.' : 'Hamle ne şah ne alış: sessiz bir hamle.'} ${G.b.tem.map(t => TEM[t]).filter(Boolean).slice(0, 2).join(', ')}</p>`); else { yaz('<p><b>İpucu:</b> İşaretli taşla oyna.</p>'); G.t.isaretle({ vurgu: [u.slice(0, 2)] }); }
}
function goster(G) { if (!G.bit) { G.yan = true; isle(G, 0); bitti(G, '', true); } }
function bitti(G, ek, acik) {
  G.bit = true; if (!G.yan) isle(G, 1); const b = B.find(x => x.id === G.b.id), F = [b.fen], H = [], c = new Chess(b.fen); for (const u of b.coz) { H.push(K.oyna(c, u)); F.push(c.fen()); } if (!acik) ses('bit'); let n = acik ? 0 : H.length;
  const anl = H.map((m, i) => i % 2 ? '' : `<li><b>${i ? '' : ''}${K.hatYaz(F[i], [m.lan], 1)}</b> ${esc((() => { try { return K.iyiNeden(F[i], m.lan); } catch { return ''; } })())}</li>`).join('');
  yaz(`<h3>${acik ? 'Çözüm' : G.yan ? 'Çözüldü' : 'İlk denemede çözdün'}</h3><p>${ek || ''}${b.not ? esc(b.not) : ''}</p><p class="hat">${esc(K.hatYaz(b.fen, b.coz, 30))}</p><ul class="goz">${anl}</ul>${b.tur === 'b' ? '<p>Öteki bütün hamleler kaybediyordu.</p>' : b.tur[0] === 'm' ? '<p>Anahtar hamle tektir; başka hiçbir ilk hamle bu sürede mat etmez.</p>' : ''}<div class="sr"><button class="dg kc" id="g1" type="button">Geri</button><button class="dg kc" id="i1" type="button">İleri</button><button class="dg kc" id="mt" type="button">Motora karşı oyna</button></div>`);
  const git = k => { n = Math.max(0, Math.min(H.length, k)); G.t.kur(F[n]); const m = H[n - 1]; G.t.isaretle({ son: m ? [m.from, m.to] : [] }); G.t.okCiz(!n ? [{ a: H[0].from, b: H[0].to, r: 'en' }] : []); }; if (acik) git(0);
  $('#g1').onclick = () => git(n - 1); $('#i1').onclick = () => git(n + 1); $('#mt').onclick = async () => (await import('./oyun.js')).yeniOyun({ mod: 'koclu', renk: G.r, fen: b.fen, hedef: b.tur === 'b' || b.tem.includes('ber') ? 'berabere' : 'kazan' });
}

/* ---- Hatalarım: aralıklı tekrar ---- */
const ARA = [0, 1, 3, 7, 16, 35, 80]; // gün
export const vakti = () => kayit.v.hata.filter(h => h.vakit <= Date.now() && h.kutu < ARA.length);
export function hatalarim() {
  const l = vakti(), t = kayit.v.hata.length; if (!l.length) { const s = kayit.v.hata.filter(h => h.kutu < ARA.length).sort((a, b) => a.vakit - b.vakit)[0]; $('#sayfa').innerHTML = `<h1>Hatalarım</h1><p style="margin-top:12px">${t ? `Bugünlük tamam. ${s ? `Sıradaki tekrar: ${tarih(s.vakit)}.` : 'Bütün konumları öğrendin.'}` : 'Burada kendi partilerindeki hatalı konumlar toplanır. Bir parti oynayıp inceleyince dolmaya başlar.'}</p><p class="sr"><a class="dg an" href="#oyna">Oyna</a><a class="dg" href="#bulmacalar">Bulmacalar</a></p>`; return; }
  const h = l[0], r = h.fen.split(' ')[1], T = K.TEMA[h.tema], G = P = { bit: false }; let c = new Chess(h.fen);
  $('#sayfa').innerHTML = `<div class="masa"><section aria-label="Tahta"><div class="ts"><div class="cubuk yok"></div><div id="tht"></div></div></section><aside class="yan"><div class="dm"><h1>Hatalarım</h1><p style="margin-top:10px">${l.length} konum bekliyor. Kendi partinden: ${r === 'w' ? 'beyaz' : 'siyah'} oynar. O gün ${K.trSan(new Chess(h.fen).move({ from: h.oyn.slice(0, 2), to: h.oyn.slice(2, 4), promotion: h.oyn[4] }).san)} oynamıştın; daha iyisini bul.</p></div><div class="kt" id="drm" aria-live="polite"><p>Önce hatanın nedenini kendin söyle, sonra oyna.</p><button class="dg kc" id="gos" type="button">Yanıtı göster</button></div></aside></div>`;
  G.t = new Tahta($('#tht'), { yon: r, oynar: x => x === r && !G.bit && !G.bek, hedefler: k => c.moves({ square: k, verbose: true }).map(m => m.to), hamle: async (a, b, t_) => {
    const m = K.oyna(c, a + b + (t_ || '')); G.t.kur(c.fen()); G.bek = true; yaz('<p>Bakıyorum…</p>'); const once = await motor.ara({ fen: h.fen, ms: 900, iptal: () => G.cik }).catch(() => null); if (G.cik) return; if (!once?.hat[0]) { G.bek = false; c = new Chess(h.fen); G.t.kur(h.fen); return yaz('<p>Motor yanıt vermedi, tekrar dene.</p>'); }
    const s = await dogrula(h.fen, m.lan, { c: sayi(once.hat[0]) * (r === 'w' ? 1 : -1), p: h.en[0] === m.lan ? h.en : once.hat[0].pv }, () => G.cik); if (G.cik) return; G.bek = false; son(s.iyi, s.metin, m);
  } }); G.t.kur(h.fen, false); $('#gos').onclick = () => son(false, '', null);
  function son(iyi, metin, m) {
    G.bit = true; ses(iyi ? 'iyi' : 'kotu'); h.kutu = iyi ? h.kutu + 1 : 0; h.vakit = Date.now() + (iyi ? (ARA[h.kutu] ?? 999) : .007) * 864e5; kayit.yaz(); if (!m || !iyi) { G.t.kur(h.fen); G.t.okCiz([{ a: h.en[0].slice(0, 2), b: h.en[0].slice(2, 4), r: 'en' }]); } else G.t.isaretle({ iyi: [m.from, m.to] });
    yaz(`<h3>${iyi ? 'Doğru' : m ? 'Henüz değil' : 'Yanıt'}</h3><p>${esc(metin)}</p>${iyi ? '' : `<p class="hat">${esc(K.hatYaz(h.fen, h.en, 7))}</p><p>${esc(K.iyiNeden(h.fen, h.en[0]))}</p>`}<p class="kck">${iyi ? (ARA[h.kutu] ? `${ARA[h.kutu]} gün sonra yeniden sorulacak.` : 'Öğrenildi.') : 'On dakika sonra yeniden sorulacak.'}${T ? ` <a href="#ders/${T[1]}">Ders: ${esc(dersBul(T[1]).ad)}</a>` : ''}</p><button class="dg an" id="sn" type="button">${vakti().length ? 'Sonraki konum' : 'Bitir'}</button>`); $('#sn').onclick = () => { bulmacaBirak(); hatalarim(); };
  }
}
