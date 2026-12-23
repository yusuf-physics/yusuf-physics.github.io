/*CORE-START*/
// ===== Bilim Lab 44 · Enzim kinetiği: model =====
const NA=6.02214076e23,RG=8.314462618;
// Katalog. km: mol/L, kcat: 1/s. ok: değer kaynaktan kontrol edildi mi.
const ENZ=[
 {id:'ka',n:'Karbonik anhidraz II',s:'CO₂',km:1.2e-2,kcat:1e6,ph:7.5,phw:1.6,tm:60,ok:true,not:'Akciğer ve dokularda CO₂ + H₂O ⇌ HCO₃⁻ + H⁺; en hızlı enzimlerden.'},
 {id:'ache',n:'Asetilkolinesteraz',s:'asetilkolin',km:9e-5,kcat:1.4e4,ph:8,phw:1.5,tm:55,ok:true,not:'Sinir–kas kavşağında sinyali milisaniyede bitirir; sinir gazları ve bazı böcek ilaçları bu enzimi geri dönüşsüz bağlar.'},
 {id:'fum',n:'Fumaraz',s:'fumarat',km:5e-6,kcat:800,ph:7.5,phw:1.4,tm:55,ok:true,not:'Sitrik asit döngüsü: fumarat → malat.'},
 {id:'tpi',n:'Trioz fosfat izomeraz',s:'gliseraldehit 3-fosfat',km:4.7e-4,kcat:4300,ph:7.4,phw:1.5,tm:55,ok:true,not:'Glikoliz. “Kusursuz enzim”: etkin (aldehit) biçime göre kcat/Km ≈ 2,4 × 10⁸ M⁻¹s⁻¹, difüzyon sınırına yakın.'},
 {id:'kat',n:'Katalaz',s:'H₂O₂',km:1.1,kcat:4e7,ph:7,phw:2.2,tm:60,ok:true,not:'2 H₂O₂ → 2 H₂O + O₂. Km kaynaklarda 25 mM ile 1,1 M arasında değişir; burada Stryer tablosundaki 1,1 M.'},
 {id:'liz',n:'Lizozim',s:'(GlcNAc)₆',km:6e-6,kcat:0.5,ph:5,phw:1.6,tm:72,ok:false,not:'Gözyaşı ve yumurta akında bakteri hücre duvarını keser. Km kaynaklı, kcat kaynaktan kontrol edilmedi.'},
 {id:'kim',n:'Kimotripsin',s:'asetil-L-triptofanamid',km:5e-3,kcat:100,ph:8,phw:1.4,tm:50,ok:false,not:'İnce bağırsakta protein sindirimi. Km kaynaklı, kcat kaynaktan kontrol edilmedi.'},
 {id:'pen',n:'Penisilinaz (β-laktamaz)',s:'benzilpenisilin',km:5e-5,kcat:2000,ph:7,phw:1.6,tm:55,ok:false,not:'Bakterilerin penisiline direncinin kaynağı. Km kaynaklı, kcat kaynaktan kontrol edilmedi.'},
 {id:'gal',n:'β-galaktozidaz (laktaz)',s:'laktoz',km:4e-3,kcat:60,ph:7,phw:1.5,tm:52,ok:false,not:'Laktozu glukoz ve galaktoza ayırır; eksikliği laktoz intoleransıdır. Km kaynaklı, kcat kaynaktan kontrol edilmedi.'},
 {id:'hk',n:'Heksokinaz (beyin)',s:'D-glukoz',km:5e-5,kcat:60,ph:7.5,phw:1.5,tm:50,ok:false,not:'Glikolizin ilk adımı; düşük Km sayesinde kan şekeri düşükken de çalışır. Km kaynaklı, kcat kaynaktan kontrol edilmedi.'},
 {id:'pep',n:'Pepsin',s:'protein',km:1e-4,kcat:30,ph:2,phw:1.2,tm:60,ok:false,not:'Midede, pH ≈ 2’de en etkin (kaynaklı). Km ve kcat temsilîdir, kaynaktan kontrol edilmedi.'},
 {id:'tri',n:'Tripsin',s:'protein',km:1e-4,kcat:50,ph:8.2,phw:1.3,tm:50,ok:false,not:'İnce bağırsakta, pH ≈ 8’de en etkin (kaynaklı). Km ve kcat temsilîdir.'},
 {id:'ami',n:'Tükürük amilazı',s:'nişasta',km:1e-3,kcat:500,ph:7,phw:1.4,tm:55,ok:false,not:'Ağızda nişastayı parçalar, en uygun pH 6,8–7,4 (kaynaklı); mide asidinde durur. Km ve kcat temsilîdir.'},
 {id:'arj',n:'Arjinaz',s:'arjinin',km:1e-2,kcat:200,ph:9.7,phw:1.4,tm:55,ok:false,not:'Üre döngüsünün son adımı; en uygun pH ≈ 9,7 (kaynaklı). Km ve kcat temsilîdir.'},
 {id:'taq',n:'Taq DNA polimeraz',s:'nükleotit',km:1e-5,kcat:60,ph:8.5,phw:1.6,tm:97,ea:60e3,ok:false,not:'Yellowstone kaplıcalarındaki Thermus aquaticus’tan; PCR’da 72 °C’de çalışır. Sıcaklık eğrisi temsilîdir, kaynaktan kontrol edilmedi.'}];
// sıcaklık ve pH etkinlik çarpanları (37 °C ve en uygun pH'ta 1)
function fT(T,e){const Ea=(e&&e.ea)||50e3,Tm=((e&&e.tm)||55)+273.15,dH=500e3,TK=T+273.15,T0=310.15;
 const arr=Math.exp(-Ea/RG*(1/TK-1/T0)),nat=1/(1+Math.exp(dH/RG*(1/Tm-1/TK))),nat0=1/(1+Math.exp(dH/RG*(1/Tm-1/T0)));return arr*nat/nat0;}
function fpH(pH,e){const p0=e?e.ph:7,w=e?e.phw:1.5;const a=p0-w,b=p0+w;const f=x=>1/(1+10**(a-x)+10**(x-b));return f(pH)/f(p0);}
// hız sabitleri: Km ve kcat korunur; k1 makul bir aralıkta seçilir (ön-kararlı evre için)
function rates(Km,kcat){const r=kcat/Km;const k1=Math.min(21*r,Math.max(1e9,1.25*r));return{k1,km1:k1*Km-kcat,kcat};}
// Michaelis–Menten hızı, inhibitörlü: tip c/u/m/n/0; I ve Ki aynı birimde; a = α (karışık)
function vMM(S,Vm,Km,I=0,Ki=1,tip='0',a=1){let ae=1,aes=1;if(I>0){if(tip==='c')ae=1+I/Ki;else if(tip==='u')aes=1+I/Ki;else if(tip==='m'){ae=1+I/Ki;aes=1+I/(a*Ki);}else if(tip==='n'){ae=1+I/Ki;aes=ae;}}
 return Vm*S/(ae*Km+aes*S);}
function appKV(Vm,Km,I,Ki,tip,a=1){let ae=1,aes=1;if(tip==='c')ae=1+I/Ki;else if(tip==='u')aes=1+I/Ki;else if(tip==='m'){ae=1+I/Ki;aes=1+I/(a*Ki);}else if(tip==='n'){ae=aes=1+I/Ki;}return{Vm:Vm/aes,Km:Km*ae/aes};}
// Lambert W (ana dal, x ≥ 0)
function lambertW(x){if(x===0)return 0;let w=x<1?x*(1-x+1.5*x*x):Math.log(x)-Math.log(Math.log(x)+1e-300);if(x<3)w=Math.log1p(x)*0.9;
 for(let i=0;i<60;i++){const e=Math.exp(w),f=w*e-x,d=e*(w+1)-(w+2)*f/(2*w+2);const dw=f/d;w-=dw;if(Math.abs(dw)<1e-15*(1+Math.abs(w)))break;}return w;}
// integre Michaelis–Menten: S(t) = Km W((S0/Km) e^{(S0 − Vm t)/Km})  (ln taşmasın diye logaritmik)
function Sint(S0,Vm,Km,t){const L=Math.log(S0/Km)+(S0-Vm*t)/Km;let w;if(L<600){w=lambertW(Math.exp(L));}else{w=L-Math.log(L);for(let i=0;i<50;i++){const f=w+Math.log(w)-L,dw=f/(1+1/w);w-=dw;if(Math.abs(dw)<1e-14*w)break;}}return Km*w;}
function tOfConv(S0,Vm,Km,x){const S=S0*(1-x);return((S0-S)+Km*Math.log(S0/S))/Vm;}
// tam kütle etkisi: y=[E,S,ES,P,I,EI,ESI,EIx(geri dönüşsüz)]
function rhsFull(y,p){const[E,S,ES,P,I,EI,ESI]=y;const b1=p.k1*E*S,u1=p.km1*ES,c=p.kcat*ES;
 const kon=p.kon||1e8;let bi=0,ui=0,bj=0,uj=0,irr=0;
 if(p.tip==='c'||p.tip==='m'||p.tip==='n'){bi=kon*E*I;ui=kon*p.Ki*EI;}
 if(p.tip==='u'||p.tip==='m'||p.tip==='n'){const K2=p.tip==='m'?p.a*p.Ki:p.Ki;bj=kon*ES*I;uj=kon*K2*ESI;}
 if(p.tip==='irr')irr=p.kin*E*I;
 return[-b1+u1+c-bi+ui-irr, -b1+u1, b1-u1-c-bj+uj, c, -bi+ui-bj+uj-irr, bi-ui, bj-uj, irr];}
function rk4(f,y,p,dt){const n=y.length,k1=f(y,p),y2=new Array(n),y3=new Array(n),y4=new Array(n);for(let i=0;i<n;i++)y2[i]=y[i]+dt/2*k1[i];const k2=f(y2,p);for(let i=0;i<n;i++)y3[i]=y[i]+dt/2*k2[i];const k3=f(y3,p);for(let i=0;i<n;i++)y4[i]=y[i]+dt*k3[i];const k4=f(y4,p);
 const o=new Array(n);for(let i=0;i<n;i++)o[i]=y[i]+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]);return o;}
// QSSA ilerleme eğrisi (inhibitörlü), RK4
function progQ(S0,Vm,Km,T,n,I=0,Ki=1,tip='0',a=1){const out=[[0,S0]];let S=S0,dt=T/n;const f=s=>-vMM(Math.max(s,0),Vm,Km,I,Ki,tip,a);
 for(let i=1;i<=n;i++){const k1=f(S),k2=f(S+dt/2*k1),k3=f(S+dt/2*k2),k4=f(S+dt*k3);S+=dt/6*(k1+2*k2+2*k3+k4);out.push([i*dt,Math.max(S,0)]);}return out;}
// Gillespie (doğrudan yöntem). st: sayımlar {E,S,ES,P,I,EI,ESI,EX}; c: olasılık hızları (1/s, molekül başına)
function mkRng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function ssaRates(st,c){const r=[c.b*st.E*st.S, c.u*st.ES, c.cat*st.ES, c.bi*st.E*st.I, c.ui*st.EI, c.bj*st.ES*st.I, c.uj*st.ESI, c.irr*st.E*st.I];return r;}
// 0: E+S→ES 1: ES→E+S 2: ES→E+P 3: E+I→EI 4: EI→E+I 5: ES+I→ESI 6: ESI→ES+I 7: E+I→EX
const SSA_D=[{E:-1,S:-1,ES:1},{E:1,S:1,ES:-1},{E:1,ES:-1,P:1},{E:-1,I:-1,EI:1},{E:1,I:1,EI:-1},{ES:-1,I:-1,ESI:1},{ES:1,I:1,ESI:-1},{E:-1,I:-1,EX:1}];
function ssaStep(st,c,tEnd,rng,maxEv=1e9,onEv){let n=0;while(n<maxEv){const r=ssaRates(st,c);let a0=0;for(const v of r)a0+=v;if(a0<=0){st.t=tEnd;break;}const dt=-Math.log(1-rng())/a0;if(st.t+dt>tEnd){st.t=tEnd;break;}st.t+=dt;
 let u=rng()*a0,k=0;while(k<7&&u>r[k]){u-=r[k];k++;}const d=SSA_D[k];for(const q in d)st[q]+=d[q];n++;if(onEv)onEv(k);}return n;}
// kutu: hacim V (L) ⇒ molekül sayısı = c·NA·V. c: derişim başına hız sabitlerinden molekül başına olasılık hızları
function ssaConst(p,V){const f=1/(NA*V);const kon=p.kon||1e8;const c={b:p.k1*f,u:p.km1,cat:p.kcat,bi:0,ui:0,bj:0,uj:0,irr:0};
 if(p.tip==='c'||p.tip==='m'||p.tip==='n'){c.bi=kon*f;c.ui=kon*p.Ki;}if(p.tip==='u'||p.tip==='m'||p.tip==='n'){c.bj=kon*f;c.uj=kon*(p.tip==='m'?p.a*p.Ki:p.Ki);}if(p.tip==='irr')c.irr=p.kin*f;return c;}
// uydurma: doğrusal olmayan en küçük kareler (Levenberg–Marquardt) ve üç doğrusallaştırma
function linreg(x,y){const n=x.length;let sx=0,sy=0,sxx=0,sxy=0;for(let i=0;i<n;i++){sx+=x[i];sy+=y[i];sxx+=x[i]*x[i];sxy+=x[i]*y[i];}const b=(n*sxy-sx*sy)/(n*sxx-sx*sx),a=(sy-b*sx)/n;return{a,b};}
function fitLB(S,v){const r=linreg(S.map(s=>1/s),v.map(q=>1/q));return{Vm:1/r.a,Km:r.b/r.a};}
function fitEH(S,v){const r=linreg(v.map((q,i)=>q/S[i]),v);return{Vm:r.a,Km:-r.b};}
function fitHW(S,v){const r=linreg(S,S.map((s,i)=>s/v[i]));return{Vm:1/r.b,Km:r.a/r.b};}
function fitNL(S,v,g){let Vm=g?g.Vm:Math.max(...v)*1.2,Km=g?g.Km:S[Math.floor(S.length/2)],lam=1e-3;const sse=(V,K)=>{let s=0;for(let i=0;i<S.length;i++){const e=v[i]-V*S[i]/(K+S[i]);s+=e*e;}return s;};let cur=sse(Vm,Km);
 for(let it=0;it<200;it++){let a11=0,a12=0,a22=0,g1=0,g2=0;for(let i=0;i<S.length;i++){const d=Km+S[i],j1=S[i]/d,j2=-Vm*S[i]/(d*d),e=v[i]-Vm*S[i]/d;a11+=j1*j1;a12+=j1*j2;a22+=j2*j2;g1+=j1*e;g2+=j2*e;}
  let ok=false;for(let tr=0;tr<30;tr++){const b11=a11*(1+lam),b22=a22*(1+lam),det=b11*b22-a12*a12;const d1=(b22*g1-a12*g2)/det,d2=(b11*g2-a12*g1)/det;const nV=Vm+d1,nK=Km+d2;const s=nK>0?sse(nV,nK):Infinity;
   if(s<cur){const rel=(cur-s)/(cur+1e-300);Vm=nV;Km=nK;cur=s;lam=Math.max(lam/3,1e-12);ok=true;if(rel<1e-15||Math.abs(d1)<1e-14*Math.abs(Vm)&&Math.abs(d2)<1e-14*Math.abs(Km))it=1e9;break;}lam*=4;}
  if(!ok)break;}return{Vm,Km,sse:cur};}
// Hill
function hill(x,K,n){const q=(x/K)**n;return q/(1+q);}
// Cheng–Prusoff ve sayısal IC50
function chengPrusoff(Ki,S,Km,tip='c'){if(tip==='c')return Ki*(1+S/Km);if(tip==='u')return Ki*(1+Km/S);return Ki;}
function ic50(S,Km,Ki,tip,a=1){const v0=vMM(S,1,Km);let lo=0,hi=Ki*1e6;for(let i=0;i<200;i++){const m=Math.sqrt((lo||Ki*1e-9)*hi);if(vMM(S,1,Km,m,Ki,tip,a)>v0/2)lo=m;else hi=m;}return Math.sqrt((lo||Ki*1e-9)*hi);}
function gauss(r){const u=r()||1e-12,v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}

async function runTests(){const R=[];const f=(v,d)=>(+v).toFixed(d).replace('.',',').replace('-','−');const ok=b=>b?'geçti':'kaldı';
 const ex=(v,d=2)=>{if(v===0)return'0';const e=Math.floor(Math.log10(Math.abs(v)));const m=v/10**e;return f(m,d)+' × 10'+String(e).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};
 const yld=()=>new Promise(r=>setTimeout(r,0));
 // 1. QSSA ↔ tam kütle etkisi (başlangıç hızı)
 {const Km=1e-3,kcat=100,E0=1e-9,S0=2e-3;const p=Object.assign(rates(Km,kcat),{tip:'0'});let y=[E0,S0,0,0,0,0,0,0];const dt=1e-5;for(let i=0;i<500;i++)y=rk4(rhsFull,y,p,dt);
  const vF=rhsFull(y,p)[3],vQ=vMM(y[1],kcat*E0,Km);const e=Math.abs(vF/vQ-1);
  R.push(['Kararlı durum yaklaşımı (Briggs–Haldane)','Tam kütle etkisi denklemleri, E₀ = 1 nM, S₀ = 2 Km; 5 ms sonra (ön-kararlı evre bitmiş)','v_tam / v_MM',f(vF/vQ,6),'1 (E₀ ≪ S₀ + Km)',ok(e<1e-3)]);
  let m=0;let z=[E0,S0,0,0,0,0,0,0];for(let i=0;i<40000;i++){z=rk4(rhsFull,z,p,1e-4);m=Math.max(m,Math.abs(z[0]+z[2]-E0)/E0,Math.abs(z[1]+z[2]+z[3]-S0)/S0);}
  R.push(['Kütle korunumu','Tam model, 4 s boyunca RK4','|ΔE_top|/E₀, |ΔS_top|/S₀ (en büyük)',ex(m+1e-18,1),'< 10⁻¹²',ok(m<1e-12)]);}
 // 2. integre MM ↔ sayısal ilerleme eğrisi
 {const Km=2e-3,Vm=1e-5,S0=5e-3;const T=tOfConv(S0,Vm,Km,0.9);const pr=progQ(S0,Vm,Km,T,4000);const Sn=pr[pr.length-1][1],Sa=Sint(S0,Vm,Km,T);
  R.push(['İntegre Michaelis–Menten','S₀ = 2,5 Km; %90 dönüşüm süresi, kapalı formül (Lambert W) ↔ RK4','S(t)/S₀: analitik · sayısal',f(Sa/S0,6)+' · '+f(Sn/S0,6),'0,100000',ok(Math.abs(Sa/S0-0.1)<1e-9&&Math.abs(Sn/S0-0.1)<1e-6)]);
  const s0=1e-6*Km;const th=Math.log(2)*Km/Vm,tn=tOfConv(s0,Vm,Km,0.5);R.push(['Düşük derişimde birinci mertebe','S₀ = 10⁻⁶ Km: yarılanma süresi','t½ / (Km ln2 / Vmax)',f(tn/th,6),'1',ok(Math.abs(tn/th-1)<1e-5)]);}
 await yld();
 // 3. Gillespie ↔ ODE
 {const Km=1e-3,kcat=10;const p=Object.assign(rates(Km,kcat),{tip:'0'});const V=60/(Km*NA);const NE=10,NS=300;const c=ssaConst(p,V);const T=2;let sum=0;const runs=40;const rng=mkRng(12345);
  for(let r=0;r<runs;r++){const st={E:NE,S:NS,ES:0,P:0,I:0,EI:0,ESI:0,EX:0,t:0};ssaStep(st,c,T,rng);sum+=st.P;}
  let y=[NE/(NA*V),NS/(NA*V),0,0,0,0,0,0];const n=20000;for(let i=0;i<n;i++)y=rk4(rhsFull,y,p,T/n);const Pode=y[3]*NA*V,Ps=sum/runs;
  R.push(['Gillespie (tek tek molekül) ↔ ODE','10 enzim, 300 substrat (5 Km), 2 s; 40 koşunun ortalaması','ürün sayısı: SSA · ODE',f(Ps,1)+' · '+f(Pode,1),'±%3',ok(Math.abs(Ps/Pode-1)<0.03)]);}
 await yld();
 // 4. inhibisyon türleri: tam modelden ölçülen görünür Km ve Vmax
 {const Km=1e-4,kcat=50,E0=1e-10,Ki=2e-6,I=4e-6,a=3;const Ss=[0.2,0.5,1,2,5,10].map(x=>x*Km);const res=[];
  for(const tip of['c','u','m']){const p=Object.assign(rates(Km,kcat),{tip,Ki,a,kon:1e8});const v=Ss.map(S=>{let y=[E0,S,0,0,I,0,0,0];for(let i=0;i<300;i++)y=rk4(rhsFull,y,p,2e-4);return rhsFull(y,p)[3];});
   const fit=fitNL(Ss,v,{Vm:kcat*E0,Km});const ex0=appKV(kcat*E0,Km,I,Ki,tip,a);res.push([tip,fit.Km/ex0.Km,fit.Vm/ex0.Vm]);}
  const m=Math.max(...res.map(r=>Math.max(Math.abs(r[1]-1),Math.abs(r[2]-1))));
  R.push(['İnhibisyon türleri','Tam model, [I] = 2 Ki; rekabetçi, yarışmasız, karışık (α = 3). Ölçülen görünür Km ve Vmax ↔ formül','oran (Km, Vmax): '+res.map(r=>({c:'rek.',u:'yar.',m:'kar.'})[r[0]]).join(' / '),res.map(r=>f(r[1],4)+', '+f(r[2],4)).join(' / '),'1, 1 (±%0,2)',ok(m<2e-3)]);}
 // 5. uydurma
 {const Km=3e-4,Vm=2e-6;const Ss=[0.1,0.2,0.5,1,2,5,10,20].map(x=>x*Km);const v=Ss.map(s=>vMM(s,Vm,Km));const n=fitNL(Ss,v,{Vm:Vm*2,Km:Km*3}),l=fitLB(Ss,v),e=fitEH(Ss,v),h=fitHW(Ss,v);
  const m=Math.max(...[n,l,e,h].map(q=>Math.max(Math.abs(q.Km/Km-1),Math.abs(q.Vm/Vm-1))));
  R.push(['Uydurma yöntemleri, gürültüsüz veri','8 nokta; doğrusal olmayan (LM), Lineweaver–Burk, Eadie–Hofstee, Hanes–Woolf','en büyük göreli hata',ex(m+1e-17,1),'< 10⁻⁸',ok(m<1e-8)]);
  const rng=mkRng(777);const eN=[],eL=[];for(let k=0;k<400;k++){const vv=v.map(q=>q+0.04*Vm*gauss(rng));eN.push(fitNL(Ss,vv,{Vm,Km}).Km/Km);eL.push(fitLB(Ss,vv).Km/Km);}
  const sd=a=>{const m0=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m0)**2,0)/a.length);};const med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];const rN=sd(eN),rL=sd(eL.filter(x=>isFinite(x)&&Math.abs(x)<50));
  R.push(['Lineweaver–Burk’ün hatası','Aynı 8 nokta, sabit gürültü (σ = 0,04 Vmax), 400 deneme; Km kestiriminin saçılımı','σ(Km)/Km: LM · LB',f(rN,3)+' · '+f(rL,3),'LB belirgin kötü (oran > 1,5)',ok(rL/rN>1.5&&Math.abs(med(eN)-1)<0.03)]);}
 await yld();
 // 6. Cheng–Prusoff
 {const Km=1e-4,Ki=5e-7,S=3e-4;const a=ic50(S,Km,Ki,'c'),b=chengPrusoff(Ki,S,Km,'c');const a2=ic50(S,Km,Ki,'n');
  R.push(['IC50 ↔ Ki (Cheng–Prusoff)','Rekabetçi, [S] = 3 Km: IC50 = Ki(1 + S/Km); yarışmasız olmayan (α = 1): IC50 = Ki','IC50/Ki: rekabetçi · klasik karışık',f(a/Ki,5)+' · '+f(a2/Ki,5),f(b/Ki,5)+' · 1,00000',ok(Math.abs(a/b-1)<1e-6&&Math.abs(a2/Ki-1)<1e-6)]);}
 // 7. hemoglobin
 {const a=hill(100,26.8,2.7),v=hill(40,26.8,2.7),m=hill(40,2.8,1);
  R.push(['Hemoglobin ve miyoglobin (Hill)','Hb: P₅₀ = 26,8 mmHg, n = 2,7; Mb: P₅₀ = 2,8 mmHg, n = 1 (Dash ve Bassingthwaighte 2010)','doyma: Hb 100 / 40 mmHg · Mb 40 mmHg',f(a*100,1)+'% / '+f(v*100,1)+'% · '+f(m*100,1)+'%','≈ %97 (atardamar) / ≈ %75 (toplardamar)',ok(Math.abs(a-0.97)<0.01&&Math.abs(v-0.75)<0.02)]);}
 // 8. kcat/Km tablo değerleri
 {const want={ka:8.3e7,ache:1.6e8,fum:1.6e8,kat:4e7};const rows=Object.keys(want).map(k=>{const e=ENZ.find(q=>q.id===k);return[e.kcat/e.km,want[k]];});const m=Math.max(...rows.map(r=>Math.abs(r[0]/r[1]-1)));
  R.push(['Özgüllük sabiti kcat/Km','Karbonik anhidraz, asetilkolinesteraz, fumaraz, katalaz; katalogdaki kcat ve Km’den','kcat/Km (M⁻¹s⁻¹)',rows.map(r=>ex(r[0],1)).join(' · '),'8,3 · 16 · 16 · 4 × 10⁷ (Stryer, ±%10)',ok(m<0.1)]);}
 // 9. difüzyon sınırı (Smoluchowski)
 {const D=1e-9,Rr=0.6e-9;const k=4*Math.PI*D*Rr*NA*1000;const tpi=2.4e8;
  R.push(['Difüzyon sınırı','Smoluchowski: k = 4π D R N_A; D = 10⁻⁹ m²/s, R = 0,6 nm','k (M⁻¹s⁻¹) · TPI’nin payı',ex(k,1)+' · %'+f(100*tpi/k,0),'10⁹–10¹⁰ · onlarca yüzde',ok(k>1e9&&k<1e10)]);}
 // 10. sıcaklık ve pH
 {const e={ea:50e3,tm:55,ph:7,phw:1.5};const q10=fT(35,e)/fT(25,e);const e2={ea:50e3,tm:45};const T=[];for(let t=20;t<=70;t+=0.1)T.push([t,fT(t,e2)]);const topt=T.reduce((a,b)=>b[1]>a[1]?b:a)[0];
  R.push(['Sıcaklık: Q₁₀ ve en uygun sıcaklık','Arrhenius (Ea = 50 kJ/mol) × doğal hâl payı (ΔH = 500 kJ/mol); Tm = 45 °C için','Q₁₀ (25→35 °C) · T_opt',f(q10,2)+' · '+f(topt,1)+' °C','≈ 1,9 (2 civarı) · Tm’nin altında',ok(Math.abs(q10-Math.exp(50e3/RG*(1/298.15-1/308.15)))<0.06&&topt<45&&topt>30)]);
  const p=fpH(7,e),p1=fpH(5.5,e),raw=x=>1/(1+10**(5.5-x)+10**(x-8.5)),w=raw(5.5)/raw(7);R.push(['pH çan eğrisi','İki iyonlaşan grup, pKa = 5,5 ve 8,5; en uygun pH = 7','etkinlik: pH 7 · pH 5,5 (= pKa₁)',f(p,4)+' · '+f(p1,4),'1 · '+f(w,4)+' (pKa’da etkin biçimin payı ≈ ½)',ok(Math.abs(p-1)<1e-12&&Math.abs(p1-w)<1e-9&&Math.abs(raw(5.5)-0.5)<0.001)]);}
 return R;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={runTests,ENZ,rates,vMM,appKV,lambertW,Sint,tOfConv,rhsFull,rk4,progQ,mkRng,ssaStep,ssaConst,fitNL,fitLB,fitEH,fitHW,hill,chengPrusoff,ic50,fT,fpH,gauss,NA};
