/*CORE-START*/
// ---------- Bilim Lab 16 · Olasılık ve merkezi limit teoremi: çekirdek ----------
// Tohumlu rastgele sayı üreteci (mulberry32): aynı tohum, aynı dizi.
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=r();while(u<=1e-300)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r());}// Box–Muller
// erf: Abramowitz ve Stegun 7.1.26 (mutlak hata < 1,5e-7)
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+0.3275911*x);const y=1-((((1.061405429*t-1.453152027)*t+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y;}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
const npdf=(x,m,s)=>Math.exp(-0.5*((x-m)/s)**2)/(s*Math.sqrt(2*Math.PI));
function lgam(x){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=x,t=x+5.5;t-=(x+0.5)*Math.log(t);let s=1.000000000190015;for(const q of c)s+=q/++y;return -t+Math.log(2.5066282746310005*s/x);}// Numerical Recipes
function lchoose(n,k){return lgam(n+1)-lgam(k+1)-lgam(n-k+1);}
// tam binom olasılıkları (çarpımsal yineleme; n ≤ 1000 için kesin)
function binomPmf(n,p){const P=new Float64Array(n+1);if(p<=0){P[0]=1;return P;}if(p>=1){P[n]=1;return P;}
 const m=Math.floor((n+1)*p);P[m]=Math.exp(lchoose(n,m)+m*Math.log(p)+(n-m)*Math.log(1-p));
 for(let k=m+1;k<=n;k++)P[k]=P[k-1]*(n-k+1)/k*p/(1-p);for(let k=m-1;k>=0;k--)P[k]=P[k+1]*(k+1)/(n-k)*(1-p)/p;return P;}
// Galton tahtası: her sırada sağa p olasılıkla sapan bir top, n sıradan sonra k = sağ sapma sayısı kutusuna düşer
function galtonBall(n,p,r){let k=0;for(let i=0;i<n;i++)if(r()<p)k++;return k;}
function galtonSim(n,p,N,r){const c=new Float64Array(n+1);for(let i=0;i<N;i++)c[galtonBall(n,p,r)]++;return c;}
function histStats(c){let N=0,s=0,s2=0;for(let k=0;k<c.length;k++){N+=c[k];s+=k*c[k];}const m=N?s/N:0;for(let k=0;k<c.length;k++)s2+=c[k]*(k-m)**2;return{N,mean:m,var:N>1?s2/(N-1):0};}
// kaynak dağılımlar: μ, σ, çarpıklık γ, örnekleme, yoğunluk (ya da ayrık olasılıklar), gösterim aralığı
const DIST={
 duz:{n:'Düzgün [0, 1]',mu:0.5,sd:Math.sqrt(1/12),sk:0,rho:1/32,s:r=>r(),pdf:x=>x>=0&&x<=1?1:0,lo:0,hi:1},
 ust:{n:'Üstel (bekleme süresi)',mu:1,sd:1,sk:2,rho:12/Math.E-2,s:r=>-Math.log(1-r()),pdf:x=>x>=0?Math.exp(-x):0,lo:0,hi:5},
 zar:{n:'Zar',mu:3.5,sd:Math.sqrt(35/12),sk:0,rho:(2*(2.5**3+1.5**3+0.5**3))/6,s:r=>1+Math.floor(6*r()),lat:1,pmf:[[1,1/6],[2,1/6],[3,1/6],[4,1/6],[5,1/6],[6,1/6]],lo:0.5,hi:6.5},
 iki:{n:'İki tepeli',mu:0,sd:Math.sqrt(4.25),sk:0,s:r=>(r()<0.5?-2:2)+0.5*gauss(r),pdf:x=>0.5*npdf(x,-2,0.5)+0.5*npdf(x,2,0.5),lo:-4,hi:4},
 pyn:{n:'Çok çarpık (%10: 10, %90: 0)',mu:1,sd:3,sk:0.8/0.3,s:r=>r()<0.1?10:0,lat:10,pmf:[[0,0.9],[10,0.1]],lo:-0.5,hi:10.5},
 cau:{n:'Cauchy (MLT işlemez)',mu:0,sd:NaN,sk:NaN,s:r=>Math.tan(Math.PI*(r()-0.5)),pdf:x=>1/(Math.PI*(1+x*x)),lo:-8,hi:8}};
function sampleMean(d,n,r){let s=0;for(let i=0;i<n;i++)s+=d.s(r);return s/n;}
function moments(a){const n=a.length;let m=0;for(const x of a)m+=x;m/=n;let v=0,t=0;for(const x of a){const d=x-m;v+=d*d;t+=d*d*d;}v/=(n-1);const sd=Math.sqrt(v);return{mean:m,sd,skew:(t/n)/(sd*sd*sd)};}
// Kolmogorov–Smirnov uzaklığı: örnek ile verilen dağılım fonksiyonu arasında en büyük fark
function ksDist(a,cdf){const s=Float64Array.from(a).sort(),n=s.length;let D=0;for(let i=0;i<n;i++){const F=cdf(s[i]);D=Math.max(D,F-i/n,(i+1)/n-F);}return D;}
// n tane Üstel(1)'in toplamı Gamma(n, 1): kesin dağılım fonksiyonu
function gammaCdfInt(n,x){if(x<=0)return 0;let t=1,s=1;for(let k=1;k<n;k++){t*=x/k;s+=t;}return 1-Math.exp(-x)*s;}
// standartlaştırılmış toplamın normalden en büyük uzaklığı (kesin, ince ızgarada)
function ksExpExact(n){const sd=Math.sqrt(n);let D=0;for(let i=0;i<=40000;i++){const z=-6+12*i/40000,x=n+z*sd;D=Math.max(D,Math.abs(gammaCdfInt(n,x)-Phi(z)));}return D;}
// binom ile normal (yarım düzeltmeli ve düzeltmesiz) arasındaki en büyük dağılım fonksiyonu farkı
function ksBinom(n,p,cc){const P=binomPmf(n,p),m=n*p,s=Math.sqrt(n*p*(1-p));let F=0,D=0;for(let k=0;k<=n;k++){const Fl=F;F+=P[k];if(cc)D=Math.max(D,Math.abs(F-Phi((k+0.5-m)/s)));else D=Math.max(D,Math.abs(F-Phi((k-m)/s)),Math.abs(Fl-Phi((k-m)/s)));}return D;}
// Monte Carlo π: birim karede rastgele noktalar, çeyrek dairenin içindekilerin oranı × 4
function piRun(N,r){let h=0;for(let i=0;i<N;i++){const x=r(),y=r();if(x*x+y*y<=1)h++;}return 4*h/N;}
const PI_SD1=4*Math.sqrt(Math.PI/4*(1-Math.PI/4));// tek atışın standart sapması: 1,642
// en küçük kareler eğimi (log–log)
function slope(xs,ys){const n=xs.length;let a=0,b=0,c=0,d=0;for(let i=0;i<n;i++){a+=xs[i];b+=ys[i];c+=xs[i]*xs[i];d+=xs[i]*ys[i];}return(n*d-a*b)/(n*c-a*a);}
const moe=(n,p,z)=>(z||1.96)*Math.sqrt(p*(1-p)/n);// anket hata payı (oran için)
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const pct=(v,d)=>'%'+f(100*v,d);
 {const P=binomPmf(12,0.5);push(['Tam binom olasılığı','n = 12, p = ½, k = 6','P(k = 6)',f(P[6],7),'924 / 4096 = 0,2255859']);
  let s=0;const Q=binomPmf(24,0.3);for(const q of Q)s+=q;push(['Binom olasılıklarının toplamı','n = 24, p = 0,3','Σ P(k)',f(s,10),'1']);}
 {const r=mulberry(16),c=galtonSim(12,0.5,100000,r),h=histStats(c);push(['Galton tahtası: ortalama','n = 12, p = ½, 100 000 top (tohum 16)','örnek / kesin np',f(h.mean,4)+' / 6','fark < 3σ/√N = 0,016']);
  push(['Galton tahtası: varyans','aynı','örnek / kesin np(1−p)',f(h.var,4)+' / 3','fark < %1']);
  const r2=mulberry(16),c2=galtonSim(20,0.3,100000,r2),h2=histStats(c2);push(['Eğik tahta','n = 20, p = 0,3, 100 000 top','ortalama · varyans',f(h2.mean,3)+' · '+f(h2.var,3),'6 · 4,2']);
  const r3=mulberry(16),c3=galtonSim(12,0.5,100000,r3);let same=true;for(let k=0;k<13;k++)if(c3[k]!==c[k])same=false;const c4=galtonSim(12,0.5,100000,mulberry(17));let diff=0;for(let k=0;k<13;k++)diff+=Math.abs(c4[k]-c[k]);
  push(['Tohumlu üreteç','aynı tohum iki kez / farklı tohum','kutu sayıları',same?'birebir aynı':'FARKLI',diff>0?'farklı tohum: farklı ('+diff+' top fark)':'?']);}
 await tick();
 {const a=ksBinom(12,0.5,false),b=ksBinom(12,0.5,true),c=ksBinom(100,0.5,true);push(['de Moivre–Laplace','n = 12, p = ½: düzeltmesiz / yarım düzeltmeli','en büyük F farkı',f(a,4)+' / '+f(b,4),'yarım düzeltme farkı küçültür']);
  push(['de Moivre–Laplace','n = 100, p = ½, yarım düzeltmeli','en büyük F farkı',f(c,5),'n arttıkça → 0']);}
 {const d4=ksExpExact(4),d16=ksExpExact(16),d64=ksExpExact(64);const be=n=>0.4748*DIST.ust.rho/Math.sqrt(n);
  push(['MLT, üstel dağılım (kesin Gamma)','n = 4 / 16 / 64','sup |F − Φ|',f(d4,4)+' / '+f(d16,4)+' / '+f(d64,4),'her n×4’te yarıya iner (oran '+f(d4/d16,2)+', '+f(d16/d64,2)+')']);
  push(['Berry–Esseen sınırı','n = 16, ρ = E|X−μ|³ = 12/e − 2','sup |F − Φ| ≤ 0,4748 ρ/(σ³√n)',f(d16,4),'≤ '+f(be(16),4)+' (Shevtsova 2011)']);}
 await tick();
 {const r=mulberry(16),M=20000,a=[];for(let i=0;i<M;i++)a.push(sampleMean(DIST.duz,12,r));const m=moments(a);push(['Ortalamaların yayılımı','düzgün, n = 12, 20 000 ortalama','standart sapma',f(m.sd,4),'σ/√n = 1/12 = 0,0833']);
  const b=[];const r2=mulberry(16);for(let i=0;i<M;i++)b.push(sampleMean(DIST.ust,16,r2));const mb=moments(b);push(['Çarpıklık azalır','üstel, n = 16','örnek çarpıklık',f(mb.skew,3),'γ/√n = 2/4 = 0,5']);
  const c=[];const r3=mulberry(16);for(let i=0;i<M;i++)c.push(sampleMean(DIST.pyn,30,r3));const mc=moments(c);push(['Çok çarpık kaynak','%10: 10, n = 30','ortalama · sd · çarpıklık',f(mc.mean,3)+' · '+f(mc.sd,3)+' · '+f(mc.skew,3),'1 · '+f(3/Math.sqrt(30),3)+' · '+f(DIST.pyn.sk/Math.sqrt(30),3)]);}
 await tick();
 {const r=mulberry(16),M=20000;let o1=0,o2=0;for(let i=0;i<M;i++){if(Math.abs(sampleMean(DIST.cau,1,r))>1)o1++;}const r2=mulberry(16);for(let i=0;i<M;i++){if(Math.abs(sampleMean(DIST.cau,1000,r2))>1)o2++;}
  push(['Cauchy karşı örneği','n = 1 ve n = 1000, 20 000 ortalama','P(|ortalama| > 1)',pct(o1/M,1)+' · '+pct(o2/M,1),'%50 ve %50: ortalama hiç daralmaz']);}
 await tick();
 {const Ns=[100,300,1000,3000,10000,30000,100000],R=200,rms=Ns.map(()=>0),r=mulberry(16);
  for(let j=0;j<R;j++)Ns.forEach((N,i)=>{const e=piRun(N,r)-Math.PI;rms[i]+=e*e;});const rr=rms.map(v=>Math.sqrt(v/R));const sl=slope(Ns.map(Math.log),rr.map(Math.log));
  push(['Monte Carlo π: hata ölçeklenmesi','200 bağımsız deneme, N = 10² … 10⁵','log–log eğim',f(sl,3),'−0,5 (hata ∝ 1/√N)']);
  push(['Monte Carlo π: hata büyüklüğü','N = 10 000','kök ortalama kare hata',f(rr[4],4),f(PI_SD1/100,4)+' = 4√(π/4 · (1 − π/4))/√N']);
  const big=piRun(1e7,mulberry(16));push(['Monte Carlo π','N = 10⁷ (tohum 16)','tahmin',f(big,5),'3,14159 ± '+f(PI_SD1/Math.sqrt(1e7),5)]);}
 await tick();
 {const r=mulberry(16),R=2000,n=1000;let inn=0;for(let j=0;j<R;j++){let s=0;for(let i=0;i<n;i++)s+=1+Math.floor(6*r());if(Math.abs(s/n-3.5)<=1.96*DIST.zar.sd/Math.sqrt(n))inn++;}
  push(['Büyük sayılar yasası','2000 seri × 1000 zar','±1,96 σ/√n bandında kalan',pct(inn/R,1),'%95']);
  const r2=mulberry(16),R2=5000,np=1000;let cov=0;for(let j=0;j<R2;j++){let y=0;for(let i=0;i<np;i++)if(r2()<0.5)y++;if(Math.abs(y/np-0.5)<=moe(np,0.5))cov++;}
  push(['Anket hata payı','1000 kişilik 5000 anket, gerçek oran %50','± hata payı · kapsama','± '+f(100*moe(1000,0.5),2)+' puan · '+pct(cov/R2,1),'1,96·√(0,25/1000) = 3,10 puan · ≈ %95']);}
 return rows;}
if(typeof module!=='undefined')module.exports={mulberry,gauss,erf,Phi,npdf,binomPmf,galtonBall,galtonSim,histStats,DIST,sampleMean,moments,ksDist,gammaCdfInt,ksExpExact,ksBinom,piRun,PI_SD1,slope,moe,runTests};
/*CORE-END*/
