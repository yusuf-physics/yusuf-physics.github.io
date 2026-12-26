/*CORE-START*/
// ---------- Bilim Lab 51 · Kalp ve dolaşım: çekirdek ----------
// Birimler: basınç mmHg, hacim mL, zaman s, akış mL/s, direnç mmHg·s/mL, esneklik (kompliyans) mL/mmHg, elastans mmHg/mL.
// Model: dört odacıklı zamanla değişen elastans kalbi (Suga–Sagawa) + dört damar bölmesi (sistemik arter/ven, pulmoner arter/ven),
// kapakçıklar diyot + direnç. Kalbin aktivasyonu ritim üretecinin P (kulakçık) ve QRS (karıncık) olaylarıyla tetiklenir.
const DEF={HR:72,PR:0.16,axis:60,
 Ees:3.0,V0:10,Al:0.30,Bl:0.032,      // sol karıncık: uç-sistolik elastans, sıfır basınç hacmi, diyastolik üstel eğri P = A(e^{B(V−V0)} − 1)
 EesR:0.60,V0r:10,Ar:0.25,Br:0.022,    // sağ karıncık
 Ela:0.30,Elmin:0.13,V0la:5,Era:0.25,Ermin:0.10,V0ra:5, // kulakçıklar (doğrusal)
 Csa:1.25,Rsa:1.1,Csv:55,Rv:0.025,Cpa:2.6,Rp:0.09,Cpv:16,Rpv:0.008,
 Rmv:0.006,Rav:0.007,Rtv:0.005,Rpvv:0.004,Gmr:0,Gar:0,
 Vs:885,  // toplam "gerilmiş" kan hacmi (damarların gerilmesine giden kısım + odacık hacimleri)
 rsa:0,st:0,hyperK:0};
// Stergiopulos (1996) çift Hill aktivasyonu; süre RR ile √ ölçeklenir (QT ~ √RR)
const ACTN=(()=>{let m=0;for(let t=0;t<1;t+=0.0005){const a=Math.pow(t/0.2152,1.32),b=Math.pow(t/0.3616,27.4);m=Math.max(m,a/(1+a)/(1+b));}return m;})();
function act(t,T){if(t<=0)return 0;const s=0.8*Math.sqrt(Math.max(0.25,Math.min(2,T))/0.8);const a=Math.pow(t/(0.269*s),1.32),b=Math.pow(t/(0.452*s),27.4);return a/(1+a)/(1+b)/ACTN;}
function actA(t){if(t<=0||t>0.4)return 0;const a=Math.pow(t/0.06,2),b=Math.pow(t/0.11,12);return a/(1+a)/(1+b)/0.735;}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---------- RİTİM ÜRETECİ ----------
// olay: {t, ch:'A'|'V', k: tür, w: geniş QRS mi, c: iletildi mi (A için)}
const RHY={sinus:'Normal sinüs ritmi',af:'Atriyal fibrilasyon',flutter:'Atriyal flutter (2:1)',avb1:'1. derece AV blok',wenck:'2. derece AV blok, Mobitz I (Wenckebach)',mobitz2:'2. derece AV blok, Mobitz II (3:2)',chb:'3. derece (tam) AV blok',vt:'Ventriküler taşikardi',bigem:'Ventriküler bigemine'};
class Rhythm{constructor(P,ect,seed){this.P=P;this.ect=(ect||[]).slice().sort((a,b)=>a.t-b.t);this.L=10;this.rng=mulberry(seed||5);this.ev=[];this.nextP=0.1;this.lastV=-1;this.wk=0;this.cnt=0;this.vNext=0.3;this.loopDone=-1;this.eq=[];this.horizon=0;}
 RR(t){const b=60/this.P.HR;return b*(1+this.P.rsa*0.08*Math.sin(2*Math.PI*0.25*t));}
 pushV(t,k,w){if(t-this.lastV<0.26)return false;this.ev.push({t,ch:'V',k,w:!!w});this.lastV=t;return true;}
 // t1'e kadar olay üret
 gen(t1){const P=this.P,m=P.mode||'sinus';
  if(m==='af'){while(this.vNext<t1){const mean=60/Math.max(40,P.HR);let r;do{r=mean*(0.55+0.9*this.rng()+0.25*(this.rng()-0.5));}while(r<0.33);this.pushV(this.vNext,'af',false);this.vNext+=r;}return;}
  if(m==='flutter'){while(this.nextP<t1){const tp=this.nextP;this.ev.push({t:tp,ch:'A',k:'fl',c:this.cnt%2===0});if(this.cnt%2===0)this.pushV(tp+0.18,'sinus',false);this.cnt++;this.nextP+=0.2;}return;}
  if(m==='vt'){while(this.nextP<t1){this.ev.push({t:this.nextP,ch:'A',k:'sinus',c:false});this.nextP+=this.RR(this.nextP);}while(this.vNext<t1){this.pushV(this.vNext,'vt',true);this.vNext+=60/180;}return;}
  if(m==='chb'){while(this.nextP<t1){this.ev.push({t:this.nextP,ch:'A',k:'sinus',c:false});this.nextP+=this.RR(this.nextP);}while(this.vNext<t1){this.pushV(this.vNext,'esc',true);this.vNext+=60/38;}return;}
  // sinüs ailesi (+ kullanıcının ektopik atımları, 10 s'lik döngüde tekrarlanır)
  while(true){const loop=Math.floor(this.nextP/this.L);if(loop>this.loopDone){for(let L=this.loopDone+1;L<=loop+1;L++)for(const e of this.ect)this.eq.push({t:L*this.L+e.t,k:e.k});this.eq.sort((a,b)=>a.t-b.t);this.loopDone=loop+1;}
   while(this.eq.length&&this.eq[0].t<this.lastV-0.001)this.eq.shift();
   const e=this.eq[0];const tp=this.nextP;
   if(e&&e.k!=='drop'&&e.t<tp){if(e.t>=t1)return;this.eq.shift();
    if(e.k==='pac'){this.ev.push({t:e.t,ch:'A',k:'pac',c:e.t+P.PR-this.lastV>=0.26});this.pushV(e.t+0.14,'pac',false);this.nextP=e.t+this.RR(e.t);}
    else if(e.k==='pvc'){this.pushV(e.t,'pvc',true);}
    continue;}
   if(tp>=t1)return;
   let pr=P.PR,cond=true;
   if(m==='avb1')pr=0.30;
   else if(m==='wenck'){const seq=[0.16,0.26,0.32];if(this.wk<3)pr=seq[this.wk];else cond=false;this.wk=(this.wk+1)%4;}
   else if(m==='mobitz2'){cond=(this.cnt%3)!==2;}
   else if(m==='bigem'){if(this.cnt%2===1){/* bu sinüs atımından önce PVC */}}
   for(const d of this.eq)if(d.k==='drop'&&Math.abs(d.t-tp)<this.RR(tp)/2){cond=false;this.eq.splice(this.eq.indexOf(d),1);break;}
   if(cond&&tp+pr-this.lastV<Math.min(0.45,0.6*this.RR(tp)))cond=false; // karıncık refrakter: P iletilmez (tam telafi edici duraklama)
   this.ev.push({t:tp,ch:'A',k:'sinus',c:cond});if(cond)this.pushV(tp+pr,'sinus',false);
   if(m==='bigem'&&cond){this.eq.push({t:tp+pr+0.45*this.RR(tp),k:'pvc'});this.eq.sort((a,b)=>a.t-b.t);}
   this.cnt++;this.nextP=tp+this.RR(tp);}}}
// ---------- DOLAŞIM ----------
const CH=['lv','la','rv','ra','sa','sv','pa','pv'];
class Circ{constructor(P,ect,seed){this.P=Object.assign({},DEF,P);this.R=new Rhythm(this.P,ect,seed);this.t=0;
  // başlangıç dağılımı (yaklaşık denge)
  const P_=this.P,f=P_.Vs/885;this.V={lv:120*f,la:50*f,rv:125*f,ra:45*f,sa:110*f,sv:0,pa:40*f,pv:130*f};let s=0;for(const k of CH)if(k!=='sv')s+=this.V[k];this.V.sv=Math.max(10,P_.Vs-s);
  this.vA=[];this.vV=[];this.lastA=-9;this.prevA=-9;this.lastV=-9;this.prevV=-9;this.Tv=60/P_.HR;this.wideV=false;this.wideP=false;this.ip=0;
  this.p={};this.q={};this.ea=0;this.ev=0;this.beats=[];this.cur=null;this.events=[];this.mvOpen=true;this.avOpen=false;this.press();}
 activations(){const t=this.t;// olayları uygula
  this.R.gen(t+1);const E=this.R.ev;while(this.ip<E.length&&E[this.ip].t<=t){const e=E[this.ip++];
   if(e.ch==='A'&&e.k!=='fl'&&e.k!=='af'&&(this.P.mode||'sinus')!=='af'){this.prevA=this.lastA;this.lastA=e.t;}
   if(e.ch==='A'&&e.k==='fl'){this.prevA=this.lastA;this.lastA=e.t;}
   if(e.ch==='V'){const T=e.t-this.lastV;this.prevV=this.lastV;this.lastV=e.t;this.prevW=this.wideV;this.wideV=e.w;this.prevT=this.Tv;this.Tv=Math.max(0.25,Math.min(2,T>0&&T<3?T:60/this.P.HR));this.beatStart(e);}}
  const fl=(this.P.mode==='flutter')?0.45:1,af=this.P.mode==='af';
  this.ea=af?0:Math.max(actA(t-this.lastA),actA(t-this.prevA))*fl;
  const w=this.wideV?0.8:1,wp=this.prevW?0.8:1;this.ev=Math.max(act(t-this.lastV,this.Tv)*w,act(t-this.prevV,this.prevT||this.Tv)*wp);}
 press(){const P=this.P,V=this.V,p=this.p,ev=this.ev,ea=this.ea;
  const pas=(A,B,v,v0)=>A*(Math.exp(B*(v-v0))-1);
  p.lv=ev*P.Ees*(V.lv-P.V0)+(1-ev)*pas(P.Al,P.Bl,V.lv,P.V0);
  p.rv=ev*P.EesR*(V.rv-P.V0r)+(1-ev)*pas(P.Ar,P.Br,V.rv,P.V0r);
  p.la=(P.Elmin+(P.Ela-P.Elmin)*ea)*(V.la-P.V0la);p.ra=(P.Ermin+(P.Era-P.Ermin)*ea)*(V.ra-P.V0ra);
  p.sa=V.sa/P.Csa;p.sv=V.sv/P.Csv;p.pa=V.pa/P.Cpa;p.pv=V.pv/P.Cpv;return p;}
 flows(){const P=this.P,p=this.p,q=this.q;
  q.mv=p.la>p.lv?(p.la-p.lv)/P.Rmv:-(p.lv-p.la)*P.Gmr;
  q.av=p.lv>p.sa?(p.lv-p.sa)/P.Rav:-(p.sa-p.lv)*P.Gar;
  q.sys=(p.sa-p.sv)/P.Rsa;q.ven=(p.sv-p.ra)/P.Rv;
  q.tv=p.ra>p.rv?(p.ra-p.rv)/P.Rtv:0;q.pvv=p.rv>p.pa?(p.rv-p.pa)/P.Rpvv:0;
  q.pul=(p.pa-p.pv)/P.Rp;q.pvn=(p.pv-p.la)/P.Rpv;return q;}
 step(dt){this.activations();this.press();const q=this.flows(),V=this.V;
  V.lv+=dt*(q.mv-q.av);V.la+=dt*(q.pvn-q.mv);V.sa+=dt*(q.av-q.sys);V.sv+=dt*(q.sys-q.ven);V.ra+=dt*(q.ven-q.tv);V.rv+=dt*(q.tv-q.pvv);V.pa+=dt*(q.pvv-q.pul);V.pv+=dt*(q.pul-q.pvn);
  this.t+=dt;this.press();
  // kapak olayları (S1: mitral kapanır, S2: aort kapanır)
  const mv=q.mv>0,av=q.av>0;if(this.mvOpen&&!mv&&this.p.lv>this.p.la){this.events.push({t:this.t,k:'MK'});}if(!this.mvOpen&&mv)this.events.push({t:this.t,k:'MA'});
  if(!this.avOpen&&av)this.events.push({t:this.t,k:'AA'});if(this.avOpen&&!av)this.events.push({t:this.t,k:'AK'});this.mvOpen=mv;this.avOpen=av;if(this.events.length>200)this.events.splice(0,100);
  const c=this.cur;if(c){c.vmin=Math.min(c.vmin,V.lv);c.vmax=Math.max(c.vmax,V.lv);c.plv=Math.max(c.plv,this.p.lv);c.smax=Math.max(c.smax,this.p.sa);c.smin=Math.min(c.smin,this.p.sa);c.pamax=Math.max(c.pamax,this.p.pa);c.pamin=Math.min(c.pamin,this.p.pa);
   c.ssa+=this.p.sa*dt;c.ssv+=this.p.sv*dt;c.sla+=this.p.la*dt;c.sra+=this.p.ra*dt;c.spa+=this.p.pa*dt;c.n+=dt;c.fw+=Math.max(0,q.av)*dt;c.mr+=Math.max(0,-q.mv)*dt;c.ar+=Math.max(0,-q.av)*dt;c.rvo+=q.pvv*dt;c.qs+=q.sys*dt;
   const r=this.p.lv/Math.max(1,V.lv-this.P.V0);if(r>c.esr){c.esr=r;c.esv=V.lv;c.esp=this.p.lv;}}}
 beatStart(e){const V=this.V;if(this.cur&&this.cur.n>0.2){const c=this.cur;c.T=c.n;c.sv=c.edv-c.vmin;c.ef=c.sv/c.edv;c.map=c.ssa/c.n;c.cvp=c.sra/c.n;c.lap=c.sla/c.n;c.mpap=c.spa/c.n;c.co=c.fw/c.n*60/1000;c.svr=(c.map-c.cvp)/(c.qs/c.n);this.beats.push(c);if(this.beats.length>400)this.beats.splice(0,200);}
  this.cur={t0:e.t,k:e.k,w:e.w,edv:V.lv,vmin:V.lv,vmax:V.lv,plv:0,smax:0,smin:1e9,pamax:0,pamin:1e9,ssa:0,ssv:0,sla:0,sra:0,spa:0,n:0,fw:0,mr:0,ar:0,rvo:0,qs:0,esr:0,esv:V.lv,esp:0};}
 total(){let s=0;for(const k of CH)s+=this.V[k];return s;}
 run(sec,dt){dt=dt||2e-4;const n=Math.round(sec/dt);for(let i=0;i<n;i++)this.step(dt);return this;}}
// son k atımın ortalaması
function steady(c,k){const b=c.beats.slice(-(k||6));const avg=f=>b.reduce((s,x)=>s+f(x),0)/b.length;const T=b.reduce((s,x)=>s+x.T,0);
 return{n:b.length,HR:60*b.length/T,edv:avg(x=>x.edv),esv:avg(x=>x.vmin),sv:avg(x=>x.sv),fsv:avg(x=>x.fw),ef:avg(x=>x.ef),sbp:avg(x=>x.smax),dbp:avg(x=>x.smin),map:b.reduce((s,x)=>s+x.ssa,0)/T,cvp:b.reduce((s,x)=>s+x.sra,0)/T,svp:b.reduce((s,x)=>s+x.ssv,0)/T,lap:b.reduce((s,x)=>s+x.sla,0)/T,
  pas:avg(x=>x.pamax),pad:avg(x=>x.pamin),mpap:b.reduce((s,x)=>s+x.spa,0)/T,co:b.reduce((s,x)=>s+x.fw,0)/T*60/1000,rco:b.reduce((s,x)=>s+x.rvo,0)/T*60/1000,plv:avg(x=>x.plv),mr:avg(x=>x.mr),ar:avg(x=>x.ar),qs:b.reduce((s,x)=>s+x.qs,0)/T};}
// ---------- EKG ----------
const LEADS=[['I',0,1],['II',60,1],['III',120,1],['aVR',-150,0.866],['aVL',-30,0.866],['aVF',90,0.866]];
const G=(t,m,s)=>Math.exp(-0.5*((t-m)/s)**2);
const D2R=Math.PI/180;
// tek bir zamanda bütün kalp dipolünün bileşenleri: [{a: genlik, d: yön (°)}]; lead değeri = Σ a·cos(d − θ_lead)·ölçek
function ecgParts(E,t,P,lastRR){const out=[];const ax=P.axis,hk=P.hyperK||0;
 for(let i=E.length-1;i>=0;i--){const e=E[i];if(e.t>t+0.05)continue;if(t-e.t>1.2)break;const u=t-e.t;
  if(e.ch==='A'){if(e.k==='fl'){const ph=u/0.2;if(ph<1)out.push({a:-0.22*(ph<0.8?ph/0.8:(1-ph)/0.2)+0.11,d:90});}
   else if(u<0.25)out.push({a:0.15*(1-0.7*hk)*G(u,0.045,0.022),d:60});}
  else{const RR=e.rr||lastRR||0.8,QT=0.40*Math.sqrt(RR)*(1+0.0*hk);
   if(!e.w){const k=1+0.3*hk;out.push({a:-0.08*G(u,-0.028*k,0.010*k)+1.1*G(u,0,0.011*k)-0.25*G(u,0.028*k,0.011*k),d:ax});
    const tA=0.3*(1+2*hk),tS=0.045*(1-0.35*hk);out.push({a:tA*G(u,QT-0.09,tS),d:ax-10});
    if(P.st){const sw=1/(1+Math.exp(-(u-0.05)/0.008))*(1/(1+Math.exp((u-(QT-0.1))/0.03)));out.push({a:0.28*P.st*sw,d:95});}}
   else{out.push({a:1.3*G(u,0.03,0.035)-0.55*G(u,0.10,0.03),d:ax+150});out.push({a:0.45*G(u,0.36*Math.sqrt(RR/0.8),0.06),d:ax-30});}}}
 return out;}
function leadVal(parts,leadDeg,sc){let s=0;for(const q of parts)s+=q.a*Math.cos((q.d-leadDeg)*D2R);return s*(sc||1);}
function afNoise(t,seed){return 0.035*Math.sin(2*Math.PI*6.1*t+seed)+0.025*Math.sin(2*Math.PI*7.7*t+1.3*seed)+0.02*Math.sin(2*Math.PI*5.3*t+0.7);}
// EKG'nin RR'larını olaylara yaz
function annotateRR(E){let last=null;for(const e of E)if(e.ch==='V'){e.rr=last==null?0.8:Math.max(0.3,Math.min(2,e.t-last));last=e.t;}}
// ---------- KOROTKOFF ----------
// basınç izi [t, Psa]; manşon basıncı start − rate·t. Her atımın tepe ve dip basıncı; manşon aralarındaysa ses duyulur.
function korotkoff(trace,beatsT,start,rate){const snd=[];for(let i=0;i<beatsT.length-1;i++){const a=beatsT[i],b=beatsT[i+1];let mx=-1,tm=a,mn=1e9;for(const[t,p]of trace){if(t<a||t>=b)continue;if(p>mx){mx=p;tm=t;}if(p<mn)mn=p;}if(mx<0)continue;const pc=start-rate*tm;if(pc<0)break;if(pc<mx&&pc>mn)snd.push({t:tm,pc,mx,mn});}
 return{snd,sbp:snd.length?snd[0].pc:null,dbp:snd.length?snd[snd.length-1].pc:null};}
// ---------- DAMARLAR (Guyton & Hall) ----------
const VES=[['Aort',2.5,'2,5 cm',100,'ana atardamar'],['Küçük atardamarlar',20,'0,1–1 cm',90,''],['Arteriyoller',40,'10–100 µm',60,'direncin çoğu burada'],['Kılcallar',2500,'5–8 µm',25,'alışveriş yüzeyi'],['Venüller',250,'10–100 µm',15,''],['Küçük toplardamarlar',80,'0,1–1 cm',10,''],['Ana toplardamarlar (vena kava)',8,'1,5–3 cm',3,'']];
const poiseuille=(r,L,mu,dP)=>Math.PI*r**4*dP/(8*mu*L);
// ---------- testler ----------
function fitLine(xs,ys){const n=xs.length;let sx=0,sy=0,sxx=0,sxy=0;for(let i=0;i<n;i++){sx+=xs[i];sy+=ys[i];sxx+=xs[i]*xs[i];sxy+=xs[i]*ys[i];}const b=(n*sxy-sx*sy)/(n*sxx-sx*sx);return{b,a:(sy-b*sx)/n};}
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));const ok=b=>b?'geçti':'KALDI';
 const c=new Circ({}).run(20);const s=steady(c,8);const V0=c.P.Vs;
 push(['Kütle korunumu','20 s, 100.000 adım','toplam kan hacmi',f(c.total(),3)+' mL',f(V0,0)+' mL (değişmez)',ok(Math.abs(c.total()-V0)<1e-6*V0)]);
 push(['Normal kalp: basınç','72 atım/dk, varsayılan değerler','aort sistol / diyastol',f(s.sbp,0)+' / '+f(s.dbp,0)+' mmHg','≈ 120 / 80 mmHg (sağlıklı erişkin)',ok(Math.abs(s.sbp-120)<8&&Math.abs(s.dbp-80)<8)]);
 push(['Normal kalp: hacimler','aynı','EDV, ESV, EF',f(s.edv,0)+' mL, '+f(s.esv,0)+' mL, %'+f(s.ef*100,0),'≈ 120 mL, 50 mL, %55–70',ok(Math.abs(s.edv-120)<15&&Math.abs(s.esv-50)<12&&s.ef>0.55&&s.ef<0.70)]);
 push(['Kalp debisi','aynı','CO = SV × HR',f(s.co,2)+' L/dk','4–6 L/dk (istirahat)',ok(s.co>4.5&&s.co<6)]);
 push(['Sağ ve sol debi','aynı (kararlı hâl)','sol / sağ',f(s.co,3)+' / '+f(s.rco,3)+' L/dk','eşit',ok(Math.abs(s.co/s.rco-1)<0.01)]);
 push(['Diğer basınçlar','aynı','pulmoner arter; sol kulakçık; sağ kulakçık (CVP)',f(s.pas,0)+'/'+f(s.pad,0)+'; '+f(s.lap,1)+'; '+f(s.cvp,1)+' mmHg','15–30/4–12; 4–12; 2–8 mmHg',ok(s.pas>15&&s.pas<30&&s.pad>4&&s.pad<12&&s.lap>4&&s.lap<12&&s.cvp>1.5&&s.cvp<8)]);
 push(['Dolaşımın Ohm yasası','aynı','(OAB − sistemik ven basıncı) / akış',f((s.map-s.svp)/s.qs,4),'R = '+f(c.P.Rsa,4)+' mmHg·s/mL',ok(Math.abs((s.map-s.svp)/s.qs/c.P.Rsa-1)<0.002)]);
 await tick();
 // Windkessel: diyastolde aort basıncı τ = R·C ile söner
 {const d=new Circ({HR:50}).run(12);const tr=[];const T0=d.t;while(d.t<T0+1.2){d.step(2e-4);if(!d.avOpen)tr.push([d.t,d.p.sa-d.p.sv]);}
  const seg=[];let best=[],cur=[];for(const x of tr){if(cur.length&&x[0]-cur[cur.length-1][0]>0.001){if(cur.length>best.length)best=cur;cur=[];}cur.push(x);}if(cur.length>best.length)best=cur;
  const mid=best.slice(Math.floor(best.length*0.3),Math.floor(best.length*0.9));const fl=fitLine(mid.map(x=>x[0]),mid.map(x=>Math.log(x[1])));const tau=-1/fl.b;
  push(['Windkessel sönümü','50 atım/dk, diyastolde aort basıncı','zaman sabiti τ',f(tau,3)+' s','R·C = '+f(d.P.Rsa*d.P.Csa,3)+' s (venöz geri akışla küçük düzeltme)',ok(Math.abs(tau/(d.P.Rsa*d.P.Csa)-1)<0.04)]);}
 await tick();
 // ESPVR: farklı ard yüklerde uç-sistolik noktalar Ees eğimli doğruda
 {const xs=[],ys=[];for(const R of [0.6,0.9,1.2,1.6,2.0]){const d=new Circ({Rsa:R}).run(12);const b=d.beats.slice(-3);for(const x of b){xs.push(x.esv);ys.push(x.esp);}}const fl=fitLine(xs,ys);
  push(['Uç-sistolik basınç–hacim ilişkisi','5 ard yük (R = 0,6–2,0)','eğim; V eksenini kestiği yer',f(fl.b,2)+' mmHg/mL; '+f(-fl.a/fl.b,1)+' mL','Ees = '+f(DEF.Ees,2)+'; V₀ = '+DEF.V0+' mL (Suga–Sagawa)',ok(Math.abs(fl.b/DEF.Ees-1)<0.05&&Math.abs(-fl.a/fl.b-DEF.V0)<3)]);}
 await tick();
 // Frank–Starling
 {const res=[];for(const Vs of [750,820,885,960,1050]){const d=new Circ({Vs}).run(14);const q=steady(d,5);res.push([q.edv,q.sv]);}const mono=res.every((x,i)=>!i||(x[0]>res[i-1][0]&&x[1]>res[i-1][1]));
  push(['Frank–Starling','gerilmiş kan hacmi 750 → 1050 mL','EDV → SV',res.map(x=>f(x[0],0)+'→'+f(x[1],0)).join(', '),'EDV arttıkça SV artar',ok(mono)]);}
 await tick();
 {const d=new Circ({HR:72,Gmr:0.12}).run(16);const q=steady(d,6);const rf=q.mr/(q.mr+q.fsv);
  push(['Mitral yetersizlik','geri kaçak iletkenliği 0,12 mL/(s·mmHg)','toplam SV = ileri + geri',f(q.sv,1)+' = '+f(q.fsv,1)+' + '+f(q.mr,1)+' mL','kütle dengesi; geri akış oranı %'+f(rf*100,0),ok(Math.abs(q.sv-(q.fsv+q.mr))<1.5)]);}
 {const d=new Circ({Rav:0.16}).run(14);const q=steady(d,6);push(['Aort darlığı','kapak direnci 0,16','sol karıncık tepe − aort tepe',f(q.plv-q.sbp,0)+' mmHg','> 40 mmHg: ciddi darlık eşiğine yakın (ortalama gradyan)',ok(q.plv-q.sbp>40)]);}
 await tick();
 {const a=steady(new Circ({HR:72}).run(16),8),b=steady(new Circ({HR:72,mode:'chb'}).run(24),6);push(['Tam AV blok','kulakçıklar 72, karıncıklar 38 atım/dk','karıncık hızı; debi',f(b.HR,1)+' atım/dk; '+f(b.co,2)+' L/dk','38; normalin ('+f(a.co,2)+') altında',ok(Math.abs(b.HR-38)<1.5&&b.co<a.co*0.85)]);}
 {const hs=[50,72,110,150,200],co=hs.map(h=>steady(new Circ({HR:h}).run(14),6).co);const imax=co.indexOf(Math.max(...co));
  push(['Kalp hızı ve debi','HR = 50, 72, 110, 150, 200','debi (L/dk)',co.map(x=>f(x,1)).join(', '),'önce artar, çok yüksek hızda dolum kısalır ve düşer',ok(co[1]>co[0]&&imax>0&&imax<4&&co[4]<co[imax])]);}
 await tick();
 // EKG: Einthoven yasası ve eksen
 {const R=new Rhythm(Object.assign({},DEF,{axis:30}),[],3);R.gen(5);annotateRR(R.ev);let mx=0,sI=0,sF=0;for(let t=0.5;t<4.5;t+=0.002){const pp=ecgParts(R.ev,t,Object.assign({},DEF,{axis:30}),0.83);const I=leadVal(pp,0),II=leadVal(pp,60),III=leadVal(pp,120);mx=Math.max(mx,Math.abs(I+III-II));}
  const P2=Object.assign({},DEF,{axis:-45});const R2=new Rhythm(P2,[],3);R2.gen(3);annotateRR(R2.ev);const v=R2.ev.find(e=>e.ch==='V');for(let t=v.t-0.06;t<v.t+0.06;t+=0.001){const pp=ecgParts(R2.ev,t,P2,0.83).slice(0,1);sI+=leadVal(pp,0);sF+=leadVal(pp,90,0.866)/0.866;}const axm=Math.atan2(sF,sI)/D2R;
  push(['Einthoven yasası','2 s EKG, eksen 30°','en büyük |I + III − II|',mx.toExponential(1),'0 (II = I + III)',ok(mx<1e-9)]);
  push(['Elektrik ekseni','QRS ekseni −45° (sol aks)','I ve aVF’den hesaplanan',f(axm,1)+'°','−45°',ok(Math.abs(axm+45)<1)]);}
 {const R=new Rhythm(Object.assign({},DEF,{HR:90}),[],3);R.gen(20);const v=R.ev.filter(e=>e.ch==='V'&&e.t>2);const rr=(v[v.length-1].t-v[0].t)/(v.length-1);push(['Ritim üreteci','sinüs 90 atım/dk','R–R aralığı',f(rr,4)+' s','0,6667 s',ok(Math.abs(rr-2/3)<1e-6)]);}
 {const R=new Rhythm(Object.assign({},DEF,{HR:60}),[{t:3.9,k:'pvc'}],3);R.gen(8);const v=R.ev.filter(e=>e.ch==='V');const i=v.findIndex(e=>e.k==='pvc');const pre=v[i-1].t,post=v[i+1].t;
  push(['Telafi edici duraklama','60 atım/dk, 3,9 s’de PVC','PVC’yi çevreleyen iki sinüs atımı arası',f(post-pre,3)+' s','2 × RR = 2,000 s (sinüs düğümü sıfırlanmaz)',ok(Math.abs(post-pre-2)<1e-6)]);}
 await tick();
 {const d=new Circ({HR:72}).run(8);const tr=[],bt=[];const t0=d.t;let lv=d.lastV;while(d.t<t0+70){d.step(5e-4);tr.push([d.t-t0,d.p.sa]);if(d.lastV!==lv){lv=d.lastV;bt.push(d.t-t0);}}const q=steady(d,10);
  const k2=korotkoff(tr,bt,180,2),k10=korotkoff(tr,bt,180,10);const e2=Math.max(Math.abs(k2.sbp-q.sbp),Math.abs(k2.dbp-q.dbp)),e10=Math.max(Math.abs(k10.sbp-q.sbp),Math.abs(k10.dbp-q.dbp));
  push(['Korotkoff ölçümü','manşon 180 mmHg’den 2 ve 10 mmHg/s','en büyük okuma hatası',f(e2,1)+' ve '+f(e10,1)+' mmHg','yavaş indirmede ≤ 2 mmHg kadar; hızlıda büyük',ok(e2<=2*60/72+0.3&&e10>e2)]);}
 push(['Poiseuille yasası','yarıçap %10 azalır','akış oranı',f(poiseuille(0.9,1,1,1)/poiseuille(1,1,1,1),3),'0,9⁴ = 0,656',ok(Math.abs(poiseuille(0.9,1,1,1)/poiseuille(1,1,1,1)-0.6561)<1e-9)]);
 {const v=83.3/VES[0][1],vc=83.3/VES[3][1];push(['Süreklilik denklemi','5 L/dk = 83 mL/s','aort; kılcal ortalama hız',f(v,1)+' cm/s; '+f(vc*10,2)+' mm/s','≈ 33 cm/s; ≈ 0,3 mm/s (Guyton)',ok(Math.abs(v-33.3)<0.5&&Math.abs(vc*10-0.33)<0.02)]);}
 return rows;}
if(typeof module!=='undefined')module.exports={DEF,act,actA,Rhythm,RHY,Circ,steady,LEADS,ecgParts,leadVal,afNoise,annotateRR,korotkoff,VES,poiseuille,fitLine,mulberry,runTests,CH};
/*CORE-END*/
