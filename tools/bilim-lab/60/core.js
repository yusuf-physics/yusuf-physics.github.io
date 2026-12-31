/*CORE-START*/
// ---------- Bilim Lab 60 · Ötegezegen keşfi: çekirdek ----------
// SI ve astronomi sabitleri (IAU 2015 nominal değerleri, CODATA 2018)
const G=6.67430e-11,GMSUN=1.3271244e20,MSUN=GMSUN/G,RSUN=6.957e8,LSUN=3.828e26,AU=1.495978707e11,PC=3.0856775814913673e16,DAY=86400,YR=365.25*DAY;
const MEARTH=5.9722e24,REARTH=6.3781e6,MJUP=1.89813e27,RJUP=7.1492e7,SIGMA=5.670374419e-8,TSUN=5772;
// Rastgele sayı: sfc32 + Box–Muller
function rng(seed){let a=0x9e3779b9,b=0x243f6a88,c=0xb7e15162,d=(seed>>>0)||1;const f=()=>{a>>>=0;b>>>=0;c>>>=0;d>>>=0;let t=(a+b)|0;a=b^(b>>>9);b=(c+(c<<3))|0;c=(c<<21)|(c>>>11);d=(d+1)|0;t=(t+d)|0;c=(c+t)|0;return(t>>>0)/4294967296;};for(let i=0;i<15;i++)f();return f;}
function gauss(R){let u=0;while(u===0)u=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R());}
// ---------- Kepler ----------
// E − e sin E = M; Newton–Raphson, e < 1 için E0 = M + 0,85 e işaret(sin M) başlangıcı (Danby)
function keplerE(M,e){M=M%(2*Math.PI);if(M<0)M+=2*Math.PI;let E=e<0.8?M:M+0.85*e*Math.sign(Math.sin(M)||1);
 for(let k=0;k<50;k++){const f=E-e*Math.sin(E)-M,d=f/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-14)break;}return E;}
const trueAnom=(E,e)=>2*Math.atan2(Math.sqrt(1+e)*Math.sin(E/2),Math.sqrt(1-e)*Math.cos(E/2));
// Yarı büyük eksen (m) ↔ dönem (s), Kepler III: P² = 4π² a³ / G(M* + Mp)
const periodOf=(a,Ms,Mp=0)=>2*Math.PI*Math.sqrt(a**3/(G*(Ms+Mp)));
const smaOf=(P,Ms,Mp=0)=>Math.cbrt(G*(Ms+Mp)*P*P/(4*Math.PI**2));
// Gezegenin konumu (göreli yörünge, m). Gözlemci +Z yönünde (Winn 2010 uzlaşımı):
// X = −r cos(ω+f), Y = −r sin(ω+f) cos i, Z = r sin(ω+f) sin i. Transit: ω + f = 90°.
function planetPos(p,t){const n=2*Math.PI/p.P,M=n*(t-p.tp),E=keplerE(M,p.e),f=trueAnom(E,p.e),r=p.a*(1-p.e*Math.cos(E)),w=p.w+f;
 return{X:-r*Math.cos(w),Y:-r*Math.sin(w)*Math.cos(p.i),Z:r*Math.sin(w)*Math.sin(p.i),r,f,E,xo:r*Math.cos(f),yo:r*Math.sin(f)};}
// Yıldızın dikine hızı (uzaklaşma +): v = K [cos(ω+f) + e cos ω]
function rvSemi(p,Ms){return (2*Math.PI*G/p.P)**(1/3)*p.m*Math.sin(p.i)/(Ms+p.m)**(2/3)/Math.sqrt(1-p.e*p.e);}
function rvStar(planets,Ms,t){let v=0;for(const p of planets){const K=rvSemi(p,Ms),q=planetPos(p,t);v+=K*(Math.cos(p.w+q.f)+p.e*Math.cos(p.w));}return v;}
// K, P, M* ve e verildiğinde Mp sin i (Mp, M*'ya eklenir; yineleme)
function msiniFromK(K,P,Ms,e=0){let m=K*Math.sqrt(1-e*e)*Ms**(2/3)/(2*Math.PI*G/P)**(1/3);for(let k=0;k<30;k++)m=K*Math.sqrt(1-e*e)*(Ms+m)**(2/3)/(2*Math.PI*G/P)**(1/3);return m;}
// Ilk transit anı: ω + f = π/2 olan gerçek anomaliden periastron zamanı
function tpForTransit(p,t0){const f=Math.PI/2-p.w,E=2*Math.atan2(Math.sqrt(1-p.e)*Math.sin(f/2),Math.sqrt(1+p.e)*Math.cos(f/2)),M=E-p.e*Math.sin(E);return t0-M*p.P/(2*Math.PI);}
// ---------- Işık eğrisi ----------
// Kenar kararması: I(μ) = 1 − u1(1−μ) − u2(1−μ)²; yıldız diski yarıçapı 1.
const ldI=(r,u1,u2)=>{const mu=Math.sqrt(Math.max(0,1-r*r));return 1-u1*(1-mu)-u2*(1-mu)**2;};
// Tekdüze disk için kesin örtüşme alanı (yıldız yarıçapı 1, gezegen k, merkezler arası d)
function overlapArea(k,d){if(d>=1+k)return 0;if(d<=1-k)return Math.PI*k*k;if(d<=k-1)return Math.PI;
 const a1=Math.acos(Math.max(-1,Math.min(1,(d*d+1-k*k)/(2*d)))),a2=Math.acos(Math.max(-1,Math.min(1,(d*d+k*k-1)/(2*d*k))));
 return a1+k*k*a2-0.5*Math.sqrt(Math.max(0,(-d+1+k)*(d+1-k)*(d-1+k)*(d+1+k)));}
// Kenar kararmalı akı kaybı: yıldız halkalara bölünür, her halkanın gezegen diskinin içinde kalan yayı kesin hesaplanır.
function transitDrop(k,d,u1,u2,n=96){if(d>=1+k||k<=0)return 0;const r0=Math.max(0,d-k),r1=Math.min(1,d+k);let s=0;
 // halka sınırları Gauss–Legendre yerine orta nokta; sınır yakınında karekök tekilliği için r = r0 + (r1−r0) sin²(θ) dönüşümü
 for(let j=0;j<n;j++){const th=(j+0.5)/n*Math.PI/2,u=Math.sin(th)**2,r=r0+(r1-r0)*u,dr=(r1-r0)*2*Math.sin(th)*Math.cos(th)*(Math.PI/2)/n;
  let ang;if(r<=k-d)ang=2*Math.PI;else if(r<=d-k||r>=d+k)ang=0;else{const c=(r*r+d*d-k*k)/(2*r*d);ang=2*Math.acos(Math.max(-1,Math.min(1,c)));}
  s+=ldI(r,u1,u2)*ang*r*dr;}
 return s/(Math.PI*(1-u1/3-u2/6));}
// Bütün sistemin bağıl akısı (1 = transit dışı yıldız). Yansıyan ışık (Lambert evresi) ve ikincil tutulma isteğe bağlı.
function fluxAt(sys,t,o={}){const Rs=sys.Rs;let F=1,Fp=0;for(const p of sys.planets){const q=planetPos(p,t),d=Math.hypot(q.X,q.Y)/Rs,k=p.R/Rs;
  if(q.Z>0)F-=transitDrop(k,d,sys.u1,sys.u2,o.n||64);
  if(o.refl&&p.Ag>0){const cz=-q.Z/q.r; // gezegenin aydınlık yüzünün görünen kesri (Lambert)
   const al=Math.acos(Math.max(-1,Math.min(1,cz))),phi=(Math.sin(al)+(Math.PI-al)*Math.cos(al))/Math.PI;let fp=p.Ag*(p.R/q.r)**2*phi;
   if(q.Z<0)fp*=1-overlapArea(1/k,d/k)/Math.PI; // gezegen yıldızın arkasında: ikincil tutulma (gezegen yarıçapına göre ölçeklenmiş örtüşme)
   Fp+=fp;}}
 return F+Fp;}
// ---------- Transit geometrisi (Winn 2010) ----------
function transitInfo(p,Ms,Rs){const a=p.a,k=p.R/Rs,b=a*Math.cos(p.i)/Rs*(1-p.e*p.e)/(1+p.e*Math.sin(p.w)),es=Math.sqrt(1-p.e*p.e)/(1+p.e*Math.sin(p.w));
 const arg=Rs/a*Math.sqrt(Math.max(0,(1+k)**2-b*b))/Math.sin(p.i),T14=b<1+k?p.P/Math.PI*Math.asin(Math.min(1,arg))*es:0;
 const arg2=Rs/a*Math.sqrt(Math.max(0,(1-k)**2-b*b))/Math.sin(p.i),T23=b<1-k?p.P/Math.PI*Math.asin(Math.min(1,arg2))*es:0;
 const prob=(Rs+p.R)/a*(1+p.e*Math.sin(p.w))/(1-p.e*p.e);return{b,k,depth:k*k,T14,T23,prob,transits:b<1+k};}
// ---------- Yıldız ve iklim ----------
const lumOf=(Rs,T)=>4*Math.PI*Rs*Rs*SIGMA*T**4;
// Denge sıcaklığı (tam ısı dağılımı): T_eq = T* √(R*/2a) (1 − A)^{1/4}
const teq=(T,Rs,a,A=0.3)=>T*Math.sqrt(Rs/(2*a))*(1-A)**0.25;
// Kopparapu ve ark. 2014 (ApJL 787, L29), 1 Dünya kütleli gezegen: S_eff = S0 + aT + bT² + cT³ + dT⁴, T = T_eff − 5780 K (2600–7200 K)
const HZC={rv:[1.776,2.136e-4,2.533e-8,-1.332e-11,-3.097e-15],rg:[1.107,1.332e-4,1.58e-8,-8.308e-12,-1.931e-15],mg:[0.356,6.171e-5,1.698e-9,-3.198e-12,-5.575e-16],em:[0.32,5.547e-5,1.526e-9,-2.874e-12,-5.011e-16]};
function seffHZ(key,T){const c=HZC[key],x=Math.max(2600,Math.min(7200,T))-5780;return c[0]+c[1]*x+c[2]*x*x+c[3]*x**3+c[4]*x**4;}
// HZ sınırı (AU): d = √(L/L☉ / S_eff)
const hzAU=(key,T,L)=>Math.sqrt(L/LSUN/seffHZ(key,T));
// Gökyüzünde yıldızın salınımı (astrometri): α = (Mp/M*) a / d
const astroAmp=(p,Ms,dist)=>p.m/(Ms+p.m)*p.a/dist; // radyan
const RAD2UAS=180/Math.PI*3600*1e6;
// Kar çizgisi (yaklaşık, Hayashi 1981 ölçeklemesi): 2,7 AU (L/L☉)^{1/2}
const snowAU=L=>2.7*Math.sqrt(L/LSUN);
// ---------- Periyodogramlar ----------
// Kutu en küçük kareler (BLS, Kovács, Zucker ve Mazeh 2002): her deneme dönemi için katlanmış veride en iyi kutu
function bls(t,y,o){const N=t.length;let w=0,ym=0;for(let i=0;i<N;i++)ym+=y[i];ym/=N;const yy=new Float64Array(N);for(let i=0;i<N;i++)yy[i]=y[i]-ym;
 const nb=o.nb||300,qs=o.qs||[0.01,0.02,0.04,0.08],fmin=1/o.Pmax,fmax=1/o.Pmin,T=Math.max(...t)-Math.min(...t),df=(o.ofac||1)*Math.min(...qs)/T/3;
 const nf=Math.min(o.nfmax||20000,Math.ceil((fmax-fmin)/df)+1),P=new Float64Array(nf),SR=new Float64Array(nf);let best={sr:-1};
 const bs=new Float64Array(nb),bn=new Float64Array(nb),t00=t[0];
 for(let j=0;j<nf;j++){const f=fmin+(fmax-fmin)*j/Math.max(1,nf-1);bs.fill(0);bn.fill(0);
  for(let i=0;i<N;i++){let ph=((t[i]-t00)*f)%1;if(ph<0)ph+=1;const b=(ph*nb)|0;bs[b]+=yy[i];bn[b]++;}
  let srj=0,bj=null;for(const q of qs){const m=Math.max(1,Math.round(q*nb));let s=0,n=0;for(let b=0;b<m;b++){s+=bs[b];n+=bn[b];}
   for(let b0=0;b0<nb;b0++){if(n>2&&n<N-2){const r=n/N,v=s*s/(N*N)/(r*(1-r));if(v>srj){srj=v;bj={b0,m,s,n,q};}}const ba=b0,bz=(b0+m)%nb;s+=bs[bz]-bs[ba];n+=bn[bz]-bn[ba];}}
  P[j]=1/f;SR[j]=Math.sqrt(srj);if(SR[j]>best.sr&&bj){const r=bj.n/N;best={sr:SR[j],P:1/f,f,q:bj.q,depth:-(bj.s/bj.n)*(1/(1-r)),t0:t00+((bj.b0+bj.m/2)/nb)/f,n:bj.n};}}
 // tepe çevresinde ince tarama (ızgaranın 1/20'si adımla) ve daha ince katlama
 if(best.f&&!o.noRefine){const b2=bls(t,y,Object.assign({},o,{Pmin:1/(best.f+2*(fmax-fmin)/nf),Pmax:1/(best.f-2*(fmax-fmin)/nf),nfmax:81,ofac:0.01,nb:Math.max(nb,600),noRefine:true}));if(b2.best.sr>=best.sr*0.98)best=Object.assign(b2.best,{sr:Math.max(best.sr,b2.best.sr)});}
 return{P,SR,best};}
// Genelleştirilmiş Lomb–Scargle (Zechmeister ve Kürster 2009): ağırlıklı, kayan ortalamalı sinüs uydurma
function gls(t,y,sig,fmin,fmax,nf){const N=t.length,w=new Float64Array(N);let W=0;for(let i=0;i<N;i++){w[i]=1/(sig[i]*sig[i]);W+=w[i];}for(let i=0;i<N;i++)w[i]/=W;
 let Y=0;for(let i=0;i<N;i++)Y+=w[i]*y[i];let YY=0;for(let i=0;i<N;i++)YY+=w[i]*(y[i]-Y)**2;
 const F=new Float64Array(nf),Pw=new Float64Array(nf);let best={p:-1};
 for(let j=0;j<nf;j++){const f=fmin*(fmax/fmin)**(j/(nf-1)),om=2*Math.PI*f;let C=0,S=0,YC=0,YS=0,CC=0,SS=0,CS=0;
  for(let i=0;i<N;i++){const c=Math.cos(om*t[i]),s=Math.sin(om*t[i]),wi=w[i];C+=wi*c;S+=wi*s;YC+=wi*y[i]*c;YS+=wi*y[i]*s;CC+=wi*c*c;SS+=wi*s*s;CS+=wi*c*s;}
  YC-=Y*C;YS-=Y*S;CC-=C*C;SS-=S*S;CS-=C*S;const D=CC*SS-CS*CS,p=(SS*YC*YC+CC*YS*YS-2*CS*YC*YS)/(YY*D);F[j]=f;Pw[j]=p;
  if(p>best.p){const a=(YC*SS-YS*CS)/D,b=(YS*CC-YC*CS)/D;best={p,f,P:1/f,K:Math.hypot(a,b),a,b,c0:Y-a*C-b*S};}}
 // yanlış alarm olasılığı (Zechmeister ve Kürster 2009, denk. 24): FAP ≈ 1 − [1 − (1−p)^((N−3)/2)]^M, M ≈ T Δf
 const T=t[N-1]-t[0],M=Math.max(1,T*(fmax-fmin));const x=Math.pow(Math.max(0,1-Math.min(best.p,1)),(N-3)/2);best.fap=x>=1?1:-Math.expm1(M*Math.log1p(-x));return{F,P:Pw,best};}
// Sabit dönemde sinüs uydurma artıkları (önceden beyazlatma)
function sineResid(t,y,sig,P){const N=t.length,om=2*Math.PI/P;let A=[[0,0,0],[0,0,0],[0,0,0]],B=[0,0,0];for(let i=0;i<N;i++){const v=[Math.cos(om*t[i]),Math.sin(om*t[i]),1],w=1/sig[i]**2;for(let a=0;a<3;a++){B[a]+=w*v[a]*y[i];for(let b=0;b<3;b++)A[a][b]+=w*v[a]*v[b];}}
 const x=solve3(A,B);return{res:t.map((ti,i)=>y[i]-x[0]*Math.cos(om*ti)-x[1]*Math.sin(om*ti)-x[2]),K:Math.hypot(x[0],x[1]),c:x};}
function solve3(A,B){const M=A.map((r,i)=>[...r,B[i]]);for(let c=0;c<3;c++){let p=c;for(let r=c+1;r<3;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<3;r++)if(r!==c){const f=M[r][c]/M[c][c];for(let k=c;k<4;k++)M[r][k]-=f*M[c][k];}}return M.map((r,i)=>r[3]/r[i]);}
// ---------- Algılama eşikleri ----------
// Transit sinyal/gürültü: SNR = δ/σ √(n_transit noktası); RV: SNR ≈ K/σ √(N/2)
const snrTransit=(depth,sig,nIn)=>depth/sig*Math.sqrt(Math.max(0,nIn));
const snrRV=(K,sig,N)=>K/sig*Math.sqrt(N/2);
// Kütle–yarıçap: kayalık (Dünya bileşimi) için Zeng ve ark. 2016 yaklaşımı R ≈ M^{0,27}; su %50 için ≈ 1,24 M^{0,27}; Chen ve Kipping 2017 Neptün dalı R ≈ 0,81 M^{0,59}
const mrRock=m=>m**0.27,mrWater=m=>1.24*m**0.27,mrCK=m=>m<2.04?1.008*m**0.279:m<132?0.808*m**0.589:17.7*m**-0.044;
// ---------- Katalog ----------
const METH={T:'Transit',R:'Dikine hız',M:'Mikromercek',I:'Doğrudan görüntüleme',V:'Transit zamanlaması (TTV)',A:'Astrometri',E:'Tutulma zamanlaması',O:'Parlaklık modülasyonu',P:'Pulsar zamanlaması',S:'Titreşim zamanlaması',D:'Disk kinematiği'};
function parseCat(s){return s.split('\n').map(l=>{const a=l.split(';'),num=v=>v===''?NaN:parseFloat(v.replace(/^[*~]/,''));
 return{n:a[0],m:a[1],y:1900+(+a[2]),P:num(a[3]),M:num(a[4]),ms:a[4].startsWith('*'),R:num(a[5]),S:num(a[6]),T:num(a[7]),e:a[8]===''?0:+a[8],d:num(a[9])};});}
// ---------- Gerçek yıldızlar (NASA Ötegezegen Arşivi bileşik parametreleri; Güneş: IAU nominal) ----------
// [ad, T_eff (K), R (R☉), M (M☉), uzaklık (pc), tayf]
const STARS=[['Güneş',5772,1,1,10,'G2 V'],['Proxima Centauri',2900,0.141,0.1221,1.301,'M5,5 V'],['TRAPPIST-1',2566,0.1192,0.0898,12.43,'M8 V'],['Kepler-186',3755,0.523,0.544,177.6,'M1 V'],
 ['51 Pegasi',5761,1.19,1.07,15.46,'G2 IV'],['HD 209458',6091,1.19,1.23,48.3,'G0 V'],['HD 80606',5565,1.05,1.05,66.47,'G5 V'],['WASP-12',6265,1.69,1.325,427.2,'F9 V'],
 ['K2-18',3457,0.411,0.359,38.03,'M2,5 V'],['TOI-700',3459,0.4104,0.417,31.13,'M2 V'],['Kepler-452',5757,1.11,1.037,551.7,'G2 V'],['KELT-9',9270,2.418,2.32,204.5,'B9,5–A0'],
 ['55 Cancri A',5172,0.943,0.905,12.59,'K0 IV–V'],['Kepler-11',5680,1.065,0.961,646,'G6 V'],['HD 189733',5052,0.75,0.79,19.76,'K1,5 V'],['LHS 1140',3096,0.2159,0.1844,14.99,'M4,5 V']];
// Kendi gezegenlerimizin değerleri (NASA gezegen bilgi sayfaları, ortalama yarıçap)
const SOLAR=[['Merkür',0.0553,0.383,0.387,0.2056,0.142],['Venüs',0.815,0.949,0.723,0.0068,0.689],['Dünya',1,1,1,0.0167,0.434],['Mars',0.107,0.532,1.524,0.0934,0.17],['Jüpiter',317.8,11.21,5.204,0.0484,0.538],['Satürn',95.2,9.45,9.583,0.0539,0.499],['Uranüs',14.5,4.01,19.19,0.0473,0.488],['Neptün',17.1,3.88,30.07,0.0086,0.442]];
// ---------- Testler ----------
function runTests(catText){const rows=[],P=(n,c,q,r,e,ok)=>rows.push([n,c,q,r,e,ok?'geçti':'kaldı']);const f=(v,d=3)=>(Math.round(v*10**d)/10**d).toString().replace('.',',').replace('-','−');
 const ex=v=>{const e=Math.floor(Math.log10(Math.abs(v)));return f(v/10**e,2)+'e'+(e<0?'−':'')+Math.abs(e);};
 // 1 Kepler denklemi
 let worst=0;for(const e of[0,0.3,0.7,0.9,0.97,0.99])for(let j=0;j<200;j++){const M=j/200*2*Math.PI,E=keplerE(M,e);let r=E-e*Math.sin(E)-M;r=Math.abs(Math.atan2(Math.sin(r),Math.cos(r)));worst=Math.max(worst,r);}
 P('Kepler denklemi E − e sin E = M','e = 0 … 0,99, 1200 nokta','en büyük artık (rad)',ex(worst||1e-17),'< 10⁻¹²',worst<1e-12);
 // 2 Kepler III: Dünya
 const Pe=periodOf(AU,MSUN,MEARTH)/DAY,Pj=periodOf(5.2038*AU,MSUN,MJUP)/YR;P('Kepler’in üçüncü yasası','a = 1 AU, Güneş + Dünya; a = 5,2038 AU, Jüpiter','dönem: Dünya (gün) · Jüpiter (yıl)',f(Pe,2)+' · '+f(Pj,2),'365,26 · 11,86',Math.abs(Pe-365.256)<0.05&&Math.abs(Pj-11.862)<0.02);
 // 3 RV yarı genliği
 const Kj=rvSemi({P:4332.59*DAY,m:MJUP,i:Math.PI/2,e:0.0489},MSUN),Ke=rvSemi({P:365.256*DAY,m:MEARTH,i:Math.PI/2,e:0.0167},MSUN);
 P('Dikine hız yarı genliği K','Jüpiter ve Dünya, Güneş’in çevresinde, kenardan bakış','K (m/s): Jüpiter · Dünya',f(Kj,2)+' · '+f(Ke,3),'12,5 · 0,089 (ders kitabı)',Math.abs(Kj-12.5)<0.15&&Math.abs(Ke-0.0895)<0.002);
 // 4 51 Peg b: K'dan en küçük kütle
 const m51=msiniFromK(55.9,4.2308*DAY,1.07*MSUN,0.006)/MJUP;P('51 Pegasi b: K’dan en küçük kütle','K = 55,9 m/s, P = 4,2308 gün, M* = 1,07 M☉','M sin i (M♃)',f(m51,3),'≈ 0,46 (Mayor ve Queloz 1995: 0,47)',Math.abs(m51-0.462)<0.02);
 // 5 Transit derinliği ve süresi: Dünya ve Jüpiter
 const ti=transitInfo({a:AU,R:REARTH,P:365.256*DAY,e:0,w:Math.PI/2,i:Math.PI/2},MSUN,RSUN),tj=transitInfo({a:5.2038*AU,R:RJUP,P:4332.59*DAY,e:0,w:Math.PI/2,i:Math.PI/2},MSUN,RSUN);
 P('Transit derinliği, süresi, olasılığı','Dünya ve Jüpiter, merkezî transit, Güneş','derinlik ppm · T₁₄ (sa) · olasılık (Dünya); derinlik % (Jüpiter)',f(ti.depth*1e6,1)+' · '+f(ti.T14/3600,2)+' · %'+f(ti.prob*100,3)+'; %'+f(tj.depth*100,2),'84 · 13,0 · %0,47; %1,06',Math.abs(ti.depth*1e6-84)<1&&Math.abs(ti.T14/3600-13)<0.2&&Math.abs(ti.prob*100-0.468)<0.01&&Math.abs(tj.depth*100-1.056)<0.01);
 // 6 Halkalı integral ↔ kesin örtüşme (tekdüze disk)
 let e6=0;for(const k of[0.01,0.1,0.3,0.5])for(let j=0;j<=40;j++){const d=j/40*(1+k);const a=transitDrop(k,d,0,0,200),b=overlapArea(k,d)/Math.PI;e6=Math.max(e6,Math.abs(a-b)/(k*k));}
 P('Işık eğrisi integrali ↔ kesin geometri','kenar kararmasız disk, k = 0,01 … 0,5, 164 konum','en büyük hata / k²',ex(e6),'< 10⁻³',e6<1e-3);
 // 7 Kenar kararması: küçük gezegen merkezde δ = k² / (1 − u1/3 − u2/6)
 const u1=0.4,u2=0.26,dc=transitDrop(0.01,0,u1,u2,200)/1e-4,dt=1/(1-u1/3-u2/6),de=transitDrop(0.01,0.95,u1,u2,200)/1e-4,dte=ldI(0.95,u1,u2)/(1-u1/3-u2/6);
 P('Kenar kararması','u₁ = 0,4, u₂ = 0,26, k = 0,01; merkezde ve kenara yakın (d = 0,95)','δ / k²: merkez · kenar',f(dc,4)+' · '+f(de,4),f(dt,4)+' · '+f(dte,4)+' (küçük gezegen sınırı)',Math.abs(dc-dt)<2e-3&&Math.abs(de-dte)<0.01);
 // 8 Yörünge: momentum ve enerji (kütle merkezi), açısal momentum
 {const p={P:111.4367*DAY,e:0.9318,w:5.84,i:Math.PI/2,m:4.2*MJUP,tp:0};const Ms=1.05*MSUN;p.a=smaOf(p.P,Ms,p.m);let eErr=0,hErr=0;const mu=G*(Ms+p.m),E0=-mu/(2*p.a),h0=Math.sqrt(mu*p.a*(1-p.e*p.e));
  for(let j=0;j<400;j++){const t=j/400*p.P,dt=1e-3*DAY,a=planetPos(p,t),b=planetPos(p,t+dt);const vx=(b.xo-a.xo)/dt,vy=(b.yo-a.yo)/dt,x=(a.xo+b.xo)/2,y=(a.yo+b.yo)/2,r=Math.hypot(x,y);
   eErr=Math.max(eErr,Math.abs((0.5*(vx*vx+vy*vy)-mu/r)/E0-1));hErr=Math.max(hErr,Math.abs((x*vy-y*vx)/h0-1));}
  P('Eksantrik yörünge: enerji ve açısal momentum','HD 80606 b, e = 0,932, 400 nokta (sayısal türev)','en büyük bağıl sapma: enerji · açısal momentum',ex(eErr)+' · '+ex(hErr),'< 10⁻⁴ (türev hatası)',eErr<1e-4&&hErr<1e-4);}
 // 9 RV eğrisinin ortalaması sıfır (zaman ortalaması) ve K'nın tepeden tepeye yarısı
 {const p={P:10*DAY,e:0.6,w:1,i:1.2,m:MJUP,tp:0};p.a=smaOf(p.P,MSUN,p.m);const K=rvSemi(p,MSUN);let s=0,mx=-1e9,mn=1e9;const N=20000;for(let j=0;j<N;j++){const v=rvStar([p],MSUN,j/N*p.P);s+=v;mx=Math.max(mx,v);mn=Math.min(mn,v);}
  P('Eksantrik dikine hız eğrisi','e = 0,6, ω = 57°, i = 69°, 20 000 nokta','⟨v⟩ / K · (en büyük − en küçük) / 2K',ex(Math.abs(s/N/K)||1e-17)+' · '+f((mx-mn)/(2*K),5),'0 · 1',Math.abs(s/N/K)<1e-4&&Math.abs((mx-mn)/(2*K)-1)<1e-4);}
 // 10 BLS: HD 209458 b benzeri transit gürültülü veride bulunur
 {const R=rng(209458),sys={Rs:1.19*RSUN,u1:0.4,u2:0.26,planets:[]};const p={P:3.52474859*DAY,e:0,w:Math.PI/2,i:86.71*Math.PI/180,m:0.69*MJUP,R:1.39*RJUP,tp:0};p.a=smaOf(p.P,1.23*MSUN,p.m);p.tp=tpForTransit(p,1.3*DAY);sys.planets.push(p);
  const t=[],y=[];for(let j=0;j<27*48;j++){const tt=j/48;t.push(tt);y.push(fluxAt(sys,tt*DAY,{n:40})+gauss(R)*2000e-6);}
  const B=bls(t,y,{Pmin:1,Pmax:10,nb:200,qs:[0.015,0.025,0.04]});const er=Math.abs(B.best.P/3.52474859-1);
  P('Kutu en küçük kareler (BLS)','HD 209458 b benzeri, 27 gün, 30 dk aralık, gürültü 2000 ppm','bulunan dönem (gün) · derinlik (ppm)',f(B.best.P,4)+' · '+f(B.best.depth*1e6,0),'3,5247 · ≈ 14 600 (k² = 0,0143, kenar kararmasıyla biraz daha derin)',er<0.002&&Math.abs(B.best.depth*1e6-14000)<3000);}
 // 11 GLS: 51 Peg b benzeri RV
 {const R=rng(51),p={P:4.2308*DAY,e:0,w:0,i:Math.PI/2,m:0.462*MJUP,tp:0.7*DAY};p.a=smaOf(p.P,1.07*MSUN,p.m);const t=[],y=[],s=[];let tt=0;for(let j=0;j<40;j++){tt+=1+Math.floor(R()*3)+R()*0.2;t.push(tt);y.push(rvStar([p],1.07*MSUN,tt*DAY)+gauss(R)*13);s.push(13);}
  const L=gls(t,y,s,1/100,1/1.2,8000),m=msiniFromK(L.best.K,L.best.P*DAY,1.07*MSUN)/MJUP;
  P('Genelleştirilmiş Lomb–Scargle','51 Peg b benzeri, 40 düzensiz gece, σ = 13 m/s (1995 duyarlılığı)','dönem (gün) · K (m/s) · M sin i (M♃) · yanlış alarm olasılığı',f(L.best.P,3)+' · '+f(L.best.K,1)+' · '+f(m,2)+' · '+ex(L.best.fap),'4,231 · 55,9 · 0,46 · < 10⁻³',Math.abs(L.best.P-4.2308)<0.01&&Math.abs(L.best.K-55.9)<6&&L.best.fap<1e-3);}
 // 12 Kopparapu yaşanabilir bölge (Güneş)
 {const i=hzAU('rg',5780,LSUN),o=hzAU('mg',5780,LSUN),iv=hzAU('rv',5780,LSUN),om=hzAU('em',5780,LSUN);P('Yaşanabilir bölge (Kopparapu ve ark. 2014)','Güneş, 1 Dünya kütleli gezegen','iç (kaçak sera) · dış (en büyük sera) · iyimser sınırlar (AU)',f(i,3)+' · '+f(o,3)+' · '+f(iv,3)+'–'+f(om,3),'0,950 · 1,676 · 0,750–1,768',Math.abs(i-0.950)<0.002&&Math.abs(o-1.676)<0.003&&Math.abs(iv-0.750)<0.002&&Math.abs(om-1.768)<0.003);}
 // 13 Denge sıcaklığı
 {const te=teq(TSUN,RSUN,AU,0.306),tt=teq(2566,0.1192*RSUN,0.02925*AU,0);P('Denge sıcaklığı','Dünya (A = 0,306); TRAPPIST-1 e (A = 0)','T_eq (K)',f(te,1)+' · '+f(tt,1),'254 (NASA bilgi sayfası) · 250 (arşiv: 249,7)',Math.abs(te-254)<1.5&&Math.abs(tt-250)<3);}
 // 14 Astrometri: Jüpiter'in Güneş'e etkisi 10 pc'den
 {const a=astroAmp({m:MJUP,a:5.2038*AU},MSUN,10*PC)*RAD2UAS;P('Astrometrik salınım','Güneş + Jüpiter, 10 pc uzaklıktan','yarı genlik (µas)',f(a,0),'≈ 497 (a M♃/M☉ / d)',Math.abs(a-497)<5);}
 // 15 TRAPPIST-1 dönemleri: Kepler III ile a ve rezonans oranları
 {const Ms=0.0898*MSUN,per=[1.510826,2.421937,4.049219,6.101013,9.207540,12.352446,18.772866],aa=[0.01154,0.01580,0.02227,0.02925,0.03849,0.04683,0.06189];let ea=0;per.forEach((p,j)=>{ea=Math.max(ea,Math.abs(smaOf(p*DAY,Ms)/AU/aa[j]-1));});
  const r=per.slice(1).map((p,j)=>p/per[j]);P('TRAPPIST-1: Kepler III ve rezonans zinciri','7 gezegen, M* = 0,0898 M☉ (Agol ve ark. 2021)','a’nın arşivden en büyük sapması · ardışık dönem oranları',pct(ea)+' · '+r.map(v=>f(v,3)).join(' '),'< %1,5 · tam oranlardan (8/5, 5/3, 3/2, 3/2, 4/3, 3/2) en çok %1,5 sapma',ea<0.015&&[1.6,5/3,1.5,1.5,4/3,1.5].every((v,j)=>Math.abs(r[j]/v-1)<0.015));}
 function pct(v){return '%'+f(v*100,2);}
 // 16 Katalog
 if(catText){const C=parseCat(catText),cnt={};for(const p of C)cnt[p.m]=(cnt[p.m]||0)+1;const tot=C.length,tr=cnt.T||0,rv=cnt.R||0;
  P('Gerçek katalog','NASA Ötegezegen Arşivi, bileşik parametre tablosu (tartışmalılar hariç)','gezegen · transit · dikine hız · toplam = Σ yöntem',tot+' · '+tr+' · '+rv+' · '+(Object.values(cnt).reduce((a,b)=>a+b,0)===tot?'evet':'hayır'),'transit ≈ %74, dikine hız ≈ %19',tr/tot>0.7&&tr/tot<0.8&&rv/tot>0.15&&rv/tot<0.22);
  // 17 Bulunan küçük gezegenlerin yarıçap dağılımı: en kalabalık kutu alt-Neptünlerde (2–3 R⊕)
  const rs=C.filter(p=>p.m==='T'&&p.R>0&&p.P<100&&p.R<6).map(p=>Math.log10(p.R));let bx=0,bn=-1;for(let x=0;x<0.78;x+=0.03){const n=rs.filter(v=>v>=x&&v<x+0.03).length;if(n>bn){bn=n;bx=x;}}
  const mode=10**(bx+0.015),nS=rs.filter(v=>v<Math.log10(1.25)).length,nM=rs.filter(v=>v>=Math.log10(2)&&v<Math.log10(3)).length;
  P('Transit gezegenlerinin yarıçap dağılımı','P < 100 gün, R < 6 R⊕; log R’de 0,03 genişlikli kutular','en kalabalık kutu (R⊕) · R < 1,25 · 2–3 R⊕ gezegen sayısı',f(mode,2)+' · '+nS+' · '+nM,'alt-Neptünler (2–3 R⊕) en kalabalık (Fulton ve ark. 2017)',mode>2&&mode<3&&nM>2*nS);}
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={G,MSUN,RSUN,LSUN,AU,PC,DAY,YR,MEARTH,REARTH,MJUP,RJUP,TSUN,rng,gauss,keplerE,trueAnom,periodOf,smaOf,planetPos,rvSemi,rvStar,msiniFromK,tpForTransit,ldI,overlapArea,transitDrop,fluxAt,transitInfo,lumOf,teq,seffHZ,hzAU,astroAmp,RAD2UAS,snowAU,bls,gls,sineResid,snrTransit,snrRV,mrRock,mrWater,mrCK,METH,parseCat,STARS,SOLAR,runTests:()=>runTests(require('fs').readFileSync(__dirname+'/catalog.txt','utf8'))};
