const K=require('./core.js'),fs=require('fs');
const rows=K.runTests(require('./wpp.json'));rows.forEach(r=>console.log(r.join(' | ')));fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows}));
