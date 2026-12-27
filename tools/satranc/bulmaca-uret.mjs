// Zor satranç bulmacası üretici.
//   STOCKFISH=/yol/stockfish SATRANC_KAYNAK=/klasör node bulmaca-uret.mjs <oyun|son> <çıktı.jsonl> <tohum> <dakika>
// "oyun": motor kendi kendine (bilerek hatalı) oynar; "son": rastgele oyunsonu konumları kurulur.
// Bir konum şu durumda bulmacadır: tek hamle kazanır (ya da tek hamle berabere kurtarır), ikinci en iyi hamle
// belirgin biçimde kötüdür ve sığ arama doğru hamleyi göremez. Her bulmaca tam ağla derin aramada doğrulanır.
// Gerekenler: npm i stockfish@19 chess.js@1 ; açılış listesi: lichess-org/chess-openings (*.tsv)
import { spawn } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const KOK = process.env.SATRANC_KAYNAK || process.cwd();
const { Chess } = await import(createRequire(KOK + '/x.js').resolve('chess.js'));
const [, , kip, cikti, tohum = '1', dakika = '60'] = process.argv;
let s = (+tohum * 2654435761) >>> 0 || 1;
const rnd = () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
const sec = a => a[Math.floor(rnd() * a.length)];

class Motor {
  constructor(js, hash) {
    this.p = js.endsWith('.js') ? spawn('node', [js]) : spawn(js); this.buf = ''; this.cb = null;
    this.p.stdout.on('data', d => { this.buf += d; let i; while ((i = this.buf.indexOf('\n')) >= 0) { const l = this.buf.slice(0, i).trim(); this.buf = this.buf.slice(i + 1); this.cb && this.cb(l); } });
    this.yaz('uci'); this.yaz('setoption name Hash value ' + hash);
  }
  yaz(x) { this.p.stdin.write(x + '\n'); }
  ara(fen, nodes, mpv = 2) {
    return new Promise(ok => {
      const der = {}; let nodesTop = 0;
      this.cb = l => {
        if (l.startsWith('info') && l.includes(' pv ') && !/bound/.test(l)) {
          const g = k => { const m = l.match(new RegExp(' ' + k + ' (-?\\d+)')); return m ? +m[1] : null; };
          const mate = g('mate'), d = g('depth'), m = g('multipv') || 1;
          (der[d] ||= {})[m] = { sc: mate !== null ? (mate > 0 ? 100000 - mate : -100000 - mate) : g('cp'), mate, pv: l.split(' pv ')[1].split(' '), n: g('nodes') };
          nodesTop = g('nodes');
        } else if (l.startsWith('bestmove')) {
          this.cb = null; const ds = Object.keys(der).map(Number).sort((a, b) => a - b).filter(d => der[d][1]);
          let son = ds[ds.length - 1]; while (son > 1 && mpv > 1 && !der[son][2] && ds.includes(son - 1)) son--;
          const r = der[son]; if (!r) return ok(null);
          const best = r[1].pv[0]; let cd = son; for (const d of [...ds].reverse()) { if (d > son) continue; if (der[d][1].pv[0] !== best) break; cd = d; }
          ok({ l: r, best, d: son, cd, cn: der[cd][1].n, n: nodesTop, ilk: Math.max(...ds.filter(d => d <= 6).map(d => der[d][1].sc)), ilkH: ds.filter(d => d <= 6).slice(-1).map(d => der[d][1].pv[0])[0], sig: ds.filter(d => d <= 6 && der[d][1].pv[0] === best).length });
        }
      };
      if (mpv !== this.m) this.yaz('setoption name MultiPV value ' + (this.m = mpv)); this.yaz('position fen ' + fen); this.yaz('go nodes ' + nodes);
    });
  }
  yeni() { this.yaz('ucinewgame'); }
}
// Tarama ve ilk doğrulama yerel Stockfish ile (hızlı), son doğrulama sitedeki motorun aynısı olan Stockfish 19 tam ağ ile.
const YEREL = process.env.STOCKFISH || 'stockfish';
const hizli = new Motor(YEREL, 32), guclu = new Motor(YEREL, 128), denetci = new Motor(KOK + '/sf/package/bin/stockfish-19-single.js', 64);

const oyna = (c, u) => c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
function tur(r, son) {              // k: kazanç, b: berabere kurtarma, null: bulmaca değil
  const a = r.l[1].sc, b = r.l[2] ? r.l[2].sc : -99999;
  if (!r.l[2]) return null;
  if (son) { if (a >= 350 && b <= 70) return 'k'; if (Math.abs(a) <= 20 && b <= -350) return 'b'; return null; }
  if (a > 90000 && b <= 450) return 'k';
  if (a >= 180 && b <= 125 && a - b >= 120) return 'k';
  if (a >= 450 && b <= 170) return 'k';
  if (a <= 60 && a >= -40 && b <= -240) return 'b';
  return null;
}
async function dene(fen, son, ek) {
  guclu.yeni(); let r = await guclu.ara(fen, 300000); if (!r) return null; const { cd, cn } = r;
  const t = tur(r, son); if (!t) return null; const kolay = r.cd < 5 || r.cn < 600;
  const c0 = new Chess(fen), m0 = oyna(c0, r.best);
  if (c0.isGameOver()) return null;
  if (kolay && (m0.captured || c0.inCheck() || m0.promotion)) return null;
  // düz geri alma ve bedava taş alma zor değildir
  if (m0.captured && ek && ek.to === m0.to) return null;
  const coz = [r.best], c = new Chess(fen); oyna(c, r.best);
  let mat = r.l[1].mate, n = 1;
  while (n < 10 && !c.isGameOver()) {
    const o = await guclu.ara(c.fen(), 80000, 1); if (!o) break;
    const u = o.best; const d = new Chess(c.fen()); oyna(d, u); if (d.isGameOver()) break;
    if (d.moves().length < 2) { const x = await guclu.ara(d.fen(), 1000, 1); if (!x) break; coz.push(u, x.best); oyna(d, x.best); c.load(d.fen()); n++; continue; }
    const y = await guclu.ara(d.fen(), 150000); if (!y) break;
    const a = y.l[1].sc, b = y.l[2] ? y.l[2].sc : -99999;
    const tek = t === 'k' ? (a >= 180 && ((b <= 125 && a - b >= 120) || (a > 90000 && b < 90000 && y.l[1].mate <= 6) )) : (a >= -40 && b <= -240);
    if (!tek) break;
    coz.push(u, y.best); oyna(d, y.best); c.load(d.fen()); n++;
  }
  while (n > 1) { // sondaki zorunlu hamleleri at
    const e = new Chess(fen); for (const u of coz.slice(0, -1)) oyna(e, u);
    if (e.moves().length < 2) { coz.splice(-2); n--; } else break;
  }
  if (n < (kolay ? 4 : 3) && cn < 8000) return null;                 // kısa ve çabuk görülen: yeterince zor değil
  r = await guclu.ara(fen, 2000000); if (!r || tur(r, son) !== t || r.best !== m0.lan) return null; mat = r.l[1].mate;
  const s19 = await denetci.ara(fen, 800000); if (!s19 || s19.best !== r.best || tur(s19, son) !== t) return null;
  return { fen, coz, t, mat, a: r.l[1].sc, b: r.l[2].sc, cd, cn, n, son, pv: r.l[1].pv.slice(0, 14), kotu: r.l[2].pv.slice(0, 6) };
}
const bitis = Date.now() + dakika * 60000; let say = 0;
const yaz = b => { appendFileSync(cikti, JSON.stringify(b) + '\n'); say++; };

if (kip === 'oyun') {
  const acilis = 'abcde'.split('').flatMap(h => readFileSync(KOK + '/acilis/' + h + '.tsv', 'utf8').trim().split('\n').slice(1).map(l => l.split('\t')[2]));
  while (Date.now() < bitis) {
    const c = new Chess(); c.loadPgn(sec(acilis)); let ply = c.history().length, sonH = null; c.load(c.fen()); hizli.yeni();
    let bekle = 0, kotu = 0, onceki = 0;
    while (!c.isGameOver() && ply < 170 && Date.now() < bitis) {
      let r = await hizli.ara(c.fen(), 5000, 1); if (!r) break; // kaba tarama
      const a = r.l[1].sc, once = -onceki; onceki = a; // once: rakip son hamlesini yapmadan önceki değer
      if (Math.abs(a) > 500) { if (++kotu > 5) break; } else kotu = 0;
      if (bekle > 0) bekle--;
      else if (ply > 14 && r.sig <= 5 && ((a >= 90 && once <= 130) || (Math.abs(a) <= 110 && once <= -150) || (a - r.ilk >= 80 && a >= 120 && r.ilkH !== r.best))) {
        const q = await hizli.ara(c.fen(), 60000, 2); if (q?.l[2]) { const x = q.l[1].sc, y = q.l[2].sc; if ((x >= 140 && y <= 150 && x - y >= 70) || (Math.abs(x) <= 80 && y <= -170)) { const p = await dene(c.fen(), false, sonH); if (p) { yaz(p); bekle = 6; } } }
      }
      // Hamleyi çoğunlukla çok sığ bir arama seçer: hatası ancak derin hesapla cezalandırılabilir.
      const z = rnd(); let u = r.best;
      if (z < .55) { const q = await hizli.ara(c.fen(), 40 + Math.floor(rnd() * 400), 3); const k = rnd() < .65 ? 1 : rnd() < .6 ? 2 : 3; u = (q && q.l[k] || r.l[1]).pv[0]; }
      sonH = oyna(c, u); ply++;
    }
  }
} else {
  const M = ['P/p', 'PP/p', 'PP/pp', 'PPP/pp', 'PPP/ppp', 'RP/r', 'RPP/r', 'RPP/rp', 'RP/rp', 'BP/n', 'NP/b', 'BPP/bp', 'NPP/np', 'NPP/bp', 'QP/q', 'R/bp', 'RP/bpp', 'Q/rp', 'QP/rpp', 'R/pp', 'R/ppp', 'N/pp', 'B/pp', 'BP/pp', 'NP/pp', 'BN/p', 'BPP/npp', 'RPP/rpp', 'PPPP/ppp', 'RB/r', 'RN/rp', 'Q/pp', 'BB/n', 'QPP/qp', 'NN/p', 'RPPP/rpp', 'BPPP/bpp', 'NPPP/npp'];
  const kare = () => Math.floor(rnd() * 64);
  while (Date.now() < bitis) {
    const [W, B] = sec(M).split('/'), tah = Array(64).fill(null);
    const koy = t => { for (let i = 0; i < 40; i++) { const k = kare(), y = k >> 3; if (tah[k]) continue; if (/p/i.test(t) && (y === 0 || y === 7)) continue; if (t === 'P' && y === 1 && rnd() < .7) continue; tah[k] = t; return; } };
    ['K', 'k', ...W, ...B].forEach(koy);
    let f = ''; for (let y = 0; y < 8; y++) { let b = 0; for (let x = 0; x < 8; x++) { const t = tah[y * 8 + x]; if (t) { if (b) f += b; b = 0; f += t; } else b++; } if (b) f += b; if (y < 7) f += '/'; }
    const fen = f + ' ' + (rnd() < .7 ? 'w' : 'b') + ' - - 0 1'; let c;
    try { c = new Chess(fen); if (c.isGameOver() || c.inCheck()) continue; const g = new Chess(fen.replace(/ [wb] /, m => m === ' w ' ? ' b ' : ' w '), { skipValidation: true }); if (g.inCheck()) continue; } catch { continue; }
    let r = await hizli.ara(fen, 3000); if (!r || !r.l[2]) continue; { const a = r.l[1].sc, b = r.l[2].sc; if (!((a >= 120 && b <= 200) || (Math.abs(a) <= 120 && b <= -120))) continue; } r = await hizli.ara(fen, 20000); if (!r || !r.l[2]) continue;
    const a = r.l[1].sc, b = r.l[2].sc;
    if (!((a >= 250 && b <= 120) || (Math.abs(a) <= 60 && b <= -250))) continue;
    if (rnd() < .5 && r.sig > 5) continue;
    const p = await dene(fen, true, null); if (p && p.n >= 2) yaz(p);
  }
}
console.log('bitti', say); process.exit(0);
