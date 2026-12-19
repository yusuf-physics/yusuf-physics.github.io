/*CORE-START*/
// ===== Bilim Lab 28 · Diferansiyel denklemler ve faz uzayı: model =====
const PELT_Y0=1845;
// Hudson's Bay Company kürk kayıtları (bin post), tsibbledata::pelt (CRAN), 1845–1935
const PELT_H=[19.58,19.6,19.61,11.99,28.04,58,74.6,75.09,88.48,61.28,74.67,88.06,68.51,32.19,12.64,21.49,30.35,2.18,152.65,148.36,85.81,41.41,14.75,2.28,5.91,9.95,10.44,70.64,50.12,50.13,101.25,97.12,86.51,72.17,38.32,10.11,7.74,9.67,43.12,52.21,134.85,134.86,103.79,46.1,15.03,24.2,41.65,52.34,53.78,70.4,85.81,56.69,16.59,6.16,2.3,12.82,4.72,4.73,37.22,69.72,57.78,28.68,23.37,21.54,26.34,53.1,68.48,75.58,57.92,40.97,24.95,12.59,4.97,4.5,11.21,56.6,69.63,77.74,80.53,73.38,36.93,4.64,2.54,1.8,2.39,4.23,19.52,82.11,89.76,81.66,15.76];
const PELT_L=[30.09,45.15,49.15,39.52,21.23,8.42,5.56,5.08,10.17,19.6,32.91,34.38,29.59,21.3,13.69,7.65,4.08,4.09,14.33,38.22,60.78,70.77,72.77,42.68,16.39,9.83,5.8,5.26,18.91,30.95,31.18,46.34,45.77,44.15,36.33,12.03,12.6,18.34,35.14,43.77,65.69,79.35,51.65,32.59,22.45,16.16,14.12,20.38,33.33,46,51.41,46.43,33.68,18.01,8.86,7.13,9.47,14.86,31.47,60.57,63.51,54.7,6.3,3.41,5.44,11.65,20.35,32.88,39.55,43.36,40.83,30.36,17.18,6.82,3.19,3.52,9.94,20.3,31.99,42.36,49.08,53.99,52.25,37.7,19.14,6.98,8.31,16.01,24.82,29.7,35.4];

const PI=Math.PI;
// ---- sistemler: f(x,y,p) -> [x', y'], J(x,y,p) -> [a,b,c,d] ----
const SYS={
 lv:{n:'Av–avcı (Lotka–Volterra)',xl:'tavşan x (bin)',yl:'vaşak y (bin)',xs:'x',ys:'y',
  P:[['al','α: tavşanın üreme hızı',0.1,1.5,0.01,0.55,'1/yıl'],['be','β: avlanma katsayısı',0.005,0.08,0.001,0.028,''],['ga','γ: vaşağın ölüm hızı',0.1,1.5,0.01,0.84,'1/yıl'],['de','δ: avdan büyüme',0.005,0.08,0.001,0.026,'']],
  f:(x,y,p)=>[p.al*x-p.be*x*y,p.de*x*y-p.ga*y],
  J:(x,y,p)=>[p.al-p.be*y,-p.be*x,p.de*y,p.de*x-p.ga],
  eq:p=>[[0,0],[p.ga/p.de,p.al/p.be]],
  H:(x,y,p)=>(x>0&&y>0)?p.de*x-p.ga*Math.log(x)+p.be*y-p.al*Math.log(y):NaN,
  view:p=>{const xe=p.ga/p.de,ye=p.al/p.be;return[0,Math.max(60,xe*3.2),0,Math.max(40,ye*3.2)];},pos:1,tu:'yıl'},
 lvk:{n:'Av–avcı + taşıma kapasitesi',xl:'tavşan x (bin)',yl:'vaşak y (bin)',xs:'x',ys:'y',
  P:[['al','α: tavşanın üreme hızı',0.1,1.5,0.01,0.55,'1/yıl'],['K','K: taşıma kapasitesi',20,400,1,110,'bin'],['be','β: avlanma katsayısı',0.005,0.08,0.001,0.028,''],['ga','γ: vaşağın ölüm hızı',0.1,1.5,0.01,0.84,'1/yıl'],['de','δ: avdan büyüme',0.005,0.08,0.001,0.026,'']],
  f:(x,y,p)=>[p.al*x*(1-x/p.K)-p.be*x*y,p.de*x*y-p.ga*y],
  J:(x,y,p)=>[p.al*(1-2*x/p.K)-p.be*y,-p.be*x,p.de*y,p.de*x-p.ga],
  eq:p=>{const e=[[0,0],[p.K,0]],xe=p.ga/p.de;if(xe<p.K)e.push([xe,p.al/p.be*(1-xe/p.K)]);return e;},
  view:p=>[0,Math.max(60,p.K*1.15),0,Math.max(40,p.al/p.be*1.6)],pos:1,tu:'yıl'},
 rm:{n:'Doymuş avcı (Rosenzweig–MacArthur)',xl:'av x',yl:'avcı y',xs:'x',ys:'y',
  P:[['K','K: taşıma kapasitesi',0.5,6,0.05,3.5,''],['m','m: avcının ölüm hızı',0.05,0.45,0.005,0.2,''],['b','b: avdan büyüme verimi',0.25,1,0.01,0.5,'']],
  f:(x,y,p)=>[x*(1-x/p.K)-x*y/(1+x),p.b*x*y/(1+x)-p.m*y],
  J:(x,y,p)=>[1-2*x/p.K-y/((1+x)*(1+x)),-x/(1+x),p.b*y/((1+x)*(1+x)),p.b*x/(1+x)-p.m],
  eq:p=>{const e=[[0,0],[p.K,0]];if(p.b>p.m){const xe=p.m/(p.b-p.m);if(xe<p.K)e.push([xe,(1-xe/p.K)*(1+xe)]);}return e;},
  view:p=>[0,Math.max(1.5,p.K*1.08),0,Math.max(1.2,0.72*p.K+0.4)],pos:1,tu:''},
 pend:{n:'Sarkaç',xl:'açı θ (rad)',yl:'açısal hız ω (rad/s)',xs:'θ',ys:'ω',
  P:[['w0','ω₀ = √(g/L)',0.5,2,0.01,1,'1/s'],['b','b: sönüm',0,1,0.01,0,'1/s']],
  f:(x,y,p)=>[y,-p.w0*p.w0*Math.sin(x)-p.b*y],
  J:(x,y,p)=>[0,1,-p.w0*p.w0*Math.cos(x),-p.b],
  eq:p=>[-3,-2,-1,0,1,2,3].map(k=>[k*PI,0]),
  H:(x,y,p)=>p.b>0?NaN:0.5*y*y-p.w0*p.w0*Math.cos(x),
  view:p=>[-3*PI,3*PI,-3.2*p.w0,3.2*p.w0],wrap:[-3*PI,6*PI],tu:'s'},
 vdp:{n:'Van der Pol salınıcısı',xl:'x',yl:'y = x′',xs:'x',ys:'y',
  P:[['mu','μ: doğrusal olmama',0,6,0.05,1.5,'']],
  f:(x,y,p)=>[y,p.mu*(1-x*x)*y-x],
  J:(x,y,p)=>[0,1,-2*p.mu*x*y-1,p.mu*(1-x*x)],
  eq:p=>[[0,0]],
  view:p=>{const yr=2.8+1.35*p.mu;return[-3.4,3.4,-yr,yr];},tu:''},
 lin:{n:'Doğrusal sistem',xl:'x',yl:'y',xs:'x',ys:'y',
  P:[['a','a',-3,3,0.05,-0.3,''],['b','b',-3,3,0.05,1,''],['c','c',-3,3,0.05,-1,''],['d','d',-3,3,0.05,-0.3,'']],
  f:(x,y,p)=>[p.a*x+p.b*y,p.c*x+p.d*y],
  J:(x,y,p)=>[p.a,p.b,p.c,p.d],
  eq:p=>[[0,0]],
  H:(x,y,p)=>(Math.abs(p.a+p.d)<1e-12&&p.a*p.d-p.b*p.c>0)?p.c*x*x-2*p.a*x*y-p.b*y*y:NaN,
  view:p=>[-4,4,-4,4],tu:''}};
function defP(id){const o={};for(const q of SYS[id].P)o[q[0]]=q[5];return o;}

// ---- tek adım yöntemleri ----
function step(m,S,p,x,y,h){
 if(m==='euler'){const k=S.f(x,y,p);return[x+h*k[0],y+h*k[1]];}
 if(m==='heun'){const k1=S.f(x,y,p),k2=S.f(x+h*k1[0],y+h*k1[1],p);return[x+h/2*(k1[0]+k2[0]),y+h/2*(k1[1]+k2[1])];}
 const k1=S.f(x,y,p),k2=S.f(x+h/2*k1[0],y+h/2*k1[1],p),k3=S.f(x+h/2*k2[0],y+h/2*k2[1],p),k4=S.f(x+h*k3[0],y+h*k3[1],p);
 return[x+h/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]),y+h/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1])];}
const ORD={euler:1,heun:2,rk4:4};
function integrate(m,S,p,x,y,T,h){const n=Math.max(1,Math.round(T/h)),hh=T/n;for(let i=0;i<n;i++)[x,y]=step(m,S,p,x,y,hh);return[x,y];}

// ---- 2×2 doğrusal cebir ----
function eig2(a,b,c,d){const tr=a+d,det=a*d-b*c,disc=tr*tr-4*det;
 if(disc>=0){const r=Math.sqrt(disc);return{tr,det,disc,re:[(tr+r)/2,(tr-r)/2],im:[0,0]};}
 const w=Math.sqrt(-disc)/2;return{tr,det,disc,re:[tr/2,tr/2],im:[w,-w]};}
function classify(tr,det,tol=1e-9){
 if(det<-tol)return{k:'eyer',t:'eyer noktası',st:-1};
 if(Math.abs(det)<=tol)return{k:'dej',t:'dejenere (sıfır özdeğer)',st:0};
 const disc=tr*tr-4*det;
 if(Math.abs(tr)<=tol)return{k:'merkez',t:'merkez',st:0};
 if(Math.abs(disc)<=tol*Math.max(1,tr*tr))return{k:tr<0?'kd':'ud',t:tr<0?'kararlı yıldız/dejenere düğüm':'kararsız yıldız/dejenere düğüm',st:tr<0?1:-1};
 if(disc<0)return{k:tr<0?'ks':'us',t:tr<0?'kararlı sarmal':'kararsız sarmal',st:tr<0?1:-1};
 return{k:tr<0?'kd':'ud',t:tr<0?'kararlı düğüm':'kararsız düğüm',st:tr<0?1:-1};}
function numJ(S,p,x,y){const e=1e-6*Math.max(1,Math.abs(x),Math.abs(y));const fx1=S.f(x+e,y,p),fx0=S.f(x-e,y,p),fy1=S.f(x,y+e,p),fy0=S.f(x,y-e,p);
 return[(fx1[0]-fx0[0])/(2*e),(fy1[0]-fy0[0])/(2*e),(fx1[1]-fx0[1])/(2*e),(fy1[1]-fy0[1])/(2*e)];}
// e^{At} v (kapalı biçim)
function expmv(a,b,c,d,t,v){const s=(a+d)/2,B=[a-s,b,c,d-s],q=(a-s)*(a-s)+b*c,es=Math.exp(s*t);let C,K;
 if(q>1e-14){const r=Math.sqrt(q);C=Math.cosh(r*t);K=Math.sinh(r*t)/r;}else if(q<-1e-14){const w=Math.sqrt(-q);C=Math.cos(w*t);K=Math.sin(w*t)/w;}else{C=1;K=t;}
 return[es*(C*v[0]+K*(B[0]*v[0]+B[1]*v[1])),es*(C*v[1]+K*(B[2]*v[0]+B[3]*v[1]))];}

// ---- periyot ölçümü: x = xs doğrusunu aşağıdan yukarı... (x−xs işareti − → +) ----
function period(S,p,x,y,xs,o={}){const h=o.h||0.002,Tmax=o.Tmax||400,skip=o.skip||0;let t=0,px=x,py=y;const cr=[];let amp=0;
 const yref=o.yref;
 while(t<Tmax&&cr.length<(o.n||6)+skip){const[nx,ny]=step('rk4',S,p,px,py,h);t+=h;
  const s0=yref!==undefined?py-yref:px-xs,s1=yref!==undefined?ny-yref:nx-xs;
  if(s0<0&&s1>=0){const f=s0/(s0-s1);cr.push(t-h+f*h);}
  if(cr.length>skip)amp=Math.max(amp,Math.abs(nx));px=nx;py=ny;}
 if(cr.length<2+skip)return{T:NaN,amp};const c=cr.slice(skip);return{T:(c[c.length-1]-c[0])/(c.length-1),amp,x:px,y:py};}

// ---- tam eliptik integral ve sarkaç periyodu ----
function agm(a,b){for(let i=0;i<40;i++){const a1=(a+b)/2,b1=Math.sqrt(a*b);a=a1;b=b1;if(Math.abs(a-b)<1e-16*a)break;}return a;}
function ellK(k){return PI/(2*agm(1,Math.sqrt(1-k*k)));}
function pendT(th0,w0){return 4*ellK(Math.sin(th0/2))/w0;}

// ---- Rosenzweig–MacArthur: Hopf eşiği ----
function rmHopfK(p){const xe=p.m/(p.b-p.m);return 1+2*xe;}

// ---- Nelder–Mead ----
function nelder(f,x0,sc,o={}){const n=x0.length,it=o.it||3000;let P=[x0.slice()];for(let i=0;i<n;i++){const v=x0.slice();v[i]+=sc[i];P.push(v);}
 let F=P.map(f);for(let k=0;k<it;k++){const id=F.map((v,i)=>i).sort((a,b)=>F[a]-F[b]);P=id.map(i=>P[i]);F=id.map(i=>F[i]);
  if(Math.abs(F[n]-F[0])<(o.tol||1e-10)*(1+Math.abs(F[0])))break;
  const c=new Array(n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)c[j]+=P[i][j]/n;
  const pt=t=>c.map((v,j)=>v+t*(P[n][j]-v));const r=pt(-1),fr=f(r);
  if(fr<F[0]){const e=pt(-2),fe=f(e);if(fe<fr){P[n]=e;F[n]=fe;}else{P[n]=r;F[n]=fr;}}
  else if(fr<F[n-1]){P[n]=r;F[n]=fr;}
  else{const ct=fr<F[n]?pt(-0.5):pt(0.5),fc=f(ct);if(fc<Math.min(fr,F[n])){P[n]=ct;F[n]=fc;}else{for(let i=1;i<=n;i++){P[i]=P[i].map((v,j)=>P[0][j]+0.5*(v-P[0][j]));F[i]=f(P[i]);}}}}
 const b=F.indexOf(Math.min(...F));return{x:P[b],f:F[b]};}

// ---- Lotka–Volterra'yı kürk verisine uydurma (log hataların karesi) ----
function lvSim(th,N,h=0.05){const p={al:th[0],be:th[1],ga:th[2],de:th[3]};let x=th[4],y=th[5];const out=[[x,y]];const n=Math.round(1/h);
 for(let k=1;k<N;k++){for(let i=0;i<n;i++)[x,y]=step('rk4',SYS.lv,p,x,y,h);if(!(x>1e-6&&y>1e-6&&x<1e6&&y<1e6))return null;out.push([x,y]);}return out;}
function lvFit(y0,N){const i0=y0-PELT_Y0,H=PELT_H.slice(i0,i0+N),L=PELT_L.slice(i0,i0+N);
 const obj=u=>{const th=u.map(Math.exp);const s=lvSim(th,N);if(!s)return 1e9;let e=0;for(let k=0;k<N;k++){const a=Math.log(s[k][0])-Math.log(H[k]),b=Math.log(s[k][1])-Math.log(L[k]);e+=a*a+b*b;}return e;};
 let best=null;const xm=H.reduce((a,b)=>a+b)/N,ym=L.reduce((a,b)=>a+b)/N;
 for(const T of[8,10,12])for(const sp of[0.6,1.2]){const w=2*PI/T,al=w*sp,ga=w*w/al;
  const g=[al,al/ym,ga,ga/xm,H[0],L[0]].map(Math.log);let r=nelder(obj,g,[.3,.3,.3,.3,.3,.3],{it:2500});r=nelder(obj,r.x,[.1,.1,.1,.1,.1,.1],{it:2500});if(!best||r.f<best.f)best=r;}
 const th=best.x.map(Math.exp);const s=lvSim(th,N);return{th,sim:s,rms:Math.sqrt(best.f/(2*N)),H,L};}
// fazdaki dönüş yönü: alan işareti (+ saat yönünün tersi)
function loopArea(X,Y){let A=0;for(let i=0;i<X.length;i++){const j=(i+1)%X.length;A+=X[i]*Y[j]-X[j]*Y[i];}return A/2;}
function turning(X,Y){// ardışık noktalar arası dönme açısının toplamı, ortalama merkez etrafında
 const n=X.length,cx=X.reduce((a,b)=>a+b)/n,cy=Y.reduce((a,b)=>a+b)/n;let s=0;for(let i=1;i<n;i++){let d=Math.atan2(Y[i]-cy,X[i]-cx)-Math.atan2(Y[i-1]-cy,X[i-1]-cx);while(d>PI)d-=2*PI;while(d<-PI)d+=2*PI;s+=d;}return s;}
function xcorrLag(A,B,maxL){let best=-2,bl=0;const m=v=>v.reduce((a,b)=>a+b)/v.length;for(let L=-maxL;L<=maxL;L++){const a=[],b=[];for(let i=0;i<A.length;i++){const j=i+L;if(j>=0&&j<B.length){a.push(A[i]);b.push(B[j]);}}
  const ma=m(a),mb=m(b);let sab=0,saa=0,sbb=0;for(let i=0;i<a.length;i++){sab+=(a[i]-ma)*(b[i]-mb);saa+=(a[i]-ma)**2;sbb+=(b[i]-mb)**2;}const r=sab/Math.sqrt(saa*sbb);if(r>best){best=r;bl=L;}}return{lag:bl,r:best};}

// ---- testler ----
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');
 const e=v=>{if(v===0)return'0';const k=Math.floor(Math.log10(Math.abs(v)));return f(v/10**k,1)+'·10'+String(k).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1 Yakınsama mertebesi (doğrusal sistem, tam çözüm e^{At})
 {const p={a:-0.3,b:1,c:-1,d:-0.3},v=[2,0.5],T=6,ex=expmv(p.a,p.b,p.c,p.d,T,v);const o=[];
  for(const m of['euler','heun','rk4']){const er=h=>{const r=integrate(m,SYS.lin,p,v[0],v[1],T,h);return Math.hypot(r[0]-ex[0],r[1]-ex[1]);};const e1=er(0.04),e2=er(0.02);o.push(f(Math.log2(e1/e2),2));}
  push(['Yakınsama mertebesi','doğrusal sarmal, tam çözüm e^{At}·v ile, T = 6, h = 0,04 → 0,02','log₂(hata oranı): Euler / Heun / RK4',o.join(' / '),'1 / 2 / 4']);}
 // 2 Özdeğerler ve sınıflandırma
 {const C=[[[1,0,0,-1],'eyer noktası'],[[-0.3,1,-1,-0.3],'kararlı sarmal'],[[0,1,-1,0],'merkez'],[[-2,0,0,-1],'kararlı düğüm'],[[0.2,1,-1,0.2],'kararsız sarmal'],[[1,1,0,2],'kararsız düğüm']];let ok=0,mx=0;
  for(const[A,t]of C){const E=eig2(...A);if(classify(E.tr,E.det).t===t)ok++;for(let i=0;i<2;i++){const l={re:E.re[i],im:E.im[i]};// det(A−λI)=0 karmaşık
    const ar=A[0]-l.re,dr=A[3]-l.re,ai=-l.im;const re=ar*dr-ai*ai-A[1]*A[2],im=ar*ai+dr*ai;mx=Math.max(mx,Math.hypot(re,im));}}
  push(['Özdeğerler ve denge türü','6 matris (eyer, düğüm, sarmal, merkez)','doğru sınıf · en büyük |det(A − λI)|',ok+' / 6 · '+(mx<1e-15?'< 10⁻¹⁵':e(mx)),'6 / 6 · ≈ 0']);}
 // 3 Jacobian: analitik ve sayısal
 {let mx=0;const R=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(28);for(const id of['lv','lvk','rm','pend','vdp','lin'])for(let k=0;k<20;k++){const S=SYS[id],p=defP(id),v=S.view(p),x=v[0]+(v[1]-v[0])*(0.05+0.9*R()),y=v[2]+(v[3]-v[2])*(0.05+0.9*R());const a=S.J(x,y,p),b=numJ(S,p,x,y);for(let i=0;i<4;i++)mx=Math.max(mx,Math.abs(a[i]-b[i])/(1+Math.abs(a[i])));}
  push(['Jacobi matrisi','6 sistem × 20 rastgele nokta, merkezî fark','en büyük göreli fark',e(mx),'< 10⁻⁶']);}
 await tick();
 // 4 Denge noktalarında f = 0
 {let mx=0;for(const id of['lv','lvk','rm','pend','vdp','lin']){const S=SYS[id],p=defP(id);for(const[x,y]of S.eq(p)){const r=S.f(x,y,p);mx=Math.max(mx,Math.hypot(r[0],r[1]));}}
  push(['Denge noktaları','6 sistemin formülle bulunan tüm denge noktaları','en büyük |f(x*, y*)|',(mx<1e-15?'< 10⁻¹⁵':e(mx)),'0 (makine duyarlığında)']);}
 // 5 LV korunan büyüklük
 {const p=defP('lv'),S=SYS.lv,x0=55,y0=18,H0=S.H(x0,y0,p);const o=[];for(const m of['euler','heun','rk4']){let x=x0,y=y0;for(let i=0;i<500;i++)[x,y]=step(m,S,p,x,y,0.1);o.push(e(Math.abs(S.H(x,y,p)-H0)/Math.abs(H0)));}
  push(['Lotka–Volterra: korunan büyüklük V','x₀ = 55, y₀ = 18, h = 0,1 yıl, 50 yıl','|ΔV / V|: Euler / Heun / RK4',o.join(' / '),'Euler büyür (dışa sarmal), RK4 ≈ 0']);}
 // 6 LV küçük salınım periyodu
 {const p=defP('lv'),xe=p.ga/p.de,ye=p.al/p.be,T0=2*PI/Math.sqrt(p.al*p.ga);const r=period(SYS.lv,p,xe*1.01,ye,xe,{h:0.005,n:5});
  const r2=period(SYS.lv,p,xe*3,ye,xe,{h:0.005,n:4});
  push(['Lotka–Volterra: küçük salınım periyodu','α = 0,55, γ = 0,84; dengeden %1 sapma','sayısal T / 2π/√(αγ)',f(r.T,4)+' / '+f(T0,4)+' yıl','fark < %0,01 (büyük salınımda T = '+f(r2.T,2)+' yıl, daha uzun)']);}
 await tick();
 // 7 Sarkaç periyodu
 {const o=[];let mx=0;for(const w of[0.1,1,1.5,1.9]){const T=period(SYS.pend,{w0:1,b:0},0,w,0,{h:0.001,n:3,yref:0}).T;
   const Te=pendT(2*Math.asin(w/2),1);o.push(f(T,4)+'/'+f(Te,4));mx=Math.max(mx,Math.abs(T-Te)/Te);}
  push(['Sarkaç: genlik büyüdükçe periyot','ω₀ = 1, sönümsüz; θ = 0’dan ω = 0,1 / 1 / 1,5 / 1,9 ile (genlik 0,1 / 1,01 / 1,70 / 2,50 rad)','sayısal / tam (eliptik integral K)',o.join(' · '),'en büyük göreli fark '+e(mx)]);}
 // 8 Sarkaç enerji korunumu
 {const p={w0:1,b:0},S=SYS.pend;let x=0,y=1.9;const E0=S.H(x,y,p);for(let i=0;i<20000;i++)[x,y]=step('rk4',S,p,x,y,0.01);let u=0,v=1.9;for(let i=0;i<20000;i++)[u,v]=step('euler',S,p,u,v,0.01);
  push(['Sarkaç: enerji','ω₀ = 1, ω(0) = 1,9, h = 0,01, t = 200','|ΔE / E|: RK4 · Euler',e(Math.abs(S.H(x,y,p)-E0)/Math.abs(E0))+' · '+e(Math.abs(S.H(u,v,p)-E0)/Math.abs(E0)),'RK4 ≈ 0; Euler enerji kazanır']);}
 await tick();
 // 9 Van der Pol
 {const r=period(SYS.vdp,{mu:1},2,0,0,{h:0.001,n:6,skip:4,yref:undefined});
  const r0=period(SYS.vdp,{mu:0.1},0.5,0,0,{h:0.002,n:4,skip:40,Tmax:2000});
  push(['Van der Pol: limit çevrim','μ = 1, x(0) = 2’den; geçici evre atlanır','periyot T',f(r.T,5),'6,66329 (arXiv:1602.00113)']);
  push(['Van der Pol: küçük μ','μ = 0,1, x(0) = 0,5 içeriden başlar, dışa sarmalla çevrime varır','genlik · periyot',f(r0.amp,4)+' · '+f(r0.T,4),'≈ 2 · ≈ 2π (6,2832)']);}
 // 10 RM Hopf eşiği
 {const p={K:2,m:0.2,b:0.5},KH=rmHopfK(p);let lo=0.7,hi=6;const tr=K=>{const q={...p,K},e=SYS.rm.eq(q)[2];const J=SYS.rm.J(e[0],e[1],q);return J[0]+J[3];};for(let i=0;i<60;i++){const m=(lo+hi)/2;if(tr(m)<0)lo=m;else hi=m;}
  const big=period(SYS.rm,{K:3.5,m:0.2,b:0.5},1,0.5,0.6667,{h:0.005,n:5,skip:20,Tmax:4000});
  push(['Zenginleşme paradoksu (Hopf)','Rosenzweig–MacArthur, m = 0,2, b = 0,5','iz = 0 olan K: sayısal / 1 + 2x*',f((lo+hi)/2,6)+' / '+f(KH,6),'eşit; K = 3,5’te çevrim, T = '+f(big.T,2)]);}
 await tick();
 // 11 Doğrusal merkez: korunan ikinci derece büyüklük
 {const p={a:0.5,b:1.5,c:-1,d:-0.5},S=SYS.lin;let x=1,y=0;const H0=S.H(x,y,p);for(let i=0;i<10000;i++)[x,y]=step('rk4',S,p,x,y,0.01);const ex=expmv(p.a,p.b,p.c,p.d,100,[1,0]);
  push(['Doğrusal merkez','a = −d = 0,5, b = 1,5, c = −1; t = 100','|ΔH/H| · RK4 ile tam çözüm farkı',e(Math.abs(S.H(x,y,p)-H0)/Math.abs(H0))+' · '+e(Math.hypot(x-ex[0],y-ex[1])),'≈ 0 · ≈ 0']);}
 // 12 Gerçek veri: LV uydurması 1900–1920
 {const F=lvFit(1900,21),t=F.th;const T0=2*PI/Math.sqrt(t[0]*t[2]);
  push(['Kürk verisine uydurma','HBC tavşan ve vaşak, 1900–1920 (21 yıl), log hataların karesi, Nelder–Mead','α, β, γ, δ · log RMS',f(t[0],3)+', '+f(t[1],4)+', '+f(t[2],3)+', '+f(t[3],4)+' · '+f(F.rms,2),'model periyodu ≈ '+f(T0,1)+' yıl (küçük salınım); gözlenen çevrim ≈ 10 yıl']);}
 await tick();
 // 13 Gerçek veri: gecikme ve dönüş yönü
 {const lg=xcorrLag(PELT_H,PELT_L,5);let ccw=0,cw=0;const W=[];for(let y=1845;y+10<=1935;y+=10){const i=y-PELT_Y0,X=PELT_H.slice(i,i+10),Y=PELT_L.slice(i,i+10);const tw=turning(X,Y);W.push(tw>0?'+':'−');if(tw>0)ccw++;else cw++;}
  push(['Veride kim kimi izliyor?','1845–1935, çapraz ilinti; 10 yıllık pencerelerde fazdaki dönüş','vaşak gecikmesi · saat yönünün tersi / saat yönü',lg.lag+' yıl (r = '+f(lg.r,2)+') · '+ccw+' / '+cw,'LV: vaşak tavşanı geride izler, dönüş saat yönünün tersi']);}
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={SYS,defP,step,integrate,eig2,classify,numJ,expmv,period,pendT,ellK,rmHopfK,nelder,lvSim,lvFit,loopArea,turning,xcorrLag,PELT_H,PELT_L,PELT_Y0,runTests};
