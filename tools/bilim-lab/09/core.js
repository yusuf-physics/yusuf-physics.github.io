/*CORE-START*/
// ---- Bilim Lab 09 · Kristal yapılar: geometri, yoğunluk, komşuluk, X-ışını kırınımı ----
const NA=6.02214076e23;
// türler: Z = elektron sayısı (iyonlarda yük düzeltilmiş), M = mol kütlesi g/mol, r = model yarıçapı Å (null: en yakın komşu/2)
const SP={Po:{Z:84,M:208.98,c:'#8a6fb5'},Fe:{Z:26,M:55.845,c:'#9a7b5c'},W:{Z:74,M:183.84,c:'#6f7f8f'},Cu:{Z:29,M:63.546,c:'#c27840'},
 Al:{Z:13,M:26.982,c:'#a9b3bd'},Au:{Z:79,M:196.967,c:'#d4a72c'},Mg:{Z:12,M:24.305,c:'#7fae6a'},
 Na:{Z:10,M:22.990,c:'#8e6fd6',r:1.02,ion:'Na⁺'},Cl:{Z:18,M:35.45,c:'#3fae6e',r:1.81,ion:'Cl⁻'},Cs:{Z:54,M:132.905,c:'#c9653b',r:1.74,ion:'Cs⁺'},
 C:{Z:6,M:12.011,c:'#4a4f57'},Si:{Z:14,M:28.085,c:'#5d7fa8'},Zn:{Z:28,M:65.38,c:'#8f9aa6',r:0.60,ion:'Zn²⁺'},S:{Z:18,M:32.06,c:'#d8b42a',r:1.84,ion:'S²⁻'}};
const F4=[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]];
const TYP={sc:{n:'Basit kübik',b:[[0,0,0,0]]},bcc:{n:'Hacim merkezli kübik (HMK)',b:[[0,0,0,0],[.5,.5,.5,0]]},
 fcc:{n:'Yüzey merkezli kübik (YMK)',b:F4.map(p=>[...p,0])},hcp:{n:'Sıkı paketli altıgen (SPA)',hex:1,b:[[0,0,0,0],[2/3,1/3,.5,0]]},
 nacl:{n:'Kaya tuzu (NaCl)',b:[...F4.map(p=>[...p,0]),...F4.map(p=>[(p[0]+.5)%1,p[1],p[2],1])]},cscl:{n:'Sezyum klorür (CsCl)',b:[[0,0,0,0],[.5,.5,.5,1]]},
 dia:{n:'Elmas kübik',b:[...F4.map(p=>[...p,0]),...F4.map(p=>[p[0]+.25,p[1]+.25,p[2]+.25,0])]},zns:{n:'Çinko sülfür (sfalerit)',b:[...F4.map(p=>[...p,0]),...F4.map(p=>[p[0]+.25,p[1]+.25,p[2]+.25,1])]},
 gra:{n:'Grafit (altıgen, AB)',hex:1,b:[[0,0,0,0],[0,0,.5,0],[1/3,2/3,0,0],[2/3,1/3,.5,0]]}};
// kafes sabitleri (Å) ve ölçülen yoğunluklar (g/cm³); kaynaklar sayfada
const MAT={po:{n:'Polonyum',sh:'Po',t:'sc',sp:['Po'],a:3.352,rho:9.196},
 fe:{n:'Demir (α)',sh:'Fe',t:'bcc',sp:['Fe'],a:2.8665,rho:7.874},w:{n:'Tungsten',sh:'W',t:'bcc',sp:['W'],a:3.1652,rho:19.25},
 cu:{n:'Bakır',sh:'Cu',t:'fcc',sp:['Cu'],a:3.6149,rho:8.935},al:{n:'Alüminyum',sh:'Al',t:'fcc',sp:['Al'],a:4.0495,rho:2.70},au:{n:'Altın',sh:'Au',t:'fcc',sp:['Au'],a:4.0786,rho:19.3},
 mg:{n:'Magnezyum',sh:'Mg',t:'hcp',sp:['Mg'],a:3.2091,c:5.2103,rho:1.738},
 nacl:{n:'Sodyum klorür (kaya tuzu)',sh:'NaCl',t:'nacl',sp:['Na','Cl'],a:5.640,rho:2.17},cscl:{n:'Sezyum klorür',sh:'CsCl',t:'cscl',sp:['Cs','Cl'],a:4.123,rho:3.988},
 c:{n:'Elmas',sh:'C (elmas)',t:'dia',sp:['C'],a:3.567,rho:3.52},si:{n:'Silisyum',sh:'Si',t:'dia',sp:['Si'],a:5.4310,rho:2.329},
 zns:{n:'Çinko sülfür',sh:'ZnS',t:'zns',sp:['Zn','S'],a:5.420,rho:4.10},gra:{n:'Grafit',sh:'C (grafit)',t:'gra',sp:['C'],a:2.461,c:6.708,rho:null}};
function lat(m){const T=TYP[m.t];if(T.hex){const a=m.a,c=m.c;return[[a,0,0],[-a/2,a*Math.sqrt(3)/2,0],[0,0,c]];}return[[m.a,0,0],[0,m.a,0],[0,0,m.a]];}
function cart(L,f){return[0,1,2].map(i=>f[0]*L[0][i]+f[1]*L[1][i]+f[2]*L[2][i]);}
function vol(m){const L=lat(m),[a,b,c]=L;return Math.abs(a[0]*(b[1]*c[2]-b[2]*c[1])-a[1]*(b[0]*c[2]-b[2]*c[0])+a[2]*(b[0]*c[1]-b[1]*c[0]));}
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
// komşu kabukları: i. taban atomundan uzaklığa göre gruplanmış (sonsuz kristal)
function shells(m,i=0,rmax){const T=TYP[m.t],L=lat(m),b=T.b,o=cart(L,b[i]),R=rmax||2.2*Math.max(m.a,m.c||0),n=Math.ceil(R/Math.min(m.a,m.c||m.a))+1,ds=[];
 for(let x=-n;x<=n;x++)for(let y=-n;y<=n;y++)for(let z=-n;z<=n;z++)for(const q of b){const p=cart(L,[q[0]+x,q[1]+y,q[2]+z]),d=dist(p,o);if(d>1e-6&&d<=R)ds.push([d,q[3]]);}
 ds.sort((u,v)=>u[0]-v[0]);const sh=[];for(const[d,s]of ds){const l=sh[sh.length-1];if(l&&d-l.d<0.02*l.d){l.n++;l.sp[s]=(l.sp[s]||0)+1;}else sh.push({d,n:1,sp:{[s]:1}});}return sh;}
function radii(m){const nn=shells(m,0)[0].d;return m.sp.map(s=>SP[s].r??nn/2);}
function props(m){const T=TYP[m.t],V=vol(m),r=radii(m),mass=T.b.reduce((s,q)=>s+SP[m.sp[q[3]]].M,0);
 const pf=T.b.reduce((s,q)=>s+4/3*Math.PI*r[q[3]]**3,0)/V,sh=shells(m,0);
 const fu=m.sp.length>1?T.b.filter(q=>q[3]===0).length:T.b.length;
 return{V,Z:T.b.length,fu,rho:mass/(NA*V*1e-24),pf,cn:sh[0].n,nn:sh[0].d,r,ratio:m.sp.length>1?r[0]/r[1]:null,ca:m.c?m.c/m.a:null};}
// X-ışını toz kırınımı: Bragg yasası, yapı faktörü, Lorentz-kutuplanma
function ff(Z,s){return Z*Math.exp(-3.5*s*s);} // basit nitel atom saçılma çarpanı
function dhkl(m,h,k,l){if(TYP[m.t].hex)return 1/Math.sqrt(4/3*(h*h+h*k+k*k)/m.a**2+l*l/m.c**2);return m.a/Math.sqrt(h*h+k*k+l*l);}
function Fhkl(m,h,k,l,s){let re=0,im=0;for(const q of TYP[m.t].b){const f=s==null?SP[m.sp[q[3]]].Z:ff(SP[m.sp[q[3]]].Z,s),ph=2*Math.PI*(h*q[0]+k*q[1]+l*q[2]);re+=f*Math.cos(ph);im+=f*Math.sin(ph);}return[re,im];}
function label(m,h,k,l){if(TYP[m.t].hex)return[h,k,l];const a=[h,k,l].map(Math.abs).sort((x,y)=>y-x);return a;}
function xrd(m,lam,tmax=150){const hex=TYP[m.t].hex,dmin=lam/(2*Math.sin(tmax/2*Math.PI/180)),H=Math.ceil(m.a/dmin)+1,Lm=Math.ceil((m.c||m.a)/dmin)+1,pk=[];
 for(let h=-H;h<=H;h++)for(let k=-H;k<=H;k++)for(let l=-Lm;l<=Lm;l++){if(!h&&!k&&!l)continue;const d=dhkl(m,h,k,l);if(d<dmin)continue;const s=1/(2*d),F=Fhkl(m,h,k,l,s),F2=F[0]**2+F[1]**2;
  const th=Math.asin(lam/(2*d)),LP=(1+Math.cos(2*th)**2)/(Math.sin(th)**2*Math.cos(th)),I=F2*LP*Math.exp(-2*0.5*s*s);
  let p=pk.find(p=>Math.abs(p.d-d)<1e-4*d);if(!p){p={d,tt:2*th*180/Math.PI,I:0,mult:0,hkl:null,key:-1,F0:0};pk.push(p);}
  p.I+=I;if(F2>1e-6)p.mult++;const lb=hex?[Math.abs(h),Math.abs(k),Math.abs(l)]:label(m,h,k,l),key=hex?(h>=0&&k>=0&&l>=0?1000:0)+h*100+k*10+l:lb[0]*100+lb[1]*10+lb[2];
  if(F2>1e-6&&key>p.key){p.key=key;p.hkl=hex?[h,k,l]:lb;}}
 const out=pk.filter(p=>p.mult>0&&p.I>0);const mx=Math.max(...out.map(p=>p.I));out.forEach(p=>p.I=100*p.I/mx);return out.sort((a,b)=>a.tt-b.tt);}
// yasak (sönen) yansımalar: kübikte h²+k²+l² sırasıyla düşük indisli aileler
function absences(m,nmax=12){if(TYP[m.t].hex)return null;const seen={},res=[];for(let h=0;h<=4;h++)for(let k=0;k<=h;k++)for(let l=0;l<=k;l++){const N=h*h+k*k+l*l;if(!N||N>nmax)continue;const F=Fhkl(m,h,k,l,null),F2=F[0]**2+F[1]**2,tot=TYP[m.t].b.reduce((s,q)=>s+SP[m.sp[q[3]]].Z,0)**2;
 res.push({hkl:[h,k,l],N,rel:F2/tot});}return res.sort((a,b)=>a.N-b.N);}
const PF={sc:Math.PI/6,bcc:Math.sqrt(3)*Math.PI/8,fcc:Math.PI/(3*Math.sqrt(2)),dia:Math.sqrt(3)*Math.PI/16};
async function runTests(cb){const rows=[],f=(v,d)=>v.toFixed(d).replace('.',','),push=r=>{rows.push(r);cb&&cb(rows.slice());};const tick=()=>new Promise(r=>setTimeout(r,0));
 for(const[k,t,nm]of[['po','sc','Basit kübik π/6'],['fe','bcc','HMK √3π/8'],['cu','fcc','YMK π/(3√2)'],['si','dia','Elmas √3π/16']]){push(['Doluluk oranı',MAT[k].n+' · '+TYP[t].n,nm,f(props(MAT[k]).pf,4),f(PF[t],4)]);}
 {const m=Object.assign({},MAT.mg,{c:MAT.mg.a*Math.sqrt(8/3)});const p=props(m);push(['Doluluk oranı','SPA, ideal c/a = √(8/3)','YMK ile aynı olmalı',f(p.pf,4),f(PF.fcc,4)]);push(['Koordinasyon','SPA, ideal c/a','12 eşit komşu',String(shells(m,0)[0].n),'12']);}
 await tick();
 for(const[k,e]of[['po',6],['fe',8],['cu',12],['mg',12],['nacl',6],['cscl',8],['c',4],['zns',4],['gra',3]])push(['Koordinasyon',MAT[k].n,'en yakın komşu sayısı',String(props(MAT[k]).cn),String(e)]);
 await tick();
 for(const k of['po','fe','w','cu','al','au','mg','nacl','cscl','c','si','zns']){const p=props(MAT[k]);push(['Yoğunluk',MAT[k].n+', a = '+f(MAT[k].a,4)+' Å','hesap / ölçülen, g/cm³',f(p.rho,3),f(MAT[k].rho,3)]);}
 {const m=MAT.fe,NAc=2*SP.Fe.M/(m.rho*(m.a*1e-8)**3);push(['Avogadro sayısı','Demirin kafes sabiti ve yoğunluğundan','N = 2M/(ρa³)',f(NAc/1e23,4)+'×10²³',f(NA/1e23,4)+'×10²³']);}
 await tick();
 const lam=1.5406,first=(k,h)=>xrd(MAT[k],lam).find(p=>p.hkl.join('')===h);
 for(const[k,h,e]of[['cu','111','43,30'],['cu','200','50,43'],['fe','110','44,67'],['si','111','28,44'],['nacl','200','31,69'],['gra','002','26,55']]){const p=first(k,h);push(['Bragg açısı 2θ',MAT[k].n+' ('+h+'), Cu Kα','2θ (°)',p?f(p.tt,2):'yok',e]);}
 for(const[k,h,why]of[['cu',[1,0,0],'YMK: karışık indis söner'],['fe',[1,1,1],'HMK: h+k+l tek söner'],['si',[2,0,0],'elmas: h+k+l = 4n+2 söner'],['cscl',[1,0,0],'CsCl: Cs ≠ Cl, sönmez (|F| = Z_Cs − Z_Cl)']]){const F=Fhkl(MAT[k],...h,null),F2=F[0]**2+F[1]**2;
  push(['Sönen yansıma',MAT[k].n+' ('+h.join('')+')',why,f(Math.sqrt(F2),3),k==='cscl'?f(SP.Cs.Z-SP.Cl.Z,3):'0,000']);}
 return rows;}
/*CORE-END*/
module.exports={SP,TYP,MAT,lat,cart,vol,shells,radii,props,xrd,absences,dhkl,Fhkl,PF,runTests,NA};
