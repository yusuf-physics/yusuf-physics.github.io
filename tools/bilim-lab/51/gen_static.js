const K=require('./core.js'),fs=require('fs');
const st=(P,ect,T)=>K.steady(new K.Circ(P,ect||[],7).run(T||16,2e-4),8);
(async()=>{const rows=await K.runTests();rows.forEach(r=>console.log(r.join(' | ')));
 const tv={};const r1=x=>Math.round(x*10)/10;const sm=s=>({HR:r1(s.HR),edv:r1(s.edv),esv:r1(s.esv),sv:r1(s.sv),fsv:r1(s.fsv),sbp:r1(s.sbp),dbp:r1(s.dbp),map:r1(s.map),co:Math.round(s.co*100)/100,lap:r1(s.lap),plv:r1(s.plv),ef:Math.round(s.ef*1000)/1000});
 tv.norm=sm(st({}));tv.af=sm(st({HR:110,mode:'af'}));tv.s110=sm(st({HR:110}));
 tv.hem=sm(st({Vs:640}));tv.hemR=sm(st({Vs:640,HR:110,Rsa:1.1,Ees:3.5}));
 tv.ees=[1.5,3,4.5].map(E=>sm(st({Ees:E})));tv.rsa=[0.8,1.1,1.8].map(R=>sm(st({Rsa:R})));tv.rsaW=[0.8,1.1,1.8].map(R=>sm(st({Rsa:R,Ees:1.5})));
 tv.csa=[1.25,0.6].map(C=>sm(st({Csa:C})));
 // PVC atımları
 {const c=new K.Circ({},[{t:4.2,k:'pvc'}],7).run(17,2e-4);const b=c.beats.filter(x=>x.t0>12.5&&x.t0<16.5);tv.pvc=b.map(x=>({t:r1(x.t0),k:x.k,sv:r1(x.sv),smax:r1(x.smax)}));}
 fs.writeFileSync(__dirname+'/static.json',JSON.stringify({rows,tv}));console.log(JSON.stringify(tv));})();
