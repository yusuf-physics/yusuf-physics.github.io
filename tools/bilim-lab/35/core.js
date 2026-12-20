/*CORE-START*/
// ---------- sabitler ----------
const Rd=287.05,G0=9.80665,CP=1004.6,GAMMA_D=G0/CP,OMEGA=7.2921e-5,LV=2.501e6;
const C2K=c=>c+273.15;
const fCor=lat=>2*OMEGA*Math.sin(lat*Math.PI/180);
// Doymuş buhar basıncı (Bolton 1980, hPa; T °C)
const esat=Tc=>6.112*Math.exp(17.67*Tc/(Tc+243.5));
// Bağıl nemden çiğ noktası (°C)
const dewFromRH=(Tc,rh)=>{const g=Math.log(Math.max(1e-6,rh)*esat(Tc)/6.112);return 243.5*g/(17.67-g);};
// Bulut tabanı: Espy kuralı ve Bolton (1980, denklem 15) yoğunlaşma seviyesi sıcaklığı
const lclEspy=(Tc,Tdc)=>125*(Tc-Tdc);
function lclBolton(Tc,Tdc){const T=C2K(Tc),Td=C2K(Tdc);const TL=1/(1/(Td-56)+Math.log(T/Td)/800)+56;return(T-TL)/GAMMA_D;}
// Standart atmosfer (ISA): yükseklik–basınç
const ISA={T0:288.15,p0:1013.25,L:0.0065};
const isaZ=p=>ISA.T0/ISA.L*(1-Math.pow(p/ISA.p0,Rd*ISA.L/G0));
// Hipsometrik denklem: iki basınç seviyesi arası kalınlık, T(p) fonksiyonuyla sayısal integral
function thickness(p1,p2,Tfun,n=2000){let s=0;const a=Math.log(p2),b=Math.log(p1);for(let i=0;i<n;i++){const u=a+(i+0.5)*(b-a)/n;s+=Tfun(Math.exp(u));}return Rd/G0*s*(b-a)/n;}
const thickMean=Tm=>Rd*Tm/G0*Math.log(2); // 1000–500 hPa
// ---------- cephe kesiti ----------
// Durum: soğuk cephe yer konumu xc, sıcak cephe xw (km), eğimler (z/x), hava kütleleri.
// Hava kütleleri: 0 = sıcak cepheden önceki serin hava, 1 = sıcak sektör, 2 = soğuk cepheden sonraki soğuk hava
function massAt(F,x,z){const k=z/1000,a=k<(x-F.xw)*F.sw,b=k<(F.xc-x)*F.sc;if(a&&b)return F.T0[2]<=F.T0[0]?2:0;if(b)return 2;if(a)return 0;return 1;}
function tempAt(F,x,z){const m=massAt(F,x,z);return F.T0[m]-F.lapse*z/1000;}
// Yer basıncı: 9 km'deki basınç her yerde aynı (p9) kabul edilip hidrostatik integral
function surfP(F,x,pr=701,H=3000){let s=0;const n=60;for(let i=0;i<n;i++){const z=(i+0.5)*H/n;s+=1/C2K(tempAt(F,x,z));}return pr*Math.exp(G0/Rd*s*H/n);}
function columnMeanT(F,x){let s=0,n=0;for(let z=100;z<5500;z+=200){s+=C2K(tempAt(F,x,z));n++;}return s/n;}
// Margules (1906) cephe eğimi, yaklaşık biçim: tan α ≈ f T̄ Δv / (g ΔT)
const margules=(lat,Tm,dv,dT)=>fCor(lat)*Tm*dv/(G0*dT);
// ---------- tropik siklon: Holland (1980) ----------
// p(r) = pc + Δp exp(−(R/r)^B); gradyan rüzgârı
function hollandP(r,o){return o.pc+o.dp*Math.exp(-Math.pow(o.R/r,o.B));}
function hollandV(r,o){const f=Math.abs(fCor(o.lat)),x=Math.pow(o.R/r,o.B);const t=o.B*o.dp*100/o.rho*x*Math.exp(-x);return Math.sqrt(t+(r*f/2)**2)-r*f/2;}
const hollandVc=o=>Math.sqrt(o.B*o.dp*100/(o.rho*Math.E));
// DeMaria ve Kaplan (1994), Atlantik: en büyük olası şiddet (m/s), SST °C
const mpiDK=sst=>28.2+55.8*Math.exp(0.1813*(sst-30));
// Saffir–Simpson (1 dakikalık ortalama, 10 m; m/s sınırları mph'den)
const SS=[[33.1,1],[42.9,2],[49.6,3],[58.1,4],[70.2,5]];
function ssCat(v){let c=0;for(const[t,k]of SS)if(v>=t)c=k;return c;}
const tsName=v=>v<17.5?'tropik çöküntü':v<33.1?'tropik fırtına':'kasırga, kategori '+ssCat(v);
// ---------- testler ----------
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');
 // 1 hipsometrik
 {const Tisa=p=>ISA.T0*Math.pow(p/ISA.p0,Rd*ISA.L/G0);const num=thickness(1000,500,Tisa);const an=isaZ(500)-isaZ(1000);const Tm=5400*G0/(Rd*Math.log(2));
  push(['Hipsometrik denklem','ISA: 1000–500 hPa kalınlığı, sayısal integral ile kapalı formül; 5400 m çizgisinin ortalama sıcaklığı','kalınlık (m) · fark · 5400 m ↔ T̄',f(num,1)+' / '+f(an,1)+' · '+f(Math.abs(num-an),3)+' m · '+f(Tm-273.15,1)+' °C','5463,6 m (ISA tablosu: 500 hPa 5574 m, 1000 hPa 111 m) · ≈ −7 °C']);}
 // 2 bulut tabanı
 {const P=[[20,10],[30,15],[10,8],[25,5]];const d=P.map(([T,Td])=>[lclEspy(T,Td),lclBolton(T,Td)]);const e=Math.max(...d.map(([a,b])=>Math.abs(a/b-1)));
  push(['Bulut tabanı (yoğunlaşma seviyesi)','T / Td = 20/10, 30/15, 10/8, 25/5 °C; Espy kuralı ile Bolton (1980) formülü','yükseklik (m): Espy / Bolton · en büyük fark',d.map(([a,b])=>f(a,0)+'/'+f(b,0)).join(' · ')+' · %'+f(e*100,1),'Espy: 125 m/°C; kural %3 içinde doğru']);}
 // 3 hidrostatik basınç farkı
 {const F={xw:600,xc:300,sw:1/150,sc:1/70,T0:[10,16,8],lapse:6.5};const pa=surfP(F,1000),pw=surfP(F,450),pb=surfP(F,-200);
  push(['Cepheler arası yer basıncı (hidrostatik)','yer sıcaklığı: serin hava 10 °C, sıcak sektör 16 °C, soğuk hava 8 °C; 3 km’de basınç her yerde 701 hPa (yalnız alt 3 km’lik sütun)','basınç (hPa): cepheden 400 km önce · sıcak sektör · soğuk cepheden 500 km sonra',f(pa,1)+' · '+f(pw,1)+' · '+f(pb,1),'en düşük sıcak sektörde; farklar birkaç hPa (gözlenen: soğuk cephe geçince 3–10 hPa yükseliş)']);}
 // 4 Margules
 {const s=margules(50,280,10,5);push(['Margules (1906) cephe eğimi','50° enlem, T̄ = 280 K, rüzgâr farkı 10 m/s, sıcaklık farkı 5 K','eğim tan α',f(s,5)+' = 1 : '+f(1/s,0),'gözlenen: sıcak cephe 1:150–1:300, soğuk cephe 1:50–1:100']);}
 // 5 Holland gradyan rüzgârı
 {const o={pc:950,dp:60,R:40e3,B:1.5,lat:20,rho:1.15};const f0=fCor(o.lat);let e=0;for(let r=5e3;r<=500e3;r+=5e3){const h=1;const dpdr=(hollandP(r+h,o)-hollandP(r-h,o))/(2*h)*100;const v=-r*f0/2+Math.sqrt((r*f0/2)**2+r/o.rho*dpdr);e=Math.max(e,Math.abs(v-hollandV(r,o)));}
  const oc={...o,lat:0.0001};let vm=0,rm=0;for(let r=1e3;r<=200e3;r+=10){const v=hollandV(r,oc);if(v>vm){vm=v;rm=r;}}
  push(['Holland (1980) rüzgâr profili','pc = 950 hPa, Δp = 60 hPa, R = 40 km, B = 1,5, ρ = 1,15 kg/m³','gradyan dengesi: formül ile sayısal türev arasındaki en büyük fark · Coriolis’siz en büyük rüzgâr ve yeri',f(e,4)+' m/s · '+f(vm,2)+' m/s, '+f(rm/1000,2)+' km',f(hollandVc(o),2)+' m/s = √(BΔp/ρe), R = 40 km']);}
 // 6 Coriolis ve MPI
 {push(['Coriolis parametresi ve şiddet sınırı','f = 2Ω sin φ; DeMaria ve Kaplan (1994) SST bağıntısı','f(5°), f(20°), f(45°) (10⁻⁵ s⁻¹) · MPI 26, 28, 30 °C’de (m/s)',[5,20,45].map(l=>f(fCor(l)*1e5,2)).join(', ')+' · '+[26,28,30].map(t=>f(mpiDK(t),1)).join(', '),'1,27, 4,99, 10,31 · 55,2, 67,0, 84,0']);}
 // 7 Saffir–Simpson
 {const v=[30,40,45,55,65,80];push(['Saffir–Simpson ölçeği','1 dakikalık ortalama rüzgâr, 10 m','30, 40, 45, 55, 65, 80 m/s',v.map(x=>ssCat(x)).join(', '),'0 (tropik fırtına), 1, 2, 3, 4, 5 (sınırlar 74, 96, 111, 130, 157 mph)']);}
 return rows;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={esat,dewFromRH,lclEspy,lclBolton,isaZ,thickness,thickMean,massAt,tempAt,surfP,columnMeanT,margules,hollandP,hollandV,hollandVc,mpiDK,ssCat,tsName,fCor,runTests};
