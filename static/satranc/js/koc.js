// Koç: konumu ve hamleyi okuyup Türkçe açıklama üretir. Değerlendirme motordan gelir; buradaki kurallar "neden"i anlatır.
import { Chess } from '../vendor/chess.js';
import { beklenti } from './motor.js';
export const DEG = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const BUY = { p: 1, n: 3, b: 3.1, r: 5, q: 9, k: 100 };
const YALIN = { p: 'piyon', n: 'at', b: 'fil', r: 'kale', q: 'vezir', k: 'şah' }, BEL = { p: 'piyonu', n: 'atı', b: 'fili', r: 'kaleyi', q: 'veziri', k: 'şahı' }, YON = { p: 'piyona', n: 'ata', b: 'file', r: 'kaleye', q: 'vezire', k: 'şaha' }, ILE = { p: 'piyonla', n: 'atla', b: 'fille', r: 'kaleyle', q: 'vezirle', k: 'şahla' }, TAM = { p: 'piyonun', n: 'atın', b: 'filin', r: 'kalenin', q: 'vezirin', k: 'şahın' };
export const tas = { YALIN, BEL, YON, ILE, TAM };
const EK = { deki: ['', 'de', 'de', 'te', 'te', 'te', 'da', 'de', 'de'], i: ['', 'i', 'yi', 'ü', 'ü', 'i', 'yı', 'yi', 'i'], e: ['', 'e', 'ye', 'e', 'e', 'e', 'ya', 'ye', 'e'], den: ['', 'den', 'den', 'ten', 'ten', 'ten', 'dan', 'den', 'den'] };
export const da = k => `${k}’${EK.deki[k[1]]}`, daki = k => da(k) + 'ki', ya = k => `${k}’${EK.e[k[1]]}`, yi = k => `${k}’${EK.i[k[1]]}`, dan = k => `${k}’${EK.den[k[1]]}`;
const buyuk = s => /^[a-h][1-8]/.test(s) ? s : s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
const TR = { K: 'Ş', Q: 'V', R: 'K', B: 'F', N: 'A' };
export const trSan = s => s.replace(/[KQRBN]/g, m => TR[m]);
export const oyna = (c, u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
const cevirSira = fen => { const p = fen.split(' '); p[1] = p[1] === 'w' ? 'b' : 'w'; p[3] = '-'; return p.join(' '); };
const kareler = c => c.board().flat().filter(Boolean);
const diger = r => r === 'w' ? 'b' : 'w';

// UCI hattını okunur yazar: 14.Axe5 dxe5 15.Vh5
export function hatYaz(fen, pv, en = 8) {
  const c = new Chess(fen), o = []; let i = 0;
  for (const u of (pv || []).slice(0, en)) { const n = c.moveNumber(), r = c.turn(); let m; try { m = oyna(c, u); } catch { break; } o.push((r === 'w' ? n + '.' : i === 0 ? n + '…' : '') + trSan(m.san)); i++; }
  return o.join(' ');
}
export function malzeme(c) { let w = 0, b = 0; for (const t of kareler(c)) t.color === 'w' ? w += DEG[t.type] : b += DEG[t.type]; return w - b; }
export function faz(c) {
  let agir = 0, yerinde = 0; for (const t of kareler(c)) { if (t.type !== 'p' && t.type !== 'k') agir += DEG[t.type]; const y = t.square[1]; if ('nb'.includes(t.type) && y === (t.color === 'w' ? '1' : '8')) yerinde++; if (t.type === 'q' && t.square === (t.color === 'w' ? 'd1' : 'd8')) yerinde += .5; }
  if (agir <= 26) return 'son'; if (c.moveNumber() <= 14 && yerinde >= 3) return 'acilis'; return c.moveNumber() <= 8 ? 'acilis' : 'orta';
}
export const FAZ = { acilis: 'Açılış', orta: 'Oyun ortası', son: 'Oyun sonu' };

// Bir karedeki alışverişin sırası gelen taraf için kazancı (açmazları hesaba katar)
function alis(c, kare, d = 0) {
  if (d > 7) return 0; let en = null; for (const m of c.moves({ verbose: true })) if (m.to === kare && m.captured && (!en || BUY[m.piece] < BUY[en.piece])) en = m; if (!en) return 0;
  c.move(en); const v = DEG[en.captured] + (en.promotion ? DEG[en.promotion] - 1 : 0) - Math.max(0, alis(c, kare, d + 1)); c.undo(); return v;
}
// r renginin kaybedilebilir taşları
export function asili(fen, r) {
  let c; try { c = new Chess(fen.split(' ')[1] === r ? cevirSira(fen) : fen); } catch { return []; }
  const hed = new Set(c.moves({ verbose: true }).filter(m => m.captured).map(m => m.to)), o = [];
  for (const k of hed) { const v = alis(c, k); if (v > 0) { const t = c.get(k); if (t && t.type !== 'k') o.push({ kare: k, tip: t.type, v }); } }
  return o.sort((a, b) => b.v - a.v);
}
const HAT = 'abcdefgh', D8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
const kay = (k, dx, dy) => { const x = HAT.indexOf(k[0]) + dx, y = +k[1] + dy; return x >= 0 && x < 8 && y > 0 && y < 9 ? HAT[x] + y : null; };
function isin(c, k, tip) { // [önündeki, arkasındaki]
  const o = []; for (const [dx, dy] of D8) { const cap = dx && dy; if (tip === 'b' && !cap || tip === 'r' && cap) continue; const g = []; let s = k; while ((s = kay(s, dx, dy)) && g.length < 2) { const t = c.get(s); if (t) g.push({ ...t, kare: s }); } if (g.length === 2) o.push(g); } return o;
}
function mat1(fen) { let c; try { c = new Chess(fen); } catch { return null; } for (const m of c.moves({ verbose: true })) { if (m.captured === 'k') return null; if (!m.san.includes('#')) continue; return m; } return null; }

// Hamlenin taktik ve konumsal motifleri
export function motif(fen, uci) {
  const c = new Chess(fen), ben = c.turn(), o = diger(ben), once = new Chess(fen), m = oyna(c, uci), son = c.fen(), r = [], ek = (tip, metin, ag = 5) => r.push({ tip, metin, ag });
  const tip = m.promotion || m.piece, k = m.to, dus = kareler(c).filter(t => t.color === o);
  if (c.isCheckmate()) { ek('mat', 'Mat ediyor.', 100); return { m, son, l: r }; }
  if (c.isStalemate()) { ek('pat', 'Pat: oyun berabere biter.', 90); return { m, son, l: r }; }
  // çatal
  const hed = dus.filter(t => t.square !== k && c.attackers(t.square, ben).includes(k)).filter(t => t.type === 'k' || BUY[t.type] > BUY[tip] + .5 || (!c.attackers(t.square, o).length && t.type !== 'p')), guv = !alisVar(son, k);
  if (hed.length > 1 && guv) ek('catal', `${buyuk(YALIN[tip])} ${da(k)} çatal atıyor: aynı anda ${hed.map(t => `${daki(t.square)} ${YON[t.type]}`).join(' ve ')} saldırıyor.`, 60);
  // açarak saldırı
  if (m.piece !== 'k' || Math.abs(HAT.indexOf(m.from[0]) - HAT.indexOf(k[0])) < 2) for (const t of dus) {
    const e = once.get(t.square)?.color === o ? once.attackers(t.square, ben) : [], y = c.attackers(t.square, ben).filter(s => s !== k && !e.includes(s) && 'brq'.includes(c.get(s).type));
    if (y.length && (t.type === 'k' || BUY[t.type] > BUY[c.get(y[0]).type] || !c.attackers(t.square, o).length && t.type !== 'p')) { ek('acarak', t.type === 'k' ? `${buyuk(YALIN[m.piece])} çekilince ${daki(y[0])} ${TAM[c.get(y[0]).type]} önü açılıyor: ${c.attackers(t.square, ben).length > 1 ? 'çifte şah' : 'açarak şah'}.` : `${buyuk(YALIN[m.piece])} yoldan çekilince ${daki(y[0])} ${YALIN[c.get(y[0]).type]}, ${daki(t.square)} ${YON[t.type]} açarak saldırıyor.`, t.type === 'k' ? 58 : 45); break; }
  }
  // açmaz ve şiş
  if ('brq'.includes(tip) && guv) for (const [a, b] of isin(c, k, tip)) {
    if (a.color !== o || b.color !== o) continue;
    if (BUY[b.type] > BUY[a.type] && a.type !== 'p' && (b.type === 'k' || BUY[b.type] > BUY[tip])) ek('acmaz', b.type === 'k' ? `${buyuk(daki(a.kare))} ${BEL[a.type]} şaha karşı açmaza alıyor; o taş yerinden oynayamaz.` : `${buyuk(daki(a.kare))} ${BEL[a.type]} ${daki(b.kare)} ${YON[b.type]} karşı açmaza alıyor; oynarsa arkasındaki düşer.`, 35);
    else if ((a.type === 'k' || a.type === 'q' && tip !== 'q') && BUY[b.type] >= 3) ek('sis', `Şiş: ${daki(a.kare)} ${YALIN[a.type]} çekilince arkasındaki ${daki(b.kare)} ${YALIN[b.type]} düşüyor.`, 50);
  }
  if (m.captured) { const v = alis(new Chess(fen), k); ek('alis', v >= 1 ? `${buyuk(daki(k))} ${BEL[m.captured]} alıyor${v >= DEG[m.captured] ? '' : ' ve alışverişten kârlı çıkıyor'}.` : v === 0 || DEG[m.captured] >= DEG[m.piece] ? `${buyuk(daki(k))} ${BEL[m.captured]} değişiyor.` : `${buyuk(YALIN[m.piece])} fedası: ${daki(k)} ${BEL[m.captured]} alıp savunmayı bozuyor.`, v >= 1 ? 40 : 18);
    const sav = dus.filter(t => t.square !== k && t.type !== 'k' && once.get(t.square) && once.attackers(t.square, o).includes(k) && c.attackers(t.square, ben).length && !c.attackers(t.square, o).length); if (sav.length) ek('savunucu', `Aldığı taş ${daki(sav[0].square)} ${BEL[sav[0].type]} koruyordu; savunmacı kalkınca o da asılı kalıyor.`, 44); }
  else if (!guv && 'nbrq'.includes(m.piece) && alis(new Chess(son), k) >= 2) ek('feda', `${buyuk(YALIN[m.piece])} ${da(k)} alınabilir: bu bir feda.`, 30);
  if (m.promotion) ek('terfi', m.promotion === 'q' ? 'Piyon vezir çıkıyor.' : `Eksik terfi: vezir yerine ${YALIN[m.promotion]} çıkmak burada daha iyi.`, 55);
  if (c.inCheck()) ek('sah', 'Şah çekerek rakibi yanıt vermeye zorluyor.', 20);
  else { const y = mat1(cevirSira(son)); if (y) ek('matTehdidi', `${trSan(y.san)} ile mat tehdit ediyor.`, 52); }
  // yeni tehdit edilen taşlar
  if (hed.length === 1 && hed[0].type !== 'k' && guv) ek('saldiri', `${buyuk(daki(hed[0].square))} ${YON[hed[0].type]} saldırıyor.`, 25);
  // korunma
  const ao = asili(fen, ben), as = asili(son, ben), kur = ao.filter(x => (x.kare === m.from ? !as.some(y => y.kare === k) : !as.some(y => y.kare === x.kare)));
  if (kur.length && !m.captured) ek('koru', kur[0].kare === m.from ? `Saldırı altındaki ${BEL[m.piece]} güvene alıyor.` : `Tehdit altındaki ${daki(kur[0].kare)} ${BEL[kur[0].tip]} koruyor.`, 32);
  // konumsal
  const f = faz(once), ey = ben === 'w' ? '1' : '8', yed = ben === 'w' ? '7' : '2', x = k[0], pw = (h, rr) => kareler(c).filter(t => t.type === 'p' && t.color === rr && t.square[0] === h);
  if (m.isKingsideCastle?.() || m.isQueensideCastle?.()) ek('rok', 'Rok atarak şahı güvene alıyor, kaleyi de oyuna sokuyor.', 30);
  if (f === 'acilis' && 'nb'.includes(m.piece) && m.from[1] === ey) ek('gelisim', `${buyuk(BEL[m.piece])} geliştiriyor${'c3f3c6f6'.includes(k) && m.piece === 'n' ? ' ve merkezi denetliyor' : ''}.`, 14);
  if (m.piece === 'p' && ['d4', 'e4', 'd5', 'e5'].includes(k) && f !== 'son') ek('merkez', 'Merkezde yer kazanıyor.', 13);
  if (m.piece === 'r') { if (!pw(x, ben).length) ek('hat', pw(x, o).length ? `Kaleyi yarı açık ${x} hattına koyuyor; ${pw(x, o)[0].square} piyonu hedef.` : `Kaleyi açık ${x} hattına yerleştiriyor.`, 16); if (k[1] === yed) ek('yedi', `Kale ${yed}. yataya giriyor: piyonlara saldırır, şahı hapseder.`, 24); }
  if (m.piece === 'n' && f !== 'acilis' && (ben === 'w' ? +k[1] >= 5 : +k[1] <= 4) && c.attackers(k, ben).some(s => c.get(s).type === 'p')) { const kom = [kay(k, -1, 0), kay(k, 1, 0)].filter(Boolean).map(s => s[0]); if (!kareler(c).some(t => t.type === 'p' && t.color === o && kom.includes(t.square[0]) && (ben === 'w' ? +t.square[1] > +k[1] : +t.square[1] < +k[1]))) ek('karakol', `At ${da(k)} ileri karakola yerleşiyor; rakip piyonla kovamaz.`, 24); }
  if (m.piece === 'p') { if (gecer(c, k, ben)) ek('gecer', gecer(once, m.from, ben) ? 'Geçer piyonu ilerletiyor.' : 'Geçer piyon yaratıyor.', 26); }
  // rakip şahın kaçış kareleri
  if (!c.inCheck()) { const kc = x => { try { return new Chess(x).moves({ verbose: true }).filter(y => y.piece === 'k').length; } catch { return 9; } }, e0 = kc(cevirSira(fen)), e1 = kc(son); if (e1 < e0 && e1 <= 2) ek('kafes', e1 ? `Rakip şahın gidebileceği kare sayısını ${e0} iken ${e1} yapıyor; kafes daralıyor.` : 'Rakip şahın bütün kaçış karelerini kapatıyor; artık bir şah mat olabilir.', 27); }
  if (m.piece === 'k' && f === 'son' && !r.some(x => x.tip === 'kafes')) ek('sahAktif', 'Oyun sonunda şah güçlü bir taştır; onu oyuna yaklaştırıyor.', 14);
  r.sort((a, b) => b.ag - a.ag); return { m, son, l: r };
}
const alisVar = (fen, k) => { const c = new Chess(fen); return alis(c, k) > 0; };
export function gecer(c, k, r) { const x = HAT.indexOf(k[0]), y = +k[1]; return !kareler(c).some(t => t.type === 'p' && t.color !== r && Math.abs(HAT.indexOf(t.square[0]) - x) < 2 && (r === 'w' ? +t.square[1] > y : +t.square[1] < y)); }

export function iyiNeden(fen, uci, en = 3) { const { l } = motif(fen, uci); return l.slice(0, en).filter((x, i) => i < 1 || x.ag >= 13).map(x => x.metin).join(' ') || 'Taşını daha etkin bir kareye koyuyor.'; }

// Hattın sonunda ilk oynayanın malzeme kazancı
export function hatKazanci(fen, pv, en = 9) {
  const c = new Chess(fen), r = c.turn(), b = malzeme(c); let son = b, i = 0; const l = pv.slice(0, en);
  for (const u of l) { let m; try { m = oyna(c, u); } catch { break; } i++; if (c.isCheckmate()) break; const s = l[i], al = s ? !!c.get(s.slice(2, 4)) : !!m.captured; if (!al && !c.inCheck()) son = malzeme(c); }
  return (son - b) * (r === 'w' ? 1 : -1);
}
const fark = v => v >= 9 ? 'vezir' : v >= 7 ? 'kale ve piyonlar' : v >= 5 ? 'kale' : v >= 4 ? 'taş ve piyon' : v >= 3 ? 'hafif taş' : v === 2 ? 'iki piyon ya da kalite' : 'piyon';

// Hamle notu. once/sonra: hamleyi yapan taraf açısından santipiyon (mat: ±10000)
export function not_(once, sonra, eniyi, ikinci) {
  const d = Math.max(0, beklenti(once) - beklenti(sonra));
  if (eniyi) return { d: 0, ad: ikinci !== null && beklenti(once) - beklenti(ikinci) >= 14 ? 'tek' : 'eniyi' };
  if (once > 9000 && sonra > 400) return { d, ad: sonra > 9000 ? 'iyi' : 'kusur' };
  return { d, ad: d >= 20 ? 'vahim' : d >= 10 ? 'hata' : d >= 5 ? 'kusur' : d >= 2 ? 'iyi' : 'cokiyi' };
}
export const NOT = { kitap: ['Kitap', '', 'k'], eniyi: ['En iyi hamle', '', 'e'], tek: ['Tek hamle', '!', 'e'], cokiyi: ['Çok iyi', '', 'i'], iyi: ['İyi', '', 'i'], kusur: ['Kusurlu', '?!', 'u'], hata: ['Hata', '?', 'h'], vahim: ['Vahim hata', '??', 'v'] };
export const dogruluk = d => Math.max(0, Math.min(100, 103.1668 * Math.exp(-0.04354 * d) - 3.1669));

// Kötü hamlenin nedeni. o: {fen, uci, cevap: rakibin hattı, enPv, once, sonra}
export function kotuNeden(o) {
  const c = new Chess(o.fen), ben = c.turn(), rak = diger(ben), m = oyna(c, o.uci), son = c.fen(), cv = o.cevap || [], f = faz(new Chess(o.fen));
  const mt = o.cevap?.length ? motif(son, cv[0]) : null, r0 = mt?.m, ks = cv.length ? hatKazanci(son, cv) - (m.captured ? DEG[m.captured] : 0) : 0, kb = o.enPv?.length ? hatKazanci(o.fen, o.enPv) : 0, hat = hatYaz(son, cv, 7);
  if (c.isStalemate()) return { tema: 'pat', metin: 'Rakibin oynayacak hamlesi kalmadı: pat. Kazanç yarım puana indi.' };
  if (o.sonra < -9000) return { tema: 'mat', metin: `Bundan sonra ${10000 + o.sonra} hamlede mat oluyorsun: ${hat}. Hamleyi yapmadan önce rakibin bütün şah çekişlerine bakmak bunu gösterirdi.` };
  if (o.once > 9000) { return { tema: 'kacanMat', metin: `${10000 - o.once} hamlede mat vardı: ${hatYaz(o.fen, o.enPv, 9)}.` }; }
  if (r0 && ks >= 1) {
    const kay_ = ks - 0, ne = fark(kay_);
    if (r0.captured && r0.to === m.to) return { tema: 'asili', metin: `${buyuk(YALIN[m.piece])} ${da(m.to)} yeterince korunmuyor. Rakip ${trSan(r0.san)} ile alıyor ve ${ne} kazanıyor: ${hat}.` };
    const g = mt.l.find(x => ['catal', 'acarak', 'sis', 'acmaz', 'savunucu'].includes(x.tip)); if (g) return { tema: g.tip, metin: `Rakibin yanıtı ${trSan(r0.san)}. ${g.metin} Hattın sonunda ${ne} kaybediyorsun: ${hat}.` };
    if (r0.captured) {
      const e = asili(o.fen, ben).some(x => x.kare === r0.to), kor = new Chess(o.fen).attackers(r0.to, ben).includes(m.from);
      if (kor) return { tema: 'savunmaBirak', metin: `Oynadığın ${YALIN[m.piece]} ${daki(r0.to)} ${BEL[r0.captured]} koruyordu. Yerinden ayrılınca ${trSan(r0.san)} geliyor: ${hat}.` };
      if (e) return { tema: 'tehdit', metin: `${buyuk(daki(r0.to))} ${YALIN[r0.captured]} zaten tehdit altındaydı ve bu hamle onu korumuyor. ${trSan(r0.san)} ${ne} kazandırıyor: ${hat}.` };
      return { tema: 'asili', metin: `Bu hamleden sonra ${daki(r0.to)} ${YALIN[r0.captured]} düşüyor: ${hat}. Rakip ${ne} kazanıyor.` };
    }
    return { tema: 'hesap', metin: `Rakip hemen almıyor, önce ${trSan(r0.san)} oynuyor. ${mt.l[0]?.metin || ''} Birkaç hamle sonra ${ne} kaybediliyor: ${hat}.` };
  }
  if (kb >= 1 && o.once - o.sonra > 90) { const e = motif(o.fen, o.enPv[0]); return { tema: 'kacan', alt: e.l[0]?.tip, metin: `Burada kazanç vardı: ${trSan(e.m.san)}. ${e.l[0]?.metin || ''} Sonunda ${fark(kb)} kazanılıyordu: ${hatYaz(o.fen, o.enPv, 7)}.` }; }
  // Konumsal nedenler
  const a = ozellik(new Chess(o.fen)), b = ozellik(c), y = ben, l = [];
  if (f !== 'son' && m.piece === 'k' && !(m.isKingsideCastle?.() || m.isQueensideCastle?.()) && /[KQkq]/.test(o.fen.split(' ')[2]) && new RegExp(y === 'w' ? '[KQ]' : '[kq]').test(o.fen.split(' ')[2])) l.push(['sahGuven', 'Şahı oynatarak rok hakkını yitirdin; şahın merkezde kalıyor.']);
  if (m.piece === 'p' && f !== 'son' && b[y].kalkan < a[y].kalkan) l.push(['sahGuven', 'Şahının önündeki piyonu oynatmak geri alınamaz bir zayıflık bırakıyor.']);
  if (b[y].cift.length > a[y].cift.length || b[y].izole.length > a[y].izole.length) l.push(['piyon', 'Piyon yapını bozuyor: ' + (b[y].izole.length > a[y].izole.length ? 'yalnız kalan piyonu artık başka piyon koruyamaz.' : 'üst üste binen piyonlar birbirini koruyamaz.')]);
  if (f === 'acilis' && 'qr'.includes(m.piece)) l.push(['gelisim', `Hafif taşların hâlâ yerindeyken ${BEL[m.piece]} oynatmak zaman kaybettiriyor.`]);
  if (f === 'acilis' && 'nb'.includes(m.piece) && m.from[1] !== (y === 'w' ? '1' : '8') && !m.captured) l.push(['gelisim', 'Açılışta aynı taşı ikinci kez oynamak gelişimde geri bırakıyor.']);
  if ('nbrq'.includes(m.piece)) { const h0 = hareket(o.fen, m.from, y), h1 = hareket(son, m.to, y); if (h1 + 2 < h0) l.push(['etkinlik', `${buyuk(YALIN[m.piece])} ${da(m.to)} daha az kare görüyor (${h0} yerine ${h1}); taşın edilgenleşiyor.`]); }
  if (m.captured && f === 'son') l.push(['degisim', 'Bu değişimle geçilen oyun sonu senin için daha kötü. Değişmeden önce ortaya çıkacak konumu değerlendir.']);
  const bas = l.length ? l[0][1] + ' ' : '', cvp = r0 ? `Rakibin en iyi yanıtı ${trSan(r0.san)}. ${mt.l[0]?.metin || ''} ` : '', en = o.enPv?.length ? `Bunun yerine ${hatYaz(o.fen, o.enPv, 1)}: ${iyiNeden(o.fen, o.enPv[0], 2)}` : '';
  return { tema: l.length ? l[0][0] : f === 'acilis' ? 'gelisim' : f === 'son' ? 'sonTeknik' : 'plan', metin: (bas + cvp + en).trim() };
}
function hareket(fen, k, r) { try { return new Chess(fen.split(' ')[1] === r ? fen : cevirSira(fen)).moves({ square: k }).length; } catch { return 0; } }

// Konumun yapısal özellikleri
export function ozellik(c) {
  const t = kareler(c), o = {}; const pw = (r, h) => t.filter(x => x.type === 'p' && x.color === r && x.square[0] === h);
  for (const r of ['w', 'b']) {
    const piy = t.filter(x => x.type === 'p' && x.color === r), sah = t.find(x => x.type === 'k' && x.color === r).square, ey = r === 'w' ? '1' : '8', q = diger(r), v = {};
    v.sah = sah; v.piyon = piy.length; v.izole = piy.filter(p => { const i = HAT.indexOf(p.square[0]); return !(i && pw(r, HAT[i - 1]).length) && !(i < 7 && pw(r, HAT[i + 1]).length); }).map(p => p.square);
    v.cift = [...HAT].filter(h => pw(r, h).length > 1); v.gecer = piy.filter(p => gecer(c, p.square, r)).map(p => p.square);
    v.filCifti = t.filter(x => x.type === 'b' && x.color === r).length >= 2;
    v.gelismemis = t.filter(x => 'nb'.includes(x.type) && x.color === r && x.square[1] === ey).length;
    v.rokHakki = new RegExp(r === 'w' ? '[KQ]' : '[kq]').test(c.fen().split(' ')[2]); v.rokta = 'ghabc'.includes(sah[0]) && sah[1] === ey;
    const sx = HAT.indexOf(sah[0]); v.kalkan = [sx - 1, sx, sx + 1].filter(i => i >= 0 && i < 8).filter(i => pw(r, HAT[i]).some(p => Math.abs(+p.square[1] - +sah[1]) <= 2)).length;
    v.merkez = ['d4', 'e4', 'd5', 'e5'].filter(k => c.attackers(k, r).length || c.get(k)?.color === r).length;
    // kötü fil: kendi piyonlarının çoğu filin renginde
    v.kotuFil = null; for (const f of t.filter(x => x.type === 'b' && x.color === r)) { const rk = s => (HAT.indexOf(s[0]) + +s[1]) % 2, n = piy.filter(p => rk(p.square) === rk(f.square) && 'cdef'.includes(p.square[0])).length; if (n >= 3) v.kotuFil = f.square; }
    v.acikHat = t.filter(x => 'rq'.includes(x.type) && x.color === r && x.type === 'r' && !pw('w', x.square[0]).length && !pw('b', x.square[0]).length).map(x => x.square);
    v.saldirgan = t.filter(x => x.color === q && !'pk'.includes(x.type)).filter(x => { let n = 0; for (const [dx, dy] of D8) { const s = kay(sah, dx, dy); if (s && c.attackers(s, q).includes(x.square)) n++; } return n; }).length;
    v.zayif = []; for (const h of 'cdef') for (const y of r === 'w' ? [3, 4] : [6, 5]) { const s = h + y, i = HAT.indexOf(h); const kor = [i - 1, i + 1].some(j => j >= 0 && j < 8 && pw(r, HAT[j]).some(p => r === 'w' ? +p.square[1] < y : +p.square[1] > y)); if (!kor && c.attackers(s, q).length && [i - 1, i + 1].some(j => j >= 0 && j < 8 && pw(q, HAT[j]).some(p => Math.abs(+p.square[1] - y) === 1 && (r === 'w' ? +p.square[1] > y : +p.square[1] < y)))) v.zayif.push(s); }
    o[r] = v;
  }
  o.aciklar = [...HAT].filter(h => !pw('w', h).length && !pw('b', h).length); o.malzeme = malzeme(c); o.faz = faz(c);
  const f = t.filter(x => x.type === 'b'); o.zitFil = f.length === 2 && f[0].color !== f[1].color && (HAT.indexOf(f[0].square[0]) + +f[0].square[1]) % 2 !== (HAT.indexOf(f[1].square[0]) + +f[1].square[1]) % 2;
  o.vezirVar = t.some(x => x.type === 'q'); o.tipler = { w: t.filter(x => x.color === 'w' && !'kp'.includes(x.type)).map(x => x.type).sort().join(''), b: t.filter(x => x.color === 'b' && !'kp'.includes(x.type)).map(x => x.type).sort().join('') };
  return o;
}

// Oyuncu (r) için konum okuması: [{metin, ders}] ; bölüm: acilis | strateji | orta | son
export function oku(fen, r) {
  const c = new Chess(fen), o = ozellik(c), b = o[r], q = o[diger(r)], rm = o.malzeme * (r === 'w' ? 1 : -1), A = [], S = [], M = [], E = [];
  const ek = (l, metin, ders) => l.push({ metin, ders });
  // açılış
  if (b.gelismemis) ek(A, `${b.gelismemis} hafif taşın hâlâ ilk karesinde (rakipte ${q.gelismemis}). ${b.gelismemis > q.gelismemis ? 'Gelişimde geridesin; konumu açma, taş çıkar.' : b.gelismemis < q.gelismemis ? 'Gelişimde öndesin; merkezi açmak senin işine yarar.' : 'Gelişim eşit.'}`, 's-gelisim');
  if (!b.rokta && b.rokHakki) ek(A, 'Henüz rok atmadın. Merkez açılmadan şahını güvene al.', 's-gelisim'); else if (!b.rokta && !b.rokHakki && o.faz !== 'son') ek(A, 'Rok hakkın yok; şahını elle güvenli bir kanada yürütmeyi ya da merkezi kapalı tutmayı düşün.', 'o-savunma');
  if (!q.rokta && o.faz !== 'son') ek(A, 'Rakip şah merkezde. e ve d hatlarını açan hamleler ona karşı güçlüdür.', 'o-merkezsah');
  ek(A, `Merkezin dört karesinden ${b.merkez} tanesine etki ediyorsun, rakip ${q.merkez} tanesine.`, 's-merkez');
  // strateji
  if (b.izole.length) ek(S, `Yalnız piyonun: ${b.izole.join(', ')}. Önündeki kareyi rakibe bırakma; mümkünse ilerletip değiş.`, 's-izole');
  if (q.izole.length) ek(S, `Rakibin yalnız piyonu: ${q.izole.join(', ')}. Önüne taş koy, sonra üstüne yığıl.`, 's-izole');
  if (b.cift.length) ek(S, `Çift piyonun var (${b.cift.join(', ')} hattı).`, 's-cift'); if (q.cift.length) ek(S, `Rakibin çift piyonu var (${q.cift.join(', ')} hattı); uzun vadeli hedef.`, 's-cift');
  if (b.filCifti && !q.filCifti) ek(S, 'Fil çifti sende. Konumu açan piyon değişimleri senin yararına.', 's-filcifti'); if (q.filCifti && !b.filCifti) ek(S, 'Fil çifti rakipte. Konumu kapalı tut ya da fillerden birini değiş.', 's-filcifti');
  if (b.kotuFil) ek(S, `${buyuk(daki(b.kotuFil))} filin kendi piyonlarının arkasında kalıyor. Onu piyon zincirinin dışına çıkar ya da değiş.`, 's-kotufil');
  if (q.zayif.length) ek(S, `Rakibin zayıf karesi: ${q.zayif.slice(0, 3).join(', ')}. Oraya bir at yerleştirmeyi planla.`, 's-karakol'); if (b.zayif.length) ek(S, `Senin zayıf karen: ${b.zayif.slice(0, 3).join(', ')}. Rakip taşların oraya yerleşmesine izin verme.`, 's-karakol');
  if (o.aciklar.length) ek(S, `Açık hat: ${o.aciklar.join(', ')}. ${b.acikHat.length ? (q.acikHat.length ? 'İki tarafın da kalesi hatta; ikinci kaleyi getiren öne geçer.' : 'Hat sende; kaleleri üst üste koyup 7. yataya girmeyi hedefle.') : q.acikHat.length ? 'Hattı rakip tutuyor; kaleni karşısına koyup çekiş.' : 'Kaleni oraya ilk koyan ol.'}`, 's-acikhat');
  if (Math.abs(rm) >= 1) ek(S, rm > 0 ? `Malzemede ${rm} puan öndesin. Taş değişmek (piyon değil) üstünlüğünü büyütür.` : `Malzemede ${-rm} puan geridesin. Taş değişme; piyon değiş, oyunu karıştır.`, 's-degisim');
  // oyun ortası
  if (o.faz !== 'son') {
    if (b.saldirgan >= 2) ek(M, `Şahının çevresini ${b.saldirgan} rakip taş görüyor. Her hamlede önce onun şah çekişlerini kontrol et.`, 'o-savunma');
    if (q.saldirgan >= 2) ek(M, `Rakip şahın çevresini ${q.saldirgan} taşınla görüyorsun. Saldırı için genelde üç taş gerekir; bir taş daha getir.`, 'o-saldiri');
    if (b.kalkan < 2 && b.rokta) ek(M, 'Şahının önündeki piyon kalkanı delinmiş. Vezir ve kale değişimi seni rahatlatır.', 'o-savunma'); if (q.kalkan < 2 && q.rokta) ek(M, 'Rakip şahın piyon kalkanı delik. Veziri tahtada tut.', 'o-saldiri');
    if (b.rokta && q.rokta && (b.sah[0] < 'e') !== (q.sah[0] < 'e')) ek(M, 'Ters kanatlara rok atılmış: piyon fırtınasında bir hamle bile belirleyicidir.', 'o-tersrok');
    if (!M.length) ek(M, 'Hemen bir saldırı yok. En kötü duran taşını bul ve onu iyileştir.', 's-plan');
  }
  // oyun sonu
  const son = o.tipler;
  if (o.faz === 'son') {
    if (!son.w && !son.b) ek(E, 'Şah ve piyon oyun sonu: tempo ve karşı şahlık (opozisyon) belirler. Piyon sürmeden önce hamleleri say.', 'e-opozisyon');
    else if (son.w === 'r' && son.b === 'r') ek(E, 'Kale oyun sonu. Kaleni geçer piyonun arkasına koy ve etkin tut; edilgen kale genelde kaybettirir.', b.piyon + q.piyon <= 1 ? 'e-lucena' : 'e-tarrasch');
    else if (o.zitFil && !/[rqn]/.test(son.w + son.b)) ek(E, 'Ters renkli filler: bir iki piyon fazlalığı bile çoğu kez kazanmaya yetmez.', 'e-tersfil');
    else if (son.w === 'q' && son.b === 'q') ek(E, 'Vezir oyun sonu: geçer piyonun ne kadar ilerlediği, sayısından önemlidir. Sürekli şaha dikkat et.', 'e-vezir');
    ek(E, 'Şahın oyuna katılsın: merkeze doğru yürüt.', 'e-sah');
    if (b.gecer.length) ek(E, `Geçer piyonun: ${b.gecer.join(', ')}. İlerlet, ama önce önündeki kareyi denetle.`, 'e-gecer'); if (q.gecer.length) ek(E, `Rakibin geçer piyonu: ${q.gecer.join(', ')}. Önüne bir taş koy; en iyi engelleyici attır, vezir en kötüsüdür.`, 'e-gecer');
  } else ek(E, 'Oyun sonu henüz gelmedi. Değişim yaparken kalacak piyon yapısını düşün: tek parça piyon kümesi, dağınık olandan iyidir.', 'e-gecis');
  return { acilis: A, strateji: S, orta: M, son: E, o };
}
export function degerYaz(cp, r) { // cp beyaz açısından
  const v = r === 'w' ? cp : -cp, a = Math.abs(v), kim = v > 0 ? 'sen' : 'rakip';
  if (a > 9000) return v > 0 ? `${10000 - a} hamlede mat ediyorsun` : `${10000 - a} hamlede mat tehlikesi var`;
  if (a < 35) return 'Konum dengeli'; if (a < 90) return v > 0 ? 'Biraz daha iyisin' : 'Rakip biraz daha iyi'; if (a < 200) return v > 0 ? 'Belirgin üstünsün' : 'Rakip belirgin üstün'; return v > 0 ? 'Kazanan konumdasın' : 'Rakip kazanan konumda';
}
// Tema -> okunacak ders ve öğüt
export const TEMA = {
  asili: ['Korumasız taş bırakma', 't-asili', 'Her hamleden önce sor: “Bu taş gittiği yerde kaç kez saldırıya uğruyor, kaç kez korunuyor?”'],
  tehdit: ['Rakibin tehdidini görmeme', 't-asili', 'Rakip oynadıktan sonra ilk soru: “Bu hamleyi niye yaptı, bir hamle daha oynasa ne alır?”'],
  savunmaBirak: ['Savunan taşı oynatma', 't-savunucu', 'Bir taşı oynatmadan önce neyi koruduğunu say.'],
  catal: ['Çatal', 't-catal', 'Korumasız iki taşın varsa, ikisine birden saldıran kareyi ara. Önce atların gidebileceği karelere bak.'],
  acmaz: ['Açmaz', 't-acmaz', 'Şahın ya da vezirin ile aynı hatta duran taşlarını düzenli kontrol et.'],
  sis: ['Şiş', 't-sis', 'Değerli taşlarını aynı çapraza ya da hatta dizme.'],
  acarak: ['Açarak saldırı', 't-acarak', 'Rakibin iki taşı aynı hat üstündeyse, öndeki çekildiğinde ne olacağını hesapla.'],
  savunucu: ['Savunucunun yok edilmesi', 't-savunucu', 'Tek savunucuya bağlı taşlarını bul ve ikinci bir destek ver.'],
  mat: ['Mat ağını görmeme', 't-arkayatay', 'Hamleden önce rakibin bütün şah çekişlerini bir kez tara.'],
  kacanMat: ['Matı kaçırma', 'o-hesap', 'Şahlar, alışlar, tehditler: hesaba hep bu sırayla başla.'],
  kacan: ['Kazancı kaçırma', 'o-hesap', 'Rakip hata yaptığında dur; en az iki aday hamle bulmadan oynama.'],
  hesap: ['Hesabı erken bitirme', 'o-hesap', 'Hattı, alış ve şahlar bitene kadar sürdür; sonra değerlendir.'],
  sahGuven: ['Şah güvenliği', 'o-savunma', 'Şahının önündeki piyonları gerekmedikçe oynatma.'],
  gelisim: ['Gelişim', 's-gelisim', 'İlk on hamlede her taşı bir kez oyna ve rok at.'],
  piyon: ['Piyon yapısı', 's-izole', 'Piyon hamlesi geri alınmaz. Her birinde “hangi kareyi bırakıyorum?” diye sor.'],
  etkinlik: ['Taş etkinliği', 's-plan', 'En kötü taşını bul, onun için en iyi kareyi seç.'],
  degisim: ['Yanlış değişim', 's-degisim', 'Değişmeden önce kalan taşlarla konumu gözünde kur.'],
  plan: ['Plansız hamle', 's-plan', 'Zorlayıcı bir hamle yoksa zayıflık, hat ve kötü taş üçlüsüne bak.'],
  sonTeknik: ['Oyun sonu tekniği', 'e-sah', 'Şahı etkinleştir, geçer piyonu say, acele etme.'],
  pat: ['Pat', 'e-vezir', 'Kazanırken rakibin en az bir yasal hamlesi kaldığından emin ol.']
};
