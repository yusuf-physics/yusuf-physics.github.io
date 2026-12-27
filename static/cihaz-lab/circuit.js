// Devre benzetimi: düğüm gerilimleri yöntemi (MNA), Newton yinelemesi, geri Euler zaman adımı.
const E = [1, 2.2, 4.7]; const dec = (a, b) => { const o = []; for (let p = a; p <= b; p++)E.forEach(e => o.push(+(e * 10 ** p).toPrecision(2))); return o };
const two = [['a', -2, 0], ['b', 2, 0]], gate = [['a', -2, -1], ['b', -2, 1], ['q', 2, 0]];
// n ad, g grup, pin [ad,x,y], val seçenekler, u birim, w görevi, nasil bağlanışı, lim sınır
const CT = {
  bat: { n: 'Pil', g: 'Kaynak', pin: two, val: [1.5, 3, 5, 9, 12], v: 9, u: 'V', w: 'Devreye enerji verir. Sol uç artı, sağ uç eksi.', h: 'Akım artıdan çıkar, devreyi dolaşıp eksiye döner. Uçları doğrudan birleştirme.' },
  vac: { n: 'AC kaynak', g: 'Kaynak', pin: two, val: [.1, .5, 3, 6, 9, 12, 325], v: 9, u: 'V', w: '50 Hz sinüs gerilimi. Trafonun ikincil sargısı gibi düşün. Değer tepe gerilimidir.', h: 'Artı eksi yönü sürekli değişir; DC isteyen devreye önce doğrultucu gerekir.' },
  gnd: { n: 'Toprak', g: 'Kaynak', pin: [['a', 0, -1]], w: 'Devrenin 0 V kabul edilen noktası.', h: 'Bütün toprak sembolleri birbirine bağlı sayılır.' },
  vcc: { n: '+5 V hattı', g: 'Kaynak', pin: [['a', 0, 1]], w: 'Hazır 5 V besleme noktası.', h: 'Dönüşü toprak sembolüdür.' },
  res: { n: 'Direnç', g: 'Pasif', pin: two, val: dec(0, 6), v: 470, u: 'Ω', w: 'Akımı sınırlar, gerilimi böler: V = I·R.', h: 'Yönü yoktur. Üstünde harcanan güç 0,25 W’ı aşmamalı.' },
  pot: { n: 'Potansiyometre', g: 'Pasif', pin: [...two, ['w', 0, -2]], val: [1e3, 1e4, 1e5], v: 1e4, u: 'Ω', w: 'Ayarlı gerilim bölücü. Ses düğmesi budur.', h: 'Uçlar beslemeye, orta uç çıkışa bağlanır.' },
  cap: { n: 'Kondansatör', g: 'Pasif', pin: two, val: [1e-9, 1e-8, 1e-7, 1e-6, 4.7e-6, 1e-5, 2.2e-5, 4.7e-5, 1e-4, 2.2e-4, 4.7e-4, 1e-3], v: 1e-4, u: 'F', w: 'Yük depolar. Ani gerilim değişimini yumuşatır, dirençle birlikte zaman tutar (τ = R·C).', h: '1 µF ve üstü elektrolitiktir: sol uç artı. Ters bağlarsan patlar.' },
  ind: { n: 'Bobin', g: 'Pasif', pin: two, val: [1e-4, 1e-3, 1e-2, .1, 1], v: .1, u: 'H', w: 'Akımın ani değişmesine direnir. Güç çeviricilerin ve süzgeçlerin parçası.', h: 'Akımı aniden kesersen yüksek gerilim üretir; paralel diyot koy.' },
  dio: { n: 'Diyot', g: 'Yarı iletken', pin: two, w: 'Akımı tek yönde geçirir, 0,7 V düşürür.', h: 'Sol uç anot, sağ uç (çizgili) katot. Akım soldan sağa.' },
  led: { n: 'LED', g: 'Yarı iletken', pin: two, w: 'Işık veren diyot. Yaklaşık 2 V düşürür.', h: 'Mutlaka seri dirençle kullan: R = (V − 2) / 0,01. Sol uç anot.' },
  npn: { n: 'NPN transistör', g: 'Yarı iletken', pin: [['b', -2, 0], ['c', 1, -2], ['e', 1, 2]], w: 'Bazdaki küçük akım, kolektördeki yaklaşık 100 kat büyük akımı açar.', h: 'Baz dirençle sürülür; yük kolektör tarafında, emiter toprakta.' },
  pnp: { n: 'PNP transistör', g: 'Yarı iletken', pin: [['b', -2, 0], ['e', 1, -2], ['c', 1, 2]], w: 'Baz aşağı çekilince açılır. Artı tarafı anahtarlar.', h: 'Emiter artıya, yük kolektöre.' },
  nmos: { n: 'NMOS', g: 'Yarı iletken', pin: [['g', -2, 0], ['d', 1, -2], ['s', 1, 2]], w: 'Kapı gerilimi 1,5 V’u geçince savak–kaynak arası iletir. Kapıdan akım akmaz.', h: 'Kaynak toprağa. Kapıyı boşta bırakma; ne yapacağı belli olmaz.' },
  pmos: { n: 'PMOS', g: 'Yarı iletken', pin: [['g', -2, 0], ['s', 1, -2], ['d', 1, 2]], w: 'Kapı, kaynağın 1,5 V altına inince iletir. NMOS’un eşleniği.', h: 'Kaynak artıya. İkisi birlikte CMOS olur.' },
  sw: { n: 'Anahtar', g: 'Giriş', pin: two, w: 'Yolu açar ya da kapatır.', h: 'Dokununca konum değiştirir.' },
  in: { n: 'Mantık girişi', g: 'Giriş', pin: [['q', 1, 0]], lab: 1, w: '0 V ya da 5 V verir. Otomatik sınama bu girişleri kullanır.', h: 'Dokununca 0/1 değişir. Harfi (A, B…) ayarlardan seçilir.' },
  out: { n: 'Mantık çıkışı', g: 'Ölçüm', pin: [['a', -1, 0]], lab: 1, w: 'Bağlandığı noktanın 0 mı 1 mi olduğunu gösterir.', h: 'Devreyi yüklemez.' },
  vm: { n: 'Voltmetre / osiloskop', g: 'Ölçüm', pin: two, w: 'İki nokta arasındaki gerilimi zamana karşı çizer.', h: 'Ölçülecek parçaya paralel bağlanır. İç direnci 10 MΩ.' },
  am: { n: 'Ampermetre', g: 'Ölçüm', pin: two, w: 'İçinden geçen akımı ölçer.', h: 'Yola seri girer. Paralel bağlarsan kısa devre yaparsın.' },
  lamp: { n: 'Ampul', g: 'Yük', pin: two, w: '90 Ω’luk yük; 9 V’ta 100 mA çeker.', h: 'Mantık kapısı bunu süremez, transistör gerekir.' },
  mot: { n: 'DC motor', g: 'Yük', pin: two, w: 'Dönen bobin; 9 V’ta yaklaşık 200 mA çeker, akım kesilince ters gerilim üretir.', h: 'Paralel ters diyotla koru.' },
  not: { n: 'DEĞİL kapısı', g: 'Mantık', pin: [['a', -2, 0], ['q', 2, 0]], w: 'Girişi ters çevirir. İçinde 2 transistör var.', h: 'Besleme bacakları gizlidir (5 V).' },
  and: { n: 'VE kapısı', g: 'Mantık', pin: gate, w: 'İki giriş de 1 ise 1. İçinde 6 transistör.', h: 'Çıkışları birbirine bağlama.' },
  or: { n: 'VEYA kapısı', g: 'Mantık', pin: gate, w: 'Girişlerden biri 1 ise 1.', h: 'Çıkışları birbirine bağlama.' },
  nand: { n: 'VE DEĞİL (NAND)', g: 'Mantık', pin: gate, w: 'Yalnız iki giriş de 1 iken 0. Bütün mantık bundan kurulabilir. 4 transistör.', h: 'Çıkışları birbirine bağlama.' },
  nor: { n: 'VEYA DEĞİL (NOR)', g: 'Mantık', pin: gate, w: 'Yalnız iki giriş de 0 iken 1.', h: 'Çıkışları birbirine bağlama.' },
  xor: { n: 'ÖZEL VEYA (XOR)', g: 'Mantık', pin: gate, w: 'Girişler farklıysa 1. Toplama biti budur.', h: 'Çıkışları birbirine bağlama.' },
  dff: { n: 'D flip‑flop', g: 'Mantık', pin: [['d', -2, -1], ['clk', -2, 1], ['q', 2, -1], ['nq', 2, 1]], w: 'Saat 0’dan 1’e çıktığı anda D’yi yakalar ve tutar. Bir bitlik bellek.', h: 'nq, q’nun tersidir. nq’yu D’ye bağlarsan her saatte değişir.' },
  opa: { n: 'Op‑amp', g: 'Tümdevre', pin: [['n', -2, -1], ['p', -2, 1], ['o', 2, 0]], w: 'İki giriş arasındaki farkı çok büyütür. Üst giriş eksi, alt giriş artı.', h: 'Besleme gizli ±9 V. Kazancı geri besleme dirençleri belirler.' },
  t555: { n: '555 zamanlayıcı', g: 'Tümdevre', pin: [['dis', -3, -2], ['thr', -3, 0], ['trg', -3, 2], ['out', 3, 0], ['vcc', 0, -4], ['gnd', 0, 4]], w: 'Kondansatör gerilimini beslemenin 1/3 ve 2/3’ü arasında gezdirip kare dalga üretir.', h: 'thr ve trg birleşip kondansatöre gider; dis, iki direncin arasına.' },
  seg: { n: '7 parçalı gösterge', g: 'Yük', pin: [['1', -2, -3], ['2', -2, -1], ['4', -2, 1], ['8', -2, 3]], w: 'Dört bitlik sayıyı 0–F olarak gösterir. Kod çözücüsü içindedir.', h: 'Üst bacak 1’ler basamağı, alttaki 8’ler.' }
};
const VT = .02585;
const EK = { once: {}, dam: {}, son: {} }; // devre2.js yeni bileşenleri buraya ekler
class Circ {
  constructor(cs, ws, rt) { this.cs = cs; this.ws = ws; this.rt = rt || {}; this.t = 0; this.build() }
  r(c) { return this.rt[c.id] || (this.rt[c.id] = {}) }
  build() {
    const p = {}, f = k => { while (p[k] !== k) k = p[k] = p[p[k]]; return k }, u = (a, b) => { p[f(a)] = f(b) };
    p.G = 'G'; p.V = 'V'; for (const c of this.cs) for (const q of CT[c.t].pin) p[c.id + '.' + q[0]] = c.id + '.' + q[0];
    for (const w of this.ws) if (p[w[0]] && p[w[1]]) u(w[0], w[1]);
    let g = false; for (const c of this.cs) { if (c.t === 'gnd') { u(c.id + '.a', 'G'); g = true } if (c.t === 'vcc') u(c.id + '.a', 'V'); if (['in', 'out', 'not', 'and', 'or', 'nand', 'nor', 'xor', 'dff', 'opa', 'seg', 'vcc', 'cmp', 'mul', 'cnt', 'mux', 'ray'].includes(c.t)) g = true }
    if (!g) { const b = this.cs.find(c => c.t === 'bat') || this.cs.find(c => c.t === 'vac'); if (b) u(b.id + '.b', 'G') }
    const id = {}; id[f('G')] = 0; let n = 1; this.net = {}; for (const k in p) { const q = f(k); if (id[q] == null) id[q] = n++; this.net[k] = id[q] }
    this.n = n; this.v = new Float64Array(n); this.M = Array.from({ length: n }, () => new Float64Array(n + 1)); this.hasV = this.cs.some(c => c.t === 'vcc')
  }
  N(c, p) { return this.net[c.id + '.' + p] } V(c, p) { return this.v[this.N(c, p)] }
  gs(a, b, g) { const M = this.M; M[a][a] += g; M[b][b] += g; M[a][b] -= g; M[b][a] -= g }
  is(a, b, i) { const n = this.n; this.M[a][n] -= i; this.M[b][n] += i }
  gm(a, b, c, d, g) { const M = this.M; M[a][c] += g; M[a][d] -= g; M[b][c] -= g; M[b][d] += g }
  src(a, b, V, R) { this.gs(a, b, 1 / R); this.is(b, a, V / R) }
  dj(a, b, Is, nv, s, k) { return this.dj0(this.v[a] - this.v[b], Is, nv, s, k) }
  dj0(v, Is, nv, s, k) { // eklem: sınırlamalı üstel
    let o = s[k] || 0; const vc = nv * Math.log(nv / (1.414 * Is)); if (v > vc && Math.abs(v - o) > 2 * nv) { v = o > 0 ? (1 + (v - o) / nv > 0 ? o + nv * Math.log(1 + (v - o) / nv) : vc) : nv * Math.log(Math.max(v / nv, 1e-9)); this.lim = 1 } if (v < -200) v = -200; s[k] = v;
    const e = Math.exp(Math.min(v / nv, 80)), i = Is * (e - 1), g = Is * e / nv + 1e-12; return [i, g, v]
  }
  bjt(b, c, e, s, st) {
    const nb = s > 0 ? [b, e] : [e, b], nc = s > 0 ? [b, c] : [c, b], Is = 1e-14, [ie, ge, ve] = this.dj(nb[0], nb[1], Is, VT, st, 've'), [ic, gc, vc] = this.dj(nc[0], nc[1], Is, VT, st, 'vc'), bf = 120, br = 2;
    const D = (p, q, i, g, v) => { this.gs(p, q, g); this.is(p, q, i - g * v) }; D(nb[0], nb[1], ie / bf, ge / bf, ve); D(nc[0], nc[1], ic / br, gc / br, vc);
    const [C, Ee] = s > 0 ? [c, e] : [e, c]; this.gm(C, Ee, nb[0], nb[1], ge); this.gm(C, Ee, nc[0], nc[1], -gc); this.is(C, Ee, ie - ic - ge * ve + gc * vc); st.ic = ie - ic
  }
  mos(g, d, s, P, st) {
    const v = this.v, sg = P ? -1 : 1; let D = d, S = s; if (sg * (v[d] - v[s]) < 0) { D = s; S = d } const vgs = sg * (v[g] - v[S]), vds = sg * (v[D] - v[S]), vo = vgs - 1.5, k = P ? .01 : .025; let i = 0, gm = 0, gd = 1e-9;
    if (vo > 0) { if (vds < vo) { i = k * (vo * vds - vds * vds / 2); gm = k * vds; gd = k * (vo - vds) + 1e-9 } else { i = k / 2 * vo * vo * (1 + .01 * vds); gm = k * vo * (1 + .01 * vds); gd = k / 2 * vo * vo * .01 + 1e-9 } }
    this.gs(D, S, gd); this.gm(D, S, g, S, gm); this.is(D, S, sg * (i - gm * vgs - gd * vds)); st.i = (D === d ? 1 : -1) * sg * i
  }
  step(dt) {
    this.t += dt; const n = this.n, v = this.v, w = 2 * Math.PI * 50;
    for (const c of this.cs) { // mantık durumları bir önceki adımdan okunur
      const s = this.r(c), H = p => this.V(c, p) > 2.5; switch (c.t) {
        case 'not': s.o = !H('a'); break; case 'and': s.o = H('a') && H('b'); break; case 'or': s.o = H('a') || H('b'); break; case 'nand': s.o = !(H('a') && H('b')); break; case 'nor': s.o = !(H('a') || H('b')); break; case 'xor': s.o = H('a') !== H('b'); break;
        case 'dff': { const k = H('clk'); if (k && !s.k) s.o = s.dp; s.k = k; s.dp = H('d'); break }
        case 't555': { const V = this.V(c, 'vcc') - this.V(c, 'gnd'), g = this.V(c, 'gnd'); if (V > 3) { if (this.V(c, 'trg') - g < V / 3) s.o = true; else if (this.V(c, 'thr') - g > 2 * V / 3) s.o = false } else s.o = false; break }
        default: EK.once[c.t] && EK.once[c.t](this, c, s, H)
      }
    }
    let it = 0; for (; it < 80; it++) {
      for (const r of this.M) r.fill(0); this.lim = 0; for (let i = 0; i < n; i++)this.M[i][i] += 1e-9;
      if (this.hasV) this.src(this.net.V, 0, 5, .05);
      for (const c of this.cs) {
        const s = this.r(c), P = p => this.N(c, p), a = P('a'), b = P('b'); if (s.burn && !['bat', 'vac'].includes(c.t)) continue; switch (c.t) {
          case 'bat': this.src(a, b, c.v, .5); break; case 'vac': this.src(a, b, c.v * Math.sin(w * this.t), .5); break;
          case 'res': this.gs(a, b, 1 / c.v); break; case 'lamp': this.gs(a, b, 1 / 90); break; case 'vm': this.gs(a, b, 1e-7); break; case 'am': this.gs(a, b, 100); break;
          case 'pot': { const k = c.k == null ? .5 : c.k, w = P('w'); this.gs(a, w, 1 / (c.v * k + 1)); this.gs(w, b, 1 / (c.v * (1 - k) + 1)); break }
          case 'cap': { const g = c.v / dt; this.gs(a, b, g); this.is(a, b, -g * (s.v || 0)); break }
          case 'ind': case 'mot': { const Lh = c.t === 'mot' ? .02 : c.v, R = c.t === 'mot' ? 45 : .5, g = 1 / (R + Lh / dt); this.gs(a, b, g); this.is(a, b, g * Lh / dt * (s.i || 0)); break }
          case 'dio': case 'led': { const [i, g, vv] = this.dj(a, b, c.t === 'led' ? 2e-19 : 1e-12, c.t === 'led' ? .0517 : .03, s, 'vd'); this.gs(a, b, g); this.is(a, b, i - g * vv); break }
          case 'npn': this.bjt(P('b'), P('c'), P('e'), 1, s); break; case 'pnp': this.bjt(P('b'), P('c'), P('e'), -1, s); break;
          case 'nmos': case 'pmos': this.mos(P('g'), P('d'), P('s'), c.t === 'pmos', s); break;
          case 'sw': this.gs(a, b, c.on ? 100 : 1e-10); break; case 'in': this.src(P('q'), 0, c.on ? 5 : 0, 5); break; case 'out': this.gs(a, 0, 1e-7); break;
          case 'not': case 'and': case 'or': case 'nand': case 'nor': case 'xor': this.gs(a, 0, 1e-7); if (b != null) this.gs(b, 0, 1e-7); this.src(P('q'), 0, s.o ? 5 : 0, 60); break;
          case 'dff': this.src(P('q'), 0, s.o ? 5 : 0, 60); this.src(P('nq'), 0, s.o ? 0 : 5, 60); break;
          case 't555': { const G = P('gnd'), Vc = P('vcc'); this.gs(Vc, G, 1e-4); if (s.o) this.gs(P('out'), Vc, .1); else { this.gs(P('out'), G, .1); this.gs(P('dis'), G, .1) } break }
          case 'opa': { const p = P('p'), q = P('n'), o = P('o'), A = 5000, d = v[p] - v[q] + 1e-4, x = A * d / 9, th = Math.tanh(x), g = Math.max(A * (1 - th * th), A * 1e-4) / 50, f = 9 * th; this.gs(o, 0, 1 / 50); this.gm(0, o, p, q, g); this.is(0, o, f / 50 - g * d); break }
          default: EK.dam[c.t] && EK.dam[c.t](this, c, s, P, dt)
        }
      }
      // yer değişimli Gauss eleme (0 düğümü toprak)
      const M = this.M; for (let i = 1; i < n; i++) { let p = i; for (let r = i + 1; r < n; r++)if (Math.abs(M[r][i]) > Math.abs(M[p][i])) p = r; if (p !== i) { const t = M[i]; M[i] = M[p]; M[p] = t } const d = M[i][i] || 1e-12; for (let r = i + 1; r < n; r++) { const f = M[r][i] / d; if (f) for (let k = i; k <= n; k++)M[r][k] -= f * M[i][k] } }
      let mx = 0; const x = new Float64Array(n); for (let i = n - 1; i > 0; i--) { let z = M[i][n]; for (let k = i + 1; k < n; k++)z -= M[i][k] * x[k]; x[i] = z / (M[i][i] || 1e-12) }
      const damp = it > 25 ? .4 : 1; for (let i = 1; i < n; i++) { let d = x[i] - v[i]; if (!isFinite(d)) d = 0; mx = Math.max(mx, Math.abs(d)); v[i] += d * damp } if (mx < 1e-4 && !this.lim) break
    }
    this.conv = it < 80; for (const c of this.cs) this.post(c, dt)
  }
  post(c, dt) {
    const s = this.r(c), d = CT[c.t].pin.length === 2 && this.N(c, 'b') != null ? this.V(c, 'a') - this.V(c, 'b') : 0; s.u = d; let hot = 0, why = '';
    if (s.burn) { s.i = 0; s.lit = 0; return }
    switch (c.t) {
      case 'bat': s.i = (c.v - d) / .5; if (s.i > 3) { hot = 1; why = 'short' } break; case 'vac': s.i = (c.v * Math.sin(2 * Math.PI * 50 * this.t) - d) / .5; if (Math.abs(s.i) > 4) { hot = 1; why = 'short' } break;
      case 'res': s.i = d / c.v; hot = s.i * d > .4; why = `Direnç ${fmt(s.i * d)} W harcadı, sınırı 0,25 W. Değeri büyüt.`; break; case 'lamp': s.i = d / 90; s.lit = Math.min(1, Math.abs(d) / 9); break; case 'am': s.i = d * 100; hot = Math.abs(s.i) > 5; why = 'Ampermetrenin sigortası attı: paralel bağlanınca kısa devre yapar.'; break;
      case 'cap': s.i = c.v * (d - (s.v || 0)) / dt; s.v = d; hot = c.v >= 1e-6 && d < -1.5; why = 'Elektrolitik kondansatör ters bağlandı: içindeki oksit tabakası çözüldü, gaz çıkardı ve patladı.'; break;
      case 'ind': case 'mot': { const Lh = c.t === 'mot' ? .02 : c.v, R = c.t === 'mot' ? 45 : .5, g = 1 / (R + Lh / dt); s.i = g * (d + Lh / dt * (s.i || 0)); s.lit = Math.min(1, Math.abs(s.i) / .2); s.ang = (s.ang || 0) + s.i * dt * 60; break }
      case 'led': s.i = 2e-19 * (Math.exp(Math.min(d / .0517, 60)) - 1); s.lit = s.lit == null ? 0 : s.lit; { const x = Math.min(1, s.i / .012); s.lit += (x - s.lit) * Math.min(1, dt / .015) } hot = s.i > .04; why = `LED’den ${fmt(s.i * 1000)} mA geçti, sınırı 20–30 mA. Seri direnç koy ya da büyüt.`; break;
      case 'dio': s.i = 1e-12 * (Math.exp(Math.min(d / .03, 60)) - 1); hot = s.i > 1.5; why = 'Diyottan 1 A’den fazla akım geçti.'; break;
      case 'npn': case 'pnp': s.i = s.ic; hot = Math.abs(s.ic) > .8; why = 'Transistörün kolektör akımı 0,8 A’i aştı.'; { const ib = Math.abs(this.V(c, 'b') - this.V(c, 'e')); if (ib > .87) { hot = 1; why = 'Baz dirençsiz bağlandı: baz–emiter eklemi aşırı akımla yandı. Bazın önüne 1–10 kΩ koy.' } } break;
      case 'nmos': case 'pmos': hot = Math.abs(this.V(c, 'g') - this.V(c, 's')) > 20 || Math.abs(s.i) > 1.5; why = 'MOSFET sınırı aşıldı.'; break;
      case 'not': case 'and': case 'or': case 'nand': case 'nor': case 'xor': s.i = ((s.o ? 5 : 0) - this.V(c, 'q')) / 60; hot = Math.abs(s.i) > .035; why = `Kapı çıkışından ${fmt(Math.abs(s.i) * 1000)} mA istendi, sınırı 25 mA. İki çıkış birbirine bağlı olabilir ya da yük fazla; araya transistör koy.`; break;
      case 'out': s.lv = this.V(c, 'a'); break; case 'seg': s.d = ['1', '2', '4', '8'].reduce((a, p, i) => a + (this.V(c, p) > 2.5 ? 1 << i : 0), 0); break;
      default: if (EK.son[c.t]) { const z = EK.son[c.t](this, c, s, dt, d); if (z) { hot = 1; why = z } }
    }
    s.heat = Math.max(0, (s.heat || 0) + (hot ? dt : -dt * 2)); if (s.heat > .12 && why !== 'short') { s.burn = why; s.heat = 0; this.onburn && this.onburn(c, why) } s.short = why === 'short' && hot
  }
}
// Sınama: girişleri verilen sırayla uygular, çıkışları okur
function truth(cs, ws, ins, outs, seq) {
  cs = JSON.parse(JSON.stringify(cs)); const get = (t, l) => cs.find(c => c.t === t && c.l === l), miss = [...ins.filter(l => !get('in', l)).map(l => l + ' girişi'), ...outs.filter(l => !get('out', l)).map(l => l + ' çıkışı')]; if (miss.length) return { miss, rows: [], ok: false };
  const C = new Circ(cs, ws), rows = []; for (const [i, e] of seq) { ins.forEach((l, k) => get('in', l).on = i[k] === '1'); for (let k = 0; k < 40; k++)C.step(.001); const g = outs.map(l => { const v = C.V(get('out', l), 'a'); return v > 3.2 ? '1' : v < 1.4 ? '0' : '?' }).join(''); rows.push([i, e, g]) }
  return { miss, rows, ok: rows.every(r => [...r[1]].every((x, k) => x === '-' || x === r[2][k])) }
}
const tt = (n, f) => Array.from({ length: 2 ** n }, (_, i) => { const s = i.toString(2).padStart(n, '0'); return [s, f(...[...s].map(Number))] });
const cnt = (cs, t) => cs.filter(c => c.t === t).length;
// Örnek çözümler: [tür,x,y,dönüş,değer/harf]; kablolar "sıra.bacak"
const CP = [
  { id: 'led', n: 'İlk devre: LED yak', why: 'Her elektronik kart bir kaynak, bir yol ve bir yükten oluşur. LED kendi akımını sınırlayamaz; bu işi direnç yapar.', real: 'Gerçekte LED’i ters takmak ve breadboard’da yanlış sıraya girmek en sık görülen iki hatadır.', st: [['Bir pil koy', x => cnt(x.cs, 'bat') > 0], ['Bir LED ve bir direnç koy', x => cnt(x.cs, 'led') && cnt(x.cs, 'res')], ['Seri bağla: artı → direnç → LED → eksi', x => x.live(c => c.t === 'led' && c.s.i > .001)], ['LED akımını 5–25 mA arasına getir', x => x.live(c => c.t === 'led' && c.s.i > .005 && c.s.i < .025)]], sol: [[['bat', 0, 5, 0, 9], ['res', -4, 0, 0, 470], ['led', 4, 0, 0]], ['0.a 1.a', '1.b 2.a', '2.b 0.b']] },
  { id: 'npn', n: 'Transistörle ampul sür', why: 'Sensörler ve işlemci bacakları miliamperler verebilir. Transistör küçük akımla büyük akımı anahtarlar; röle, motor ve güç devrelerinin temeli budur.', real: 'Motor ya da röle sürerken paralel ters diyot unutulursa transistör ilk kapatmada bozulur.', st: [['NPN, ampul, anahtar, pil ve direnç koy', x => cnt(x.cs, 'npn') && cnt(x.cs, 'lamp') && cnt(x.cs, 'sw') && cnt(x.cs, 'bat') && cnt(x.cs, 'res')], ['Ampul: artı ile kolektör arasında; emiter eksiye', x => x.join('npn', 'c', 'lamp') && x.join('npn', 'e', 'bat')], ['Baz: anahtar ve direnç üzerinden artıya', x => x.join('npn', 'b', 'res')], ['Anahtara dokun, ampul yansın', x => x.live(c => c.t === 'lamp' && c.s.lit > .7) && x.live(c => c.t === 'npn' && c.s.i > .05)]], sol: [[['bat', -8, 2, 1, 9], ['lamp', 1, -5, 1], ['npn', 0, 2, 0], ['res', -4, 2, 0, 2200], ['sw', -4, -3, 1]], ['0.a 1.a', '1.b 2.c', '2.e 0.b', '3.b 2.b', '4.b 3.a', '4.a 0.a']] },
  { id: 'rc', n: 'RC zamanlayıcı', why: 'Kondansatör dirençten dolarken zaman geçer: τ = R·C. Açılış gecikmesi, sinyal süzme ve dokunmatik algılama bu ilkeyle çalışır.', real: 'Elektrolitik kondansatörlerin değeri %20 oynar; hassas zaman için kuvars kullanılır.', st: [['Pil, anahtar, direnç, kondansatör koy', x => cnt(x.cs, 'bat') && cnt(x.cs, 'sw') && cnt(x.cs, 'res') && cnt(x.cs, 'cap')], ['Voltmetreyi kondansatöre paralel bağla', x => x.join('vm', 'a', 'cap') && x.join('vm', 'b', 'cap')], ['τ = R·C değerini 0,3–3 s arasında seç', x => x.cs.some(r => r.t === 'res' && x.cs.some(c => c.t === 'cap' && r.v * c.v >= .3 && r.v * c.v <= 3))], ['Anahtarı kapat, gerilimin üstel yükselişini izle', x => x.live(c => c.t === 'cap' && c.s.v > 4)]], sol: [[['bat', -7, 1, 1, 9], ['sw', -4, -4, 0], ['res', 1, -4, 0, 10000], ['cap', 4, 1, 1, 1e-4], ['vm', 8, 1, 1]], ['0.a 1.a', '1.b 2.a', '2.b 3.a', '3.b 0.b', '4.a 3.a', '4.b 3.b']] },
  { id: 'rect', n: 'AC → DC güç kaynağı', why: 'Priz AC, elektronik DC ister. Dört diyotlu köprü iki yarım dalgayı da aynı yöne çevirir, kondansatör tepelerin arasını doldurur. Telefon şarj cihazının girişinde aynı köprü vardır.', real: 'Bu oyundaki 9 V güvenlidir. Gerçekte şebeke gerilimiyle deney yapma; hazır, yalıtımlı adaptör kullan.', st: [['AC kaynak, 4 diyot, kondansatör ve yük direnci koy', x => cnt(x.cs, 'vac') && cnt(x.cs, 'dio') >= 4 && cnt(x.cs, 'cap') && cnt(x.cs, 'res')], ['Köprüyü kur, voltmetreyi yüke bağla', x => x.join('vm', 'a', 'res') && x.join('vm', 'b', 'res')], ['Çıkış hep artı kalsın (> 5 V)', x => x.scope && x.scope.min > 5], ['Dalgalanma %20’nin altına insin', x => x.scope && x.scope.min > 5 && (x.scope.max - x.scope.min) / x.scope.max < .2]], spd: .1, sol: [[['vac', -8, 0, 1, 9], ['dio', -3, -5, 0], ['dio', -3, 1, 0], ['dio', -3, -2, 2], ['dio', -3, 5, 2], ['cap', 3, 0, 1, 1e-4], ['res', 8, 0, 1, 2200], ['vm', 13, 0, 1]], ['0.a 1.a', '1.b 5.a', '0.b 2.a', '2.b 5.a', '3.a 5.b', '3.b 0.a', '4.a 5.b', '4.b 0.b', '5.a 6.a', '5.b 6.b', '6.a 7.a', '6.b 7.b']] },
  { id: 'amp', n: 'Op‑amp ile 10 kat yükselt', why: 'Mikrofon ve sensör sinyalleri milivolttur. Geri beslemeli op‑amp kazancı iki dirence bağlar: G = 1 + R₂/R₁.', real: 'Gerçek op‑amp’ın bant genişliği sınırlıdır; kazanç büyüdükçe hız düşer.', st: [['Op‑amp, AC kaynak (0,5 V), 2 direnç ve toprak koy', x => cnt(x.cs, 'opa') && cnt(x.cs, 'vac') && cnt(x.cs, 'res') >= 2 && cnt(x.cs, 'gnd')], ['Sinyali artı girişe ver', x => x.join('opa', 'p', 'vac')], ['Çıkıştan eksi girişe geri besleme direnci', x => x.join('opa', 'o', 'res') && x.join('opa', 'n', 'res')], ['Kazancı 8–12 kat yap (voltmetre çıkışta)', x => { const a = x.cs.find(c => c.t === 'vac'); return a && x.scope && x.scope.max / a.v > 8 && x.scope.max / a.v < 12.5 && x.scope.min < 0 }]], spd: .1, sol: [[['vac', -8, 5, 1, .5], ['opa', 0, 2, 0], ['res', 0, -3, 0, 100000], ['res', -5, -1, 1, 10000], ['gnd', -8, 9, 0], ['gnd', -5, 5, 0], ['vm', 6, 5, 1], ['gnd', 6, 9, 0]], ['0.a 1.p', '0.b 4.a', '1.n 2.a', '2.b 1.o', '3.a 1.n', '3.b 5.a', '6.a 1.o', '6.b 7.a']] },
  { id: '555', n: '555 ile yanıp sönen LED', why: 'Bilgisayarın kalbi saat sinyalidir. 555, kondansatörü doldurup boşaltarak kendi kendine kare dalga üretir.', real: 'Besleme bacağına 100 nF kondansatör konmazsa çıkış geçişlerinde gürültü yapar.', st: [['555, pil, 2 zaman direnci, kondansatör koy', x => cnt(x.cs, 't555') && cnt(x.cs, 'bat') && cnt(x.cs, 'res') >= 2 && cnt(x.cs, 'cap')], ['thr ile trg’yi birleştirip kondansatöre bağla', x => x.join('t555', 'thr', 'cap') && x.join('t555', 'trg', 'cap')], ['Çıkışa direnç ve LED bağla', x => x.join('t555', 'out', 'res')], ['LED saniyede 0,5–5 kez yanıp sönsün', x => x.blink > .4 && x.blink < 5.5]], sol: [[['t555', 1, 0, 0], ['bat', -11, -6, 1, 9], ['res', -5, -4, 1, 1000], ['res', -5, 0, 1, 47000], ['cap', -5, 5, 1, 1e-5], ['res', 7, 0, 0, 470], ['led', 11, 3, 1], ['gnd', -11, -2, 0], ['gnd', -5, 9, 0], ['gnd', 1, 6, 0], ['gnd', 11, 7, 0]], ['1.a 2.a', '1.a 0.vcc', '2.b 0.dis', '2.b 3.a', '3.b 0.trg', '0.thr 0.trg', '3.b 4.a', '1.b 7.a', '4.b 8.a', '0.gnd 9.a', '0.out 5.a', '5.b 6.a', '6.b 10.a']] },
  { id: 'inv', n: 'İki transistörle DEĞİL kapısı', why: 'Bilgisayarın en küçük yapı taşı. PMOS çıkışı 5 V’a, NMOS toprağa çeker; aynı anda yalnız biri açıktır, bu yüzden dururken neredeyse hiç güç harcamaz.', real: 'Boşta kalan kapı girişi ortada bir gerilimde salınır, iki transistörü birden açıp ısıtır.', test: { ins: ['A'], outs: ['Q'], seq: tt(1, a => a ? '0' : '1') }, st: [['PMOS üstte, NMOS altta', x => cnt(x.cs, 'pmos') && cnt(x.cs, 'nmos')], ['Kaynakları +5 V ve toprağa bağla', x => x.join('pmos', 's', 'vcc') && x.join('nmos', 's', 'gnd')], ['A girişini iki kapıya, Q çıkışını iki savağa bağla', x => x.join('in', 'q', 'pmos') && x.join('in', 'q', 'nmos') && x.join('out', 'a', 'nmos')], ['Doğruluk tablosu tutsun', x => x.pass]], sol: [[['vcc', 1, -8, 0], ['pmos', 0, -4, 0], ['nmos', 0, 3, 0], ['gnd', 1, 7, 0], ['in', -7, 0, 0, 'A'], ['out', 6, 0, 0, 'Q']], ['0.a 1.s', '1.d 2.d', '2.s 3.a', '4.q 1.g', '4.q 2.g', '5.a 1.d']] },
  { id: 'nand', n: 'Dört transistörle NAND', why: 'NAND tek başına yeterlidir: bütün kapılar, toplayıcılar ve bellek ondan kurulabilir. NMOS’lar seri, PMOS’lar paraleldir.', real: 'Bir işlemcide bu yapıdan milyarlarca vardır; hepsi aynı silisyum parçasına ışıkla basılır.', test: { ins: ['A', 'B'], outs: ['Q'], seq: tt(2, (a, b) => a && b ? '0' : '1') }, st: [['2 PMOS ve 2 NMOS koy', x => cnt(x.cs, 'pmos') >= 2 && cnt(x.cs, 'nmos') >= 2], ['PMOS’lar paralel: ikisi de +5 V’tan Q’ya', x => x.join('pmos', 's', 'vcc') && x.join('pmos', 'd', 'out')], ['NMOS’lar seri: Q’dan toprağa', x => x.join('nmos', 'd', 'nmos', 's') && x.join('nmos', 's', 'gnd')], ['Doğruluk tablosu tutsun', x => x.pass]], sol: [[['vcc', 1, -9, 0], ['pmos', -3, -5, 0], ['pmos', 4, -5, 0], ['nmos', 0, 2, 0], ['nmos', 0, 8, 0], ['gnd', 1, 12, 0], ['in', -9, 0, 0, 'A'], ['in', -9, 8, 0, 'B'], ['out', 9, -2, 0, 'Q']], ['0.a 1.s', '0.a 2.s', '1.d 2.d', '1.d 3.d', '3.s 4.d', '4.s 5.a', '6.q 1.g', '6.q 3.g', '7.q 2.g', '7.q 4.g', '8.a 2.d']] },
  { id: 'add', n: 'Tam toplayıcı', why: 'İki biti ve eldeyi toplar. Sekiz tanesini yan yana koyunca 8 bitlik ALU’nun toplama birimi olur.', real: 'Elde her basamaktan sırayla geçtiği için uzun toplayıcılar yavaşlar; gerçek işlemciler eldeyi önceden hesaplar.', test: { ins: ['A', 'B', 'C'], outs: ['S', 'E'], seq: tt(3, (a, b, c) => '' + ((a + b + c) % 2) + (a + b + c > 1 ? 1 : 0)) }, st: [['A, B, C girişleri; S (toplam), E (elde) çıkışları', x => ['A', 'B', 'C'].every(l => x.cs.some(c => c.t === 'in' && c.l === l)) && ['S', 'E'].every(l => x.cs.some(c => c.t === 'out' && c.l === l))], ['S için iki XOR zinciri kur', x => cnt(x.cs, 'xor') >= 2 || cnt(x.cs, 'nand') >= 9], ['E için iki VE ve bir VEYA', x => (cnt(x.cs, 'and') >= 2 && cnt(x.cs, 'or')) || cnt(x.cs, 'nand') >= 3], ['Sekiz satırlık tablo tutsun', x => x.pass]], sol: [[['in', -13, -6, 0, 'A'], ['in', -13, -2, 0, 'B'], ['in', -13, 4, 0, 'C'], ['xor', -6, -5, 0], ['xor', 2, -4, 0], ['and', 2, 2, 0], ['and', 2, 7, 0], ['or', 9, 4, 0], ['out', 14, -4, 0, 'S'], ['out', 14, 4, 0, 'E']], ['0.q 3.a', '1.q 3.b', '3.q 4.a', '2.q 4.b', '4.q 8.a', '3.q 5.a', '2.q 5.b', '0.q 6.a', '1.q 6.b', '5.q 7.a', '6.q 7.b', '7.q 9.a']] },
  { id: 'sr', n: 'SR tutucu: ilk bellek', why: 'İki NOR birbirini besleyince devre son durumunu hatırlar. RAM ve yazmaçların kökeni budur.', real: 'S ve R aynı anda 1 olursa iki çıkış da 0’a düşer; birlikte bırakılınca hangi duruma geçeceği belirsizdir.', test: { ins: ['S', 'R'], outs: ['Q'], seq: [['10', '1'], ['00', '1'], ['01', '0'], ['00', '0'], ['10', '1'], ['00', '1']] }, st: [['S ve R girişleri, Q çıkışı ve 2 NOR koy', x => cnt(x.cs, 'nor') >= 2 && cnt(x.cs, 'in') >= 2 && cnt(x.cs, 'out')], ['Her NOR’un çıkışını ötekinin girişine çapraz bağla', x => x.join('nor', 'q', 'nor', 'a') || x.join('nor', 'q', 'nor', 'b')], ['Kur, bırak, sil, bırak dizisi tutsun', x => x.pass]], sol: [[['in', -8, -4, 0, 'R'], ['in', -8, 4, 0, 'S'], ['nor', 0, -3, 0], ['nor', 0, 3, 0], ['out', 7, -3, 0, 'Q']], ['0.q 2.a', '1.q 3.b', '2.q 3.a', '3.q 2.b', '2.q 4.a']] },
  { id: 'cnt', n: 'İki bitlik sayaç', why: 'Flip‑flop’lar zincirlenince saat darbelerini sayar. Bilgisayarın “sıradaki komut hangisi” diyen program sayacı bunun genişidir.', real: 'Mekanik düğmeyle saat verirsen tek basış birkaç darbe sayılır (sıçrama); RC süzgeç ya da tutucu gerekir.', test: { ins: ['K'], outs: ['Y', 'X'], seq: [['0', '--'], ['1', '01'], ['0', '01'], ['1', '10'], ['0', '10'], ['1', '11'], ['0', '11'], ['1', '00']] }, st: [['K girişi (saat), X (birler) ve Y (ikiler) çıkışları, 2 flip‑flop', x => cnt(x.cs, 'dff') >= 2 && cnt(x.cs, 'in') && cnt(x.cs, 'out') >= 2], ['Her flip‑flop’un nq’sunu kendi D’sine bağla', x => x.join('dff', 'nq', 'dff', 'd')], ['İlkinin nq’sunu ikincinin saatine ver', x => x.join('dff', 'nq', 'dff', 'clk')], ['00 → 01 → 10 → 11 → 00 saysın', x => x.pass]], sol: [[['in', -10, 1, 0, 'K'], ['dff', -4, 0, 0], ['dff', 5, 0, 0], ['out', 1, -6, 0, 'X'], ['out', 11, -6, 0, 'Y']], ['0.q 1.clk', '1.nq 1.d', '1.nq 2.clk', '2.nq 2.d', '1.q 3.a', '2.q 4.a']] }
];
if (typeof module !== 'undefined') module.exports = { Circ, CT, CP, truth, EK, two, gate, tt, cnt };
