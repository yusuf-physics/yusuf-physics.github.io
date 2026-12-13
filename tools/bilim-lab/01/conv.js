const {makeSim,Tavg}=require('./core.js');
for(const N of [1024,2048,4096]){const S=makeSim(N,200,true);const V0=2.5,a=1;for(let i=0;i<N;i++)S.V[i]=(S.x[i]>=-a/2&&S.x[i]<a/2)?V0:0;
let c=0;for(let i=0;i<N;i++)if(S.V[i])c++;const aE=c*S.dx;S.dt=0.01*1024/N;S.prep();S.packet(-50,2,6);S.step(Math.round(60/S.dt));const r=S.region(-a/2,a/2);
console.log(N,'dx',S.dx.toFixed(4),'T',r[2].toFixed(4),'an',Tavg(2,6,V0,aE).toFixed(4),'diff%',(100*(r[2]-Tavg(2,6,V0,aE))/Tavg(2,6,V0,aE)).toFixed(2));}
