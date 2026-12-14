/*CORE-START*/
const TAU=2*Math.PI,HC=0.1973269804;// GeV fm
// Cornell potential V(r) = -kap*HC/r + sig*r   (r in fm, V in GeV, sig in GeV/fm)
// Eichten & Quigg (1995) parameter set: kappa = 0.52, a = 2.34 GeV^-1 (sigma = 1/a^2), m_c = 1.84 GeV, m_b = 5.18 GeV
const CORNELL={kap:0.52,sig:1/(2.34*2.34)/HC,mc:1.84,mb:5.18};
const Vc=(r,p)=>-p.kap*HC/r+p.sig*r;
const Fc=(r,p)=>p.kap*HC/(r*r)+p.sig;// GeV/fm (attractive)
// ---------- radial Schrodinger, finite differences + Sturm bisection ----------
// -(HC^2/2mu) u'' + [V(r) + l(l+1) HC^2/(2 mu r^2)] u = E u ; mu = m/2 for equal masses
function radialSetup(V,mu,l,R,N){const h=R/(N+1),t=HC*HC/(2*mu),d=new Float64Array(N),o=-t/(h*h);
 for(let i=0;i<N;i++){const r=(i+1)*h;d[i]=2*t/(h*h)+V(r)+l*(l+1)*t/(r*r);}return{d,o,h,N};}
function countBelow(S,x){let c=0,q=S.d[0]-x;if(q<0)c++;for(let i=1;i<S.N;i++){q=S.d[i]-x-S.o*S.o/(q===0?1e-300:q);if(q<0)c++;}return c;}
function eigK(S,k){// k-th eigenvalue (0-based)
 let lo=Infinity,hi=-Infinity;for(let i=0;i<S.N;i++){lo=Math.min(lo,S.d[i]-2*Math.abs(S.o));hi=Math.max(hi,S.d[i]+2*Math.abs(S.o));}
 for(let it=0;it<200&&hi-lo>1e-13*Math.max(1,Math.abs(hi));it++){const m=(lo+hi)/2;if(countBelow(S,m)>k)hi=m;else lo=m;}return(lo+hi)/2;}
function eigVec(S,E){// inverse iteration (Thomas algorithm)
 const N=S.N;let u=new Float64Array(N).fill(1);const s=E-1e-9*Math.max(1,Math.abs(E));
 for(let it=0;it<4;it++){const c=new Float64Array(N),y=new Float64Array(N);let b=S.d[0]-s;c[0]=S.o/b;y[0]=u[0]/b;
  for(let i=1;i<N;i++){b=S.d[i]-s-S.o*c[i-1];c[i]=S.o/b;y[i]=(u[i]-S.o*y[i-1])/b;}
  for(let i=N-2;i>=0;i--)y[i]-=c[i]*y[i+1];let n=0;for(let i=0;i<N;i++)n+=y[i]*y[i];n=Math.sqrt(n*S.h);for(let i=0;i<N;i++)y[i]/=n;u=y;}
 let s2=0;for(let i=0;i<N;i++)s2+=u[i];if(s2<0)for(let i=0;i<N;i++)u[i]=-u[i];return u;}
function levels(p,m,list,R=5,N=2400){// list of [n (radial, 1-based), l]; returns {E,M,rms,u,h}
 const mu=m/2,V=r=>Vc(r,p),out=[],cache={};
 for(const[n,l]of list){const S=cache[l]||(cache[l]=radialSetup(V,mu,l,R,N));const E=eigK(S,n-1),u=eigVec(S,E);let r2=0;for(let i=0;i<S.N;i++){const r=(i+1)*S.h;r2+=u[i]*u[i]*r*r*S.h;}
  out.push({n,l,E,M:2*m+E,rms:Math.sqrt(r2),u,h:S.h});}return out;}
// ---------- string breaking: two-level mixing (lattice picture) ----------
// E_string(r) = V(r) - V(rc) + Eb ; broken (two mesons) = Eb ; mixing g chosen so the gap at rc is dE = 0.33/rc (Bali et al. 2005)
function breakLevels(r,p,rc){const Eb=0,es=Vc(r,p)-Vc(rc,p)+Eb,g=0.33*HC/rc/2,a=(es+Eb)/2,b=Math.sqrt(((es-Eb)/2)**2+g*g);return{es,eb:Eb,lo:a-b,hi:a+b,g,
 wString:((es-Eb)/2<0?1:0)};}
function mixWeight(r,p,rc){const es=Vc(r,p)-Vc(rc,p),g=0.33*HC/rc/2,th=0.5*Math.atan2(2*g,-es);return Math.cos(th)**2;}// string content of ground state
// ---------- running coupling: 2-loop MSbar with flavour thresholds (matching continuous at m_q) ----------
const QM={c:1.27,b:4.18,t:172.6},MZ=91.1876;
function beta(a,nf){const b0=(33-2*nf)/(12*Math.PI),b1=(153-19*nf)/(24*Math.PI*Math.PI);return-a*a*(b0+b1*a);}// da/dlnQ^2
function runAs(a0,Q0,Q1){// RK4 in ln Q^2 across thresholds
 const th=[QM.c,QM.b,QM.t],nfAt=Q=>3+th.filter(m=>Q>m).length;let L=Math.log(Q0*Q0),L1=Math.log(Q1*Q1),a=a0;const n=Math.max(40,Math.ceil(Math.abs(L1-L)*60)),h=(L1-L)/n;
 for(let i=0;i<n;i++){const Q=Math.exp((L+h/2)/2),nf=nfAt(Q),k1=beta(a,nf),k2=beta(a+h/2*k1,nf),k3=beta(a+h/2*k2,nf),k4=beta(a+h*k3,nf);a+=h/6*(k1+2*k2+2*k3+k4);L+=h;}return a;}
// ---------- Lund string fragmentation in 1+1 dimensions ----------
// f(z) ~ (1-z)^a / z * exp(-b mT^2 / z), a = 0.68, b = 0.98 GeV^-2 (Pythia 8 defaults)
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function sampleZ(a,b,mT2,R){// rejection sampling against envelope (normalised max)
 let zmax=0,fmax=0;for(let i=1;i<200;i++){const z=i/200,f=(1-z)**a/z*Math.exp(-b*mT2/z);if(f>fmax){fmax=f;zmax=z;}}
 for(let k=0;k<100000;k++){const z=0.001+0.998*R(),f=(1-z)**a/z*Math.exp(-b*mT2/z);if(R()*fmax*1.05<f)return z;}return zmax;}
const HAD=[{n:'π',m:0.1396,w:0.62},{n:'ρ',m:0.775,w:0.26},{n:'K',m:0.4937,w:0.08},{n:'ω',m:0.7827,w:0.04}];
function fragment(W,o={}){const a=o.a??0.68,b=o.b??0.98,kap=o.kap??CORNELL.sig,spt=o.spt??0.335,R=o.R||rng(o.seed||7);
 let Wp=W,Wm=W,cp=0,cm=0;const had=[],vtx=[];const gauss=()=>Math.sqrt(-2*Math.log(R()+1e-300))*Math.cos(TAU*R());
 while(true){let u=R(),t=HAD[0];for(const h of HAD){if(u<h.w){t=h;break;}u-=h.w;}const px=spt*gauss()/Math.SQRT2,py=spt*gauss()/Math.SQRT2,mT2=t.m*t.m+px*px+py*py;
  if(Wp*Wm<(Math.sqrt(mT2)+0.6)**2){// finish: split the remaining string piece into two hadrons with exact 1+1D two-body kinematics
   const M=Math.sqrt(Wp*Wm),ys=0.5*Math.log(Wp/Wm);let m1=Math.sqrt(mT2),m2=Math.sqrt(0.1396**2+(spt*gauss())**2/2),t1=t,t2=HAD[0];
   if(M<m1+m2){m1=0.1396;t1=HAD[0];m2=0.1396;}
   if(M<m1+m2){had.push({t:'π',m:M,pp:Wp,pm:Wm,y:ys,last:1});break;}
   const E1=(M*M+m1*m1-m2*m2)/(2*M),q=Math.sqrt(Math.max(0,E1*E1-m1*m1)),y1=ys+Math.asinh(q/m1),y2=ys-Math.asinh(q/m2);
   const h1={t:t1.n,m:t1.m,pp:m1*Math.exp(y1),pm:m1*Math.exp(-y1),y:y1,last:1},h2={t:t2.n,m:t2.m,pp:m2*Math.exp(y2),pm:m2*Math.exp(-y2),y:y2,last:1};
   had.push(h1);vtx.push({xp:(W-cp-h1.pp)/kap,xm:(cm+h1.pm)/kap});had.push(h2);break;}
  const z=sampleZ(a,b,mT2,R),pp=z*Wp,pm=mT2/pp;if(pm>Wm)continue;Wp-=pp;Wm-=pm;cp+=pp;cm+=pm;
  had.push({t:t.n,m:t.m,pp,pm,y:0.5*Math.log(pp/pm),mT:Math.sqrt(mT2)});vtx.push({xp:(W-cp)/kap,xm:cm/kap});}
 let sp=0,sm=0;for(const h of had){sp+=h.pp;sm+=h.pm;}return{had,vtx,W,resP:sp-W,resM:sm-W};}
// expected charged multiplicity after decays (pi: 2/3 charged; rho -> 2 pi, 2/3 of rhos give 2 charged...; rough isospin averages)
const CHG={'π':2/3,'ρ':4/3,'K':0.5*1+0.5*(0.5*0.69*2),'ω':2*0.89};
function chargedAfterDecay(t){return CHG[t]??2/3;}
// ---------- tests ----------
async function runTests(cb){const rows=[],f=(v,d)=>v.toFixed(d).replace('.',','),p=CORNELL;
 // 1. pure Coulomb
 {const mu=0.5,k=0.52,S=radialSetup(r=>-k*HC/r,mu,0,20,6000);const E1=eigK(S,0),E2=eigK(S,1),ex=-mu*k*k/2;
  rows.push(['Saf Coulomb potansiyeli','κ = 0,52, μ = 0,5 GeV','E₁ ve E₂ (MeV): sayısal / analitik',f(E1*1000,2)+' / '+f(ex*1000,2)+' ; '+f(E2*1000,2)+' / '+f(ex/4*1000,2),'Bohr formülü −μκ²/2n²']);}
 cb&&cb(rows.slice());await new Promise(r=>setTimeout(r,0));
 // 2. pure linear: Airy zeros
 {const mu=0.92,F=p.sig,S=radialSetup(r=>F*r,mu,0,5,3000),sc=Math.cbrt(HC*HC*F*F/(2*mu)),az=[2.338107410,4.087949444,5.520559828];
  const e=az.map((a,i)=>eigK(S,i)/(sc*a)-1);rows.push(['Saf doğrusal potansiyel','σ = '+f(F,3)+' GeV/fm, l = 0','ilk üç seviye / Airy sıfırları − 1',e.map(x=>(x>=0?'+':'')+(x*1e5).toFixed(1).replace('.',',')).join(' ; ')+' ×10⁻⁵','0']);}
 cb&&cb(rows.slice());await new Promise(r=>setTimeout(r,0));
 // 3. quarkonium level spacings vs PDG (spin-averaged; the zero of V is free, so only differences are compared)
 const EXc=[['1S',1,0,3068.65],['1P',1,1,3525.37],['2S',2,0,3674.0]],EXb=[['1S',1,0,9444.97],['1P',1,1,9899.3],['2S',2,0,10017.3],['3S',3,0,10355.2]];
 for(const[nm,m,EX]of[['cc̄',p.mc,EXc],['bb̄',p.mb,EXb]]){const L=levels(p,m,EX.map(e=>[e[1],e[2]]));
  for(let i=1;i<EX.length;i++)rows.push([i>1?'':'Kuarkonyum '+nm,EX[i][0]+' − 1S (spin ortalaması)','aralık (MeV): Cornell / deney',Math.round((L[i].M-L[0].M)*1000)+' / '+Math.round(EX[i][3]-EX[0][3]),'±50 (spin, görelilik yok)']);
  rows.push(['','1S mutlak kütle','Cornell / deney (MeV)',Math.round(L[0].M*1000)+' / '+Math.round(EX[0][3]),'sabit kayma (V’nin sıfırı)']);
  cb&&cb(rows.slice());await new Promise(r=>setTimeout(r,0));}
 {const Lc=levels(p,p.mc,[[1,0]]),Lb=levels(p,p.mb,[[1,0]]);
  rows.push(['Bağlı durum boyutu','J/ψ ve Υ(1S)','√⟨r²⟩ (fm)',f(Lc[0].rms,3)+' ; '+f(Lb[0].rms,3),'~0,4 ve ~0,2']);}
 cb&&cb(rows.slice());await new Promise(r=>setTimeout(r,0));
 // 4. Sommer scale
 {let lo=0.1,hi=2;for(let i=0;i<80;i++){const m=(lo+hi)/2;(m*m*Fc(m,p)/HC>1.65)?hi=m:lo=m;}rows.push(['Sommer ölçeği r₀','r₀² F(r₀) = 1,65','r₀ (fm)',f(lo,3),'≈ 0,47–0,50 (örgü)']);
  rows.push(['Sicim gerilimi','σ = 1/a²','√σ (MeV) ; kuvvet',Math.round(Math.sqrt(p.sig*HC)*1000)+' ; '+f(p.sig*1.602176634e5/9.80665/1000,1)+' ton-kuvvet','√σ ≈ 420–440 MeV']);}
 // 5. running coupling
 {const a0=0.1180,aT=runAs(a0,MZ,1.77686),ab=runAs(a0,MZ,4.18),back=runAs(aT,1.77686,MZ);
  rows.push(['Akan bağlaşım αs','2 döngü, αs(M_Z) = 0,1180','αs(m_τ) ; αs(m_b)',f(aT,3)+' ; '+f(ab,3),'≈ 0,31–0,33 ; ≈ 0,22']);
  rows.push(['Akan bağlaşım, geri dönüş','m_τ → M_Z','|Δαs|',Math.abs(back-a0).toExponential(1),'0']);}
 cb&&cb(rows.slice());await new Promise(r=>setTimeout(r,0));
 // 6. Lund fragmentation
 {let N=0,maxR=0;const n=400;for(let s=1;s<=n;s++){const F=fragment(45.6,{seed:s*7919});N+=F.had.length;maxR=Math.max(maxR,Math.abs(F.resP),Math.abs(F.resM));}
  let ch=0;for(let s2=1;s2<=n;s2++){for(const h of fragment(45.6,{seed:s2*7919}).had)ch+=chargedAfterDecay(h.t);}
  rows.push(['Sicim parçalanması','√s = 91,2 GeV, 400 olay','birincil hadron ; bozunma sonrası yüklü',f(N/n,1)+' ; '+f(ch/n,1),'yüklü 21 (LEP); fark: gluon ışıması yok']);
  rows.push(['Enerji–momentum korunumu','her olayda','ışık konisi momentum farkı (GeV)',maxR.toExponential(1),'0']);
  let n1=0,n2=0;for(let s=1;s<=200;s++){n1+=fragment(10,{seed:s*31}).had.length;n2+=fragment(100,{seed:s*37}).had.length;}
  rows.push(['Çokluk büyümesi','√s 20 → 200 GeV','ortalama hadron sayısı',f(n1/200,1)+' → '+f(n2/200,1),'≈ ln s ile artar']);}
 cb&&cb(rows.slice());return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={CORNELL,HC,Vc,Fc,levels,radialSetup,eigK,breakLevels,mixWeight,runAs,fragment,runTests,MZ,QM};
