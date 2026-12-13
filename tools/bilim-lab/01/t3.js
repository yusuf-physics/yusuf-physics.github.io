const {makeSim,tmAvg,potRange}=require('./core.js');
const N=2048,L=200;
const sc=[['tünel',[[0,1,2.5]],2,4],['üst',[[0,4,1.5]],2,6],['kalın',[[0,3,3]],2,4],['çift',[[-2.3,0.6,3],[2.3,0.6,3]],0.786,9],['çift-off',[[-2.3,0.6,3],[2.3,0.6,3]],0.5,9],['kuyu',[[0,4,-1.5]],0.6,6]];
for(const [nm,rs,E,sg] of sc){const S=makeSim(N,L,true);S.dt=0.005;
 for(const [c,a,V0] of rs){const n=Math.round(a/S.dx),s=Math.round((c+L/2)/S.dx-n/2);for(let i=s;i<s+n;i++)S.V[i]=V0;}
 S.prep();const rg=potRange(S);const k0=Math.sqrt(2*E);const xl=S.x[rg[0]];S.packet(Math.max(xl-5*sg,-80+3*sg),k0,sg);
 const t0=Date.now();let steps=0;while(S.t<400){S.step(200);steps+=200;const r=S.region(S.x[rg[0]],S.x[rg[1]]);if(r[1]<1e-4&&S.norm()<1e-3)break;}
 const r=S.region(S.x[rg[0]],S.x[rg[1]]);const ta=tmAvg(S,k0,sg,rg);
 console.log(nm.padEnd(9),'t',S.t.toFixed(0),'T_num',r[2].toFixed(4),'T_TM',ta.toFixed(4),'diff%',(100*(r[2]-ta)/ta).toFixed(2),'R+T',(r[0]+r[1]+r[2]).toFixed(5),'ms',Date.now()-t0);}
