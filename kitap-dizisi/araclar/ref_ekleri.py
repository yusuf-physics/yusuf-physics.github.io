#!/usr/bin/env python3
"""\\ref'ten sonra gelen Türkçe eklerin (ör. "Önerme~\\ref{x}'e") gerçek numaraya uyduğunu denetler, düzeltir.

Kullanım (kitap-dizisi dizininden, bütün kitap derlendikten sonra):
    python3 araclar/ref_ekleri.py KITAP_DIZINI KITAP_AUX [--yaz]
"""
import re,glob,sys
kitap,auxyol=sys.argv[1].rstrip('/'),sys.argv[2]
aux=open(auxyol).read()
lab={}
for m in re.finditer(r'\\newlabel\{([^}]*)\}\{\{([^}]*)\}',aux):
    lab[m.group(1)]=m.group(2)
W={0:'sıfır',1:'bir',2:'iki',3:'üç',4:'dört',5:'beş',6:'altı',7:'yedi',8:'sekiz',9:'dokuz',
   10:'on',20:'yirmi',30:'otuz',40:'kırk',50:'elli',60:'altmış',70:'yetmiş',80:'seksen',90:'doksan',100:'yüz'}
def word(n):
    n=int(n)
    if n%10: return W[n%10]
    if n%100: return W[n%100]
    return 'yüz'
def props(w):
    vs=[c for c in w if c in 'aeıioöuü']; v=vs[-1]
    return v, w[-1] in 'aeıioöuü', w[-1] in 'çfhkpsşt'
def ek(num,suf):
    ds=re.findall(r'\d+',num)
    if not ds: return None
    last=ds[-1]
    v,vf,vl=props(word(last))
    front=v in 'eiöü'
    a2='e' if front else 'a'
    i4={'e':'i','i':'i','a':'ı','ı':'ı','o':'u','u':'u','ö':'ü','ü':'ü'}[v]
    d='t' if vl else 'd'
    base=suf
    if base in('e','a','ye','ya'): return ('y' if vf else '')+a2
    if base in('de','da','te','ta'): return d+a2
    if base in('deki','daki','teki','taki'): return d+a2+'ki'
    if base in('dedir','dadır','tedir','tadır'): return d+a2+'d'+i4+'r'
    if base in('den','dan','ten','tan'): return d+a2+'n'
    if base in('i','ı','u','ü','yi','yı','yu','yü'): return ('y' if vf else '')+i4
    if base in('in','ın','un','ün','nin','nın','nun','nün'): return ('n' if vf else '')+i4+'n'
    if re.fullmatch('[dt][iıuü]r',base): return d+i4+'r'
    if base in('le','la','yle','yla'): return ('y' if vf else '')+'l'+a2
    if re.fullmatch('n?[iıuü]nki',base): return ('n' if vf else '')+i4+'nki'
    return None
yaz='--yaz' in sys.argv
deg=0
for f in sorted(glob.glob(f'{kitap}/bolumler/*.tex')):
    s=open(f).read()
    def rep(m):
        global deg
        key=m.group(2); suf=m.group(3)
        if key not in lab: print('ETİKET YOK',f,key); return m.group(0)
        num=lab[key]; new=ek(num,suf)
        if new is None: print('BİLİNMEYEN',f,key,suf); return m.group(0)
        if new!=suf:
            deg+=1; print(f'{f}: {key} = {num}: \'{suf} -> \'{new}')
        return m.group(1)+"'"+new
    t=re.sub(r"(\\(?:eq)?ref\{([^}]*)\})'([a-zçğıöşü]+)",rep,s)
    if yaz and t!=s: open(f,'w').write(t)
print('değişen',deg)
