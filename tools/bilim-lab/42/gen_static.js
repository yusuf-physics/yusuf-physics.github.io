const K=require('./core.js'),fs=require('fs');
(async()=>{const full=JSON.parse(fs.readFileSync(__dirname+'/nasa_ref.json','utf8'));const rows=await K.runTests(full);rows.forEach(r=>console.log(r.join(' | ')));fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows}));})();
