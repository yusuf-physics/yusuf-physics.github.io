/*CORE-START*/
// ---------- Bilim Lab 11 · Depremler: çekirdek ----------
const DEG=Math.PI/180;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(rnd){let u=0,v=0;while(u===0)u=rnd();v=rnd();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
// Senaryolar: boylam/enlem, derinlik km. İstasyonlar şehir konumunda varsayımsal sismometreler.
const SCN={
 izmit:{n:'1999 İzmit (Gölcük)',lon:[28.3,32.1],lat:[39.4,41.45],ep:[29.864,40.748],h:17,M:7.6,
  st:[['İstanbul',28.98,41.01],['Bursa',29.06,40.19],['Bolu',31.61,40.74],['Eskişehir',30.52,39.78]],
  fault:{n:'Kuzey Anadolu Fayı',la:[29.1,40.55,'l'],p:[[28.4,40.72],[28.9,40.80],[29.3,40.71],[29.7,40.71],[30.0,40.72],[30.3,40.70],[30.6,40.69],[30.85,40.73],[31.2,40.76],[31.6,40.80],[32.1,40.82]]},
  note:'17 Ağustos 1999, Mw 7,6. Kuzey Anadolu Fayı’nın yaklaşık 145 km’lik bölümü kırıldı; sağ yanal doğrultu atımlı fay.'},
 pazarcik:{n:'2023 Pazarcık (Kahramanmaraş)',lon:[34.9,39.3],lat:[35.8,38.75],ep:[37.014,37.226],h:10,M:7.8,
  st:[['Gaziantep',37.38,37.07],['Kahramanmaraş',36.94,37.58],['Adana',35.32,37.00],['Malatya',38.31,38.35],['Antakya',36.16,36.20]],
  fault:{n:'Doğu Anadolu Fayı',la:[36.3,36.55,'r'],p:[[36.1,36.1],[36.45,36.6],[36.75,37.0],[37.0,37.2],[37.3,37.45],[37.6,37.7],[38.0,37.95],[38.35,38.15],[38.75,38.32],[39.2,38.5]]},
  note:'6 Şubat 2023, Mw 7,8. Doğu Anadolu Fayı üzerinde 300 km’yi aşan yüzey kırığı; sol yanal doğrultu atımlı fay.'},
 serbest:{n:'Serbest (240 × 160 km)',lon:null,lat:null,km:[240,160],ep:[0,0],h:12,M:6,
  st:[['A',-80,40],['B',70,55],['C',10,-60]],fault:null,
  note:'Merkez üssünü ve istasyonları sürükle. Üç istasyonla yer belirlemenin geometrisini dene.'}};
// yerel düz projeksiyon: km
function proj(s){if(!s.lon)return{x:p=>p[0],y:p=>p[1],X0:-s.km[0]/2,X1:s.km[0]/2,Y0:-s.km[1]/2,Y1:s.km[1]/2,inv:(x,y)=>[x,y]};
 const lo0=(s.lon[0]+s.lon[1])/2,la0=(s.lat[0]+s.lat[1])/2,kx=111.32*Math.cos(la0*DEG),ky=110.57;
 return{x:p=>(p[0]-lo0)*kx,y:p=>(p[1]-la0)*ky,X0:(s.lon[0]-lo0)*kx,X1:(s.lon[1]-lo0)*kx,Y0:(s.lat[0]-la0)*ky,Y1:(s.lat[1]-la0)*ky,inv:(x,y)=>[lo0+x/kx,la0+y/ky],lo0,la0,kx,ky};}
// hızlar
function speeds(vp,ratio){const vs=vp/ratio;return{vp,vs,vr:0.92*vs};}
const spK=(v)=>1/(1/v.vs-1/v.vp); // S−P süresi başına uzaklık (km/s)
function arrivals(ep,h,st,v){const r=Math.hypot(st[0]-ep[0],st[1]-ep[1]),R=Math.hypot(r,h);return{r,R,tP:R/v.vp,tS:R/v.vs,tR:r/v.vr+h/v.vs*0.5};}
// S−P'den hiposantr uzaklığı → episantr uzaklığı
function epiDist(sp,h,v){const R=sp*spK(v);return Math.sqrt(Math.max(0,R*R-h*h));}
// ızgara araması + yerel iyileştirme: Σ (|x−s_i| − d_i)²
function locate(st,d,box){let best=[0,0],bv=Infinity;const N=60;
 for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){const x=box[0]+(box[1]-box[0])*i/N,y=box[2]+(box[3]-box[2])*j/N;let s=0;for(let k=0;k<st.length;k++){const e=Math.hypot(x-st[k][0],y-st[k][1])-d[k];s+=e*e;}if(s<bv){bv=s;best=[x,y];}}
 let step=Math.max(box[1]-box[0],box[3]-box[2])/N;
 while(step>1e-3){let moved=false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const x=best[0]+dx*step,y=best[1]+dy*step;let s=0;for(let k=0;k<st.length;k++){const e=Math.hypot(x-st[k][0],y-st[k][1])-d[k];s+=e*e;}if(s<bv){bv=s;best=[x,y];moved=true;}}if(!moved)step/=2;}
 return{x:best[0],y:best[1],rms:Math.sqrt(bv/st.length)};}
// sentetik sismogram (yatay bileşen, birimsiz)
function wavelet(t,f,tau){return t<0?0:Math.sin(2*Math.PI*f*t)*Math.exp(-t/tau)*(1-Math.exp(-t*f*6));}
function seis(a,t,M,noise){const s=10**(0.5*(M-6));const AP=0.35*s*30/a.R,AS=1.0*s*30/a.R,AR=0.9*s*Math.sqrt(30/Math.max(5,a.r))*(a.r>15?1:a.r/15);
 return AP*(wavelet(t-a.tP,5,0.8)+0.5*wavelet(t-a.tP-0.13,7,1.6))+AS*(wavelet(t-a.tS,2.5,1.6)+0.4*wavelet(t-a.tS-0.3,3.3,3))+AR*wavelet(t-a.tR,0.45,5+a.r/40)+noise;}
// büyüklük
const MU=3e10;
function moment(Lkm,Wkm,D,mu=MU){return mu*Lkm*1e3*Wkm*1e3*D;}
const Mw=M0=>(2/3)*(Math.log10(M0)-9.1);
const M0of=M=>10**(1.5*M+9.1);
const energy=M=>10**(1.5*M+4.8); // J, ışınan sismik enerji (Es ≈ M0/20000)
const TNT=4.184e9; // J / ton
// Wells & Coppersmith 1994, tüm fay tipleri
const WC={srl:M=>10**(-3.22+0.69*M),ra:M=>10**(-3.49+0.91*M),ad:M=>10**(-4.80+0.69*M)};
// Gutenberg–Richter katalog ve Aki (1965) en çok olabilirlik b
function grCatalog(n,b,Mc,seed){const r=mulberry(seed);const a=[];for(let i=0;i<n;i++)a.push(Mc-Math.log10(1-r())/b);return a;}
function akiB(cat,Mc){let s=0;for(const m of cat)s+=m;return Math.LOG10E/(s/cat.length-Mc);}
// Omori–Utsu ve Reasenberg–Jones (1989) genel Kaliforniya parametreleri
const RJ={a:-1.67,b:0.91,p:1.08,c:0.05};
function omoriN(t1,t2,p,c){return p===1?Math.log((t2+c)/(t1+c)):((t1+c)**(1-p)-(t2+c)**(1-p))/(p-1);}
function rjCount(Mm,Mmin,t1,t2,P=RJ){return 10**(P.a+P.b*(Mm-Mmin))*omoriN(t1,t2,P.p,P.c);}
const BATH=1.2;
// ---------- testler ----------
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const v=speeds(6,Math.sqrt(3));
 push(['S−P kuralı','vP = 6 km/s, vS = vP/√3','km / s (S−P)',f(spK(v),2),'≈ 8 (USGS: 5 mil/s)']);
 const a=arrivals([0,0],10,[100,0],v);push(['Varış süresi','100 km uzak, 10 km derin','P / S (s)',f(a.tP,2)+' / '+f(a.tS,2),f(Math.hypot(100,10)/6,2)+' / '+f(Math.hypot(100,10)/v.vs,2)]);
 for(const k of['izmit','pazarcik']){const s=SCN[k],P=proj(s),ep=[P.x(s.ep),P.y(s.ep)],st=s.st.map(q=>[P.x([q[1],q[2]]),P.y([q[1],q[2]])]);
  const d=st.map(q=>{const A=arrivals(ep,s.h,q,v);return epiDist(A.tS-A.tP,s.h,v);});const L=locate(st,d,[P.X0,P.X1,P.Y0,P.Y1]);
  push(['Merkez üssü (kusursuz okuma)',s.n,'hata (km)',f(Math.hypot(L.x-ep[0],L.y-ep[1]),2),'0']);await tick();
  const rnd=mulberry(7);let e=0;const T=150;for(let i=0;i<T;i++){const dn=st.map(q=>{const A=arrivals(ep,s.h,q,v);return epiDist(A.tS-A.tP+0.3*gauss(rnd),s.h,v);});const Ln=locate(st,dn,[P.X0,P.X1,P.Y0,P.Y1]);e+=Math.hypot(Ln.x-ep[0],Ln.y-ep[1])**2;}
  push(['Merkez üssü (0,3 s okuma hatası)',s.n+', '+T+' deneme','ortalama hata (km)',f(Math.sqrt(e/T),1),'≈ '+f(0.3*spK(v),1)+' (tek istasyon)']);await tick();}
 const mI=Mw(moment(145,20,3)),mP=Mw(moment(350,18,4));
 push(['Moment büyüklüğü','İzmit: L 145 km, W 20 km, D 3 m','Mw',f(mI,2),'7,4–7,6 (USGS/Wikipedia)']);
 push(['Moment büyüklüğü','Pazarcık: L 350 km, W 18 km, D 4 m','Mw',f(mP,2),'7,8 (USGS)']);
 push(['Enerji oranı','Mw 6 → 7 / 6 → 8','kat',f(energy(7)/energy(6),1)+' / '+f(energy(8)/energy(6),0),'31,6 / 1000']);
 push(['Hiroşima eşdeğeri','15 kt TNT = 6,3×10¹³ J','Mw',f((Math.log10(15e3*TNT)-4.8)/1.5,2),'≈ 6']);
 push(['Kırık uzunluğu ölçeklemesi','Wells–Coppersmith, Mw 7,6','km',f(WC.srl(7.6),0),'≈ 145 (İzmit, gözlem)']);
 push(['Kırık uzunluğu ölçeklemesi','Wells–Coppersmith, Mw 7,8','km',f(WC.srl(7.8),0),'310–370 (Pazarcık, gözlem)']);
 for(const b of[0.8,1.0,1.2]){const c=grCatalog(5000,b,3,11+b*10);push(['Gutenberg–Richter b','5000 olay, Mc = 3','Aki b',f(akiB(c,3),3),f(b,2)]);}
 const c=grCatalog(20000,1,3,5),n5=c.filter(m=>m>=5).length,n4=c.filter(m=>m>=4).length;push(['Gutenberg–Richter','20 000 olay ≥ 3','N(≥4) / N(≥5)',n4+' / '+n5,'2000 / 200']);
 let num=0;const p=1.08,cc=0.05,steps=200000;for(let i=0;i<steps;i++){const t=7*(i+0.5)/steps;num+=(t+cc)**-p*7/steps;}
 push(['Omori integrali','p = 1,08, c = 0,05 gün, 0–7 gün','sayısal / analitik',f(num,3),f(omoriN(0,7,p,cc),3)]);
 push(['Artçı sayısı (RJ 1989)','ana şok 7,8, ilk hafta','M ≥ 5 artçı',f(rjCount(7.8,5,0,7),0),'genel Kaliforniya modeli']);
 return rows;}
if(typeof module!=='undefined')module.exports={SCN,proj,speeds,spK,arrivals,epiDist,locate,seis,wavelet,moment,Mw,M0of,energy,TNT,WC,grCatalog,akiB,omoriN,rjCount,RJ,BATH,mulberry,gauss,runTests,MU};
/*CORE-END*/
