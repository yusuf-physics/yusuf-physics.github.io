#!/usr/bin/env python3
"""Yeni bir kitabın eklerini ve kaynakçasını notlar/bNN.md dosyalarından baştan üretir.

Kullanım (kitap-dizisi dizininden):
    python3 araclar/ekleri_olustur.py KITAP_DIZINI [--yaz]

Notlardaki bölümler (YAZAR-YONERGESI.md biçimi):
  ## Kaynakça (### Birincil kaynaklar / ### Ders kitapları / ### Bilim tarihi; `\\item ...` satırları)
  ## Kronoloji (`yıl — olay`), ## Kim kimdir (`Ad (doğum–ölüm): açıklama`), ## Özet için (`\\item ...`)
Üretilenler: bolumler/ek-ozet.tex, bolumler/ekler.tex (özet + kronoloji + kim kimdir + yanıtlar),
bolumler/kaynakca.tex. Biçim M2'ninkidir (matematik-2-analiz-1/bolumler/ekler.tex). `--yaz` verilmezse
yalnızca sayıları ve ayrıştırılamayan satırları yazar. İlk kez M3 (27 Aralık 2026) için yazıldı.
"""
import glob, os, re, sys, unicodedata

kitap = sys.argv[1].rstrip('/')
yaz = '--yaz' in sys.argv
matematik = os.path.basename(kitap).startswith(('matematik', 'm0'))

def norm(s):
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    s = s.replace('ı', 'i')
    s = re.sub(r'\\(textit|emph|textbf|textsc)\b', ' ', s.lower())
    s = re.sub(r'\\[a-zA-Z]+|[{}$`\'".,;:()\-–—~\\/]', ' ', s)
    return re.sub(r'\s+', ' ', s).strip()

def kacis(s):
    s = re.sub(r'(?<!\\)&', r'\\&', s)
    s = re.sub(r'(?<!\\)%', r'\\%', s)
    return s

def tire(s):
    # kronoloji ve tarih aralıklarında LaTeX en tiresi; yüzyıl yazımını birleştir (``MÖ 3.~yy.'')
    s = s.replace('–', '--').replace('yüzyıl', 'yy.')
    return re.sub(r'(\d)\.\s*~?\s*yy\b\.?', r'\1.~yy.', s)

def kaynak_anahtari(st):
    """Aynı eser: ilk yazarın soyadı + başlığın (italik ya da tırnaklı) ilk 22 harfi."""
    g = st[5:].strip()
    yazar = norm(re.match(r'[^,.;]*', g).group())
    q = re.search(r"``(.+?)''", g)
    it = re.search(r'\\textit\{(.+?)\}', g)
    adaylar = [m for m in (q, it) if m]
    bas = min(adaylar, key=lambda m: m.start()).group(1) if adaylar else g[len(yazar):]
    return yazar + '|' + norm(bas)[:20].strip()

def kaynak_birlestir(liste):
    """Yinelenen künyelerden en ayrıntılısını seç; bölüme özgü son ayraçlı notları at."""
    if len(liste) == 1:
        return liste[0]
    yalin = [re.sub(r'\s*\([^()]*(?:\([^()]*\)[^()]*)*\)\s*$', '', x).rstrip() for x in liste]
    return max(yalin, key=len)

def bolumler(md):
    out, cur, alt = {}, None, None
    for line in open(md, encoding='utf-8').read().split('\n'):
        if line.startswith('## '):
            cur, alt = line[3:].strip(), None
            out.setdefault(cur, [])
        elif line.startswith('### ') and cur:
            alt = line[4:].strip()
            out[cur].append(('###', alt))
        elif cur:
            out[cur].append(('', line))
    return out

def yil_anahtari(t):
    """Kronoloji tarihinden sıralama anahtarı (MÖ eksi)."""
    t0 = t.replace('y.', '').replace('yy.', '').strip()
    mo = 'MÖ' in t0
    m = re.search(r'\d{1,4}', t0)
    if not m:
        return 99999
    v = int(m.group())
    if re.search(r'\d+\s*\.?[~\s]*(yy|yüzyıl)', t):  # "4. yy."
        v = v * 100 - 50
    return -v if mo else v

def bolum_basligi(n):
    f = glob.glob(f'{kitap}/bolumler/b{n:02d}-*.tex')
    if not f:
        return f'Bölüm {n}'
    t = open(f[0], encoding='utf-8').read()
    m = re.search(r'\\chapter(?:\[[^\]]*\])?\{(.+?)\}\s*\n', t)
    return m.group(1) if m else f'Bölüm {n}'

notlar = sorted(glob.glob(f'{kitap}/notlar/b[0-9][0-9].md'))
kron, kim, ozet = [], {}, {}
kay = {'birincil': {}, 'ders': {}, 'tarih': {}}
sorunlu = []
for md in notlar:
    n = int(re.search(r'b(\d\d)\.md', md).group(1))
    b = bolumler(md)
    for k, satirlar in b.items():
        kl = k.lower()
        if kl.startswith('kaynak'):
            kat = 'birincil'
            for tur, s in satirlar:
                if tur == '###':
                    low = s.lower()
                    kat = 'ders' if 'ders' in low else ('tarih' if 'tarih' in low else 'birincil')
                    continue
                st = s.strip()
                if not st:
                    continue
                st = re.sub(r'^[-*]\s+', '', st)
                if not st.startswith('\\item'):
                    st = '\\item ' + st
                anahtar = kaynak_anahtari(st)
                onceki = next((c for c in kay if anahtar in kay[c]), None)
                if onceki is None:
                    kay[kat][anahtar] = [kacis(st)]
                else:
                    kay[onceki][anahtar].append(kacis(st))
        elif kl.startswith('kronoloji'):
            for _, s in satirlar:
                st = s.strip()
                if not st:
                    continue
                m = re.match(r'[-*]?\s*(.+?)\s+[—–]\s+(.+)$', st)
                if m:
                    kron.append((m.group(1).strip(), m.group(2).strip(), n))
                else:
                    sorunlu.append((md, 'kronoloji', st))
        elif kl.startswith('kim kimdir'):
            for _, s in satirlar:
                st = s.strip()
                if not st:
                    continue
                st = re.sub(r'^[-*]\s+', '', st)
                m = re.match(r'(.+?\((?:[^()]*?\d[^()]*)\))\s*:\s*(.+)$', st)
                if not m:
                    sorunlu.append((md, 'kim', st))
                    continue
                ad, acik = m.group(1).strip(), m.group(2).strip()
                # aynı kişinin farklı yazımları (ör. ikinci adla) soyadı + tarihle eşleşir
                ad_yalin = norm(re.sub(r'\(.*\)', '', ad)).split()
                tarih = norm(re.search(r'\(([^()]*)\)\s*$', ad).group(1)) if re.search(r'\(([^()]*)\)\s*$', ad) else ''
                yillar = re.findall(r'\d{3,4}', tarih)
                adk = (ad_yalin[-1] if ad_yalin else '') + '|' + (yillar[-1] if yillar else tarih)
                if adk in kim:
                    e = kim[adk]
                    e['bolum'].add(n)
                    if len(acik) > len(e['acik']):
                        e['acik'] = acik
                else:
                    kim[adk] = {'ad': ad, 'acik': acik, 'bolum': {n}}
        elif kl.startswith('özet') or kl.startswith('ozet'):
            for _, s in satirlar:
                st = s.strip()
                if st.startswith('\\item'):
                    ozet.setdefault(n, []).append(st)

# --- kronoloji: aynı olayı tekrarlayanları ayıkla
gorulen, kron2 = set(), []
for t, o, n in sorted(kron, key=lambda x: (yil_anahtari(x[0]), x[2])):
    a = (yil_anahtari(t), norm(o)[:50])
    if a in gorulen:
        continue
    gorulen.add(a)
    kron2.append((t, o, n))

def dogum(ad):
    m = re.search(r'\(([^()]*)\)\s*$', ad)
    if not m:
        return 9999
    d = m.group(1)
    mo = 'MÖ' in d
    sayi = re.search(r'\d{1,4}', d)
    if not sayi:
        return 9999
    v = int(sayi.group())
    if re.search(r'\d+\s*\.?[~\s]*(yy|yüzyıl)', d):
        v = v * 100 - 50
    return -v if mo else v

kimler = sorted(kim.values(), key=lambda e: (dogum(e['ad']), norm(e['ad'])))

def tr_sira(s):
    tablo = str.maketrans({'ç': 'c~', 'ğ': 'g~', 'ı': 'h~', 'ö': 'o~', 'ş': 's~', 'ü': 'u~',
                           'Ç': 'c~', 'Ğ': 'g~', 'İ': 'i', 'Ö': 'o~', 'Ş': 's~', 'Ü': 'u~'})
    s = re.sub(r'^\\item\s*', '', s)
    s = re.sub(r'\\[a-zA-Z]+\s*|[{}`\'"\\]', '', s)
    return unicodedata.normalize('NFKD', s.translate(tablo).lower())

print(f'kronoloji {len(kron2)} (ham {len(kron)}), kim kimdir {len(kimler)}, '
      f'kaynakça {sum(len(v) for v in kay.values())} '
      f'(birincil {len(kay["birincil"])}, ders {len(kay["ders"])}, tarih {len(kay["tarih"])}), '
      f'özet {sum(len(v) for v in ozet.values())} madde / {len(ozet)} bölüm')
for s in sorunlu:
    print('AYRIŞTIRILAMADI:', s)
if not yaz:
    sys.exit(0)

# ------------------------------------------------------------------ ek-ozet.tex
L = ['\\chapter{Tanım, Teorem ve Formül Özeti}', '\\label{ek:ozet}', '',
     'Bu ek, kitabın temel tanımlarını, teoremlerini ve formüllerini bir arada verir. '
     'Parantez içindeki sayılar ilgili bölümlerdir. Kısım~0\'ın kavramları (aksiyom, tanım, teorem, kanıt, karşı örnek) '
     'için Kısım~0\'ın özet kutularına bakınız.', '']
for n in sorted(ozet):
    L.append(f'\\section*{{{n}. {bolum_basligi(n)}}}')
    L.append('\\begin{itemize}[leftmargin=1.4em]')
    L += [kacis(x) for x in ozet[n]]
    L.append('\\end{itemize}')
    L.append('')
open(f'{kitap}/bolumler/ek-ozet.tex', 'w', encoding='utf-8').write('\n'.join(L) + '\n')

# ------------------------------------------------------------------ ekler.tex
E = ['% =====================================================================',
     '%  EKLER (araclar/ekleri_olustur.py ile notlar/bNN.md dosyalarından üretildi)',
     '% =====================================================================',
     '\\titleformat{\\chapter}[display]',
     '  {\\normalfont\\sffamily\\color{lacivert}}',
     '  {\\large\\scshape Ek \\thechapter}',
     '  {6pt}',
     '  {\\raggedright\\huge\\bfseries}',
     '  [\\vspace{2pt}{\\color{bordo}\\titlerule[1.2pt]}]',
     '\\renewcommand{\\chaptername}{Ek}',
     '\\input{bolumler/ek-ozet}', '',
     '\\chapter{Kronoloji}', '\\label{ek:kronoloji}', '',
     'Kitapta anılan başlıca olaylar. Yaklaşık tarihler ``y.\'\'\\ ile gösterilmiştir; parantez içindeki sayılar ilgili bölümlerdir.', '',
     '\\begin{center}\\small', '\\renewcommand{\\arraystretch}{1.15}',
     '\\begin{longtable}{p{2.3cm}p{12.0cm}}', '\\toprule',
     '\\textbf{Tarih} & \\textbf{Olay}\\\\', '\\midrule', '\\endhead']
for t, o, n in kron2:
    o = kacis(tire(o)).rstrip()
    E.append(f'{tire(t)} & {o} ({n})\\\\')
E += ['\\bottomrule', '\\end{longtable}', '\\end{center}', '',
      '\\chapter{Kim Kimdir?}', '\\label{ek:kim}', '',
      'Kitapta adı geçen başlıca kişiler, doğum yılına göre. Parantez içindeki sayılar kişinin anıldığı bölümlerdir.', '',
      '\\begin{description}[style=nextline,leftmargin=1.2em,itemsep=3pt,font=\\normalfont\\bfseries\\sffamily\\small]\\small']
for e in kimler:
    bl = ', '.join(str(x) for x in sorted(e['bolum']))
    acik = kacis(tire(e['acik'])).rstrip()
    if not acik.endswith('.'):
        acik += '.'
    E.append(f'\\item[{tire(e["ad"])}] {acik} ({bl})')
E += ['\\end{description}', '',
      '\\chapter{Seçilmiş Alıştırmaların Yanıtları}', '\\label{ek:yanitlar}', '',
      'Yanıtlar alıştırma numaralarıyla verilmiştir (bölüm.sıra). Kanıt isteyen alıştırmalarda kanıtın ana adımları ya da bir '
      'ipucu verilmiştir; okurun ayrıntıları kendisinin yazması beklenir. Sayısal yanıtlar hesaplanarak denetlenmiştir.', '']
if matematik:
    E.append('\\input{../ortak/kuram-kurma-yanitlar}')
for f in sorted(glob.glob(f'{kitap}/bolumler/yanit-b[0-9][0-9].tex')):
    E.append(f'\\input{{bolumler/{os.path.basename(f)[:-4]}}}')
open(f'{kitap}/bolumler/ekler.tex', 'w', encoding='utf-8').write('\n'.join(E) + '\n')

# ------------------------------------------------------------------ kaynakca.tex
K = ['\\chapter*{Kaynakça}', '\\addcontentsline{toc}{chapter}{Kaynakça}', '\\markboth{Kaynakça}{Kaynakça}', '',
     'Kaynaklar üç gruba ayrılmıştır. Eski eserlerin ve dergilerin çoğunun tıpkıbasımları çevrim içi arşivlerde (Gallica, '
     'Internet Archive, Euler Archive, GDZ Göttingen, Biodiversity Heritage Library) ücretsizdir. Sayfa numarası verilmeyen '
     'makalelerde yalnızca cilt ve yıl gösterilmiştir.', '']
for kat, bas in (('birincil', 'Birincil kaynaklar'), ('ders', 'Ders kitapları'), ('tarih', 'Bilim tarihi')):
    K.append(f'\\section*{{{bas}}}')
    K.append('\\begin{itemize}[leftmargin=1.2em,itemsep=2pt]\\small')
    K += sorted((kaynak_birlestir(v) for v in kay[kat].values()), key=tr_sira)
    K.append('\\end{itemize}')
if matematik:
    K += ['\\section*{Kısım 0 için ek kaynaklar}', '\\input{../ortak/kuram-kurma-kaynaklar}']
open(f'{kitap}/bolumler/kaynakca.tex', 'w', encoding='utf-8').write('\n'.join(K) + '\n')
print('yazıldı: ek-ozet.tex, ekler.tex, kaynakca.tex')
