/*CORE-START*/
const AU={E:27.211386,t:24.188843,L:0.0529177};
function makeFFT(N){
  const lg=Math.log2(N),rev=new Uint32Array(N),cs=new Float64Array(N/2),sn=new Float64Array(N/2);
  for(let i=0;i<N;i++){let r=0;for(let b=0;b<lg;b++)r|=((i>>b)&1)<<(lg-1-b);rev[i]=r;}
  for(let i=0;i<N/2;i++){cs[i]=Math.cos(-2*Math.PI*i/N);sn[i]=Math.sin(-2*Math.PI*i/N);}
  return function(re,im,inv){
    for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
    const sg=inv?-1:1;
    for(let s=2;s<=N;s<<=1){const h=s>>1,st=N/s;
      for(let a=0;a<N;a+=s)for(let j=0;j<h;j++){const c=cs[j*st],d=sg*sn[j*st],p=a+j,q=p+h;
        const tr=re[q]*c-im[q]*d,ti=re[q]*d+im[q]*c;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;}}
    if(inv){for(let i=0;i<N;i++){re[i]/=N;im[i]/=N;}}
  };
}
function makeSim(N,L,absorb){
  const S={N,L,dx:L/N,x:new Float64Array(N),k:new Float64Array(N),V:new Float64Array(N),W:new Float64Array(N),
    re:new Float64Array(N),im:new Float64Array(N),t:0,dt:0.01,absL:0,absR:0,fft:makeFFT(N),
    pc:new Float64Array(N),ps:new Float64Array(N),kc:new Float64Array(N),ks:new Float64Array(N),wd:new Float64Array(N)};
  for(let i=0;i<N;i++){S.x[i]=-L/2+i*S.dx;S.k[i]=2*Math.PI/L*(i<N/2?i:i-N);}
  const wA=14;
  for(let i=0;i<N;i++){const d=Math.abs(S.x[i])-(L/2-wA);S.W[i]=absorb&&d>0?3*(d/wA)**2:0;}
  S.prep=function(){const dt=S.dt;
    for(let i=0;i<N;i++){const p=-S.V[i]*dt/2;S.pc[i]=Math.cos(p);S.ps[i]=Math.sin(p);
      const q=-S.k[i]*S.k[i]/2*dt;S.kc[i]=Math.cos(q);S.ks[i]=Math.sin(q);S.wd[i]=Math.exp(-S.W[i]*dt);}};
  const mul=(re,im,c,s)=>{for(let i=0;i<N;i++){const a=re[i],b=im[i];re[i]=a*c[i]-b*s[i];im[i]=a*s[i]+b*c[i];}};
  S.step=function(n){const re=S.re,im=S.im;
    for(let m=0;m<n;m++){mul(re,im,S.pc,S.ps);S.fft(re,im,false);mul(re,im,S.kc,S.ks);S.fft(re,im,true);mul(re,im,S.pc,S.ps);
      for(let i=0;i<N;i++){const w=S.wd[i];if(w<1){const p=re[i]*re[i]+im[i]*im[i];re[i]*=w;im[i]*=w;const lost=p*(1-w*w)*S.dx;if(i<N/2)S.absL+=lost;else S.absR+=lost;}}
      S.t+=S.dt;}};
  S.packet=function(x0,k0,sg){S.t=0;S.absL=0;S.absR=0;const A=Math.pow(2*Math.PI*sg*sg,-0.25);
    for(let i=0;i<N;i++){const g=A*Math.exp(-((S.x[i]-x0)**2)/(4*sg*sg));S.re[i]=g*Math.cos(k0*S.x[i]);S.im[i]=g*Math.sin(k0*S.x[i]);}};
  S.norm=function(){let s=0;for(let i=0;i<N;i++)s+=S.re[i]**2+S.im[i]**2;return s*S.dx;};
  S.region=function(a,b){let l=0,m=0,r=0;for(let i=0;i<N;i++){const p=(S.re[i]**2+S.im[i]**2)*S.dx;if(S.x[i]<a)l+=p;else if(S.x[i]>b)r+=p;else m+=p;}return[l+S.absL,m,r+S.absR];};
  S.moments=function(){let s=0,sx=0,sxx=0;for(let i=0;i<N;i++){const p=S.re[i]**2+S.im[i]**2;s+=p;sx+=p*S.x[i];sxx+=p*S.x[i]**2;}const m=sx/s;return[m,Math.sqrt(Math.max(0,sxx/s-m*m))];};
  const tr=new Float64Array(N),ti=new Float64Array(N);
  S.energy=function(){let ev=0,s=0;for(let i=0;i<N;i++){const p=S.re[i]**2+S.im[i]**2;s+=p;ev+=p*S.V[i];}
    tr.set(S.re);ti.set(S.im);S.fft(tr,ti,false);let ek=0,sk=0;for(let i=0;i<N;i++){const p=tr[i]**2+ti[i]**2;sk+=p;ek+=p*S.k[i]**2/2;}
    return s>0?ek/sk+ev/s:0;};
  return S;
}
function Tbar(E,V0,a){ if(E<=0)return 0;
  if(Math.abs(E-V0)<1e-9)return 1/(1+a*a*V0/2);
  if(E<V0){const k=Math.sqrt(2*(V0-E)),sh=Math.sinh(k*a);return 1/(1+V0*V0*sh*sh/(4*E*(V0-E)));}
  const q=Math.sqrt(2*(E-V0)),sn=Math.sin(q*a);return 1/(1+V0*V0*sn*sn/(4*E*(E-V0)));}
function Tavg(k0,sg,V0,a){const sk=1/(2*sg);let s=0,w=0;for(let j=-400;j<=400;j++){const k=k0+j*sk*6/400;if(k<=0)continue;const g=Math.exp(-((k-k0)**2)/(2*sk*sk));s+=g*Tbar(k*k/2,V0,a);w+=g;}return w?s/w:0;}

function tmT(S,E,i0,i1){const N=S.N,V=S.V,dx=S.dx,VL=V[i0-1],VR=V[i1+1];
  if(E<=VR||E<=VL)return 0;const kL=Math.sqrt(2*(E-VL)),kR=Math.sqrt(2*(E-VR));
  let x=S.x[i1]+dx/2;let pr=Math.cos(kR*x),pi=Math.sin(kR*x),dr=-kR*pi,di=kR*pr;
  for(let i=i1;i>=i0;i--){const q2=2*(E-V[i]);let c,s1,s2;
    if(q2>1e-12){const q=Math.sqrt(q2);c=Math.cos(q*dx);s1=Math.sin(q*dx)/q;s2=q*Math.sin(q*dx);}
    else if(q2<-1e-12){const k=Math.sqrt(-q2);c=Math.cosh(k*dx);s1=Math.sinh(k*dx)/k;s2=-k*Math.sinh(k*dx);}
    else{c=1;s1=dx;s2=0;}
    const nr=c*pr-s1*dr,ni=c*pi-s1*di,mr=s2*pr+c*dr,mi=s2*pi+c*di;pr=nr;pi=ni;dr=mr;di=mi;}
  x-= (i1-i0+1)*dx;
  // A = (psi + psi'/(i kL)) e^{-i kL x}/2 ; psi'/(i k) = (dr+ i di)/(i kL) = (di - i dr)/kL
  const ur=(pr+di/kL)/2,ui=(pi-dr/kL)/2,c=Math.cos(kL*x),s=Math.sin(kL*x);
  const ar=ur*c+ui*s,ai=ui*c-ur*s;return (kR/kL)/(ar*ar+ai*ai);}
function potRange(S){const N=S.N,V=S.V;let i0=-1,i1=-1;const VL=V[1],VR=V[N-2];
  for(let i=1;i<N-1;i++)if(Math.abs(V[i]-VL)>1e-12){i0=i;break;}
  for(let i=N-2;i>0;i--)if(Math.abs(V[i]-VR)>1e-12){i1=i;break;}
  return i0<0?null:[i0,i1];}
function tmAvg(S,k0,sg,rg){const sk=1/(2*sg);let s=0,w=0;for(let j=-150;j<=150;j++){const k=k0+j*sk*5/150;if(k<=0)continue;const g=Math.exp(-((k-k0)**2)/(2*sk*sk));s+=g*tmT(S,k*k/2+S.V[rg[0]-1],rg[0],rg[1]);w+=g;}return w?s/w:0;}

// ---------- potansiyel nesneleri ----------
// t: bar (dikdörtgen; h<0 kuyu), step, gauss, tri (üçgen: alan emisyonu), coul (1/r kuyruk), kp (periyodik dizi), ho (parabol), dbl (çift kuyu)
const OBJ={bar:'Engel',well:'Kuyu',step:'Basamak',gauss:'Gauss tepe',tri:'Üçgen engel',coul:'Coulomb engeli',kp:'Kristal örgü',ho:'Parabol (yay)'};
function objV(o,x){const d=x-o.x;switch(o.t){
 case'bar':case'well':return Math.abs(d)<=o.w/2?o.h:0;
 case'step':return d>=0?o.h:0;
 case'gauss':return o.h*Math.exp(-d*d/(2*(o.w/2.355)**2));
 case'tri':return d>=0&&d<=o.w?o.h*(1-d/o.w):0;
 case'coul':{if(d<0)return 0;const r=o.w;return d<0.0001?o.h:o.h*r/(d+r)-(o.cut?o.h*r/(o.cut+r):0)*0;}
 case'kp':{const n=o.n||8,g=o.g||2*o.w,p=o.w+g,L0=n*p-g,s=d+L0/2;if(s<0||s>L0)return 0;const m=s%p;return m<=o.w?o.h:0;}
 case'ho':{const v=0.5*o.h*(d/o.w)**2;return Math.min(v,o.cap||40);}
}return 0;}
function buildPot(V,xs,objs,extra){V.fill(0);for(const o of objs)for(let i=0;i<V.length;i++)V[i]+=objV(o,xs[i]);if(extra)for(let i=0;i<V.length;i++)V[i]+=extra[i];}
// ---------- bağlı durumlar: sonlu farklar, Sturm ikiye bölme + ters yineleme ----------
function boundStates(V,dx,nmax,emax){const N=V.length,od=-0.5/(dx*dx),dg=new Float64Array(N);for(let i=0;i<N;i++)dg[i]=V[i]+1/(dx*dx);
 const cnt=E=>{let c=0,q=1;for(let i=0;i<N;i++){q=dg[i]-E-(i?od*od/q:0);if(q===0)q=1e-300;if(q<0)c++;}return c;};
 let lo=Infinity,hi=-Infinity;for(let i=0;i<N;i++){lo=Math.min(lo,dg[i]-2*Math.abs(od));hi=Math.max(hi,dg[i]+2*Math.abs(od));}
 const emx=Math.min(emax,hi),nb=Math.min(nmax,cnt(emx)),out=[];
 for(let n=0;n<nb;n++){let a=lo,b=emx;for(let it=0;it<70;it++){const m=(a+b)/2;if(cnt(m)>n)b=m;else a=m;}const E=(a+b)/2;
  // ters yineleme
  let v=new Float64Array(N).fill(1);const sh=E+1e-10*(1+Math.abs(E));
  for(let it=0;it<4;it++){const c=new Float64Array(N),d=new Float64Array(N);let p=dg[0]-sh;c[0]=od/p;d[0]=v[0]/p;
   for(let i=1;i<N;i++){p=dg[i]-sh-od*c[i-1];if(Math.abs(p)<1e-300)p=1e-300;c[i]=od/p;d[i]=(v[i]-od*d[i-1])/p;}
   const y=new Float64Array(N);y[N-1]=d[N-1];for(let i=N-2;i>=0;i--)y[i]=d[i]-c[i]*y[i+1];
   let s=0;for(let i=0;i<N;i++)s+=y[i]*y[i];s=Math.sqrt(s*dx);for(let i=0;i<N;i++)y[i]/=s;v=y;}
  let sg=0,mx=0;for(let i=0;i<N;i++)if(Math.abs(v[i])>mx){mx=Math.abs(v[i]);sg=Math.sign(v[i]);}
  // ilk anlamlı lob pozitif olsun
  for(let i=0;i<N;i++)if(Math.abs(v[i])>0.05*mx){sg=Math.sign(v[i]);break;}
  if(sg<0)for(let i=0;i<N;i++)v[i]=-v[i];
  out.push({E,psi:v});}
 return out;}
// ---------- WKB ----------
function wkbT(V,dx,E){let s=0;for(let i=0;i<V.length;i++)if(V[i]>E)s+=Math.sqrt(2*(V[i]-E))*dx;return Math.exp(-2*s);}
function wkbExp(V,dx,E){let s=0;for(let i=0;i<V.length;i++)if(V[i]>E)s+=Math.sqrt(2*(V[i]-E))*dx;return 2*s;}
// ---------- alfa bozunması (Gamow) ----------
const NUC={e2:1.439965,hc:197.3270,ma:3727.379,u:931.494};
// [ad, Z(ana), A(ana), Q (MeV), t½ (s), çift-çift?]
const YR=3.15576e7,DY=86400;
const ALPHA=[['²³²Th',90,232,4.082,1.405e10*YR,1],['²³⁸U',92,238,4.270,4.468e9*YR,1],['²³⁵U',92,235,4.679,7.04e8*YR,0],['¹⁴⁷Sm',62,147,2.311,1.06e11*YR,0],
 ['²³⁴U',92,234,4.858,2.455e5*YR,1],['²³⁰Th',90,230,4.770,7.54e4*YR,1],['²³⁹Pu',94,239,5.245,2.411e4*YR,0],['²²⁶Ra',88,226,4.871,1600*YR,1],
 ['²⁴¹Am',95,241,5.638,432.2*YR,0],['²⁴⁴Cm',96,244,5.902,18.1*YR,1],['²²⁸Th',90,228,5.520,1.912*YR,1],['²⁵²Cf',98,252,6.217,2.645*YR,1],
 ['²¹⁰Po',84,210,5.407,138.376*DY,1],['²²⁴Ra',88,224,5.789,3.632*DY,1],['²²²Rn',86,222,5.590,3.8235*DY,1],['²¹⁸Po',84,218,6.115,3.098*60,1],
 ['²²⁰Rn',86,220,6.405,55.6,1],['²¹⁶Po',84,216,6.906,0.145,1],['²¹⁴Po',84,214,7.833,164.3e-6,1],['²¹²Po',84,212,8.954,0.299e-6,1]];
function gamow(Z,A,Q,r0){const Zd=Z-2,Ad=A-4,mu=NUC.ma*Ad*NUC.u/(NUC.ma+Ad*NUC.u),R=r0*(Math.cbrt(Ad)+Math.cbrt(4)),b=2*Zd*NUC.e2/Q,x=R/b;
 const G=Math.sqrt(2*mu*Q)/NUC.hc*b*(Math.acos(Math.sqrt(x))-Math.sqrt(x*(1-x)));
 const VR=2*Zd*NUC.e2/R,v=Math.sqrt(2*(Q+35)/mu)*2.998e23,nu=v/(2*R);// fm/s; 35 MeV kuyu derinliği
 return{G,R,b,VR,nu,P:Math.exp(-2*G),lg:(Math.log10(Math.LN2/nu)+2*G/Math.LN10)};}
function gamowFit(r0){const ee=ALPHA.filter(a=>a[5]);let s=0;for(const a of ee)s+=Math.log10(a[4])-gamow(a[1],a[2],a[3],r0).lg;const c=s/ee.length;
 let e2=0,mx=0;for(const a of ee){const d=Math.log10(a[4])-gamow(a[1],a[2],a[3],r0).lg-c;e2+=d*d;mx=Math.max(mx,Math.abs(d));}return{c,rms:Math.sqrt(e2/ee.length),mx};}
// ---------- STM ve alan emisyonu ----------
const WF=[['Tungsten (W)',4.55],['Altın (Au)',5.1],['Platin (Pt)',5.65],['Bakır (Cu)',4.65],['Gümüş (Ag)',4.26],['Alüminyum (Al)',4.28],['Nikel (Ni)',5.15],['Demir (Fe)',4.5],['Grafit (HOPG)',4.6],['Silisyum (Si)',4.85],['Sezyum (Cs)',2.14],['Lantan hekzaborür (LaB₆)',2.69]];
const kappaA=phi=>0.512317*Math.sqrt(phi);// 1/Å, phi eV
function fnJ(F,phi){// F V/nm, phi eV → A/m²  (Fowler–Nordheim, imaj kuvvet düzeltmesi yok)
 const a=1.541434e-6,b=6.830890;return a*F*F/phi*Math.exp(-b*Math.pow(phi,1.5)/F)*1e18;}
function fnJimg(F,phi){// Murphy–Good basit Forbes yaklaşımı
 const a=1.541434e-6,b=6.830890,f=1.439965*F/(phi*phi),v=1-f+f/6*Math.log(f),t=1+f/9-f/18*Math.log(f);return f>=1?NaN:a*F*F/(phi*t*t)*Math.exp(-v*b*Math.pow(phi,1.5)/F)*1e18;}
// ---------- Kronig–Penney ----------
// kuyu genişliği a (V=0), engel b (V=V0), birimler atomik. cos(k(a+b)) = f(E)
function kpF(E,a,b,V0){const q=Math.sqrt(2*Math.max(E,1e-14));
 if(E<V0){const K=Math.sqrt(2*(V0-E));return Math.cos(q*a)*Math.cosh(K*b)+(K*K-q*q)/(2*q*K)*Math.sin(q*a)*Math.sinh(K*b);}
 if(E===V0)return Math.cos(q*a)-q*b/2*Math.sin(q*a);
 const K=Math.sqrt(2*(E-V0));return Math.cos(q*a)*Math.cos(K*b)-(K*K+q*q)/(2*q*K)*Math.sin(q*a)*Math.sin(K*b);}
function kpBands(a,b,V0,Emax,n){const out=[];let inB=false,e0=0;const M=n||4000;for(let j=1;j<=M;j++){const E=Emax*j/M,f=kpF(E,a,b,V0),ok=Math.abs(f)<=1;
 if(ok&&!inB){inB=true;e0=E;}if(!ok&&inB){inB=false;out.push([e0,E]);}}if(inB)out.push([e0,Emax]);return out;}
async function runTests(report){const tick=()=>new Promise(r=>setTimeout(r,0));const N=2048,L=200,out=[];
  const rect=(S,c,a,V0)=>{const n=Math.round(a/S.dx),s=Math.round((c+L/2)/S.dx-n/2);for(let i=s;i<s+n;i++)S.V[i]=V0;};
  const run=async(S,n)=>{for(let d=0;d<n;d+=400){S.step(Math.min(400,n-d));await tick();}};
  let S=makeSim(N,L,false);S.dt=0.005;rect(S,0,1,2.5);S.prep();S.packet(-30,2,4);const n0=S.norm(),e0=S.energy();await run(S,4000);
  out.push(['Olasılık korunumu','Soğurucusuz, engelli, 4000 adım','|Δ∫|ψ|²|',Math.abs(S.norm()-n0).toExponential(1),'< 1e-10']);report(out);
  out.push(['Enerji korunumu','Aynı koşu','|ΔE|/E',(Math.abs(S.energy()-e0)/e0).toExponential(1),'< 1e-4']);report(out);
  S=makeSim(N,L,false);S.dt=0.005;S.prep();S.packet(0,0,1.5);await run(S,2000);const sg=S.moments()[1],an=1.5*Math.sqrt(1+(S.t/(2*2.25))**2);
  out.push(['Serbest yayılma','σ(t)=σ₀√(1+(t/2σ₀²)²) ile','bağıl fark',(Math.abs(sg-an)/an).toExponential(1),'< 1e-6']);report(out);
  const w=0.2;S=makeSim(N,L,false);S.dt=0.005;for(let i=0;i<N;i++)S.V[i]=0.5*w*w*S.x[i]**2;S.prep();S.packet(-20,0,Math.sqrt(1/(2*w)));await run(S,Math.round(Math.PI/w/S.dt));
  const m=S.moments();out.push(['Harmonik osilatör (zaman)','Yarım periyotta ⟨x⟩ = +20 a₀ beklenir','⟨x⟩, genişlik',m[0].toFixed(3)+' a₀, '+m[1].toFixed(3),'20.000, 1.581']);report(out);
  S=makeSim(N,L,true);S.dt=0.005;rect(S,0,1,2.5);S.prep();const rg=potRange(S);S.packet(-25,2,4);await run(S,Math.round(75/S.dt));
  const r=S.region(S.x[rg[0]],S.x[rg[1]]),ta=tmAvg(S,2,4,rg);
  out.push(['Tünelleme olasılığı','Zaman adımlı T ile transfer matrisi','T sayısal / T durağan',(100*r[2]).toFixed(2)+'% / '+(100*ta).toFixed(2)+'%','fark %'+Math.abs(100*(r[2]-ta)/ta).toFixed(2)]);report(out);
  // --- sürüm 2 testleri ---
  S=makeSim(N,L,false);for(let i=0;i<N;i++)S.V[i]=0.5*w*w*S.x[i]**2;let b=boundStates(S.V,S.dx,6,50);await tick();
  let e=0;b.forEach((s,n)=>{e=Math.max(e,Math.abs(s.E/((n+0.5)*w)-1));});
  out.push(['Harmonik osilatör (özdeğer)','Sonlu farklar, ilk 6 düzey','en büyük |Eₙ/((n+½)ħω) − 1|',e.toExponential(1),'< 1e-3']);report(out);
  buildPot(S.V,S.x,[{t:'well',x:0,w:4,h:-1}]);b=boundStates(S.V,S.dx,4,-1e-9);await tick();
  const f=E=>{const q=Math.sqrt(2*(E+1)),K=Math.sqrt(-2*E);return q*Math.tan(q*2)-K;};let lo=-0.999,hi=-0.6;for(let i=0;i<80;i++){const mm=(lo+hi)/2;f(lo)*f(mm)<=0?hi=mm:lo=mm;}
  out.push(['Sonlu kare kuyu','Derinlik 27,2 eV, genişlik 0,21 nm; q·tan(qa/2) = κ','E₀ sayısal / kesin',(b[0].E*AU.E).toFixed(3)+' / '+(lo*AU.E).toFixed(3)+' eV','fark %'+(Math.abs(b[0].E/lo-1)*100).toFixed(2)]);report(out);
  S=makeSim(N,L,false);S.dt=0.005;buildPot(S.V,S.x,[{t:'well',x:-2.75,w:4,h:-1},{t:'well',x:2.75,w:4,h:-1}]);b=boundStates(S.V,S.dx,2,-1e-9);S.prep();
  for(let i=0;i<N;i++){S.re[i]=(b[0].psi[i]+b[1].psi[i])/Math.SQRT2;S.im[i]=0;}const dE=b[1].E-b[0].E,pL0=S.region(0,0)[0];await run(S,Math.round(Math.PI/dE/S.dt));const pr=S.region(0,0)[2];
  out.push(['Çift kuyu tünelleme salınımı','(ψ₀+ψ₁)/√2, t = πħ/ΔE sonra','başta solda / sonra sağda',(100*pL0).toFixed(2)+'% / '+(100*pr).toFixed(2)+'%','> 99% / > 99%']);report(out);
  const E1=1,V1=2.5,a1=3,k1=Math.sqrt(2*(V1-E1)),T1=Tbar(E1,V1,a1),Tk=16*E1*(V1-E1)/V1**2*Math.exp(-2*k1*a1);
  out.push(['WKB ve kalın engel','E = 27 eV, V₀ = 68 eV, a = 0,16 nm','ln T(WKB) / ln T(tam) · kalın/tam',(Math.log(Math.exp(-2*k1*a1))/Math.log(T1)).toFixed(3)+' · '+(Tk/T1).toFixed(4),'1,1 (ön çarpan yok) · 1,000']);report(out);
  const gf=gamowFit(1.2),ee=ALPHA.filter(x=>x[5]),lt=ee.map(x=>Math.log10(x[4]));
  out.push(['Gamow alfa bozunması','16 çift-çift çekirdek, tek ön çarpan','yarı ömür aralığı · rms sapma',(Math.max(...lt)-Math.min(...lt)).toFixed(1)+' mertebe · '+gf.rms.toFixed(2),'rms < 0,5 mertebe']);report(out);
  S=makeSim(N,L,false);buildPot(S.V,S.x,[{t:'kp',x:0,w:1,h:1,n:12,g:2}]);const kr=potRange(S),bd=kpBands(2,1,1,3,4000),gm=(bd[0][1]+bd[1][0])/2,bm=(bd[1][0]+bd[1][1])/2;
  let tb=0;for(let j=0;j<=40;j++){tb+=tmT(S,bd[1][0]+(bd[1][1]-bd[1][0])*(0.1+0.8*j/40),kr[0],kr[1])/41;}
  out.push(['Kronig–Penney bant aralığı','12 hücrelik örgü, transfer matrisi','T(aralık ortası) · ort. T(2. bant)',tmT(S,gm,kr[0],kr[1]).toExponential(1)+' · '+tb.toFixed(2),'< 1e-4 · > 0,5']);report(out);
  S=makeSim(N,L,false);const ph=4.5/AU.E,Ee=0.5;const lT=[],nc=[41,61];for(const n of nc){S.V.fill(0);rect(S,0,n*S.dx,Ee+ph);lT.push(Math.log(tmT(S,Ee,...potRange(S))));}
  const sl=-(lT[1]-lT[0])/((nc[1]-nc[0])*S.dx),k2=2*Math.sqrt(2*ph);
  out.push(['STM üstel yasası','φ = 4,5 eV engel, a: 4 → 6 a₀','−d ln T/da sayısal / 2κ',(sl/AU.L/10).toFixed(4)+' / '+(k2/AU.L/10).toFixed(4)+' Å⁻¹','fark %'+(Math.abs(sl/k2-1)*100).toFixed(2)]);report(out);
  return out;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={makeSim,Tbar,Tavg,AU,tmT,potRange,tmAvg,runTests,boundStates,buildPot,objV,wkbT,gamow,gamowFit,ALPHA,kpF,kpBands,fnJ,fnJimg,kappaA,WF};
