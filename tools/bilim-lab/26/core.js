/*CORE-START*/
// ---------- Bilim Lab 26 · Okyanus akıntıları ve gelgitler: çekirdek ----------
// Dört model: (1) gelgit kuvveti, denge gelgiti, harmonik tahmin, körfez rezonansı;
// (2) Stommel (1948) rüzgârla sürülen havza; (3) Stommel (1961) iki kutulu termohalin modeli;
// (4) Jin (1997) yeniden dolma (recharge) salınıcısı.
const G_=6.674e-11,ME=5.9722e24,MM=7.346e22,MS=1.9885e30,RE=6.371e6,DM=3.844e8,DS=1.495978707e11,GRAV=9.81,RHO=1025,OMEGA=7.2921e-5;
const D2R=Math.PI/180;
// ===== 1. GELGİT =====
// Gelgit ivmesi: P noktasındaki çekim − Dünya merkezindeki çekim (tam ifade). Konumlar m, cisim (bx,by).
function tidalAcc(px,py,bx,by,M){const dx=bx-px,dy=by-py,r3=Math.pow(dx*dx+dy*dy,1.5),d3=Math.pow(bx*bx+by*by,1.5);return[G_*M*(dx/r3-bx/d3),G_*M*(dy/r3-by/d3)];}
// Denge gelgiti yüksekliği (m): η = (M/M⊕)(R/d)³ R P₂(cos Z)
const eqAmp=(M,d)=>M/ME*Math.pow(RE/d,3)*RE;
const P2=c=>1.5*c*c-0.5;
// Kesir gün: J2000.0'dan beri (UT ~ TT farkı ihmal)
const J2000=Date.UTC(2000,0,1,12);
const dJ=ms=>(ms-J2000)/864e5;
// Ortalama boylamlar (derece; Meeus): s Ay, h Güneş, p Ay'ın yerberisi, N Ay'ın çıkış düğümü
function astro(ms){const d=dJ(ms);return{d,s:218.3164+13.17639648*d,h:280.4661+0.98564736*d,p:83.3532+0.11140353*d,N:125.0445-0.05295377*d,
 T:180+15*((((ms/36e5)%24)+24)%24),gmst:280.46061837+360.98564736629*d};}
// Ay ve Güneş'in görünür konumu (ana terimlerle): sağ açıklık, dik açıklık (radyan), uzaklık (m)
function bodies(ms){const A=astro(ms),eps=23.4393*D2R;
 const Mm=(A.s-A.p)*D2R,lm=(A.s+6.289*Math.sin(Mm))*D2R,bm=5.128*Math.sin((A.s-A.N)*D2R)*D2R,dm=(385001-20905*Math.cos(Mm))*1e3;
 const Msu=(A.h-282.94)*D2R,ls=(A.h+1.915*Math.sin(Msu))*D2R,ds=(1.00014-0.01671*Math.cos(Msu))*DS;
 const eq=(l,b)=>{const dec=Math.asin(Math.sin(b)*Math.cos(eps)+Math.cos(b)*Math.sin(eps)*Math.sin(l)),ra=Math.atan2(Math.sin(l)*Math.cos(eps)-Math.tan(b)*Math.sin(eps),Math.cos(l));return{ra,dec};};
 return{moon:{...eq(lm,bm),d:dm,lon:lm},sun:{...eq(ls,0),d:ds,lon:ls},gmst:A.gmst*D2R,A};}
// Gözlemcide (enlem φ, boylam λ, radyan) denge gelgiti (m)
function eqTide(ms,phi,lam,useM,useS){const B=bodies(ms);let h=0;
 for(const[b,M,on]of[[B.moon,MM,useM],[B.sun,MS,useS]]){if(!on)continue;const H=B.gmst+lam-b.ra,cz=Math.sin(phi)*Math.sin(b.dec)+Math.cos(phi)*Math.cos(b.dec)*Math.cos(H);h+=eqAmp(M,b.d)*P2(cz);}
 return h;}
// Harmonik bileşenler: hız (°/sa) ve Doodson argümanları (Schureman), düğüm düzeltmeleri f, u
const CON=['M2','S2','N2','K2','K1','O1','P1','M4'];
const SPD={M2:28.9841042,S2:30,N2:28.4397295,K2:30.0821373,K1:15.0410686,O1:13.9430356,P1:14.9589314,M4:57.9682084};
function conArgs(ms){const A=astro(ms),T=A.T,s=A.s,h=A.h,p=A.p,n=A.N*D2R,c=Math.cos,sn=Math.sin;
 const fM2=1.0004-0.0373*c(n)+0.0002*c(2*n),uM2=-2.14*sn(n);
 const fK1=1.006+0.115*c(n)-0.0088*c(2*n)+0.0006*c(3*n),uK1=-8.86*sn(n)+0.68*sn(2*n)-0.07*sn(3*n);
 const fO1=1.0089+0.1871*c(n)-0.0147*c(2*n)+0.0014*c(3*n),uO1=10.8*sn(n)-1.34*sn(2*n)+0.19*sn(3*n);
 const fK2=1.0241+0.2863*c(n)+0.0083*c(2*n)-0.0015*c(3*n),uK2=-17.74*sn(n)+0.68*sn(2*n)-0.04*sn(3*n);
 return{M2:[2*T-2*s+2*h,fM2,uM2],S2:[2*T,1,0],N2:[2*T-3*s+2*h+p,fM2,uM2],K2:[2*T+2*h,fK2,uK2],K1:[T+h-90,fK1,uK1],O1:[T-2*s+h+90,fO1,uO1],P1:[T-h+90,1,0],M4:[4*T-4*s+4*h,fM2*fM2,2*uM2]};}
// Limanlar: [genlik m, Greenwich evresi °] — M2,S2,N2,K2,K1,O1,P1,M4
const PORTS={
 burntcoat:{n:'Burntcoat Head (Fundy Körfezi)',k:[[5.705,125.9],[0.945,180.1],[0.885,95.5],[0.263,183.0],[0.186,219.5],[0.141,196.3],[0.063,221.6],[0.133,171.8]],src:'CHS 2026 tahminlerinden en küçük kareler (bu sayfa)',lat:45.31,lon:-63.81},
 eastport:{n:'Eastport (Fundy ağzı)',k:[[2.648,98.4],[0.415,138.8],[0.542,67.0],[0.116,138.3],[0.155,195.5],[0.118,176.3],[0.051,196.4],[0.058,84.8]],src:'NOAA 8410140',lat:44.90,lon:-66.98},
 anchorage:{n:'Anchorage (Alaska)',k:[[3.505,105.2],[0.977,147.4],[0.597,79.2],[0.271,138.1],[0.671,342.1],[0.371,325.0],[0.176,340.9],[0.271,80.7]],src:'NOAA 9455920',lat:61.24,lon:-149.89},
 boston:{n:'Boston',k:[[1.371,109.2],[0.208,146.2],[0.305,76.7],[0.059,146.1],[0.143,205.6],[0.116,187.1],[0.047,204.8],[0.023,29.0]],src:'NOAA 8443970',lat:42.35,lon:-71.05},
 seattle:{n:'Seattle',k:[[1.063,10.8],[0.268,36.8],[0.214,341.1],[0.079,37.7],[0.834,276.8],[0.459,254.6],[0.257,276.2],[0.021,200.7]],src:'NOAA 9447130',lat:47.60,lon:-122.34},
 honolulu:{n:'Honolulu',k:[[0.171,59.4],[0.056,54.7],[0.033,48.8],[0.016,45.7],[0.149,226.8],[0.081,215.9],[0.045,224.9],[0.001,195.3]],src:'NOAA 1612340',lat:21.30,lon:-157.86},
 pensacola:{n:'Pensacola (Meksika Körfezi)',k:[[0.017,172.1],[0.005,175.9],[0.003,195.9],[0.006,186.2],[0.125,58.2],[0.122,47.9],[0.037,63.8],[0.002,320.0]],src:'NOAA 8729840',lat:30.40,lon:-87.21},
 venedik:{n:'Venedik (Adriyatik)',k:[[0.2322,262.4],[0.138,268.8],[0.039,261.7],[0.0416,265.6],[0.1732,63.2],[0.0533,53.1],[0.055,61.1],[0.002,265.9]],src:'TICON-3 (GESLA-3), 1986–2021',lat:45.42,lon:12.43},
 antalya:{n:'Antalya',k:[[0.0646,240.5],[0.0378,253.0],[0.0109,240.4],[0.0126,251.8],[0.0233,291.1],[0.0155,268.9],[0.0073,293.8],[0.0003,22.2]],src:'TICON-3 (GESLA-3), 1935–1948 kaydı',lat:36.83,lon:30.62},
 iskenderiye:{n:'İskenderiye (Mısır)',k:[[0.074,246.3],[0.0445,258.4],[0.0124,250.3],[0.0135,252.6],[0.0169,276.9],[0.0129,245.4],[0.0063,280.3],[0.0001,311.1]],src:'TICON-3 (GESLA-3), 2009–2016',lat:31.21,lon:29.92},
 varna:{n:'Varna (Karadeniz)',k:[[0.0238,29.7],[0.0132,31.8],[0.0041,32.7],[0.0034,12.8],[0.016,57.8],[0.0093,51.9],[0.008,47.4],[0.0003,331.9]],src:'TICON-3 (GESLA-3), 2015–2020',lat:43.19,lon:27.91}};
function harmonic(k,ms,only){const V=conArgs(ms);let h=0;for(let i=0;i<CON.length;i++){if(only&&!only[CON[i]])continue;const[v,f,u]=V[CON[i]];h+=f*k[i][0]*Math.cos((v+u-k[i][1])*D2R);}return h;}
// Gelgit türü: biçim sayısı F = (K1+O1)/(M2+S2) (Courtier)
const formF=k=>(k[4][0]+k[5][0])/(k[0][0]+k[1][0]);
// Körfez rezonansı: ağızdan zorlanan, ucu kapalı kanal (doğrusal sığ su, doğrusal sürtünme r)
// k² = ω(ω − i r)/(g h);  |η_uç/η_ağız| = 1/|cos kL|;  serbest dönem T₀ = 4L/√(gh)
function cmul(a,b){return[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];}
function csqrt(a){const m=Math.hypot(a[0],a[1]),re=Math.sqrt((m+a[0])/2),im=Math.sign(a[1]||1)*Math.sqrt(Math.max(0,(m-a[0])/2));return[re,im];}
function ccos(a){return[Math.cos(a[0])*Math.cosh(a[1]),-Math.sin(a[0])*Math.sinh(a[1])];}
function bayAmp(L,h,T,r){const w=2*Math.PI/T,k=csqrt([w*w/(GRAV*h),-w*r/(GRAV*h)]),c=ccos([k[0]*L,k[1]*L]);return 1/Math.hypot(c[0],c[1]);}
// kanal boyunca karmaşık genlik: η(x) = cos k(L−x) / cos kL  (x: ağızdan uzaklık)
function bayProfile(L,h,T,r,x){const w=2*Math.PI/T,k=csqrt([w*w/(GRAV*h),-w*r/(GRAV*h)]),c0=ccos([k[0]*L,k[1]*L]),cx=ccos([k[0]*(L-x),k[1]*(L-x)]),dd=c0[0]*c0[0]+c0[1]*c0[1];
 return[(cx[0]*c0[0]+cx[1]*c0[1])/dd,(cx[1]*c0[0]-cx[0]*c0[1])/dd];}
const T0bay=(L,h)=>4*L/Math.sqrt(GRAV*h);
// Sayısal kanal: kaydırılmış ızgara, η(0,t) = A cos ωt, u(L) = 0
function makeChannel(L,h,n){return{L,h,n,dx:L/n,eta:new Float64Array(n),u:new Float64Array(n+1),t:0};}
function stepChannel(C,T,r,A,dt){const n=C.n,dx=C.dx,h=C.h,w=2*Math.PI/T;
 const e0=A*Math.cos(w*(C.t+dt));
 for(let i=1;i<n;i++){C.u[i]=(C.u[i]-dt*GRAV*(C.eta[i]-C.eta[i-1])/dx)/(1+r*dt);}
 C.u[0]=(C.u[0]-dt*GRAV*(C.eta[0]-e0)/(dx/2))/(1+r*dt);C.u[n]=0;
 for(let i=0;i<n;i++)C.eta[i]-=dt*h*(C.u[i+1]-C.u[i])/dx;C.t+=dt;}
function channelAmp(L,h,T,r){const C=makeChannel(L,h,120),c=Math.sqrt(GRAV*h),dt=Math.min(0.5*C.dx/c,T/400);let mx=0,mn=0;const tEnd=T*Math.max(40,Math.ceil(8/(r*T)+10));
 while(C.t<tEnd){stepChannel(C,T,r,1,dt);if(C.t>tEnd-2*T){const v=C.eta[C.n-1]+(C.eta[C.n-1]-C.eta[C.n-2])/2;mx=Math.max(mx,v);mn=Math.min(mn,v);}}return(mx-mn)/2;}
// ===== 2. STOMMEL (1948) =====
// r∇²ψ + β ∂ψ/∂x = curl τ / ρ ; ψ: derinlik boyunca taşınım akım fonksiyonu (m³/s), U = −∂ψ/∂y, V = ∂ψ/∂x
const BETA0=2*OMEGA*Math.cos(30*D2R)/RE;
function stommelGrid(nx,ny,Lx,Ly){return{nx,ny,Lx,Ly,dx:Lx/nx,dy:Ly/ny,psi:new Float64Array((nx+1)*(ny+1))};}
// rüzgâr: mode 1 → τx = −τ0 cos(πy/Ly) (tek döngü), mode 2 → τx = −τ0 cos(2πy/Ly) (iki döngü)
function windTau(y,Ly,tau0,mode){return -tau0*Math.cos(mode*Math.PI*y/Ly);}
function windCurl(y,Ly,tau0,mode){return -tau0*(mode*Math.PI/Ly)*Math.sin(mode*Math.PI*y/Ly);}// −∂τx/∂y
function sorStommel(S,P,iters,om){const{nx,ny,dx,dy,psi}=S,r=P.r,b=P.beta,ax=r/(dx*dx),ay=r/(dy*dy),bx=b/(2*dx),diag=2*ax+2*ay;om=om||1.9;let res=0;
 const F=new Float64Array(ny+1);for(let j=0;j<=ny;j++)F[j]=windCurl(j*dy,S.Ly,P.tau0,P.mode)/RHO;
 for(let it=0;it<iters;it++){res=0;for(let j=1;j<ny;j++){const row=j*(nx+1),Fj=F[j];for(let i=1;i<nx;i++){const k=row+i;
  const E=psi[k+1],W=psi[k-1],N=psi[k+nx+1],So=psi[k-nx-1];const nv=(ax*(E+W)+ay*(N+So)+bx*(E-W)-Fj)/diag;const d=nv-psi[k];if(Math.abs(d)>res)res=Math.abs(d);psi[k]+=om*d;}}}
 return res;}
// Doğrudan çözücü: y'de ayrık sinüs dönüşümü, her kip için x'te üç köşegenli sistem (Thomas). Aynı sonlu fark denklemini tam çözer.
function solveStommel(S,P,windFn){const{nx,ny,dx,dy,psi}=S,r=P.r,b=P.beta;const F=new Float64Array(ny+1);for(let j=0;j<=ny;j++)F[j]=(windFn?windFn(j*dy):windCurl(j*dy,S.Ly,P.tau0,P.mode))/RHO;
 psi.fill(0);const lo=-r/(dx*dx)+b/(2*dx),up=-r/(dx*dx)-b/(2*dx),cp=new Float64Array(nx+1),dp=new Float64Array(nx+1),a=new Float64Array(nx+1);
 for(let m=1;m<ny;m++){let Fm=0;for(let j=1;j<ny;j++)Fm+=F[j]*Math.sin(m*Math.PI*j/ny);Fm*=2/ny;if(Math.abs(Fm)<1e-30)continue;
  const k2=(2-2*Math.cos(m*Math.PI/ny))/(dy*dy),di=2*r/(dx*dx)+r*k2;// −(r a'' − r k² a + β a') = −F  →  lo a[i−1] + di a[i] + up a[i+1] = −Fm
  cp[1]=up/di;dp[1]=-Fm/di;for(let i=2;i<nx;i++){const den=di-lo*cp[i-1];cp[i]=up/den;dp[i]=(-Fm-lo*dp[i-1])/den;}
  a[nx-1]=dp[nx-1];for(let i=nx-2;i>=1;i--)a[i]=dp[i]-cp[i]*a[i+1];
  for(let j=1;j<ny;j++){const s=Math.sin(m*Math.PI*j/ny),row=j*(nx+1);for(let i=1;i<nx;i++)psi[row+i]+=a[i]*s;}}
 return S;}
// Analitik çözüm: ψ = Φ(x) sin(mπy/Ly)
function stommelAnalytic(P,Lx,Ly){const k=P.mode*Math.PI/Ly,r=P.r,b=P.beta,Fc=-P.tau0*k/RHO;// curl/ρ = Fc sin(ky)
 const Phip=-Fc/(r*k*k);// tanecik çözüm (−r k² Φp = Fc)
 if(b<1e-20){// β = 0: simetrik
  const l=k,A=-Phip,ch=Math.cosh(l*Lx/2);return x=>Phip*(1-Math.cosh(l*(x-Lx/2))/ch);}
 const disc=Math.sqrt(b*b+4*r*r*k*k),l1=(-b+disc)/(2*r),l2=(-b-disc)/(2*r);
 // Φ = Φp(1 + C1 e^{l1 x} + C2 e^{l2 x}), Φ(0)=Φ(Lx)=0 — kararlılık için e^{l1(x−Lx)} biçiminde
 const e1=Math.exp(-l1*Lx),e2=Math.exp(l2*Lx);// C1' e^{l1(x−Lx)}, C2 e^{l2 x}
 // x=0: 1 + C1' e1 + C2 = 0 ; x=Lx: 1 + C1' + C2 e2 = 0
 // doğrudan çöz: [e1 1; 1 e2][C1;C2] = [−1;−1]
 const D=e1*e2-1,c1=(-e2+1)/D,c2=(-e1+1)/D;
 return x=>Phip*(1+c1*Math.exp(l1*(x-Lx))+c2*Math.exp(l2*x));}
function stommelParams(o){const beta=(o.betaF??1)*BETA0,delta=o.delta??100e3;return{beta,r:(o.rFix??(BETA0*delta)),tau0:o.tau0??0.1,mode:o.mode??1};}
const sverdrup=(tau0,Lx,Ly,beta,mode)=>tau0*(mode||1)*Math.PI/Ly*Lx/(RHO*beta);
// Ekman taşınımı ve pompalama (enlem φ)
const coriolis=phi=>2*OMEGA*Math.sin(phi);
// ===== 3. STOMMEL (1961) İKİ KUTU =====
// q = k(αΔT − βΔS)  (q>0: kuzeyde batma, termal mod)
// V dΔT/dt = V(ΔT* − ΔT)/τT − 2|q|ΔT ;  V dΔS/dt = 2 S0 F − 2|q|ΔS
const BOX={alpha:1.7e-4,betaS:7.6e-4,S0:35,dTs:10,k:1.3e10,V:3e16,tauT:2*3.15576e7};
const YRS=3.15576e7;
function boxQ(B,dT,dS){return B.k*(B.alpha*dT-B.betaS*dS);}
function boxDeriv(B,F,dT,dS){const q=Math.abs(boxQ(B,dT,dS));return[(B.dTs-dT)/B.tauT-2*q*dT/B.V,(2*B.S0*F-2*q*dS)/B.V];}
function boxStep(B,F,st,dt){// RK4, dt saniye
 const f=(a,b)=>boxDeriv(B,F,a,b);const[k1a,k1b]=f(st.dT,st.dS),[k2a,k2b]=f(st.dT+dt/2*k1a,st.dS+dt/2*k1b),[k3a,k3b]=f(st.dT+dt/2*k2a,st.dS+dt/2*k2b),[k4a,k4b]=f(st.dT+dt*k3a,st.dS+dt*k3b);
 st.dT+=dt/6*(k1a+2*k2a+2*k3a+k4a);st.dS+=dt/6*(k1b+2*k2b+2*k3b+k4b);return st;}
// Denge eğrisi parametrik: q verildiğinde ΔT = ΔT*/(1+2|q|τT/V), ΔS = (αΔT − q/k)/β, F = |q|ΔS/S0
function boxF(B,q){const dT=B.dTs/(1+2*Math.abs(q)*B.tauT/B.V),dS=(B.alpha*dT-q/B.k)/B.betaS;return{F:Math.abs(q)*dS/B.S0,dT,dS};}
function boxFold(B){let lo=1,hi=B.k*B.alpha*B.dTs;for(let i=0;i<200;i++){const m1=lo+(hi-lo)/3,m2=hi-(hi-lo)/3;if(boxF(B,m1).F<boxF(B,m2).F)lo=m1;else hi=m2;}const q=(lo+hi)/2;return{q,F:boxF(B,q).F};}
const boxFoldAnalytic=B=>B.k*Math.pow(B.alpha*B.dTs,2)/(4*B.betaS*B.S0);// τT → 0
// dengeleri bul (F verildiğinde): kökler q üzerinde
function boxEquilibria(B,F){const out=[],qmax=B.k*B.alpha*B.dTs*1.05,N=3000;let pq=-qmax,pf=boxF(B,pq).F-F;
 for(let i=1;i<=N;i++){const q=-qmax+2*qmax*i/N,f=boxF(B,q).F-F;if(pf*f<=0&&Math.abs(q)>1){let a=pq,b=q;for(let k=0;k<60;k++){const m=(a+b)/2,fm=boxF(B,m).F-F;if((boxF(B,a).F-F)*fm<=0)b=m;else a=m;}out.push((a+b)/2);}pq=q;pf=f;}return out;}
// ===== 4. ENSO: Jin (1997) yeniden dolma salınıcısı =====
// boyutsuz: dT/dt = R T + γ h − e_n (h + bT)³ + γξ1 + ξ2 ;  dh/dt = −r h − α b T − α ξ1 ;  R = γb − c, b = b0 μ
// ölçekler: [t] = 2 ay, [T] = 7,5 K, [h] = 150 m (Jin 1997, Kısım I)
const JIN={c:1,gamma:0.75,r:0.25,alpha:0.125,b0:2.5,en:3,ts:2,Ts:7.5,hs:150};
function jinRates(mu){const b=JIN.b0*mu,R=JIN.gamma*b-JIN.c,tr=R-JIN.r,det=-JIN.r*R+JIN.alpha*b*JIN.gamma,disc=det-tr*tr/4;return{growth:tr/2,omega:disc>0?Math.sqrt(disc):0,R,b};}
function jinStep(st,mu,en,sig,dt,rnd){const b=JIN.b0*mu,R=JIN.gamma*b-JIN.c;const f=(T,h)=>[R*T+JIN.gamma*h-en*Math.pow(h+b*T,3),-JIN.r*h-JIN.alpha*b*T];
 const[a1,b1]=f(st.T,st.h),[a2,b2]=f(st.T+dt/2*a1,st.h+dt/2*b1),[a3,b3]=f(st.T+dt/2*a2,st.h+dt/2*b2),[a4,b4]=f(st.T+dt*a3,st.h+dt*b3);
 st.T+=dt/6*(a1+2*a2+2*a3+a4);st.h+=dt/6*(b1+2*b2+2*b3+b4);
 if(sig>0){const sq=Math.sqrt(dt),x1=sig*sq*rnd(),x2=sig*sq*rnd();st.T+=JIN.gamma*x1+x2;st.h-=JIN.alpha*x1;}st.t+=dt;return st;}
function gauss(seed){let a=seed>>>0;const u=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};let sp=null;
 return()=>{if(sp!==null){const v=sp;sp=null;return v;}let x,y,s;do{x=2*u()-1;y=2*u()-1;s=x*x+y*y;}while(s>=1||s===0);const m=Math.sqrt(-2*Math.log(s)/s);sp=y*m;return x*m;};}
// basit periodogram (aylık seri) → [dönem(yıl), güç]
function spectrum(x,dtYr,pmin,pmax,n){const N=x.length,m=x.reduce((a,b)=>a+b,0)/N,out=[];for(let i=0;i<n;i++){const P=pmin*Math.pow(pmax/pmin,i/(n-1)),w=2*Math.PI*dtYr/P;let c=0,s=0;for(let k=0;k<N;k++){const v=x[k]-m;c+=v*Math.cos(w*k);s+=v*Math.sin(w*k);}out.push([P,(c*c+s*s)/N]);}return out;}
// ONI: NOAA CPC, ERSSTv5, DJF 1950 – SON 2026 (°C, üç aylık hareketli ortalama)
const ONI_TXT='-1.32,-1.2,-1.12,-1.08,-1.1,-0.9,-0.62,-0.57,-0.56,-0.62,-0.66,-0.79,-0.66,-0.36,-0.04,0.16,0.27,0.5,0.71,0.9,1.02,1.03,0.96,0.71,0.52,0.27,0.33,0.18,-0.07,-0.44,-0.45,-0.2,0.03,0.04,-0.11,0.06,0.25,0.5,0.48,0.56,0.77,0.74,0.63,0.68,0.59,0.78,0.52,0.56,0.41,0.35,0.01,-0.27,-0.48,-0.48,-0.67,-0.83,-0.73,-0.52,-0.4,-0.44,-0.5,-0.48,-0.58,-0.76,-0.78,-0.88,-0.72,-0.92,-1.11,-1.44,-1.59,-1.51,-1.17,-0.81,-0.57,-0.51,-0.49,-0.47,-0.55,-0.52,-0.43,-0.39,-0.37,-0.39,-0.27,-0.06,0.26,0.63,0.72,0.82,0.96,1.03,1.12,1.15,1.39,1.62,1.69,1.59,1.17,0.84,0.57,0.49,0.43,0.32,0.28,0.3,0.36,0.56,0.6,0.64,0.48,0.39,0.24,0.02,-0.19,-0.23,-0.04,0.11,0.23,0.14,0.02,0.03,0.06,0.17,0.04,0,0.01,0.15,0.19,0.08,-0.07,-0.07,0,0.03,0.01,0.05,0.22,0.22,0.08,-0.2,-0.32,-0.22,-0.11,-0.05,-0.16,-0.17,-0.15,-0.2,-0.19,-0.13,0,-0.1,-0.16,-0.25,-0.25,-0.32,-0.33,-0.17,0.01,0.13,0.12,0.45,0.76,1.09,1.09,1.13,1.19,1.13,0.95,0.52,0.06,-0.35,-0.6,-0.66,-0.67,-0.7,-0.72,-0.8,-0.79,-0.75,-0.51,-0.25,-0.04,0.16,0.47,0.79,1.1,1.27,1.55,1.7,1.82,1.6,1.24,0.95,0.76,0.43,0.24,0.18,0.25,0.13,-0.09,-0.12,-0.23,-0.35,-0.46,-0.48,-0.5,-0.37,-0.15,0.05,-0.02,-0.26,-0.4,-0.4,-0.36,-0.42,-0.62,-0.73,-0.63,-0.48,-0.1,0.17,0.44,0.38,0.34,0.5,0.66,0.93,0.98,0.98,0.77,0.69,0.62,0.48,0.37,0.41,0.61,0.71,0.81,0.71,0.46,0.23,0.23,0.28,0.11,-0.26,-0.55,-0.72,-0.69,-0.72,-0.78,-1.1,-1.29,-1.36,-1.08,-0.81,-0.72,-0.69,-0.68,-0.6,-0.68,-0.78,-0.86,-0.78,-0.57,-0.27,0.04,0.25,0.48,0.7,1,1.26,1.49,1.69,1.84,1.77,1.55,1.13,0.56,-0.03,-0.51,-0.8,-0.99,-1.11,-1.26,-1.58,-1.89,-2.04,-1.87,-1.59,-1.24,-0.99,-0.71,-0.64,-0.46,-0.4,-0.47,-0.69,-0.88,-0.71,-0.56,-0.55,-0.61,-0.66,-0.8,-0.92,-1.08,-1.12,-1.29,-1.32,-1.47,-1.58,-1.49,-1.11,-0.65,-0.45,-0.23,0,0.23,0.4,0.6,0.79,0.81,0.84,0.71,0.66,0.33,0.26,0.26,0.46,0.39,0.35,0.45,0.68,0.84,0.82,0.71,0.52,0.17,-0.06,-0.28,-0.24,-0.37,-0.37,-0.44,-0.27,-0.07,0.11,0.19,0.21,0.29,0.32,0.29,0.14,0.09,0.22,0.34,0.47,0.5,0.64,0.62,0.47,0.35,0.34,0.45,0.4,0.18,-0.06,-0.17,-0.07,0.08,-0.05,-0.27,-0.42,-0.41,-0.27,-0.28,-0.27,-0.28,-0.23,-0.08,-0.16,-0.19,-0.14,-0.05,0.02,0.07,0.34,0.65,0.73,0.78,0.99,1.45,1.82,2.03,2.12,2.14,1.91,1.52,1.23,0.95,0.62,0.25,-0.06,-0.43,-0.76,-0.96,-0.89,-0.63,-0.51,-0.38,-0.47,-0.55,-0.52,-0.39,-0.22,-0.32,-0.62,-0.95,-1.06,-1.01,-0.86,-0.85,-0.8,-0.79,-0.6,-0.44,-0.33,-0.31,-0.3,-0.28,-0.36,-0.4,-0.38,-0.25,-0.17,-0.09,0.02,0.24,0.46,0.64,0.86,1.06,1.21,1.18,1.13,1.02,0.94,0.95,1.11,1.3,1.46,1.49,1.41,1.2,1,0.63,0.37,-0.03,-0.45,-0.99,-1.3,-1.3,-1.14,-1.27,-1.54,-1.81,-1.85,-1.64,-1.38,-1.09,-0.85,-0.61,-0.4,-0.37,-0.36,-0.33,-0.25,-0.12,-0.04,0.18,0.19,0.3,0.27,0.25,0.25,0.26,0.32,0.31,0.27,0.31,0.34,0.35,0.26,0.23,0.29,0.49,0.63,0.77,0.67,0.72,0.83,1.18,1.43,1.54,1.5,1.4,1.3,1.08,0.72,0.35,0.08,-0.15,-0.22,-0.24,-0.05,0.13,0.31,0.5,0.73,0.76,0.56,0.28,0.22,0.2,0.2,0.2,0.19,0.07,0,0.04,0.17,0.25,0.23,0.3,0.3,0.47,0.66,0.93,0.97,0.88,0.65,0.46,0.19,0.03,-0.11,-0.3,-0.55,-0.81,-0.97,-1.05,-1.01,-0.88,-0.7,-0.52,-0.36,-0.25,-0.24,-0.22,-0.27,-0.3,-0.33,-0.39,-0.41,-0.41,-0.26,-0.03,0.3,0.71,1.13,1.48,1.79,2.04,2.24,2.34,2.37,2.22,1.91,1.4,1.03,0.4,-0.08,-0.63,-0.83,-1.02,-1.12,-1.31,-1.47,-1.51,-1.25,-0.93,-0.8,-0.79,-0.84,-0.9,-0.94,-1,-1.13,-1.35,-1.53,-1.47,-1.26,-0.98,-0.81,-0.67,-0.62,-0.48,-0.4,-0.42,-0.54,-0.76,-0.78,-0.76,-0.54,-0.43,-0.29,-0.19,-0.08,-0.05,-0.13,-0.15,-0.26,-0.33,-0.32,-0.15,0.07,0.11,0.15,0.3,0.45,0.57,0.63,0.78,0.99,1.19,1.08,0.9,0.59,0.38,-0.01,-0.18,-0.13,0.09,0.14,0.23,0.23,0.29,0.29,0.34,0.27,0.19,0.1,0.12,0.22,0.39,0.54,0.58,0.61,0.64,0.71,0.62,0.55,0.4,0.37,0.27,0.09,-0.04,-0.14,-0.11,-0.27,-0.57,-0.82,-0.86,-0.8,-0.63,-0.45,-0.19,-0.05,0.12,0.33,0.54,0.71,0.88,0.88,0.62,0.19,-0.12,-0.32,-0.34,-0.41,-0.49,-0.77,-1.05,-1.38,-1.57,-1.72,-1.76,-1.61,-1.37,-1.05,-0.85,-0.56,-0.33,-0.2,-0.25,-0.36,-0.57,-0.79,-0.89,-0.84,-0.63,-0.35,0.03,0.34,0.5,0.56,0.66,0.92,1.31,1.5,1.47,1.21,0.88,0.38,-0.16,-0.66,-0.98,-1.24,-1.43,-1.54,-1.57,-1.48,-1.29,-1.06,-0.85,-0.68,-0.5,-0.34,-0.37,-0.5,-0.76,-0.94,-1.02,-0.92,-0.71,-0.56,-0.44,-0.35,-0.18,0.03,0.28,0.39,0.37,0.28,0.13,-0.03,-0.24,-0.28,-0.23,-0.2,-0.3,-0.38,-0.45,-0.34,-0.32,-0.14,-0.12,-0.11,-0.24,-0.21,-0.02,0.25,0.35,0.22,0.07,0.07,0.24,0.51,0.7,0.8,0.73,0.65,0.72,0.86,1.04,1.19,1.44,1.73,2.02,2.28,2.45,2.59,2.5,2.21,1.69,1.11,0.57,0.09,-0.19,-0.34,-0.42,-0.51,-0.49,-0.37,-0.08,0.08,0.27,0.32,0.35,0.32,0.14,-0.07,-0.23,-0.44,-0.61,-0.76,-0.71,-0.67,-0.55,-0.35,-0.07,0.13,0.2,0.3,0.52,0.82,1.04,1.05,0.99,0.94,0.87,0.82,0.71,0.59,0.38,0.2,0.31,0.51,0.72,0.75,0.71,0.66,0.57,0.33,0.04,-0.18,-0.29,-0.43,-0.77,-1,-1.11,-1.06,-0.99,-0.85,-0.74,-0.56,-0.4,-0.31,-0.35,-0.46,-0.64,-0.77,-0.91,-0.83,-0.76,-0.68,-0.77,-0.86,-0.83,-0.73,-0.7,-0.78,-0.87,-0.89,-0.82,-0.7,-0.55,-0.33,-0.11,0.19,0.46,0.73,1,1.25,1.5,1.74,1.9,1.99,1.84,1.53,1.18,0.77,0.43,0.18,0.06,-0.04,-0.12,-0.19,-0.29,-0.43,-0.46,-0.22,-0.08,0.02,-0.04,-0.02,-0.11,-0.26,-0.43,-0.57,-0.61,-0.6,-0.39,-0.21,0.11,0.46,0.95,1.39,1.8,2.16,2.51,2.73';
const ONI=ONI_TXT.split(',').map(Number);// ilk değer DJF 1950 (merkez ay Ocak 1950)
// ===== testler =====
const BOSTON_NOAA=[46,95,114,100,60,1,-67,-122,-142,-122,-74,-8,66,126,155,148,110,48,-31,-109,-161,-169,-141,-86,-12,62,112,128,110,64,-3,-78,-137,-155,-131,-78,-5,74,135,162,151,108,40,-45,-125,-172,-172,-136,-72,8,83,129,138,113,58,-17,-96,-153,-164,-133,-74,5,86,144,164,146,96,22,-65,-141,-177,-166,-120,-49,34,105,143,142,106,43,-37,-116,-165,-166,-127,-61,21,99,148,159,133,76,-2,-87,-152,-174,-150,-95,-19,62,124,150,137,91,21,-61,-134,-170,-160,-112,-43,38,108,147,147,112,50,-28,-105,-156,-162,-125,-64,12,87,136,149,124,69,-4,-82,-145,-168,-145,-92,-23,52,112,139,128,85,22,-50,-116,-151,-141,-95,-32,40,104,140,139,103,44,-28,-98,-148,-157,-125,-71,-5,62,110,125,105,58,-2,-67];
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // --- gelgit ---
 const am=2*G_*MM*RE/DM**3,as=2*G_*MS*RE/DS**3;
 push(['Gelgit ivmesi Ay / Güneş','2GMR/d³, ortalama uzaklıklar','oran',f(am/as,3),'≈ 2,2 (NOAA: Güneş’in etkisi Ay’ınkinin yaklaşık yarısı)']);
 {const ex=tidalAcc(RE,0,DM,0,MM)[0];push(['Tam ifade ve yaklaşık ifade','Ay’ın altındaki nokta','a_tam / (2GMR/d³)',f(ex/am,4),f(1+1.5*RE/DM,4)+' (1 + 3R/2d)']);}
 push(['Ay’ın denge gelgiti','(M/M⊕)(R/d)³R · 1,5 (tepe–çukur)','m',f(eqAmp(MM,DM)*1.5,3),'≈ 0,54 (Ay), Güneş: '+f(eqAmp(MS,DS)*1.5,3)]);
 {const sd=23.9344696,sm=27.321661*24,w=2*(360/sd-360/sm);push(['M2 dönemi','yıldız günü 23,9345 sa, yıldız ayı 27,3217 g','saat',f(360/w,4),'12,4206 (M2 = 28,9841°/sa)']);
  push(['Kuvvetli–ölü gelgit dönemi','360°/(ω_S2 − ω_M2)','gün',f(360/(30-w)/24,3),'14,765 (yarım kavuşum ayı)']);}
 {const s=new Date(Date.UTC(2026,2,1)).getTime();let e=0;for(let i=0;i<BOSTON_NOAA.length;i++){const h=harmonic(PORTS.boston.k,s+i*36e5)*100;e+=(h-BOSTON_NOAA[i])**2;}e=Math.sqrt(e/BOSTON_NOAA.length);
  push(['Harmonik tahmin, Boston','8 bileşen, 1–7 Mart 2026, saatlik','NOAA tahminiyle fark (RMS, cm)',f(e,1),'< 15 (NOAA 37 bileşen kullanır; genlik 137 cm)']);}
 await tick();
 {const L=270e3,h=70;push(['Fundy: çeyrek dalga dönemi','L = 270 km, h = 70 m','T₀ = 4L/√(gh) (saat)',f(T0bay(L,h)/3600,1),'basit formül ≈ 11,6; Fundy + Maine Körfezi sistemi 13,3 (Garrett 1972)']);}
 {const L=450e3,h=144,T=12.4206*3600,r=1e-5;const an=bayAmp(L,h,T,r),nu=channelAmp(L,h,T,r);push(['Körfez rezonansı: sayısal kanal','L = 450 km, h = 144 m, r = 10⁻⁵ s⁻¹, M2','uç / ağız genliği (sayısal)',f(nu,3),f(an,3)+' (analitik 1/|cos kL|)']);
  const an2=bayAmp(800e3,180,23.9345*3600,1e-5),nu2=channelAmp(800e3,180,23.9345*3600,1e-5);push(['Körfez rezonansı: Adriyatik benzeri','L = 800 km, h = 180 m, K1','uç / ağız (sayısal)',f(nu2,3),f(an2,3)+' (analitik)']);}
 push(['Gelgit türü (biçim sayısı)','F = (K1+O1)/(M2+S2)','Boston · Seattle · Pensacola',f(formF(PORTS.boston.k),2)+' · '+f(formF(PORTS.seattle.k),2)+' · '+f(formF(PORTS.pensacola.k),1),'< 0,25 yarım günlük; 0,25–1,5 karışık; > 3 günlük']);
 await tick();
 // --- Stommel 1948 ---
 {const Lx=6e6,Ly=3.336e6,cmp=(S,P)=>{const A=stommelAnalytic(P,Lx,Ly);let mx=0,er=0,num=0;for(let j=0;j<=S.ny;j++)for(let i=0;i<=S.nx;i++){const a=A(i*S.dx)*Math.sin(P.mode*Math.PI*j*S.dy/Ly),v=S.psi[j*(S.nx+1)+i];mx=Math.max(mx,Math.abs(a));er=Math.max(er,Math.abs(a-v));num=Math.max(num,v);}return{er:er/mx,num,mx};};
  const P=stommelParams({betaF:1,delta:40e3,tau0:0.1,mode:1}),S=solveStommel(stommelGrid(300,150,Lx,Ly),P),c1=cmp(S,P);
  push(['Stommel: sayısal ve analitik','300 × 150 ızgara (20 × 22 km), δ = 40 km','en büyük fark / ψ_max',f(100*c1.er,2)+' %','< 1 % (ikinci derece sonlu farklar)']);
  const S2=stommelGrid(120,60,Lx,Ly),P2_=stommelParams({betaF:1,delta:150e3,tau0:0.1,mode:1});let res=1,it=0;for(;it<4000&&res>1e-4;it+=25)res=sorStommel(S2,P2_,25,1.9);const c2=cmp(S2,P2_);
  push(['Yinelemeli çözücü (SOR)','120 × 60 ızgara, δ = 150 km, '+it+' yineleme','en büyük fark / ψ_max',f(100*c2.er,2)+' %','doğrudan çözücüyle aynı denklem']);
  push(['Sverdrup taşınımı','δ = 40 km; formül τ₀ π Lx /(ρ β Ly)','Sv (sayısal ψ_max / analitik / Sverdrup)',f(c1.num/1e6,1)+' / '+f(c1.mx/1e6,1)+' / '+f(sverdrup(0.1,Lx,Ly,P.beta,1)/1e6,1),'δ → 0 iken Sverdrup’a yaklaşır; Florida Akıntısı ≈ 32 Sv']);
  const P3=stommelParams({betaF:1,delta:100e3,tau0:0.1,mode:1}),S3=solveStommel(stommelGrid(300,150,Lx,Ly),P3),row=75*301,v=i=>(S3.psi[row+i+1]-S3.psi[row+i-1])/(2*S3.dx),vi=v(150),i1=5,i2=10,dn=-(i2-i1)*S3.dx/Math.log((v(i2)-vi)/(v(i1)-vi));
  const l2=(-P3.beta-Math.sqrt(P3.beta**2+4*P3.r**2*(Math.PI/Ly)**2))/(2*P3.r);push(['Batı sınır tabakası','δ = r/β = 100 km; v − v_iç’in e-katlanma uzunluğu','km (sayısal / 1/|λ₂|)',f(dn/1e3,1)+' / '+f(-1/l2/1e3,1),'100 (Stommel kalınlığı δ = r/β)']);
  await tick();
  const P0=stommelParams({betaF:0,rFix:P3.r,tau0:0.1,mode:1}),S0=solveStommel(stommelGrid(300,150,Lx,Ly),P0),v0=i=>(S0.psi[row+i+1]-S0.psi[row+i-1])/(2*S0.dx);let mw=0,me=0;for(let i=1;i<150;i++){mw=Math.max(mw,Math.abs(v0(i)));me=Math.max(me,Math.abs(v0(300-i)));}
  let w3=0,e3=0;for(let i=1;i<150;i++){w3=Math.max(w3,Math.abs(v(i)));e3=Math.max(e3,Math.abs(v(300-i)));}
  push(['β = 0 (Coriolis değişmiyor)','aynı rüzgâr, aynı sürtünme','batı / doğu en büyük hız',f(mw/me,3),'1 (simetrik döngü); β ≠ 0 iken '+f(w3/e3,0)]);}
 await tick();
 // --- Stommel 1961 ---
 {const B0={...BOX,tauT:1e-3*YRS};const fa=boxFoldAnalytic(B0),fn=boxFold(B0);push(['Devrilme noktası, τT → 0','F_c = k(αΔT*)²/(4βS0)','Sv (analitik / sayısal kök)',f(fa/1e6,4)+' / '+f(fn.F/1e6,4),'aynı']);
  const fb=boxFold(BOX);// zamanla tarama
  const st={dT:BOX.dTs,dS:0};let F=0,jump=null;const dt=0.5*YRS;for(let F_=0;F_<=0.6e6&&jump===null;F_+=0.0005e6){for(let k=0;k<400;k++)boxStep(BOX,F_,st,dt);if(boxQ(BOX,st.dT,st.dS)<0)jump=F_;}
  push(['Devrilme noktası, τT = 2 yıl','yavaş tarama (her 0,0005 Sv’de 200 yıl)','Sv (zaman tümlevi / denge eğrisi)',f(jump/1e6,4)+' / '+f(fb.F/1e6,4),'tarama adımı içinde']);
  let F2=0.6e6;let back=null;for(;F2>=-0.05e6&&back===null;F2-=0.0005e6){for(let k=0;k<400;k++)boxStep(BOX,F2,st,dt);if(boxQ(BOX,st.dT,st.dS)>0)back=F2;}
  push(['Histerezis: geri dönüş','F’yi azaltarak tarama','AMOC’nin yeniden açıldığı F (Sv)',f(back/1e6,4),'≤ 0: kapalı kol F > 0 için hep kararlı']);
  const s2={dT:BOX.dTs,dS:0};for(let k=0;k<8000;k++)boxStep(BOX,0.2e6,s2,dt);const eq=boxEquilibria(BOX,0.2e6).filter(q=>q>0).sort((a,b)=>b-a)[0];
  push(['Kararlı açık durum, F = 0,2 Sv','4000 yıl tümlev','q (Sv): tümlev / denge eğrisi',f(boxQ(BOX,s2.dT,s2.dS)/1e6,3)+' / '+f(eq/1e6,3),'RAPID 26,5°K gözlemi ≈ 17 Sv (2004–2012)']);}
 await tick();
 // --- ENSO ---
 {const st={T:0.1,h:0,t:0},dt=0.01,mu=2/3;let last=null,ups=[];for(let k=0;k<300000;k++){const p=st.T;jinStep(st,mu,0,0,dt);if(p<0&&st.T>=0){const tc=st.t-dt*st.T/(st.T-p);if(last!==null)ups.push(tc-last);last=tc;}}
  const Pn=ups.slice(-5).reduce((a,b)=>a+b,0)/5*JIN.ts/12,Pa=2*Math.PI/Math.sqrt(3/32)*JIN.ts/12;push(['Jin salınıcısı: kritik bağlaşım','μ = 2/3, doğrusal, gürültüsüz','dönem (yıl), sayısal / analitik',f(Pn,3)+' / '+f(Pa,3),'2π/√(3/32) × 2 ay ≈ 3,4 yıl (Jin 1997)']);
  const s3={T:0.1,h:0,t:0},m3=0.6;let pk=[];let pT=0,ppT=0;for(let k=0;k<40000;k++){jinStep(s3,m3,0,0,dt);if(k>2&&pT>ppT&&pT>s3.T&&pT>0)pk.push([s3.t,pT]);ppT=pT;pT=s3.T;}
  const gn=Math.log(pk[3][1]/pk[1][1])/(pk[3][0]-pk[1][0]);push(['Sönüm oranı, μ = 0,6','doğrusal, gürültüsüz','1/[t] (sayısal / analitik)',f(gn,4),f(jinRates(m3).growth,4)+' = (15/16)(μ − 2/3)']);
  const rnd=gauss(11),s4={T:0,h:0,t:0},xs=[];for(let k=0;k<1200*100;k++){jinStep(s4,0.62,JIN.en,0.06,0.02,rnd);if(k%25===0)xs.push(s4.T*JIN.Ts);}
  const sd=a=>{const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/a.length);};
  push(['Gürültülü model ve gözlem','μ = 0,62, σ = 0,06, 400 yıl','T_E standart sapması (°C)',f(sd(xs.slice(60)),2),f(sd(ONI),2)+' (ONI, 1950–2026)']);
  const sp=spectrum(ONI,1/12,1.5,10,60),pkO=sp.reduce((a,b)=>b[1]>a[1]?b:a);const sm=spectrum(xs.slice(60),1/12,1.5,10,60),pkM=sm.reduce((a,b)=>b[1]>a[1]?b:a);
  push(['Baskın dönem','periodogramın tepesi','yıl (model / ONI)',f(pkM[0],1)+' / '+f(pkO[0],1),'2–7 yıl (geniş tepe)']);}
 return rows;}
if(typeof module!=='undefined')module.exports={G_,ME,MM,MS,RE,DM,DS,tidalAcc,eqAmp,P2,astro,bodies,eqTide,CON,SPD,conArgs,PORTS,harmonic,formF,bayAmp,bayProfile,T0bay,makeChannel,stepChannel,channelAmp,BETA0,stommelGrid,windTau,windCurl,sorStommel,solveStommel,stommelAnalytic,stommelParams,sverdrup,coriolis,BOX,YRS,boxQ,boxDeriv,boxStep,boxF,boxFold,boxFoldAnalytic,boxEquilibria,JIN,jinRates,jinStep,gauss,spectrum,ONI,runTests};
/*CORE-END*/
