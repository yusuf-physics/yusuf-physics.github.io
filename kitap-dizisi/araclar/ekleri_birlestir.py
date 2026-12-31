#!/usr/bin/env python3
"""Derinleştirilmiş bir kitabın eklerine, notlar/bNN.md'deki yeni kronoloji, kim kimdir ve kaynakça satırlarını ekler.

Kullanım (kitap-dizisi dizininden):
    python3 araclar/ekleri_birlestir.py KITAP_DIZINI [--yaz]

Var olan ek dosyaları (bolumler/ek-kronoloji-kim.tex, bolumler/kaynakca.tex) temel alınır; notlardaki
`## Ek kronoloji (derinleştirme)`, `## Ek kim kimdir` ve `## Kaynakça` altındaki satırlardan henüz
eklerde olmayanlar eklenir ve sıralanır. `--yaz` verilmezse yalnızca ne ekleneceğini yazar.
İlk kez F4 (24 Aralık 2026) için yazıldı; dosya biçimleri F4'ünkilerdir.
"""
import glob, os, re, sys, unicodedata

kitap = sys.argv[1]
yaz = '--yaz' in sys.argv

def norm(s):
    s = unicodedata.normalize('NFKD', s)
    s = ''.join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r'\\[a-zA-Z]+|[{}$`\'".,;:()\-–—~\\]', ' ', s.lower())
    return re.sub(r'\s+', ' ', s).strip()

def kacis(s):
    s = re.sub(r'(?<!\\)&', r'\\&', s)
    s = re.sub(r'(?<!\\)%', r'\\%', s)
    return s

def bolumler(md):
    t = open(md, encoding='utf-8').read()
    out, cur = {}, None
    for line in t.split('\n'):
        if line.startswith('## '):
            cur = line[3:].strip()
            out.setdefault(cur, [])
        elif cur:
            out[cur].append(line)
    return out

notlar = sorted(glob.glob(f'{kitap}/notlar/b[0-9][0-9].md'))
yeni_kron, yeni_kim, yeni_kay = [], [], {'birincil': [], 'ders': [], 'tarih': []}
for md in notlar:
    n = int(re.search(r'b(\d\d)\.md', md).group(1))
    b = bolumler(md)
    for k, satirlar in b.items():
        if k.startswith('Ek kronoloji'):
            for s in satirlar:
                m = re.match(r'\s*[-*]?\s*([^—]+?)\s+—\s+(.+)$', s)
                if m:
                    yeni_kron.append((m.group(1).strip(), m.group(2).strip(), n))
        elif k.startswith('Ek kim kimdir'):
            for s in satirlar:
                m = re.match(r'\s*[-*]?\s*(.+?\((?:[^()]*?\d{3,4}[^()]*)\))\s*:\s*(.+)$', s)
                if m:
                    yeni_kim.append((m.group(1).strip(), m.group(2).strip(), n))
        elif k.startswith('Kaynakça'):
            kat = 'birincil'
            for s in satirlar:
                st = s.strip()
                if st.startswith('*') and st.endswith('*'):
                    low = st.lower()
                    kat = 'birincil' if 'birincil' in low else ('ders' if 'ders' in low else 'tarih')
                elif st.startswith('\\item'):
                    yeni_kay[kat].append(st)

# ---------------- kronoloji ve kim kimdir ----------------
ekk = f'{kitap}/bolumler/ek-kronoloji-kim.tex'
t = open(ekk, encoding='utf-8').read()
bas, kalan = t.split('\\midrule\n\\endhead\n', 1)
satirlar_kron, son = kalan.split('\\bottomrule', 1)
var_kron = [l for l in satirlar_kron.split('\n') if l.strip()]
def yil(s):
    """Sıralama yılı; MÖ eksi, ``4.\\ yy'' gibi yüzyıllar yüzyılın ortası sayılır."""
    s = s.replace('\\', ' ')
    eksi = -1 if 'MÖ' in s else 1
    m = re.search(r'(\d{3,4})', s)
    if m:
        return eksi * int(m.group(1))
    m = re.search(r'(\d{1,2})\.\s*(?:yy|yüzyıl)', s)
    return eksi * (int(m.group(1)) * 100 - 50) if m else 9999
mevcut = {(yil(l.split('&')[0]), norm(re.sub(r'\s*\(\d+\)\s*\\\\\s*$', '', l.split('&', 1)[1]))[:40]) for l in var_kron if '&' in l}
eklenen_kron = []
for y, olay, n in yeni_kron:
    olay = olay.rstrip('.') + '.'
    key = (yil(y), norm(olay)[:40])
    if key in mevcut:
        continue
    mevcut.add(key)
    eklenen_kron.append(f'{y} & {kacis(olay)} ({n})\\\\')
tum_kron = sorted(var_kron + eklenen_kron, key=lambda l: yil(l.split('&')[0]))

kb, kk = son.split('\\begin{description}', 1)
desc_bas, desc_govde = kk.split('\n', 1)
desc_govde, desc_son = desc_govde.split('\\end{description}', 1)
var_kim = [l for l in desc_govde.split('\n') if l.strip().startswith('\\item')]
def dogum(l):
    m = re.search(r'\(([^)]*\d[^)]*)\)', l)
    return yil(re.split('--|–', m.group(1))[0]) if m else 9999
var_adlar = [norm(re.match(r'\\item\[(.*?)\(', l).group(1)) if re.match(r'\\item\[(.*?)\(', l) else norm(l) for l in var_kim]
eklenen_kim = []
for ad, acik, n in yeni_kim:
    adyalin = norm(ad.split('(')[0])
    soyad = adyalin.split()[-1] if adyalin else ''
    if any(adyalin == v or (soyad and soyad in v.split() and adyalin.split()[0] in v.split()) for v in var_adlar):
        continue
    var_adlar.append(adyalin)
    eklenen_kim.append(f'\\item[{kacis(ad)}] {kacis(acik.rstrip("."))}. ({n})')
tum_kim = sorted(var_kim + eklenen_kim, key=dogum)
yeni_t = (bas + '\\midrule\n\\endhead\n' + '\n'.join(tum_kron) + '\n\\bottomrule' + kb + '\\begin{description}' + desc_bas
          + '\n' + '\n'.join(tum_kim) + '\n\\end{description}' + desc_son)

# ---------------- kaynakça ----------------
kay = f'{kitap}/bolumler/kaynakca.tex'
k = open(kay, encoding='utf-8').read()
parcalar = re.split(r'(\\section\*\{[^}]*\})', k)
# parcalar: [önsöz, başlık1, gövde1, başlık2, gövde2, ...]
def kat_of(baslik):
    b = baslik.lower()
    if 'birincil' in b: return 'birincil'
    if 'ders' in b: return 'ders'
    if 'tarih' in b: return 'tarih'
    return None
butun_mevcut = [norm(x)[:60] for x in re.findall(r'\\item\s+(.*)', k)]
def sirala_anahtar(item):
    s = norm(item.replace('\\item', ''))
    return s
eklenen_kay = {'birincil': [], 'ders': [], 'tarih': []}
for kat, items in yeni_kay.items():
    for it in items:
        key = norm(it.replace('\\item', '', 1))[:60]
        if any(key[:45] == m[:45] for m in butun_mevcut):
            continue
        butun_mevcut.append(key)
        eklenen_kay[kat].append(it)
for i in range(1, len(parcalar), 2):
    kat = kat_of(parcalar[i])
    if not kat or not eklenen_kay[kat]:
        continue
    govde = parcalar[i + 1]
    m = re.search(r'(\\begin\{itemize\}[^\n]*\n)(.*?)(\\end\{itemize\})', govde, re.S)
    items = [l for l in m.group(2).split('\n') if l.strip()]
    items = sorted(items + eklenen_kay[kat], key=sirala_anahtar)
    parcalar[i + 1] = govde[:m.start(2)] + '\n'.join(items) + '\n' + govde[m.end(2):]
yeni_k = ''.join(parcalar)

print(f'kronoloji: {len(var_kron)} + {len(eklenen_kron)}; kim kimdir: {len(var_kim)} + {len(eklenen_kim)}; '
      f'kaynakça: ' + ', '.join(f'{a} +{len(b)}' for a, b in eklenen_kay.items()))
if yaz:
    open(ekk, 'w', encoding='utf-8').write(yeni_t)
    open(kay, 'w', encoding='utf-8').write(yeni_k)
    print('yazıldı')
