const K=require('./core.js'),fs=require('fs');
(async()=>{const t0=Date.now();const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
 const tv={};const a=K.stripAnalyse(1,0),b=K.stripAnalyse(1,1/3);tv.mob_mid=Math.abs(a.pieces[0].lk);tv.mob_third=Math.abs(b.lk);
 const I=K.invariants(K.knotCurves('fig8'),K.rRot(3));tv.c5_fig8=I.c5.count;tv.gb_torus=(K.gaussBonnet('torus',160).tot/Math.PI).toFixed(4).replace('.',',').replace('-','−');
 console.log(JSON.stringify(tv));console.log('süre',(Date.now()-t0)/1000,'s');fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,tv}));})();
