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
// ===== Sürüm 2 eklemeleri =====
// Ek kaynak dağılımlar
DIST.par={n:'Pareto α = 1,5 (varyans sonsuz)',mu:3,sd:Infinity,sk:NaN,s:r=>Math.pow(1-r(),-1/1.5),pdf:x=>x>=1?1.5*Math.pow(x,-2.5):0,lo:0,hi:12};
DIST.lgn={n:'Log-normal (gelir benzeri)',mu:Math.exp(0.5),sd:Math.sqrt((Math.E-1)*Math.E),sk:(Math.E+2)*Math.sqrt(Math.E-1),s:r=>Math.exp(gauss(r)),pdf:x=>x>0?Math.exp(-0.5*Math.log(x)**2)/(x*Math.sqrt(2*Math.PI)):0,lo:0,hi:8};
DIST.poi={n:'Poisson λ = 2 (sayım)',mu:2,sd:Math.SQRT2,sk:1/Math.SQRT2,s:r=>{let k=0,p=Math.exp(-2),F=p;const u=r();while(u>F&&k<60){k++;p*=2/k;F+=p;}return k;},lat:1,pmf:Array.from({length:11},(_,k)=>[k,Math.exp(-2)*2**k/Math.exp(lgam(k+1))]),lo:-0.5,hi:10.5};
// Kullanıcının çizdiği dağılım: [0, 1] aralığında B eşit kutunun ağırlıkları
function makeDrawn(w){const B=w.length;let S=0;for(const v of w)S+=Math.max(0,v);if(!(S>0))w=w.map(()=>1),S=B;const p=w.map(v=>Math.max(0,v)/S),cum=[];let c=0;for(const v of p){c+=v;cum.push(c);}
 let mu=0,m2=0,m3=0;for(let i=0;i<B;i++){const a=i/B,b=(i+1)/B;mu+=p[i]*(a+b)/2;m2+=p[i]*(a*a+a*b+b*b)/3;}const v=m2-mu*mu;
 for(let i=0;i<B;i++){const a=i/B,N=200;for(let j=0;j<N;j++){const x=a+(j+0.5)/(N*B);m3+=p[i]/N*(x-mu)**3;}}const sd=Math.sqrt(v);
 return{n:'Kendi çizdiğin',mu,sd,sk:m3/(sd*sd*sd),s:r=>{const u=r();let i=0;while(i<B-1&&cum[i]<u)i++;return(i+r())/B;},pdf:x=>x>=0&&x<1?p[Math.min(B-1,Math.floor(x*B))]*B:0,lo:0,hi:1,w:p};}
// Düzenlenmiş eksik gama fonksiyonu P(a, x) ve ki-kare kuyruk olasılığı
function gammaP(a,x){if(x<=0)return 0;if(x<a+1){let s=1/a,t=s;for(let n=1;n<500;n++){t*=x/(a+n);s+=t;if(Math.abs(t)<Math.abs(s)*1e-15)break;}return s*Math.exp(-x+a*Math.log(x)-lgam(a));}
 let b=x+1-a,c=1e300,d=1/b,h=d;for(let i=1;i<500;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<1e-300)d=1e-300;c=b+an/c;if(Math.abs(c)<1e-300)c=1e-300;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-15)break;}return 1-Math.exp(-x+a*Math.log(x)-lgam(a))*h;}
const chi2Q=(k,x)=>1-gammaP(k/2,x/2);
// Uyum iyiliği: beklenen sayısı 5'ten az olan uç kutular komşularıyla birleştirilir
function chi2Test(obs,expd,fitted=0){const O=[],E=[];let o=0,e=0;for(let i=0;i<obs.length;i++){o+=obs[i];e+=expd[i];if(e>=5){O.push(o);E.push(e);o=0;e=0;}}if(e>0||o>0){if(E.length){O[O.length-1]+=o;E[E.length-1]+=e;}else{O.push(o);E.push(e);}}
 let x=0;for(let i=0;i<O.length;i++)x+=(O[i]-E[i])**2/E[i];const df=Math.max(1,O.length-1-fitted);return{chi2:x,df,p:chi2Q(df,x),bins:O.length};}
const poisPmf=(lam,k)=>Math.exp(k*Math.log(lam)-lam-lgam(k+1));
// Kendi Galton tahtan: n sıra, i. sırada i+1 çivi; her çivinin sağa saptırma olasılığı ayrı ayarlanabilir
function boardNew(n,p){return Array.from({length:n},(_,i)=>new Float64Array(i+1).fill(p));}
function boardExact(B){let P=new Float64Array([1]);for(let i=0;i<B.length;i++){const Q=new Float64Array(i+2);for(let j=0;j<=i;j++){const q=B[i][j];Q[j]+=P[j]*(1-q);Q[j+1]+=P[j]*q;}P=Q;}return P;}
function boardBall(B,r){let j=0;for(let i=0;i<B.length;i++)if(r()<B[i][j])j++;return j;}
// Rastgele yürüyüş
function walk(n,r,p=0.5){const x=new Int32Array(n+1);for(let i=1;i<=n;i++)x[i]=x[i-1]+(r()<p?1:-1);return x;}
const returnProb=n=>Math.exp(lchoose(2*n,n)-2*n*Math.LN2); // P(S₂ₙ = 0)
const arcsineCdf=x=>2/Math.PI*Math.asin(Math.sqrt(Math.max(0,Math.min(1,x))));
function ruinWin(i,N,p){if(Math.abs(p-0.5)<1e-12)return i/N;const q=(1-p)/p;return(1-q**i)/(1-q**N);} // N'ye 0'dan önce ulaşma olasılığı
function ruinDur(i,N,p){if(Math.abs(p-0.5)<1e-12)return i*(N-i);const q=1-p,r=q/p;return i/(q-p)-N/(q-p)*(1-r**i)/(1-r**N);} // ortalama oyun süresi
function ruinSim(i,N,p,M,r){let w=0,steps=0;for(let m=0;m<M;m++){let x=i;while(x>0&&x<N){x+=r()<p?1:-1;steps++;}if(x===N)w++;}return{win:w/M,steps:steps/M};}
// Paradokslar
function montyHall(N,sw,r,doors=3){let w=0;for(let i=0;i<N;i++){const car=Math.floor(r()*doors),pick=Math.floor(r()*doors);if(sw){w+=pick!==car?1:0;/* sunucu öteki keçileri açar; kalan tek kapıda araba vardır ancak ilk seçim yanlışsa */}else w+=pick===car?1:0;}return w/N;}
function birthday(n,d=365){let q=1;for(let k=0;k<n;k++)q*=(d-k)/d;return 1-q;}
function birthdaySim(n,M,r,d=365){let hit=0;const seen=new Int32Array(d);for(let m=0;m<M;m++){let h=false;for(let k=0;k<n;k++){const b=Math.floor(r()*d);if(seen[b]===m+1){h=true;}seen[b]=m+1;}if(h)hit++;}return hit/M;}
function bayes(prev,sens,spec){const tp=prev*sens,fp=(1-prev)*(1-spec),fn=prev*(1-sens),tn=(1-prev)*spec;return{ppv:tp/(tp+fp),npv:tn/(tn+fn),pos:tp+fp};}
// Buffon iğnesi: aralıkları d olan paralel çizgiler, l ≤ d boyunda iğne; kesme olasılığı 2l/(πd)
function buffon(N,l,d,r){let h=0;for(let i=0;i<N;i++){const y=r()*d/2,th=r()*Math.PI/2;if(y<=l/2*Math.sin(th))h++;}return{hits:h,p:h/N,pi:h?2*l*N/(d*h):Infinity};}
// Oran için güven aralıkları ve kesin kapsama olasılığı
function waldCI(k,n,z=1.96){const p=k/n,h=z*Math.sqrt(p*(1-p)/n);return[p-h,p+h];}
function wilsonCI(k,n,z=1.96){const p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[c-h,c+h];}
function coverage(n,p,ci){const P=binomPmf(n,p);let c=0;for(let k=0;k<=n;k++){const[a,b]=ci(k,n);if(a<=p&&p<=b)c+=P[k];}return c;}
// Gerçek veri setleri
const RUTH=[57,203,383,525,532,408,273,139,45,27,10,4,0,1,1]; // Rutherford ve Geiger 1910: 7,5 sn’lik 2608 aralıkta sayılan α parçacığı
const BORT=[109,65,22,3,1]; // Bortkiewicz 1898: Prusya ordusunda 20 yıl × 10 kolorduda attan tekme yiyerek ölenler
const MENDEL=[5474,1850]; // Mendel 1866: yuvarlak ve buruşuk bezelye tohumları (3:1 beklenir)
function poisFit(counts){let N=0,S=0;counts.forEach((c,k)=>{N+=c;S+=k*c;});const lam=S/N;const E=counts.map((_,k)=>N*poisPmf(lam,k));const tail=N-E.reduce((a,b)=>a+b,0);E[E.length-1]+=tail;return{lam,N,E,test:chi2Test(counts,E,1)};}
// Sayısal Loto türü çekilişler: n sayıdan k tanesini bilme olasılığı
function lottoP(n,k,hit){return Math.exp(lchoose(k,hit)+lchoose(n-k,k-hit)-lchoose(n,k));}
// ===== testler =====
async function runTests(cb){const rows=[];const push=(r,ok)=>{rows.push(r.concat([ok?'geçti':'kaldı']));cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const pct=(v,d)=>'%'+f(100*v,d);
 {const P=binomPmf(12,0.5);push(['Tam binom olasılığı','n = 12, p = ½, k = 6','P(k = 6)',f(P[6],7),'924 / 4096 = 0,2255859'],Math.abs(P[6]-924/4096)<1e-12);
  let s=0;const Q=binomPmf(24,0.3);for(const q of Q)s+=q;push(['Binom olasılıklarının toplamı','n = 24, p = 0,3','Σ P(k)',f(s,10),'1 (± 10⁻¹⁰)'],Math.abs(s-1)<1e-10);}
 {const r=mulberry(16),c=galtonSim(12,0.5,100000,r),h=histStats(c);push(['Galton tahtası: ortalama ve varyans','n = 12, p = ½, 100 000 top (tohum 16)','ortalama · varyans',f(h.mean,4)+' · '+f(h.var,4),'6 (± 0,016) · 3 (± %1)'],Math.abs(h.mean-6)<0.016&&Math.abs(h.var/3-1)<0.01);
  const r2=mulberry(16),c2=galtonSim(20,0.3,100000,r2),h2=histStats(c2);push(['Eğik tahta','n = 20, p = 0,3, 100 000 top','ortalama · varyans',f(h2.mean,3)+' · '+f(h2.var,3),'6 · 4,2 (± %1)'],Math.abs(h2.mean-6)<0.02&&Math.abs(h2.var/4.2-1)<0.01);
  const r3=mulberry(16),c3=galtonSim(12,0.5,100000,r3);let same=true;for(let k=0;k<13;k++)if(c3[k]!==c[k])same=false;const c4=galtonSim(12,0.5,100000,mulberry(17));let diff=0;for(let k=0;k<13;k++)diff+=Math.abs(c4[k]-c[k]);
  push(['Tohumlu üreteç','aynı tohum iki kez · farklı tohum','kutu sayıları',(same?'birebir aynı':'FARKLI')+' · '+diff+' top fark','aynı · farklı'],same&&diff>0);}
 {const B=boardNew(10,0.5);B[3][1]=0.9;B[5][2]=0.1;B[6][4]=1;B[8][0]=0.8;B[8][7]=0.2;const P=boardExact(B);let s=0;for(const v of P)s+=v;const r=mulberry(5),c=new Float64Array(11);for(let i=0;i<200000;i++)c[boardBall(B,r)]++;
  const t=chi2Test(Array.from(c),Array.from(P).map(v=>v*200000));const E0=boardExact(boardNew(12,0.5)),B12=binomPmf(12,0.5);let dmax=0;for(let k=0;k<13;k++)dmax=Math.max(dmax,Math.abs(E0[k]-B12[k]));
  push(['Kendi tahtan: kesin hesap ↔ benzetim','10 sıra, 5 çivi elle değiştirilmiş; 200 000 top','Σ P · ki-kare p · düzgün tahtada binomdan fark',f(s,10)+' · '+f(t.p,3)+' · '+dmax.toExponential(1).replace('.',','),'1 · > 0,01 · < 10⁻¹⁰'],Math.abs(s-1)<1e-12&&t.p>0.01&&dmax<1e-10);}
 await tick();
 {const a=ksBinom(12,0.5,false),b=ksBinom(12,0.5,true),c=ksBinom(100,0.5,true);push(['de Moivre–Laplace','n = 12 düzeltmesiz · yarım düzeltmeli · n = 100','en büyük F farkı',f(a,4)+' · '+f(b,4)+' · '+f(c,5),'yarım düzeltme farkı küçültür; n arttıkça → 0'],b<a&&c<b);}
 {const d4=ksExpExact(4),d16=ksExpExact(16),d64=ksExpExact(64);const be=n=>0.4748*DIST.ust.rho/Math.sqrt(n);
  push(['MLT, üstel dağılım (kesin Gamma)','n = 4 / 16 / 64','sup |F − Φ|',f(d4,4)+' / '+f(d16,4)+' / '+f(d64,4),'her n×4’te yarıya iner (oran '+f(d4/d16,2)+', '+f(d16/d64,2)+')'],Math.abs(d4/d16-2)<0.2&&Math.abs(d16/d64-2)<0.2);
  push(['Berry–Esseen sınırı','n = 16, ρ = E|X−μ|³ = 12/e − 2','sup |F − Φ| ≤ 0,4748 ρ/(σ³√n)',f(d16,4),'≤ '+f(be(16),4)+' (Shevtsova 2011)'],d16<=be(16));}
 await tick();
 {const r=mulberry(16),M=20000,a=[];for(let i=0;i<M;i++)a.push(sampleMean(DIST.duz,12,r));const m=moments(a);push(['Ortalamaların yayılımı','düzgün, n = 12, 20 000 ortalama','standart sapma',f(m.sd,4),'σ/√n = 1/12 = 0,0833'],Math.abs(m.sd-1/12)<0.0015);
  const b=[];const r2=mulberry(16);for(let i=0;i<M;i++)b.push(sampleMean(DIST.ust,16,r2));const mb=moments(b);push(['Çarpıklık azalır','üstel, n = 16','örnek çarpıklık',f(mb.skew,3),'γ/√n = 2/4 = 0,5 (± 0,06)'],Math.abs(mb.skew-0.5)<0.06);
  const c=[];const r3=mulberry(16);for(let i=0;i<M;i++)c.push(sampleMean(DIST.pyn,30,r3));const mc=moments(c);push(['Çok çarpık kaynak','%10: 10, n = 30','ortalama · sd · çarpıklık',f(mc.mean,3)+' · '+f(mc.sd,3)+' · '+f(mc.skew,3),'1 · '+f(3/Math.sqrt(30),3)+' · '+f(DIST.pyn.sk/Math.sqrt(30),3)],Math.abs(mc.mean-1)<0.02&&Math.abs(mc.sd/(3/Math.sqrt(30))-1)<0.03&&Math.abs(mc.skew-DIST.pyn.sk/Math.sqrt(30))<0.08);
  const d=makeDrawn([0,0,4,1,0,0,0,1,4,0]);const e=[];const r4=mulberry(7);for(let i=0;i<M;i++)e.push(d.s(r4));const me=moments(e);push(['Çizilen dağılımdan örnekleme','iki tepeli çizim, 10 kutu, 20 000 örnek','ortalama · sd (örnek · kesin)',f(me.mean,4)+' · '+f(me.sd,4)+' ; '+f(d.mu,4)+' · '+f(d.sd,4),'fark < 0,005'],Math.abs(me.mean-d.mu)<0.005&&Math.abs(me.sd-d.sd)<0.005);}
 await tick();
 {const r=mulberry(16),M=20000;let o1=0,o2=0;for(let i=0;i<M;i++){if(Math.abs(sampleMean(DIST.cau,1,r))>1)o1++;}const r2=mulberry(16);for(let i=0;i<M;i++){if(Math.abs(sampleMean(DIST.cau,1000,r2))>1)o2++;}
  push(['Cauchy karşı örneği','n = 1 ve n = 1000, 20 000 ortalama','P(|ortalama| > 1)',pct(o1/M,1)+' · '+pct(o2/M,1),'%50 ve %50: ortalama hiç daralmaz'],Math.abs(o1/M-0.5)<0.015&&Math.abs(o2/M-0.5)<0.015);}
 await tick();
 {const Ns=[100,300,1000,3000,10000,30000,100000],R=200,rms=Ns.map(()=>0),r=mulberry(16);
  for(let j=0;j<R;j++)Ns.forEach((N,i)=>{const e=piRun(N,r)-Math.PI;rms[i]+=e*e;});const rr=rms.map(v=>Math.sqrt(v/R));const sl=slope(Ns.map(Math.log),rr.map(Math.log));
  push(['Monte Carlo π: hata ölçeklenmesi','200 bağımsız deneme, N = 10² … 10⁵','log–log eğim · N = 10⁴’te hata',f(sl,3)+' · '+f(rr[4],4),'−0,5 (± 0,06) · '+f(PI_SD1/100,4)+' (± %15)'],Math.abs(sl+0.5)<0.06&&Math.abs(rr[4]/(PI_SD1/100)-1)<0.15);
  const big=piRun(1e7,mulberry(16));push(['Monte Carlo π','N = 10⁷ (tohum 16)','tahmin',f(big,5),'3,14159 ± '+f(PI_SD1/Math.sqrt(1e7),5)+' (3σ içinde)'],Math.abs(big-Math.PI)<3*PI_SD1/Math.sqrt(1e7));
  const bf=buffon(1e6,1,1,mulberry(3));push(['Buffon iğnesi','l = d, 10⁶ iğne','kesme oranı · π tahmini',f(bf.p,4)+' · '+f(bf.pi,4),'2/π = 0,6366 · π (± 0,01)'],Math.abs(bf.p-2/Math.PI)<0.002&&Math.abs(bf.pi-Math.PI)<0.01);}
 await tick();
 {const r=mulberry(16),R=2000,n=1000;let inn=0;for(let j=0;j<R;j++){let s=0;for(let i=0;i<n;i++)s+=1+Math.floor(6*r());if(Math.abs(s/n-3.5)<=1.96*DIST.zar.sd/Math.sqrt(n))inn++;}
  push(['Büyük sayılar yasası','2000 seri × 1000 zar','±1,96 σ/√n bandında kalan',pct(inn/R,1),'%95 (± 1,5 puan)'],Math.abs(inn/R-0.95)<0.015);
  const r2=mulberry(16),R2=5000,np=1000;let cov=0;for(let j=0;j<R2;j++){let y=0;for(let i=0;i<np;i++)if(r2()<0.5)y++;if(Math.abs(y/np-0.5)<=moe(np,0.5))cov++;}
  push(['Anket hata payı','1000 kişilik 5000 anket, gerçek oran %50','± hata payı · kapsama','± '+f(100*moe(1000,0.5),2)+' puan · '+pct(cov/R2,1),'3,10 puan · ≈ %95'],Math.abs(cov/R2-0.95)<0.012);
  const cw=coverage(20,0.05,waldCI),cs=coverage(20,0.05,wilsonCI);push(['Güven aralığının gerçek kapsaması (kesin)','n = 20, gerçek oran %5, “%95” aralık; binom üzerinden kesin toplam','Wald · Wilson',pct(cw,1)+' · '+pct(cs,1),'Wald çok düşük (< %70) · Wilson %90–98'],cw<0.7&&cs>0.9&&cs<0.98);}
 await tick();
 {const t1=chi2Q(1,3.841459),t2=chi2Q(10,18.307038),t3=chi2Q(4,0);push(['Ki-kare kuyruk olasılığı','sd = 1, χ² = 3,8415 · sd = 10, χ² = 18,307','p',f(t1,5)+' · '+f(t2,5),'0,05000 · 0,05000 (tablo değerleri)'],Math.abs(t1-0.05)<1e-5&&Math.abs(t2-0.05)<1e-5&&Math.abs(t3-1)<1e-12);
  const R=poisFit(RUTH),B=poisFit(BORT);push(['Rutherford–Geiger (1910) α sayımları','2608 aralık, Poisson uydurma','λ · ki-kare p',f(R.lam,4)+' · '+f(R.test.p,3),'3,8716 · > 0,05 (Poisson ile uyumlu)'],Math.abs(R.lam-10097/2608)<1e-9&&R.test.p>0.05);
  push(['Bortkiewicz (1898) at tekmesi ölümleri','200 kolordu-yılı, Poisson uydurma','λ · ki-kare p',f(B.lam,2)+' · '+f(B.test.p,3),'0,61 · > 0,05'],Math.abs(B.lam-0.61)<1e-12&&B.test.p>0.05);
  const m=chi2Test(MENDEL,[0.75*7324,0.25*7324]);push(['Mendel (1866) bezelyeleri','5474 yuvarlak, 1850 buruşuk; 3:1 beklentisi','oran · ki-kare p',f(5474/1850,3)+' · '+f(m.p,3),'≈ 3 · > 0,05'],m.p>0.05);}
 await tick();
 {let tv=0;const P=binomPmf(1000,0.003);for(let k=0;k<=1000;k++)tv+=Math.abs(P[k]-poisPmf(3,k));tv/=2;push(['Nadir olaylar yasası','Binom(1000; 0,003) ↔ Poisson(3)','toplam değişim uzaklığı',f(tv,5),'≤ np² = 0,009 (Le Cam sınırı)'],tv<=0.009);
  const b23=birthday(23),b50=birthday(50),bs=birthdaySim(23,50000,mulberry(23));push(['Doğum günü problemi','23 ve 50 kişi, 365 gün; 50 000 deneme','P(ortak gün): kesin · benzetim',f(b23,4)+' · '+f(bs,4)+' ; '+f(b50,4),'0,5073 · ± 0,007 ; 0,9704'],Math.abs(b23-0.507297)<1e-5&&Math.abs(b50-0.970374)<1e-5&&Math.abs(bs-b23)<0.007);
  const sw=montyHall(100000,true,mulberry(9)),st=montyHall(100000,false,mulberry(10));push(['Monty Hall','3 kapı, 100 000 oyun','değiştir · kal (kazanma oranı)',f(sw,4)+' · '+f(st,4),'2/3 · 1/3 (± 0,005)'],Math.abs(sw-2/3)<0.005&&Math.abs(st-1/3)<0.005);
  const by=bayes(0.01,0.99,0.95);push(['Bayes: taban oranı','yaygınlık %1, duyarlılık %99, özgüllük %95','pozitif sonuçta gerçekten hasta olma',pct(by.ppv,2),'0,0099 / (0,0099 + 0,0495) = %16,67'],Math.abs(by.ppv-0.0099/(0.0099+0.0495))<1e-12);}
 await tick();
 {const r=mulberry(11),M=40000;let z=0,low=0;for(let m=0;m<M;m++){const x=walk(1000,r);if(x[20]===0)z++;let pos=0;for(let i=1;i<=1000;i++)if(x[i]>0||(x[i]===0&&x[i-1]>0))pos++;if(pos/1000<=0.1)low++;}
  push(['Rastgele yürüyüş: başa dönüş ve arksinüs yasası','40 000 yürüyüş × 1000 adım','P(S₂₀ = 0) · P(artıda geçen süre ≤ %10)',f(z/M,4)+' · '+f(low/M,4),f(returnProb(10),4)+' · (2/π) arcsin √0,1 = '+f(arcsineCdf(0.1),4)+' (± 0,008)'],Math.abs(z/M-returnProb(10))<0.006&&Math.abs(low/M-arcsineCdf(0.1))<0.008);
  const g=ruinSim(10,20,0.49,20000,mulberry(12));push(['Kumarbazın iflası','10 liradan başla, 20’ye ulaş ya da bat; p = 0,49; 20 000 oyun','kazanma olasılığı · ortalama süre (benzetim ; formül)',f(g.win,4)+' · '+f(g.steps,1)+' ; '+f(ruinWin(10,20,0.49),4)+' · '+f(ruinDur(10,20,0.49),1),'olasılık farkı < 0,01 · süre farkı < %2'],Math.abs(g.win-ruinWin(10,20,0.49))<0.01&&Math.abs(g.steps/ruinDur(10,20,0.49)-1)<0.02&&ruinWin(10,20,0.5)===0.5);
  const l1=lottoP(60,6,6),l2=lottoP(90,6,6);push(['Loto olasılıkları','6/60 ve 6/90 çekilişinde altı bilme','1 / olasılık',String(Math.round(1/l1)).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' · '+String(Math.round(1/l2)).replace(/\B(?=(\d{3})+(?!\d))/g,' '),'C(60, 6) = 50 063 860 · C(90, 6) = 622 614 630'],Math.round(1/l1)===50063860&&Math.round(1/l2)===622614630);}
 return rows;}
if(typeof module!=='undefined')module.exports={mulberry,gauss,erf,Phi,npdf,lgam,lchoose,binomPmf,galtonBall,galtonSim,histStats,DIST,sampleMean,moments,ksDist,gammaCdfInt,ksExpExact,ksBinom,piRun,PI_SD1,slope,moe,makeDrawn,gammaP,chi2Q,chi2Test,poisPmf,boardNew,boardExact,boardBall,walk,returnProb,arcsineCdf,ruinWin,ruinDur,ruinSim,montyHall,birthday,birthdaySim,bayes,buffon,waldCI,wilsonCI,coverage,RUTH,BORT,MENDEL,poisFit,lottoP,runTests};
/*CORE-END*/
