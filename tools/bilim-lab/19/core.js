/*CORE-START*/
// ---------- Bilim Lab 19 · Kara delik ışın izleme: çekirdek ----------
// Birimler: G = c = M = 1 (uzunluk ve zaman GM/c² ve GM/c³ cinsinden). Schwarzschild uzay-zamanı.
const BC=3*Math.sqrt(3),RPH=3,RISCO=6;
const SI={c:299792458,GMsun:1.32712440018e20,pc:3.0856775814913673e16,uas:Math.PI/180/3600/1e6,as:Math.PI/180/3600};
const MGEO_SUN=SI.GMsun/SI.c/SI.c;// 1476,6 m
// --- foton: u = 1/r, d²u/dφ² = 3u² − u (Schwarzschild, M = 1) ---
// gözlemci r_o'da durağan; b = L/E = r_o sinθ / √(1 − 2/r_o). r_o = ∞ için u0 = 0, u'0 = 1/b
function photonStart(b,ro){const u0=isFinite(ro)?1/ro:0;const q=1/(b*b)-u0*u0*(1-2*u0);return[u0,Math.sqrt(Math.max(0,q))];}
// tek ışın: kaçış (fate 1), yakalanma (2) ya da φmax'ta hâlâ dolanıyor (3)
function tracePhoton(b,ro,h,pmax,cb){h=h||1e-3;pmax=pmax||12*Math.PI;let[u,v]=photonStart(b,ro),p=0;
 while(p<pmax){const k1u=v,k1v=3*u*u-u,u2=u+h/2*k1u,k2u=v+h/2*k1v,k2v=3*u2*u2-u2,u3=u+h/2*k2u,k3u=v+h/2*k2v,k3v=3*u3*u3-u3,u4=u+h*k3u,k4u=v+h*k3v,k4v=3*u4*u4-u4;
  const un=u+h/6*(k1u+2*k2u+2*k3u+k4u),vn=v+h/6*(k1v+2*k2v+2*k3v+k4v);
  if(un<0&&vn<0){return{fate:1,end:p+u/(u-un)*h,v:vn};}
  if(un>=0.5){return{fate:2,end:p+(0.5-u)/(un-u)*h};}
  u=un;v=vn;p+=h;cb&&cb(p,u,v);}
 return{fate:3,end:pmax};}
// sonsuzdan gelen ışının sapma açısı (rad): δ = φ_kaçış − π
function deflection(b,h){const t=tracePhoton(b,Infinity,h||Math.min(1e-3,0.2/b));return t.fate===1?t.end-Math.PI:NaN;}
// aynı açı, bağımsız yöntem: δ = 2∫₀^{u_t} du / √(1/b² − u² + 2u³) − π, u = u_t(1 − t²) dönüşümüyle tekilliksiz
function deflectionIntegral(b,n){n=n||20000;const P=u=>1/(b*b)-u*u+2*u*u*u;let lo=0,hi=1/3;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(P(m)>0)lo=m;else hi=m;}const ut=lo,dP=-2*ut+6*ut*ut;
 const f=t=>{if(t<1e-7)return 2*ut/Math.sqrt(-dP*ut);const u=ut*(1-t*t);return 2*ut*t/Math.sqrt(Math.max(1e-300,P(u)));};let s=f(0)+f(1);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(i/n);return 2*s/(3*n)-Math.PI;}
// kritik etki parametresi: yakalanma sınırı (ikiye bölme)
function criticalB(){let lo=4.5,hi=6;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(tracePhoton(m,Infinity,2e-3,40).fate===1)hi=m;else lo=m;}return(lo+hi)/2;}
// --- ışın tablosu: b ızgarası b_c çevresinde sık (asinh), φ ızgarası 0..3π ---
function buildTable(ro,o){o=o||{};const NB=o.NB||1200,NP=o.NP||720,PMAX=3*Math.PI,W=0.02,bmin=0.05,bmax=o.bmax||Math.min(70,isFinite(ro)?0.98*ro/Math.sqrt(1-2/ro):70);
 const x0=Math.asinh((bmin-BC)/W),x1=Math.asinh((bmax-BC)/W),dx=(x1-x0)/(NB-1),dp=PMAX/NP,sub=4,h=dp/sub;
 const U=new Float32Array(NB*(NP+1)),END=new Float32Array(NB),FATE=new Int8Array(NB),B=new Float64Array(NB);
 for(let i=0;i<NB;i++){const b=BC+W*Math.sinh(x0+i*dx);B[i]=b;let[u,v]=photonStart(b,ro);const off=i*(NP+1);U[off]=u;let fate=3,end=PMAX,j=1;
  outer:for(;j<=NP;j++){for(let s=0;s<sub;s++){const k1u=v,k1v=3*u*u-u,u2=u+h/2*k1u,k2u=v+h/2*k1v,k2v=3*u2*u2-u2,u3=u+h/2*k2u,k3u=v+h/2*k2v,k3v=3*u3*u3-u3,u4=u+h*k3u,k4u=v+h*k3v,k4v=3*u4*u4-u4;
    const un=u+h/6*(k1u+2*k2u+2*k3u+k4u),vn=v+h/6*(k1v+2*k2v+2*k3v+k4v),p=(j-1)*dp+s*h;
    if(un<0&&vn<0){fate=1;end=p+u/(u-un)*h;U[off+j]=un;break outer;}
    if(un>=0.5){fate=2;end=p+(0.5-u)/(un-u)*h;U[off+j]=un;break outer;}u=un;v=vn;}U[off+j]=u;}
  for(j=j+1;j<=NP;j++)U[off+j]=fate===1?-1:1;FATE[i]=fate;END[i]=end;}
 return{NB,NP,PMAX,W,x0,dx,dp,U,END,FATE,B,ro,bmax};}
// tablodan u(b, φ); geçersizse NaN
function tabU(T,b,p){let x=(Math.asinh((b-BC)/T.W)-T.x0)/T.dx;if(x<0)x=0;if(x>T.NB-1.001)x=T.NB-1.001;const i=x|0,f=x-i,ir=f<0.5?i:i+1;
 if(p>=T.END[ir])return NaN;const y=p/T.dp,j=y|0,g=y-j,o1=i*(T.NP+1)+j,o2=o1+T.NP+1;
 const a=T.U[o1]+(T.U[o1+1]-T.U[o1])*g,c=T.U[o2]+(T.U[o2+1]-T.U[o2])*g;
 if(p>=T.END[i])return c;if(p>=T.END[i+1])return a;return a+(c-a)*f;}
function tabEnd(T,b){let x=(Math.asinh((b-BC)/T.W)-T.x0)/T.dx;if(x<0)x=0;if(x>T.NB-1.001)x=T.NB-1.001;const i=x|0,f=x-i,ir=f<0.5?i:i+1;
 const fate=T.FATE[ir];let end=T.END[ir];if(fate===1&&T.FATE[i]===1&&T.FATE[i+1]===1)end=T.END[i]+(T.END[i+1]-T.END[i])*f;return[fate,end];}
// --- bir piksel: kamera eğimi i, ekran konumu (X, Y) [M]; gözlemci r_o ---
// dünya ekseni: disk normali z. ô = (sin i, 0, cos i), ekran sağı ê_x = (0,1,0), ekran yukarısı ê_y = (−cos i, 0, sin i)
function pixelRay(X,Y,ro){const rho=Math.hypot(X,Y);if(!isFinite(ro))return{b:rho,th:0,psi:Math.atan2(Y,X)};const th=Math.atan(rho/ro);return{b:ro*Math.sin(th)/Math.sqrt(1-2/ro),th,psi:Math.atan2(Y,X)};}
function geo(T,X,Y,P,out){// P: {inc, ro, rin, rout, flat}
 const si=Math.sin(P.inc),ci=Math.cos(P.inc),ro=P.ro,fin=isFinite(ro),rho=Math.hypot(X,Y),th=fin?Math.atan(rho/ro):0,b=fin?ro*Math.sin(th)/Math.sqrt(1-2/ro):rho;
 const cp=rho>0?X/rho:1,sp=rho>0?Y/rho:0,ebx=-ci*sp,eby=cp,ebz=si*sp;// ê_b
 let p0=Math.atan2(-ci,si*sp);p0=((p0%Math.PI)+Math.PI)%Math.PI;if(p0<1e-9)p0+=Math.PI;
 out.type=0;let fate,end,bf=0,i=0,f=0,o1=0,e0=0,e1=0;const NP1=T?T.NP+1:0;
 if(P.flat){bf=fin?ro*Math.sin(th):b;if(bf<2){fate=2;end=Math.asin(bf/2)-th;}else{fate=1;end=Math.PI-th;}}
 else{let x=(Math.asinh((b-BC)/T.W)-T.x0)/T.dx;if(x<0)x=0;if(x>T.NB-1.001)x=T.NB-1.001;i=x|0;f=x-i;const ir=f<0.5?i:i+1;fate=T.FATE[ir];end=T.END[ir];e0=T.END[i];e1=T.END[i+1];
  if(fate===1&&T.FATE[i]===1&&T.FATE[i+1]===1)end=e0+(e1-e0)*f;o1=i*NP1;}
 const rout=P.rout,rin=P.rin;
 if(rout>rin)for(let k=0;k<3;k++){const p=p0+k*Math.PI;if(p>=end)break;let u;
  if(P.flat)u=Math.sin(p+th)/bf;
  else{const y=p/T.dp,j=y|0,g=y-j,U=T.U,a=U[o1+j]+(U[o1+j+1]-U[o1+j])*g,c=U[o1+NP1+j]+(U[o1+NP1+j+1]-U[o1+NP1+j])*g;u=p>=e0?c:p>=e1?a:a+(c-a)*f;}
  if(!(u>0))break;const r=1/u;
  if(r>=rin&&r<=rout){const cx=Math.cos(p),sx=Math.sin(p),px=r*(cx*si+sx*ebx),py=r*sx*eby;
   out.type=1;out.r=r;out.az=Math.atan2(py,px);out.k=k;
   const lam=-b*si*cp,so=fin?Math.sqrt(1-2/ro):1;// λ = L_z / E
   out.g=P.flat?1:Math.sqrt(1-3/r)/(so*(1-Math.pow(r,-1.5)*lam));out.gg=P.flat?1:Math.sqrt(1-2/r)/so;return out;}}
 if(fate===1){const c=Math.cos(end),s=Math.sin(end);out.type=2;out.dx=c*si+s*ebx;out.dy=s*eby;out.dz=c*ci+s*ebz;}
 return out;}
// --- disk: Page ve Thorne (1974) akısı, Schwarzschild ---
// F(r) = (3Ṁ/8π) r^−5/2 /(r − 3) · ∫_{r_in}^r ½ x^−1/2 (1 − 6/x)/(1 − 3/x) dx   (M = 1)
function ptFlux(rin,rout,n){n=n||600;const R=new Float64Array(n),F=new Float64Array(n);let I=0,xp=rin;const fi=x=>0.5*Math.pow(x,-0.5)*(1-6/x)/(1-3/x);
 for(let i=0;i<n;i++){const r=rin+(rout-rin)*i/(n-1);if(i){const m=24;let s=0;const hh=(r-xp)/m;for(let k=0;k<m;k++){const a=xp+k*hh;s+=hh/6*(fi(a)+4*fi(a+hh/2)+fi(a+hh));}I+=s;}xp=r;R[i]=r;F[i]=3/(8*Math.PI)*Math.pow(r,-2.5)/(r-3)*I;}
 let fm=0,rm=rin;for(let i=0;i<n;i++)if(F[i]>fm){fm=F[i];rm=R[i];}return{R,F,fmax:fm,rmax:rm,rin,rout,n};}
// Page–Thorne kapalı biçimi, a = 0, r_in = 6M (integral analitik: √r − √6 + (√3/2) ln[(√r + √3)(√6 − √3)/((√r − √3)(√6 + √3))])
function ptClosed(r){const s=Math.sqrt(r),s3=Math.sqrt(3),s6=Math.sqrt(6);return 3/(8*Math.PI)/((r-3)*Math.pow(r,2.5))*(s-s6+s3/2*Math.log((s+s3)*(s6-s3)/((s-s3)*(s6+s3))));}
function ptPeak(){let a=6.5,b=30;for(let i=0;i<200;i++){const m1=a+(b-a)*0.382,m2=a+(b-a)*0.618;if(ptClosed(m1)>ptClosed(m2))b=m2;else a=m1;}return(a+b)/2;}
function ptAt(D,r){if(r<=D.rin||r>=D.rout)return 0;const x=(r-D.rin)/(D.rout-D.rin)*(D.n-1),i=x|0,f=x-i;return D.F[i]+(D.F[Math.min(D.n-1,i+1)]-D.F[i])*f;}
// --- dairesel yörüngeler ve parçacıklar ---
const circE=r=>(1-2/r)/Math.sqrt(1-3/r),circL=r=>Math.sqrt(r)/Math.sqrt(1-3/r);
function iscoNumeric(){let a=3.5,b=30;const f=r=>r*r/(r-3);for(let i=0;i<200;i++){const m1=a+(b-a)*0.382,m2=a+(b-a)*0.618;if(f(m1)<f(m2))b=m2;else a=m1;}return(a+b)/2;}
function photonSphereNumeric(){let a=2.2,b=10;const f=r=>-(1-2/r)/(r*r);for(let i=0;i<200;i++){const m1=a+(b-a)*0.382,m2=a+(b-a)*0.618;if(f(m1)<f(m2))b=m2;else a=m1;}return(a+b)/2;}
// kütleli parçacık: u'' = 1/L² − u + 3u² (gr = false: Newton, 3u² terimi yok)
function traceMassive(L,u0,v0,h,pmax,cb,gr){gr=gr!==false;const A=1/(L*L),f=u=>A-u+(gr?3*u*u:0);let u=u0,v=v0,p=0;
 while(p<pmax){const k1u=v,k1v=f(u),k2u=v+h/2*k1v,k2v=f(u+h/2*k1u),k3u=v+h/2*k2v,k3v=f(u+h/2*k2u),k4u=v+h*k3v,k4v=f(u+h*k3u);
  const un=u+h/6*(k1u+2*k2u+2*k3u+k4u),vn=v+h/6*(k1v+2*k2v+2*k3v+k4v);
  if(cb&&cb(p+h,un,vn,u,v)===false)return{fate:0,end:p+h};
  if(un>=0.5)return{fate:2,end:p+(0.5-u)/(un-u)*h};if(un<=0)return{fate:1,end:p};u=un;v=vn;p+=h;}return{fate:3,end:pmax};}
// iki dönüm noktasından (r_a, r_p) açısal momentum: L² = 2(u_a − u_p) / [(1 − 2u_a)u_a² − (1 − 2u_p)u_p²]
function LfromTurning(ra,rp,gr){const ua=1/ra,up=1/rp;if(gr===false)return Math.sqrt(2/(ua+up));return Math.sqrt(2*(ua-up)/((1-2*ua)*ua*ua-(1-2*up)*up*up));}
// apoapsisten başlayıp bir sonraki apoapsise kadar: fazladan dönme (rad)
function precession(ra,rp,gr,h){const L=LfromTurning(ra,rp,gr);let prev=null,ret=NaN,seen=false;h=h||2*Math.PI/20000;
 traceMassive(L,1/ra,0,h,6*Math.PI,(p,u,v,uo,vo)=>{if(vo>0&&v<=0)seen=true;if(seen&&vo<0&&v>=0){ret=p-h+(-vo)/(v-vo)*h;return false;}},gr);return ret-2*Math.PI;}
// --- gölge açısal çapı: 2√27 GM/(c² D) ---
function shadowUas(Msun,Dpc){return 2*BC*SI.GMsun*Msun/(SI.c*SI.c)/(Dpc*SI.pc)/SI.uas;}
function thetaG(Msun,Dpc){return SI.GMsun*Msun/(SI.c*SI.c)/(Dpc*SI.pc)/SI.uas;}
// --- kara cisim rengi: Planck × CIE 1931 (Wyman, Sloan ve Shirley 2013 çok-loblu yaklaşımı) → doğrusal sRGB ---
function cie(l){const g=(x,m,s1,s2)=>Math.exp(-0.5*Math.pow((x-m)/(x<m?s1:s2),2));
 return[1.056*g(l,599.8,37.9,31)+0.362*g(l,442,16,26.7)-0.065*g(l,501.1,20.4,26.2),0.821*g(l,568.8,46.9,40.5)+0.286*g(l,530.9,16.3,31.1),1.217*g(l,437,11.8,36)+0.681*g(l,459,26,13.8)];}
function bbRGB(T){let X=0,Y=0,Z=0;for(let l=380;l<=780;l+=5){const lm=l*1e-9,B=1/(Math.pow(lm,5)*(Math.exp(1.438777e-2/(lm*T))-1)),c=cie(l);X+=B*c[0];Y+=B*c[1];Z+=B*c[2];}
 let r=3.2406*X-1.5372*Y-0.4986*Z,g=-0.9689*X+1.8758*Y+0.0415*Z,b=0.0557*X-0.204*Y+1.057*Z;r=Math.max(0,r);g=Math.max(0,g);b=Math.max(0,b);const m=Math.max(r,g,b);return[r/m,g/m,b/m];}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const bc=criticalB();push(['Kritik etki parametresi','yakalanma sınırı, ikiye bölme','b_c (M)',f(bc,5),f(BC,5)+' (3√3)']);
 push(['Foton küresi','V = (1 − 2/r)/r² en büyüğü','r (M)',f(photonSphereNumeric(),5),'3,00000']);
 await tick();
 {const ok=[];for(const b of[100,1000]){const d=deflection(b,2e-3),w=4/b+15*Math.PI/4/(b*b);ok.push(f(d*b/4,5)+' / '+f(w*b/4,5));}
  push(['Zayıf alan sapması','b = 100 ve 1000 M','δ·b / 4M (RK4 / 4/b + 15π/4b²)',ok.join(' · '),'→ 1 (Einstein 1915)']);}
 {const b=6,d1=deflection(b,5e-4),d2=deflectionIntegral(b,40000);push(['Güçlü alan sapması','b = 6 M','δ (°) RK4 / integral',f(d1*180/Math.PI,4)+' / '+f(d2*180/Math.PI,4),'iki yöntem aynı']);}
 {const b=471140,d=deflection(b,1e-3)*180/Math.PI*3600;push(['Güneş kenarında ışık sapması','b = R☉ c²/GM☉ = 4,711·10⁵','açı (″)',f(d,4),'1,7512 (4GM/c²R; Eddington 1919, VLBI ±0,02%)']);}
 await tick();
 {let mx=0;const b=7;const[u0,v0]=photonStart(b,Infinity);tracePhoton(b,Infinity,2e-3,8,(p,u,v)=>{mx=Math.max(mx,Math.abs(v*v+u*u*(1-2*u)-1/(b*b))*b*b);});push(['Integratör korunumu','b = 7 M, 8 rad','|u′² + u²(1 − 2u) − 1/b²|·b²',mx.toExponential(1).replace('.',','),'≈ 0 (< 10⁻⁹)']);}
 {const T=buildTable(50,{NB:600,NP:720});let mx=0;for(const b of[3,5,5.3,6.5,9,15,30]){tracePhoton(b,50,T.dp/4,T.PMAX,(p,u)=>{if(Math.abs(p/T.dp-Math.round(p/T.dp))<1e-6){const ut=tabU(T,b,p);if(isFinite(ut)&&u<0.45&&u>0.02)mx=Math.max(mx,Math.abs(1/ut-1/u)/(1/u));}});}
  push(['Işın tablosu','r_o = 50 M, 7 ışın, 2,2 < r < 50 M','en büyük bağıl r hatası',mx.toExponential(1).replace('.',','),'< 10⁻³ (piksel altı)']);}
 await tick();
 const ri=iscoNumeric();push(['En içteki kararlı yörünge (ISCO)','L² = r²/(r − 3) en küçüğü','r (M) · L (M)',f(ri,5)+' · '+f(circL(ri),4),'6 · √12 = 3,4641']);
 push(['Birikim verimi','1 − E(ISCO)','%',f(100*(1-circE(6)),3),'5,719 (1 − √(8/9))']);
 {const D=ptFlux(6,40,3401);push(['Page–Thorne akısı','r = 10 M ve 20 M','sayısal / kapalı biçim',f(ptAt(D,10)/ptClosed(10),5)+' · '+f(ptAt(D,20)/ptClosed(20),5),'1 (Page ve Thorne 1974, a = 0)']);
  push(['Disk akısının tepesi','r_in = 6 M, 3401 noktalı tablo','r (M)',f(D.rmax,2),f(ptPeak(),2)+' (kapalı biçimin en büyüğü)']);}
 {const T=buildTable(1e6,{NB:500,NP:720}),o={};geo(T,0,7.5,{inc:0,ro:1e6,rin:6,rout:20},o);
  push(['Kütleçekim kırmızıya kayması','tepeden bakış (i = 0), ekranda 7,5 M','g = ν_göz/ν_kay',o.type===1?f(o.g,4)+' (r = '+f(o.r,2)+')':'isabet yok',f(Math.sqrt(1-3/o.r),4)+' (√(1 − 3M/r))']);}
 await tick();
 {const ro=1e4;let lo=150,hi=260;const fe=b=>tracePhoton(b,ro,2e-3,8).end;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(fe(m)>Math.PI)lo=m;else hi=m;}const b=(lo+hi)/2,th=Math.asin(b*Math.sqrt(1-2/ro)/ro);
  let t2=0.02;for(let i=0;i<50;i++)t2=Math.sqrt((4+15*Math.PI/4/(ro*t2))/ro);push(['Einstein halkası','gözlemci 10⁴ M, kaynak tam arkada, sonsuzda','açısal yarıçap (rad)',f(th,5),f(t2,5)+' (√(4M/r_o), 2. derece düzeltmeli)']);}
 {const a=5.7909e10/MGEO_SUN,e=0.20563,ra=a*(1+e),rp=a*(1-e);const dg=precession(ra,rp,true),dn=precession(ra,rp,false),pre=(dg-dn)*180/Math.PI*3600*36525/87.969;
  push(['Merkür’ün günberi kayması','a = 0,3871 AU, e = 0,2056, RK4 − Newton','″ / yüzyıl',f(pre,2),'42,98 (6πGM/c²a(1 − e²))']);}
 {const m=shadowUas(6.5e9,16.8e6);push(['M87* gölgesi','M = 6,5·10⁹ M☉, D = 16,8 Mpc','2√27 GM/c²D (µas)',f(m,1),'EHT halka 42 ± 3 µas (2019)']);
  const s=shadowUas(4.297e6,8277);push(['Sgr A* gölgesi','M = 4,297·10⁶ M☉, D = 8277 pc (GRAVITY 2022)','2√27 GM/c²D (µas)',f(s,1),'EHT gölge 48,7 ± 7,0; halka 51,8 ± 2,3 µas (2022)']);}
 return rows;}
if(typeof module!=='undefined')module.exports={BC,RPH,RISCO,SI,MGEO_SUN,photonStart,tracePhoton,deflection,deflectionIntegral,criticalB,buildTable,tabU,tabEnd,pixelRay,geo,ptFlux,ptClosed,ptPeak,ptAt,circE,circL,iscoNumeric,photonSphereNumeric,traceMassive,LfromTurning,precession,shadowUas,thetaG,bbRGB,runTests};
/*CORE-END*/
