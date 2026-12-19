/*CORE-START*/
// ---------- Bilim Lab 27 · Elektrokimya: çekirdek ----------
// Sabitler: SI 2019 kesin değerleri. F = NA·e, R = NA·k.
const F=96485.33212,RG=8.314462618,T25=298.15,LN10=Math.LN10,ATM=101325;
// Standart indirgeme potansiyelleri (25 °C, 1 atm): P. Vanýsek, "Electrochemical Series", CRC Handbook of Chemistry and Physics.
// z: yarı tepkimedeki elektron sayısı. k: indirgenen her elektron başına tüketilen iyon (iyon yükseltgenmiş taraftaysa +, indirgenmiş taraftaysa −).
// q: iyonun yükü. M: metalin molar kütlesi (g/mol; gaz elektrotlarında yok). gr: indirgenen elektron başına oluşan gaz (mol; tüketiliyorsa −).
// D: iyonun difüzyon katsayısı (cm²/s, sonsuz seyreltme; temsili). wr: metal suyla tepkimeye girer ya da oksitle kaplanır.
// an: Butler–Volmer'de αn (yoksa z/2); i0: kendi değişim akım yoğunluğu (A/cm², yoksa kullanıcı ayarı).
const CP={
 Li:{n:'Li⁺/Li',ion:'Li⁺',E:-3.0401,z:1,k:1,q:1,M:6.94,D:1.03e-5,wr:1,rx:'Li⁺ + e⁻ ⇌ Li'},
 K:{n:'K⁺/K',ion:'K⁺',E:-2.931,z:1,k:1,q:1,M:39.098,D:1.96e-5,wr:1,rx:'K⁺ + e⁻ ⇌ K'},
 Ca:{n:'Ca²⁺/Ca',ion:'Ca²⁺',E:-2.868,z:2,k:0.5,q:2,M:40.078,D:0.79e-5,wr:1,rx:'Ca²⁺ + 2e⁻ ⇌ Ca'},
 Na:{n:'Na⁺/Na',ion:'Na⁺',E:-2.71,z:1,k:1,q:1,M:22.990,D:1.33e-5,wr:1,rx:'Na⁺ + e⁻ ⇌ Na'},
 Mg:{n:'Mg²⁺/Mg',ion:'Mg²⁺',E:-2.372,z:2,k:0.5,q:2,M:24.305,D:0.71e-5,wr:1,rx:'Mg²⁺ + 2e⁻ ⇌ Mg'},
 Al:{n:'Al³⁺/Al',ion:'Al³⁺',E:-1.662,z:3,k:1/3,q:3,M:26.982,D:0.54e-5,wr:1,rx:'Al³⁺ + 3e⁻ ⇌ Al'},
 Zn:{n:'Zn²⁺/Zn',ion:'Zn²⁺',E:-0.7618,z:2,k:0.5,q:2,M:65.38,D:0.70e-5,rx:'Zn²⁺ + 2e⁻ ⇌ Zn'},
 Fe:{n:'Fe²⁺/Fe',ion:'Fe²⁺',E:-0.447,z:2,k:0.5,q:2,M:55.845,D:0.72e-5,rx:'Fe²⁺ + 2e⁻ ⇌ Fe'},
 Cd:{n:'Cd²⁺/Cd',ion:'Cd²⁺',E:-0.4030,z:2,k:0.5,q:2,M:112.41,D:0.72e-5,rx:'Cd²⁺ + 2e⁻ ⇌ Cd'},
 Ni:{n:'Ni²⁺/Ni',ion:'Ni²⁺',E:-0.257,z:2,k:0.5,q:2,M:58.693,D:0.66e-5,rx:'Ni²⁺ + 2e⁻ ⇌ Ni'},
 Sn:{n:'Sn²⁺/Sn',ion:'Sn²⁺',E:-0.1375,z:2,k:0.5,q:2,M:118.71,D:0.7e-5,rx:'Sn²⁺ + 2e⁻ ⇌ Sn'},
 Pb:{n:'Pb²⁺/Pb',ion:'Pb²⁺',E:-0.1262,z:2,k:0.5,q:2,M:207.2,D:0.95e-5,rx:'Pb²⁺ + 2e⁻ ⇌ Pb'},
 H2:{n:'H⁺/H₂',ion:'H⁺',E:0,z:2,k:1,q:1,gas:'H₂',gr:0.5,D:9.31e-5,rx:'2H⁺ + 2e⁻ ⇌ H₂'},
 Cu:{n:'Cu²⁺/Cu',ion:'Cu²⁺',E:0.3419,z:2,k:0.5,q:2,M:63.546,D:0.714e-5,rx:'Cu²⁺ + 2e⁻ ⇌ Cu'},
 Ag:{n:'Ag⁺/Ag',ion:'Ag⁺',E:0.7996,z:1,k:1,q:1,M:107.8682,D:1.65e-5,rx:'Ag⁺ + e⁻ ⇌ Ag'},
 O2:{n:'O₂/H₂O',ion:'H⁺',E:1.229,z:4,k:1,q:1,gas:'O₂',gr:-0.25,D:9.31e-5,an:0.5,i0:1e-9,rx:'O₂ + 4H⁺ + 4e⁻ ⇌ 2H₂O'},
 Cl2:{n:'Cl₂/Cl⁻',ion:'Cl⁻',E:1.35827,z:2,k:-1,q:-1,gas:'Cl₂',gr:-0.5,D:2.03e-5,rx:'Cl₂ + 2e⁻ ⇌ 2Cl⁻'},
 Au:{n:'Au³⁺/Au',ion:'Au³⁺',E:1.498,z:3,k:1/3,q:3,M:196.96657,D:0.7e-5,rx:'Au³⁺ + 3e⁻ ⇌ Au'}
};
// Nernst: E = E° + (RT/F)·k·ln c  (gazlar 1 atm, etkinlik = derişim)
function nernst(id,c,T){const p=CP[id];return p.E+RG*T/F*p.k*Math.log(Math.max(c,1e-300));}
const nernstSlope=(T,n)=>RG*T*LN10/(n*F);
const dG=(n,E)=>-n*F*E;                       // J/mol
const lnK=(n,E,T)=>n*F*E/(RG*(T||T25));
// ---------- galvanik hücre ----------
// G: {L,R,VL,VR (L),T,Rint,Rload,open,i0 (A/cm²),A (cm²),dl (cm, difüzyon tabakası),m0 (g)}; s: {cL,cR,t,Q,dmL,dmR,gL,gR,bridge}
function galvState(G){return{cL:G.cL0,cR:G.cR0,t:0,Q:0,dmL:0,dmR:0,gL:0,gR:0,bridge:0,dead:''};}
function etaAct(id,I,G){const p=CP[id],an=p.an||p.z/2,i0=(p.i0||G.i0)*G.A;return RG*G.T/(an*F)*Math.asinh(I/(2*i0));}
// yüzey derişimi (mol/L): yükseltgenmede iyon k·I/F hızıyla üretilir, indirgenmede tüketilir
function surfC(id,c,I,ox,G){const p=CP[id],flux=p.k*I/(F*G.A);return c+(ox?1:-1)*flux*G.dl/p.D*1000;}
function solveI(G,s){const EL=nernst(G.L,s.cL,G.T),ER=nernst(G.R,s.cR,G.T),E=ER-EL;const o={E,EL,ER,I:0,V:E,etaA:0,etaC:0,conc:0,IR:0};
 if(G.open||!(Math.abs(E)>1e-13)||s.dead)return o;
 const sg=E>0?1:-1,an=sg>0?G.L:G.R,ca=sg>0?G.R:G.L,can=sg>0?s.cL:s.cR,cca=sg>0?s.cR:s.cL,Rt=G.Rint+G.Rload;
 const parts=I=>{const sa=surfC(an,can,I,true,G),sc=surfC(ca,cca,I,false,G);if(!(sa>0&&sc>0))return null;
  const Ea=nernst(an,sa,G.T),Ec=nernst(ca,sc,G.T),ea=etaAct(an,I,G),ec=etaAct(ca,I,G);return{Ea,Ec,ea,ec,f:(Ec-Ea)-ea-ec-I*Rt};};
 let lo=0,hi=Math.abs(E)/Rt;for(let i=0;i<70;i++){const m=0.5*(lo+hi),p=parts(m);if(p&&p.f>0)lo=m;else hi=m;}
 const I=lo,p=parts(I)||{Ea:sg>0?EL:ER,Ec:sg>0?ER:EL,ea:0,ec:0};o.I=sg*I;o.V=sg*I*G.Rload;o.etaA=p.ea;o.etaC=p.ec;o.conc=Math.abs(E)-(p.Ec-p.Ea);o.IR=I*G.Rint;return o;}
// dE/dQ (açık devre), kararlılık için
function dEdQ(G,s){const a=CP[G.L],b=CP[G.R];return-RG*G.T/(F*F)*(a.k*a.k/(G.VL*Math.max(s.cL,1e-300))+b.k*b.k/(G.VR*Math.max(s.cR,1e-300)));}
function applyQ(G,s,dq){const a=CP[G.L],b=CP[G.R],ne=dq/F;// dq>0: elektronlar L'den R'ye (L yükseltgenir)
 s.cL+=a.k*ne/G.VL;s.cR-=b.k*ne/G.VR;if(a.M)s.dmL-=ne/a.z*a.M;if(b.M)s.dmR+=ne/b.z*b.M;if(a.gas)s.gL-=a.gr*ne;if(b.gas)s.gR+=b.gr*ne;s.bridge+=ne;s.Q+=dq;}
// zaman adımı: orta nokta (RK2); iyon miktarı adım başına en çok %frac değişir, dQ·|dE/dQ| ≤ 0,1|E|
function galvStep(G,s,dt,frac){frac=frac||0.02;let rem=dt,n=0;const a=CP[G.L],b=CP[G.R];
 while(rem>1e-12&&n<6000){n++;const o=solveI(G,s);const I=o.I;if(I===0||s.dead){s.t+=rem;rem=0;break;}
  const rL=Math.abs(a.k*I/F/G.VL)/Math.max(s.cL,1e-300),rR=Math.abs(b.k*I/F/G.VR)/Math.max(s.cR,1e-300);
  let h=Math.min(rem,frac/Math.max(rL,rR,1e-30),0.1*Math.abs(o.E)/(Math.abs(I)*Math.abs(dEdQ(G,s))+1e-300));
  const sv=Object.assign({},s);applyQ(G,s,I*h/2);const I2=solveI(G,s).I;Object.assign(s,sv);applyQ(G,s,I2*h);s.t+=h;rem-=h;
  // anot metali bitti mi?
  if(a.M&&G.m0+s.dmL<=0){s.dead='Sol elektrot tamamen çözündü.';}if(b.M&&G.m0+s.dmR<=0){s.dead='Sağ elektrot tamamen çözündü.';}
  if(s.cL<=0||s.cR<=0){s.cL=Math.max(s.cL,1e-300);s.cR=Math.max(s.cR,1e-300);}}
 return n;}
// Q yük geçtikten sonra beklenen derişimler ve açık devre E (analitik)
function galvAnalytic(G,Q){const a=CP[G.L],b=CP[G.R],ne=Q/F,cL=G.cL0+a.k*ne/G.VL,cR=G.cR0-b.k*ne/G.VR;return{cL,cR,E:nernst(G.R,cR,G.T)-nernst(G.L,cL,G.T)};}
// ---------- elektroliz ----------
const H2O={dH:285830,S:{H2O:69.95,H2:130.68,O2:205.152}};// CODATA (Cox, Wagman vd. 1984)
const dS_w=H2O.S.H2+0.5*H2O.S.O2-H2O.S.H2O;      // J/(mol K), H2O(s) → H2 + ½O2
const Erev_w=T=>(H2O.dH-T*dS_w)/(2*F);
const Etn_w=()=>H2O.dH/(2*F);
// HER değişim akım yoğunlukları (log10 A/cm², asidik çözelti; Kita 1966 derlemesi, yaklaşık)
const HER={Pt:{n:'Platin',l:-3.3,b:0.03},Ni:{n:'Nikel',l:-5.2,b:0.12},Cu:{n:'Bakır',l:-7.4,b:0.12},Zn:{n:'Çinko',l:-10.5,b:0.12},Hg:{n:'Cıva',l:-11.9,b:0.12}};
// tepkime: {lab, eq(P,T), i0, b25 (V/dekad), z, irr (yalnız ileri yönde), iL(P) (sınır akım yoğunluğu), prod:{ad, mol/e⁻, M (g/mol) ya da gaz}}
function bv(eta,i0,b){return i0*(Math.pow(10,eta/b)-Math.pow(10,-eta/b));}
const SYS={
 su:{n:'Su',A:10,R:0.5,
  an:[{id:'oer',lab:'2H₂O → O₂ + 4H⁺ + 4e⁻',eq:(P,T)=>Erev_w(T),i0:()=>1e-8,b25:0.12,irr:1,prod:{ad:'O₂',pe:0.25,gas:1}}],
  ca:[{id:'her',lab:'2H⁺ + 2e⁻ → H₂',eq:()=>0,i0:P=>10**HER[P.cat].l,b25:P=>HER[P.cat].b,irr:1,prod:{ad:'H₂',pe:0.5,gas:1}}]},
 bakir:{n:'Bakır kaplama',A:20,R:0.3,
  an:[{id:'cuox',lab:'Cu → Cu²⁺ + 2e⁻',eq:(P,T)=>nernst('Cu',P.cCu,T),i0:()=>1e-3,b25:0.059,prod:{ad:'Cu (çözünen)',pe:0.5,M:63.546}}],
  ca:[{id:'cured',lab:'Cu²⁺ + 2e⁻ → Cu',eq:(P,T)=>nernst('Cu',P.cCu,T),i0:()=>1e-3,b25:0.059,iL:P=>2*F*CP.Cu.D*P.cCu*1e-3/0.005,prod:{ad:'Cu',pe:0.5,M:63.546}},
      {id:'her',lab:'2H⁺ + 2e⁻ → H₂',eq:()=>0,i0:()=>10**HER.Cu.l,b25:0.12,irr:1,prod:{ad:'H₂',pe:0.5,gas:1}}]},
 tuz:{n:'Tuzlu su (klor-alkali)',A:10,R:0.1,
  an:[{id:'cl',lab:'2Cl⁻ → Cl₂ + 2e⁻',eq:(P,T)=>nernst('Cl2',P.cNa,T),i0:()=>1e-3,b25:0.04,irr:1,prod:{ad:'Cl₂',pe:0.5,gas:1}},
      {id:'oer',lab:'2H₂O → O₂ + 4H⁺ + 4e⁻ (pH 3)',eq:(P,T)=>Erev_w(T)-RG*T/F*LN10*3,i0:()=>5e-6,b25:0.12,irr:1,prod:{ad:'O₂',pe:0.25,gas:1}}],
  ca:[{id:'her',lab:'2H₂O + 2e⁻ → H₂ + 2OH⁻',eq:(P,T)=>-0.8277-RG*T/F*Math.log(10),i0:()=>1e-3,b25:0.10,irr:1,prod:{ad:'H₂',pe:0.5,gas:1}}]}
};
const bOf=(r,P,T)=>(typeof r.b25==='function'?r.b25(P):r.b25)*T/T25;
// elektrotta tepkime akım yoğunlukları (A/cm², pozitif = istenen yön)
function partial(r,E,P,T,anode){const eq=r.eq(P,T),eta=anode?E-eq:eq-E;let i=bv(eta,r.i0(P),bOf(r,P,T));if(r.irr&&i<0)i=0;if(r.iL&&i>0){const L=r.iL(P);i=i/(1+i/L);}return i;}
function solveEl(list,I,P,T,A,anode){const tot=E=>list.reduce((s,r)=>s+partial(r,E,P,T,anode),0)*A;
 const eqs=list.map(r=>r.eq(P,T));let lo=Math.min(...eqs)-2,hi=Math.max(...eqs)+2;if(!anode){lo=Math.min(...eqs)-3;hi=Math.max(...eqs)+1;}
 for(let i=0;i<90;i++){const m=0.5*(lo+hi),v=tot(m);if(anode?(v<I):(v>I))lo=m;else hi=m;}
 const E=0.5*(lo+hi);return{E,parts:list.map(r=>partial(r,E,P,T,anode)*A)};}
function electro(sys,P,I){const S=SYS[sys],T=P.T,A=S.A;const a=solveEl(S.an,I,P,T,A,true),c=solveEl(S.ca,I,P,T,A,false);
 const ea0=S.an[0].eq(P,T),ec0=S.ca[0].eq(P,T),Rs=S.R*(P.Rf||1);
 const sa=a.parts.reduce((x,y)=>x+y,0)||1,sc=c.parts.reduce((x,y)=>x+y,0)||1;
 return{Ea:a.E,Ec:c.E,erev:ea0-ec0,etaA:a.E-ea0,etaC:ec0-c.E,IR:I*Rs,V:a.E-c.E+I*Rs,fa:a.parts.map((v,i)=>I>0?v/sa:(i?0:1)),fc:c.parts.map((v,i)=>I>0?v/sc:(i?0:1)),A};}
// Faraday: Q yükü için ürün miktarları (mol), verimlerle
function products(sys,P,I,t){const S=SYS[sys],o=electro(sys,P,I),q=I*t/F,out=[];S.an.forEach((r,i)=>out.push({ad:r.prod.ad,mol:q*o.fa[i]*r.prod.pe,M:r.prod.M,gas:r.prod.gas,side:'anot'}));S.ca.forEach((r,i)=>out.push({ad:r.prod.ad,mol:q*o.fc[i]*r.prod.pe,M:r.prod.M,gas:r.prod.gas,side:'katot'}));return{o,out};}
const gasVol=(mol,T)=>mol*RG*T/ATM*1000;// L, 1 atm
// ---------- piller (temsili deşarj eğrileri; düşük akımda, anma kapasitesine göre) ----------
const BAT=[
 {id:'daniell',n:'Daniell hücresi',ch:'Zn | ZnSO₄ || CuSO₄ | Cu',Vn:1.10,Vc:null,wh:null,whl:null,re:0,rc:0,pk:1,ion:'SO₄²⁻',an:'Zn',ca:'Cu'},
 {id:'alk',n:'Alkalin',ch:'Zn | KOH | MnO₂',Vn:1.5,Vc:0.9,wh:[85,190],whl:[250,434],re:0,rc:0.30,pk:1.3,ion:'OH⁻',pts:[[0,1.58],[0.04,1.47],[0.2,1.36],[0.5,1.23],[0.8,1.11],[0.93,1.01],[1,0.9]]},
 {id:'pb',n:'Kurşun–asit',ch:'Pb | H₂SO₄ | PbO₂',Vn:2.1,Vc:1.75,wh:[30,50],whl:[60,75],re:1,rc:0.08,pk:1.25,ion:'H⁺, SO₄²⁻',pts:[[0,2.13],[0.05,2.08],[0.3,2.04],[0.6,1.99],[0.85,1.93],[0.95,1.86],[1,1.75]]},
 {id:'nimh',n:'NiMH',ch:'MH | KOH | NiOOH',Vn:1.2,Vc:1.0,wh:[100,100],whl:[401,401],re:1,rc:0.05,pk:1.05,ion:'OH⁻',pts:[[0,1.40],[0.03,1.31],[0.1,1.27],[0.5,1.22],[0.8,1.19],[0.92,1.14],[0.97,1.08],[1,1.0]]},
 {id:'nmc',n:'Li-iyon (NMC)',ch:'C₆ | LiPF₆ (organik) | LiNiMnCoO₂',Vn:3.6,Vc:3.0,wh:[205,205],whl:[580,580],re:1,rc:0.07,pk:1.03,ion:'Li⁺',pts:[[0,4.20],[0.05,4.08],[0.2,3.93],[0.5,3.73],[0.75,3.61],[0.9,3.49],[0.97,3.27],[1,3.0]]},
 {id:'lfp',n:'LiFePO₄',ch:'C₆ | LiPF₆ (organik) | LiFePO₄',Vn:3.2,Vc:2.5,wh:[90,172],whl:[396,396],re:1,rc:0.04,pk:1.02,ion:'Li⁺',pts:[[0,3.50],[0.03,3.36],[0.1,3.31],[0.5,3.28],[0.85,3.23],[0.95,3.12],[0.98,2.95],[1,2.5]]},
 {id:'limn',n:'Lityum–MnO₂ (düğme pil)',ch:'Li | organik | MnO₂',Vn:3.0,Vc:2.0,wh:[150,330],whl:[300,710],re:0,rc:0.5,pk:1.2,ion:'Li⁺',pts:[[0,3.22],[0.04,3.06],[0.3,2.96],[0.7,2.86],[0.9,2.72],[0.97,2.5],[1,2.0]]}
];
// monoton kübik (Fritsch–Carlson) ara değerleme
function mono(P){const n=P.length,x=P.map(p=>p[0]),y=P.map(p=>p[1]),d=[],m=[];for(let i=0;i<n-1;i++)d.push((y[i+1]-y[i])/(x[i+1]-x[i]));m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:(d[i-1]+d[i])/2;
 for(let i=0;i<n-1;i++){if(d[i]===0){m[i]=m[i+1]=0;continue;}const a=m[i]/d[i],b=m[i+1]/d[i],h=a*a+b*b;if(h>9){const t=3/Math.sqrt(h);m[i]=t*a*d[i];m[i+1]=t*b*d[i];}}
 return X=>{if(X<=x[0])return y[0];if(X>=x[n-1])return y[n-1];let i=0;while(X>x[i+1])i++;const h=x[i+1]-x[i],t=(X-x[i])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h*m[i]+(-2*t3+3*t2)*y[i+1]+(t3-t2)*h*m[i+1];};}
const ED0=CP.Cu.E-CP.Zn.E;
BAT.forEach(b=>{b.f=b.id==='daniell'?(x=>ED0+RG*T25/(2*F)*Math.log(Math.max(1-x,1e-12)/(1+x))):mono(b.pts);});
// C-oranında kullanılabilir kapasite oranı (Peukert benzeri, 0,2C'ye göre) ve gerilim
const capFrac=(b,C)=>Math.min(1,Math.pow(Math.max(C,1e-3)/0.2,1-b.pk));
function batV(b,x,C){const cf=capFrac(b,C);return b.f(Math.min(1,x/cf))-b.rc*C;}
function batEnergy(b,C){const cf=capFrac(b,C),n=2000,vc=b.Vc||0;let E=0,x=0;for(let i=0;i<n;i++){const xm=(i+0.5)/n*cf;const v=batV(b,xm,C);if(v<vc||xm>=0.9995&&b.id==='daniell')break;E+=v*cf/n;x=(i+1)/n*cf;}return{E,x,Vm:x>0?E/x:0};}
// ---------- korozyon: Evans diyagramı (deniz suyu, pH 8; temsili kinetik) ----------
const COR={
 fe:{E:nernst('Fe',1e-6,T25),i0:1e-8,b:0.06},
 o2:{E:1.229-0.0592*8,i0:1e-10,b:0.12},
 h2:{E:-0.0592*8,i0:1e-9,b:0.12},
 cpl:{yok:null,zn:{n:'Çinko (kurban anot)',E:-0.78,i0:1e-5,b:0.03,M:65.38,z:2},cu:{n:'Bakır',E:nernst('Cu',1e-6,T25),i0:1e-6,b:0.06,M:63.546,z:2}}
};
function corrIc(E,iL){const k=COR.o2.i0*Math.pow(10,(COR.o2.E-E)/COR.o2.b),o=1/(1/k+1/iL);const h=E<COR.h2.E?COR.h2.i0*(Math.pow(10,(COR.h2.E-E)/COR.h2.b)-1):0;return o+h;}
function corrIa(m,E){return Math.max(0,m.i0*(Math.pow(10,(E-m.E)/m.b)-Math.pow(10,(m.E-E)/m.b)));}// yalnız çözünme (deniz suyunda metal birikmesi yok)
// karışık potansiyel: çelik (alan 1) + eş metal (alan r); toplam anodik = toplam katodik
function corrode(cpl,r,iL){const m=COR.cpl[cpl];const net=E=>corrIa(COR.fe,E)-corrIc(E,iL)+(m?r*(corrIa(m,E)-corrIc(E,iL)):0);
 let lo=-1.6,hi=0.6;for(let i=0;i<100;i++){const c=0.5*(lo+hi);if(net(c)>0)hi=c;else lo=c;}const E=0.5*(lo+hi);
 const iFe=Math.max(0,corrIa(COR.fe,E)),iM=m?Math.max(0,corrIa(m,E)):0;return{E,iFe,iM,ic:corrIc(E,iL),Eag:E-0.25};}
const mmYr=(i,M,z,rho)=>i*M/(z*F*rho)*365.25*86400*10;// i: A/cm² → mm/yıl
const capAh=(M,z)=>z*F/M/3.6;// Ah/kg (teorik)
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const tick=()=>new Promise(r=>setTimeout(r,0));
 const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const ex=(v,d)=>{const e=Math.floor(Math.log10(Math.abs(v)));return f(v/10**e,d)+'×10^'+e;};
 push(['Daniell hücresi E°','Zn | Zn²⁺ (1 M) || Cu²⁺ (1 M) | Cu, 25 °C','E° (V)',f(nernst('Cu',1,T25)-nernst('Zn',1,T25),4),'1,10 (ders kitabı); 0,3419 + 0,7618 = 1,1037 (CRC)']);
 {const dGf=-147.21-64.98;push(['E° ile ΔG° tutarlılığı','ΔfG°: Zn²⁺ −147,21, Cu²⁺ +64,98 kJ/mol','E° = −ΔG°/nF (V)',f(-dGf*1000/(2*F),4),'1,1037 (CRC tablosu); fark < 5 mV']);}
 push(['Suyun ayrışma gerilimi','CODATA ΔfH° ve S° değerlerinden, 25 °C','E°ters / E°ısı-nötr (V)',f(Erev_w(T25),4)+' / '+f(Etn_w(),4),'1,229 / 1,481']);
 {const T=T25,E1=nernst('Ag',1,T),E2=nernst('Ag',0.1,T),C1=nernst('Cu',1,T),C2=nernst('Cu',0.1,T);push(['Nernst eğimi, 25 °C','[Ag⁺] ve [Cu²⁺] 1 M → 0,1 M','mV / on kat (n = 1 / n = 2)',f((E1-E2)*1000,2)+' / '+f((C1-C2)*1000,2),'59,16 / 29,58']);
  const T5=323.15;push(['Nernst eğimi, 50 °C','n = 1','mV / on kat',f((nernst('Ag',1,T5)-nernst('Ag',0.1,T5))*1000,2),'64,12 (= ln10 · RT/F)']);}
 push(['Denge sabiti','Zn + Cu²⁺ ⇌ Zn²⁺ + Cu, n = 2','K = exp(nFE°/RT)',ex(Math.exp(lnK(2,1.10)),1)+' (E° = 1,10) · '+ex(Math.exp(lnK(2,ED0)),1)+' (1,1037)','≈ 1,5×10^37']);
 await tick();
 // Sn | Pb hücresi dengeye kadar boşaltılır
 {const G={L:'Sn',R:'Pb',cL0:0.1,cR0:0.1,VL:0.1,VR:0.1,T:T25,Rint:1,Rload:1,open:false,i0:1e-3,A:10,dl:0.02,m0:20};const s=galvState(G);galvStep(G,s,4e6);const K=Math.exp(lnK(2,CP.Pb.E-CP.Sn.E));
  push(['Boşalan hücre dengeye ulaşır','Sn | Sn²⁺ (0,1 M) || Pb²⁺ (0,1 M) | Pb, 46 gün','[Sn²⁺] / [Pb²⁺]',f(s.cL/s.cR,4)+' (E = '+f(solveI(G,s).E*1e6,2)+' µV)',f(K,4)+' = K']);}
 await tick();
 {const G={L:'Cu',R:'Cu',cL0:0.01,cR0:1,VL:0.1,VR:0.1,T:T25,Rint:10,Rload:10,open:false,i0:1e-3,A:10,dl:0.02,m0:20};const s=galvState(G),E0=solveI(G,s).E;for(let k=0;k<400;k++)galvStep(G,s,1e6);
  const G2=Object.assign({},G,{cL0:0.5,cR0:0.5});
  push(['Derişim hücresi','Cu | Cu²⁺ 0,01 M || 1 M | Cu','başlangıç E (mV) / eşit derişimde E',f(E0*1000,2)+' / '+f(solveI(G2,galvState(G2)).E*1000,3),'59,16 / 0']);
  push(['Derişim hücresi boşalınca','eşit hacimler, 4×10^8 s','son derişimler (M)',f(s.cL,4)+' / '+f(s.cR,4),'0,5050 / 0,5050']);}
 await tick();
 {const G={L:'Zn',R:'Cu',cL0:1,cR0:1,VL:0.1,VR:0.1,T:T25,Rint:10,Rload:10,open:false,i0:1e-3,A:10,dl:0.02,m0:20};
  const s=galvState(G);let qi=0;const dt=600;for(let t=0;t<72*3600;t+=dt){const i1=solveI(G,s).I;galvStep(G,s,dt);const i2=solveI(G,s).I;qi+=0.5*(i1+i2)*dt;}
  const qZn=-s.dmL/CP.Zn.M*2*F,qCu=s.dmR/CP.Cu.M*2*F,qC=(1-s.cR)*G.VR*2*F;
  push(['Yük korunumu (Daniell, 72 saat)','R = 10 + 10 Ω','∫I dt / Zn kaybı / Cu kazancı / Cu²⁺ azalması (C)',[qi,qZn,qCu,qC].map(v=>f(v,1)).join(' / '),'hepsi eşit (∫I dt yamuk kuralıyla)']);
  const an=galvAnalytic(G,s.Q),Os=Object.assign({},G,{open:true});
  push(['Açık devre gerilimi = Nernst','aynı hücre, Q = '+f(s.Q,0)+' C sonra','E (V): simülasyon / analitik',f(solveI(Os,s).E,6)+' / '+f(an.E,6),'eşit']);
  const s2=galvState(G);galvStep(G,s2,72*3600,0.002);push(['Zaman adımı yakınsaması','adım sınırı %2 → %0,2','72 saatte geçen yük (C)',f(s.Q,2)+' / '+f(s2.Q,2),'fark < %0,1']);
  push(['Elektronötrallik','her iki kapta','iyon yükü değişimi − köprü anyonları (mol)',f(Math.abs(CP.Zn.q*(s.cL-1)*G.VL-s.bridge),12)+' / '+f(Math.abs(-CP.Cu.q*(s.cR-1)*G.VR-s.bridge),12),'0']);}
 await tick();
 {const P={T:T25,cCu:0.8,cat:'Pt',cNa:5},o=products('bakir',P,1,3600);const m=o.out.find(x=>x.ad==='Cu').mol*63.546;
  push(['Faraday yasası: bakır kaplama','1 A, 1 saat, 0,8 M CuSO₄','biriken Cu (g)',f(m,4)+' (verim %'+f(o.o.fc[0]*100,2)+')','1,1855 = 3600 · 63,546 / (2 · 96485)']);
  const o5=products('bakir',P,6,3600);push(['Sınır akımı aşılırsa','6 A (0,3 A/cm²), aynı banyo','Cu akım verimi',' %'+f(o5.o.fc[0]*100,1),'< %100: katotta H₂ da çıkar']);}
 {const P={T:T25,cat:'Pt'},o=products('su',P,1,3600);const h=o.out.find(x=>x.ad==='H₂').mol,ox=o.out.find(x=>x.ad==='O₂').mol;
  push(['Suyun elektrolizi','1 A, 1 saat, 25 °C, 1 atm','H₂ / O₂ hacmi (L), oran',f(gasVol(h,T25),4)+' / '+f(gasVol(ox,T25),4)+', '+f(h/ox,3),'0,4564 / 0,2282, 2,000']);
  push(['Normal koşullarda','0 °C, 1 atm','H₂ hacmi (L)',f(gasVol(h,273.15),4),'0,4181 (22,414 L/mol)']);
  push(['Akım → 0 limiti','Pt elektrotlar','hücre gerilimi (V) / E°ters',f(electro('su',P,1e-13).V,4)+' / '+f(Erev_w(T25),4),'eşit']);
  const Pz={T:T25,cat:'Zn'};push(['Elektrot malzemesi','1 A, katot Pt → Zn','hücre gerilimi (V)',f(electro('su',P,1).V,3)+' → '+f(electro('su',Pz,1).V,3),'Zn’de H₂ aşırı gerilimi çok büyük']);}
 {const P={T:T25,cNa:5},o=electro('tuz',P,4);push(['Klor-alkali hücresi','5 M NaCl, 0,4 A/cm², 10 M NaOH','E°ters / hücre gerilimi (V), Cl₂ verimi',f(o.erev,3)+' / '+f(o.V,2)+', %'+f(o.fa[0]*100,1),'≈ 2,2 / ≈ 3 (membran hücreleri)']);}
 push(['Kurşun–asit E°','PbO₂/PbSO₄ 1,6913; PbSO₄/Pb −0,3588','E° (V)',f(1.6913+0.3588,4),'2,05']);
 push(['Teorik anot kapasitesi','Zn / Al / Mg','Ah/kg',[['Zn',65.38,2],['Al',26.982,3],['Mg',24.305,2]].map(a=>f(capAh(a[1],a[2]),0)).join(' / '),'820 / 2980 / 2205']);
 push(['Demir korozyonu','1 µA/cm², ρ = 7,87 g/cm³','mm/yıl',f(mmYr(1e-6,55.845,2,7.87),4),'0,0116']);
 {const a=corrode('yok',0,15e-6),b=corrode('zn',0.02,15e-6),c=corrode('cu',1,15e-6);
  push(['Deniz suyunda çelik','O₂ sınır akımı 15 µA/cm²','korozyon hızı (mm/yıl), E (V, Ag/AgCl)',f(mmYr(a.iFe,55.845,2,7.87),3)+', '+f(a.Eag,3),'0,1–0,2 (tipik); ≈ −0,6 ile −0,7']);
  push(['Kurban anot','çinko, alan oranı %2','E (V, Ag/AgCl) / çelik hızı (mm/yıl)',f(b.Eag,3)+' / '+f(mmYr(b.iFe,55.845,2,7.87),5),'≤ −0,80 (koruma ölçütü)']);
  push(['Tehlikeli eşleşme','bakır, alan oranı 1','çelik hızı / yalnız çelik',f(c.iFe/a.iFe,2)+' kat','≈ 2 (katot alanı iki katına çıktı)']);}
 return rows;}
if(typeof module!=='undefined')module.exports={F,RG,T25,CP,nernst,nernstSlope,dG,lnK,galvState,solveI,galvStep,galvAnalytic,Erev_w,Etn_w,HER,SYS,electro,products,gasVol,BAT,batV,batEnergy,capFrac,COR,corrode,corrIa,corrIc,mmYr,capAh,runTests};
/*CORE-END*/
