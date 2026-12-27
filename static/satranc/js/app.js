import { $, $$, esc, kayit, bildir, acilisYukle } from './ortak.js';
import { motor, yalitim, IPLIK } from './motor.js';
import { taslariYukle } from './tahta.js';
import { kurulum, oyunSayfa, oyunBirak } from './oyun.js';
import { inceleSayfa, inceleBirak, partiler } from './inceleme.js';
import { bulmacaListe, bulmacaSayfa, bulmacaBirak, hatalarim } from './bulmaca.js';
import { dersler, dersSayfa } from './ders.js';
import { gelisim } from './gelisim.js';

const YOL = {
  '': ['#oyna', () => kurulum()], oyna: ['#oyna', () => kurulum()], koclu: ['#oyna', () => kurulum('koclu')], yalin: ['#oyna', () => kurulum('yalin')], oyun: ['#oyna', () => oyunSayfa()],
  dersler: ['#dersler', k => dersler(k)], ders: ['#dersler', id => dersSayfa(id)], bulmacalar: ['#bulmacalar', k => bulmacaListe(k)], bulmaca: ['#bulmacalar', id => bulmacaSayfa(id)],
  partiler: ['#partiler', () => partiler()], inceleme: ['#partiler', id => inceleSayfa(id)], gelisim: ['#gelisim', () => gelisim()], hatalarim: ['#gelisim', () => hatalarim()]
};
async function git() {
  const [ad, ...ek] = decodeURIComponent(location.hash.slice(1)).split('/'); oyunBirak(); inceleBirak(); bulmacaBirak();
  const [ust, ac] = YOL[ad] || YOL.oyna; $$('#ust nav a').forEach(a => a.getAttribute('href') === ust ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  scrollTo(0, 0); try { await ac(ek.join('/')); } catch (h) { console.error(h); $('#sayfa').innerHTML = `<h1>Bu sayfa açılamadı</h1><p>${esc(h.message)}</p><p><a href="#oyna">Oyna sayfasına dön</a></p>`; }
}
const DUR = { kapali: 'Motor kapalı', aciliyor: 'Motor açılıyor', kucuk: 'Küçük ağ', izin: 'Küçük ağ', iniyor: 'Tam ağ iniyor', kuruluyor: 'Tam ağ kuruluyor', tam: 'Tam güç', tamHata: 'Küçük ağ', yalitimsiz: 'Küçük ağ', hata: 'Motor hatası' };
function motorYaz() {
  const d = motor.durum, c = $('#motorc'); c.firstElementChild.className = motor.tam ? 'tam' : d === 'hata' ? 'hata' : motor.isci ? 'kucuk' : ''; c.lastElementChild.textContent = DUR[d] + (d === 'iniyor' ? ' %' + Math.round(motor.oran * 100) : '');
  const k = $('#motork'); if (k.hidden) return;
  const izin = d === 'izin' || d === 'tamHata';
  k.innerHTML = `<p><b>${esc(motor.ad)}</b></p><p>${motor.tam ? 'Stockfish’in tam sinir ağı çalışıyor. Güç sınırı, seviye ya da bilerek hata yapma ayarı yoktur.' : d === 'iniyor' || d === 'kuruluyor' ? 'Tam ağ 79 MB’tır; bir kez iner ve bu tarayıcıda saklanır. İnene kadar küçük ağ oynar: o da en iyi insanlardan güçlüdür.' : d === 'yalitimsiz' ? 'Bu tarayıcı ya da gizli pencere çok çekirdekli çalışmaya izin vermiyor. Küçük ağ tek çekirdekle oynuyor; yine de en iyi insanlardan güçlüdür.' : d === 'hata' ? 'Motor açılamadı: ' + esc(motor.hata) : d === 'tamHata' ? 'Tam ağ açılamadı (' + esc(motor.hata) + '). Küçük ağ oynuyor.' : 'Tam ağ 79 MB’tır. Mobil veri kullandığın için kendiliğinden indirilmedi.'}</p>${izin ? '<button class="dg an kc" id="tamin" type="button">Tam ağı indir (79 MB)</button>' : ''}<p class="kck">Kullanılacak çekirdek: ${IPLIK}. Motor GPLv3 lisanslıdır: <a href="https://github.com/nmrugg/stockfish.js" target="_blank" rel="noopener">kaynak kodu</a>.</p>`;
  const b = $('#tamin'); if (b) b.onclick = () => motor.tamAc();
}
motor.dinle.add(motorYaz);
$('#motorc').onclick = e => { const k = $('#motork'); k.hidden = !k.hidden; e.currentTarget.setAttribute('aria-expanded', !k.hidden); if (!motor.isci) motor.ac().catch(() => {}); motorYaz(); };
$('#sesd').setAttribute('aria-pressed', !!kayit.v.ayar.ses); $('#sesd').onclick = e => { kayit.v.ayar.ses = !kayit.v.ayar.ses; e.currentTarget.setAttribute('aria-pressed', kayit.v.ayar.ses); kayit.yaz(); };
$('#tema').onclick = () => { const r = document.documentElement, k = r.dataset.theme || (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light'), y = k === 'dark' ? 'light' : 'dark'; r.dataset.theme = y; try { localStorage.setItem('theme', y); } catch { /* */ } };
addEventListener('hashchange', git);
await yalitim(); await Promise.all([taslariYukle(), acilisYukle()]);
git(); motorYaz();
addEventListener('unhandledrejection', e => { console.error(e.reason); bildir('Beklenmeyen bir hata oldu: ' + (e.reason?.message || e.reason)); });
