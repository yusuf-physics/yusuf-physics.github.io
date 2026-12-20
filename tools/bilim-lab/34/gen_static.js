const K=require('./core.js'),fs=require('fs');
(async()=>{const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
 const sw=[];for(let i=1;i<=19;i++){const p=i/20;let s=0,g=0;for(const seed of[11,12,13]){const r=K.soup(p,128,seed*100+i,4000);s+=r.dens;g+=r.gen;}sw.push([p,+(s/3).toFixed(5),Math.round(g/3)]);}
 console.log(JSON.stringify(sw));
 fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,sw}));})();
