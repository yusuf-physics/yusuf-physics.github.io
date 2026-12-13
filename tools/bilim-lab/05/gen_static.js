const K=require('./core.js'),fs=require('fs');
(async()=>{const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,vol:require('./vol.js')}));})();
