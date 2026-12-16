/*CORE-START*/
// ---------- Bilim Lab 14 · Asit–baz titrasyonu: çekirdek ----------
// Analit: toplam derişimi C olan bir asit–baz sistemi (pKa listesi, tam protonlu biçimin yükü z0) + güçlü iyonlar.
// Titrant: NaOH (Na⁺) ya da HCl (Cl⁻). Yük denkliği h − Kw/h + [Na⁺] − [Cl⁻] + C Σ αᵢ (z0 − i) = 0, ikiye bölme ile çözülür.
const AN={
 hcl:{n:'Hidroklorik asit (HCl)',pk:[],z0:0,strong:{cl:1},tit:'baz',np:1},
 asetik:{n:'Asetik asit (sirke)',pk:[4.756],z0:0,tit:'baz',np:1},
 formik:{n:'Formik asit',pk:[3.75],z0:0,tit:'baz',np:1},
 hf:{n:'Hidroflorik asit',pk:[3.17],z0:0,tit:'baz',np:1},
 fosforik:{n:'Fosforik asit',pk:[2.15,7.20,12.32],z0:0,tit:'baz',np:3},
 sitrik:{n:'Sitrik asit (limon)',pk:[3.13,4.76,6.40],z0:0,tit:'baz',np:3},
 naoh:{n:'Sodyum hidroksit (NaOH)',pk:[],z0:0,strong:{na:1},tit:'asit',np:1},
 amonyak:{n:'Amonyak',pk:[9.25],z0:1,start:1,tit:'asit',np:1},
 karbonat:{n:'Sodyum karbonat (soda)',pk:[6.35,10.33],z0:0,start:2,strong:{na:2},tit:'asit',np:2}};
function alphas(pk,h){const n=pk.length,t=[1];let p=1;for(let i=0;i<n;i++){p*=10**(-pk[i])/h;t.push(p);}const s=t.reduce((a,b)=>a+b,0);return t.map(v=>v/s);}
// karışım: {C, sp:{pk,z0}, na, cl, kw}
function chargeF(pH,m){const h=10**(-pH);let q=h-m.kw/h+m.na-m.cl;if(m.C>0&&m.pk.length){const a=alphas(m.pk,h);for(let i=0;i<a.length;i++)q+=m.C*a[i]*(m.z0-i);}return q;}
function solvePH(m){let lo=-3,hi=17;for(let it=0;it<80;it++){const mid=(lo+hi)/2;if(chargeF(mid,m)>0)lo=mid;else hi=mid;}return(lo+hi)/2;}
// titrasyon noktası: Va (mL) analit, Ca; Vt (mL) titrant Ct
function mix(key,Ca,Va,Ct,Vt,pKw){const A=AN[key],V=Va+Vt,f=Va/V,g=Vt/V;const m={C:A.pk.length?Ca*f:0,pk:A.pk,z0:A.z0,na:0,cl:0,kw:10**(-(pKw??13.995))};
 if(A.strong){if(A.strong.cl)m.cl+=A.strong.cl*Ca*f;if(A.strong.na)m.na+=A.strong.na*Ca*f;}
 if(A.tit==='baz')m.na+=Ct*g;else m.cl+=Ct*g;return m;}
function pHat(key,Ca,Va,Ct,Vt,pKw){return solvePH(mix(key,Ca,Va,Ct,Vt,pKw));}
// eşdeğerlik hacimleri: her proton (ya da baz için her alınan proton) için
function eqVols(key,Ca,Va,Ct){const A=AN[key],o=[];for(let i=1;i<=A.np;i++)o.push(i*Ca*Va/Ct);return o;}
// tampon kapasitesi β = dCb/dpH (sayısal türev, mol/L)
function buffer(m,pH){const d=1e-4;const f=x=>{const h=10**(-x);let q=h-m.kw/h;if(m.C>0&&m.pk.length){const a=alphas(m.pk,h);for(let i=0;i<a.length;i++)q+=m.C*a[i]*(m.z0-i);}return -q;};return(f(pH+d)-f(pH-d))/(2*d);}
// indikatörler: geçiş aralığı ve renkler (asit → baz)
const IND={fenol:{n:'Fenolftalein',lo:8.2,hi:10.0,ca:[255,255,255,0],cb:[214,40,140,1]},metiloranj:{n:'Metil oranj',lo:3.1,hi:4.4,ca:[214,48,39,1],cb:[245,190,40,1]},
 metilkirmizi:{n:'Metil kırmızısı',lo:4.4,hi:6.2,ca:[214,40,60,1],cb:[245,200,40,1]},bromkrezol:{n:'Bromkrezol yeşili',lo:3.8,hi:5.4,ca:[235,200,40,1],cb:[40,90,190,1]},
 bromtimol:{n:'Bromtimol mavisi',lo:6.0,hi:7.6,ca:[230,200,40,1],cb:[30,90,200,1]},timol:{n:'Timol mavisi (baz aralığı)',lo:8.0,hi:9.6,ca:[235,200,40,1],cb:[40,80,200,1]},yok:{n:'İndikatör yok',lo:NaN,hi:NaN}};
// baz biçiminin oranı: geçiş aralığı ≈ pKin ± 1 olacak biçimde lojistik (aralık uçlarında %10 ve %90)
function indFrac(k,pH){const I=IND[k];if(!(I.lo<I.hi))return 0;const mid=(I.lo+I.hi)/2,s=(I.hi-I.lo)/(2*Math.log10(9));return 1/(1+10**((mid-pH)/s));}
// kan: Henderson–Hasselbalch, CO2 çözünürlüğü 0,03 mmol/L/mmHg, pKa' 6,1
const bloodPH=(hco3,pco2)=>6.1+Math.log10(hco3/(0.03*pco2));
function hhPH(pKa,base,acid){return pKa+Math.log10(base/acid);}
// tampon testi: kapalı sistem, toplam derişim Ct, oran r=[A⁻]/[HA], eklenen güçlü asit x (mol/L)
function bufferMix(pKa,Ctot,r,xAcid,pKw){const fb=r/(1+r);return solvePH({C:Ctot,pk:[pKa],z0:0,na:Ctot*fb,cl:xAcid,kw:10**(-(pKw??13.995))});}
function curve(key,Ca,Va,Ct,Vmax,n,pKw){const V=[],P=[];for(let i=0;i<=n;i++){const v=Vmax*i/n;V.push(v);P.push(pHat(key,Ca,Va,Ct,v,pKw));}return{V,P};}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');
 push(['Güçlü asit başlangıcı','25 mL 0,1 M HCl','pH',f(pHat('hcl',0.1,25,0.1,0),3),'1,000']);
 push(['Güçlü–güçlü eşdeğerlik','25,00 mL 0,1 M NaOH','pH',f(pHat('hcl',0.1,25,0.1,25),3),'6,997 (pKw / 2)']);
 push(['Aşırı baz','50 mL NaOH eklenince','pH',f(pHat('hcl',0.1,25,0.1,50),3),f(13.995+Math.log10(0.1*25/75),3)]);
 const a0=pHat('asetik',0.1,25,0.1,0);push(['Zayıf asit','0,1 M asetik asit','pH',f(a0,3),'2,88 (½(pKa − log C))']);
 push(['Yarı eşdeğerlik','12,5 mL NaOH','pH − pKa',f(pHat('asetik',0.1,25,0.1,12.5)-4.756,4),'≈ 0 (Henderson–Hasselbalch)']);
 push(['Zayıf asit eşdeğerliği','0,05 M asetat','pH',f(pHat('asetik',0.1,25,0.1,25),3),'8,73 (pKw/2 + ½(pKa + log C))']);
 {const c=curve('asetik',0.1,25,0.1,50,5000);let bi=0,bd=0;for(let i=1;i<c.V.length;i++){const d=(c.P[i]-c.P[i-1])/(c.V[i]-c.V[i-1]);if(d>bd){bd=d;bi=i;}}push(['Dönüm noktası','dpH/dV en büyük','V (mL)',f((c.V[bi]+c.V[bi-1])/2,3),'25,000']);}
 {const c=curve('fosforik',0.1,25,0.1,80,4000);const pk=[];for(let i=2;i<c.V.length-1;i++){const d0=c.P[i-1]-c.P[i-2],d1=c.P[i]-c.P[i-1],d2=c.P[i+1]-c.P[i];if(d1>d0&&d1>=d2&&d1>0.004)pk.push(c.V[i]);}
  push(['Fosforik asit','0,1 M, 80 mL NaOH','görülen dönüm noktaları',pk.map(v=>f(v,1)).join(' ve ')+' mL','25 ve 50 (üçüncüsü görünmez: pKa₃ = 12,32)']);
  push(['Fosforik asit','37,5 mL (2. yarı eşdeğerlik)','pH',f(pHat('fosforik',0.1,25,0.1,37.5),3),'≈ 7,20 (pKa₂)']);}
 push(['Zayıf baz eşdeğerliği','0,1 M NH₃ + 0,1 M HCl','pH',f(pHat('amonyak',0.1,25,0.1,25),3),'5,28 (½(pKa − log C))']);
 {const m={C:0.1,pk:[4.756],z0:0,na:0,cl:0,kw:1e-14};const b=buffer(m,4.756);push(['Tampon kapasitesi','0,1 M, pH = pKa','β (mol/L)',f(b,4),'0,0576 (2,303 C / 4)']);}
 {const m=mix('fosforik',0.1,25,0.1,31);const p=solvePH(m);push(['Yük denkliği artığı','fosforik, 31 mL','|Σ yük| (mol/L)',Math.abs(chargeF(p,m)).toExponential(1).replace('.',','),'< 10⁻¹²']);}
 {const w=bufferMix(4.756,0.2,1,0.01)-bufferMix(4.756,0.2,1,0),p=solvePH({C:0,pk:[],z0:0,na:0,cl:0.01,kw:10**-13.995});push(['Tampon etkisi','0,01 M HCl ekle','ΔpH: tampon / saf su',f(w,3)+' / '+f(p-6.998,2),'≈ 0 / −5,00']);}
 push(['Kan pH','HCO₃⁻ 24 mM, PCO₂ 40 mmHg','pH',f(bloodPH(24,40),3),'7,40 (normal: 7,35–7,45)']);
 return rows;}
if(typeof module!=='undefined')module.exports={AN,alphas,chargeF,solvePH,mix,pHat,eqVols,buffer,IND,indFrac,bloodPH,hhPH,bufferMix,curve,runTests};
/*CORE-END*/
