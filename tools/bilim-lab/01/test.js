const {makeSim,Tbar,Tavg}=require('./core.js');
const N=1024,L=200;
// 1 norm + energy conservation, no absorber, barrier
let S=makeSim(N,L,false);for(let i=0;i<N;i++)S.V[i]=Math.abs(S.x[i])<0.5?2.5:0;S.prep();S.packet(-30,2,4);
let n0=S.norm(),e0=S.energy();S.step(2500);console.log('norm drift',Math.abs(S.norm()-n0).toExponential(2),'E drift rel',(Math.abs(S.energy()-e0)/e0).toExponential(2),'E0',e0.toFixed(4));
// 2 free spreading
S=makeSim(N,L,false);S.prep();S.packet(0,0,1.5);S.step(1000);let sg=S.moments()[1],t=S.t,an=1.5*Math.sqrt(1+(t/(2*1.5*1.5))**2);console.log('spread num',sg.toFixed(5),'an',an.toFixed(5),'rel',(Math.abs(sg-an)/an).toExponential(2));
// 3 HO coherent
const w=0.2;S=makeSim(N,L,false);for(let i=0;i<N;i++)S.V[i]=0.5*w*w*S.x[i]**2;S.prep();S.packet(-20,0,Math.sqrt(1/(2*w)));
const Tp=2*Math.PI/w;S.step(Math.round(Tp/2/S.dt));console.log('HO half period <x>',S.moments()[0].toFixed(4),'expect 20; width',S.moments()[1].toFixed(4),'expect',Math.sqrt(1/(2*w)).toFixed(4));
// 4 tunneling T vs analytic
for(const [V0,a,k0,sgm] of [[2.5,1,2,6],[1.5,4,2,8],[3,3,2,6],[2.5,1,2,2]]){
 S=makeSim(N,L,true);for(let i=0;i<N;i++)S.V[i]=(S.x[i]>=-a/2&&S.x[i]<a/2)?V0:0;
 // discretised width
 let cnt=0;for(let i=0;i<N;i++)if(S.V[i])cnt++;const aEff=cnt*S.dx;
 S.prep();S.packet(-50,k0,sgm);S.step(Math.round(60/S.dt));const r=S.region(-a/2,a/2);
 console.log(`V0=${V0} a=${a} k0=${k0} σ=${sgm}: T_num=${r[2].toFixed(4)} R=${r[0].toFixed(4)} in=${r[1].toExponential(1)} T_an(avg,aEff=${aEff.toFixed(3)})=${Tavg(k0,sgm,V0,aEff).toFixed(4)} T_an(k0)=${Tbar(k0*k0/2,V0,aEff).toFixed(4)}`);}
