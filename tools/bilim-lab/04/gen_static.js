const K=require('./core.js'),fs=require('fs');
const tur=JSON.parse(fs.readFileSync(__dirname+'/tur.json'));
(async()=>{const t0=Date.now();const rows=await K.runTests(null,tur);for(const r of rows)console.log(r.join(' | '));
fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,tur}));console.log('ms',Date.now()-t0);})();
