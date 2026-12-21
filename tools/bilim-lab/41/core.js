/*CORE-START*/
// ===== Bilim Lab 41 · Nüfus ve demografi: model çekirdeği =====
// Tek yaşlı (0…99, 100+) ve iki cinsiyetli kohort-bileşen projeksiyonu, yıllık adım.
const NA=101,XMAX=130;
// --- Standart yaşam tablosu: Siler hazard'ı (bebeklik + sabit + Gompertz) ---
const SIL={a1:0.06,b1:1.3,a2:0.0009,a3:0.000035,b3:0.096};
const stdL=(()=>{const l=[1];let H=0;for(let x=0;x<XMAX;x++){// x..x+1 aralığında hazard integrali (Simpson)
  const h=t=>SIL.a1*Math.exp(-SIL.b1*t)+SIL.a2+SIL.a3*Math.exp(SIL.b3*t);H+=(h(x)+4*h(x+.5)+h(x+1))/6;l.push(Math.exp(-H));}return l;})();
const stdY=stdL.map(v=>v>=1?-Infinity:0.5*Math.log((1-v)/v));
// Brass logit ilişkisi: Y(x) = α + β·Ys(x); l(x) = 1/(1+e^{2Y})
function ltFromAlpha(al,be){const l=stdY.map((y,x)=>x===0?1:1/(1+Math.exp(2*(al+be*y))));
 const q=[],L=[],T=new Array(XMAX+2).fill(0),e=[];
 for(let x=0;x<XMAX;x++){q.push(1-l[x+1]/l[x]);const a=x===0?0.1+0.5*(1-q[0])*0+0:0.5;L.push(x===0?l[1]+0.1*(l[0]-l[1]):(l[x]+l[x+1])/2);}
 L.push(l[XMAX]*0.5);for(let x=XMAX;x>=0;x--)T[x]=(T[x+1]||0)+L[x];for(let x=0;x<=XMAX;x++)e.push(l[x]>1e-300?T[x]/l[x]:0);
 return{l,q,L,T,e,e0:T[0],al,be};}
const ltCache=new Map();
function lifeTable(e0,be=1){e0=Math.max(18,Math.min(97,e0));const k=e0.toFixed(3)+'|'+be.toFixed(3);if(ltCache.has(k))return ltCache.get(k);
 let lo=-6,hi=4;for(let i=0;i<70;i++){const m=(lo+hi)/2;if(ltFromAlpha(m,be).e0>e0)lo=m;else hi=m;}const r=ltFromAlpha((lo+hi)/2,be);
 if(ltCache.size>4000)ltCache.clear();ltCache.set(k,r);return r;}
// --- Yaşa özel doğurganlık: kaydırılmış gama biçimi, 15–49 yaş, toplamı TFR ---
const asfrCache=new Map();
function asfr(tfr,mac,sd=6){mac=Math.max(20,Math.min(36,mac));const key=mac.toFixed(3);let w=asfrCache.get(key);if(!w){// ortalamayı tam tutturmak için iki düzeltme turu
  let m=mac-14.5;for(let it=0;it<4;it++){w=asfrRaw(m,sd);let s=0,a=0;for(let x=15;x<=49;x++){s+=w[x];a+=w[x]*(x+.5);}m+=mac-a/s;}if(asfrCache.size>3000)asfrCache.clear();asfrCache.set(key,w);}
 return w.map(v=>v*tfr);}
function asfrRaw(m,sd){m=Math.max(4,m);const k=(m/sd)**2,th=sd*sd/m;const w=new Array(NA).fill(0);let s=0;
 for(let x=15;x<=49;x++){const u=x+0.5-14.5;w[x]=Math.pow(u,k-1)*Math.exp(-u/th);s+=w[x];}for(let x=15;x<=49;x++)w[x]=w[x]/s;return w;}
// --- Göç yaş profili (Rogers–Castro biçimi) ---
const MIGP={
 genc:{n:'Genç yetişkin',a1:0,al1:0.12,a2:1,al2:0.4,mu:16,la:0.5,c:0,male:0.5},
 aile:{n:'Aile göçü',a1:0.30,al1:0.12,a2:1,al2:0.11,mu:25,la:0.45,c:0.02,male:0.52},
 isci:{n:'İşçi göçü',a1:0.04,al1:0.2,a2:1,al2:0.16,mu:24,la:0.6,c:0.0,male:0.72},
 multeci:{n:'Sığınmacı',a1:0.55,al1:0.06,a2:0.8,al2:0.07,mu:22,la:0.35,c:0.06,male:0.53},
 emekli:{n:'Emekli göçü',a1:0.02,al1:0.2,a2:0.1,al2:0.1,mu:24,la:0.4,c:0.0,ret:1,male:0.5},
 donus:{n:'Dönüş',a1:0,al1:0.1,a2:1,al2:0.12,mu:38,la:0.25,c:0,male:0.72}};
const migCache={};
function migProfile(k){const key=k+JSON.stringify(MIGP[k]||'');if(migCache[key])return migCache[key];const p=MIGP[k]||MIGP.genc;const w=[];let s=0;for(let x=0;x<NA;x++){let v=p.a1*Math.exp(-p.al1*x)+p.a2*Math.exp(-p.al2*(x-p.mu)-Math.exp(-p.la*(x-p.mu)))+p.c;
  if(p.ret)v+=0.9*Math.exp(-(((x-63)/5)**2));if(x>=90)v*=0.2;w.push(v);s+=v;}return migCache[key]=w.map(v=>v/s);}
// --- 5 yıllık gruplardan tek yaşlara: yoğunluğu doğrusal ara değerle, grup toplamını koru ---
function split5(g){const out=new Array(NA).fill(0);const d=g.map(v=>v/5);
 for(let i=0;i<20;i++){const tmp=[];let s=0;for(let j=0;j<5;j++){const a=i*5+j+0.5,u=(a-(i*5+2.5))/5;let v;
   if(u<0){const p=i>0?d[i-1]:d[i]+(d[i]-d[i+1]);v=d[i]+(d[i]-p)*u;}else{const n=i<19?d[i+1]:d[i]*0.5;v=d[i]+(n-d[i])*u;}tmp.push(Math.max(v,d[i]*0.05));s+=tmp[j];}
  for(let j=0;j<5;j++)out[i*5+j]=s>0?tmp[j]/s*g[i]:0;}out[100]=g[20];return out;}
function group5(a){const g=new Array(21).fill(0);for(let x=0;x<NA;x++)g[Math.min(20,Math.floor(x/5))]+=a[x];return g;}
// --- Veri yardımcıları ---
function indAt(D,c,f,y){const Y=D.years,v=D.ind[c][f];if(y<=Y[0])return v[0];if(y>=Y[Y.length-1])return v[v.length-1];let i=1;while(Y[i]<y)i++;const t=(y-Y[i-1])/(Y[i]-Y[i-1]);return v[i-1]+(v[i]-v[i-1])*t;}
function pyrAt(D,c,y){const P=D.pyrYears;if(P.includes(y))return D.pyr[c][y];if(y<P[0]||y>P[P.length-1])return null;let i=1;while(P[i]<y)i++;const a=D.pyr[c][P[i-1]],b=D.pyr[c][P[i]],t=(y-P[i-1])/(P[i]-P[i-1]);
 return[0,1].map(s=>a[s].map((v,j)=>v+(b[s][j]-v)*t));}
function initState(D,c,y){const p=D.pyr[c][y];return{year:y,M:split5(p[0]),F:split5(p[1])};}
// --- Bir yıllık adım ---
// prm: {tfr,mac,e0M,e0F,srb,mig(bin/yıl),migK,mortM(x,s)?:çarpan, birthMul, addM:[], addF:[]}
function step(st,prm){const ltM=lifeTable(prm.e0M,prm.be??1),ltF=lifeTable(prm.e0F,prm.be??1);const f=asfr(prm.tfr,prm.mac);
 const surv=(lt,x)=>x<99?lt.L[x+1]/lt.L[x]:lt.T[100]/lt.T[99];const sOpen=lt=>lt.T[101]/lt.T[100];
 const mm=prm.mort||null;
 const adj=(s,x,sex)=>{if(!mm)return s;const k=mm(x,sex);return k===1?s:Math.max(0,1-(1-s)*k);};
 const nM=new Array(NA).fill(0),nF=new Array(NA).fill(0);let D0=0;
 for(let x=0;x<NA-1;x++){const sm=adj(surv(ltM,x),x,0),sf=adj(surv(ltF,x),x,1);nM[x+1]+=st.M[x]*sm;nF[x+1]+=st.F[x]*sf;}
 nM[100]+=st.M[100]*adj(sOpen(ltM),100,0);nF[100]+=st.F[100]*adj(sOpen(ltF),100,1);
 let B=0;for(let x=15;x<=49;x++)B+=f[x]*(st.F[x]+nF[x])/2;B*=(prm.birthMul??1);
 const bM=B*prm.srb/(1+prm.srb),bF=B-bM;const s0M=adj(ltM.L[0],0,0),s0F=adj(ltF.L[0],0,1);nM[0]=bM*s0M;nF[0]=bF*s0F;
 // göç
 let mig=0;const add=(arr,k,n)=>{const w=migProfile(k);for(let x=0;x<NA;x++){const d=n*w[x];const v=Math.max(0,arr[x]+d);mig+=v-arr[x];arr[x]=v;}};
 const mk=prm.migK||'genc';if(prm.mig){const p=MIGP[mk];const ms=prm.migMale??p.male;add(nM,mk,prm.mig*ms);add(nF,mk,prm.mig*(1-ms));}
 // dönüşümlü (döner) göç: gençler gelir, orta yaşlılar ayrılır; net sıfır
 if(prm.circ){const pi=MIGP.isci,pd=MIGP.donus;add(nM,'isci',prm.circ*pi.male);add(nF,'isci',prm.circ*(1-pi.male));add(nM,'donus',-prm.circ*pd.male);add(nF,'donus',-prm.circ*(1-pd.male));}
 for(const e of prm.extra||[]){const p=MIGP[e.k];add(nM,e.k,e.n*p.male);add(nF,e.k,e.n*(1-p.male));}
 const P0=sum(st.M)+sum(st.F),P1=sum(nM)+sum(nF);const deaths=P0+B-P1+mig;
 return{year:st.year+1,M:nM,F:nF,B,Dth:deaths,mig,P0,P1};}
const sum=a=>a.reduce((s,v)=>s+v,0);
// --- Göstergeler ---
function stats(st){const T=st.M.map((m,x)=>m+st.F[x]);const P=sum(T);let y=0,w=0,o=0,ma=0;for(let x=0;x<NA;x++){if(x<15)y+=T[x];else if(x<65)w+=T[x];else o+=T[x];ma+=T[x]*(x+.5);}
 let c=0,med=0;for(let x=0;x<NA;x++){if(c+T[x]>=P/2){med=x+(P/2-c)/T[x];break;}c+=T[x];}
 return{P,young:y,work:w,old:o,dy:y/w*100,dold:o/w*100,dt:(y+o)/w*100,s65:o/P*100,med,mean:ma/P,sr:sum(st.M)/sum(st.F)*100,s80:T.slice(80).reduce((a,b)=>a+b,0)/P*100};}
// --- Lotka: kararlı nüfus ---
function lotka(tfr,mac,e0F,srb=1.05){const f=asfr(tfr,mac),lt=lifeTable(e0F),fd=f.map(v=>v/(1+srb));
 let R0=0,m1=0;for(let x=15;x<=49;x++){R0+=fd[x]*lt.L[x];m1+=fd[x]*lt.L[x]*(x+.5);}const mu=m1/R0;
 let r=Math.log(R0)/mu;for(let i=0;i<60;i++){let F=0,dF=0;for(let x=15;x<=49;x++){const v=fd[x]*lt.L[x]*Math.exp(-r*(x+.5));F+=v;dF-=(x+.5)*v;}const dr=(F-1)/dF;r-=dr;if(Math.abs(dr)<1e-15)break;}
 const c=[];let s=0;for(let x=0;x<NA;x++){const v=Math.exp(-r*(x+.5))*(x<100?lt.L[x]:lt.T[100]);c.push(v);s+=v;}const cs=c.map(v=>v/s);
 const b=1/s;// kararlı doğum hızı (l0=1 başına)
 const T=Math.abs(r)>1e-9?Math.log(R0)/r:mu;
 // Keyfitz (1971) momentum yaklaşımı: M = b·e0/(r·μ)·(R0−1)/R0
 const mom=Math.abs(r)>1e-9?b*lt.e0/(r*mu)*(R0-1)/R0:1;
 return{R0,r,T,mu,cs,b,e0:lt.e0,mom,doub:r>0?Math.log(2)/r:Infinity};}
// --- Basit büyüme modelleri ---
const expo=(P0,r,t)=>P0*Math.exp(r*t);
const logi=(P0,r,K,t)=>K/(1+(K/P0-1)*Math.exp(-r*t));
// --- Sahnelendirme: senaryo boyunca projeksiyon ---
// scn: {c, y0, y1, tfrMode:'wpp'|'sabit'|'hedef', tfr, tfrT, tfrY, e0Mode, e0, gap, mac, migMode, mig, migK, srb, events:[]}
function paramsAt(D,scn,y,base){const c=scn.c;let tfr,e0M,e0F,mac,mig;
 const w=f=>indAt(D,c,f,y+0.5);
 if(scn.tfrMode==='wpp')tfr=w('TFR');else if(scn.tfrMode==='hedef'){const t=Math.min(1,Math.max(0,(y-scn.y0)/Math.max(1,scn.tfrY)));tfr=base.tfr+(scn.tfr-base.tfr)*t;}else tfr=scn.tfr;
 if(scn.e0Mode==='wpp'){e0M=w('LExMale');e0F=w('LExFemale');}else{const g=scn.gap;e0M=scn.e0-g/2;e0F=scn.e0+g/2;if(scn.e0Mode==='artan'){const d=Math.min(1,(y-scn.y0)/50)*scn.e0Up;e0M+=d;e0F+=d;}}
 mac=scn.macMode==='wpp'?w('MAC'):scn.mac;
 mig=scn.migMode==='wpp'?w('NetMigrations'):scn.mig;
 const prm={tfr,mac,e0M,e0F,be:scn.be??(D.beta?D.beta[c]:1),srb:scn.srb,mig,migK:scn.migK,circ:scn.circ??(D.circ?D.circ[c]||0:0),migMale:scn.migMale,birthMul:1,extra:[]};
 const mods=[];
 for(const e of scn.events||[]){if(y<e.y||y>=e.y+e.d)continue;
  if(e.t==='savas'){mods.push((x,s)=>s===0&&x>=18&&x<=45?1+e.s*40:(x<5||x>70?1+e.s*8:1+e.s*3));prm.birthMul*=1-0.25*Math.min(1,e.s*20);}
  else if(e.t==='salgin')mods.push((x)=>1+e.s*(x<40?0.15:x<60?0.6:1.4));
  else if(e.t==='patlama')prm.tfr+=e.s;
  else if(e.t==='politika')prm.tfr=Math.min(prm.tfr,e.s);
  else if(e.t==='kitlik'){mods.push((x)=>x<5?1+e.s*3:x>65?1+e.s*2:1+e.s);prm.birthMul*=Math.max(0.3,1-e.s*0.5);}
  else if(e.t==='goc'&&y===e.y)prm.extra.push({k:e.k||'multeci',n:e.s});}
 if(mods.length)prm.mort=(x,s)=>mods.reduce((k,m)=>k*m(x,s),1);
 return prm;}
function runScn(D,scn,yEnd){let st=initState(D,scn.c,scn.y0);const base={tfr:indAt(D,scn.c,'TFR',scn.y0+0.5)};const hist=[{year:st.year,s:stats(st),M:st.M.slice(),F:st.F.slice()}];
 for(let y=scn.y0;y<yEnd;y++){const prm=paramsAt(D,scn,y,base);const n=step(st,prm);st=n;hist.push({year:n.year,s:stats(n),B:n.B,Dth:n.Dth,mig:n.mig,prm,M:n.M.slice(),F:n.F.slice()});}
 return hist;}
// --- Yerine koyma göçü: çalışma çağındaki nüfusu y0 düzeyinde tutan sabit yıllık net göç ---
function replMig(D,c,y0,y1,target='work',migK='genc'){const scn={c,y0,tfrMode:'wpp',e0Mode:'wpp',macMode:'wpp',migMode:'sabit',mig:0,migK,srb:D.srb[c],events:[]};
 const f=m=>{scn.mig=m;const h=runScn(D,scn,y1);const s0=h[0].s,s1=h[h.length-1].s;return target==='work'?s1.work-s0.work:(s1.work/s1.old)-(s0.work/s0.old);};
 let lo=-3000,hi=30000;if(target!=='work')hi=400000;
 for(let i=0;i<60;i++){const m=(lo+hi)/2;if(f(m)>0)hi=m;else lo=m;}return(lo+hi)/2;}
// --- Uyumsuzluk endeksi (iki piramit arasındaki % fark) ---
function dissim(a,b){const sa=sum(a[0])+sum(a[1]),sb=sum(b[0])+sum(b[1]);let d=0;for(let s=0;s<2;s++)for(let i=0;i<a[s].length;i++)d+=Math.abs(a[s][i]/sa-b[s][i]/sb);return d/2*100;}
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const fe=v=>{if(v===0)return'0';const[m,e]=v.toExponential(1).split('e');const sup={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};return m.replace('.',',')+'×10'+e.replace('+','').split('').map(ch=>sup[ch]).join('');};
const trf=(v,d)=>(Object.is(v,-0)?0:v).toFixed(d).replace('.',',').replace('-','−');
function runTests(D){D=D||require('./wpp.json');const R=[];
 // 1 yaşam tablosu hedefi
 {const a=lifeTable(45),b=lifeTable(85);R.push(['Yaşam tablosu (Brass logit)','hedef e₀ = 45 ve 85 yıl','tablodan hesaplanan e₀ · bebek ölüm olasılığı q₀',trf(a.e0,4)+' · '+trf(b.e0,4)+' · q₀ = '+trf(a.q[0]*1000,1)+'‰, '+trf(b.q[0]*1000,1)+'‰','45,0000 · 85,0000 (q₀ e₀ yükseldikçe düşer)']);}
 // 2 standart Siler tablosu e0
 {const lt=ltFromAlpha(0,1);R.push(['Standart tablo','Siler hazard’ı, α = 0, β = 1','e₀ · ölüm yaşı modu',trf(lt.e0,2)+' yıl · '+(()=>{let m=0,b=0;for(let x=5;x<XMAX;x++){const d=lt.l[x]-lt.l[x+1];if(d>b){b=d;m=x;}}return m;})()+' yaş','Gompertz bölgesinde ölümler 75–85 yaşlarında yoğunlaşır']);}
 // 3 ASFR
 {const f=asfr(1.62,29.3);let s=0,m=0;for(let x=15;x<=49;x++){s+=f[x];m+=f[x]*(x+.5);}R.push(['Doğurganlık takvimi','TFR = 1,62, ortalama doğurma yaşı 29,3','Σ f(x) · ortalama yaş',trf(s,6)+' · '+trf(m/s,2),'1,620000 · 29,3']);}
 // 4 dengeleme denklemi
 {let st=initState(D,'TUR',2024);let err=0;for(let i=0;i<30;i++){const n=step(st,{tfr:1.6,mac:29,e0M:75,e0F:80,srb:1.05,mig:-50,migK:'aile'});err=Math.max(err,Math.abs(n.P1-(n.P0+n.B-n.Dth+n.mig))/n.P1);st=n;}
  R.push(['Dengeleme denklemi','Türkiye 2024, 30 yıl','P(t+1) − P(t) − (doğum − ölüm + göç)',fe(err),'0 (her yıl tam)']);}
 // 5 split5 toplam koruma
 {const g=D.pyr.JPN[2024][1];const s=split5(g);const e=Math.max(...group5(s).map((v,i)=>Math.abs(v-g[i])));R.push(['Tek yaşa bölme','Japonya 2024 kadın, 21 grup','grup toplamlarındaki en büyük sapma (bin kişi)',fe(e),'0']);}
 // 6 Lotka r vs projeksiyon
 {const L=lotka(3.0,28,70,1.05);let st={year:0,M:new Array(NA).fill(0),F:new Array(NA).fill(0)};st.F[25]=1000;st.M[25]=1000;let p0=0,p1=0;
  for(let i=0;i<400;i++){st=step(st,{tfr:3.0,mac:28,e0M:70,e0F:70,srb:1.05,mig:0});if(i===389)p0=sum(st.F);if(i===399)p1=sum(st.F);}
  const rr=Math.log(p1/p0)/10;const S=stats(st);let c=0;for(let x=0;x<15;x++)c+=(st.M[x]+st.F[x]);
  R.push(['Kararlı nüfus (Lotka)','TFR 3,0, e₀ 70, 400 yıl projeksiyon','büyüme hızı r · 0–14 payı',trf(rr*100,4)+'% · '+trf(c/S.P*100,2)+'%','Lotka: '+trf(L.r*100,4)+'% · '+trf(L.cs.slice(0,15).reduce((a,b)=>a+b,0)*100,2)+'%']);}
 // 7 NRR=1 → durağan
 {let lo=1.5,hi=3;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(lotka(m,29,80,1.05).R0>1)hi=m;else lo=m;}const L=lotka(2.5,29,55,1.05);const L2=lotka(2.1,29,55,1.05);
  R.push(['Yerine koyma doğurganlığı','e₀ = 80 ve SRB 1,05','R₀ = 1 olan TFR',trf((lo+hi)/2,3),'≈ 2,1 (her kadın bir kız; e₀ = 55’te daha yüksek: R₀(2,1) = '+trf(L2.R0,2)+')']);}
 // 8 momentum
 {const L=lotka(4.5,29,65,1.05);let st={year:0,M:new Array(NA).fill(0),F:new Array(NA).fill(0)};st.F[25]=1000;st.M[25]=1000;
  for(let i=0;i<400;i++)st=step(st,{tfr:4.5,mac:29,e0M:65,e0F:65,srb:1.05,mig:0});const P0=sum(st.M)+sum(st.F);
  let lo=1,hi=4.5;for(let i=0;i<50;i++){const m=(lo+hi)/2;if(lotka(m,29,65,1.05).R0>1)hi=m;else lo=m;}const rep=(lo+hi)/2;
  for(let i=0;i<300;i++)st=step(st,{tfr:rep,mac:29,e0M:65,e0F:65,srb:1.05,mig:0});const P1=sum(st.M)+sum(st.F);
  R.push(['Nüfus momentumu','kararlı nüfus (TFR 4,5) bir anda R₀ = 1’e iniyor','son nüfus / ilk nüfus',trf(P1/P0,3),'Keyfitz yaklaşımı: '+trf(L.mom,3)]);}
 // 9 WPP karşılaştırma TUR
 {const sc={c:'TUR',y0:2024,tfrMode:'wpp',e0Mode:'wpp',macMode:'wpp',migMode:'wpp',srb:D.srb.TUR,events:[]};const h=runScn(D,sc,2050);const e=h[h.length-1];const w=D.pyr.TUR[2050];const sw=sum(w[0])+sum(w[1]);
  R.push(['BM projeksiyonuyla karşılaştırma','Türkiye 2024 → 2050, BM orta senaryo girdileri','nüfus (milyon) · piramit farkı',trf(e.s.P/1000,2)+' · %'+trf(dissim([group5(e.M),group5(e.F)],w),2),'BM WPP 2024: '+trf(sw/1000,2)+' (fark %'+trf(Math.abs(e.s.P/sw-1)*100,1)+')']);}
 {const sc={c:'JPN',y0:2024,tfrMode:'wpp',e0Mode:'wpp',macMode:'wpp',migMode:'wpp',srb:D.srb.JPN,events:[]};const h=runScn(D,sc,2050);const e=h[h.length-1];const w=D.pyr.JPN[2050];const sw=sum(w[0])+sum(w[1]);
  R.push(['BM projeksiyonuyla karşılaştırma','Japonya 2024 → 2050','nüfus (milyon) · 65+ payı',trf(e.s.P/1000,2)+' · %'+trf(e.s.s65,1),'BM: '+trf(sw/1000,2)+' · %'+trf((w[0].slice(13).reduce((a,b)=>a+b,0)+w[1].slice(13).reduce((a,b)=>a+b,0))/sw*100,1)]);}
 // 10 geriye dönük: 1990 → 2020 Türkiye
 {const sc={c:'TUR',y0:1990,tfrMode:'wpp',e0Mode:'wpp',macMode:'wpp',migMode:'wpp',srb:1.05,events:[]};const h=runScn(D,sc,2020);const e=h[h.length-1];const w=D.pyr.TUR[2020];const sw=sum(w[0])+sum(w[1]);
  R.push(['Geçmişi yeniden üretme','Türkiye 1990 piramidinden 2020’ye','nüfus (milyon) · piramit farkı',trf(e.s.P/1000,2)+' · %'+trf(dissim([group5(e.M),group5(e.F)],w),2),'BM tahmini: '+trf(sw/1000,2)+' (fark %'+trf(Math.abs(e.s.P/sw-1)*100,1)+')']);}
 // 11 Brass ve sabit hazard: β → doğrusal; ikiye katlanma
 {const r=0.02;R.push(['Üstel büyüme','r = %2 / yıl','ikiye katlanma süresi · 70 kuralı',trf(Math.log(2)/r,3)+' yıl · '+trf(70/2,1)+' yıl','ln 2 / r = 34,657']);}
 // 12 lojistik
 {const P=logi(1,0.03,10,200);R.push(['Lojistik büyüme','P₀ = 1, K = 10, r = 0,03, t = 200','P(t) · bükülme noktası',trf(P,4)+' · t = '+trf(Math.log(9)/0.03,2),'K’ya yaklaşır; P = K/2 anında t = ln(9)/r = 73,24']);}
 return R;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={MIGP,runTests,lifeTable,ltFromAlpha,asfr,split5,group5,step,stats,lotka,runScn,replMig,initState,indAt,pyrAt,dissim,migProfile,stdL,NA};
