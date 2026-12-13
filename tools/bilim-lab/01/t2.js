const {makeSim,Tbar,tmT,potRange,tmAvg}=require('./core.js');
const N=2048,L=200;let S=makeSim(N,L,true);S.dt=0.005;
const rect=(c,a,V0)=>{const n=Math.round(a/S.dx),s=Math.round((c+L/2)/S.dx-n/2);for(let i=s;i<s+n;i++)S.V[i]=V0;return n*S.dx;};
let aE=rect(0,1,2.5);let rg=potRange(S);
for(const E of [0.5,1,2,3,4])console.log('E',E,'TM',tmT(S,E,rg[0],rg[1]).toFixed(6),'an',Tbar(E,2.5,aE).toFixed(6));
// double barrier resonance scan
S.V.fill(0);rect(-2.3,0.6,3);rect(2.3,0.6,3);rg=potRange(S);let best=[];
for(let E=0.05;E<3;E+=0.002){const t=tmT(S,E,rg[0],rg[1]);best.push([E,t]);}
const peaks=best.filter((p,i)=>i>0&&i<best.length-1&&p[1]>best[i-1][1]&&p[1]>best[i+1][1]);console.log('peaks',peaks.map(p=>p[0].toFixed(3)+':'+p[1].toFixed(3)).join(' '));
// step
S.V.fill(0);for(let i=0;i<N;i++)if(S.x[i]>=0)S.V[i]=1.5;rg=potRange(S);console.log('step rg',rg, 'T E=2', tmT(S,2,rg[0],rg[1]), 'analytic',(()=>{const k1=2,k2=Math.sqrt(2*0.5);return 4*k1*k2/(k1+k2)**2})());
