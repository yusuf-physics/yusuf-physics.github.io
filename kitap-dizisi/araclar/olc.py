#!/usr/bin/env python3
"""Dizi kitaplarının bölüm başına derinlik ölçümü.
Kullanım (kitap-dizisi dizininden):  python3 araclar/olc.py [kitap-dizini ...]
Dizin verilmezse bütün kitaplar ölçülür. Kalite çıtası için OTOMATIK-GOREV.md'ye bakın;
başvuru kitapları F3 (fizik-3-dalgalar-optik) ve M1 (matematik-1-mantik-kumeler)'dir.
"""
import glob, os, re, sys

CITA = dict(kb=55, ornek=6, sekil=2, kanit=6, alistirma=12, kutu=4)  # bölüm başına alt sınırlar

def olc(d):
    fs = sorted(glob.glob(f'{d}/bolumler/b[0-9][0-9]*.tex'))
    satirlar = []
    for f in fs:
        t = open(f, encoding='utf-8').read()
        al = sum(len(re.findall(r'\\item', m.group(1)))
                 for m in re.finditer(r'\\begin\{alist\}(.*?)\\end\{alist\}', t, re.S))
        r = dict(
            dosya=os.path.basename(f),
            kb=os.path.getsize(f) / 1024,
            kanit=len(re.findall(r'\\begin\{kanit\}', t)),
            ornek=len(re.findall(r'\\begin\{ornek\}', t)),
            sekil=len(re.findall(r'\\begin\{figure\}', t)),
            alistirma=al,
            kutu=len(re.findall(r'\\begin\{(etki|felsefe|sasirtan|modelnotu|kuramnotu|derinlik)\}', t)),
        )
        r['eksik'] = [k for k, v in CITA.items() if r[k] < v]
        satirlar.append(r)
    return satirlar

dizinler = sys.argv[1:] or sorted(d for d in glob.glob('*') if os.path.isdir(f'{d}/bolumler'))
for d in dizinler:
    s = olc(d)
    if not s:
        continue
    n = len(s)
    print(f'\n== {d}: {n} bölüm; ortalama KB {sum(r["kb"] for r in s)/n:.1f}, '
          f'kanıt {sum(r["kanit"] for r in s)}, örnek {sum(r["ornek"] for r in s)}, '
          f'şekil {sum(r["sekil"] for r in s)}, alıştırma {sum(r["alistirma"] for r in s)}')
    for r in s:
        isaret = 'tamam' if not r['eksik'] else 'EKSİK: ' + ', '.join(r['eksik'])
        print(f'  {r["dosya"]:34} {r["kb"]:5.1f} KB  kanıt {r["kanit"]:2}  örnek {r["ornek"]:2}  '
              f'şekil {r["sekil"]:2}  alıştırma {r["alistirma"]:2}  kutu {r["kutu"]:2}  {isaret}')
