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
/*CORE-END*/
if(typeof module!=='undefined')module.exports={RK,rng,makeMD,chi2,kTheory,Keq,odeStep,Kp,eqComp};
