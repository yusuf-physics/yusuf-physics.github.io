/*CORE-START*/
// ===== Bağışıklık sistemi çekirdeği. Zaman: gün (vücut içi modeller), dakika (doku laboratuvarı). Uzunluk: µm =====
const LN2=Math.LN2;
function rng(seed){let a=seed>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
// ---------- 1. Vücut içinde virüs ve bağışıklık (hedef hücre sınırlı model + doğuştan ve edinilmiş yanıt) ----------
// Baccam ve ark. 2006, J Virol 80:7590, Tablo 2 (gecikmesiz model, geometrik ortalama): T0 = 4e8 hücre, V0 = 9,3e-2 TCID50/ml,
// β = 2,7e-5 (TCID50/ml)^-1 gün^-1, p = 1,2e-2 TCID50/ml gün^-1 hücre^-1, c = 3,0 gün^-1, δ = 4,0 gün^-1, R0 = 11,1
const BACCAM={T0:4e8,V0:9.3e-2,beta:2.7e-5,p:1.2e-2,c:3.0,delta:4.0};
const WH_DEF={...BACCAM,g:0,          // hedef hücrelerin yenilenme hızı (gün^-1), T0'a doğru
 ifn:0,qF:1e-7,dF:1,KF:1,             // interferon: I ile üretilir, virüs üretimini p/(1+F/KF) azaltır (bağıl birim)
 ad:0,E0:1,B0:1,rE:1.6,rB:1.3,KV:10,lag:2.0,Emax:1e5,Bmax:1e5,dE:0.3,kE:2e-4,piA:1,dA:LN2/21,kA:2e-4,KA:100,A0:0,
 rx:0,rxT:1,eps:0.98};                 // antiviral: rxT gününden sonra p (1 − eps) ile çarpılır
// durum: [T, I, V, F, D(etkinleşme), E, B, A]
function whRHS(P,t,y){const[T,I,V,F,D,E,B,A]=y;const pe=P.p*(P.rx&&t>=P.rxT?1-P.eps:1)/(1+(P.ifn?F/P.KF:0));
 const inf=P.beta*T*V/(P.ad?1+A/P.KA:1),kill=P.ad?P.kE*E*I:0,neut=P.ad?P.kA*A*V:0,drive=V/(V+P.KV);
 return[P.g*(P.T0-T-I)-inf,inf-P.delta*I-kill,pe*I-P.c*V-neut,P.ifn?P.qF*I-P.dF*F:0,
  P.ad?(drive-D)/P.lag:0,
  P.ad?P.rE*D*E*(1-E/P.Emax)-P.dE*(E-P.E0)*(1-D):0,
  P.ad?P.rB*D*B*(1-B/P.Bmax):0,
  P.ad?P.piA*(B-P.B0)-P.dA*(A-P.A0*0):0];}
function rk4(f,t,y,h){const a=f(t,y),b=f(t+h/2,y.map((v,i)=>v+h/2*a[i])),c=f(t+h/2,y.map((v,i)=>v+h/2*b[i])),d=f(t+h,y.map((v,i)=>v+h*c[i]));
 return y.map((v,i)=>Math.max(0,v+h/6*(a[i]+2*b[i]+2*c[i]+d[i])));}
function withinHost(P0,days=14,h=0.002,every=10){const P={...WH_DEF,...P0};let y=[P.T0,0,P.V0,0,0,P.E0,P.B0,P.A0],t=0;const out=[[t,...y]];const n=Math.round(days/h);
 for(let k=1;k<=n;k++){y=rk4((tt,yy)=>whRHS(P,tt,yy),t,y,h);t=k*h;if(k%every===0)out.push([t,...y]);}return out;}
const R0wh=P=>P.beta*P.p*P.T0/(P.c*P.delta);
// büyüme hızı: (r+δ)(r+c) = βpT0'ın büyük kökü
const growthR=P=>{const s=P.c+P.delta;return(-s+Math.sqrt(s*s-4*(P.c*P.delta-P.beta*P.p*P.T0)))/2;};
// son büyüklük (kesin): ln s = R0 (s − 1) − β V0 / c, s = T∞/T0
function finalSize(P){const R=R0wh(P),k=P.beta*P.V0/P.c,f=s=>Math.log(s)-R*(s-1)+k;let lo=1e-300,hi=1-1e-15;
 if(f(hi)>0){}for(let i=0;i<200;i++){const m=Math.sqrt(lo*hi);if(f(m)<0)lo=m;else hi=m;}return Math.sqrt(lo*hi);}
function whSummary(out){let pk=0,pt=0,auc=0,clr=null;for(let i=0;i<out.length;i++){const v=out[i][3];if(v>pk){pk=v;pt=out[i][0];}if(i)auc+=(out[i][0]-out[i-1][0])*0.5*(v+out[i-1][3]);}
 for(let i=out.length-1;i>0;i--){if(out[i][3]>=1){clr=i<out.length-1?out[i+1][0]:null;break;}}
 const L=out[out.length-1];return{peak:pk,tPeak:pt,auc,cleared:clr,Tend:L[1]/out[0][1],E:L[6],A:L[8]};}
// ---------- 2. Aşı ve antikor düzeyleri ----------
// Doz: antijen G atımı. Kısa ömürlü plazma hücreleri S, uzun ömürlü plazma hücreleri L, hafıza B hücreleri M.
// IgM ve IgG ayrı üretilir; yarı ömürler: IgG ≈ 21 gün, IgM ≈ 5 gün (Morell ve ark. 1970; BioNumbers).
const VAXT={inaktif:{n:'İnaktif / alt birim',G:1,kG:0.5,adj:1},mrna:{n:'mRNA',G:1.2,kG:0.35,adj:1.3},canli:{n:'Canlı zayıflatılmış',G:2,kG:0.22,adj:1.6},toksoid:{n:'Toksoid',G:0.8,kG:0.5,adj:0.9}};
// Görüngüsel (fenomenolojik) doğrusal zincir modeli: antijen → etkinleşen B hücreleri X → plazma hücreleri S (kısa) ve L (uzun ömürlü) → IgM, IgG.
// Hafıza M birikir; hafıza varken yanıt hem büyür (1 + bM·M) hem hızlanır (τX / (1 + M/M50)) hem de çoğunlukla IgG olur.
const AB_DEF={tM:5,tG:21,tS:2,tL:1000,tMem:2000,tX:2.5,M50:0.3,bM:8,Mmax:10,kM:0.08,eL:0.004,pM:1,pG:1,pL:1,mem:0};
// durum: [G, X, S, L, M, IgM, IgG]
function abRHS(P,y){const[G,X,S,L,M,IgM,IgG]=y;const tX=P.tX/(1+M/P.M50),f=0.15+0.85*M/(M+0.08);
 return[-P.kG*G,P.adj*G*(1+P.bM*M)-X/tX,X/tX-S*LN2/P.tS,P.eL*S-L*LN2/P.tL,P.kM*S*(1-M/P.Mmax)-M*LN2/P.tMem,
  P.pM*(1-f)*S-IgM*LN2/P.tM,P.pG*f*S+P.pL*L-IgG*LN2/P.tG];}
function antibody(doses,type,days,P0){const P={...AB_DEF,...VAXT[type],...P0};let y=[0,0,0,0,P.mem,0,0];const h=0.05,out=[];const ds=[...doses].sort((a,b)=>a-b);let di=0;
 for(let k=0;k<=Math.round(days/h);k++){const t=k*h;while(di<ds.length&&ds[di]<=t+1e-9){y[0]+=P.G;di++;}if(k%4===0)out.push([t,y[0],y[1],y[2],y[3],y[4],y[5],y[6]]);
  const a=abRHS(P,y),b=abRHS(P,y.map((v,i)=>v+h/2*a[i])),c=abRHS(P,y.map((v,i)=>v+h/2*b[i])),d=abRHS(P,y.map((v,i)=>v+h*c[i]));y=y.map((v,i)=>Math.max(0,v+h/6*(a[i]+2*b[i]+2*c[i]+d[i])));}
 return out;}
// çıktı sütunları: [t, G, X, S, L, M, IgM, IgG]
function abPeak(out,t0,t1,col=7){let m=0,tm=t0;for(const r of out)if(r[0]>=t0&&r[0]<=t1&&r[col]>m){m=r[col];tm=r[0];}return{m,t:tm};}
// ---------- 3. Sürü bağışıklığı ----------
const herdT=(R0,E=1)=>(1-1/R0)/E;
// SIR son büyüklük, v kapsama, E etkinlik: z = s0 (1 − e^{−R0 z}), s0 = 1 − vE
function sirFinal(R0,v,E=1){const s0=Math.max(0,1-v*E);if(R0*s0<=1)return 0;let z=s0;for(let i=0;i<500;i++)z=s0*(1-Math.exp(-R0*z));return z;}
// Reed–Frost zincir binom salgını (rastgele karışım), N kişi
function reedFrost(N,R0,v,E,seed,I0=3,keep=false){const r=rng(seed);const st=new Uint8Array(N);// 0 S, 1 I, 2 R, 3 aşılı-korunmuş, 4 aşılı-korunmasız(S)
 for(let i=0;i<N;i++)if(r()<v)st[i]=r()<E?3:4;let inf=0;for(let i=0;i<N&&inf<I0;i++)if(st[i]===0||st[i]===4){st[i]=1;inf++;}
 const gen=[],hist=[];let q=1-R0/N;for(let g=0;g<200;g++){let nI=0;for(let i=0;i<N;i++)if(st[i]===1)nI++;gen.push(nI);if(keep)hist.push(st.slice());if(!nI)break;const pInf=1-Math.pow(q,nI);
  const nx=[];for(let i=0;i<N;i++){if((st[i]===0||st[i]===4)&&r()<pInf)nx.push(i);else if(st[i]===1)st[i]=2;}for(const i of nx)st[i]=1;}
 let tot=0;for(let i=0;i<N;i++)if(st[i]===2)tot++;return{st,gen,tot,hist};}
// ---------- 4. Antikor bağlanması ve afinite olgunlaşması ----------
const bound=(c,Kd)=>c/(c+Kd);
// iki kollu bağlanma: etkin ayrışma sabiti Kd_eff ≈ Kd² / (Kd + Cloc); Cloc: ikinci kolun yerel derişimi (M)
const avidKd=(Kd,Cloc=1e-4)=>Kd*Kd/(Kd+Cloc);
// Germinal merkez: her kuşakta klonlar mutasyona uğrar (log10 Kd'ye Gauss adım, ortalama kötüleşme), antijen yakalama olasılığıyla seçilir
function germinal(gens,seed,opt={}){const o={n:400,mu:0.08,sd:0.35,lethal:0.25,Ag:1e-8,start:-6,floor:-11,...opt};const r=rng(seed);
 let pop=Array.from({length:o.n},()=>o.start+0.3*gauss(r));const hist=[pop.slice()];
 for(let g=0;g<gens;g++){const kids=[];for(const k of pop){for(let j=0;j<2;j++){if(r()<o.lethal)continue;let x=k+(r()<0.5?o.mu+o.sd*gauss(r):0);x=Math.max(o.floor,x);kids.push(x);}}
  const w=kids.map(x=>bound(o.Ag,10**x));const next=[];const W=w.reduce((a,b)=>a+b,0);
  for(let i=0;i<o.n;i++){let u=r()*W,j=0;while(j<w.length-1&&(u-=w[j])>0)j++;next.push(kids[j]);}pop=next;hist.push(pop.slice());}return hist;}
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length;
// ---------- 5. Çeşitlilik ve klonal çoğalma ----------
// İşlevsel gen sayıları (bir alelinin işlevsel olması ölçütüyle; IMGT'ye dayanan tablo, PMC8234759)
const VDJ={IGHV:57,IGHD:23,IGHJ:6,IGKV:41,IGKJ:5,IGLV:34,IGLJ:5};
const vdjCount=g=>{const H=g.IGHV*g.IGHD*g.IGHJ,L=g.IGKV*g.IGKJ+g.IGLV*g.IGLJ;return{H,L,HL:H*L};};
const clonal=(n0,td,days)=>n0*Math.pow(2,days*24/td);
const daysTo=(n0,td,N)=>Math.log2(N/n0)*td/24;
// ---------- 6. Doku laboratuvarı (ajan tabanlı) ----------
// Alan: W × H µm, kemokin ve virüs ızgarası (hücre boyu DX µm). Zaman adımı dt dakika.
const TIS={W:800,H:480,DX:20,dt:0.5,
 Dc:600,kc:0.03,Dv:60,cv:3.0/1440,betaLoc:0.006,pLoc:0.6,eclipse:360,life:360,ifn:1,Di:300,ki:0.01,sI:0.4,pI:0.004,
 Td:40,bMot:0.5,sBac:1,sInf:0.4,sMac:0.6,
 neu:{v:7,pers:0.8,chi:6,r:8,pe:0.3,cap:15,life:1800},mac:{v:3,pers:0.9,chi:3,r:10,pe:0.12,cap:60,life:1e9},nk:{v:5,pers:0.8,chi:3,r:9,pk:0.05},ctl:{v:10,pers:0.8,chi:4,r:9,pk:0.3},
 recruit:0.4,ctlRate:0.01,abx:0,abxK:0.03,mut:0,Ab:0,opso:3,abDelay:1080,ctlDelay:720,memory:0,recOn:1,regen:0};
function tissue(seed,opt){const P={...TIS,...opt,neu:{...TIS.neu,...(opt&&opt.neu)},mac:{...TIS.mac,...(opt&&opt.mac)}};const nx=Math.round(P.W/P.DX),ny=Math.round(P.H/P.DX);
 return{P,r:rng(seed),t:0,nx,ny,C:new Float32Array(nx*ny),V:new Float32Array(nx*ny),I:new Float32Array(nx*ny),cell:new Uint8Array(nx*ny),cage:new Float32Array(nx*ny),ag:[],id:1,log:[],stat:{eaten:0,killed:0,born:0,died:0}};}
function addAgent(S,type,x,y,ex){const r=S.r,a={id:S.id++,type,x,y,th:r()*2*Math.PI,age:0,eat:0,res:0,...ex};S.ag.push(a);return a;}
function gi(S,x,y){const i=Math.min(S.nx-1,Math.max(0,Math.floor(x/S.P.DX))),j=Math.min(S.ny-1,Math.max(0,Math.floor(y/S.P.DX)));return j*S.nx+i;}
function grad(S,F,x,y){const i=Math.min(S.nx-2,Math.max(1,Math.floor(x/S.P.DX))),j=Math.min(S.ny-2,Math.max(1,Math.floor(y/S.P.DX))),n=S.nx;
 return[(F[j*n+i+1]-F[j*n+i-1])/(2*S.P.DX),(F[(j+1)*n+i]-F[(j-1)*n+i])/(2*S.P.DX)];}
// açık (FTCS) yayılma, kararlılık için alt adımlar; sınırlar yansıtıcı
function diffuse(F,nx,ny,D,k,dx,dt){const lam=D*dt/(dx*dx),m=Math.max(1,Math.ceil(lam/0.2)),l=lam/m,kd=Math.exp(-k*dt/m);const G=new Float32Array(F.length);
 for(let s=0;s<m;s++){for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const c=j*nx+i,v=F[c];const L=F[j*nx+(i>0?i-1:i)]+F[j*nx+(i<nx-1?i+1:i)]+F[(j>0?j-1:j)*nx+i]+F[(j<ny-1?j+1:j)*nx+i]-4*v;G[c]=(v+l*L)*kd;}F.set(G);}}
function moveAgent(S,a,sp,chi,pers,F){const r=S.r,P=S.P;let gx=0,gy=0;if(F&&chi){[gx,gy]=grad(S,F,a.x,a.y);}
 const gm=Math.hypot(gx,gy),bias=gm>1e-9?Math.min(1,chi*gm/(gm+0.002)):0;
 a.th+=Math.sqrt(2*(1-pers))*gauss(r)*0.9;let dx=Math.cos(a.th),dy=Math.sin(a.th);if(bias>0){dx=(1-bias)*dx+bias*gx/gm;dy=(1-bias)*dy+bias*gy/gm;const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n;a.th=Math.atan2(dy,dx);}
 a.x+=sp*P.dt*dx;a.y+=sp*P.dt*dy;if(a.x<2){a.x=2;a.th=Math.PI-a.th;}if(a.x>P.W-2){a.x=P.W-2;a.th=Math.PI-a.th;}if(a.y<2){a.y=2;a.th=-a.th;}if(a.y>P.H-2){a.y=P.H-2;a.th=-a.th;}}
function tStep(S){const P=S.P,r=S.r,dt=P.dt,n=S.nx;S.t+=dt;const memo=P.memory;
 const abOn=P.Ab>0||memo||S.t>=P.abDelay,Ab=memo?Math.max(P.Ab,1):P.Ab||(S.t>=P.abDelay?Math.min(1,(S.t-P.abDelay)/1440):0),ctlOn=memo?S.t>=240:S.t>=P.ctlDelay;
 // doku hücreleri ve virüs
 for(let c=0;c<S.cell.length;c++){const st=S.cell[c];if(st===0){const v=S.V[c];if(v>0&&r()<1-Math.exp(-P.betaLoc*v*dt)){S.cell[c]=1;S.cage[c]=0;}else if(P.ifn&&S.I[c]>0.05&&r()<P.pI*S.I[c]*dt){S.cell[c]=4;S.cage[c]=0;}}
  else if(st===1){S.cage[c]+=dt;if(S.cage[c]>=P.eclipse){S.cell[c]=2;S.cage[c]=0;}S.C[c]+=P.sInf*0.3*dt;if(P.ifn)S.I[c]+=P.sI*dt;}
  else if(st===2){S.cage[c]+=dt;S.V[c]+=P.pLoc*dt;S.C[c]+=P.sInf*dt;if(P.ifn)S.I[c]+=P.sI*0.5*dt;if(S.cage[c]>=P.life){S.cell[c]=3;S.cage[c]=0;S.stat.died++;}}
  else if(st===4){S.cage[c]+=dt;if(S.cage[c]>2880&&S.I[c]<0.02)S.cell[c]=0;}
  else if(st===3&&P.regen){S.cage[c]+=dt;if(S.cage[c]>P.regen*60&&r()<0.002*dt){S.cell[c]=0;}}}
 if(Ab>0)for(let c=0;c<S.V.length;c++)S.V[c]*=Math.exp(-3*Ab*dt/60);
 diffuse(S.V,S.nx,S.ny,P.Dv,P.cv,P.DX,dt);diffuse(S.C,S.nx,S.ny,P.Dc,P.kc,P.DX,dt);if(P.ifn)diffuse(S.I,S.nx,S.ny,P.Di,P.ki,P.DX,dt);
 // bakteriler
 const bac=[],imm=[];for(const a of S.ag)(a.type==='bak'?bac:imm).push(a);
 const kBorn=LN2/P.Td*dt;const nb=[];
 for(const b of bac){b.age+=dt;S.C[gi(S,b.x,b.y)]+=P.sBac*dt;moveAgent(S,b,P.bMot,0,0.5,null);
  if(P.abx&&!b.res&&r()<P.abxK*dt){b.dead=1;S.stat.killed++;continue;}
  if(r()<kBorn&&bac.length+nb.length<3000){const k={id:S.id++,type:'bak',x:b.x+4*(r()-0.5),y:b.y+4*(r()-0.5),th:r()*6.28,age:0,eat:0,res:b.res||(P.mut&&r()<P.mut?1:0)};nb.push(k);S.stat.born++;if(k.res&&!b.res)S.log.push([S.t,'Dirençli bir mutant bakteri doğdu.']);}}
 // bağışıklık hücreleri (yutma için bakteriler ızgara kutularına dağıtılır)
 const cellAt=(x,y)=>gi(S,x,y);const bin=new Array(S.nx*S.ny);for(const b of bac){if(b.dead)continue;const k=gi(S,b.x,b.y);(bin[k]||(bin[k]=[])).push(b);}
 for(const a of imm){a.age+=dt;const q=P[a.type]||{};moveAgent(S,a,q.v||0,q.chi||0,q.pers||0.8,S.C);
  if(a.type==='neu'||a.type==='mac'){const R2=q.r*q.r,pe=q.pe*(Ab>0?1+(P.opso-1)*Math.min(1,Ab):1);const ci=Math.floor(a.x/P.DX),cj=Math.floor(a.y/P.DX);let full=false;
   for(let jj=cj-1;jj<=cj+1&&!full;jj++)for(let ii=ci-1;ii<=ci+1&&!full;ii++){if(ii<0||jj<0||ii>=S.nx||jj>=S.ny)continue;const L=bin[jj*S.nx+ii];if(!L)continue;
    for(const b of L){if(b.dead)continue;const dx=b.x-a.x,dy=b.y-a.y;if(dx*dx+dy*dy<R2&&r()<pe){b.dead=1;a.eat++;S.stat.eaten++;if(a.type==='mac')S.C[cellAt(a.x,a.y)]+=P.sMac*20;if(a.eat>=q.cap){full=true;break;}}}}
   if(a.type==='mac'){const c=cellAt(a.x,a.y);S.V[c]*=0.9;}
   if(a.type==='neu'&&(a.eat>=q.cap||a.age>q.life)){a.dead=1;if(a.eat>=q.cap)S.log.push([S.t,'Bir nötrofil doyup öldü ('+a.eat+' bakteri).']);}}
  else if(a.type==='nk'||a.type==='ctl'){const c=cellAt(a.x,a.y),st=S.cell[c];if((st===1||st===2)&&r()<q.pk){S.cell[c]=3;S.cage[c]=0;a.eat++;S.stat.killed++;}}}
 S.ag=S.ag.filter(a=>!a.dead).concat(nb);
 // damardan alım (üst kenar): nötrofiller kemokin düzeyine göre, CTL'ler edinilmiş yanıttan sonra
 if(P.recOn){let cs=0;for(let i=0;i<n;i++)cs+=S.C[i]+S.C[n+i];cs/=2*n;const nN=S.ag.reduce((s,a)=>s+(a.type==='neu'),0);
  if(nN<250&&r()<P.recruit*dt*Math.min(20,cs)){addAgent(S,'neu',r()*P.W,4);}}
 if(ctlOn){let inf=0;for(let c=0;c<S.cell.length;c++)if(S.cell[c]===1||S.cell[c]===2)inf++;const nC=S.ag.reduce((s,a)=>s+(a.type==='ctl'),0);
  if(inf>0&&nC<120&&r()<P.ctlRate*dt*(memo?4:1)*Math.min(10,inf/5+1)){addAgent(S,'ctl',r()*P.W,4);if(nC===0)S.log.push([S.t,memo?'Hafıza T hücreleri dokuya ulaştı.':'Lenf düğümünden gelen ilk sitotoksik T hücresi dokuda.']);}}
 S.abNow=Ab;}
function tCount(S){const o={bak:0,res:0,neu:0,mac:0,nk:0,ctl:0,inf:0,dead:0,prot:0,V:0,Cmax:0};for(const a of S.ag){o[a.type]++;if(a.type==='bak'&&a.res)o.res++;}
 for(let c=0;c<S.cell.length;c++){const s=S.cell[c];if(s===1||s===2)o.inf++;else if(s===3)o.dead++;else if(s===4)o.prot++;o.V+=S.V[c];if(S.C[c]>o.Cmax)o.Cmax=S.C[c];}o.deadF=o.dead/S.cell.length;return o;}
// rastgele yürüyüş: 2B'de ortalama kare yer değiştirme <r²> = 4 D t, kalıcı yürüyüşte D = v² τp / 2
function msdTest(v,pers,steps,n,seed){const S=tissue(seed,{});let acc=0;for(let k=0;k<n;k++){const a={x:400,y:240,th:S.r()*6.283};for(let s=0;s<steps;s++){const ox=a.x,oy=a.y;a.th+=Math.sqrt(2*(1-pers))*gauss(S.r)*0.9;a.x+=v*S.P.dt*Math.cos(a.th);a.y+=v*S.P.dt*Math.sin(a.th);}acc+=(a.x-400)**2+(a.y-240)**2;}return acc/n;}
// ===== testler =====
function runTests(){const rows=[],T=(n,c,q,r,e,ok)=>rows.push([n,c,q,r,e,ok?'geçti':'kaldı']);const f=(v,d=3)=>(Math.round(v*10**d)/10**d).toString().replace('.',',').replace('-','−');const ex=v=>v.toExponential(2).replace('.',',').replace('e+','e').replace('e-','e−');
 const B={...BACCAM};T('Temel üreme sayısı (Baccam)','β p T0 / (c δ)','R0',f(R0wh(B),2),'11,1 (makaledeki geometrik ortalama R0; parametrelerin ortalamasıyla 10,8)',Math.abs(R0wh(B)-10.8)<0.01);
 const o=withinHost({...B},12,0.001,5),s=whSummary(o),fs=finalSize(B);
 T('Son büyüklük (kesin çözüm)','ln s = R0 (s − 1) − βV0/c','kalan hedef hücre',ex(o[o.length-1][1]/B.T0),ex(fs),Math.abs(Math.log(o[o.length-1][1]/B.T0/fs))<0.02);
 const r=growthR(B);let i1=o.findIndex(q=>q[0]>=0.4),i2=o.findIndex(q=>q[0]>=0.9);const rs=Math.log(o[i2][3]/o[i1][3])/(o[i2][0]-o[i1][0]);
 T('Erken büyüme hızı','(r + δ)(r + c) = βpT0','r (gün⁻¹)',f(rs,2)+' (benzetim)',f(r,2)+' (analitik)',Math.abs(rs/r-1)<0.03);
 T('Virüs tepe günü','Baccam parametreleri','gün',f(s.tPeak,2),'2–3 (gönüllü verisinin ortalaması 3. günde zirve)',s.tPeak>=1.8&&s.tPeak<=3.2);
 const full=whSummary(withinHost({...B,ad:1},20)),vac=whSummary(withinHost({...B,ad:1,E0:60,B0:60,A0:2e3,lag:0.5},20));
 T('Aşılı kişide virüs','hafıza ve antikor var','tepe titre (TCID50/ml)',ex(vac.peak),'aşısız '+ex(full.peak)+' değerinden en az 100 kat az',vac.peak<full.peak/100);
 const chr=withinHost({...B,g:0.5},40,0.004,5),chrA=withinHost({...B,g:0.5,ad:1},40,0.004,5);const Vl=chr[chr.length-1][3],Va=chrA[chrA.length-1][3];
 T('Hücre yenilenmesi olunca','40. gün, yenilenme 0,5/gün','virüs (edinilmiş yok / var)',ex(Vl)+' / '+ex(Va),'yanıt yoksa kalıcı enfeksiyon, yanıt varsa temizlenir',Vl>10&&Va<1e-3);
 const rx1=whSummary(withinHost({...B,rx:1,rxT:1},12)),rx3=whSummary(withinHost({...B,rx:1,rxT:3},12));
 T('Antiviral ilacın zamanlaması','%98 etkili, 1. ve 3. gün','virüs yükü alanı (AUC)',ex(rx1.auc)+' / '+ex(rx3.auc),'erken başlama AUC’yi belirgin azaltır',rx1.auc<0.6*rx3.auc);
 const a1=antibody([0],'inaktif',120),p1=abPeak(a1,0,60),m1=abPeak(a1,0,60,6);const a2=antibody([0,28],'inaktif',120),p2=abPeak(a2,28,80);
 T('Birincil ve ikincil yanıt','inaktif aşı, 0. ve 28. gün','IgG tepesi (bağıl), gün',f(p1.m,0)+' @'+f(p1.t,0)+' → '+f(p2.m,0)+' @'+f(p2.t-28,0),'ikinci doz daha yüksek ve daha hızlı',p2.m>5*p1.m&&p2.t-28<p1.t);
 T('Önce IgM, sonra IgG','birincil yanıt','tepe günleri',f(m1.t,1)+' / '+f(p1.t,1),'IgM daha erken',m1.t<p1.t);
 let k1=a2.findIndex(q=>q[0]>=70),k2=a2.findIndex(q=>q[0]>=110);const hl=(a2[k2][0]-a2[k1][0])*LN2/Math.log(a2[k1][7]/a2[k2][7]);
 T('IgG azalması','ikinci dozdan 42–82 gün sonra','görünür yarı ömür (gün)',f(hl,1),'≥ 21 (serbest IgG 21 gün; uzun ömürlü plazma hücreleri yavaşlatır)',hl>=20&&hl<400);
 T('Sürü bağışıklığı eşiği','kızamık R0 = 12–18','gereken kapsama',f(100*herdT(12),1)+'–'+f(100*herdT(18),1)+' %','%92–94 (1 − 1/R0)',Math.abs(herdT(12)-11/12)<1e-12);
 const z0=sirFinal(2.5,0),z1=sirFinal(2.5,0.7);T('SIR son büyüklük','R0 = 2,5','salgın boyu (aşısız / %70 kapsama)',f(z0,4)+' / '+f(z1,4),'0,8926 / 0 (eşik %60)',Math.abs(z0-0.8926)<5e-4&&z1===0);
 let rfs=0;for(let k=0;k<20;k++)rfs+=reedFrost(4000,2.5,0,1,k+1,20).tot/4000;T('Reed–Frost benzetimi','N = 4000, R0 = 2,5, 20 deneme','ortalama salgın boyu',f(rfs/20,3),f(z0,3)+' (SIR)',Math.abs(rfs/20-z0)<0.03);
 T('Bağlanma eğrisi','[Ab] = Kd','bağlı kesir',f(bound(1e-8,1e-8),3),'0,5',bound(1e-8,1e-8)===0.5);
 const gh=germinal(25,7),m0=mean(gh[0]),mL=mean(gh[25]);T('Afinite olgunlaşması','25 kuşak, antijen 10 nM','ortalama log10 Kd',f(m0,2)+' → '+f(mL,2),'en az 2 basamak iyileşme (10⁻⁶ M → 10⁻⁸–10⁻¹⁰ M)',mL<m0-2);
 const vc=vdjCount(VDJ);T('V(D)J birleşimleri','57·23·6 ağır × (41·5 + 34·5) hafif','eşleşme sayısı',vc.HL.toLocaleString('tr-TR'),'7866 × 375 = 2 949 750',vc.HL===2949750);
 T('Klonal çoğalma','8 saatte bir bölünme, 7 gün','tek hücreden',Math.round(clonal(1,8,7)).toLocaleString('tr-TR'),'2²¹ = 2 097 152',Math.round(clonal(1,8,7))===2097152);
 const v=7,pers=0.8,Ns=2400,msd=msdTest(v,pers,Ns,1500,3);const cc=Math.exp(-(1-pers)*0.81),l=v*TIS.dt,th=Ns*l*l*((1+cc)/(1-cc)-2*cc*(1-cc**Ns)/(Ns*(1-cc)**2));
 T('Hücre yürüyüşü','v = 7 µm/dk, kalıcılık 0,8, 20 saat, 1500 hücre','⟨r²⟩ (µm²)',f(msd,0),f(th,0)+' (kalıcı rastgele yürüyüş: N l² (1+c)/(1−c) − …)',Math.abs(msd/th-1)<0.08);
 const Sb=tissue(5,{recOn:0});for(let k=0;k<40;k++)addAgent(Sb,'bak',400+40*(Sb.r()-0.5),240+40*(Sb.r()-0.5));for(let k=0;k<240;k++)tStep(Sb);
 const nb=tCount(Sb).bak,exb=40*Math.pow(2,120/TIS.Td);T('Bakteri çoğalması','bağışıklık yok, Td = 40 dk, 2 saat','bakteri sayısı',String(nb),f(exb,0)+' (40 · 2³)',Math.abs(nb/exb-1)<0.25);
 const F=new Float32Array(41*41);F[20*41+20]=1000;diffuse(F,41,41,600,0,20,20);let m=0,vv=0;for(let j=0;j<41;j++)for(let i=0;i<41;i++){const w=F[j*41+i];m+=w;vv+=w*(((i-20)*20)**2+((j-20)*20)**2);}
 T('Kemokin yayılması','D = 600 µm²/dk, 20 dk','kütle, ⟨r²⟩',f(m,1)+', '+f(vv/m,0),'1000, '+f(4*600*20,0)+' (4Dt)',Math.abs(m-1000)<0.1&&Math.abs(vv/m/(4*600*20)-1)<0.03);
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={runTests,withinHost,whSummary,R0wh,growthR,finalSize,antibody,abPeak,herdT,sirFinal,reedFrost,bound,avidKd,germinal,vdjCount,clonal,daysTo,tissue,tStep,addAgent,tCount,BACCAM,WH_DEF,VAXT,VDJ,TIS};
