# Bilim Lab 25 · MIST v1.2 EEP izlerinden gömülü veri üretir.
# Kullanım: python3 mist_hazirla.py <MIST_v1.2_feh_p0.00_afe_p0.0_vvcrit0.4_EEPS klasörü>
# Veri: Choi vd. (2016) ApJ 823, 102; Dotter (2016) ApJS 222, 8 — https://mist.science (açık veri)
# core.js içindeki //VERI-START ... //VERI-END arasını yeniden yazar.
import sys, os, base64, json
import numpy as np
D = sys.argv[1]
MASSES = [0.1,0.15,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1.0,1.1,1.2,1.3,1.4,1.5,1.7,2.0,2.4,3.0,4.0,5.0,6.2,7.2,7.4,9,10,12,15,18,20,24,30,36,45]
PRIM = [1,202,353,454,605,631,707,808,1409,1710]
NSEG = [24,30,16,30,10,16,18,36,36]
# sütunlar (0 tabanlı, MIST EEP dosyası)
C = dict(age=0,M=1,he=3,co=4,L=6,LH=8,LHe=9,T=11,R=13,Tc=45,rhoc=46,deg=47,conv=50,X=51,Y=52,C12=53,O16=55,pp=59,cno=60,ph=76)
# alt örnekleme indeksleri (EEP numarası, 1 tabanlı)
IDX = [1]; SEGEND = [0]
for s,k in enumerate(NSEG):
    a,b = PRIM[s],PRIM[s+1]
    for j in range(1,k+1): IDX.append(int(round(a+(b-a)*j/k)))
    SEGEND.append(len(IDX)-1)
ints=[]; ages=[]; meta=[]
for m in MASSES:
    f = os.path.join(D,'%05dM.track.eep'%round(m*100))
    d = np.loadtxt(f)
    n = len(d)
    idx = [i for i in IDX if i<=n]
    nseg = max(s for s in range(len(PRIM)) if PRIM[s]<=n)  # ulaşılan son birincil EEP sırası
    idx = IDX[:SEGEND[nseg]+1]
    r = d[np.array(idx)-1]
    M = r[:,C['M']]
    pp = 10**np.clip(r[:,C['pp']],-40,40); cno = 10**np.clip(r[:,C['cno']],-40,40)
    cols = [np.log10(M)*1e4, r[:,C['L']]*1e3, (r[:,C['T']]-3)*1e4,
            r[:,C['X']]*3e4, r[:,C['Y']]*3e4, r[:,C['C12']]*3e4, r[:,C['O16']]*3e4,
            r[:,C['he']]/M*3e4, r[:,C['co']]/M*3e4, np.minimum(r[:,C['conv']]/M,1)*3e4,
            r[:,C['Tc']]*1e3, r[:,C['rhoc']]*1e3, np.maximum(r[:,C['LH']],-30)*1e3, np.maximum(r[:,C['LHe']],-30)*1e3,
            pp/(pp+cno)*3e4, r[:,C['ph']]]
    A = np.round(np.array(cols).T).astype(np.int16)
    ints.append(A)
    age = r[:,C['age']]
    dt = np.diff(np.concatenate([[0.0],age])).astype(np.float32)
    ages.append(dt)
    flash = bool(n>=605 and d[604,C['deg']]>5)
    meta.append([m,len(idx),nseg,1 if flash else 0])
I = np.concatenate(ints).astype('<i2').tobytes()
Aa = np.concatenate(ages).astype('<f4').tobytes()
bI = base64.b64encode(I).decode(); bA = base64.b64encode(Aa).decode()
# doğrulama için ham (tam çözünürlüklü) referans değerler
def raw(m):
    return np.loadtxt(os.path.join(D,'%05dM.track.eep'%round(m*100)))
d1 = raw(1.0)
sun = {k:float(np.interp(4.57e9,d1[:,0],d1[:,C[k]])) for k in ['L','T','R']}
sb = []
for m,e in [(1.0,300),(1.0,600),(1.0,1500),(3.0,700),(15.0,500),(0.2,300),(36.0,800)]:
    r = raw(m)[e-1]; sb.append([m,e,round(float(r[C['L']]),5),round(float(r[C['T']]),5),round(float(r[C['R']]),5)])
tms = []
for m in [0.8,1.0,1.5,2.0,3.0,5.0,9.0,15.0,20.0,36.0]:
    r = raw(m); tms.append([m,float(r[453,0]-r[201,0])])
wd = []
for m in [1.0,1.5,2.0,3.0,4.0,5.0,6.2,7.2]:
    r = raw(m); wd.append([m, round(float(r[-1,C['M']]),4)])
REF = dict(sun=sun, sb=sb, tms=tms, wd=wd)
meta_s = json.dumps(meta)
src = open('core.js').read()
a = src.index('//VERI-START'); b = src.index('//VERI-END')
new = ('//VERI-START\n// MIST v1.2 [Fe/H]=0, v/vcrit=0,4 EEP izleri; mist_hazirla.py ile üretildi. Sütunlar: bkz. TCOL\n'
       'const TRK_META='+meta_s+';\nconst TRK_IDXSEG='+json.dumps(SEGEND)+';\n'
       'const TRK_INT="'+bI+'";\nconst TRK_AGE="'+bA+'";\nconst MIST_REF='+json.dumps(REF)+';\n')
open('core.js','w').write(src[:a]+new+src[b:])
print('izler',len(MASSES),'nokta',sum(x[1] for x in meta),'bayt',len(bI)+len(bA))
print(json.dumps(REF)[:600])
print(meta)
