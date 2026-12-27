const K=require('./core.js'),fs=require('fs');
(async()=>{const t0=Date.now();const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
 const tv={};const mw=new K.Gal('mw'),lmc=new K.Gal('lmc');
 tv.jac={m:lmc.M,M:mw.Menc(50),rJ:K.CALC.jacobi(lmc.M,mw.Menc(50),50)};
 tv.kick={dv:K.CALC.kick(10,50,1000*K.KMS)/K.KMS,vc:mw.vcDisk(8.122)/K.KMS};
 const mwm=(vt,df=true,lnL=1)=>{const p=JSON.parse(JSON.stringify(K.PRE.find(q=>q.k==='mwm31')));const S=K.build(p,{np:0});S.df=df;S.lnL=lnL;S.dt=2;
   // yanal hızı değiştir
   const A=S.gal[0],B=S.gal[1],M=A.M+B.M,fa=B.M/M,fb=A.M/M,vr=-109.3*K.KMS,v=vt*K.KMS;A.v=[-fa*vr,-fa*v,0];B.v=[fb*vr,fb*v,0];S.E0=null;S.run(12000);
   const pe=S.rp[0],mg=S.events.find(e=>e.k==='merge');return{tp:pe?pe.t:null,dp:pe?pe.d:null,tm:mg?mg.t:null};};
 tv.mw17=mwm(17);tv.mw60=mwm(60);tv.mw17n=mwm(17,false);tv.mw100=mwm(100);
 tv.hit={P:K.CALC.starHit(0.1,1,1000,300)};tv.hit.n=tv.hit.P*1e11;
 const ant=L=>{const p=K.PRE.find(q=>q.k==='ant');const S=K.build(p,{np:0});S.lnL=L;S.run(4000);const mg=S.events.find(e=>e.k==='merge');return mg?mg.t:null;};
 tv.ant={l1:ant(1),l2:ant(2),l05:ant(0.5)};
 tv.nbu=Math.sqrt(20**3/(K.G*10))/1; // Myr: 10^11 M☉, 20 kpc
 tv.tf=K.CALC.tfric(50,220*K.KMS,10,3);
 for(const k of ['pro','retro']){const S=K.build(K.PRE.find(q=>q.k===k),{np:0.45});S.run(700);S.classify();tv[k]=S.frac;}
 console.log(JSON.stringify(tv));console.log('süre',(Date.now()-t0)/1000,'s');
 fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,tv}));})();
