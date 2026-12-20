/*CORE-START*/
// ---------- genel: RK4 ----------
function rk4(f,y,dt){const n=y.length,k1=f(y),a=new Array(n);for(let i=0;i<n;i++)a[i]=y[i]+dt/2*k1[i];const k2=f(a);for(let i=0;i<n;i++)a[i]=y[i]+dt/2*k2[i];const k3=f(a);for(let i=0;i<n;i++)a[i]=y[i]+dt*k3[i];const k4=f(a);
 const o=new Array(n);for(let i=0;i<n;i++)o[i]=Math.max(0,y[i]+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));return o;}
// ---------- av–avcı: Rosenzweig–MacArthur (h = 0 ve K = ∞ ise Lotka–Volterra) ----------
// dx/dt = r x (1 − x/K) − a x y / (1 + a h x) ;  dy/dt = e a x y / (1 + a h x) − m y
function rmF(p){return v=>{const[x,y]=v,F=p.a*x/(1+p.a*p.h*x);return[p.r*x*(isFinite(p.K)?1-x/p.K:1)-F*y,p.e*F*y-p.m*y];};}
function rmEq(p){const den=p.a*(p.e-p.m*p.h);if(den<=0)return null;const xs=p.m/den;if(isFinite(p.K)&&xs>=p.K)return{xs:p.K,ys:0,coex:false};const ys=p.r/p.a*(isFinite(p.K)?1-xs/p.K:1)*(1+p.a*p.h*xs);return{xs,ys,coex:true};}
// Rosenzweig (1971): denge, av eş eğim eğrisinin tepesinin sağındaysa kararlı → K < 2x* + 1/(ah)
function rmKH(p){const q=rmEq({...p,K:Infinity});return q?2*q.xs+1/(p.a*p.h):NaN;}
function rmJac(p,x,y){const g=1+p.a*p.h*x,dF=p.a/(g*g),F=p.a*x/g;return[[p.r*(1-2*x/p.K)-dF*y,-F],[p.e*dF*y,p.e*F-p.m]];}
// Lotka–Volterra korunan büyüklük
const lvV=(p,x,y)=>p.e*p.a*x-p.m*Math.log(x)+p.a*y-p.r*Math.log(y);
// ---------- besin ağı ----------
// Türler: üretici (bitki) lojistik büyür; tüketiciler çok avlı Holling II yanıtıyla beslenir.
const SP=[
 {k:'ot',n:'Otlar',t:'bitki',r:1.0,K:1000,m:0},
 {k:'cali',n:'Çalılar ve fidanlar',t:'bitki',r:0.35,K:700,m:0},
 {k:'cek',n:'Çekirgeler',t:'otçul',m:0.75,e:0.45,a:0.0061,h:0.25},
 {k:'tav',n:'Tavşanlar',t:'otçul',m:0.52,e:0.4,a:0.0059,h:0.25},
 {k:'kar',n:'Karacalar',t:'otçul',m:0.38,e:0.4,a:0.0079,h:0.53},
 {k:'til',n:'Tilkiler',t:'etçil',m:0.35,e:0.3,a:0.0207,h:0.21},
 {k:'kurt',n:'Kurtlar',t:'etçil',m:0.13,e:0.3,a:0.0186,h:0.35}
];
// tercih ağırlıkları: W[avcı][av]
const WEB={cek:{ot:1},tav:{ot:0.65,cali:0.35},kar:{cali:0.75,ot:0.25},til:{tav:0.6,cek:0.3,cali:0.1},kurt:{kar:0.75,tav:0.2,til:0.05}};
function webIdx(){const ix={};SP.forEach((s,i)=>ix[s.k]=i);return ix;}
function webParams(o={}){const ix=webIdx(),n=SP.length;const W=[...Array(n)].map(()=>new Array(n).fill(0));for(const p in WEB)for(const q in WEB[p])W[ix[p]][ix[q]]=WEB[p][q];
 const P=SP.map(s=>({...s}));if(o.Kmul){for(const s of P)if(s.t==='bitki')s.K*=o.Kmul;}if(o.harv)for(const k in o.harv)P[ix[k]].hv=o.harv[k];return{P,W,ix,on:o.on||SP.map(()=>1)};}
// akışlar: Fl[i][j] = i türünün j'den birim zamanda tükettiği biyokütle
function webFlux(M,B){const n=B.length,Fl=[...Array(n)].map(()=>new Array(n).fill(0));
 for(let i=0;i<n;i++){const s=M.P[i];if(s.t==='bitki'||!M.on[i])continue;let den=1;for(let j=0;j<n;j++)if(M.W[i][j]&&M.on[j])den+=s.a*s.h*M.W[i][j]*B[j];for(let j=0;j<n;j++)if(M.W[i][j]&&M.on[j])Fl[i][j]=s.a*M.W[i][j]*B[j]*B[i]/den;}return Fl;}
function webF(M){return B=>{const n=B.length,Fl=webFlux(M,B),d=new Array(n).fill(0);let Bp=0;for(let i=0;i<n;i++)if(M.P[i].t==='bitki'&&M.on[i])Bp+=B[i];
 for(let i=0;i<n;i++){if(!M.on[i]){d[i]=-B[i]*5;continue;}const s=M.P[i];let g;if(s.t==='bitki')g=s.r*B[i]*(1-B[i]/s.K-0.3*(Bp-B[i])/s.K);else{g=-s.m*B[i];for(let j=0;j<n;j++)g+=s.e*Fl[i][j];}
  for(let k=0;k<n;k++)g-=Fl[k][i];if(s.hv)g-=s.hv*B[i];d[i]=g;}return d;};}
// beslenme düzeyi: TL = 1 + Σ (akış payı × avın TL'si)
function trophic(M,B){const n=B.length,Fl=webFlux(M,B),T=new Array(n).fill(1);for(let it=0;it<60;it++){for(let i=0;i<n;i++){let s=0,t=0;for(let j=0;j<n;j++){s+=Fl[i][j];t+=Fl[i][j]*T[j];}T[i]=s>0?1+t/s:1;}}return T;}
function webRun(M,B0,T,dt=0.02){let B=B0.slice();const f=webF(M);for(let t=0;t<T;t+=dt)B=rk4(f,B,dt);return B;}
const WEB0=[700,500,40,30,40,4,2];
// ---------- rastgele topluluklar: May (1972) ----------
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
// dx/dt = (−I + A) x : en büyük özdeğerin gerçel kısmını uzun süreli büyüme hızından ölçer
function mayGrowth(S,C,sig,r){const A=[...Array(S)].map(()=>new Array(S).fill(0));for(let i=0;i<S;i++)for(let j=0;j<S;j++)if(i!==j&&r()<C)A[i][j]=sig*gauss(r);
 let x=new Array(S).fill(0).map(()=>gauss(r));const dt=0.05,f=v=>v.map((xi,i)=>{let s=-xi;for(let j=0;j<S;j++)s+=A[i][j]*v[j];return s;});let lg=0;const N=1600;let lgMid=0;
 for(let k=0;k<N;k++){const n=x.length,k1=f(x),a=x.map((v,i)=>v+dt/2*k1[i]),k2=f(a),b=x.map((v,i)=>v+dt/2*k2[i]),k3=f(b),c=x.map((v,i)=>v+dt*k3[i]),k4=f(c);x=x.map((v,i)=>v+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));
  const nr=Math.hypot(...x);lg+=Math.log(nr);x=x.map(v=>v/nr);if(k===N/2-1)lgMid=lg;}
 return(lg-lgMid)/(N/2*dt);}
// ---------- testler ----------
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1 Lotka–Volterra
 {const p={r:1,K:Infinity,a:0.02,h:0,e:0.5,m:0.6};const F=rmF(p);let v=[40,20];const V0=lvV(p,...v);let mx=0;const dt=0.005;
  for(let t=0;t<400;t+=dt){v=rk4(F,v,dt);mx=Math.max(mx,Math.abs(lvV(p,...v)/V0-1));}
  const q=rmEq(p);let w=[q.xs*1.01,q.ys];let up=[],prev=w[0];for(let t=0;t<120;t+=0.002){const nw=rk4(F,w,0.002);if(prev<q.xs&&nw[0]>=q.xs)up.push(t);prev=nw[0];w=nw;}
  const T=(up[up.length-1]-up[0])/(up.length-1);
  push(['Lotka–Volterra','r = 1, a = 0,02, e = 0,5, m = 0,6; RK4, adım 0,005','korunan büyüklük V’nin en büyük bağıl kayması (400 zaman birimi) · küçük salınım periyodu',f(mx*1e9,2)+' × 10⁻⁹ · '+f(T,4),'≈ 0 (kapalı yörünge) · 2π/√(r·m) = '+f(2*Math.PI/Math.sqrt(0.6),4)]);}
 await tick();
 // 2 RM denge
 const P0={r:1,K:300,a:0.02,h:0.5,e:0.5,m:0.3};
 {const P1={...P0,K:150},q=rmEq(P1);let v=[100,10];for(let t=0;t<800;t+=0.01)v=rk4(rmF(P1),v,0.01);
  push(['Rosenzweig–MacArthur dengesi','r = 1, K = 150, a = 0,02, h = 0,5, e = 0,5, m = 0,3','x*, y*: benzetim (800 birim sonra) / formül',f(v[0],3)+' / '+f(q.xs,3)+' · '+f(v[1],3)+' / '+f(q.ys,3),'x* = m / (a(e − mh)), y* = (r/a)(1 − x*/K)(1 + ahx*)']);}
 // 3 Hopf eşiği
 {const KH=rmKH(P0);const tr=K=>{const p={...P0,K},q=rmEq(p),J=rmJac(p,q.xs,q.ys);return J[0][0]+J[1][1];};let lo=80,hi=1000;for(let i=0;i<60;i++){const m=(lo+hi)/2;tr(m)<0?lo=m:hi=m;}
  push(['Zenginleşme eşiği (Hopf)','aynı parametreler, K değişiyor; Jacobi matrisinin izi sıfır olunca denge kararsızlaşır','eşik K: sayısal / formül',f(lo,4)+' / '+f(KH,4),'Rosenzweig (1971): K_H = 2x* + 1/(ah); test 2’deki K = 150 eşiğin altında']);}
 await tick();
 // 4 zenginleşme paradoksu
 {const KH=rmKH(P0),out=[];for(const m of[0.9,1.5,3]){const p={...P0,K:KH*m};let v=[rmEq(p).xs*1.05,rmEq(p).ys];let mn=1e9,mxx=0;for(let t=0;t<1500;t+=0.01){v=rk4(rmF(p),v,0.01);if(t>1000){mn=Math.min(mn,v[0]);mxx=Math.max(mxx,v[0]);}}out.push([mn,mxx]);}
  push(['Zenginleşme paradoksu','K = 0,9, 1,5 ve 3 × K_H (K_H = 185,7); 1000. birimden sonra','avın en küçük – en büyük yoğunluğu',out.map(([a,b])=>(a<0.1?f(a,4):f(a,1))+'–'+f(b,1)).join(' · '),'eşiğin altında sabit; üstünde salınım büyür, en küçük değer sıfıra yaklaşır']);}
 await tick();
 // 5 rekabetçi dışlama (R*)
 {const A={a:0.02,h:0.5,e:0.5,m:0.3},B={a:0.015,h:0.3,e:0.5,m:0.2};const Rs=q=>q.m/(q.a*(q.e-q.m*q.h));
  const F=v=>{const[x,y,z]=v,fa=A.a*x/(1+A.a*A.h*x),fb=B.a*x/(1+B.a*B.h*x);return[x*(1-x/120)-fa*y-fb*z,A.e*fa*y-A.m*y,B.e*fb*z-B.m*z];};let v=[100,5,5];for(let t=0;t<3000;t+=0.01)v=rk4(F,v,0.01);
  push(['Rekabetçi dışlama (Gause, Tilman R*)','tek av (K = 120), iki avcı; R* = m / (a(e − mh))','R*: A / B · 3000 birim sonra A / B / av',f(Rs(A),2)+' / '+f(Rs(B),2)+' · '+f(v[1],3)+' / '+f(v[2],3)+' / '+f(v[0],2),'R*’ı küçük olan (B) kazanır; av R*_B’ye iner']);}
 await tick();
 // 6 besin ağı: denge, beslenme düzeyleri
 const M=webParams();const Beq=webRun(M,WEB0,600);
 {const T=trophic(M,Beq);push(['Besin ağı: beslenme düzeyleri','yedi türlü ağ, 600 yıl sonra; TL = 1 + Σ (akış payı × avın düzeyi)','TL: çekirge, tavşan, karaca, tilki, kurt · en küçük biyokütle',[2,3,4,5,6].map(i=>f(T[i],2)).join(', ')+' · '+f(Math.min(...Beq),1),'otçullar 2; tilki 3’ten az (meyve de yer), kurt 3’ten çok (tilki de yer); hiçbir tür yok olmamalı']);}
 await tick();
 // 7 kurtları çıkar
 {const M2=webParams({on:[1,1,1,1,1,1,0]});const B2=webRun(M2,Beq,300);const ix=M.ix;
  const r=k=>B2[ix[k]]/Beq[ix[k]];
  push(['Besin zinciri çağlayanı','dengedeki ağdan kurtlar çıkarılıyor, 300 yıl sonra','karaca, tavşan, tilki, çalı, ot: sonraki / önceki biyokütle',['kar','tav','til','cali','ot'].map(k=>f(r(k),2)).join(' · '),'otçullar artar, çalılar azalır (yukarıdan aşağı denetim)']);}
 await tick();
 // 8 May
 {const out=[];for(const s of[0.5,0.9,1.1,1.5]){let st=0;const N=20;const r=mulberry(1234+Math.round(s*100));for(let k=0;k<N;k++){const S=60,C=0.2,sig=s/Math.sqrt(S*C);if(mayGrowth(S,C,sig,r)<0)st++;await tick();}out.push(st/N);}
  push(['May (1972) kararlılık sınırı','S = 60 tür, bağlantı C = 0,2, rastgele etkileşimler, öz düzenleme −1; her değerde 20 topluluk','σ√(SC) = 0,5, 0,9, 1,1, 1,5 için kararlı topluluk oranı',out.map(v=>f(v,2)).join(', '),'σ√(SC) < 1 kararlı, > 1 kararsız; sonlu S’de geçiş 1 çevresinde yumuşaktır']);}
 return rows;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={rk4,rmF,rmEq,rmKH,rmJac,lvV,SP,WEB,webParams,webFlux,webF,trophic,webRun,WEB0,mulberry,gauss,mayGrowth,runTests};
