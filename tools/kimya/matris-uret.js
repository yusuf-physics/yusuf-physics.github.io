// Tüm ikili karışımları varsayılan form ve miktarlarla hesaplayıp static/kimya/js/matris.js dosyasını üretir.
// Kullanım: node tools/kimya/matris-uret.js
const path = require('path');
const kok = path.join(__dirname, '..', '..', 'static', 'kimya', 'js');
['veri-1.js', 'veri-2.js', 'veri-3.js', 'motor.js'].forEach(f => require(path.join(kok, f)));
const M = globalThis.KimyaMotor, V = globalThis.KIMYA_VERI;
const fs = require('fs');
const sira = ['asit', 'baz', 'oksitleyici', 'tuz', 'metal', 'organik', 'indikator', 'diger'];
const liste = V.liste.slice().sort((a, b) => sira.indexOf(a.kat) - sira.indexOf(b.kat));
const ids = liste.map(k => k.id);
const N = ids.length;
const seviye = new Array(N * N).fill('0');
const etiketIdx = new Array(N * N).fill(0);
const etiketler = ['Belirgin tepkime yok'];
const eMap = { 'Belirgin tepkime yok': 0 };
function et(s) { if (!(s in eMap)) { eMap[s] = etiketler.length; etiketler.push(s); } return eMap[s]; }
const t0 = Date.now();
for (let i = 0; i < N; i++) for (let j = i; j < N; j++) {
  const a = liste[i], b = liste[j];
  const r = M.karistir([{ id: a.id, form: 0, miktar: a.formlar[0].vars }, { id: b.id, form: 0, miktar: b.formlar[0].vars }], { odaM3: 10 });
  let s = r.karisimRisk, lab = null, enS = -1;
  r.adimlar.forEach(x => { if (!x.icsel && x.seviye > enS) { enS = x.seviye; lab = x.baslik; } });
  Object.keys(r.gazlar).forEach(k => { const g = r.gazlar[k]; if (!g.icsel && g.seviye > enS && M.GAZ[k]) { enS = g.seviye; lab = M.GAZ[k].ad + ' açığa çıkar'; } });
  if (!lab || s === 0) lab = r.adimlar.length ? r.adimlar[0].baslik : 'Belirgin tepkime yok';
  const idx = et(lab);
  seviye[i * N + j] = seviye[j * N + i] = String(s);
  etiketIdx[i * N + j] = etiketIdx[j * N + i] = idx;
}
const out = '/* Otomatik üretildi: tools/kimya/matris-uret.js — elle düzenlemeyin */\nwindow.KIMYA_MATRIS=' + JSON.stringify({ ids, seviye: seviye.join(''), etiket: etiketIdx, etiketler }) + ';\n';
fs.writeFileSync(path.join(kok, 'matris.js'), out);
const say = [0, 0, 0, 0, 0]; for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) say[+seviye[i * N + j]]++;
console.log('N=', N, 'çift=', N * (N - 1) / 2, 'süre', (Date.now() - t0) + 'ms', 'seviye dağılımı', say, 'etiket', etiketler.length, 'boyut', out.length);
