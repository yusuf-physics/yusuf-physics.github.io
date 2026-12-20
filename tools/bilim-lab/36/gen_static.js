const K=require('./core.js'),fs=require('fs');
(async()=>{const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
 const may=[];for(let s=0.3;s<=1.71;s+=0.1){let st=0;const r=K.mulberry(7+Math.round(s*100));for(let k=0;k<20;k++)if(K.mayGrowth(60,0.2,s/Math.sqrt(12),r)<0)st++;may.push([+s.toFixed(2),st/20]);}
 const P0={r:1,a:0.02,h:0.5,e:0.5,m:0.3},bif=[];for(let Kc=50;Kc<=600;Kc+=10){const p={...P0,K:Kc};const q=K.rmEq(p);let v=[q.xs*1.05+1,(q.ys||1)+1];let mn=1e9,mx=0;for(let t=0;t<1500;t+=0.02){v=K.rk4(K.rmF(p),v,0.02);if(t>1100){mn=Math.min(mn,v[0]);mx=Math.max(mx,v[0]);}}bif.push([Kc,+mn.toFixed(3),+mx.toFixed(3)]);}
 console.log(JSON.stringify(may));fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,may,bif}));})();
