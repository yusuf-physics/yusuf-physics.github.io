/*CORE-START*/
// ---------- composition (wt% oxides), interpolated by SiO2 between typical bulk rocks ----------
const OX=['SiO2','TiO2','Al2O3','FeO','MnO','MgO','CaO','Na2O','K2O','P2O5'];
const MW={SiO2:60.0843,TiO2:79.8658,Al2O3:101.961,FeO:71.8444,MnO:70.9374,MgO:40.3044,CaO:56.0774,Na2O:61.9789,K2O:94.196,P2O5:141.945,H2O:18.0153};
const ROCKS=[// typical analyses: tholeiitic basalt, andesite, dacite, rhyolite
 {n:'Bazalt',SiO2:49.9,TiO2:2.5,Al2O3:13.5,FeO:11.3,MnO:0.17,MgO:7.2,CaO:11.4,Na2O:2.3,K2O:0.5,P2O5:0.25},
 {n:'Andezit',SiO2:59.5,TiO2:0.8,Al2O3:17.2,FeO:6.0,MnO:0.12,MgO:3.4,CaO:6.5,Na2O:3.7,K2O:1.6,P2O5:0.2},
 {n:'Dasit',SiO2:66.0,TiO2:0.55,Al2O3:16.0,FeO:3.8,MnO:0.08,MgO:1.8,CaO:4.3,Na2O:4.0,K2O:2.4,P2O5:0.15},
 {n:'Riyolit',SiO2:76.5,TiO2:0.1,Al2O3:12.8,FeO:1.0,MnO:0.05,MgO:0.1,CaO:0.6,Na2O:3.9,K2O:4.6,P2O5:0.02}];
function comp(si){const R=ROCKS;si=Math.max(R[0].SiO2,Math.min(R[3].SiO2,si));let i=0;while(i<2&&si>R[i+1].SiO2)i++;
 const u=(si-R[i].SiO2)/(R[i+1].SiO2-R[i].SiO2),o={};for(const k of OX)o[k]=R[i][k]+(R[i+1][k]-R[i][k])*u;return o;}
function rockName(si){return si<52?'Bazalt':si<57?'Bazaltik andezit':si<63?'Andezit':si<69?'Dasit':'Riyolit';}
// ---------- melt viscosity: Giordano, Russell & Dingwell (2008), log10 Pa s ----------
function grd(wt,TK){let mol={},s=0;for(const k in MW){mol[k]=(wt[k]||0)/MW[k];s+=mol[k];}for(const k in mol)mol[k]*=100/s;
 const m=mol,V=m.H2O,TA=m.TiO2+m.Al2O3,FM=m.FeO+m.MnO+m.MgO,NK=m.Na2O+m.K2O;
 const B=159.6*(m.SiO2+m.TiO2)-173.3*m.Al2O3+72.1*(m.FeO+m.MnO+m.P2O5)+75.7*m.MgO-39.0*m.CaO-84.1*(m.Na2O+V)+141.5*(V+Math.log(1+V))
  -2.43*(m.SiO2+m.TiO2)*FM-0.91*(m.SiO2+TA+m.P2O5)*(NK+V)+17.6*m.Al2O3*NK;
 const C=2.75*m.SiO2+15.7*TA+8.3*FM+10.2*m.CaO-12.3*NK-99.5*Math.log(1+V)+0.30*(m.Al2O3+FM+m.CaO-m.P2O5)*(NK+V);
 return -4.55+B/(TK-C);}
// Hess & Dingwell (1996) hydrous leucogranite melt, used as an independent check
const hessD=(w,TK)=>(-3.545+0.833*Math.log(w))+(9601-2368*Math.log(w))/(TK-(195.7+32.25*Math.log(w)));
// crystals: Einstein–Roscoe with maximum packing 0.6
const roscoe=c=>c>=0.59?1e3:Math.pow(1-c/0.6,-2.5);
function logEta(si,w,TK,cr){return grd(Object.assign(comp(si),{H2O:w}),TK)+Math.log10(roscoe(cr));}
// ---------- water solubility: Liu, Zhang & Behrens (2005), rhyolite, pure H2O; P in MPa, T in K -> wt% ----------
function solub(P,TK){return (354.94*Math.sqrt(P)+9.623*P-1.5223*P**1.5)/TK+0.0012439*P**1.5;}
// ---------- steady ascent from chamber to vent (semi-quantitative) ----------
const ZMIN=50,KP=1e-10,G=9.81,RG=8.314,MH2O=0.018,RHO_ROCK=2600,MUG=3e-5,NB=1e4,PHI_F=0.75;
function rhoMelt(si){return 2750-(si-50)*12;}// ~2750 basalt .. ~2430 rhyolite
function ascend(p){// p:{si,w,T(°C),cr(%),u(m/s),H(km),a(m)}
 const TK=p.T+273.15,rm=rhoMelt(p.si),steps=400,out=[],dz=p.H*1000/steps;let zf=null,X=0,xp=0;
 for(let i=0;i<=steps;i++){const z=p.H*1000*(1-i/steps),P=0.1+RHO_ROCK*G*z/1e6,S=solub(P,TK),wd=Math.min(p.w,S),x=Math.max(0,p.w-S)/100;
  const rg=P*1e6*MH2O/(RG*TK),eta=logEta(p.si,wd,TK,p.cr/100),et=10**eta;
  X+=Math.max(0,x-xp);xp=x;// newly exsolved water joins the bubbles
  const frac=(Y,v)=>Y>0?(Y/rg/(p.u+v))/(Y/rg/(p.u+v)+(1-Y)/rm/p.u):0;
  const phc=frac(x,0);let phi=frac(X,0),vs=0,vp=0;
  for(let k=0;k<3;k++){const r=Math.cbrt(Math.max(phi,1e-9)/Math.max(1-phi,0.02)*3/(4*Math.PI*NB));vs=2*rm*G*r*r/(9*et);
   vp=(phi>0.3?KP*((phi-0.3)/0.7)**2:0)*rm*G/MUG;phi=frac(X,vs);}
  if(i<steps)X*=Math.exp(-(dz/p.u)*vp/p.a);// lateral, permeable escape during the transit of one step
  if(zf===null&&phi>=PHI_F&&z>=ZMIN)zf=z;out.push({z,P,S,wd,x,phi,phc,eta,vs,vp,X});if(zf!==null&&eta>4.5)break;}
 const top=out[out.length-1],ch=out[0],mer=rm*p.u*Math.PI*p.a*p.a,lost=top.x>0?1-top.X/top.x:0;let st,col=0;
 if(top.eta<4.5){st=zf!==null&&top.vs<p.u?'fiskiye':p.w>=1?'stromboli':'akinti';}
 else if(zf!==null){st='plinyen';col=mastin(mer/2500);}else st='kubbe';
 return{prof:out,zf,st,col,mer,lost,top,ch,rm,sat:p.w>ch.S};}
const STY={akinti:'Efüzif lav akıntısı',stromboli:'Stromboli tipi patlamalar',fiskiye:'Hawaii tipi lav fıskiyesi',plinyen:'Plinyen patlama',kubbe:'Lav kubbesi'};
// Mastin et al. (2009): plume height H (km) = 2.00 * Vdot^0.241, Vdot dense-rock m3/s
const mastin=V=>2.00*V**0.241;
// ---------- validation ----------
async function runTests(cb){const rows=[],f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');
 // viscosity: GRD vs Hess–Dingwell for rhyolite
 for(const[w,T]of[[1,800],[2,800],[4,800],[6,800],[4,700]]){const g=grd(Object.assign(comp(76.5),{H2O:w}),T+273.15),h=hessD(w,T+273.15);
  rows.push(['Viskozite: iki model','Riyolit, %'+f(w,0)+' su, '+T+' °C','log η (GRD / Hess–Dingwell)',f(g,2)+' / '+f(h,2),'fark < 0,6']);}
 const b=logEta(49.9,0,1473.15,0);rows.push(['Viskozite: bazalt','Kuru, 1200 °C','log η (Pa·s)',f(b,2),'1,5–2,5 (lav gözlemleri)']);
 const r=logEta(76.5,0.1,1073.15,0);rows.push(['Viskozite: riyolit','%0,1 su, 800 °C','log η (Pa·s)',f(r,2),'10–11']);
 // solubility
 rows.push(['Su çözünürlüğü','Riyolit, 100 MPa, 850 °C','ağırlıkça %',f(solub(100,1123.15),2),'yaklaşık 4 (deneyler)']);
 rows.push(['Su çözünürlüğü','Riyolit, 200 MPa, 850 °C','ağırlıkça %',f(solub(200,1123.15),2),'yaklaşık 6']);
 // gas law / closed-system fraction check at the vent
 const p={si:76.5,w:5,T:850,cr:0,u:1e3,H:6,a:30},A=ascend(p),zf=A.zf;
 const TK=1123.15,rm=rhoMelt(76.5);let lo=0,hi=6000;for(let i=0;i<60;i++){const z=(lo+hi)/2,P=0.1+RHO_ROCK*G*z/1e6,x=Math.max(0,5-solub(P,TK))/100,rg=P*1e6*MH2O/(RG*TK),ph=(x/rg)/(x/rg+(1-x)/rm);if(ph>PHI_F)lo=z;else hi=z;}
 rows.push(['Parçalanma derinliği','Riyolit %5 su, kapalı sistem','m (adımlı / ikiye bölme)',Math.round(zf)+' / '+Math.round(lo),'±15 m (adım)']);
 // style map sanity
 const sty=[['Kilauea benzeri',{si:50,w:0.5,T:1170,cr:5,u:0.005,H:3,a:5},'akinti'],['Stromboli benzeri',{si:51,w:2,T:1150,cr:30,u:0.005,H:3,a:5},'stromboli'],['Hızlı yükselen bazalt',{si:49,w:2.5,T:1100,cr:20,u:1,H:4,a:5},'fiskiye'],['Islak dasit, hızlı',{si:65,w:6,T:800,cr:40,u:10,H:7,a:50},'plinyen'],['Islak dasit, yavaş',{si:65,w:4,T:870,cr:40,u:0.003,H:6,a:15},'kubbe']];
 for(const[n,q,e]of sty){const s=ascend(q).st;rows.push(['Püskürme türü',n,'model sonucu',STY[s],STY[e]]);}
 // Mastin plume height for Pinatubo 1991
 rows.push(['Kül sütunu yüksekliği','Pinatubo 1991, debi 4e8–1,7e9 kg/s','km (Mastin 2009)',f(mastin(4e8/2500),0)+'–'+f(mastin(1.7e9/2500),0),'35–40 (gözlem)']);
 cb&&cb(rows.slice());return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={comp,grd,hessD,logEta,solub,ascend,STY,mastin,runTests,rhoMelt,rockName};
