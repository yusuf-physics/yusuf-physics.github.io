/*CORE-START*/
const G=9.81,EPS=1e-3;
// ---------- deprem büyüklüğünden fay boyutları ----------
// Strasser ve ark. (2010) dalma-batma arayüzü ölçeklemesi; M0 = μ L W D, μ = 4×10¹⁰ Pa
// en büyük kayma ortalamanın yaklaşık iki katı; tabandaki düşey hareket ≈ kayma × sin(eğim)
function faultFromMw(Mw,dip=15){const M0=10**(1.5*Mw+9.1),L=10**(-2.477+0.585*Mw),W=10**(-0.882+0.351*Mw),mu=4e10;const D=M0/(mu*L*1e3*W*1e3);
 return{M0,L,W,D,up:1.6*D*Math.sin(dip*Math.PI/180),dn:0.6*D*Math.sin(dip*Math.PI/180),Wh:W*Math.cos(dip*Math.PI/180)};}
// ---------- 1B kesit: doğrusal olmayan sığ su denklemleri ----------
// sonlu hacim, MUSCL (minmod) + hidrostatik yeniden kurma (Audusse 2004) + HLL akısı, SSP-RK2; ıslanma ve kuruma
function sw1(B,dx){const N=B.length;return{N,dx,B:Float64Array.from(B),h:new Float64Array(N),q:new Float64Array(N),t:0,
 F0:new Float64Array(N+1),F1:new Float64Array(N+1),hl:new Float64Array(N+1),hr:new Float64Array(N+1),hls:new Float64Array(N+1),hrs:new Float64Array(N+1),bl:new Float64Array(N+1),br:new Float64Array(N+1),
 dh:new Float64Array(N),dq:new Float64Array(N),h1:new Float64Array(N),q1:new Float64Array(N),left:'open',man:0};}
const mm=(a,b)=>a*b<=0?0:(Math.abs(a)<Math.abs(b)?a:b);
function rhs(S,h,q,dh,dq){const{N,dx,B,F0,F1,hl,hr,hls,hrs,bl,br}=S;
 if(!S.sh){S.sh=new Float64Array(N);S.su=new Float64Array(N);S.se=new Float64Array(N);S.uu=new Float64Array(N);}
 const{sh,su,se,uu}=S;for(let i=0;i<N;i++)uu[i]=h[i]>EPS?q[i]/h[i]:0;
 // eğimler (minmod); kuru komşulukta birinci mertebe
 for(let i=0;i<N;i++){if(i===0||i===N-1||h[i-1]<=EPS||h[i]<=EPS||h[i+1]<=EPS){sh[i]=0;su[i]=0;se[i]=0;continue;}
  sh[i]=mm(h[i]-h[i-1],h[i+1]-h[i]);su[i]=mm(uu[i]-uu[i-1],uu[i+1]-uu[i]);se[i]=mm(h[i]+B[i]-h[i-1]-B[i-1],h[i+1]+B[i+1]-h[i]-B[i]);}
 const wall=S.left==='wall';
 for(let f=0;f<=N;f++){let hL,uL,eL,hR,uR,eR;
  if(f===0){hR=h[0]-0.5*sh[0];uR=uu[0]-0.5*su[0];eR=h[0]+B[0]-0.5*se[0];hL=hR;eL=eR;uL=wall?-uR:uR;}
  else if(f===N){const i=N-1;hL=h[i]+0.5*sh[i];uL=uu[i]+0.5*su[i];eL=h[i]+B[i]+0.5*se[i];hR=hL;eR=eL;uR=-uL;}
  else{const i=f-1,j=f;hL=h[i]+0.5*sh[i];uL=uu[i]+0.5*su[i];eL=h[i]+B[i]+0.5*se[i];hR=h[j]-0.5*sh[j];uR=uu[j]-0.5*su[j];eR=h[j]+B[j]-0.5*se[j];}
  if(hL<0)hL=0;if(hR<0)hR=0;const BL=eL-hL,BR=eR-hR;
  const Bs=BL>BR?BL:BR,hLs=Math.max(0,hL+BL-Bs),hRs=Math.max(0,hR+BR-Bs);
  hl[f]=hL;hr[f]=hR;hls[f]=hLs;hrs[f]=hRs;bl[f]=BL;br[f]=BR;
  const cL=Math.sqrt(G*hLs),cR=Math.sqrt(G*hRs);const qL=hLs*uL,qR=hRs*uR;
  const sLw=Math.min(uL-cL,uR-cR),sRw=Math.max(uL+cL,uR+cR);
  const fL0=qL,fL1=qL*uL+0.5*G*hLs*hLs,fR0=qR,fR1=qR*uR+0.5*G*hRs*hRs;
  if(sLw>=0){F0[f]=fL0;F1[f]=fL1;}else if(sRw<=0){F0[f]=fR0;F1[f]=fR1;}
  else if(sRw-sLw<1e-12){F0[f]=0;F1[f]=0.5*(fL1+fR1);}
  else{const iw=1/(sRw-sLw);F0[f]=(sRw*fL0-sLw*fR0+sLw*sRw*(hRs-hLs))*iw;F1[f]=(sRw*fL1-sLw*fR1+sLw*sRw*(qR-qL))*iw;}}
 if(wall)F0[0]=0;F0[N]=0;
 const g2=0.5*G;
 for(let i=0;i<N;i++){const a=i,b=i+1;
  dh[i]=-(F0[b]-F0[a])/dx;
  dq[i]=(-(F1[b]-F1[a])-(g2*(hl[b]*hl[b]-hls[b]*hls[b])-g2*(hr[a]*hr[a]-hrs[a]*hrs[a]))-G*0.5*(hr[a]+hl[b])*(bl[b]-br[a]))/dx;}}
function cfl1(S){let m=1e-9;for(let i=0;i<S.N;i++){const h=S.h[i];if(h>EPS){const v=Math.abs(S.q[i]/h)+Math.sqrt(G*h);if(v>m)m=v;}}return S.dx/m;}
function fix(S,h,q,dt){for(let i=0;i<S.N;i++){if(h[i]<EPS){if(h[i]<0)h[i]=0;q[i]=0;}else if(S.man>0){const u=q[i]/h[i];q[i]/=1+dt*G*S.man*S.man*Math.abs(u)/Math.pow(h[i],4/3);}}}
function step1(S,dt){const{N,h,q,dh,dq,h1,q1}=S;rhs(S,h,q,dh,dq);for(let i=0;i<N;i++){h1[i]=h[i]+dt*dh[i];q1[i]=q[i]+dt*dq[i];}fix(S,h1,q1,0);
 rhs(S,h1,q1,dh,dq);for(let i=0;i<N;i++){h[i]=0.5*h[i]+0.5*(h1[i]+dt*dh[i]);q[i]=0.5*q[i]+0.5*(q1[i]+dt*dq[i]);}fix(S,h,q,dt);S.t+=dt;}
function run1(S,T,cfl=0.45,cb){while(S.t<T-1e-9){const dt=Math.min(cfl*cfl1(S),T-S.t);step1(S,dt);cb&&cb(S);}}
const eta1=(S,i)=>S.h[i]>EPS?S.h[i]+S.B[i]:NaN;
// ---------- kesit profili ----------
// x km cinsinden; kıyı çizgisi xc'de; derin okyanus, kıta yamacı, şelf, plaj
function profile(o){const{N,L,d0,shelf,beach,xc}=o;const dx=L/N*1000;const B=new Float64Array(N);const xs0=xc-shelf,xs1=xs0-40;
 for(let i=0;i<N;i++){const x=(i+0.5)*L/N;let z;
  if(x<xs1)z=-d0;else if(x<xs0)z=-d0+(d0-150)*(x-xs1)/(xs0-xs1);else if(x<xc-0.0)z=-150+140*(x-xs0)/shelf;else z=-10;
  // plaj: kıyı çizgisine yakın eğim 1:beach
  const zb=(x-xc)*1000/beach;if(x>=xc)z=zb;else if(zb>-10)z=Math.max(z,zb);
  B[i]=z;}
 return{B,dx};}
function source1(o,f){// x km dizisi üzerinde başlangıç yüzey biçimi (deniz tabanı hareketi aynen yüzeye geçer)
 const{N,L,xt}=o;const e=new Float64Array(N);const Wh=f.Wh,dir=o.dir||1;
 for(let i=0;i<N;i++){const x=(i+0.5)*L/N,s=(x-xt)*dir;// s: hendekten kıyıya doğru uzaklık
  const a=f.up*Math.exp(-(((s-0.3*Wh)/(0.2*Wh))**2)),b=f.dn*Math.exp(-(((s-0.78*Wh)/(0.16*Wh))**2));e[i]=a-b;}return e;}
// ---------- 2B harita: doğrusal sığ su denklemleri (C ızgarası, ileri–geri adım) ----------
function sw2(nx,ny,dx,depth){const n=nx*ny;const S={nx,ny,dx,d:Float32Array.from(depth),e:new Float32Array(n),u:new Float32Array((nx+1)*ny),v:new Float32Array(nx*(ny+1)),t:0,emax:new Float32Array(n),arr:new Float32Array(n).fill(-1),thr:0.01};
 // yüz derinlikleri (kara yüzü = 0)
 S.du=new Float32Array((nx+1)*ny);S.dv=new Float32Array(nx*(ny+1));
 for(let j=0;j<ny;j++)for(let i=1;i<nx;i++){const a=S.d[j*nx+i-1],b=S.d[j*nx+i];S.du[j*(nx+1)+i]=a>0&&b>0?0.5*(a+b):0;}
 for(let j=1;j<ny;j++)for(let i=0;i<nx;i++){const a=S.d[(j-1)*nx+i],b=S.d[j*nx+i];S.dv[j*nx+i]=a>0&&b>0?0.5*(a+b):0;}
 // açık sınırlar: kenar yüzleri için derinlik
 for(let j=0;j<ny;j++){S.du[j*(nx+1)]=S.d[j*nx]>0?S.d[j*nx]:0;S.du[j*(nx+1)+nx]=S.d[j*nx+nx-1]>0?S.d[j*nx+nx-1]:0;}
 for(let i=0;i<nx;i++){S.dv[i]=S.d[i]>0?S.d[i]:0;S.dv[ny*nx+i]=S.d[(ny-1)*nx+i]>0?S.d[(ny-1)*nx+i]:0;}
 let m=1;for(const v of S.d)if(v>m)m=v;S.cmax=Math.sqrt(G*m);S.dtmax=0.7*dx/(S.cmax*Math.SQRT2);return S;}
function step2(S,dt){const{nx,ny,dx,e,u,v,du,dv}=S,k=G*dt/dx;const fr=S.fr||0;
 for(let j=0;j<ny;j++){const r=j*(nx+1),c=j*nx;for(let i=1;i<nx;i++){if(du[r+i]>0){u[r+i]-=k*(e[c+i]-e[c+i-1]);if(fr)u[r+i]/=1+dt*fr/du[r+i];}}
  // açık sınır (dışarı yayılan dalga): u = ±√(g/h) η
  if(du[r]>0)u[r]=-Math.sqrt(G/du[r])*e[c];if(du[r+nx]>0)u[r+nx]=Math.sqrt(G/du[r+nx])*e[c+nx-1];}
 for(let j=1;j<ny;j++){const c=j*nx;for(let i=0;i<nx;i++)if(dv[c+i]>0){v[c+i]-=k*(e[c+i]-e[c+i-nx]);if(fr)v[c+i]/=1+dt*fr/dv[c+i];}}
 for(let i=0;i<nx;i++){if(dv[i]>0)v[i]=-Math.sqrt(G/dv[i])*e[i];const t=ny*nx+i;if(dv[t]>0)v[t]=Math.sqrt(G/dv[t])*e[(ny-1)*nx+i];}
 const kk=dt/dx;
 for(let j=0;j<ny;j++){const r=j*(nx+1),c=j*nx;for(let i=0;i<nx;i++){const p=c+i;if(S.d[p]<=0)continue;
  e[p]-=kk*(du[r+i+1]*u[r+i+1]-du[r+i]*u[r+i]+dv[p+nx]*v[p+nx]-dv[p]*v[p]);const a=Math.abs(e[p]);if(a>S.emax[p])S.emax[p]=a;if(S.arr[p]<0&&a>S.thr)S.arr[p]=S.t+dt;}}
 S.t+=dt;}
// ---------- 2B havza: kurgusal okyanus (2400 × 1600 km) ----------
const coastA=y=>260+50*Math.sin(y/260)+30*Math.sin(y/97+1),coastB=y=>2150+60*Math.sin(y/330+2);
function mapGrid(){const nx=240,ny=160,dk=10,d=new Float32Array(nx*ny),z=new Float32Array(nx*ny);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const X=(i+0.5)*dk,Y=(j+0.5)*dk;let h;const sa=X-coastA(Y),sb=coastB(Y)-X;
  // A kıyısı: sahanlık, yamaç, hendek
  if(sa<50)h=30+170*sa/50;else if(sa<110)h=200+4300*(sa-50)/60;else h=4800+2200*Math.exp(-(((sa-190)/25)**2))-300*Math.exp(-(((sa-130)/20)**2));
  if(sa>=110&&sa<160)h=Math.min(h,4500+300*(sa-110)/50);
  // okyanus ortası sırtı
  h-=2300*Math.exp(-(((X-1500-80*Math.sin(Y/300))/110)**2));
  // B kıyısı: geniş sahanlık
  if(sb<120)h=Math.min(h,30+170*sb/120);else if(sb<220)h=Math.min(h,200+4300*(sb-120)/100);
  // ada ve deniz dağları
  const ra=Math.hypot(X-1050,Y-700);if(ra<120)h=Math.min(h,ra<35?-(35-ra)*12:ra<70?20+180*(ra-35)/35:200+(h-200)*Math.min(1,(ra-70)/50));
  for(const[x0,y0,r0,top]of[[1230,1020,45,350],[1330,1160,35,600],[890,420,40,900]]){const r=Math.hypot(X-x0,Y-y0);h=Math.min(h,top+(h-top)*Math.min(1,(r/r0)**2));}
  h+=60*Math.sin(X/37+Y/53)+40*Math.sin(X/71-Y/29);
  if(sa<0||sb<0)h=-Math.max(5,(sa<0?-sa:-sb)*4);
  z[j*nx+i]=-h;d[j*nx+i]=h>0?Math.max(h,30):0;}
 return{nx,ny,dk,d,z};}
function trenchX(y){return coastA(y)+190;}
function mapSource(M,f,y0){const{nx,ny,dk,d}=M,e=new Float32Array(nx*ny);const Wh=f.Wh,L=f.L;
 for(let j=0;j<ny;j++){const Y=(j+0.5)*dk,u=(Y-y0)/(L/2);if(Math.abs(u)>=1)continue;const tp=(1-u**4)**2;
  for(let i=0;i<nx;i++){const p=j*nx+i;if(d[p]<=0)continue;const s=trenchX(Y)-(i+0.5)*dk;
   e[p]=tp*(f.up*Math.exp(-(((s-0.3*Wh)/(0.2*Wh))**2))-f.dn*Math.exp(-(((s-0.78*Wh)/(0.16*Wh))**2)));}}return e;}
const STATIONS=[{n:'Güney liman',X:null,Y:1150,side:'A'},{n:'Kuzey liman',X:null,Y:420,side:'A'},{n:'Şamandıra',X:640,Y:800},{n:'Ada',X:1005,Y:700},{n:'Karşı kıyı',X:null,Y:800,side:'B'}];
function stationCells(M){return STATIONS.map(s=>{const j=Math.min(M.ny-1,Math.floor(s.Y/M.dk));let i;
 if(s.side==='A'){i=0;while(i<M.nx&&M.d[j*M.nx+i]<=0)i++;i+=1;}else if(s.side==='B'){i=M.nx-1;while(i>0&&M.d[j*M.nx+i]<=0)i--;i-=1;}else i=Math.floor(s.X/M.dk);
 return{...s,i,j,p:j*M.nx+i,X:(i+0.5)*M.dk};});}
// ---------- yardımcılar ----------
function travelTime(d,ds){// derinlik dizisi boyunca ∫ ds / √(g h)
 let t=0;for(const h of d)t+=ds/Math.sqrt(G*Math.max(h,1));return t;}
function J0(x){if(x<8){let s=0,t=1;for(let k=0;k<80;k++){if(k>0)t*=-(x*x/4)/(k*k);s+=t;if(Math.abs(t)<1e-17)break;}return s;}const z=8/x,y=z*z,xx=x-0.785398164;const p=1+y*(-0.1098628627e-2+y*(0.2734510407e-4+y*(-0.2073370639e-5+y*0.2093887211e-6)));const q=-0.1562499995e-1+y*(0.1430488765e-3+y*(-0.6911147651e-5+y*(0.7621095161e-6-y*0.934935152e-7)));return Math.sqrt(0.636619772/x)*(Math.cos(xx)*p-z*Math.sin(xx)*q);}
// Gauss kabarmasının 2B doğrusal dalga denklemindeki tam çözümü: η(r,t) = ∫ k F(k) J0(kr) cos(ckt) dk
function hankelGauss(r,t,w,c){const km=12/w,n=1500;let s=0;for(let i=0;i<=n;i++){const k=i/n*km,wt=(i===0||i===n)?0.5:1;s+=wt*k*(w*w/2)*Math.exp(-k*k*w*w/4)*J0(k*r)*Math.cos(c*k*t);}return s*km/n;}
function dispC(lam,h){const k=2*Math.PI/lam;return Math.sqrt(G/k*Math.tanh(k*h));}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---------- testler ----------
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1 hız: düz 4000 m okyanusta dalga tepesinin hızı
 {const N=1500,dx=400,S=sw1(new Array(N).fill(-4000),dx);S.left='wall';for(let i=0;i<N;i++){const x=(i+0.5)*dx;S.h[i]=4000+0.5*Math.exp(-(((x-60e3)/10e3)**2));}
  const peak=()=>{let m=-1,k=0;for(let i=0;i<N;i++){if(i*dx<70e3)continue;if(S.h[i]>m){m=S.h[i];k=i;}}// parabolik tepe
   const a=S.h[k-1],b=S.h[k],c=S.h[k+1];return((k+0.5)+0.5*(a-c)/(a-2*b+c))*dx;};
  run1(S,600);const x1=peak();run1(S,1800);const x2=peak();const c=(x2-x1)/1200;
  push(['Tsunami hızı','düz okyanus, derinlik 4000 m, genlik 0,5 m','tepenin 1200 s’de aldığı yoldan hız (m/s) · km/sa',f(c,1)+' · '+f(c*3.6,0),'√(gh) = '+f(Math.sqrt(G*4000),1)+' m/s · '+f(Math.sqrt(G*4000)*3.6,0)+' km/sa']);}
 await tick();
 // 2 dengede göl ve kütle korunumu (ıslanma–kuruma)
 {const o={N:800,L:40,d0:500,shelf:15,beach:30,xc:35};const{B,dx}=profile(o);const S=sw1(B,dx);S.left='wall';for(let i=0;i<S.N;i++)S.h[i]=Math.max(0,-B[i]);
  run1(S,600);let um=0;for(let i=0;i<S.N;i++)if(S.h[i]>EPS)um=Math.max(um,Math.abs(S.q[i]/S.h[i]));
  const S2=sw1(B,dx);S2.left='wall';for(let i=0;i<S2.N;i++){const x=(i+0.5)*dx;S2.h[i]=Math.max(0,-B[i]+3*Math.exp(-(((x-15e3)/2e3)**2))*(B[i]<-50?1:0));}
  let m0=0;for(const h of S2.h)m0+=h;run1(S2,900);let m1=0;for(const h of S2.h)m1+=h;
  push(['Dengede deniz ve kütle','plajlı profil, durgun su 600 s; 3 m’lik dalga kıyıya vurup geri çekiliyor (duvarlı kutu)','en büyük hız (m/s) · kütledeki göreli değişim',f(um*1e13,1)+' × 10⁻¹³ · '+f(Math.abs(m1-m0)/m0*1e15,1)+' × 10⁻¹⁵','0 (iyi dengelenmiş şema) · 0']);}
 await tick();
 // 3 baraj yıkılması (Ritter 1892)
 {const N=2000,dx=0.5,S=sw1(new Array(N).fill(0),dx);S.left='wall';for(let i=0;i<N;i++){const x=(i+0.5)*dx-500;S.h[i]=x<0?10:0;}
  run1(S,20,0.4);const hx=x=>{const k=(x+500)/dx-0.5,i=Math.floor(k),w=k-i;return S.h[i]*(1-w)+S.h[i+1]*w;};
  const c0=Math.sqrt(G*10),ri=xt=>(2*c0-xt)**2/(9*G);
  push(['Kuru zemine baraj yıkılması','h₀ = 10 m, t = 20 s (Ritter 1892)','x/t = 0 ve 10 m/s’deki derinlik (m)',f(hx(0),3)+' · '+f(hx(200),3),'Ritter: '+f(ri(0),3)+' · '+f(ri(10),3)]);}
 await tick();
 // 4 Green yasası
 {const dx=250,N=4000,B=new Array(N);for(let i=0;i<N;i++){const x=(i+0.5)*dx;B[i]=x<200e3?-4000:x<800e3?-4000*Math.pow(250/4000,(x-200e3)/600e3):-250;}
  const S=sw1(B,dx);S.left='wall';for(let i=0;i<N;i++){const x=(i+0.5)*dx;S.h[i]=-B[i]+0.05*Math.exp(-(((x-100e3)/40e3)**2));}
  const marks=[2000,1000,500,250];const at={};
  run1(S,12000,0.45,s=>{let m=0,k=0;for(let i=0;i<N;i++){const e=s.h[i]+s.B[i];if(e>m){m=e;k=i;}}const d=-s.B[k];for(const D of marks)if(at[D]==null&&d<=D*1.0001)at[D]=m;});
  const A0=0.025;push(['Green yasası (sığlaşma)','genliği 2,5 cm’lik dalga; derinlik 600 km boyunca 4000 m’den 250 m’ye azalıyor','genlik artışı: 2000 · 1000 · 500 · 250 m derinlikte',marks.map(D=>f(at[D]/A0,2)).join(' · '),'(4000/h)^¼ = '+marks.map(D=>f(Math.pow(4000/D,0.25),2)).join(' · ')]);}
 await tick();
 // 5 tek dalga tırmanması (Synolakis 1987)
 {const d=1,H=0.02,cot=19.85,dx=0.025;const L0=40,X1=cot*d;const N=Math.round((L0+X1+2)/dx);const B=new Array(N);for(let i=0;i<N;i++){const x=(i+0.5)*dx;B[i]=x<L0?-d:-d+(x-L0)/cot;}
  const S=sw1(B,dx);S.left='open';const gm=Math.sqrt(3*H/(4*d)),X0=L0-Math.acosh(Math.sqrt(1/0.05))/gm;
  for(let i=0;i<N;i++){const x=(i+0.5)*dx;const e=x<L0?H/Math.cosh(gm*(x-X0))**2:0;S.h[i]=Math.max(0,-B[i]+e);S.q[i]=S.h[i]*Math.sqrt(G/d)*e;}
  let R=0;run1(S,30,0.4,s=>{for(let i=N-1;i>=0;i--)if(s.h[i]>1e-4){const z=s.B[i]+s.h[i];if(z>R)R=z;break;}});
  const Rs=2.831*Math.sqrt(cot)*Math.pow(H/d,1.25);
  push(['Tek dalganın kıyıya tırmanması','H/d = 0,02, plaj eğimi 1:19,85 (Synolakis 1987)','en büyük tırmanma yüksekliği R/d',f(R/d,4),'2,831 √(cot β) (H/d)^1,25 = '+f(Rs,4)]);}
 await tick();
 // 6 2B: dairesel yayılma, Hankel dönüşümüyle bulunan tam çözümle karşılaştırma
 {const dx=5000,nx=261,ny=261,c0=130,w=40e3,S=sw2(nx,ny,dx,new Array(nx*ny).fill(4000));const c=Math.sqrt(G*4000);
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const r=Math.hypot(i-c0,j-c0)*dx;S.e[j*nx+i]=Math.exp(-((r/w)**2));}
  const pk=()=>{let m=0,k=0;for(let i=c0;i<nx;i++){const v=S.e[c0*nx+i];if(v>m){m=v;k=i;}}return[(k-c0)*dx,m];};const dt=S.dtmax;
  const ex=t=>{let m=0;for(let r=c*t-80e3;r<c*t+80e3;r+=1000){const v=hankelGauss(r,t,w,c);if(v>m)m=v;}return m;};
  while(S.t<1500-1e-9)step2(S,Math.min(dt,1500-S.t));const[r1,a1]=pk();while(S.t<3000-1e-9)step2(S,Math.min(dt,3000-S.t));const[r2,a2]=pk();
  push(['İki boyutlu yayılma','4000 m düz okyanus, 40 km genişliğinde dairesel kabarma (1 m); t = 1500 ve 3000 s','cephe hızı (m/s) · tepe genliği (cm) iki anda',f((r2-r1)/1500,0)+' · '+f(a1*100,2)+' · '+f(a2*100,2),f(c,0)+' · tam çözüm '+f(ex(1500)*100,2)+' · '+f(ex(3000)*100,2)]);}
 await tick();
 // 7 neden sığ su? dağılma bağıntısı
 {const r1=dispC(200e3,4000)/Math.sqrt(G*4000),r2=dispC(100,4000)/Math.sqrt(G*4000);
  push(['Sığ su yaklaşımı','dalga boyu 200 km ve 100 m, derinlik 4000 m','tam hız / √(gh): ω² = gk tanh(kh)',f(r1,4)+' · '+f(r2,3),'≈ 1 (tsunami) · ≪ 1 (rüzgâr dalgası)']);}
 return rows;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={coastA,coastB,mapGrid,trenchX,mapSource,STATIONS,stationCells,hankelGauss,G,EPS,faultFromMw,sw1,step1,run1,cfl1,eta1,profile,source1,sw2,step2,travelTime,dispC,runTests,mulberry};
