const K=require('./core.js'),fs=require('fs');
(async()=>{const t0=Date.now();const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
 console.log('geçti',rows.filter(r=>r[5]==='geçti').length,'/',rows.length,'süre',(Date.now()-t0)/1000,'s');fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows}));})();
