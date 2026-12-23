/*CORE-START*/
const RK=0.0083144626; // kJ/(mol K)
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// 2D hard-disk gas with reactive collisions A+B <=> C+D. units: nm, ps, g/mol, kJ/mol
function makeMD(o){
 const M={W:o.W||120,H:o.H||75,r:o.r||0.9,m:o.m||30,T:o.T||400,Ea:o.Ea??12,dH:o.dH??-4,cat:o.cat||0,p:o.p??1,thermo:o.thermo??true,tau:o.tau||40,
  count:o.count||false,max:o.max||1200,N:0,t:0,R:rng(o.seed||1),ev:[],nf:0,nr:0};
 const NM=M.max;M.x=new Float64Array(NM);M.y=new Float64Array(NM);M.vx=new Float64Array(NM);M.vy=new Float64Array(NM);M.s=new Uint8Array(NM);
 const gauss=()=>{let u=0,v=0;while(!u)u=M.R();v=M.R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};
 M.add=(sp,n,T)=>{const sg=Math.sqrt(RK*(T??M.T)/M.m),d2=4*M.r*M.r*1.02;let tries=0;
  for(let k=0;k<n&&M.N<NM;k++){let x,y,ok;do{x=M.r+M.R()*(M.W-2*M.r);y=M.r+M.R()*(M.H-2*M.r);ok=true;
    for(let j=0;j<M.N;j++){const dx=M.x[j]-x,dy=M.y[j]-y;if(dx*dx+dy*dy<d2){ok=false;break;}}}while(!ok&&++tries<20000);
   const i=M.N++;M.x[i]=x;M.y[i]=y;M.vx[i]=sg*gauss();M.vy[i]=sg*gauss();M.s[i]=sp;}};
 M.remove=(sp,n)=>{let k=0;for(let i=M.N-1;i>=0&&k<n;i--)if(M.s[i]===sp){const l=--M.N;M.x[i]=M.x[l];M.y[i]=M.y[l];M.vx[i]=M.vx[l];M.vy[i]=M.vy[l];M.s[i]=M.s[l];k++;}};
 M.counts=()=>{const c=[0,0,0,0];for(let i=0;i<M.N;i++)c[M.s[i]]++;return c;};
 M.ke=()=>{let e=0;for(let i=0;i<M.N;i++)e+=M.vx[i]**2+M.vy[i]**2;return 0.5*M.m*e;};
 M.temp=()=>M.N?M.ke()/M.N/RK:0; // 2D: <KE>=kT
 M.area=()=>(M.W-2*M.r)*(M.H-2*M.r);
 M.phi=()=>M.N*Math.PI*M.r*M.r/(M.W*M.H);
 M.barF=()=>Math.max(0,M.Ea-M.cat);M.barR=()=>Math.max(0,M.Ea-M.cat-M.dH);
 let cs=3,nx,ny,head,next;
 function grid(){cs=Math.max(2.2*M.r,3);nx=Math.ceil(M.W/cs);ny=Math.ceil(M.H/cs);if(!head||head.length!==nx*ny)head=new Int32Array(nx*ny);if(!next||next.length!==NM)next=new Int32Array(NM);head.fill(-1);
  for(let i=0;i<M.N;i++){const c=Math.min(nx-1,Math.max(0,M.x[i]/cs|0))+nx*Math.min(ny-1,Math.max(0,M.y[i]/cs|0));next[i]=head[c];head[c]=i;}}
 function collide(i,j,dt){const r2=2*M.r;let dx=M.x[i]-M.x[j],dy=M.y[i]-M.y[j];const dvx=M.vx[i]-M.vx[j],dvy=M.vy[i]-M.vy[j];
  const b=dx*dvx+dy*dvy;if(b>=0)return;const d2=dx*dx+dy*dy;if(d2>=r2*r2)return;const v2=dvx*dvx+dvy*dvy;
  let s=(b+Math.sqrt(Math.max(0,b*b-v2*(d2-r2*r2))))/v2; // backtrack to contact
  if(!(s>=0))s=0;if(s>dt)s=dt;
  M.x[i]-=M.vx[i]*s;M.y[i]-=M.vy[i]*s;M.x[j]-=M.vx[j]*s;M.y[j]-=M.vy[j]*s;
  dx=M.x[i]-M.x[j];dy=M.y[i]-M.y[j];const d=Math.hypot(dx,dy)||1e-9,nxx=dx/d,nyy=dy/d;
  const u=dvx*nxx+dvy*nyy;const mu=M.m/2,En=0.5*mu*u*u;let u2=-u; // elastic default
  const si=M.s[i],sj=M.s[j];
  if((si^sj)===1){const fwd=si<2;const bar=fwd?M.barF():M.barR();
   if(En>=bar&&M.R()<M.p){if(M.count){fwd?M.nf++:M.nr++;}else{
     const En2=En+(fwd?-M.dH:M.dH);if(En2>=0){u2=Math.sqrt(2*En2/mu);M.s[i]^=2;M.s[j]^=2;fwd?M.nf++:M.nr++;M.ev.push([(M.x[i]+M.x[j])/2,(M.y[i]+M.y[j])/2,M.t,fwd?1:0]);}}}}
  const du=u2-u;M.vx[i]+=0.5*du*nxx;M.vy[i]+=0.5*du*nyy;M.vx[j]-=0.5*du*nxx;M.vy[j]-=0.5*du*nyy;
  M.x[i]+=M.vx[i]*s;M.y[i]+=M.vy[i]*s;M.x[j]+=M.vx[j]*s;M.y[j]+=M.vy[j]*s;}
 M.step=(dt,n)=>{for(let k=0;k<n;k++){const N=M.N,r=M.r,W=M.W,H=M.H;
  for(let i=0;i<N;i++){let x=M.x[i]+M.vx[i]*dt,y=M.y[i]+M.vy[i]*dt;
   if(x<r){x=2*r-x;M.vx[i]=Math.abs(M.vx[i]);}else if(x>W-r){x=2*(W-r)-x;M.vx[i]=-Math.abs(M.vx[i]);}
   if(y<r){y=2*r-y;M.vy[i]=Math.abs(M.vy[i]);}else if(y>H-r){y=2*(H-r)-y;M.vy[i]=-Math.abs(M.vy[i]);}
   M.x[i]=x;M.y[i]=y;}
  grid();
  for(let cy=0;cy<ny;cy++)for(let cx=0;cx<nx;cx++){for(let i=head[cx+nx*cy];i>=0;i=next[i]){
   for(let j=next[i];j>=0;j=next[j])collide(i,j,dt);
   const nb=[[1,0],[-1,1],[0,1],[1,1]];for(const[ox,oy]of nb){const qx=cx+ox,qy=cy+oy;if(qx<0||qx>=nx||qy>=ny)continue;for(let j=head[qx+nx*qy];j>=0;j=next[j])collide(i,j,dt);}}}
  if(M.thermo&&N){const T=M.temp();if(T>0){const l=Math.sqrt(1+dt/M.tau*(M.T/T-1));for(let i=0;i<N;i++){M.vx[i]*=l;M.vy[i]*=l;}}}
  M.t+=dt;}};
 return M;}
// theory: 2D line-of-centres collision theory (Enskog-corrected)
function chi2(phi){return(1-7*phi/16)/(1-phi)**2;}
function kTheory(T,Ea,M){const kT=RK*T;return M.p*chi2(M.phi())*2*(2*M.r)*Math.sqrt(Math.PI*kT/M.m)*Math.exp(-Ea/kT);} // nm^2/ps
function Keq(T,dH){return Math.exp(-dH/(RK*T));}
// ODE for counts with rate constants kf,kr and area A
function odeStep(c,kf,kr,A,dt){const f=c=>{const r=(kf*c[0]*c[1]-kr*c[2]*c[3])/A;return[-r,-r,r,r];};
 const a=f(c),b=f(c.map((v,i)=>v+a[i]*dt/2)),d=f(c.map((v,i)=>v+b[i]*dt/2)),e=f(c.map((v,i)=>v+d[i]*dt));return c.map((v,i)=>v+dt/6*(a[i]+2*b[i]+2*d[i]+e[i]));}
// real gas-phase equilibria, ideal gas, constant dCp. data: NIST-JANAF 298.15 K
const RX={
 haber:{dH:-91.80,dS:-198.10,dCp:-45.3},
 n2o4:{dH:57.12,dS:175.7,dCp:-4.8}};
function Kp(rx,T){const R=RX[rx],T0=298.15,h=R.dH+R.dCp*(T-T0)/1000,s=R.dS+R.dCp*Math.log(T/T0);return{K:Math.exp(-(h-T*s/1000)/(RK*T)),dH:h,dS:s,dG:h-T*s/1000};}
function eqComp(rx,T,P){const K=Kp(rx,T).K;
 if(rx==='n2o4'){const a=Math.sqrt(K/(K+4*P));return{a,y:[(1-a)/(1+a),2*a/(1+a)],K};}
 // N2+3H2 <=> 2NH3, feed 1:3
 const g=xi=>{const tot=4-2*xi,yN=(1-xi)/tot,yH=(3-3*xi)/tot,yA=2*xi/tot;return Math.log(yA*yA/(yN*yH**3)/(P*P))-Math.log(K);};
 let lo=1e-12,hi=1-1e-12;for(let k=0;k<200;k++){const m=(lo+hi)/2;g(m)>0?hi=m:lo=m;}const xi=(lo+hi)/2,tot=4-2*xi;
 return{a:xi,y:[(1-xi)/tot,(3-3*xi)/tot,2*xi/tot],K};}
async function runTests(cb){const rows=[],tr=(v,d)=>v.toFixed(d).replace('.',','),tick=()=>new Promise(r=>setTimeout(r,0));
 {const M=makeMD({thermo:false,Ea:1e9,seed:3});M.add(0,150);M.add(1,150);const e0=M.ke();for(let k=0;k<10;k++){M.step(0.2,500);await tick();}
  rows.push(['Enerji korunumu','300 molekül, 5000 adım (tarayıcı)','göreli değişim',Math.abs((M.ke()-e0)/e0).toExponential(1),'0']);cb(rows);}
 for(const T of[300,700]){const M=makeMD({count:true,Ea:10,dH:0,T,seed:5+T});M.add(0,150);M.add(1,150);M.step(0.2,1000);M.nf=0;const t=M.t;
  for(let k=0;k<30;k++){M.step(0.2,T<400?1000:500);await tick();}const k=M.nf/((M.t-t)*150*150/M.area());
  rows.push(['Hız sabiti k(T)','T = '+T+' K, '+M.nf+' tepkime çarpışması (tarayıcı)','ölçülen / kuram',tr(k/kTheory(T,10,M),3),'1 (istatistik ±'+tr(1/Math.sqrt(M.nf),3)+')']);cb(rows);}
 {const M=makeMD({Ea:8,dH:-3,T:400,seed:12});M.add(0,200);M.add(1,200);for(let k=0;k<20;k++){M.step(0.2,1000);await tick();}let s=0,sa=0,n=0;
  for(let k=0;k<150;k++){M.step(0.2,100);const c=M.counts();s+=c[2];sa+=c[0];n++;if(k%15===0)await tick();}
  rows.push(['Denge sabiti K','T = 400 K, ΔH = −3 kJ/mol (tarayıcı)','⟨C⟩²/⟨A⟩²',tr((s/sa)**2,2),tr(Keq(400,-3),2)]);cb(rows);}
 return rows;}
// ================= SÜRÜM 2: MEKANİZMALAR, HIZ YASALARI, ARRHENIUS–EYRING, GENEL DENGE =================
// --- tepkime ağı: kütle etkisi yasası, uyarlamalı Dormand–Prince RK45 ---
// net = {sp:[adlar], fix:[sabit tutulan türler], rx:[{r:{tür:kat}, p:{tür:kat}, k}]}
function netRates(net,c,k){const n=net.sp.length,d=new Float64Array(n);for(let q=0;q<net.rx.length;q++){const R=net.rx[q];let v=k[q];for(const s in R.r){const i=net.idx[s];v*=c[i]**R.r[s];}if(!v)continue;for(const s in R.r)d[net.idx[s]]-=R.r[s]*v;for(const s in R.p)d[net.idx[s]]+=R.p[s]*v;}for(const s of net.fix||[])d[net.idx[s]]=0;return d;}
function prepNet(net){net.idx={};net.sp.forEach((s,i)=>net.idx[s]=i);return net;}
function simNet(net,k,c0,tEnd,o={}){prepNet(net);const n=net.sp.length,rtol=o.rtol??1e-7,atol=o.atol??1e-12,nOut=o.nOut??400;
 const A=[[],[1/5],[3/40,9/40],[44/45,-56/15,32/9],[19372/6561,-25360/2187,64448/6561,-212/729],[9017/3168,-355/33,46732/5247,49/176,-5103/18656],[35/384,0,500/1113,125/192,-2187/6784,11/84]];
 const B5=[35/384,0,500/1113,125/192,-2187/6784,11/84,0],B4=[5179/57600,0,7571/16695,393/640,-92097/339200,187/2100,1/40];
 let t=0,y=Float64Array.from(c0),h=o.h0??tEnd*1e-6;const T=[0],Y=[Array.from(y)];let next=tEnd/nOut,steps=0,rej=0;const K=new Array(7);
 while(t<tEnd&&steps<(o.maxSteps??200000)){if(t+h>next)h=next-t;if(t+h>tEnd)h=tEnd-t;K[0]=netRates(net,y,k);
  for(let s=1;s<7;s++){const ys=new Float64Array(n);for(let i=0;i<n;i++){let v=y[i];for(let j=0;j<s;j++)v+=h*A[s][j]*K[j][i];ys[i]=v;}K[s]=netRates(net,ys,k);}
  let err=0;const y5=new Float64Array(n);for(let i=0;i<n;i++){let a=y[i],b=y[i];for(let j=0;j<7;j++){a+=h*B5[j]*K[j][i];b+=h*B4[j]*K[j][i];}y5[i]=a;const sc=atol+rtol*Math.max(Math.abs(y[i]),Math.abs(a));err=Math.max(err,Math.abs(a-b)/sc);}
  if(err<=1||h<1e-14*tEnd){t+=h;y=y5;for(let i=0;i<n;i++)if(y[i]<0&&y[i]>-1e-9)y[i]=0;steps++;while(t>=next-1e-12*tEnd&&next<=tEnd*(1+1e-12)){T.push(t);Y.push(Array.from(y));next+=tEnd/nOut;}}else rej++;
  h*=Math.min(5,Math.max(0.2,0.9*Math.pow(Math.max(err,1e-10),-0.2)));if(h<=0||!isFinite(h))h=tEnd/nOut;}
 if(T[T.length-1]<t){T.push(t);Y.push(Array.from(y));}return{t:T,c:Y,steps,rej,y};}
// --- hazır mekanizmalar (birimler: derişim mol/L, zaman s) ---
const MECH={
 bir:{n:'Birinci derece: A → B',sp:['A','B'],rx:[{r:{A:1},p:{B:1}}],k:[0.1],kn:['k'],c0:[1,0],t:50,not:'Hız [A] ile orantılı; yarılanma süresi derişimden bağımsız: t½ = ln2 / k.'},
 iki:{n:'İkinci derece: 2A → B',sp:['A','B'],rx:[{r:{A:2},p:{B:1}}],k:[0.1],kn:['k'],c0:[1,0],t:60,not:'Hız = k[A]² (tanım: −½ d[A]/dt). Her yarılanma bir öncekinin iki katı sürer.'},
 ardisik:{n:'Ardışık: A → B → C',sp:['A','B','C'],rx:[{r:{A:1},p:{B:1}},{r:{B:1},p:{C:1}}],k:[0.3,0.1],kn:['k₁','k₂'],c0:[1,0,0],t:40,not:'Ara ürün B önce birikir, sonra tükenir. En yüksek değerine t = ln(k₁/k₂)/(k₁−k₂) anında ulaşır. Yavaş basamak hızı belirler.'},
 paralel:{n:'Paralel: A → B ve A → C',sp:['A','B','C'],rx:[{r:{A:1},p:{B:1}},{r:{A:1},p:{C:1}}],k:[0.2,0.05],kn:['k₁','k₂'],c0:[1,0,0],t:30,not:'Ürün oranı her an [B]/[C] = k₁/k₂: kinetik kontrol. Sıcaklık, Ea’ları farklı iki yolun oranını değiştirir.'},
 tersinir:{n:'Tersinir: A ⇌ B',sp:['A','B'],rx:[{r:{A:1},p:{B:1}},{r:{B:1},p:{A:1}}],k:[0.2,0.05],kn:['k₊','k₋'],c0:[1,0,0],t:30,not:'Denge K = k₊/k₋ = [B]/[A]. Dengeye yaklaşım hızı k₊ + k₋’dir, yalnız k₊ değil.'},
 oncu:{n:'Ön denge: A ⇌ I → P',sp:['A','I','P'],rx:[{r:{A:1},p:{I:1}},{r:{I:1},p:{A:1}},{r:{I:1},p:{P:1}}],k:[5,10,0.2],kn:['k₁','k₋₁','k₂'],c0:[1,0,0],t:40,not:'Hızlı ön denge [I] = (k₁/k₋₁)[A]; görünür hız sabiti k₁k₂/k₋₁. Kararlı durum yaklaşımıyla karşılaştır.'},
 otokat:{n:'Otokataliz: A + B → 2B',sp:['A','B'],rx:[{r:{A:1,B:1},p:{B:2}}],k:[1],kn:['k'],c0:[1,0.01,0],t:15,not:'Ürün kendi oluşumunu hızlandırır: S biçimli eğri, bekleme süresi ve ani tükeniş. Kandaki pıhtılaşma ve bazı patlamalar bu türdendir.'},
 zincir:{n:'Zincir tepkimesi: H₂ + Br₂ → 2HBr',sp:['Br2','Br','H2','H','HBr'],rx:[{r:{Br2:1},p:{Br:2}},{r:{Br:1,H2:1},p:{HBr:1,H:1}},{r:{H:1,Br2:1},p:{HBr:1,Br:1}},{r:{H:1,HBr:1},p:{H2:1,Br:1}},{r:{Br:2},p:{Br2:1}}],k:[1e-3,2,500,200,1000],kn:['başlama','ilerleme 1','ilerleme 2','engelleme','sonlanma'],c0:[1,0,1,0,0],t:300,not:'Bir radikal binlerce ürün oluşturur. Kararlı durumda hız = k[H₂][Br₂]^½ / (1 + k′[HBr]/[Br₂]): ürün tepkimeyi yavaşlatır (Bodenstein 1906).'},
 lotka:{n:'Lotka salınımı',sp:['A','X','Y','P'],fix:['A'],hide:['P'],rx:[{r:{A:1,X:1},p:{X:2}},{r:{X:1,Y:1},p:{Y:2}},{r:{Y:1},p:{P:1}}],k:[1,1,1],kn:['k₁','k₂','k₃'],c0:[1,0.5,0.2,0],t:40,not:'A sabit tutulur (sürekli besleme). X ve Y birbirini izleyerek salınır; genlik başlangıca bağlıdır (kararlı sınır çevrimi yok).'},
 bruss:{n:'Brüsselatör (kimyasal saat)',sp:['A','B','X','Y','D','E'],fix:['A','B'],hide:['D','E'],rx:[{r:{A:1},p:{X:1}},{r:{X:2,Y:1},p:{X:3}},{r:{B:1,X:1},p:{Y:1,D:1}},{r:{X:1},p:{E:1}}],k:[1,1,1,1],kn:['k₁','k₂','k₃','k₄'],c0:[1,3,1,1,0,0],t:50,not:'[B] > 1 + [A]² olunca durağan nokta kararsızlaşır ve sınır çevrimi doğar: Belousov–Zhabotinsky tepkimesinin basit modeli.'}};
function mechNet(key){const m=MECH[key];return{sp:m.sp.slice(),fix:(m.fix||[]).slice(),rx:m.rx.map(r=>({r:{...r.r},p:{...r.p}}))};}
// --- integre hız yasaları (n = 0, 1, 2; tanım −d[A]/dt = k[A]^n) ---
function concOrder(n,k,A0,t){if(n===0)return Math.max(0,A0-k*t);if(n===1)return A0*Math.exp(-k*t);if(n===2)return A0/(1+k*A0*t);const m=1-n;return Math.pow(Math.max(0,A0**m-m*k*t),1/m);}
function halfLife(n,k,A0){if(n===0)return A0/(2*k);if(n===1)return Math.LN2/k;if(n===2)return 1/(k*A0);return(2**(n-1)-1)/((n-1)*k*A0**(n-1));}
function linFit(x,y){const n=x.length;let mx=0,my=0;for(let i=0;i<n;i++){mx+=x[i];my+=y[i];}mx/=n;my/=n;let sxx=0,sxy=0,syy=0;for(let i=0;i<n;i++){sxx+=(x[i]-mx)**2;sxy+=(x[i]-mx)*(y[i]-my);syy+=(y[i]-my)**2;}
 const b=sxy/sxx,a=my-b*mx;let ss=0;for(let i=0;i<n;i++)ss+=(y[i]-a-b*x[i])**2;const s2=n>2?ss/(n-2):0;return{b,a,r2:syy>0?1-ss/syy:1,sb:Math.sqrt(s2/sxx),sa:Math.sqrt(s2*(1/n+mx*mx/sxx))};}
// --- Arrhenius ve Eyring ---
const KB=1.380649e-23,HP=6.62607015e-34,RJ=8.314462618;
const arrK=(A,Ea,T)=>A*Math.exp(-Ea*1000/(RJ*T));
function arrFit(T,k){const f=linFit(T.map(t=>1/t),k.map(Math.log));return{Ea:-f.b*RJ/1000,sEa:f.sb*RJ/1000,A:Math.exp(f.a),lnA:f.a,slnA:f.sa,r2:f.r2};}
function eyrFit(T,k){const f=linFit(T.map(t=>1/t),k.map((v,i)=>Math.log(v/T[i])));return{dH:-f.b*RJ/1000,sdH:f.sb*RJ/1000,dS:(f.a-Math.log(KB/HP))*RJ,sdS:f.sa*RJ,r2:f.r2};}
// Arrhenius → Eyring (birinci derece): ΔH‡ = Ea − RT, ΔS‡ = R[ln(A h/(kB T)) − 1]
function arr2eyr(A,Ea,T){return{dH:Ea-RJ*T/1000,dS:RJ*(Math.log(A*HP/(KB*T))-1)};}
// --- genel gaz fazı dengesi: ideal gaz, sabit ΔCp; NIST-JANAF 298,15 K tepkime değerleri (kJ/mol, J/mol/K) ---
const EQ={
 haber:{n:'Amonyak (Haber–Bosch)',eq:'N₂ + 3H₂ ⇌ 2NH₃',sp:['N₂','H₂','NH₃'],nu:[-1,-3,2],dH:-91.80,dS:-198.10,dCp:-45.3,feed:[1,3,0],T:723,P:200,end:'ekzotermik, mol sayısı azalır',ind:'400–500 °C, 150–300 bar, demir katalizör'},
 so3:{n:'Kükürt trioksit (kontakt yöntemi)',eq:'2SO₂ + O₂ ⇌ 2SO₃',sp:['SO₂','O₂','SO₃'],nu:[-2,-1,2],dH:-197.82,dS:-188.05,dCp:-7.78,feed:[2,1,0],T:723,P:1.5,end:'ekzotermik, mol sayısı azalır',ind:'400–450 °C, 1–2 bar, V₂O₅ katalizör, ara soğutmalı katmanlar'},
 wgs:{n:'Su–gaz kayması',eq:'CO + H₂O ⇌ CO₂ + H₂',sp:['CO','H₂O','CO₂','H₂'],nu:[-1,-1,1,1],dH:-41.15,dS:-42.03,dCp:3.24,feed:[1,1,0,0],T:500,P:20,end:'hafif ekzotermik, mol sayısı değişmez',ind:'iki kademe: ~350–450 °C demir, ~200 °C bakır katalizör'},
 meoh:{n:'Metanol sentezi',eq:'CO + 2H₂ ⇌ CH₃OH',sp:['CO','H₂','CH₃OH'],nu:[-1,-2,1],dH:-90.13,dS:-219.21,dCp:-42.76,feed:[1,2,0],T:523,P:80,end:'ekzotermik, mol sayısı azalır',ind:'~250 °C, 50–100 bar, Cu/ZnO katalizör'},
 ref:{n:'Buhar reformlama',eq:'CH₄ + H₂O ⇌ CO + 3H₂',sp:['CH₄','H₂O','CO','H₂'],nu:[-1,-1,1,3],dH:206.17,dS:214.61,dCp:46.39,feed:[1,3,0,0],T:1100,P:25,end:'endotermik, mol sayısı artar',ind:'700–1000 °C, 20–30 bar, nikel katalizör; hidrojenin çoğu buradan'},
 no:{n:'Azot monoksit (termal NOx)',eq:'N₂ + O₂ ⇌ 2NO',sp:['N₂','O₂','NO'],nu:[-1,-1,2],dH:180.58,dS:24.76,dCp:1.22,feed:[0.79,0.21,0],T:2000,P:1,end:'endotermik, mol sayısı değişmez',ind:'motor silindiri ve alevde, 1500 °C üstünde; şimşekte'},
 n2o4:{n:'Diazot tetroksit',eq:'N₂O₄ ⇌ 2NO₂',sp:['N₂O₄','NO₂'],nu:[-1,2],dH:57.12,dS:175.7,dCp:-4.8,feed:[1,0],T:298,P:1,end:'endotermik, mol sayısı artar',ind:'renkli denge: sıcakta kahverengi NO₂'}};
function thermo(key,T){const R=EQ[key],T0=298.15,h=R.dH+R.dCp*(T-T0)/1000,s=R.dS+R.dCp*Math.log(T/T0),g=h-T*s/1000;return{dH:h,dS:s,dG:g,K:Math.exp(-g/(RK*T)),lnK:-g/(RK*T)};}
// besleme (mol), inert (mol), T (K), P (bar) → ilerleme ξ ve mol kesirleri
function eqSolve(key,T,P,feed,inert=0){const R=EQ[key],nu=R.nu,dn=nu.reduce((a,b)=>a+b,0),n0=feed.reduce((a,b)=>a+b,0)+inert;const lnK=thermo(key,T).lnK;
 let lo=-Infinity,hi=Infinity;nu.forEach((v,i)=>{const lim=-feed[i]/v;if(v<0)hi=Math.min(hi,lim);else lo=Math.max(lo,lim);});if(!isFinite(lo))lo=0;
 const lnQ=x=>{const tot=n0+dn*x;let s=dn*Math.log(P/tot);nu.forEach((v,i)=>{s+=v*Math.log(Math.max(feed[i]+v*x,1e-300));});return s;};
 const span=hi-lo;let a=lo+span*1e-15,b=hi-span*1e-15;for(let q=0;q<300;q++){const m=(a+b)/2;lnQ(m)>lnK?b=m:a=m;}const x=(a+b)/2,tot=n0+dn*x;
 const n=feed.map((f,i)=>f+nu[i]*x);return{xi:x,n,y:n.map(v=>v/tot),yI:inert/tot,tot,K:Math.exp(lnK),lnK,conv:x/Math.max(1e-30,Math.min(...nu.map((v,i)=>v<0?feed[i]/(-v):Infinity)))};}
// ΔG = ΔG° + RT ln Q (Q basınçlarla, bar)
function dGrx(key,T,P,nmol){const R=EQ[key];const tot=nmol.reduce((a,b)=>a+b,0);let lnQ=0;R.nu.forEach((v,i)=>{lnQ+=v*Math.log(Math.max(nmol[i],1e-300)/tot*P);});const th=thermo(key,T);return{dG:th.dG+RK*T*lnQ,lnQ,Q:Math.exp(lnQ),K:th.K};}
// --- Maxwell–Boltzmann: Ea’yı aşan pay (2B: e^(−E/kT); 3B: erfc tabanlı) ---
function fracAbove(Ea,T,dim=3){const x=Ea/(RK*T);if(dim===2)return Math.exp(-x);return erfc(Math.sqrt(x))+2*Math.sqrt(x/Math.PI)*Math.exp(-x);}
function erfc(x){const t=1/(1+0.5*Math.abs(x));const y=t*Math.exp(-x*x-1.26551223+t*(1.00002368+t*(0.37409196+t*(0.09678418+t*(-0.18628806+t*(0.27886807+t*(-1.13520398+t*(1.48851587+t*(-0.82215223+t*0.17087277)))))))));return x>=0?y:2-y;}
// Lindemann düşüşü: k_uni = k1 k2 [M] / (k−1 [M] + k2)
const lindK=(k1,km1,k2,M)=>k1*k2*M/(km1*M+k2);
// --- Sürüm 2 testleri: [ad, koşul, büyüklük, sonuç, beklenen] ---
function tests2(){const rows=[],f=(v,d)=>{let t=(+v).toFixed(d);if(/^-0\.?0*$/.test(t))t=t.slice(1);return t.replace('.',',').replace('-','−');},ex=v=>{if(!v)return'0';const e=Math.floor(Math.log10(Math.abs(v)));return f(v/10**e,1)+' × 10'+String(e).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};
 {const r=simNet(mechNet('bir'),[0.1],[1,0],50);let m=0;r.t.forEach((t,i)=>m=Math.max(m,Math.abs(r.c[i][0]-Math.exp(-0.1*t))));rows.push(['RK45 tümlevci','A → B, k = 0,1 s⁻¹, 50 s','en büyük hata, e^(−kt)’ye göre',ex(m),'< 10⁻⁶']);}
 {const r=simNet(mechNet('iki'),[0.1],[1,0],60);let m=0;r.t.forEach((t,i)=>m=Math.max(m,Math.abs(r.c[i][0]-1/(1+2*0.1*t))));rows.push(['İkinci derece','2A → B, k = 0,1 L/(mol·s)','hata, 1/(1+2kA₀t)’ye göre',ex(m),'< 10⁻⁶']);}
 {const k1=0.3,k2=0.1,r=simNet(mechNet('ardisik'),[k1,k2],[1,0,0],40,{nOut:4000});let im=0;r.c.forEach((c,i)=>{if(c[1]>r.c[im][1])im=i;});const tm=Math.log(k1/k2)/(k1-k2),Bm=(k1/k2)**(k2/(k2-k1));
  rows.push(['Ardışık tepkime','A → B → C, k₁ = 0,3, k₂ = 0,1 s⁻¹','B’nin en yüksek anı ve değeri',f(r.t[im],2)+' s · '+f(r.c[im][1],4),f(tm,2)+' s · '+f(Bm,4)]);}
 {const r=simNet(mechNet('zincir'),MECH.zincir.k,[1,0,1,0,0],300);let mass=0;for(let i=0;i<r.c.length;i++){const c=r.c[i];const br=2*c[0]+c[1]+c[4],h=2*c[2]+c[3]+c[4];mass=Math.max(mass,Math.abs(br-2),Math.abs(h-2));}rows.push(['Atom korunumu','H₂ + Br₂ zinciri, 300 s','Br ve H atomlarındaki en büyük sapma',ex(mass),'< 10⁻⁸']);}
 {// kararlı durum hız yasası: zincirin başında d[HBr]/dt ile k2 √(k1/k5) [H2][Br2]^½ / (1 + (k4/k3)[HBr]/[Br2])
  const k=MECH.zincir.k,r=simNet(mechNet('zincir'),k,[1,0,1,0,0],300,{nOut:300});const i=150,c=r.c[i];const net=prepNet(mechNet('zincir'));const d=netRates(net,c,k)[4];
  const ssa=2*k[1]*Math.sqrt(k[0]/k[4])*c[2]*Math.sqrt(c[0])/(1+k[3]/k[2]*c[4]/c[0]);rows.push(['Zincirin hız yasası','t = 150 s, tam mekanizma ile kararlı durum formülü','d[HBr]/dt oranı',f(d/ssa,4),'1']);}
 {const s=k=>{const r=simNet(mechNet('bruss'),[1,1,1,1],[1,k,1,1,0,0],80,{nOut:800});let mn=1e9,mx=-1e9;for(let i=400;i<r.c.length;i++){mn=Math.min(mn,r.c[i][2]);mx=Math.max(mx,r.c[i][2]);}return mx-mn;};
  rows.push(['Brüsselatör Hopf sınırı','A = 1; B = 1,8 ve B = 2,2 (sınır B = 1 + A² = 2)','X salınım genliği',f(s(1.8),4)+' · '+f(s(2.2),3),'≈ 0 · > 0']);}
 {const n=[0,1,2],ok=n.map(q=>{const k=0.05,A0=1,th=halfLife(q,k,A0);return concOrder(q,k,A0,th)/A0;});rows.push(['Yarılanma süreleri','n = 0, 1, 2; formülden t½ anında','[A]/[A]₀',ok.map(v=>f(v,6)).join(' · '),'0,5']);}
 {const T=[];for(let t=280;t<=360;t+=10)T.push(t);const fit=arrFit(T,T.map(t=>arrK(1e13,100,t)));const ey=eyrFit(T,T.map(t=>arrK(1e13,100,t))),cv=arr2eyr(1e13,100,320);
  rows.push(['Arrhenius uydurması','gürültüsüz k(T), A = 10¹³ s⁻¹, Ea = 100 kJ/mol','bulunan Ea, ln A',f(fit.Ea,6)+' · '+f(fit.lnA,4),'100 · '+f(Math.log(1e13),4)]);
  rows.push(['Eyring ile Arrhenius','aynı veri; ΔH‡ = Ea − RT, ΔS‡ = R[ln(Ah/kT) − 1], T = 320 K','ΔH‡ (kJ/mol) · ΔS‡ (J/mol/K)',f(ey.dH,2)+' · '+f(ey.dS,1),f(cv.dH,2)+' · '+f(cv.dS,1)]);}
 {const g=key=>thermo(key,298.15).dG;rows.push(['ΔG°(298 K), SO₃','2SO₂ + O₂ ⇌ 2SO₃; ΔH° − TΔS°','kJ/mol',f(g('so3'),2),'−141,86 (2·ΔfG°: −371,06 ve −300,13)']);
  rows.push(['ΔG°(298 K), su–gaz kayması','CO + H₂O ⇌ CO₂ + H₂','kJ/mol',f(g('wgs'),2),'−28,60 (ΔfG°: −394,36; −137,17; −228,59)']);}
 {const a=eqSolve('haber',723,100*1.01325,[1,3,0]),b=eqComp('haber',723,100*1.01325);rows.push(['Genel denge çözücüsü','Haber, 450 °C, 100 atm: genel çözücü ile özel çözüm','NH₃ mol %',f(100*a.y[2],4),f(100*b.y[2],4)]);
  const c=eqSolve('n2o4',298.15,1,[1,0]),d=eqComp('n2o4',298.15,1);rows.push(['Genel denge çözücüsü','N₂O₄, 25 °C, 1 bar','ayrışma oranı α',f(c.xi,5),f(d.a,5)]);
  const e=eqSolve('haber',723,100*1.01325,[1,3,0],1),g=eqSolve('haber',723,100*1.01325,[1,3,0],0);rows.push(['Le Chatelier: inert gaz','Haber, sabit toplam basınçta 1 mol argon eklenir','NH₃ verimi (ξ) azalır',f(e.xi,4)+' < '+f(g.xi,4),'azalır']);
  const h=dGrx('haber',723,100*1.01325,g.n);rows.push(['Dengede ΔG','Haber, denge bileşiminde ΔG = ΔG° + RT ln Q','ΔG (kJ/mol)',ex(Math.abs(h.dG)),'0']);}
 {const kk=[1e-3,1e-1,1e1,1e3].map(M=>lindK(1,1,1,M));rows.push(['Lindemann sınırları','k₁ = k₋₁ = k₂ = 1; [M] = 10⁻³ ve 10³','k_uni / (k₁[M]) · k_uni / (k₁k₂/k₋₁)',f(kk[0]/1e-3,4)+' · '+f(kk[3],4),'≈ 1 · ≈ 1']);}
 {const q=fracAbove(50,300,3),q2=fracAbove(50,310,3);rows.push(['On derece kuralı','Ea = 50 kJ/mol, 300 → 310 K: Ea’yı aşan pay (3B)','oran',f(q2/q,3),f(Math.exp(50/RK*(1/300-1/310))*Math.sqrt(300/310),3)+' (2√(x/π)·e^(−x) yaklaşımı)']);}
 return rows;}
function bis(f,a,b){let fa=f(a);for(let i=0;i<200;i++){const m=(a+b)/2,fm=f(m);if((fm>0)===(fa>0)){a=m;fa=fm;}else b=m;}return(a+b)/2;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={RK,rng,makeMD,chi2,kTheory,Keq,odeStep,Kp,eqComp,simNet,mechNet,MECH,prepNet,netRates,concOrder,halfLife,linFit,arrK,arrFit,eyrFit,arr2eyr,EQ,thermo,eqSolve,dGrx,fracAbove,lindK,tests2};
