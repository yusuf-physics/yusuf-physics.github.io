/*CORE-START*/
// ---------- Bilim Lab 15 · Güneş Sistemi'nin oluşumu: çekirdek ----------
// Disk: Hayashi (1981) en küçük kütleli Güneş bulutsusu (MMSN), çarpanlarla. Büyüme: Ida ve Lin (2004) tipi yarı analitik çekirdek birikimi.
const AU=1.495978707e13,MSUN=1.98847e33,MEARTH=5.9722e27,YR=3.15576e7,G=6.674e-8;
const ME_MS=MEARTH/MSUN;
const PLAN=[['Merkür',0.387,0.0553],['Venüs',0.723,0.815],['Dünya',1,1],['Mars',1.524,0.1075],['Jüpiter',5.20,317.8],['Satürn',9.57,95.2],['Uranüs',19.17,14.5],['Neptün',30.18,17.1]];
function disk(P){const L=P.L??1,rs=2.7*Math.sqrt(L);return{
 T:r=>280*Math.pow(L,0.25)*Math.pow(r,-0.5),rsnow:rs,
 sg:(r,t)=>2400*P.fg*Math.pow(r,-1.5)*Math.exp(-t/P.tau),          // Ida ve Lin (2004) denk. 12, 48
 sd:r=>10*P.fd*(r<rs?1:4.2)*Math.pow(r,-1.5)};}                       // denk. 11 (η_ice = 4,2)
// yalıtım kütlesi (Ida ve Lin 2004 denk. 20–21; Δa = 10 r_H): M = 0,16 η^1,5 fd^1,5 a^0,75 M⊕
function Miso(sd1,a,b){b=b||10;return 0.16*Math.pow(b/10,1.5)*Math.pow(sd1/10,1.5)*Math.pow(a,0.75);}
// tanımdan sayısal yalıtım kütlesi: M = 2π a Δa Σd, Δa = b r_H(M), r_H = a (M/3M*)^(1/3)·2^(1/3)
function MisoDef(sd,a,b){b=b||10;let M=1;for(let i=0;i<200;i++){const rH=a*Math.cbrt(2*M*ME_MS/3),Mn=2*Math.PI*a*AU*b*rH*AU*sd/MEARTH;M=0.5*(M+Mn);}return M;}
// çekirdek büyüme zaman ölçeği (denk. 18, gezegenimsi 10^18 g): τ = 1,2e5 yıl η^-1 fd^-1 fg^-2/5 a^27/10 M^1/3
function tauAcc(a,M,eta,fd,fg){return 1.2e5/eta/fd*Math.pow(Math.max(fg,1e-4),-0.4)*Math.pow(a,2.7)*Math.cbrt(M);}
const Mcrit=mdot=>10*Math.pow(Math.max(mdot,1e-12)/1e-6,0.25);// denk. 33 (M⊕; Ṁ M⊕/yıl)
const tauKH=M=>1e9*Math.pow(M,-3);// denk. 34 (yıl)
const Mth=(a,L)=>120*Math.pow(a,0.75);// denk. 38: ısıl boşluk kütlesi (M⊕, M* = 1 M☉)
const Mnoiso=(a,fg)=>290*fg*Math.sqrt(a);// denk. 47: yerel olarak alınabilecek toplam gaz
function makeEmbryos(P){const D=disk(P),E=[];let a=P.rin??0.35;const rout=P.rout??40;while(a<rout){const ice=a>=D.rsnow,eta=ice?4.2:1,mi=Miso(10*P.fd*eta,a);const rH=a*Math.cbrt(2*mi*ME_MS/3);
  E.push({a,ice,eta,M:1e-4,Mc:1e-4,iso:mi,mdot:0,gas:false,tcrit:null,t10:null,done:false,cap:Math.min(Mth(a,P.L),Mnoiso(a,P.fg))});a+=Math.max(10*rH,0.01*a);}return E;}
function diskGasMass(P,rin,rout){return 4*Math.PI*2400*P.fg*AU*AU*(Math.sqrt(rout)-Math.sqrt(rin))/MSUN;}
// gaz akısı sınırı (bu sayfanın basitleştirmesi): diskin kalan gazı / τ
function mdotDisk(P,t){return diskGasMass(P,0.35,40)*MSUN/MEARTH/P.tau*Math.exp(-t/P.tau);}// M⊕/yıl
function stepAll(E,P,t,dt){const fgEff=P.fg*Math.exp(-t/P.tau),md=mdotDisk(P,t);
 // komşu bir dev gezegenin 5 Hill yarıçapı içindeki embriyolar gaz alamaz (bu sayfanın basitleştirmesi: boşluk açan dev, besleme bölgesini boşaltır)
 for(const e of E)e.starved=false;for(const g of E){if(g.M<30)continue;const rH=g.a*Math.cbrt(g.M*ME_MS/3);for(const e of E)if(e!==g&&e.M<g.M&&Math.abs(e.a-g.a)<5*rH)e.starved=true;}
 for(const e of E){if(e.done)continue;
  if(e.Mc<e.iso){const k=tauAcc(e.a,1,e.eta,P.fd,fgEff);const c1=Math.cbrt(e.Mc)+dt/(3*k);let Mn=c1*c1*c1;if(Mn>e.iso)Mn=e.iso;const dm=Mn-e.Mc;e.mdot=dm/dt;e.Mc=Mn;e.M+=dm;}else e.mdot=0;
  const mc=e.Mc>=e.iso?0:Mcrit(e.mdot);// denk. 33; yalıtımdan sonra 0 (Ida ve Lin)
  if(!e.gas&&e.Mc>=mc){e.gas=true;e.tcrit=t;}
  if(e.gas&&!e.starved){const cap=Math.min(e.cap,e.Mc+Mnoiso(e.a,fgEff)),rate=Math.min(e.M/tauKH(e.M),md),dM=Math.min(rate*dt,cap-e.M);if(dM>0)e.M+=dM;if(e.M>=e.cap)e.done=true;}
  if(e.t10==null&&e.Mc>=10)e.t10=t;}}
function runModel(P,tEnd,nSteps,cb){const E=makeEmbryos(P);let t=1e3;const lt0=3,lt1=Math.log10(tEnd);nSteps=nSteps||1500;for(let i=1;i<=nSteps;i++){const tn=10**(lt0+(lt1-lt0)*i/nSteps);stepAll(E,P,t,tn-t);t=tn;cb&&cb(E,t);}return E;}
// kütleçekimsel odaklanma: 2B yörünge integrasyonu ile yakalama parametresi
function captureB(Mb,R,v){// birimler: G=1; Mb, R, v
 const hit=b=>{let x=-60*R,y=b,vx=v,vy=0;const dt0=R/Math.max(v,Math.sqrt(2*Mb/R))*0.02;for(let i=0;i<400000;i++){const r=Math.hypot(x,y);if(r<=R)return true;if(x>60*R&&vx>0)return false;const dt=dt0*Math.max(1,r/R/4);
  const ax=-Mb*x/r**3,ay=-Mb*y/r**3;vx+=ax*dt/2;vy+=ay*dt/2;x+=vx*dt;y+=vy*dt;const r2=Math.hypot(x,y);vx+=-Mb*x/r2**3*dt/2;vy+=-Mb*y/r2**3*dt/2;}return false;};
 let lo=0,hi=R*Math.sqrt(1+2*Mb/R/(v*v))*2;for(let i=0;i<40;i++){const m=(lo+hi)/2;if(hit(m))lo=m;else hi=m;}return lo;}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const P0={fg:1,fd:1,tau:3e6,L:1};const D=disk(P0);
 push(['Kar çizgisi','T = 280 r^−½ K = 170 K','yarıçap (AU)',f(Math.pow(280/170,2),3)+' (model: '+f(D.rsnow,2)+')','2,7 (Hayashi 1981; Ida ve Lin 2004)']);
 {let m=0;const n=20000;for(let q=0;q<n;q++){const r=0.35*Math.pow(40/0.35,(q+0.5)/n),dr=r*Math.log(40/0.35)/n;m+=2*Math.PI*r*dr*AU*AU*D.sg(r,0);}push(['Diskin gaz kütlesi','0,35–40 AU, f = 1','M☉ (sayısal / analitik)',f(m/MSUN,4)+' / '+f(diskGasMass(P0,0.35,40),4),'≈ 0,019 (Hayashi MMSN’nin 1,4 katı)']);}
 push(['Yalıtım kütlesi, 1 AU','Σd = 7,1 g/cm², b = 10','M⊕ (formül / tanım)',f(Miso(7.1,1),3)+' / '+f(MisoDef(7.1,1),3),'≈ 0,1 (Kokubo ve Ida 2002)']);
 push(['Yalıtım kütlesi, 5,2 AU','Σd = 30·5,2^−1,5 g/cm²','M⊕ (formül / tanım)',f(Miso(30,5.2),2)+' / '+f(MisoDef(30*Math.pow(5.2,-1.5),5.2),2),'birkaç M⊕']);
 {const a=1,k=tauAcc(a,1,1,0.71,1);let M=1e-4,t=0;const dt=50;while(t<1e6){M+=M/(k*Math.cbrt(M))*dt;t+=dt;}const ex=Math.pow(Math.cbrt(1e-4)+1e6/(3*k),3);push(['Büyüme integratörü','1 AU, 1 milyon yıl','kesin / küçük adım',f(ex/M,4),'≈ 1 (Euler adımı hatası < 0,001)']);}
 await tick();
 {const an_=v=>Math.sqrt(1+2/(v*v)-2/(60*v*v));const b=captureB(1,1,0.5),an=an_(0.5);push(['Kütleçekimsel odaklanma','v_kaçış / v = 2,83, 2B yörünge','yakalama yarıçapı / R',f(b,4),f(an,4)+' (√(1 + v²kaç/v²), 60 R’den başlatma düzeltmeli)']);
  const b2=captureB(1,1,3),an2=an_(3);push(['Kütleçekimsel odaklanma','v_kaçış / v = 0,47','yakalama yarıçapı / R',f(b2,4),f(an2,4)]);}
 await tick();
 {const P={fg:2,fd:2,tau:3e6,L:1};const E=runModel(P,1e8,800);const g=E.filter(e=>e.M>50).sort((a,b)=>b.M-a.M);const inner=E.filter(e=>e.a<2);const mi=Math.max(...inner.map(e=>e.M));
  push(['Varsayılan disk (f = 2, τ = 3 My)','dev gezegenler (> 50 M⊕), 100 My',g.map(e=>f(e.a,1)+' AU').join(', '),g.map(e=>f(e.M,0)).join(', ')+' M⊕','Jüpiter 318 M⊕ (5,2 AU), Satürn 95 M⊕ (9,6 AU)']);
  push(['Varsayılan disk','2 AU içi embriyo sayısı / en büyüğü',String(inner.length),f(mi,2)+' M⊕','Dünya 1, Mars 0,107: son birleşme dev çarpışmalarla (modelde yok)']);
  const P1={fg:1,fd:1,tau:3e6,L:1},E1=runModel(P1,1e8,800);push(['Hafif disk (f = 1)','100 My sonra en büyük gezegen','M⊕',f(Math.max(...E1.map(e=>e.M)),1),'gaz devi yok: çekirdekler gaz dağılmadan büyüyemiyor']);
  const P3={fg:3,fd:3,tau:3e6,L:1},E3=runModel(P3,1e8,800),j=E3.filter(e=>e.t10!=null).sort((a,b)=>a.t10-b.t10)[0];
  push(['Ağır disk (f = 3)','ilk 10 M⊕ çekirdek','zaman (My)',f(j.t10/1e6,2)+' ('+f(j.a,1)+' AU)','Jüpiter: 20 M⊕ < 1 My (Kruijer vd. 2017)']);}
 push(['Kepler yasası','5,2 AU','dönem (yıl)',f(Math.pow(5.2,1.5),2),'11,86 (Jüpiter)']);
 return rows;}
if(typeof module!=='undefined')module.exports={AU,PLAN,disk,Miso,MisoDef,tauAcc,Mcrit,tauKH,Mth,makeEmbryos,diskGasMass,mdotDisk,stepAll,runModel,captureB,runTests};
/*CORE-END*/
