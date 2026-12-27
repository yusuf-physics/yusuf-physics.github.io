// Parti incelemesi: derin analiz, dönüm noktaları, öğütler. Ayrıca parti arşivi ve PGN içe aktarma.
import { Chess } from '../vendor/chess.js';
import { $, $$, esc, kayit, bildir, indir, acilisAd, kitapta, tarih, ses } from './ortak.js';
import { motor, sayi, beklenti, yazi } from './motor.js';
import { Tahta } from './tahta.js';
import * as K from './koc.js';
import { dersBul } from './dersler.js';
import { hamleListe, cubuk } from './oyun.js';

let I = null; const BAS = new Chess().fen();
export function inceleBirak() { if (!I) return; I.cik = true; motor.dur(); removeEventListener('keydown', I.tus); I = null; }

export function partiler() {
  const l = kayit.v.oyunlar; $('#sayfa').innerHTML = `<div class="bas"><div><h1>Partilerim</h1><p>Oynadığın partiler bu tarayıcıda saklanır. Her birini istediğin zaman yeniden inceleyebilirsin.</p></div></div>
${l.length ? `<div class="kay"><table class="tb"><thead><tr><th>Tarih</th><th>Kip</th><th>Taşların</th><th>Sonuç</th><th>Hamle</th><th>Açılış</th><th>Doğruluk</th><th><span class="gizli">İşlem</span></th></tr></thead><tbody>${l.map(o => `<tr><td>${tarih(o.t)}</td><td>${{ koclu: 'Koçlu', yalin: 'Yalın', dis: 'İçe aktarılan' }[o.mod]}</td><td>${o.renk === 'w' ? 'Beyaz' : 'Siyah'}</td><td>${o.s > 0 ? 'Kazandın' : o.s < 0 ? 'Kaybettin' : o.s === 0 ? 'Berabere' : ''}</td><td>${Math.ceil(o.h.length / 2)}</td><td>${esc(o.ac || '')}</td><td>${o.dg != null ? '%' + o.dg : ''}</td><td><a class="dg kc" href="#inceleme/${o.id}">İncele</a></td></tr>`).join('')}</tbody></table></div>` : '<p>Henüz bitmiş partin yok. <a href="#oyna">İlk oyununu başlat</a> ya da aşağıya başka yerde oynadığın bir partiyi yapıştır.</p>'}
<div class="kt" style="margin-top:28px;max-width:760px"><h2>Başka bir partiyi incele</h2><p>PGN metnini yapıştır; aynı inceleme ona da yapılır.</p><label class="gizli" for="pgn">PGN</label><textarea id="pgn" rows="6" placeholder="1. e4 e5 2. Nf3 Nc6 …"></textarea><div class="sr"><select id="pr" aria-label="Senin rengin"><option value="w">Beyaz bendim</option><option value="b">Siyah bendim</option></select><button class="dg an" id="ice" type="button">İncele</button></div></div>`;
  $('#ice').onclick = () => {
    const c = new Chess(); try { c.loadPgn($('#pgn').value.trim()); if (!c.history().length) throw 0; } catch { return bildir('Bu metin okunamadı. Hamlelerin İngilizce harflerle (N, B, R, Q, K) yazılı bir PGN olması gerekir.'); }
    const h = c.history({ verbose: true }), b = c.getHeaders?.() || {}, r = $('#pr').value, R = { '1-0': 1, '0-1': -1, '1/2-1/2': 0 }[b.Result]; const o = { id: Date.now().toString(36), t: Date.now(), mod: 'dis', renk: r, bas: h[0].before === BAS ? null : h[0].before, h: h.map(m => m.lan), s: R === undefined ? null : r === 'w' ? R : -R || 0, n: '' };
    kayit.v.oyunlar.unshift(o); kayit.yaz(); location.hash = '#inceleme/' + o.id;
  };
}

export async function inceleSayfa(id) {
  const o = kayit.v.oyunlar.find(x => x.id === id); if (!o) { $('#sayfa').innerHTML = '<h1>Parti bulunamadı</h1><p>Silinmiş ya da başka bir tarayıcıda oynanmış olabilir. <a href="#partiler">Partilerim</a></p>'; return; }
  const c = new Chess(o.bas || BAS), F = [c.fen()], H = o.h.map(u => { const m = K.oyna(c, u); F.push(c.fen()); return m; });
  I = { o, F, H, n: H.length, son: c }; const G = I;
  $('#sayfa').innerHTML = `<div class="masa"><section aria-label="Tahta"><div class="ts"><div class="cubuk ${o.renk === 'b' ? 'ters' : ''}" id="cub"><i></i></div><div id="tht"></div></div><div class="alt-d" id="gez"><button class="dg kc" data-g="0" type="button" aria-label="Başa git">Baş</button><button class="dg kc" data-g="-" type="button">Geri</button><button class="dg kc" data-g="+" type="button">İleri</button><button class="dg kc" data-g="n" type="button" aria-label="Sona git">Son</button><button class="dg kc" data-g="c" type="button">Çevir</button><button class="dg kc" data-g="o" type="button">Buradan oyna</button></div><div style="padding:12px 0 0 26px"><svg class="grf" id="grf" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Değerlendirme grafiği"></svg></div></section>
<aside class="yan"><div class="kt" id="oz"></div><div class="kt" id="ac_"></div><div class="kt"><h3>Hamleler</h3><div class="hml" id="hml"></div><p class="sr"><button class="dg kc" id="pgk" type="button">PGN kopyala</button><button class="dg kc" id="pgi" type="button">PGN indir</button></p></div><div class="kt" id="dn" hidden></div><div class="kt" id="og" hidden></div></aside></div>`;
  G.t = new Tahta($('#tht'), { yon: o.renk, oynar: r => G.dene && r === G.dene.renk, hedefler: k => G.dene ? new Chess(G.dene.fen).moves({ square: k, verbose: true }).map(m => m.to) : [], hamle: (a, b, t) => denemeHamle(G, a + b + (t || '')) });
  $('#gez').onclick = e => { const g = e.target.dataset?.g; if (!g) return; if (g === 'c') { G.t.cevir(); $('#cub').classList.toggle('ters', G.t.yon === 'b'); } else if (g === 'o') buradan(G); else git(G, g === '-' ? G.n - 1 : g === '+' ? G.n + 1 : g === 'n' ? H.length : 0); };
  $('#hml').onclick = e => { const b = e.target.closest('button'); b && git(G, +b.dataset.i); }; const gr = $('#grf'); gr.onpointerdown = gr.onpointermove = e => { if (e.type === 'pointermove' && !e.buttons) return; const r = gr.getBoundingClientRect(); git(G, Math.round((e.clientX - r.left) / r.width * H.length)); };
  G.tus = e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.closest?.('.tahta')) return; if (e.key === 'ArrowLeft') git(G, G.n - 1); else if (e.key === 'ArrowRight') git(G, G.n + 1); else return; e.preventDefault(); }; addEventListener('keydown', G.tus);
  $('#pgk').onclick = () => navigator.clipboard.writeText(pgn(G)).then(() => bildir('PGN kopyalandı.'), () => bildir('Kopyalanamadı; indirmeyi dene.')); $('#pgi').onclick = () => indir('satranc-odasi-' + o.id + '.pgn', pgn(G));
  if (o.an) { G.an = o.an; hesapla(G); git(G, H.length); } else { G.an = []; git(G, H.length); await analiz(G); }
}
async function analiz(G) {
  const { o, F, H } = G, N = F.length; const ms = o.h.length > 120 ? 700 : 1000; const oz = $('#oz');
  oz.innerHTML = `<h2>İnceleniyor</h2><p>Her konum derin aramayla değerlendiriliyor. Beklerken hamleler arasında gezebilirsin.</p><div class="ilr"><i style="width:0"></i></div><p class="kck" id="kln" style="margin-top:6px"></p>`;
  try { await motor.ac(); } catch (h) { oz.innerHTML = `<h2>Motor açılamadı</h2><p>${esc(h.message)}. Sayfayı yenileyip tekrar dene.</p>`; return; }
  motor.yeni();
  for (let i = N - 1; i >= 0; i--) { // sondan başa: önbellek geçmiş konumları daha derin görür
    const c = new Chess(F[i]), isr = c.turn() === 'w' ? 1 : -1; let r;
    if (c.isGameOver() || (i === N - 1 && G.son.isGameOver())) r = { c: c.isCheckmate() ? -10000 * isr : 0, p: [], b: true };
    else { const a = await motor.ara({ fen: o.bas, hamle: o.h.slice(0, i), cok: 2, ms, iptal: () => G.cik }); if (G.cik) return; if (!a?.hat[0]) { oz.innerHTML = '<h2>İnceleme yarıda kaldı</h2><p>Motor yanıt vermedi. Sayfayı yenileyip tekrar dene.</p>'; return; } r = { c: sayi(a.hat[0]) * isr, p: a.hat[0].pv.slice(0, 12), d: a.hat[0].d }; if (a.hat[1]) r.c2 = sayi(a.hat[1]) * isr; }
    G.an[i] = r; const y = N - i; const e = $('#oz .ilr i'); if (e) { e.style.width = y / N * 100 + '%'; $('#kln').textContent = `${y} / ${N} konum, yaklaşık ${Math.ceil((N - y) * (ms + 80) / 1000)} sn kaldı`; } grafik(G); if (G.n === i) git(G, i);
  }
  o.an = G.an; hesapla(G, true); kayit.yaz(); git(G, G.n);
}
function hesapla(G, ilk) {
  const { o, F, H, an } = G; G.not = H.map((m, i) => {
    const isr = m.color === 'w' ? 1 : -1, a = an[i], b = an[i + 1], once = a.c * isr; let sonra = b.c * isr; const eni = a.p[0] === m.lan; if (eni) sonra = Math.max(sonra, once);
    const kt = i < 30 && !o.bas && kitapta(F[i + 1]) && (i === 0 || kitapta(F[i])), r = K.not_(once, Math.min(sonra, once), eni, a.c2 === undefined ? null : a.c2 * isr); if (kt && r.d < 8) r.ad = 'kitap';
    const geri = i && H[i - 1].captured && m.to === H[i - 1].to; if (r.ad === 'tek' && (geri || new Chess(F[i]).moves().length < 3)) r.ad = 'eniyi'; return { ...r, once, sonra, faz: K.faz(new Chess(F[i])) };
  });
  const ben = G.not.map((n, i) => ({ ...n, i })).filter(n => H[n.i].color === o.renk), kend = r => { const l = G.not.filter((n, i) => H[i].color === r); return l.length ? Math.round(l.reduce((t, n) => t + K.dogruluk(n.d), 0) / l.length) : null; };
  G.kotu = ben.filter(n => 'uhv'.includes(K.NOT[n.ad][2]) && K.NOT[n.ad][1]);
  for (const n of G.kotu) { try { n.neden = K.kotuNeden({ fen: F[n.i], uci: H[n.i].lan, cevap: an[n.i + 1].p, enPv: an[n.i].p, once: n.once, sonra: n.sonra }); } catch (h) { console.error(h); n.neden = { tema: 'plan', metin: '' }; } }
  G.dg = kend(o.renk); G.rdg = kend(o.renk === 'w' ? 'b' : 'w'); G.fz = Object.fromEntries(['acilis', 'orta', 'son'].map(f => { const l = ben.filter(n => n.faz === f); return [f, l.length ? Math.round(l.reduce((t, n) => t + K.dogruluk(n.d), 0) / l.length) : null]; }));
  let ad = null, kit = 0; F.forEach((f, i) => { if (o.bas) return; const a = acilisAd(f); if (a) ad = a; if (i && kitapta(f)) kit = i; }); G.acad = ad; G.kit = kit;
  o.dg = G.dg; o.ac = ad ? ad.replace(/^\w\d\d /, '').split(':')[0] : ''; o.oz = { f: G.fz, tema: G.kotu.reduce((t, n) => (t[n.neden.tema] = +((t[n.neden.tema] || 0) + n.d).toFixed(1), t), {}), v: G.kotu.filter(n => n.ad === 'vahim').length, h: G.kotu.filter(n => n.ad === 'hata').length };
  if (ilk) for (const n of G.kotu.filter(n => n.d >= 8 && an[n.i].p[0])) { const f = F[n.i]; if (!kayit.v.hata.some(x => x.fen === f)) kayit.v.hata.unshift({ id: o.id + '-' + n.i, fen: f, en: an[n.i].p.slice(0, 8), oyn: H[n.i].lan, tema: n.neden.tema, d: +n.d.toFixed(0), t: Date.now(), kutu: 0, vakit: Date.now() }); if (kayit.v.hata.length > 300) kayit.v.hata.length = 300; }
  ozetCiz(G); grafik(G);
}
function ozetCiz(G) {
  const { o, H, F, an } = G, say = k => G.not.filter((n, i) => H[i].color === o.renk && n.ad === k).length, FZ = K.FAZ;
  $('#oz').innerHTML = `<h2>${o.s > 0 ? 'Kazandın' : o.s < 0 ? 'Kaybettin' : o.s === 0 ? 'Berabere' : 'İnceleme'}</h2><p>${esc(o.n || '')} ${genel(G)}</p><div class="dog"><div><b>%${G.dg ?? '–'}</b><span>doğruluğun</span></div>${['acilis', 'orta', 'son'].map(f => `<div><b>${G.fz[f] === null ? '–' : '%' + G.fz[f]}</b><span>${FZ[f].toLocaleLowerCase('tr')}</span></div>`).join('')}</div><ul class="say"><li><b>${say('eniyi') + say('tek')}</b> en iyi</li><li><b>${say('cokiyi') + say('iyi')}</b> iyi</li><li><b>${say('kusur')}</b> kusurlu</li><li><b>${say('hata')}</b> hata</li><li><b>${say('vahim')}</b> vahim hata</li></ul>${G.rdg !== null ? `<p class="kck" style="margin-top:10px">Rakibin doğruluğu %${G.rdg}. Doğruluk, hamlelerinin kazanma beklentisini ne kadar koruduğunu ölçer.</p>` : ''}`;
  // dönüm noktaları
  const ds = G.kotu.slice().sort((a, b) => b.d - a.d).slice(0, 8).sort((a, b) => a.i - b.i), d = $('#dn'); d.hidden = false;
  d.innerHTML = `<h2>Dönüm noktaları</h2>${ds.length ? '<p class="kck">Kazanma beklentini en çok düşüren hamlelerin. Diyagrama dokununca konum tahtaya gelir.</p>' : '<p>Belirgin bir hatan yok. Motorla bu kadar başa baş gitmek ciddi bir başarı.</p>'}` + ds.map(n => { const N = K.NOT[n.ad], m = H[n.i], T = K.TEMA[n.neden.tema]; return `<div class="dn"><button type="button" data-k="${n.i}" style="border:0;background:none;padding:0" aria-label="Konumu tahtaya getir"><div data-f="${n.i}"></div></button><div><b class="${N[2]}">${hamNo(F[n.i])}${K.trSan(m.san)}${N[1]} ${N[0]}</b> <span class="kck">beklenti %${Math.round(beklenti(n.once))} → %${Math.round(beklenti(n.sonra))}</span><p>${esc(n.neden.metin)}</p><p class="hat">Doğrusu: ${esc(K.hatYaz(F[n.i], an[n.i].p, 7))}</p><div class="sr"><button class="dg kc" type="button" data-d="${n.i}">Kendin bul</button>${T ? `<a class="kck" href="#ders/${T[1]}">Ders: ${esc(dersBul(T[1]).ad)}</a>` : ''}</div></div></div>`; }).join('');
  $$('[data-f]', d).forEach(e => { const i = +e.dataset.f, t = new Tahta(e, { yon: o.renk, durgun: true, cipl: true }); t.kur(F[i], false); t.okCiz([{ a: H[i].from, b: H[i].to, r: 'tehdit' }, { a: an[i].p[0].slice(0, 2), b: an[i].p[0].slice(2, 4), r: 'en' }]); });
  d.onclick = e => { const b = e.target.closest('[data-k],[data-d]'); if (!b) return; if (b.dataset.d) dene(G, +b.dataset.d); else git(G, +b.dataset.k + 1); $('#tht').scrollIntoView({ block: 'nearest', behavior: 'smooth' }); };
  const g = $('#og'); g.hidden = false; g.innerHTML = ogut(G);
}
const hamNo = f => { const p = f.split(' '); return p[5] + (p[1] === 'w' ? '.' : '…'); };
function genel(G) {
  const { o, an, H } = G, isr = o.renk === 'w' ? 1 : -1, e = G.kotu.slice().sort((a, b) => b.d - a.d)[0]; if (!e) return 'Partide belirgin bir hatan bulunmadı.';
  const ilk = G.kotu.find(n => n.d >= 10) || e; const enY = Math.max(...an.map(a => a.c * isr)); let s = `Oyunun yönü ${Math.floor(ilk.i / 2) + 1}. hamlede ${K.trSan(H[ilk.i].san)} ile değişti.`; if (enY > 250 && !(o.s > 0)) s += ` Bir ara ${enY > 9000 ? 'mat bulabilirdin' : 'kazanan konumdaydın'}; üstünlüğü koruyamadın.`; return s;
}
function ogut(G) {
  const { o, kit, F, H } = G, tp = {}; G.kotu.forEach(n => { const x = tp[n.neden.tema] ||= { d: 0, n: 0, l: [] }; x.d += n.d; x.n++; x.l.push(Math.floor(n.i / 2) + 1); }); const sr = Object.entries(tp).filter(([k]) => K.TEMA[k]).sort((a, b) => b[1].d - a[1].d).slice(0, 4);
  let s = '<h2>Eksiklerin ve ne çalışmalısın</h2><div class="og">';
  if (G.acad) { const i = kit, dv = i < H.length ? new Chess(F[i]).moves({ verbose: true }).filter(m => kitapta(m.after)).slice(0, 5) : [], kim = H[i]?.color === o.renk; s += `<div><h3>Açılış: ${esc(G.acad)}</h3><p>${i >= H.length ? 'Bütün hamleler bilinen teorideydi.' : `Teoriden ${Math.floor(i / 2) + 1}. hamlede ${kim ? 'sen' : 'rakibin'} ayrıldı${kim ? 'n' : ''} (${K.trSan(H[i].san)}).${dv.length ? ` Bilinen devamlar: ${dv.map(m => K.trSan(m.san) + (acilisAd(m.after) ? ` <span class="kck">${esc(acilisAd(m.after).replace(/^\w\d\d /, ''))}</span>` : '')).join(', ')}.` : ''}`}</p></div>`; }
  for (const [k, x] of sr) { const T = K.TEMA[k], d = dersBul(T[1]); s += `<div><h3>${T[0]}</h3><p>${x.l.length > 1 ? x.l.slice(0, -1).join(', ') + ' ve ' + x.l.at(-1) : x.l[0]}. hamlede görüldü. ${T[2]}</p><a href="#ders/${d.id}">Ders: ${esc(d.ad)}</a></div>`; }
  const f = Object.entries(G.fz).filter(([, v]) => v !== null).sort((a, b) => a[1] - b[1])[0]; if (f && f[1] < 90) s += `<div><h3>En zayıf aşaman: ${K.FAZ[f[0]].toLocaleLowerCase('tr')}</h3><p>${{ acilis: 'Bir açılış seç ve koçlu kipte art arda beş kez aynı açılışı oyna; ezber değil, planı öğren.', orta: 'Her gün üç zor bulmaca çöz ve hattı sonuna kadar yazmadan hamle yapma.', son: 'Oyun sonları bölümündeki konumları motora karşı oynayarak kazan ya da tut.' }[f[0]]}</p><a href="${{ acilis: '#dersler/acilis', orta: '#bulmacalar', son: '#dersler/son' }[f[0]]}">${{ acilis: 'Açılışlara git', orta: 'Bulmacalara git', son: 'Oyun sonlarına git' }[f[0]]}</a></div>`;
  if (o.geri) s += `<div><p>Bu partide ${o.geri} kez geri aldın. Aynı konumu yalın kipte de dene.</p></div>`;
  return s + `<div><p>Hatalı konumların “Hatalarım” listesine eklendi ve aralıklı olarak yeniden sorulacak.</p><a class="dg kc" href="#hatalarim">Hatalarımı çalış</a></div></div>`;
}
function grafik(G) {
  const N = Math.max(1, G.F.length - 1), l = []; G.an.forEach((a, i) => { if (a) l.push([i / N * 100, 100 - beklenti(a.c)]); }); const x = G.n / N * 100;
  $('#grf').innerHTML = (l.length ? `<path class="al_" d="M${l[0][0]} 100${l.map(p => `L${p[0].toFixed(2)} ${p[1].toFixed(1)}`).join('')}L${l.at(-1)[0]} 100Z"/>` : '') + `<path class="or" d="M0 50H100"/><path class="im" d="M${x} 0V100"/>`;
}
function git(G, n) {
  if (G.cik) return; G.dene = null; n = Math.max(0, Math.min(G.H.length, n)); G.n = n; const m = G.H[n - 1], a = G.an?.[n], N = G.not?.[n - 1]; G.t.kur(G.F[n]); const k = new Chess(G.F[n]);
  const kotu = N && K.NOT[N.ad][1] && N.ad !== 'tek', on = G.an?.[n - 1]; G.t.isaretle({ son: m && !kotu ? [m.from, m.to] : [], kotu: kotu ? [m.from, m.to] : [], sah: k.inCheck() ? k.findPiece({ type: 'k', color: k.turn() })[0] : null });
  if (a) cubuk(a.c); G.t.okCiz(kotu && on?.p[0] ? [{ a: on.p[0].slice(0, 2), b: on.p[0].slice(2, 4), r: 'en' }] : a?.p[0] && G.not ? [{ a: a.p[0].slice(0, 2), b: a.p[0].slice(2, 4), r: 'soluk' }] : []);
  $('#hml').innerHTML = hamleListe(G.H, n, i => G.not?.[i - 1]?.ad, G.o.bas); const e = $('#hml [aria-current]'); if (e) { const l = $('#hml'); l.scrollTop = e.offsetTop - l.offsetTop - l.clientHeight / 2; } grafik(G); aciklama(G, n, m, N, a, on);
}
function aciklama(G, n, m, N, a, on) {
  const e = $('#ac_'); if (!m) { e.innerHTML = '<p>Hamleleri ok tuşlarıyla, düğmelerle ya da grafiğe dokunarak gez.</p>'; return; }
  let s = `<h3>${hamNo(G.F[n - 1])}${K.trSan(m.san)}${N ? K.NOT[N.ad][1] + ' <span class="kck">' + K.NOT[N.ad][0] + '</span>' : ''}</h3>`;
  if (N && on) { const k = 'uhv'.includes(K.NOT[N.ad][2]) && K.NOT[N.ad][1]; const h = G.kotu.find(x => x.i === n - 1); let t = h?.neden.metin; if (!t) try { t = k ? K.kotuNeden({ fen: G.F[n - 1], uci: m.lan, cevap: a.p, enPv: on.p, once: N.once, sonra: N.sonra }).metin.replace(/oluyorsun/g, 'oluyor') : K.iyiNeden(G.F[n - 1], m.lan); } catch { t = ''; }
    if (!h && k) t = `Motorun önerisi: ${K.hatYaz(G.F[n - 1], on.p, 6)}. ${K.iyiNeden(G.F[n - 1], on.p[0], 2)}`;
    s += `<p>${esc(t)}</p>`; if (N.ad !== 'eniyi' && N.ad !== 'tek' && on.p.length && !k) s += `<p class="kck">Motorun ilk tercihi: ${esc(K.hatYaz(G.F[n - 1], on.p, 5))}</p>`; if (a.p.length) s += `<p class="kck">Beklenen devam: ${esc(K.hatYaz(G.F[n], a.p, 6))} (${yazi(a.c)})</p>`; }
  else s += `<p>${esc((() => { try { return K.iyiNeden(G.F[n - 1], m.lan); } catch { return ''; } })())}</p>`;
  e.innerHTML = s;
}
function dene(G, i) { git(G, i); G.dene = { i, fen: G.F[i], renk: G.o.renk }; G.t.okCiz([]); G.t.isaretle({}); $('#ac_').innerHTML = `<h3>${hamNo(G.F[i])} Sıra sende</h3><p>Partide ${K.trSan(G.H[i].san)} oynamıştın. Daha iyisini bul ve tahtada oyna.</p><button class="dg kc" type="button" id="gos">Yanıtı göster</button>`; $('#gos').onclick = () => { git(G, i + 1); }; }
async function denemeHamle(G, u) {
  const d = G.dene; if (!d) return false; const c = new Chess(d.fen), m = K.oyna(c, u); G.t.kur(c.fen()); G.t.isaretle({ son: [m.from, m.to] }); ses('hamle'); const e = $('#ac_'); e.innerHTML = `<h3>${K.trSan(m.san)}</h3><p>Bakıyorum…</p>`; const s = await dogrula(d.fen, m.lan, G.an[d.i], () => G.cik); if (G.cik || G.dene !== d) return;
  e.innerHTML = `<h3>${K.trSan(m.san)}: ${s.iyi ? 'doğru' : 'henüz değil'}</h3><p>${esc(s.metin)}</p><div class="sr">${s.iyi ? '' : '<button class="dg kc" type="button" id="tkr">Tekrar dene</button>'}<button class="dg kc" type="button" id="gos">${s.iyi ? 'Partiye dön' : 'Yanıtı göster'}</button></div>`; ses(s.iyi ? 'iyi' : 'kotu'); G.t.isaretle({ [s.iyi ? 'iyi' : 'kotu']: [m.from, m.to] }); $('#gos').onclick = () => git(G, d.i + 1); const t = $('#tkr'); if (t) t.onclick = () => dene(G, d.i);
}
// Bir hamleyi motorla sınar. an: {c (beyaz), p}
export async function dogrula(fen, lan, an, iptal) {
  const c = new Chess(fen), isr = c.turn() === 'w' ? 1 : -1, once = an.c * isr; if (an.p[0] === lan) return { iyi: true, metin: 'En iyi hamle. ' + K.iyiNeden(fen, lan) }; K.oyna(c, lan); if (c.isCheckmate()) return { iyi: true, metin: 'Mat!' };
  let sonra = 0, cv = []; if (!c.isGameOver()) { const r = await motor.ara({ fen: c.fen(), ms: 1800, iptal }); if (!r?.hat[0]) return { iyi: false, metin: 'Motor yanıt vermedi, tekrar dene.' }; sonra = -sayi(r.hat[0]); cv = r.hat[0].pv; }
  const d = beklenti(once) - beklenti(sonra); if (d < 5) return { iyi: true, metin: `Bu da iyi. ${K.iyiNeden(fen, lan)}` }; const n = K.kotuNeden({ fen, uci: lan, cevap: cv, enPv: [], once, sonra }); return { iyi: false, metin: n.metin || 'Bu hamle üstünlüğü bırakıyor.', cevap: cv };
}
async function buradan(G) { const { yeniOyun } = await import('./oyun.js'); const c = new Chess(G.F[G.n]); if (c.isGameOver()) return bildir('Bu konumda oyun bitmiş.'); yeniOyun({ mod: 'koclu', renk: c.turn(), fen: G.F[G.n] }); }
function pgn(G) {
  const { o, H, F } = G, R = o.s == null ? '*' : o.s === 0 ? '1/2-1/2' : (o.s > 0) === (o.renk === 'w') ? '1-0' : '0-1', d = new Date(o.t), isim = r => o.mod === 'dis' ? (r === o.renk ? 'Ben' : 'Rakip') : r === o.renk ? 'Ben' : 'Stockfish 19'; const b = [['Event', 'Satranc Odasi'], ['Site', 'https://yusuf-physics.github.io/satranc/'], ['Date', `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`], ['Round', '-'], ['White', isim('w')], ['Black', isim('b')], ['Result', R]]; if (o.bas) b.push(['SetUp', '1'], ['FEN', o.bas]);
  const NAG = { kusur: ' $6', hata: ' $2', vahim: ' $4', tek: ' $1' }; let s = ''; H.forEach((m, i) => { const no = F[i].split(' ')[5]; s += (m.color === 'w' ? no + '. ' : !i ? no + '... ' : '') + m.san + (NAG[G.not?.[i].ad] || '') + (G.an?.[i + 1] && Math.abs(G.an[i + 1].c) < 9000 && !G.an[i + 1].b ? ` { [%eval ${(G.an[i + 1].c / 100).toFixed(2)}] }` + (m.color === 'w' && i < H.length - 1 ? ` ${no}...` : '') : '') + ' '; });
  return b.map(([k, v]) => `[${k} "${v}"]`).join('\n') + '\n\n' + s.replace(/\.\.\. (\d+\.\.\. )/g, '... ') + R + '\n';
}
