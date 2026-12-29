/*CORE-START*/
// ---------- Bilim Lab 21 · Gaz yasaları ve moleküler dinamik: çekirdek ----------
// MD indirgenmiş birimlerde: σ = 1, ε = 1, m = 1, k_B = 1. Argon eşlemesi: σ = 3,405 Å, ε/k = 119,8 K, m = 39,948 u.
const KB=1.380649e-23,NA=6.02214076e23,RG=8.314462618,RLB=0.08314462618,AMU=1.66053907e-27;
const AR={sig:3.405e-10,epsK:119.8,m:39.948};
const VUNIT=Math.sqrt(AR.epsK*KB/(AR.m*AMU));             // hız birimi √(ε/m) ≈ 158 m/s
const TAUPS=AR.sig*Math.sqrt(AR.m*AMU/(AR.epsK*KB))*1e12;  // zaman birimi ≈ 2,16 ps
// Gerçek gazlar: van der Waals a (bar·L²/mol²), b (L/mol): CRC Handbook (LibreTexts tablo A8). Kritik noktalar: NIST Chemistry WebBook.
// M (g/mol); Tc (K), Pc (bar) ölçülen; Vc (L/mol) ölçülen (yalnız CO₂ ve He için, NIST).
// Gerçek gazlar. a (bar·L²/mol²), b (L/mol): He…H₂O için CRC Handbook (LibreTexts tablo A8), ötekiler için Wikipedia “Van der Waals constants (data page)” (CRC kaynaklı).
// Tc (K), Pc (bar): He, Ar, N₂, O₂, CH₄, CO₂, H₂O için NIST; H₂, Ne, Kr, Xe, NH₃, Cl₂, C₂H₆ için Wikipedia “Critical point” tablosu (kPa → bar). Ölçülen Vc yalnız CO₂ ve He için (NIST).
// d: kinetik çap (pm, Wikipedia “Kinetic diameter”, Breck 1974). g: γ = cp/cv ve sıcaklığı (°C) (Wikipedia “Heat capacity ratio”). Tb: normal kaynama noktası (°C; CO₂ için süblimleşme).
const GAS={
 H2:{n:'Hidrojen',f:'H₂',a:0.2476,b:0.02661,M:2.016,Tc:33.20,Pc:13.00,d:289,g:1.41,gT:20,Tb:-252.88},
 He:{n:'Helyum',f:'He',a:0.0346,b:0.0238,M:4.0026,Tc:5.2,Pc:2.274,Vc:1/17.40,d:260,g:1.66,gT:20,Tb:-268.93},
 Ne:{n:'Neon',f:'Ne',a:0.2135,b:0.01709,M:20.180,Tc:44.40,Pc:27.60,d:275,g:1.64,gT:19,Tb:-246.05},
 Ar:{n:'Argon',f:'Ar',a:1.355,b:0.03201,M:39.948,Tc:150.86,Pc:48.98,d:340,g:1.67,gT:20,Tb:-185.85},
 Kr:{n:'Kripton',f:'Kr',a:2.349,b:0.03978,M:83.798,Tc:209.3,Pc:55.00,d:360,g:1.68,gT:19,Tb:-153.42},
 Xe:{n:'Ksenon',f:'Xe',a:4.250,b:0.05105,M:131.29,Tc:289.8,Pc:58.40,d:396,g:1.66,gT:19,Tb:-108.10},
 N2:{n:'Azot',f:'N₂',a:1.370,b:0.0387,M:28.0134,Tc:126.2,Pc:34.0,d:364,g:1.40,gT:null,Tb:-195.80},
 O2:{n:'Oksijen',f:'O₂',a:1.382,b:0.03186,M:31.998,Tc:154.6,Pc:50.4,d:346,g:1.40,gT:20,Tb:-182.96},
 CO:{n:'Karbonmonoksit',f:'CO',a:1.505,b:0.03985,M:28.010,d:376,g:1.40,gT:20,Tb:-191.5},
 CO2:{n:'Karbondioksit',f:'CO₂',a:3.658,b:0.04286,M:44.0095,Tc:304.18,Pc:73.80,Vc:0.0919,d:330,g:1.30,gT:20,Tb:-78.46},
 H2O:{n:'Su buharı',f:'H₂O',a:5.537,b:0.03049,M:18.015,Tc:647.1,Pc:220.6,d:265,g:1.33,gT:20,Tb:100},
 NH3:{n:'Amonyak',f:'NH₃',a:4.225,b:0.0371,M:17.031,Tc:405.5,Pc:112.80,d:260,g:1.31,gT:15,Tb:-33.34},
 CH4:{n:'Metan (doğal gaz)',f:'CH₄',a:2.300,b:0.04301,M:16.043,Tc:190.6,Pc:46.0,d:380,g:1.32,gT:20,Tb:-161.5},
 C2H6:{n:'Etan',f:'C₂H₆',a:5.562,b:0.0638,M:30.069,Tc:304.32,Pc:48.714,g:1.22,gT:15,Tb:-88.5},
 C3H8:{n:'Propan (LPG)',f:'C₃H₈',a:8.779,b:0.08445,M:44.097,d:430,g:1.13,gT:16,Tb:-42.1},
 C4H10:{n:'Bütan (LPG)',f:'C₄H₁₀',a:14.66,b:0.1226,M:58.12,Tb:0},
 HCl:{n:'Hidrojen klorür',f:'HCl',a:3.716,b:0.04081,M:36.461,d:320,Tb:-85.05},
 SO2:{n:'Kükürt dioksit',f:'SO₂',a:6.803,b:0.05636,M:64.066,d:360,g:1.29,gT:15,Tb:-10},
 Cl2:{n:'Klor',f:'Cl₂',a:6.579,b:0.05622,M:70.906,Tc:416.9,Pc:77.00,d:320,g:1.34,gT:20,Tb:-34.04},
 SF6:{n:'Kükürt heksaflorür',f:'SF₆',a:7.857,b:0.0879,M:146.06,d:550}};
// laboratuvardaki ikinci tür: argon kütlesine göre soy gazlar (aynı σ, ε varsayılır)
const SP2={He:GAS.He.M/AR.m,Ne:GAS.Ne.M/AR.m,Kr:GAS.Kr.M/AR.m,Xe:GAS.Xe.M/AR.m,heavy:100};
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(R){let u=0;while(u<1e-12)u=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R());}
// ---------- sistem ----------
// Sürüm 2: molekül başına kütle (iki tür: sp = 0, 1), yerçekimi g, ortada delikli ara duvar, iki sıcaklıklı duvarlar.
function makeSys(o){o=o||{};const cap=o.cap||800;const S={Lx:o.Lx||40,Ymax:o.Ymax||60,Y:o.Y||40,U:0,Yt:o.Y||40,umax:o.umax||0.5,pm:o.pm||'fixed',Mp:o.Mp||40,Pext:o.Pext||0.05,
 lj:o.lj??true,dt:o.dt||0.005,th:o.th||'nve',T0:o.T0??1,T1:o.T1??(o.T0??1),tau:o.tau||0.5,R:rng(o.seed||1),cap,N:0,t:0,g:o.g||0,
 mSp:[1,o.m2||1],part:o.part?{x:(o.Lx||40)/2,h0:0,h1:0,on:true,...o.part}:null,
 x:new Float64Array(cap),y:new Float64Array(cap),vx:new Float64Array(cap),vy:new Float64Array(cap),ax:new Float64Array(cap),ay:new Float64Array(cap),nb:new Uint8Array(cap),
 m:new Float64Array(cap).fill(1),sp:new Uint8Array(cap),
 pe:0,vir:0,imp:0,impS:[0,0],plen:0,work:0,heat:0,cross:[0,0],crossB:[0,0]};
 setPot(S,S.lj);place(S,o.N??200,o.T??S.T0,o.frac||0,o.left||false);forces(S);return S;}
// LJ: kaydırılmış kuvvet (shifted-force) biçimi, rc = 2,5σ: kuvvet ve enerji kesmede sürekli. WCA (ideal gaza yakın): rc = 2^{1/6}σ, yalnız itme.
function potConst(lj){const rc=lj?2.5:Math.pow(2,1/6),r6=Math.pow(rc,-6);return{rc,ush:4*r6*(r6-1),fc:lj?24*r6*(2*r6-1)/rc:0};}
function setPot(S,lj){S.lj=lj;const c=potConst(lj);S.rc=c.rc;S.ush=c.ush;S.fc=c.fc;}
const uLJ=(r,c)=>{if(r>=c.rc)return 0;const s6=Math.pow(r,-6);return 4*s6*(s6-1)-c.ush+(r-c.rc)*c.fc;};
function Ymin(S){return Math.max(3,S.N*0.95/S.Lx);}
function setSp(S,i,sp){S.sp[i]=sp;S.m[i]=S.mSp[sp];}
// frac: 1. türün oranı; left: yalnız ara duvarın soluna yerleştir
function place(S,N,T,frac,left){N=Math.min(N,S.cap);S.N=0;const R=S.R;let tries=0;const xm=left&&S.part?S.part.x:S.Lx;
 const spl=new Uint8Array(N),n1=Math.round(N*(frac||0));for(let k=0;k<n1;k++){let i;do{i=Math.floor(R()*N);}while(spl[i]===1);spl[i]=1;}
 // yerçekimi varsa yükseklikler barometrik dağılımdan çekilir (denge hızlı kurulsun)
 const ys=sp=>{if(!S.g)return 0.5+R()*(S.Y-1);const l=S.mSp[sp]*S.g/T,H=S.Y-1;return 0.5-Math.log(1-R()*(1-Math.exp(-l*H)))/l;};
 while(S.N<N&&tries<200000){tries++;const x=0.5+R()*(xm-1),y=ys(spl[S.N]);let ok=true;for(let j=0;j<S.N;j++){const dx=S.x[j]-x,dy=S.y[j]-y;if(dx*dx+dy*dy<1.1){ok=false;break;}}
  if(ok){S.x[S.N]=x;S.y[S.N]=y;S.N++;}}
 if(S.N<N){// sıkı paketleme: üçgen örgü
  S.N=0;const a=1.08,nx=Math.floor((xm-0.6)/a);for(let k=0;S.N<N;k++){const r=Math.floor(k/nx),c=k%nx;S.x[S.N]=0.5+c*a+(r%2)*a/2;S.y[S.N]=0.5+r*a*0.866;S.N++;}}
 for(let i=0;i<S.N;i++)setSp(S,i,spl[i]);
 for(let i=0;i<S.N;i++){const s=Math.sqrt(T/S.m[i]);S.vx[i]=gauss(R)*s;S.vy[i]=gauss(R)*s;}scaleT(S,T);}
function addParticles(S,k,T,sp,x0,x1){sp=sp||0;x0=x0??0.5;x1=x1??S.Lx-0.5;let added=0;for(let t=0;t<4000&&added<k&&S.N<S.cap;t++){const x=x0+S.R()*(x1-x0),y=0.5+S.R()*(S.Y-1);let ok=true;for(let j=0;j<S.N;j++){const dx=S.x[j]-x,dy=S.y[j]-y;if(dx*dx+dy*dy<1.2){ok=false;break;}}
 if(ok){const i=S.N++;S.x[i]=x;S.y[i]=y;setSp(S,i,sp);const s=Math.sqrt(T/S.m[i]);S.vx[i]=gauss(S.R)*s;S.vy[i]=gauss(S.R)*s;S.ax[i]=0;S.ay[i]=0;added++;}}forces(S);return added;}
function removeAt(S,i){const n=--S.N;for(const k of['x','y','vx','vy','ax','ay','m'])S[k][i]=S[k][n];S.sp[i]=S.sp[n];}
function removeParticles(S,k){for(let q=0;q<k&&S.N>2;q++)removeAt(S,S.N-1);forces(S);}
function KE(S){let k=0;for(let i=0;i<S.N;i++)k+=S.m[i]*(S.vx[i]*S.vx[i]+S.vy[i]*S.vy[i]);return k/2;}
const Tkin=S=>KE(S)/S.N;// 2B: ⟨KE⟩ = N k T (iki serbestlik derecesi)
function TkinSp(S,sp){let k=0,n=0;for(let i=0;i<S.N;i++)if(S.sp[i]===sp){k+=S.m[i]*(S.vx[i]**2+S.vy[i]**2)/2;n++;}return n?k/n:0;}
function countSp(S,sp,side){let n=0;for(let i=0;i<S.N;i++)if(S.sp[i]===sp&&(side===undefined||(side<0?S.x[i]<S.part.x:S.x[i]>=S.part.x)))n++;return n;}
function scaleT(S,T){const t=Tkin(S);if(t>0){const l=Math.sqrt(T/t);for(let i=0;i<S.N;i++){S.vx[i]*=l;S.vy[i]*=l;}}}
// ---------- kuvvetler: hücre listesi ----------
function forces(S){const n=S.N,rc=S.rc,rc2=rc*rc,nx=Math.max(1,Math.floor(S.Lx/rc)),ny=Math.max(1,Math.floor((S.Ymax+1)/rc)),cw=S.Lx/nx,ch=(S.Ymax+1)/ny;
 if(!S.head||S.head.length!==nx*ny)S.head=new Int32Array(nx*ny);if(!S.next)S.next=new Int32Array(S.cap);const head=S.head,next=S.next,x=S.x,y=S.y,ax=S.ax,ay=S.ay,nb=S.nb;head.fill(-1);
 for(let i=0;i<n;i++){let cx=Math.floor(x[i]/cw),cy=Math.floor(y[i]/ch);if(cx<0)cx=0;else if(cx>=nx)cx=nx-1;if(cy<0)cy=0;else if(cy>=ny)cy=ny-1;const c=cy*nx+cx;next[i]=head[c];head[c]=i;ax[i]=0;ay[i]=0;nb[i]=0;}
 let pe=0,vir=0;const ush=S.ush,fc=S.fc,rc0=S.rc,nb2=2.25;
 for(let cy=0;cy<ny;cy++)for(let cx=0;cx<nx;cx++){const c=cy*nx+cx;
  for(let k=0;k<5;k++){const ox=k===0?0:k===1?1:k===2?-1:k===3?0:1,oy=k<2?0:1;const ex=cx+ox,ey=cy+oy;if(ex<0||ex>=nx||ey>=ny)continue;const c2=ey*nx+ex;
   for(let i=head[c];i>=0;i=next[i]){for(let j=k===0?next[i]:head[c2];j>=0;j=next[j]){const dx=x[i]-x[j],dy=y[i]-y[j],r2=dx*dx+dy*dy;if(r2>=rc2)continue;
     if(r2<nb2){nb[i]++;nb[j]++;}const ir2=1/r2,s6=ir2*ir2*ir2;let f=24*ir2*s6*(2*s6-1),u=4*s6*(s6-1)-ush;if(fc){const r=Math.sqrt(r2);f-=fc/r;u+=(r-rc0)*fc;}ax[i]+=f*dx;ay[i]+=f*dy;ax[j]-=f*dx;ay[j]-=f*dy;pe+=u;vir+=f*r2;}}}}
 S.pe=pe;S.vir=vir;}
// ---------- bir adım: hız Verlet ----------
function wallOut(S,T,m){return Math.sqrt(T/m)*Math.sqrt(-2*Math.log(Math.max(1e-12,S.R())));}
// th: nve (yalıtılmış), wall (bütün duvarlar banyo T0), ber (hız ölçekleme), grad (sol duvar T0, sağ duvar T1; alt ve üst yalıtılmış)
function step(S){const n=S.N,dt=S.dt,h=dt/2,x=S.x,y=S.y,vx=S.vx,vy=S.vy,ax=S.ax,ay=S.ay,Lx=S.Lx,M=S.m,sp=S.sp,g=S.g||0,P=S.part&&S.part.on?S.part:null;
 const thS=S.th==='wall'||S.th==='grad',thB=S.th==='wall',TL=S.T0,TR=S.th==='grad'?S.T1:S.T0;
 for(let i=0;i<n;i++){const im=1/M[i];vx[i]+=ax[i]*im*h;vy[i]+=(ay[i]*im-g)*h;const xo=x[i];x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;
  if(P){const xw=P.x;if((xo<xw)!==(x[i]<xw)){if(y[i]>=P.h0&&y[i]<=P.h1){if(xo<xw)S.cross[sp[i]]++;else S.crossB[sp[i]]++;}else{x[i]=2*xw-x[i];vx[i]=-vx[i];}}}}
 // piston
 if(S.pm==='free'){S.U+=-S.Pext*Lx/S.Mp*dt;S.Y+=S.U*dt;}
 else if(S.pm==='driven'){const d=S.Yt-S.Y;S.U=Math.abs(d)<1e-9?0:Math.max(-S.umax,Math.min(S.umax,d/(5*dt)));S.Y+=S.U*dt;}else S.U=0;
 const ym=Ymin(S);if(S.Y<ym){S.Y=ym;if(S.U<0)S.U=0;}if(S.Y>S.Ymax){S.Y=S.Ymax;if(S.U>0)S.U=0;}
 let imp=0,heat=0,work=0;const Y=S.Y,iS=S.impS;
 for(let i=0;i<n;i++){const m=M[i];
  if(x[i]<0){const v=-vx[i];if(thS){const o=wallOut(S,TL,m),t=gauss(S.R)*Math.sqrt(TL/m),r=Math.min(dt,-x[i]/v);heat+=m*(o*o+t*t-vx[i]*vx[i]-vy[i]*vy[i])/2;imp+=m*(v+o);iS[sp[i]]+=m*(v+o);x[i]=o*r;y[i]+=(t-vy[i])*r;vx[i]=o;vy[i]=t;}else{x[i]=-x[i];imp+=2*m*v;iS[sp[i]]+=2*m*v;vx[i]=v;}}
  else if(x[i]>Lx){const v=vx[i];if(thS){const o=wallOut(S,TR,m),t=gauss(S.R)*Math.sqrt(TR/m),r=Math.min(dt,(x[i]-Lx)/v);heat+=m*(o*o+t*t-vx[i]*vx[i]-vy[i]*vy[i])/2;imp+=m*(v+o);iS[sp[i]]+=m*(v+o);x[i]=Lx-o*r;y[i]+=(t-vy[i])*r;vx[i]=-o;vy[i]=t;}else{x[i]=2*Lx-x[i];imp+=2*m*v;iS[sp[i]]+=2*m*v;vx[i]=-v;}}
  if(y[i]<0&&vy[i]<0){const v=-vy[i];if(thB){const o=wallOut(S,TL,m),t=gauss(S.R)*Math.sqrt(TL/m),r=Math.min(dt,-y[i]/v);heat+=m*(o*o+t*t-vx[i]*vx[i]-vy[i]*vy[i])/2;imp+=m*(v+o);iS[sp[i]]+=m*(v+o);y[i]=o*r;x[i]+=(t-vx[i])*r;if(x[i]<0)x[i]=0;else if(x[i]>Lx)x[i]=Lx;vy[i]=o;vx[i]=t;}else{y[i]=-y[i];imp+=2*m*v;iS[sp[i]]+=2*m*v;vy[i]=v;}}
  else if(y[i]<0)y[i]=-y[i];
  else if(y[i]>Y){y[i]=2*Y-y[i];if(y[i]<0)y[i]=0;const v=vy[i];if(v>S.U){let nv;if(S.pm==='free'){const Mp=S.Mp;nv=((m-Mp)*v+2*Mp*S.U)/(m+Mp);S.U=((Mp-m)*S.U+2*m*v)/(m+Mp);}else nv=2*S.U-v;imp+=m*(v-nv);iS[sp[i]]+=m*(v-nv);work+=m*(nv*nv-v*v)/2;vy[i]=nv;}}}
 S.imp+=imp;S.plen+=2*(Lx+Y)*dt;S.heat+=heat;S.work+=work;
 forces(S);
 for(let i=0;i<n;i++){const im=1/M[i];vx[i]+=ax[i]*im*h;vy[i]+=(ay[i]*im-g)*h;}
 if(S.th==='ber'){const t=Tkin(S),l=Math.sqrt(Math.max(0.8,Math.min(1.25,1+dt/S.tau*(S.T0/Math.max(t,1e-9)-1))));if(l!==1){for(let i=0;i<n;i++){vx[i]*=l;vy[i]*=l;}S.heat+=t*n*(l*l-1);}}
 S.t+=dt;}
function PEg(S){if(!S.g)return 0;let u=0;for(let i=0;i<S.N;i++)u+=S.m[i]*S.g*S.y[i];return u;}
// profiller: x yönünde sıcaklık (ısı iletimi), y yönünde yoğunluk (barometrik)
function tProfile(S,nb){const k=new Float64Array(nb),c=new Float64Array(nb);for(let i=0;i<S.N;i++){const b=Math.min(nb-1,Math.max(0,Math.floor(S.x[i]/S.Lx*nb)));k[b]+=S.m[i]*(S.vx[i]**2+S.vy[i]**2)/2;c[b]++;}return Array.from(k,(v,b)=>c[b]?v/c[b]:NaN);}
function yProfile(S,nb,sp,H){H=H||S.Y;const c=new Float64Array(nb);for(let i=0;i<S.N;i++)if(sp===undefined||S.sp[i]===sp){const b=Math.floor(S.y[i]/H*nb);if(b>=0&&b<nb)c[b]++;}return c;}
function energy(S){return KE(S)+S.pe+PEg(S)+(S.pm==='free'?S.Mp*S.U*S.U/2+S.Pext*S.Lx*S.Y:0);}
const area=S=>S.Lx*S.Y;
const Pvir=(S,T)=>(S.N*T+S.vir/2)/area(S);// 2B virial: PA = NkT + (1/2) Σ r·F
function speeds(S,sp){const v=[];for(let i=0;i<S.N;i++)if(sp===undefined||S.sp[i]===sp)v.push(Math.hypot(S.vx[i],S.vy[i]));return Float64Array.from(v);}
// 2B Maxwell–Boltzmann (m = k = 1): f(v) = (v/T) e^{−v²/2T}, F(v) = 1 − e^{−v²/2T}
const mb2=(v,T)=>v/T*Math.exp(-v*v/(2*T)),mb2C=(v,T)=>1-Math.exp(-v*v/(2*T));
function ksD(vs,T){const a=Array.from(vs).sort((p,q)=>p-q),n=a.length;let D=0;for(let i=0;i<n;i++){const F=mb2C(a[i],T);D=Math.max(D,(i+1)/n-F,F-i/n);}return D;}
// yoğuşma ölçüsü: ≥ 3 komşusu (r < 1,5σ) olan moleküllerin oranı
function condFrac(S){let c=0;for(let i=0;i<S.N;i++)if(S.nb[i]>=3)c++;return c/S.N;}
// 2B ikinci virial katsayısı B₂(T) = −π ∫ (e^{−u/T} − 1) r dr (sayısal)
function B2(T,lj){const c=potConst(lj),rc=c.rc;let s=0;const n=20000,r0=0.3;s+=-0.5*r0*r0;// r < 0,3: e^{-u/T} ≈ 0
 for(let k=0;k<n;k++){const r=r0+(rc-r0)*(k+0.5)/n;s+=(Math.exp(-uLJ(r,c)/T)-1)*r*(rc-r0)/n;}return-Math.PI*s;}
// ---------- 3B Maxwell–Boltzmann (gerçek gazlar, SI) ----------
function mb3(v,T,M){const m=M/1000,a=m/(2*RG*T);return 4*Math.PI*Math.pow(a/Math.PI,1.5)*v*v*Math.exp(-a*v*v);}
const vrms=(T,M)=>Math.sqrt(3*RG*T/(M/1000)),vmean=(T,M)=>Math.sqrt(8*RG*T/(Math.PI*M/1000)),vprob=(T,M)=>Math.sqrt(2*RG*T/(M/1000));
// ---------- van der Waals ----------
const vdwP=(g,T,V)=>RLB*T/(V-g.b)-g.a/(V*V);// bar, L/mol
const vdwCrit=g=>({Tc:8*g.a/(27*RLB*g.b),Pc:g.a/(27*g.b*g.b),Vc:3*g.b});
function bis(f,a,b,n){let fa=f(a);for(let i=0;i<(n||100);i++){const m=(a+b)/2,fm=f(m);if((fm<0)===(fa<0)){a=m;fa=fm;}else b=m;}return(a+b)/2;}
// spinodaller: dP/dV = 0
function spinodal(g,T){const c=vdwCrit(g);if(T>=c.Tc)return null;const d=V=>RLB*T/((V-g.b)**2)-2*g.a/V**3;return{Vl:bis(d,g.b*1.0001,c.Vc),Vg:bis(d,c.Vc,1e4*g.b)};}
// Maxwell eşit alan kuralı: doymuş buhar basıncı ve iki fazın molar hacmi
function maxwell(g,T){const sp=spinodal(g,T);if(!sp)return null;const Pl=vdwP(g,T,sp.Vl),Pg=vdwP(g,T,sp.Vg);
 const roots=P=>{const Vl=bis(V=>vdwP(g,T,V)-P,g.b*(1+1e-9),sp.Vl),Vg=bis(V=>vdwP(g,T,V)-P,sp.Vg,Math.max(sp.Vg*2,RLB*T/Math.max(P,1e-12)*2+g.b*4),200);return[Vl,Vg];};
 const F=P=>{const[Vl,Vg]=roots(P);return RLB*T*Math.log((Vg-g.b)/(Vl-g.b))+g.a*(1/Vg-1/Vl)-P*(Vg-Vl);};
 const lo=Math.max(Pl,1e-9*Pg+1e-12),Ps=bis(F,lo,Pg,200),[Vl,Vg]=roots(Ps);return{P:Ps,Vl,Vg,sp};}
// kimyasal potansiyel (sabit dışında): μ = −RT ln(V − b) + RT b/(V − b) − 2a/V
const vdwMu=(g,T,V)=>-RLB*T*Math.log(V-g.b)+RLB*T*g.b/(V-g.b)-2*g.a/V;
// radyal dağılım fonksiyonu g(r) (2B; duvar etkisi için kenara yakın merkezler dışlanır)
function rdf(S,rmax,nb){const h=new Float64Array(nb),dr=rmax/nb;let nc=0;const Y=S.Y;
 for(let i=0;i<S.N;i++){const xi=S.x[i],yi=S.y[i];if(xi<rmax||xi>S.Lx-rmax||yi<rmax||yi>Y-rmax)continue;nc++;
  for(let j=0;j<S.N;j++){if(j===i)continue;const r=Math.hypot(S.x[j]-xi,S.y[j]-yi);if(r<rmax)h[Math.floor(r/dr)]++;}}
 const rho=S.N/(S.Lx*Y);return Array.from(h,(c,k)=>nc?c/(nc*rho*Math.PI*((k+1)**2-k**2)*dr*dr):0);}
// ---------- Redlich–Kwong ----------
function rkAB(g){return{a:0.42748*RLB*RLB*Math.pow(g.Tc,2.5)/g.Pc,b:0.08664*RLB*g.Tc/g.Pc};}
const rkP=(g,T,V)=>{const k=rkAB(g);return RLB*T/(V-k.b)-k.a/(Math.sqrt(T)*V*(V+k.b));};
// Z(P): verilen P için gaz kökü (en büyük hacim) — vdW ya da RK
function zOfP(g,T,P,eos){const f=V=>(eos==='rk'?rkP(g,T,V):vdwP(g,T,V))-P;const bb=eos==='rk'?rkAB(g).b:g.b;let hi=RLB*T/P*3+bb*4,lo=hi;
 // en büyük kökü bul: büyük hacimden aşağı tara
 let prev=f(hi),V=hi;for(let k=0;k<4000;k++){const V2=V*0.995;if(V2<=bb*1.0001)return NaN;const c=f(V2);if((c<0)!==(prev<0)){return bis(f,V2,V,80)*P/(RLB*T);}prev=c;V=V2;}return NaN;}
// ---------- standart atmosfer (ISA, 0–20 km) ----------
const ISA={T0:288.15,P0:101325,L:0.0065,g:9.80665,M:0.0289644,R:8.3144598};
function isa(h){const{T0,P0,L,g,M,R}=ISA;if(h<=11000){const T=T0-L*h;return{T,P:P0*Math.pow(T/T0,g*M/(R*L)),rho:0};}
 const T11=T0-L*11000,P11=P0*Math.pow(T11/T0,g*M/(R*L));return{T:T11,P:P11*Math.exp(-g*M*(h-11000)/(R*T11))};}
function isaFull(h){const a=isa(h);a.rho=a.P*ISA.M/(ISA.R*a.T);return a;}
// suyun kaynama noktası: Antoine (1–100 °C; mmHg, °C) A = 8,07131, B = 1730,63, C = 233,426
const ANT={A:8.07131,B:1730.63,C:233.426};
const pSatW=Tc=>133.322*Math.pow(10,ANT.A-ANT.B/(ANT.C+Tc));// Pa
const tBoil=P=>ANT.B/(ANT.A-Math.log10(P/133.322))-ANT.C;// °C
// ---------- ideal gaz çevrimleri (1 mol) ----------
// Otto: 1→2 adyabatik sıkıştırma (r), 2→3 sabit hacimde ısı alma (T3), 3→4 adyabatik genleşme, 4→1 sabit hacimde ısı verme
function otto(T1,V1,r,T3,gam){const cv=RG/(gam-1),V2=V1/r,T2=T1*Math.pow(r,gam-1),T4=T3/Math.pow(r,gam-1);const Qin=cv*(T3-T2),Qout=cv*(T4-T1);
 const P=(T,V)=>RG*T/V;return{V1,V2,T1,T2,T3,T4,P1:P(T1,V1),P2:P(T2,V2),P3:P(T3,V2),P4:P(T4,V1),Qin,Qout,W:Qin-Qout,eta:1-Math.pow(r,1-gam),carnot:1-T1/T3,
  path(n){const a=[];for(let k=0;k<=n;k++){const V=V1*Math.pow(V2/V1,k/n);a.push([V,P(T1*Math.pow(V1/V,gam-1),V)]);}for(let k=0;k<=n;k++){const V=V2*Math.pow(V1/V2,k/n);a.push([V,P(T3*Math.pow(V2/V,gam-1),V)]);}a.push([V1,P(T1,V1)]);return a;}};}
// Carnot: aynı sıcaklıklar arasında, Otto’nun hacim aralığında
function carnot(Th,Tc_,V1,V2,gam){const k=1/(gam-1),Va=V1,Vb=V2,Vc=Vb*Math.pow(Th/Tc_,k),Vd=Va*Math.pow(Th/Tc_,k);// a→b izoterm Th (genleşme), b→c adyabat, c→d izoterm Tc, d→a adyabat
 const Qin=RG*Th*Math.log(Vb/Va),Qout=RG*Tc_*Math.log(Vc/Vd);return{Qin,Qout,W:Qin-Qout,eta:1-Tc_/Th,Va,Vb,Vc,Vd,
  path(n){const a=[],seg=(V0,V1_,f)=>{for(let k=0;k<=n;k++){const V=V0*Math.pow(V1_/V0,k/n);a.push([V,f(V)]);}};seg(Va,Vb,V=>RG*Th/V);seg(Vb,Vc,V=>RG*Th/Vb*Math.pow(Vb/V,gam));seg(Vc,Vd,V=>RG*Tc_/V);seg(Vd,Va,V=>RG*Tc_/Vd*Math.pow(Vd/V,gam));return a;}};}
// kare alan: ∮P dV (yamuk kuralı)
function loopWork(pts){let w=0;for(let k=1;k<pts.length;k++)w+=(pts[k][1]+pts[k-1][1])/2*(pts[k][0]-pts[k-1][0]);return w;}
// ortalama serbest yol (3B, sert küre): λ = kT / (√2 π d² P)
const mfp=(T,P,dpm)=>KB*T/(Math.SQRT2*Math.PI*(dpm*1e-12)**2*P);
// ===== testler =====
async function runTests(cb){const rows=[];const ok=c=>c?'geçti':'kaldı';const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1. NVE enerji korunumu
 {const run=dt=>{const S=makeSys({N:200,Lx:40,Y:40,Ymax:40,lj:true,T:1,dt,seed:7});for(let i=0;i<Math.round(2/dt);i++)step(S);const E0=energy(S),k0=KE(S);let s2=0,n=0,last=0;const ns=Math.round(40/dt);for(let i=0;i<ns;i++){step(S);if(i%10===0){const e=energy(S)-E0;s2+=e*e;n++;last=e;}}return{rms:Math.sqrt(s2/n)/k0,dr:last/k0};};
  const a=run(0.005);await tick();const b=run(0.0025);
  push(['Enerji korunumu (NVE)','LJ, N = 200, 40 τ, dt = 0,005','|ΔE| / KE: rms; 40 τ sonra',f(a.rms*1e4,1)+' ×10⁻⁴; '+f(Math.abs(a.dr)*1e4,1)+' ×10⁻⁴','< 3 ×10⁻³ (hız Verlet, büyüyen kayma yok)',ok(a.rms<3e-3&&Math.abs(a.dr)<3e-3)]);
  push(['Enerji korunumu, küçük adım','aynı, dt = 0,0025','|ΔE| / KE: rms',f(b.rms*1e4,1)+' ×10⁻⁴','dt ile küçülür',ok(b.rms<a.rms)]);}
 await tick();
 // 2. eşbölüşüm ve MB
 {const S=makeSys({N:300,Lx:40,Y:40,Ymax:40,lj:false,T:1.5,seed:3});for(let i=0;i<2000;i++)step(S);let kx=0,ky=0,n=0;const vs=[];
  for(let i=0;i<20000;i++){step(S);if(i%20===0){let a=0,b=0;for(let j=0;j<S.N;j++){a+=S.vx[j]**2;b+=S.vy[j]**2;}kx+=a/2/S.N;ky+=b/2/S.N;n++;}if(i%400===0)for(let j=0;j<S.N;j++)vs.push(Math.hypot(S.vx[j],S.vy[j]));if(i%10000===0)await tick();}
  kx/=n;ky/=n;const fx=kx/(kx+ky);
  push(['Eşbölüşüm (2B)','WCA, NVE, N = 300, ρ = 0,19 σ⁻², 100 τ','⟨½mvₓ²⟩ / ⟨½mv_y²⟩ (kT birimiyle)',f(fx,4)+' / '+f(1-fx,4),'0,5000 / 0,5000 (± 0,02)',ok(Math.abs(fx-0.5)<0.02)]);
  const D=ksD(vs,kx+ky),Dc=1.36/Math.sqrt(vs.length);push(['Maxwell–Boltzmann (2B)','aynı koşul, n = '+vs.length+' hız','Kolmogorov–Smirnov D',f(D,4),'< '+f(Dc,4)+' (%5 eşiği)',ok(D<Dc)]);}
 await tick();
 {const S=makeSys({N:100,Lx:20,Y:20,Ymax:20,lj:false,T:0.5,T0:1.5,th:'wall',seed:4});for(let i=0;i<4000;i++)step(S);let t=0,n=0;for(let i=0;i<80000;i++){step(S);if(i%20===0){t+=Tkin(S);n++;}if(i%20000===0)await tick();}
  push(['Isı banyosu duvarları','WCA, N = 100, T₀ = 1,5, başlangıç T = 0,5; 400 τ','⟨KE⟩ / N (kT)',f(t/n,3),'1,500 (± %4)',ok(Math.abs(t/n/1.5-1)<0.04)]);}
 await tick();
 // 3. seyrek gaz basıncı
 {const S=makeSys({N:200,Lx:80,Y:80,Ymax:80,lj:false,T:1.5,seed:3});for(let i=0;i<2000;i++)step(S);S.imp=0;S.plen=0;let T=0,vir=0,n=0;
  for(let i=0;i<30000;i++){step(S);if(i%10===0){T+=Tkin(S);vir+=S.vir;n++;}if(i%15000===0)await tick();}
  T/=n;vir/=n;const A=area(S),ideal=S.N*T/A,Pw=S.imp/S.plen,Pv=(S.N*T+vir/2)/A,b2=B2(T,false),ex=1+b2*S.N/A;
  push(['Seyrek gaz basıncı','WCA, N = 200, A = 80×80 σ², T = '+f(T,2),'PA / NkT (duvar / virial)',f(Pw/ideal,3)+' / '+f(Pv/ideal,3),f(ex,3)+' (1 + B₂ρ, B₂ = '+f(b2,3)+' σ²; ± %3)',ok(Math.abs(Pw/ideal/ex-1)<0.03&&Math.abs(Pv/ideal/ex-1)<0.03)]);}
 await tick();
 // 4. Boyle
 {const P=async(Y)=>{const S=makeSys({N:150,Lx:80,Y,Ymax:Y,lj:false,T:1,T0:1,th:'wall',seed:11});for(let i=0;i<3000;i++)step(S);let s=0,t=0,n=0;for(let i=0;i<30000;i++){step(S);if(i%10===0){const tk=Tkin(S);s+=Pvir(S,tk);t+=tk;n++;}if(i%15000===0)await tick();}return[s/n,t/n];};
  const[p1,t1]=await P(80);const[p2,t2]=await P(40);const b2=B2(1,false),ex=(1+b2*150/3200)/(1+b2*150/6400)*2,r=p2/p1/(t2/t1);
  push(['Boyle yasası','WCA, N = 150, duvar T = 1, alan 80×80 → 80×40','(P₂ / P₁) / (T₂ / T₁)',f(r,3),f(ex,3)+' (ideal 2; B₂ düzeltmeli; ± %3)',ok(Math.abs(r/ex-1)<0.03)]);}
 await tick();
 // 5. adyabatik sıkıştırma
 {const S=makeSys({N:120,Lx:40,Y:80,Ymax:80,lj:false,T:1,th:'nve',pm:'driven',umax:0.1,seed:5});S.Yt=80;const S0A=area(S);for(let i=0;i<2000;i++)step(S);let t0=0;for(let i=0;i<2000;i++){step(S);t0+=Tkin(S);}t0/=2000;S.Yt=40;
  let k=0;while(Math.abs(S.Y-40)>1e-6&&k<400000){step(S);k++;if(k%40000===0)await tick();}let t1=0;for(let i=0;i<2000;i++){step(S);t1+=Tkin(S);}t1/=2000;const ex=(S0A-S.N*B2(1.5,false))/(S0A/2-S.N*B2(1.5,false));
  push(['Adyabatik sıkıştırma','NVE, alan yarıya, yavaş piston','T_son / T_ilk',f(t1/t0,3),'ideal 2,000 (2B: γ = 2); dışlanan alanla '+f(ex,3)+' (± %4)',ok(Math.abs(t1/t0/ex-1)<0.04)]);}
 await tick();
 // 6. yoğuşma
 {const S=makeSys({N:256,Lx:32,Y:32,Ymax:32,lj:true,T:1,T0:0.35,th:'ber',tau:0.2,seed:9});for(let i=0;i<20000;i++){step(S);if(i%10000===0)await tick();}const cf=condFrac(S);let z=0,n=0;for(let i=0;i<4000;i++){step(S);if(i%10===0){z+=Pvir(S,Tkin(S))*area(S)/(S.N*Tkin(S));n++;}}
  push(['Yoğuşma (LJ)','ρ = 0,25 σ⁻², T* = 0,35 (Tc* ≈ 0,5)','yoğun fazdaki oran / Z',f(cf,2)+' / '+f(z/n,2),'> 0,5 ve Z < 1 (çekim baskın)',ok(cf>0.5&&z/n<1)]);
  const g=rdf(S,4,40);let mx=0,rm=0;g.forEach((v,k)=>{if(v>mx){mx=v;rm=(k+0.5)*0.1;}});
  push(['Radyal dağılım g(r)','aynı sistem (damlacıklar)','ilk tepenin yeri (σ) · yüksekliği',f(rm,2)+' · '+f(mx,1),'2^{1/6} ≈ 1,12 civarı (1,0 … 1,2) · > 2',ok(rm>1&&rm<1.2&&mx>2)]);}
 await tick();
 // 7. Dalton: iki türün kısmi basınçları
 {const S=makeSys({N:200,Lx:80,Y:80,Ymax:80,lj:false,T:1,th:'nve',m2:4,frac:0.5,seed:21});for(let i=0;i<2000;i++)step(S);S.imp=0;S.impS=[0,0];S.plen=0;let T=0,n=0;
  for(let i=0;i<30000;i++){step(S);if(i%10===0){T+=Tkin(S);n++;}if(i%15000===0)await tick();}T/=n;const p0=S.impS[0]/S.plen,p1=S.impS[1]/S.plen,pt=S.imp/S.plen,id=100*T/area(S);
  push(['Dalton yasası','WCA; 100 hafif (m = 1) + 100 ağır (m = 4); NVE','P₁ / P₂ · (P₁ + P₂) / P · P₁ / (N₁kT/A)',f(p0/p1,3)+' · '+f((p0+p1)/pt,4)+' · '+f(p0/id,3),'1 (± %8) · 1 · 1 + B₂ρ ≈ '+f(1+B2(T,false)*200/area(S),3),ok(Math.abs(p0/p1-1)<0.08&&Math.abs((p0+p1)/pt-1)<1e-9&&Math.abs(p0/id/(1+B2(T,false)*200/area(S))-1)<0.08)]);}
 await tick();
 // 8. Graham: bir çizgiden geçen tek yönlü akı
 {const S=makeSys({N:150,Lx:40,Y:20,Ymax:20,lj:false,T:1,th:'nve',m2:4,frac:0.5,part:{h0:-1,h1:99},seed:2});for(let i=0;i<1000;i++)step(S);S.cross=[0,0];S.crossB=[0,0];let T0=0,T1=0,n=0;
  for(let i=0;i<40000;i++){step(S);if(i%20===0){T0+=TkinSp(S,0);T1+=TkinSp(S,1);n++;}if(i%20000===0)await tick();}T0/=n;T1/=n;
  const th=(m,T)=>2*(75/800)*20*Math.sqrt(T/(2*Math.PI*m))*200,c0=S.cross[0]+S.crossB[0],c1=S.cross[1]+S.crossB[1],e0=th(1,T0),e1=th(4,T1);
  push(['Graham yasası (efüzyon akısı)','WCA, m = 1 ve m = 4, her biri 75; ortadaki çizgiden 200 τ boyunca geçişler','geçiş: hafif · ağır (kuram n L √(kT/2πm)); oran',fi0(c0)+' ('+fi0(e0)+') · '+fi0(c1)+' ('+fi0(e1)+'); '+f(c0/c1,2),'oran √4 = 2 (± %15); her biri kuramdan ± %12',ok(Math.abs(c0/c1/2-1)<0.15&&Math.abs(c0/e0-1)<0.12&&Math.abs(c1/e1-1)<0.12)]);}
 await tick();
 // 9. barometrik formül
 {const S=makeSys({N:64,Lx:160,Y:60,Ymax:60,lj:false,T:1,T0:1,th:'wall',g:0.05,m2:2,frac:0.5,seed:3});for(let i=0;i<4000;i++)step(S);let a=0,b=0,T=0,n=0;
  for(let i=0;i<120000;i++){step(S);if(i%10===0){let s0=0,s1=0;for(let j=0;j<S.N;j++){if(S.sp[j])s1+=S.y[j];else s0+=S.y[j];}a+=s0/32;b+=s1/32;T+=Tkin(S);n++;}if(i%20000===0)await tick();}
  a/=n;b/=n;T/=n;const ey=(l,H)=>1/l-H/(Math.exp(l*H)-1),e0=ey(0.05/T,60),e1=ey(0.1/T,60);
  push(['Barometrik dağılım','seyrek WCA gazı, g = 0,05; m = 1 ve m = 2 (her biri 32), 160 × 60 σ, duvarlar T = 1; 600 τ','ortalama yükseklik (σ): hafif · ağır',f(a,1)+' · '+f(b,1),f(e0,1)+' · '+f(e1,1)+' (n ∝ e^{−mgy/kT}, ölçülen T = '+f(T,3)+'; ± %8)',ok(Math.abs(a/e0-1)<0.08&&Math.abs(b/e1-1)<0.08&&a>b*1.4)]);}
 await tick();
 // 10. Joule serbest genleşmesi
 {const run=async(lj,N,T)=>{const S=makeSys({N,Lx:40,Y:30,Ymax:30,lj,T,th:'nve',left:true,part:{h0:0,h1:0},seed:8});for(let i=0;i<3000;i++)step(S);let t0=0;for(let i=0;i<2000;i++){step(S);t0+=Tkin(S);}t0/=2000;S.part.on=false;
   for(let i=0;i<30000;i++){step(S);if(i%15000===0)await tick();}let t1=0;for(let i=0;i<4000;i++){step(S);t1+=Tkin(S);}t1/=4000;return[t0,t1];};
  const[a0,a1]=await run(false,120,1),[b0,b1]=await run(true,200,1.2);
  push(['Joule serbest genleşmesi','duvar kaldırılır, gaz iki katı alana yayılır (NVE); WCA N = 120 ve LJ N = 200','T_son / T_ilk: itici · çekici',f(a1/a0,3)+' · '+f(b1/b0,3),'≈ 1 (± %3; ideal gaz) · < 0,97 (çekim işi soğutur)',ok(Math.abs(a1/a0-1)<0.03&&b1/b0<0.97)]);}
 await tick();
 // 11. ısı iletimi
 {const S=makeSys({N:300,Lx:40,Y:20,Ymax:20,lj:false,T:1.25,T0:2,T1:0.5,th:'grad',seed:12});for(let i=0;i<10000;i++)step(S);const nb=8,acc=new Float64Array(nb);let n=0;
  for(let i=0;i<40000;i++){step(S);if(i%10===0){const p=tProfile(S,nb);for(let k=0;k<nb;k++)acc[k]+=isNaN(p[k])?0:p[k];n++;}if(i%20000===0)await tick();}
  const pr=Array.from(acc,v=>v/n);let mono=true;for(let k=1;k<nb;k++)if(pr[k]>pr[k-1]+0.02)mono=false;const mid=(pr[3]+pr[4])/2;
  push(['Isı iletimi','sol duvar T = 2, sağ duvar T = 0,5; WCA N = 300; 200 τ','sıcaklık profili: ilk bölme · orta · son bölme',f(pr[0],2)+' · '+f(mid,2)+' · '+f(pr[nb-1],2),'tekdüze azalan, orta ≈ 1,25 (± 0,15)',ok(mono&&Math.abs(mid-1.25)<0.15&&pr[0]>pr[nb-1]+0.6)]);}
 await tick();
 // 12. vdW ve RK
 {const g=GAS.CO2,c=vdwCrit(g);
  push(['vdW kritik nokta, CO₂','Tc = 8a/27Rb, Pc = a/27b²','K · bar',f(c.Tc,1)+' · '+f(c.Pc,2),f(g.Tc,2)+' · '+f(g.Pc,2)+' (NIST; ± %1)',ok(Math.abs(c.Tc/g.Tc-1)<0.01&&Math.abs(c.Pc/g.Pc-1)<0.01)]);
  push(['vdW kritik hacim, CO₂','Vc = 3b; Zc = PcVc/RTc','L/mol; Zc',f(c.Vc,4)+'; '+f(c.Pc*c.Vc/(RLB*c.Tc),3),f(g.Vc,4)+'; '+f(g.Pc*g.Vc/(RLB*g.Tc),3)+' (NIST): vdW Zc = 3/8 verir, bilinen sapma',ok(Math.abs(c.Pc*c.Vc/(RLB*c.Tc)-0.375)<1e-9)]);
  const T=0.9*c.Tc,m=maxwell(g,T),mu=vdwMu(g,T,m.Vl)-vdwMu(g,T,m.Vg);
  push(['Maxwell eşit alan kuralı','T = 0,9 Tc','P_doy / Pc; μ_s − μ_g (bar·L/mol)',f(m.P/c.Pc,4)+'; '+mu.toExponential(1).replace('.',','),'μ eşitliği: |Δμ| < 10⁻⁶',ok(Math.abs(mu)<1e-6)]);
  const k=rkAB(g),Vc=RLB*g.Tc/(3*g.Pc),hh=1e-4*Vc,dP=(rkP(g,g.Tc,Vc+hh)-rkP(g,g.Tc,Vc-hh))/(2*hh)*Vc/g.Pc;
  push(['Redlich–Kwong, CO₂','Tc ve Pc’den kurulur; Vc = RTc / 3Pc noktasında','P(Vc) / Pc · (V/P) dP/dV',f(rkP(g,g.Tc,Vc)/g.Pc,4)+' · '+dP.toExponential(1).replace('.',','),'1 (± 10⁻³) · 0 (büküm noktası; Zc = 1/3)',ok(Math.abs(rkP(g,g.Tc,Vc)/g.Pc-1)<1e-3&&Math.abs(dP)<1e-3)]);
  const z1=zOfP(g,320,50,'vdw'),z2=zOfP(g,320,50,'rk');
  push(['Gerçek gaz sapması, CO₂','T = 320 K, P = 50 bar','Z: vdW · RK',f(z1,3)+' · '+f(z2,3),'ikisi de < 1 (çekim baskın), kök P’yi geri verir',ok(z1<1&&z2<1&&Math.abs(vdwP(g,320,z1*RLB*320/50)/50-1)<1e-6)]);}
 // 13. MB 3B
 {const M=GAS.N2.M,T=300;let s=0,s2=0;const n=20000,vm=3000;for(let k=0;k<n;k++){const v=(k+0.5)*vm/n,p=mb3(v,T,M)*vm/n;s+=p;s2+=p*v*v;}
  push(['N₂ ortalama karesel hızı','T = 300 K, 3B MB integrali','m/s (sayısal / √(3RT/M)) · normalizasyon',f(Math.sqrt(s2/s),1)+' / '+f(vrms(T,M),1)+' · '+f(s,5),'≈ 517 m/s · 1',ok(Math.abs(Math.sqrt(s2/s)/vrms(T,M)-1)<1e-4&&Math.abs(s-1)<1e-4)]);}
 // 14. atmosfer ve kaynama
 {const a=isa(11000),b=tBoil(isa(938).P),c=tBoil(101325);
  push(['Standart atmosfer (ISA)','troposfer: T = 288,15 − 6,5 h(km) K','P(11 km) (Pa) · T(11 km) (K)',f(a.P,0)+' · '+f(a.T,2),'22 632 · 216,65 (ISA tablosu)',ok(Math.abs(a.P-22632)<2&&Math.abs(a.T-216.65)<1e-6)]);
  push(['Suyun kaynama noktası','Antoine denklemi; deniz düzeyi ve Ankara (938 m, ISA basıncı)','°C',f(c,2)+' · '+f(b,1),'100,0 (± 0,05) · 96–97',ok(Math.abs(c-100)<0.05&&b>96&&b<97)]);}
 // 15. çevrimler
 {const o=otto(300,1e-3,9,1800,1.4),w=loopWork(o.path(4000)),cc=carnot(1800,300,1e-3,2e-3,1.4),wc=loopWork(cc.path(4000));
  push(['Otto ve Carnot çevrimi','1 mol ideal gaz, r = 9, γ = 1,4; 300 K ve 1800 K','Otto: ∮P dV / (Q_al − Q_ver) · verim · Carnot: ∮P dV / W',f(w/o.W,5)+' · '+f(o.eta,4)+' · '+f(wc/cc.W,5),'1 · 1 − r^{1−γ} = '+f(1-Math.pow(9,-0.4),4)+' · 1 (± 10⁻³)',ok(Math.abs(w/o.W-1)<1e-3&&Math.abs(wc/cc.W-1)<1e-3&&o.eta<cc.eta)]);}
 return rows;}
const fi0=v=>String(Math.round(v));
if(typeof module!=='undefined')module.exports={AR,VUNIT,TAUPS,GAS,makeSys,place,step,forces,energy,KE,Tkin,Pvir,area,speeds,mb2,ksD,condFrac,B2,mb3,vrms,vmean,vprob,vdwP,vdwCrit,spinodal,maxwell,vdwMu,addParticles,removeParticles,removeAt,SP2,rdf,rkAB,rkP,zOfP,isa,isaFull,pSatW,tBoil,otto,carnot,loopWork,mfp,bis,setSp,scaleT,countSp,TkinSp,tProfile,yProfile,PEg,setPot,potConst,Ymin,rng,gauss,RG,RLB,KB,NA,AMU,runTests};
/*CORE-END*/
