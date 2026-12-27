// Satranç tahtası: sürükle, dokun, ok çiz, klavye.
const NS = 'http://www.w3.org/2000/svg', svg = (t, o = {}) => { const e = document.createElementNS(NS, t); for (const k in o) e.setAttribute(k, o[k]); return e; };
const SPR = new URL('../taslar.svg', import.meta.url).href;
export const AD = { p: 'piyon', n: 'at', b: 'fil', r: 'kale', q: 'vezir', k: 'şah' };
const HARF = 'abcdefgh';
let spr = null;
export const taslariYukle = () => spr ||= fetch(SPR).then(r => r.text()).then(t => { const d = document.createElement('div'); d.hidden = true; d.innerHTML = t.slice(t.indexOf('<svg')); d.firstElementChild.style.display = 'none'; document.body.append(d.firstElementChild); });
export const tasSvg = (r, t) => `<svg viewBox="0 0 40 40" aria-hidden="true"><use href="#${r}${t}"/></svg>`;

export class Tahta {
  constructor(kok, o = {}) {
    this.o = o; this.yon = o.yon || 'w'; this.t = new Map(); this.sec = null; this.imlec = null; this.isaret = {}; this.hedef = [];
    kok.classList.add('tahta'); kok.innerHTML = ''; this.kok = kok;
    this.zemin = svg('svg', { viewBox: '0 0 8 8', class: 'zemin', 'aria-hidden': 'true' }); this.ust = document.createElement('div'); this.ust.className = 'taslar';
    this.oklar = svg('svg', { viewBox: '0 0 8 8', class: 'oklar', 'aria-hidden': 'true' });
    kok.append(this.zemin, this.ust, this.oklar);
    if (!o.durgun) {
      kok.tabIndex = 0; kok.setAttribute('role', 'application'); kok.setAttribute('aria-label', 'Satranç tahtası. Ok tuşlarıyla kare seç, Enter ile taşı al ve bırak.');
      this.ses = document.createElement('div'); this.ses.className = 'gizli'; this.ses.setAttribute('aria-live', 'polite'); kok.append(this.ses);
      kok.addEventListener('pointerdown', e => this.bas(e)); kok.addEventListener('pointermove', e => this.sur(e)); kok.addEventListener('pointerup', e => this.birak(e)); kok.addEventListener('pointercancel', () => this.vazgec());
      kok.addEventListener('contextmenu', e => e.preventDefault()); kok.addEventListener('keydown', e => this.tus(e));
    } else { kok.setAttribute('role', 'img'); kok.setAttribute('aria-label', 'Satranç diyagramı'); }
    this.ciz();
  }
  xy(k) { const x = HARF.indexOf(k[0]), y = +k[1] - 1; return this.yon === 'w' ? [x, 7 - y] : [7 - x, y]; }
  kare(e) { const r = this.kok.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * 8), y = Math.floor((e.clientY - r.top) / r.height * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return null; return this.yon === 'w' ? HARF[x] + (8 - y) : HARF[7 - x] + (y + 1); }
  cevir(y) { this.yon = y || (this.yon === 'w' ? 'b' : 'w'); this.t.forEach(p => this.yer(p)); this.ciz(); this.okCiz(this._ok || []); }
  yer(p) { const [x, y] = this.xy(p.k); p.e.style.transform = `translate(${x * 100}%,${y * 100}%)`; }
  kur(fen, canli = true) {
    this.fen = fen; const yeni = new Map(); fen.split(' ')[0].split('/').forEach((s, i) => { let x = 0; for (const c of s) if (+c) x += +c; else yeni.set(HARF[x++] + (8 - i), (c < 'a' ? 'w' : 'b') + c.toLowerCase()); });
    const bos = [], ekle = [];
    this.t.forEach((p, k) => { if (yeni.get(k) !== p.tip) bos.push(p); }); yeni.forEach((tip, k) => { if (this.t.get(k)?.tip !== tip) ekle.push([k, tip]); });
    bos.forEach(p => this.t.delete(p.k));
    this.ust.classList.toggle('ani', !canli);
    for (const [k, tip] of ekle) {
      let i = -1, en = 99; bos.forEach((p, j) => { if (p.tip === tip) { const d = Math.abs(p.k.charCodeAt(0) - k.charCodeAt(0)) + Math.abs(p.k[1] - k[1]); if (d < en) { en = d; i = j; } } });
      let p; if (i >= 0) p = bos.splice(i, 1)[0]; else { const e = document.createElement('i'); e.className = 'tas'; e.innerHTML = tasSvg(tip[0], tip[1]); this.ust.append(e); p = { e, tip }; }
      p.k = k; this.yer(p); this.t.set(k, p);
    }
    bos.forEach(p => p.e.remove()); this.sec = null; this.hedef = []; this.ciz();
    if (this.o.durgun) this.kok.setAttribute('aria-label', 'Satranç diyagramı: ' + fen.split(' ').slice(0, 2).join(' '));
  }
  isaretle(o) { this.isaret = o; this.ciz(); }
  ciz() {
    const z = this.zemin; z.innerHTML = ''; z.append(svg('rect', { width: 8, height: 8, class: 'acik' })); let d = '';
    for (let i = 0; i < 64; i++) if ((i + (i >> 3)) % 2) d += `M${i % 8} ${i >> 3}h1v1h-1z`; z.append(svg('path', { d, class: 'koyu' }));
    const kr = (k, c) => { if (!k) return; const [x, y] = this.xy(k); z.append(svg('rect', { x, y, width: 1, height: 1, class: c })); };
    (this.isaret.son || []).forEach(k => kr(k, 'son')); (this.isaret.kotu || []).forEach(k => kr(k, 'kotu')); (this.isaret.iyi || []).forEach(k => kr(k, 'iyi')); (this.isaret.vurgu || []).forEach(k => kr(k, 'vurgu')); kr(this.isaret.sah, 'sahta'); kr(this.sec, 'secili');
    this.hedef.forEach(k => { const [x, y] = this.xy(k); z.append(this.t.has(k) ? svg('circle', { cx: x + .5, cy: y + .5, r: .44, class: 'al' }) : svg('circle', { cx: x + .5, cy: y + .5, r: .15, class: 'git' })); });
    if (this.imlec) { const [x, y] = this.xy(this.imlec); z.append(svg('rect', { x: x + .04, y: y + .04, width: .92, height: .92, class: 'imlec' })); }
    if (!this.o.cipl) for (let i = 0; i < 8; i++) {
      const a = svg('text', { x: i + .95, y: 7.95, class: 'kor ' + (i % 2 ? 'k1' : 'k2'), 'text-anchor': 'end' }); a.textContent = this.yon === 'w' ? HARF[i] : HARF[7 - i];
      const b = svg('text', { x: .05, y: i + .22, class: 'kor ' + (i % 2 ? 'k2' : 'k1') }); b.textContent = this.yon === 'w' ? 8 - i : i + 1; z.append(a, b);
    }
  }
  okCiz(l) { // [{a,b,r}] r: en|tehdit|soluk|sen ; b yoksa daire
    this._ok = l; const s = this.oklar; s.innerHTML = '';
    for (const o of l) {
      const [x1, y1] = this.xy(o.a).map(v => v + .5); if (!o.b) { s.append(svg('circle', { cx: x1, cy: y1, r: .44, class: 'ok-d ' + o.r })); continue; }
      const [x2, y2] = this.xy(o.b).map(v => v + .5), L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L, w = .09, h = .21, g = .36, bx = x2 - u * .08, by = y2 - v * .08, kx = bx - u * g, ky = by - v * g, sx = x1 + u * .3, sy = y1 + v * .3;
      s.append(svg('path', { class: 'ok ' + o.r, d: `M${sx - v * w} ${sy + u * w}L${kx - v * w} ${ky + u * w}L${kx - v * h} ${ky + u * h}L${bx} ${by}L${kx + v * h} ${ky - u * h}L${kx + v * w} ${ky - u * w}L${sx + v * w} ${sy - u * w}Z` }));
    }
  }
  secilir(k) { const p = this.t.get(k); return p && this.o.hedefler && this.o.oynar?.(p.tip[0]); }
  sec_(k) { this.sec = k; this.hedef = k ? this.o.hedefler(k) : []; this.ciz(); }
  bas(e) {
    const k = this.kare(e); if (!k) return;
    if (e.button === 2) { this.cizB = k; return; }
    if (e.button) return; this.imlec = null; if (this.kulOk?.length) { this.kulOk = []; this.okCiz((this._ok || []).filter(o => o.r !== 'sen')); }
    if (this.sec && this.hedef.includes(k)) { const a = this.sec; this.sec_(null); this.oyna(a, k); return; }
    if (this.secilir(k)) { const ayni = this.sec === k; this.sec_(k); this.tut = { k, ayni, p: this.t.get(k), x: e.clientX, y: e.clientY, git: false }; this.kok.setPointerCapture(e.pointerId); e.preventDefault(); } else if (this.sec) this.sec_(null);
  }
  sur(e) {
    const s = this.tut; if (!s) return; if (!s.git && Math.hypot(e.clientX - s.x, e.clientY - s.y) < 5) return;
    if (!s.git) { s.git = true; s.p.e.classList.add('tutulan'); }
    const r = this.kok.getBoundingClientRect(), b = r.width / 8; s.p.e.style.transform = `translate(${e.clientX - r.left - b / 2}px,${e.clientY - r.top - b / 2}px)`;
  }
  birak(e) {
    if (this.cizB) { const k = this.kare(e), a = this.cizB; this.cizB = null; if (k) { (this.kulOk ||= []).push({ a, b: k === a ? null : k, r: 'sen' }); this.okCiz([...(this._ok || []).filter(o => o.r !== 'sen'), ...this.kulOk]); } return; }
    const s = this.tut; if (!s) return; this.tut = null; s.p.e.classList.remove('tutulan');
    if (!s.git) { if (s.ayni) this.sec_(null); return; }
    const k = this.kare(e); if (k && k !== s.k && this.hedef.includes(k)) { this.ust.classList.add('ani'); this.sec_(null); this.oyna(s.k, k); } else { this.yer(s.p); if (k !== s.k) this.sec_(null); }
  }
  vazgec() { if (this.tut) { this.tut.p.e.classList.remove('tutulan'); this.yer(this.tut.p); this.tut = null; } this.cizB = null; }
  async oyna(a, b) {
    const p = this.t.get(a); let t; if (p?.tip[1] === 'p' && (b[1] === '8' || b[1] === '1')) { t = await this.terfi(p.tip[0], b); if (!t) { this.yer(p); return; } }
    if (this.o.hamle?.(a, b, t) === false) { const q = this.t.get(a); q && this.yer(q); }
  }
  terfi(r, k) {
    return new Promise(ok => {
      const d = document.createElement('div'); d.className = 'terfi'; const [x, y] = this.xy(k); d.style.cssText = `left:${x * 12.5}%;${y < 4 ? 'top:0' : 'bottom:0'}`;
      for (const t of 'qnrb') { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', AD[t]); b.innerHTML = tasSvg(r, t); b.onclick = e => { e.stopPropagation(); bit(t); }; d.append(b); }
      const ort = document.createElement('div'); ort.className = 'terfi-ort'; const bit = t => { ort.remove(); d.remove(); ok(t); }; ort.onclick = () => bit(null); ort.onpointerdown = d.onpointerdown = e => e.stopPropagation();
      d.onkeydown = e => { e.stopPropagation(); if (e.key === 'Escape') bit(null); }; this.kok.append(ort, d); d.firstChild.focus();
    });
  }
  tus(e) {
    const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (D && !e.altKey && !e.ctrlKey) { const f = this.yon === 'w' ? 1 : -1; const k = this.imlec || 'e4', x = HARF.indexOf(k[0]) + D[0] * f, y = +k[1] + D[1] * f; if (x >= 0 && x < 8 && y > 0 && y < 9) this.imlec = HARF[x] + y; const p = this.t.get(this.imlec); this.ses.textContent = this.imlec + (p ? ' ' + (p.tip[0] === 'w' ? 'beyaz ' : 'siyah ') + AD[p.tip[1]] : ' boş'); this.ciz(); e.preventDefault(); e.stopPropagation(); }
    else if ((e.key === 'Enter' || e.key === ' ') && this.imlec) { const k = this.imlec; if (this.sec && this.hedef.includes(k)) { const a = this.sec; this.sec_(null); this.oyna(a, k); } else if (this.secilir(k)) this.sec_(k); else this.sec_(null); e.preventDefault(); }
    else if (e.key === 'Escape') { this.sec_(null); this.imlec = null; this.ciz(); }
  }
}
