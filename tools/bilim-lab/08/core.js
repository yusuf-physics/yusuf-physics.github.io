/*CORE-START*/
// ---------- Wright–Fisher diploid model: random mating -> selection -> mutation -> migration -> drift ----------
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function gauss(R){return Math.sqrt(-2*Math.log(R()+1e-300))*Math.cos(2*Math.PI*R());}
function binom(n,p,R){if(p<=0)return 0;if(p>=1)return n;const q=Math.min(p,1-p),flip=q!==p;let k;
 if(n*q<60){// inversion
  const r=q/(1-q);let f=Math.pow(1-q,n),c=f,u=R();k=0;while(u>c&&k<n){f*=r*(n-k)/(k+1);k++;c+=f;}}
 else{k=Math.round(n*q+Math.sqrt(n*q*(1-q))*gauss(R));k=Math.max(0,Math.min(n,k));}
 return flip?n-k:k;}
// one generation, deterministic part: returns allele frequency of A after selection, mutation, migration
function detStep(p,o){const q=1-p,w=o.w,wbar=p*p*w[0]+2*p*q*w[1]+q*q*w[2];let pp=(p*p*w[0]+p*q*w[1])/wbar;
 pp=pp*(1-o.mu)+(1-pp)*o.nu;pp=(1-o.m)*pp+o.m*o.pm;return{p:pp,wbar};}
function wfStep(p,o,R){const d=detStep(p,o);return{p:binom(2*o.N,d.p,R)/(2*o.N),wbar:d.wbar};}
// camouflage fitness: phenotype colour of AA, Aa, aa vs bark colour bg (0 light .. 1 dark); dark allele A with dominance h
function phen(h){return[0.9,0.1+0.8*h,0.1];}
function camoW(bg,s,h){return phen(h).map(c=>1-s*Math.abs(c-bg)/0.8);}
// Kimura (1962) fixation probability for genic (additive) selection: wAA=1+2s', wAa=1+s', waa=1
function kimura(p,N,s){if(Math.abs(s)<1e-12)return p;return(1-Math.exp(-4*N*s*p))/(1-Math.exp(-4*N*s));}
function chi2HW(nAA,nAa,naa){const n=nAA+nAa+naa,p=(2*nAA+nAa)/(2*n),e=[p*p*n,2*p*(1-p)*n,(1-p)*(1-p)*n];let c=0;[nAA,nAa,naa].forEach((o,i)=>{if(e[i]>0)c+=(o-e[i])**2/e[i];});return c;}
function sampleGenotypes(p,N,R){let a=0,b=0,c=0;for(let i=0;i<N;i++){const x=(R()<p)+(R()<p);x===2?a++:x===1?b++:c++;}return[a,b,c];}
// ---------- tests ----------
async function runTests(cb){const rows=[],f=(v,d)=>v.toFixed(d).replace('.',','),pause=()=>new Promise(r=>setTimeout(r,0));const neu={w:[1,1,1],mu:0,nu:0,m:0,pm:0};
 // 1. heterozygosity decay under drift
 {const N=50,T=60,R=rng(11),K=4000;let H=0;for(let k=0;k<K;k++){let p=0.5;for(let t=0;t<T;t++)p=wfStep(p,Object.assign({N},neu),R).p;H+=2*p*(1-p);}
  H/=K;const th=0.5*Math.pow(1-1/(2*N),T);rows.push(['Genetik sürüklenme','N = 50, 60 nesil, 4000 popülasyon','ortalama heterozigotluk: benzetim / (1−1/2N)ᵗ·H₀',f(H,4)+' / '+f(th,4),'± %2 (örnekleme)']);}
 cb&&cb(rows.slice());await pause();
 // 2. neutral fixation probability of a new mutant = 1/2N
 {const N=25,R=rng(23),K=40000;let fx=0;for(let k=0;k<K;k++){let p=1/(2*N);while(p>0&&p<1)p=wfStep(p,Object.assign({N},neu),R).p;if(p>=1)fx++;}
  rows.push(['Nötr mutasyonun sabitlenmesi','N = 25, tek kopya, 40 000 deneme','sabitlenme olasılığı: benzetim / 1/2N',f(fx/K,4)+' / '+f(1/(2*N),4),'±0,0011 (1σ)']);}
 cb&&cb(rows.slice());await pause();
 // 3. Kimura fixation with selection
 {const N=50,s=0.02,p0=0.05,R=rng(37),K=6000;let fx=0;const o={N,w:[1+2*s,1+s,1],mu:0,nu:0,m:0,pm:0};for(let k=0;k<K;k++){let p=p0;while(p>0&&p<1)p=wfStep(p,o,R).p;if(p>=1)fx++;}
  rows.push(['Seçilimle sabitlenme','N = 50, s = 0,02 (eklemeli), p₀ = 0,05','olasılık: benzetim / Kimura (1962)',f(fx/K,3)+' / '+f(kimura(p0,N,s),3),'±0,005 (1σ; Kimura difüzyon yaklaşımı)']);}
 cb&&cb(rows.slice());await pause();
 // 4. Hardy-Weinberg chi-square calibration
 {const R=rng(5);let rej=0;const K=4000;for(let k=0;k<K;k++){const g=sampleGenotypes(0.3,200,R);if(chi2HW(...g)>3.841)rej++;}
  rows.push(['Hardy–Weinberg testi','rastgele çiftleşme, 200 birey, 4000 örnek','χ² > 3,84 oranı','%'+f(100*rej/K,1),'%5 (1 serbestlik derecesi)']);}
 // 5. heterozygote advantage equilibrium (sickle cell, Cavalli-Sforza & Bodmer West Africa fitnesses)
 {const w=[0.8975,1,0.1977],s=1-w[0],t=1-w[2];let p=0.5;for(let g=0;g<3000;g++)p=detStep(p,{w,mu:0,nu:0,m:0,pm:0}).p;
  rows.push(['Heterozigot üstünlüğü (orak hücre)','w = 0,90 / 1 / 0,20','S alel sıklığı: yineleme / s/(s+t)',f(1-p,4)+' / '+f(s/(s+t),4),'gözlenen ≈ 0,09 (Batı Afrika)']);}
 // 6. mutation-selection balance, recessive deleterious
 {const mu=1e-5,sd=0.1;let p=1;for(let g=0;g<400000;g++)p=detStep(p,{w:[1,1,1-sd],mu,nu:0,m:0,pm:0}).p;
  rows.push(['Mutasyon–seçilim dengesi','çekinik zararlı alel, μ = 10⁻⁵, s = 0,1','q: yineleme / √(μ/s)',f(1-p,5)+' / '+f(Math.sqrt(mu/sd),5),'eşit (yaklaşık formül)']);}
 cb&&cb(rows.slice());await pause();
 // 7. peppered moth: selection needed for dominant melanic 1% -> 99% in 50 generations (Haldane 1924)
 {const need=g=>{let lo=0,hi=0.9;for(let i=0;i<60;i++){const s=(lo+hi)/2,w=[1,1,1-s];let p=1-Math.sqrt(0.99);// 1% melanic phenotype (dominant): q^2=0.99
   for(let t=0;t<g;t++)p=detStep(p,{w,mu:0,nu:0,m:0,pm:0}).p;const mel=1-(1-p)**2;mel<0.99?lo=s:hi=s;}return(lo+hi)/2;};const s=need(50);
  rows.push(['Sanayi melanizmi','baskın koyu alel, %1 → %99, 50 nesil','gereken seçilim: açık renge karşı s',f(s,3)+' (koyu '+f(1/(1-s),2)+' kat)','Haldane 1924: ≈ %30 üstünlük']);}
 cb&&cb(rows.slice());return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={rng,binom,detStep,wfStep,camoW,phen,kimura,chi2HW,sampleGenotypes,runTests};
