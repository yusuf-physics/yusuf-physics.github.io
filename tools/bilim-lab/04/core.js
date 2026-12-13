/*CORE-START*/
const TAU=2*Math.PI;
// ---- closed curve -> uniform arc-length samples (complex numbers as [re,im]) ----
function resample(pts,M){
 const n=pts.length,L=[0];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];L.push(L[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
 const tot=L[n],out=[];let j=0;
 for(let k=0;k<M;k++){const s=tot*k/M;while(L[j+1]<s)j++;const a=pts[j],b=pts[(j+1)%n],seg=L[j+1]-L[j],u=seg>0?(s-L[j])/seg:0;out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);}
 return out;}
// centre and scale to unit rms radius about the centroid
function normalize(z){const N=z.length;let cx=0,cy=0;for(const p of z){cx+=p[0];cy+=p[1];}cx/=N;cy/=N;let r=0;for(const p of z)r+=(p[0]-cx)**2+(p[1]-cy)**2;r=Math.sqrt(r/N)||1;return z.map(p=>[(p[0]-cx)/r,(p[1]-cy)/r]);}
// ---- discrete Fourier transform: c_k = (1/N) sum z_n e^{-i 2pi k n/N}, k = -N/2 .. N/2-1 ----
function dft(z){const N=z.length,out=[],cs=new Float64Array(N),sn=new Float64Array(N);
 for(let m=0;m<N;m++){cs[m]=Math.cos(TAU*m/N);sn[m]=Math.sin(TAU*m/N);}
 for(let k=-Math.floor(N/2);k<Math.ceil(N/2);k++){let re=0,im=0;const kk=((k%N)+N)%N;
  for(let n=0;n<N;n++){const m=(kk*n)%N,c=cs[m],s=sn[m];re+=z[n][0]*c+z[n][1]*s;im+=z[n][1]*c-z[n][0]*s;}
  re/=N;im/=N;out.push({f:k,re,im,amp:Math.hypot(re,im),ph:Math.atan2(im,re)});}
 return out;}
// order: centre term first, then by amplitude (default) or by |frequency|
function order(C,byAmp){const c0=C.find(c=>c.f===0),r=C.filter(c=>c.f!==0);
 r.sort(byAmp?(a,b)=>b.amp-a.amp:(a,b)=>Math.abs(a.f)-Math.abs(b.f)||b.f-a.f);return[c0,...r];}
// sum of the first n terms at phase t in [0,1)
function partial(C,n,t){let x=0,y=0;for(let i=0;i<n&&i<C.length;i++){const c=C[i],a=TAU*c.f*t;x+=c.re*Math.cos(a)-c.im*Math.sin(a);y+=c.re*Math.sin(a)+c.im*Math.cos(a);}return[x,y];}
// rms distance between the n-term curve and the samples
function curveErr(C,n,z){let e=0;const N=z.length;for(let i=0;i<N;i++){const p=partial(C,n,i/N);e+=(p[0]-z[i][0])**2+(p[1]-z[i][1])**2;}return Math.sqrt(e/N);}

// ---- 1D periodic signals on x in [-pi, pi): f(x), analytic sine/cosine coefficients ----
const WAVES={
 kare:{n:'Kare dalga',f:x=>x===0||Math.abs(x)===Math.PI?0:(x>0?1:-1),a0:0,a:k=>0,b:k=>k%2?4/(Math.PI*k):0,jump:2},
 testere:{n:'Testere dişi',f:x=>Math.abs(x)===Math.PI?0:x/Math.PI,a0:0,a:k=>0,b:k=>2*(k%2?1:-1)/(Math.PI*k),jump:2},
 ucgen:{n:'Üçgen dalga',f:x=>1-2*Math.abs(x)/Math.PI,a0:0,a:k=>k%2?8/(Math.PI*Math.PI*k*k):0,b:k=>0,jump:0},
 yarim:{n:'Yarım dalga doğrultucu',f:x=>Math.max(0,Math.sin(x)),a0:2/Math.PI,a:k=>k%2?0:-2/(Math.PI*(k*k-1)),b:k=>k===1?0.5:0,jump:0},
 darbe:{n:'Darbe dizisi (%20)',f:x=>Math.abs(x)<0.2*Math.PI?1:0,a0:0.4,a:k=>2*Math.sin(0.2*Math.PI*k)/(Math.PI*k),b:k=>0,jump:1}};
// numerical coefficients by the midpoint rule with M samples (used for checking and for drawn signals)
function coefNum(f,K,M){M=M||8192;const a=new Float64Array(K+1),b=new Float64Array(K+1);
 for(let m=0;m<M;m++){const x=-Math.PI+TAU*(m+0.5)/M,v=f(x);for(let k=0;k<=K;k++){a[k]+=v*Math.cos(k*x);b[k]+=v*Math.sin(k*x);}}
 for(let k=0;k<=K;k++){a[k]*=2/M;b[k]*=2/M;}return{a0:a[0],a,b};}
function coefAn(w,K){const a=new Float64Array(K+1),b=new Float64Array(K+1);for(let k=1;k<=K;k++){a[k]=w.a(k);b[k]=w.b(k);}return{a0:w.a0,a,b};}
function S(c,N,x){let s=c.a0/2;for(let k=1;k<=N;k++)s+=c.a[k]*Math.cos(k*x)+c.b[k]*Math.sin(k*x);return s;}
// rms error of S_N against f on a fine grid
function rmsErr(f,c,N,M){M=M||4096;let e=0;for(let m=0;m<M;m++){const x=-Math.PI+TAU*(m+0.5)/M;e+=(f(x)-S(c,N,x))**2;}return Math.sqrt(e/M);}
// maximum of S_N on (0, pi): for the square wave this is the Gibbs overshoot
function gibbsMax(c,N){let m=-1e9;const M=4000,x1=Math.min(Math.PI,6*Math.PI/N+0.01);for(let i=1;i<=M;i++){const v=S(c,N,x1*i/M);if(v>m)m=v;}return m;}
function slope(xs,ys){const n=xs.length,mx=xs.reduce((s,v)=>s+v,0)/n,my=ys.reduce((s,v)=>s+v,0)/n;let a=0,b=0;for(let i=0;i<n;i++){a+=(xs[i]-mx)*(ys[i]-my);b+=(xs[i]-mx)**2;}return a/b;}
function heart(M){const p=[];for(let i=0;i<M;i++){const t=TAU*i/M;p.push([16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]);}return p;}

// ---- validation (shared by gen_static and the page button) ----
async function runTests(cb,tur){const rows=[],f=v=>v.toPrecision(4).replace('.',',').replace('-','−'),pause=()=>new Promise(r=>setTimeout(r,0));
 // 1. exact reconstruction and Parseval on a drawn-like curve
 const z=normalize(resample(heart(400),256)),C=dft(z),Co=order(C,true);
 let rec=0;for(let i=0;i<z.length;i++){const p=partial(Co,C.length,i/z.length);rec=Math.max(rec,Math.hypot(p[0]-z[i][0],p[1]-z[i][1]));}
 rows.push(['Tam geri çatma','Kalp, 256 epiçember','En büyük nokta hatası',rec.toExponential(1),'0 (yuvarlama)']);
 let pe=0,pc=0;for(const p of z)pe+=p[0]**2+p[1]**2;pe/=z.length;for(const c of C)pc+=c.amp**2;
 rows.push(['Parseval özdeşliği','Kalp, 256 örnek','Σ|cₖ|² / ortalama |z|²',f(pc/pe),'1']);
 // 2. sorting by amplitude is never worse than sorting by frequency
 const Cf=order(C,false),e10a=curveErr(Co,11,z),e10f=curveErr(Cf,11,z);
 rows.push(['Büyüklüğe göre sıralama','Kalp, 10 epiçember','rms hata: büyüklük / frekans sırası',f(e10a)+' / '+f(e10f),'ilki ≤ ikincisi']);
 if(tur){const zt=normalize(resample(tur,1024)),Ct=order(dft(zt),true);const e=[20,60,200].map(n=>curveErr(Ct,n+1,zt));
  rows.push(['Türkiye kıyı çizgisi','1024 örnek','rms hata (20 / 60 / 200 epiçember)',e.map(v=>'%'+(100*v).toFixed(1).replace('.',',')).join(' / '),'azalmalı']);}
 cb&&cb(rows.slice());await pause();
 // 3. analytic coefficients vs numerical integration
 for(const k of['kare','testere','ucgen','yarim','darbe']){const w=WAVES[k],an=coefAn(w,15),nu=coefNum(w.f,15);let m=Math.abs(an.a0-nu.a0);for(let i=1;i<=15;i++)m=Math.max(m,Math.abs(an.a[i]-nu.a[i]),Math.abs(an.b[i]-nu.b[i]));
  rows.push(['Katsayılar',w.n+', k ≤ 15','analitik − sayısal integral (en büyük)',m.toExponential(1),'< 1e-3']);}
 cb&&cb(rows.slice());await pause();
 // 4. Gibbs overshoot
 const cq=coefAn(WAVES.kare,401),g=[25,101,401].map(N=>gibbsMax(cq,N));
 rows.push(['Gibbs aşması','Kare dalga, N = 25 / 101 / 401','tepe değeri',g.map(v=>v.toFixed(4).replace('.',',')).join(' / '),'1,1790 (2/π·Si(π))']);
 // 5. convergence rates
 const Ns=[16,32,64,128],cs=coefAn(WAVES.kare,128),ct=coefAn(WAVES.ucgen,128);
 const es=Ns.map(N=>rmsErr(WAVES.kare.f,cs,N)),et=Ns.map(N=>rmsErr(WAVES.ucgen.f,ct,N)),lx=Ns.map(Math.log);
 rows.push(['Yakınsama hızı','Kare dalga (sıçramalı)','rms hata ∝ N^p, p',f(slope(lx,es.map(Math.log))),'−0,5']);
 rows.push(['Yakınsama hızı','Üçgen dalga (kırıklı)','rms hata ∝ N^p, p',f(slope(lx,et.map(Math.log))),'−1,5']);
 // 6. Parseval for the square wave: sum b_k^2 / 2 -> mean f^2 = 1  (pi^2/8 identity)
 let s=0;for(let k=1;k<=401;k+=2)s+=cq.b[k]**2/2;rows.push(['Parseval (kare dalga)','k ≤ 401','Σ bₖ²/2',f(s),'1 (π²/8 = Σ 1/k²)']);
 cb&&cb(rows.slice());return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={resample,normalize,dft,order,partial,curveErr,WAVES,coefNum,coefAn,S,rmsErr,gibbsMax,slope,heart,runTests};
