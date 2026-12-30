#!/usr/bin/env python3
"""Bölümler arası elle yazılmış sabit numaraları denetler (ör. "Teorem~8.6", "Önerme~2.12", "Alıştırma~13.4").

Kullanım (kitap-dizisi dizininden):  python3 araclar/numara_denetle.py KITAP_DIZINI
Bölüm dosyalarındaki ortam sırasından numaraları hesaplar (teorem/önerme/sonuç/lemma ortak sayaç; tanım, örnek ayrı)
ve metinde o türde o numara yoksa bildirir. İlk kez M4 (30 Aralık 2026) için yazıldı.
"""
import re, glob, sys, os
kitap=sys.argv[1]
files=sorted(glob.glob(f'{kitap}/bolumler/b[0-9][0-9]-*.tex'))
num={}  # (chap,n) -> type for shared counter; separate dicts
share={'teorem':'Teorem','onerme':'Önerme','sonuc':'Sonuç','lemma':'Lemma','sanit':'San'}
tabl={}
for f in files:
    c=int(os.path.basename(f)[1:3])
    s=open(f).read()
    s='\n'.join(l.split('%')[0] if not l.strip().startswith('%') else '' for l in s.splitlines())
    cnt={'T':0,'tanim':0,'ornek':0,'karsiornek':0,'aksiyom':0}
    for e in re.findall(r'\\begin\{(teorem|onerme|sonuc|lemma|sanit|tanim|ornek|karsiornek|aksiyom)\}',s):
        if e in share:
            cnt['T']+=1; tabl[(share[e],f'{c}.{cnt["T"]}')]=1
        else:
            cnt[e]+=1; name={'tanim':'Tanım','ornek':'Örnek','karsiornek':'Karşı Örnek','aksiyom':'Aksiyom'}[e]
            tabl[(name,f'{c}.{cnt[e]}')]=1
    # alistirma count
    al=s.split('\\alistirmalar')[-1] if '\\alistirmalar' in s else ''
    n=len(re.findall(r'\\item\b',al)); 
    for i in range(1,n+1): tabl[('Alıştırma',f'{c}.{i}')]=1
bad=0
for f in files:
    c=int(os.path.basename(f)[1:3]); s=open(f).read()
    for typ,n in re.findall(r'(Teorem|Tanım|Önerme|Lemma|Sonuç|Örnek|Alıştırma)~(\d+\.\d+)',s):
        if (typ,n) not in tabl:
            alts=[t for (t,m) in tabl if m==n]
            print(os.path.basename(f)[:3],f'{typ} {n}','-> yok; o numarada:',alts); bad+=1
print('sorunlu:',bad)
