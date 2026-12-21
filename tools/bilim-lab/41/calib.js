// Ülkeye göre Brass β: BM 2024 ölüm sayısını tutturan değer (wpp.json'a yazar)
const c=require('./core.js'),D=require('./wpp.json'),fs=require('fs');const beta={};
for(const k of D.order){const wd=c.indAt(D,k,'CDR',2024)*c.indAt(D,k,'TPopulation1July',2024)/1000;let lo=0.55,hi=1.7;
 for(let i=0;i<30;i++){const m=(lo+hi)/2;const h=c.runScn(D,{c:k,y0:2024,tfrMode:'wpp',e0Mode:'wpp',macMode:'wpp',migMode:'wpp',srb:D.srb[k],be:m,events:[]},2025);if(h[1].Dth>wd)hi=m;else lo=m;}
 beta[k]=+((lo+hi)/2).toFixed(3);}
console.log(JSON.stringify(beta));D.beta=beta;fs.writeFileSync(__dirname+'/wpp.json',JSON.stringify(D));
