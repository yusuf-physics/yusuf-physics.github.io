const K=require('./core.js'),fs=require('fs');
(async()=>{const t0=Date.now();const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
 const tv={};const ma=k=>K.modelAngleFor(K.CATK[k],K.build(K.CATK[k].M));
 for(const k of ['h2o','nh3','nf3','of2','h2s','ph3','so2','o3','ch2o','no2','clo2','sf4','clf3','brf5','socl2','c2h4'])tv['a_'+k]=ma(k);
 const cc=K.catCompare();tv.cc=cc.map(x=>[x.k,x.m,x.ex,x.ideal]);
 tv.mu={};for(const c of K.CAT){if(c.M.L.length<1)continue;tv.mu[c.k]=K.dipole(K.build(c.M)).m;}
 tv.pg={};for(const c of K.CAT)tv.pg[c.k]=K.pointGroup(K.build(c.M)).g;
 const sf4=K.build(K.CATK.sf4.M);tv.sf4ax=Math.max(...K.bondAngles(sf4).map(x=>x.a));
 tv.cw=K.CALC.coulson(104.48);tv.cn=K.CALC.coulson(106.67);tv.cp=K.CALC.coulson(93.3);
 tv.ion={hf:K.CALC.ionic(3.98-2.20),hcl:K.CALC.ionic(3.16-2.20),co:K.CALC.ionic(3.44-2.55)};
 const nm=q=>K.build({c:'N',L:[['O',1.5],['O',1.5]],q});tv.no2m=K.angleStats(nm(-1)).min;tv.no2p=K.angleStats(nm(1)).min;tv.no2=K.angleStats(nm(0)).min;
 tv.mu_nh3=K.dipole(K.build(K.CATK.nh3.M)).m;tv.mu_nf3=K.dipole(K.build(K.CATK.nf3.M)).m;tv.mu_h2o=K.dipole(K.build(K.CATK.h2o.M)).m;
 tv.pg_benz=K.pointGroup(K.FREE.benz.atoms).g;tv.pg_ch2cl2=K.pointGroup(K.build(K.CATK.ch2cl2.M)).g;
 tv.lc=K.lenCompare().map(x=>[x.k,x.lab,x.ex,x.est]);
 console.log(JSON.stringify(tv).slice(0,800));console.log('süre',(Date.now()-t0)/1000,'s');
 fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,tv}));})();
