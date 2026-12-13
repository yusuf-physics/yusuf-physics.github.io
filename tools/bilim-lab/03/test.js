const C=require('./core.js');const out=[];const f=(v,d=3)=>v.toFixed(d);
let t0=Date.now();
// 1 energy conservation
{const M=C.makeMD({thermo:false,Ea:1e9,seed:3});M.add(0,150);M.add(1,150);const e0=M.ke();M.step(0.2,20000);const e1=M.ke();console.log('E drift',(e1-e0)/e0);out.push(['energy',(e1-e0)/e0]);}
// 2 distribution: start all same speed
{const M=C.makeMD({thermo:false,Ea:1e9,seed:4});M.add(0,300);const v=Math.sqrt(2*C.RK*400/30);for(let i=0;i<M.N;i++){const a=Math.random()*6.283;M.vx[i]=v*Math.cos(a);M.vy[i]=v*Math.sin(a);}
 M.step(0.2,5000);let s1=0,s2=0,n=0,tail=0;const kT=C.RK*M.temp();for(let r=0;r<200;r++){M.step(0.2,50);for(let i=0;i<M.N;i++){const e=0.5*30*(M.vx[i]**2+M.vy[i]**2);s1+=e;s2+=e*e;n++;if(e>3*kT)tail++;}}
 console.log('E2/E1^2',s2*n/s1/s1,'(2)','tail>3kT',tail/n,Math.exp(-3));out.push(['dist',s2*n/s1/s1,tail/n]);}
// 3 rate constant (counting mode)
const ks=[];
for(const T of [300,450,700,1000]){const M=C.makeMD({count:true,Ea:10,dH:0,T,seed:7+T});M.add(0,150);M.add(1,150);M.step(0.2,2000);M.nf=0;const t=M.t;
 const steps=T<400?60000:30000;M.step(0.2,steps);const dt=M.t-t;const k=M.nf/(dt*150*150/M.area());const kt=C.kTheory(T,10,M);ks.push([T,k,kt]);console.log('T',T,'k',k,'theory',kt,'ratio',k/kt,'events',M.nf);}
// Arrhenius fit of ln(k/sqrt(T)) vs 1/T
{const X=ks.map(r=>1/r[0]),Y=ks.map(r=>Math.log(r[1]/Math.sqrt(r[0])));const n=X.length,mx=X.reduce((a,b)=>a+b)/n,my=Y.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(X[i]-mx)*(Y[i]-my);sxx+=(X[i]-mx)**2;}const Ea=-sxy/sxx*C.RK;console.log('Arrhenius Ea fit',Ea);out.push(['arr',Ea]);}
// 4 equilibrium
for(const[T,Ea,dH,cat]of[[400,8,-3,0],[400,8,-3,4],[600,8,2,0]]){const M=C.makeMD({Ea,dH,T,cat,seed:11});M.add(0,200);M.add(1,200);M.step(0.2,40000);let s=0,n=0,sa=0;for(let k=0;k<400;k++){M.step(0.2,100);const c=M.counts();s+=c[2];sa+=c[0];n++;}
 const Km=(s/n)**2/((sa/n)**2);console.log('K meas',Km,'theory',C.Keq(T,dH),'T',M.temp(),'cat',cat,'nf',M.nf);}
// 5 thermo
console.log('K298 haber',C.Kp('haber',298.15).K,'n2o4',C.Kp('n2o4',298.15).K);
const LD={723:[[10,2.04],[30,5.80],[50,9.17],[100,16.36],[300,35.5]],673:[[10,3.85],[50,15.27],[100,25.12]]};
for(const T in LD)for(const[P,y]of LD[T]){const e=C.eqComp('haber',+T,P*1.01325);console.log(T,P,'atm NH3%',f(100*e.y[2],2),'exp',y);}
console.log('n2o4 alpha 298 1bar',C.eqComp('n2o4',298.15,1).a,'Kp(350)',C.Kp('n2o4',350).K);
console.log('time',(Date.now()-t0)/1000);
