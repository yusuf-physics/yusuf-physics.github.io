/*CORE-START*/
// ---------- Bilim Lab 21 · Gaz yasaları ve moleküler dinamik: çekirdek ----------
// MD indirgenmiş birimlerde: σ = 1, ε = 1, m = 1, k_B = 1. Argon eşlemesi: σ = 3,405 Å, ε/k = 119,8 K, m = 39,948 u.
const KB=1.380649e-23,NA=6.02214076e23,RG=8.314462618,RLB=0.08314462618,AMU=1.66053907e-27;
const AR={sig:3.405e-10,epsK:119.8,m:39.948};
const VUNIT=Math.sqrt(AR.epsK*KB/(AR.m*AMU));             // hız birimi √(ε/m) ≈ 158 m/s
const TAUPS=AR.sig*Math.sqrt(AR.m*AMU/(AR.epsK*KB))*1e12;  // zaman birimi ≈ 2,16 ps
// Gerçek gazlar: van der Waals a (bar·L²/mol²), b (L/mol): CRC Handbook (LibreTexts tablo A8). Kritik noktalar: NIST Chemistry WebBook.
// M (g/mol); Tc (K), Pc (bar) ölçülen; Vc (L/mol) ölçülen (yalnız CO₂ ve He için, NIST).
const GAS={
 He:{n:'Helyum',f:'He',a:0.0346,b:0.0238,M:4.0026,Tc:5.2,Pc:2.274,Vc:1/17.40},
 Ar:{n:'Argon',f:'Ar',a:1.355,b:0.03201,M:39.948,Tc:150.86,Pc:48.98},
 N2:{n:'Azot',f:'N₂',a:1.370,b:0.0387,M:28.0134,Tc:126.2,Pc:34.0},
 O2:{n:'Oksijen',f:'O₂',a:1.382,b:0.03186,M:31.998,Tc:154.6,Pc:50.4},
 CH4:{n:'Metan',f:'CH₄',a:2.300,b:0.04301,M:16.043,Tc:190.6,Pc:46.0},
 CO2:{n:'Karbondioksit',f:'CO₂',a:3.658,b:0.04286,M:44.0095,Tc:304.18,Pc:73.80,Vc:0.0919},
 H2O:{n:'Su buharı',f:'H₂O',a:5.537,b:0.03049,M:18.015,Tc:647.1,Pc:220.6}};
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
function gauss(R){let u=0;while(u<1e-12)u=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R());}
// ---------- sistem ----------
function makeSys(o){o=o||{};const cap=o.cap||800;const S={Lx:o.Lx||40,Ymax:o.Ymax||60,Y:o.Y||40,U:0,Yt:o.Y||40,umax:o.umax||0.5,pm:o.pm||'fixed',Mp:o.Mp||40,Pext:o.Pext||0.05,
 lj:o.lj??true,dt:o.dt||0.005,th:o.th||'nve',T0:o.T0??1,tau:o.tau||0.5,R:rng(o.seed||1),cap,N:0,t:0,
 x:new Float64Array(cap),y:new Float64Array(cap),vx:new Float64Array(cap),vy:new Float64Array(cap),ax:new Float64Array(cap),ay:new Float64Array(cap),nb:new Uint8Array(cap),
 pe:0,vir:0,imp:0,plen:0,work:0,heat:0};
 setPot(S,S.lj);place(S,o.N??200,o.T??S.T0);forces(S);return S;}
// LJ: kaydırılmış kuvvet (shifted-force) biçimi, rc = 2,5σ: kuvvet ve enerji kesmede sürekli. WCA (ideal gaza yakın): rc = 2^{1/6}σ, yalnız itme.
function potConst(lj){const rc=lj?2.5:Math.pow(2,1/6),r6=Math.pow(rc,-6);return{rc,ush:4*r6*(r6-1),fc:lj?24*r6*(2*r6-1)/rc:0};}
function setPot(S,lj){S.lj=lj;const c=potConst(lj);S.rc=c.rc;S.ush=c.ush;S.fc=c.fc;}
const uLJ=(r,c)=>{if(r>=c.rc)return 0;const s6=Math.pow(r,-6);return 4*s6*(s6-1)-c.ush+(r-c.rc)*c.fc;};
function Ymin(S){return Math.max(3,S.N*0.95/S.Lx);}
function place(S,N,T){N=Math.min(N,S.cap);S.N=0;const R=S.R;let tries=0;
 const hmin=Math.max(Ymin({N,Lx:S.Lx}),S.Y);
 while(S.N<N&&tries<200000){tries++;const x=0.5+R()*(S.Lx-1),y=0.5+R()*(Math.min(S.Y,hmin)-1);let ok=true;for(let j=0;j<S.N;j++){const dx=S.x[j]-x,dy=S.y[j]-y;if(dx*dx+dy*dy<1.1){ok=false;break;}}
  if(ok){S.x[S.N]=x;S.y[S.N]=y;S.N++;}}
 if(S.N<N){// sıkı paketleme: üçgen örgü
  S.N=0;const a=1.08,nx=Math.floor((S.Lx-0.6)/a);for(let k=0;S.N<N;k++){const r=Math.floor(k/nx),c=k%nx;S.x[S.N]=0.5+c*a+(r%2)*a/2;S.y[S.N]=0.5+r*a*0.866;S.N++;}}
 for(let i=0;i<S.N;i++){S.vx[i]=gauss(R)*Math.sqrt(T);S.vy[i]=gauss(R)*Math.sqrt(T);}scaleT(S,T);}
function addParticles(S,k,T){let added=0;for(let t=0;t<4000&&added<k&&S.N<S.cap;t++){const x=0.5+S.R()*(S.Lx-1),y=0.5+S.R()*(S.Y-1);let ok=true;for(let j=0;j<S.N;j++){const dx=S.x[j]-x,dy=S.y[j]-y;if(dx*dx+dy*dy<1.2){ok=false;break;}}
 if(ok){const i=S.N++;S.x[i]=x;S.y[i]=y;S.vx[i]=gauss(S.R)*Math.sqrt(T);S.vy[i]=gauss(S.R)*Math.sqrt(T);S.ax[i]=0;S.ay[i]=0;added++;}}forces(S);return added;}
function removeParticles(S,k){S.N=Math.max(2,S.N-k);forces(S);}
function KE(S){let k=0;for(let i=0;i<S.N;i++)k+=S.vx[i]*S.vx[i]+S.vy[i]*S.vy[i];return k/2;}
const Tkin=S=>KE(S)/S.N;// 2B: ⟨KE⟩ = N k T (iki serbestlik derecesi)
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
function wallOut(S){return Math.sqrt(S.T0)*Math.sqrt(-2*Math.log(Math.max(1e-12,S.R())));}
function step(S){const n=S.N,dt=S.dt,h=dt/2,x=S.x,y=S.y,vx=S.vx,vy=S.vy,ax=S.ax,ay=S.ay,Lx=S.Lx,th=S.th==='wall';
 for(let i=0;i<n;i++){vx[i]+=ax[i]*h;vy[i]+=ay[i]*h;x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;}
 // piston
 if(S.pm==='free'){S.U+=-S.Pext*Lx/S.Mp*dt;S.Y+=S.U*dt;}
 else if(S.pm==='driven'){const d=S.Yt-S.Y;S.U=Math.abs(d)<1e-9?0:Math.max(-S.umax,Math.min(S.umax,d/(5*dt)));S.Y+=S.U*dt;}else S.U=0;
 const ym=Ymin(S);if(S.Y<ym){S.Y=ym;if(S.U<0)S.U=0;}if(S.Y>S.Ymax){S.Y=S.Ymax;if(S.U>0)S.U=0;}
 let imp=0,heat=0,work=0;const Y=S.Y;
 for(let i=0;i<n;i++){
  if(x[i]<0){const v=-vx[i];if(th){const o=wallOut(S),t=gauss(S.R)*Math.sqrt(S.T0),r=Math.min(dt,-x[i]/v);heat+=(o*o+t*t-vx[i]*vx[i]-vy[i]*vy[i])/2;imp+=v+o;x[i]=o*r;y[i]+=(t-vy[i])*r;vx[i]=o;vy[i]=t;}else{x[i]=-x[i];imp+=2*v;vx[i]=v;}}
  else if(x[i]>Lx){const v=vx[i];if(th){const o=wallOut(S),t=gauss(S.R)*Math.sqrt(S.T0),r=Math.min(dt,(x[i]-Lx)/v);heat+=(o*o+t*t-vx[i]*vx[i]-vy[i]*vy[i])/2;imp+=v+o;x[i]=Lx-o*r;y[i]+=(t-vy[i])*r;vx[i]=-o;vy[i]=t;}else{x[i]=2*Lx-x[i];imp+=2*v;vx[i]=-v;}}
  if(y[i]<0&&vy[i]<0){const v=-vy[i];if(th){const o=wallOut(S),t=gauss(S.R)*Math.sqrt(S.T0),r=Math.min(dt,-y[i]/v);heat+=(o*o+t*t-vx[i]*vx[i]-vy[i]*vy[i])/2;imp+=v+o;y[i]=o*r;x[i]+=(t-vx[i])*r;if(x[i]<0)x[i]=0;else if(x[i]>Lx)x[i]=Lx;vy[i]=o;vx[i]=t;}else{y[i]=-y[i];imp+=2*v;vy[i]=v;}}
  else if(y[i]<0)y[i]=-y[i];
  else if(y[i]>Y){y[i]=2*Y-y[i];if(y[i]<0)y[i]=0;const v=vy[i];if(v>S.U){let nv;if(S.pm==='free'){const M=S.Mp;nv=((1-M)*v+2*M*S.U)/(1+M);S.U=((M-1)*S.U+2*v)/(1+M);}else nv=2*S.U-v;imp+=v-nv;work+=(nv*nv-v*v)/2;vy[i]=nv;}}}
 S.imp+=imp;S.plen+=2*(Lx+Y)*dt;S.heat+=heat;S.work+=work;
 forces(S);
 for(let i=0;i<n;i++){vx[i]+=ax[i]*h;vy[i]+=ay[i]*h;}
 if(S.th==='ber'){const t=Tkin(S),l=Math.sqrt(Math.max(0.8,Math.min(1.25,1+dt/S.tau*(S.T0/Math.max(t,1e-9)-1))));if(l!==1){for(let i=0;i<n;i++){vx[i]*=l;vy[i]*=l;}S.heat+=t*n*(l*l-1);}}
 S.t+=dt;}
function energy(S){return KE(S)+S.pe+(S.pm==='free'?S.Mp*S.U*S.U/2+S.Pext*S.Lx*S.Y:0);}
const area=S=>S.Lx*S.Y;
const Pvir=(S,T)=>(S.N*T+S.vir/2)/area(S);// 2B virial: PA = NkT + (1/2) Σ r·F
function speeds(S){const v=new Float64Array(S.N);for(let i=0;i<S.N;i++)v[i]=Math.hypot(S.vx[i],S.vy[i]);return v;}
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
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1. NVE enerji korunumu
 {const run=dt=>{const S=makeSys({N:200,Lx:40,Y:40,Ymax:40,lj:true,T:1,dt,seed:7});for(let i=0;i<Math.round(2/dt);i++)step(S);const E0=energy(S),k0=KE(S);let s2=0,n=0,last=0;const ns=Math.round(40/dt);for(let i=0;i<ns;i++){step(S);if(i%10===0){const e=energy(S)-E0;s2+=e*e;n++;last=e;}}return{rms:Math.sqrt(s2/n)/k0,dr:last/k0};};
  const a=run(0.005);await tick();const b=run(0.0025);
  push(['Enerji korunumu (NVE)','LJ, N = 200, 40 τ, dt = 0,005','|ΔE| / KE: rms; 40 τ sonra',f(a.rms*1e4,1)+' ×10⁻⁴; '+f(Math.abs(a.dr)*1e4,1)+' ×10⁻⁴','10⁻³ düzeyi, büyüyen kayma yok (hız Verlet)']);
  push(['Enerji korunumu, küçük adım','aynı, dt = 0,0025','|ΔE| / KE: rms',f(b.rms*1e4,1)+' ×10⁻⁴','dt ile küçülür (duvar çarpmaları ideal dt² ölçeklemeyi bozar)']);}
 await tick();
 // 2. eşbölüşüm ve MB dağılımı (NVE), ısı banyosu duvarlarının sıcaklığı
 {const S=makeSys({N:300,Lx:40,Y:40,Ymax:40,lj:false,T:1.5,seed:3});for(let i=0;i<2000;i++)step(S);let kx=0,ky=0,n=0;const vs=[];
  for(let i=0;i<20000;i++){step(S);if(i%20===0){let a=0,b=0;for(let j=0;j<S.N;j++){a+=S.vx[j]**2;b+=S.vy[j]**2;}kx+=a/2/S.N;ky+=b/2/S.N;n++;}if(i%400===0)for(let j=0;j<S.N;j++)vs.push(Math.hypot(S.vx[j],S.vy[j]));if(i%10000===0)await tick();}
  kx/=n;ky/=n;
  push(['Eşbölüşüm (2B)','WCA, NVE, N = 300, ρ = 0,19 σ⁻², 100 τ','⟨½mvₓ²⟩ / ⟨½mv_y²⟩ (kT birimiyle)',f(kx/(kx+ky),4)+' / '+f(ky/(kx+ky),4),'0,5000 / 0,5000 (her eksene ½kT)']);
  const D=ksD(vs,kx+ky);push(['Maxwell–Boltzmann (2B)','aynı koşul, n = '+vs.length+' hız','Kolmogorov–Smirnov D',f(D,4),'< '+f(1.36/Math.sqrt(vs.length),4)+' (%5 eşiği)']);}
 await tick();
 {const S=makeSys({N:100,Lx:20,Y:20,Ymax:20,lj:false,T:0.5,T0:1.5,th:'wall',seed:4});for(let i=0;i<4000;i++)step(S);let t=0,n=0;for(let i=0;i<80000;i++){step(S);if(i%20===0){t+=Tkin(S);n++;}if(i%20000===0)await tick();}
  push(['Isı banyosu duvarları','WCA, N = 100, T₀ = 1,5, başlangıç T = 0,5; 400 τ','⟨KE⟩ / N (kT)',f(t/n,3),'1,500 (2B: ⟨KE⟩ = NkT)']);}
 await tick();
 // 3. seyrek gaz basıncı: duvara aktarılan momentum ve virial (NVE)
 {const S=makeSys({N:200,Lx:80,Y:80,Ymax:80,lj:false,T:1.5,seed:3});for(let i=0;i<2000;i++)step(S);S.imp=0;S.plen=0;let T=0,vir=0,n=0;
  for(let i=0;i<30000;i++){step(S);if(i%10===0){T+=Tkin(S);vir+=S.vir;n++;}if(i%15000===0)await tick();}
  T/=n;vir/=n;const A=area(S),ideal=S.N*T/A,Pw=S.imp/S.plen,Pv=(S.N*T+vir/2)/A,b2=B2(T,false);
  push(['Seyrek gaz basıncı','WCA, N = 200, A = 80×80 σ², T = '+f(T,2),'PA / NkT (duvar / virial)',f(Pw/ideal,3)+' / '+f(Pv/ideal,3),f(1+b2*S.N/A,3)+' (1 + B₂ρ, B₂ = '+f(b2,3)+' σ²)']);}
 await tick();
 // 4. Boyle: alan yarıya, sıcaklık sabit
 {const P=async(Y)=>{const S=makeSys({N:150,Lx:80,Y,Ymax:Y,lj:false,T:1,T0:1,th:'wall',seed:11});for(let i=0;i<3000;i++)step(S);let s=0,t=0,n=0;for(let i=0;i<30000;i++){step(S);if(i%10===0){const tk=Tkin(S);s+=Pvir(S,tk);t+=tk;n++;}if(i%15000===0)await tick();}return[s/n,t/n];};
  const[p1,t1]=await P(80);const[p2,t2]=await P(40);const b2=B2(1,false);
  push(['Boyle yasası','WCA, N = 150, duvar T = 1, alan 80×80 → 80×40','(P₂ / P₁) / (T₂ / T₁)',f(p2/p1/(t2/t1),3),f((1+b2*150/3200)/(1+b2*150/6400)*2,3)+' (ideal 2; B₂ düzeltmeli)']);}
 await tick();
 // 5. adyabatik sıkıştırma: 2B tek atomlu gazda γ = 2, T A^{γ−1} sabit
 {const S=makeSys({N:120,Lx:40,Y:80,Ymax:80,lj:false,T:1,th:'nve',pm:'driven',umax:0.1,seed:5});S.Yt=80;const S0A=area(S);for(let i=0;i<2000;i++)step(S);let t0=0;for(let i=0;i<2000;i++){step(S);t0+=Tkin(S);}t0/=2000;S.Yt=40;
  let k=0;while(Math.abs(S.Y-40)>1e-6&&k<400000){step(S);k++;if(k%40000===0)await tick();}let t1=0;for(let i=0;i<2000;i++){step(S);t1+=Tkin(S);}t1/=2000;
  push(['Adyabatik sıkıştırma','NVE, alan yarıya, yavaş piston','T_son / T_ilk',f(t1/t0,3),'ideal 2,000 (2B: γ = 2, T·A sabit); dışlanan alanla '+f((S0A-S.N*B2(1.5,false))/(S0A/2-S.N*B2(1.5,false)),3)]);}
 await tick();
 // 6. yoğuşma: LJ, düşük T
 {const S=makeSys({N:256,Lx:32,Y:32,Ymax:32,lj:true,T:1,T0:0.35,th:'ber',tau:0.2,seed:9});for(let i=0;i<20000;i++){step(S);if(i%10000===0)await tick();}const cf=condFrac(S);let z=0,n=0;for(let i=0;i<4000;i++){step(S);if(i%10===0){z+=Pvir(S,Tkin(S))*area(S)/(S.N*Tkin(S));n++;}}
  push(['Yoğuşma (LJ)','ρ = 0,25 σ⁻², T* = 0,35 (Tc* ≈ 0,5)','yoğun fazdaki oran / Z',f(cf,2)+' / '+f(z/n,2),'> 0,5 ve Z < 1 (çekim baskın)']);}
 await tick();
 // 7. van der Waals kritik sabitleri, CO₂
 {const g=GAS.CO2,c=vdwCrit(g);push(['vdW kritik sıcaklık, CO₂','Tc = 8a / 27Rb','K',f(c.Tc,1),f(g.Tc,2)+' (NIST)']);
  push(['vdW kritik basınç, CO₂','Pc = a / 27b²','bar',f(c.Pc,2),f(g.Pc,2)+' (NIST)']);
  push(['vdW kritik hacim, CO₂','Vc = 3b; Zc = PcVc/RTc','L/mol; Zc',f(c.Vc,4)+'; '+f(c.Pc*c.Vc/(RLB*c.Tc),3),f(g.Vc,4)+'; '+f(g.Pc*g.Vc/(RLB*g.Tc),3)+' (NIST): vdW bilinen biçimde sapar']);
  const T=0.9*c.Tc,m=maxwell(g,T),mu=vdwMu(g,T,m.Vl)-vdwMu(g,T,m.Vg);
  push(['Maxwell eşit alan kuralı','T = 0,9 Tc','P_doy / Pc; μ_s − μ_g (bar·L/mol)',f(m.P/c.Pc,4)+'; '+mu.toExponential(1).replace('.',','),'μ eşitliği: 0 (iki koşul aynı noktayı vermeli)']);}
 // 8. N₂ ortalama karesel hız
 {const M=GAS.N2.M,T=300;let s=0,s2=0;const n=20000,vm=3000;for(let k=0;k<n;k++){const v=(k+0.5)*vm/n,p=mb3(v,T,M)*vm/n;s+=p;s2+=p*v*v;}
  push(['N₂ ortalama karesel hızı','T = 300 K, 3B MB integrali','m/s (sayısal / √(3RT/M))',f(Math.sqrt(s2/s),1)+' / '+f(vrms(T,M),1),'≈ 517 m/s; normalizasyon '+f(s,5)]);}
 return rows;}
if(typeof module!=='undefined')module.exports={AR,VUNIT,TAUPS,GAS,makeSys,place,step,forces,energy,KE,Tkin,Pvir,area,speeds,mb2,ksD,condFrac,B2,mb3,vrms,vmean,vprob,vdwP,vdwCrit,spinodal,maxwell,vdwMu,addParticles,runTests};
/*CORE-END*/
