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
// Ek senaryolar (merkez üsleri USGS; 1939 için ISC-GEM, yaklaşık). İstasyonlar şehir konumlarında varsayımsal sismometreler.
Object.assign(SCN,{
 duzce:{n:'1999 Düzce',lon:[29.6,33.0],lat:[39.9,41.7],ep:[31.161,40.758],h:10,M:7.2,st:[['Düzce',31.16,40.84],['Bolu',31.61,40.74],['Zonguldak',31.79,41.45],['Adapazarı',30.40,40.78],['Karabük',32.62,41.20]],
  fault:{n:'Düzce Fayı',la:[31.4,40.62,'l'],p:[[30.9,40.70],[31.1,40.74],[31.3,40.77],[31.5,40.80],[31.7,40.83]]},note:'12 Kasım 1999, Mw 7,2. İzmit’ten üç ay sonra, kırığın doğu ucunda Düzce Fayı kırıldı.'},
 van:{n:'2011 Van (ters fay)',lon:[41.6,45.4],lat:[37.6,39.8],ep:[43.508,38.721],h:18,M:7.1,st:[['Van',43.38,38.50],['Erciş',43.36,39.03],['Muradiye',43.76,39.00],['Hakkari',43.74,37.57],['Ağrı',43.05,39.72],['Tatvan',42.28,38.50]],
  fault:null,note:'23 Ekim 2011, Mw 7,1. Van Gölü’nün kuzeydoğusunda, kuzeye eğimli bir ters (bindirme) fay; Arabistan–Avrasya sıkışması.'},
 sisam:{n:'2020 Sisam–İzmir (normal fay)',lon:[25.6,28.6],lat:[37.0,38.9],ep:[26.790,37.918],h:21,M:7.0,st:[['İzmir (Bayraklı)',27.16,38.46],['Seferihisar',26.84,38.20],['Kuşadası',27.26,37.86],['Çeşme',26.30,38.32],['Aydın',27.84,37.85],['Sisam (Vathi)',26.98,37.76]],
  fault:null,note:'30 Ekim 2020, Mw 7,0. Sisam Adası’nın kuzeyinde, denizin altında bir normal fay. Merkez üssü 70 km uzaktaki İzmir’de yumuşak zemin sarsıntıyı büyüttü.'},
 elazig:{n:'2020 Elazığ (Sivrice)',lon:[37.6,40.6],lat:[37.6,39.3],ep:[39.081,38.390],h:10,M:6.7,st:[['Elazığ',39.22,38.67],['Malatya',38.31,38.35],['Bingöl',40.50,38.88],['Diyarbakır',40.23,37.91],['Tunceli',39.55,39.11]],
  fault:{n:'Doğu Anadolu Fayı',la:[39.5,38.2,'l'],p:[[38.2,38.15],[38.6,38.25],[39.0,38.37],[39.4,38.50],[39.8,38.62],[40.2,38.78]]},note:'24 Ocak 2020, Mw 6,7. Doğu Anadolu Fayı’nın Pütürge–Sivrice parçası.'},
 erzincan:{n:'1939 Erzincan',lon:[37.5,41.5],lat:[38.9,40.6],ep:[39.51,39.80],h:20,M:7.8,st:[['Erzincan',39.49,39.75],['Sivas',37.02,39.75],['Erzurum',41.27,39.90],['Tunceli',39.55,39.11],['Gümüşhane',39.48,40.46]],
  fault:{n:'Kuzey Anadolu Fayı',la:[38.4,40.05,'l'],p:[[37.7,40.15],[38.3,40.0],[38.9,39.9],[39.5,39.76],[40.0,39.70],[40.5,39.58]]},note:'26 Aralık 1939, M 7,8. Aletsel dönemin en büyük Türkiye depremlerinden; yaklaşık 360 km kırık. Merkez üssü yaklaşık (ISC-GEM).'},
 derin:{n:'Derin odak (serbest)',lon:null,lat:null,km:[400,260],ep:[0,0],h:150,M:6.8,st:[['A',-120,60],['B',100,80],['C',20,-100],['D',-60,-60]],fault:null,
  note:'Odak 150 km derinde: dalma–batan levhanın içinde. Merkez üssünün üstünde bile S−P süresi uzun, sarsıntı geniş bir alana yayılır ama zayıftır.'},
 dogru:{n:'Kötü geometri (serbest)',lon:null,lat:null,km:[240,160],ep:[10,30],h:12,M:6,st:[['A',-90,-20],['B',-20,-20],['C',60,-20]],fault:null,
  note:'Üç istasyon aynı doğru üzerinde. Çemberler doğrunun iki yanında iki noktada kesişir: merkez üssü aynaya göre belirsiz.'},
 tek:{n:'Tek istasyon (serbest)',lon:null,lat:null,km:[240,160],ep:[30,20],h:12,M:6,st:[['A',-40,-30]],fault:null,
  note:'Tek istasyon yalnızca uzaklığı verir: merkez üssü bir çemberin üzerinde herhangi bir yerde olabilir. Fareyle istasyon ekle.'}});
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
// ---------- şiddet (Bakun–Wentworth 1997 türü ilişki, yaklaşık) ----------
const MMI=(M,r,h)=>3.67+1.17*M-3.19*Math.log10(Math.max(1,Math.hypot(r,h)));
const MMIR=['','I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
const MMIT=['','Hissedilmez','Çok az kişi hisseder','Evde hissedilir, asılı eşyalar sallanır','Çoğu kişi hisseder, camlar tıkırdar','Herkes hisseder, eşyalar devrilir','Korku; sıva çatlar, eşyalar düşer','Ayakta durmak zor; zayıf yapılarda hasar','Sağlam olmayan yapılarda ağır hasar','Genel panik; yapılar temelinden kayar','Birçok yapı yıkılır','Pek az yapı ayakta kalır','Tam yıkım'];
// ---------- erken uyarı ----------
// İstasyonlar P'yi algılar, tproc s sonra uyarı çıkar; hedef noktada S'nin varışına kalan süre
function warnTime(ep,h,stList,target,v,tproc){let tp=Infinity;for(const q of stList){const R=Math.hypot(q[0]-ep[0],q[1]-ep[1],h);tp=Math.min(tp,R/v.vp);}const R=Math.hypot(target[0]-ep[0],target[1]-ep[1],h);return R/v.vs-(tp+tproc);}
function blindR(h,v,t0){// istasyon merkez üssündeyse: uyarı süresi sıfır olan yarıçap
 const R=v.vs*(h/v.vp+t0);return Math.sqrt(Math.max(0,R*R-h*h));}
// ---------- tek serbestlik dereceli salınıcı (bina) ----------
const amp1=(r,z)=>1/Math.sqrt((1-r*r)**2+(2*z*r)**2);
// Newmark ortalama ivme yöntemi: ẍ + 2ζω ẋ + ω² x = −a_g. En büyük mutlak ivme ve yer değiştirme döner.
function sdof(ag,dt,T,z){const w=2*Math.PI/T;let x=0,v=0,a=-ag[0],mx=0,mxa=0;const k=w*w,c=2*z*w,b=1/4,g=1/2,ke=k+g/(b*dt)*c+1/(b*dt*dt);
 for(let i=1;i<ag.length;i++){const p=-ag[i]+(x/(b*dt*dt)+v/(b*dt)+(1/(2*b)-1)*a)+c*(g*x/(b*dt)+(g/b-1)*v+dt*(g/(2*b)-1)*a);const xn=p/ke;const an=(xn-x)/(b*dt*dt)-v/(b*dt)-(1/(2*b)-1)*a;const vn=v+dt*((1-g)*a+g*an);x=xn;v=vn;a=an;
  if(Math.abs(x)>mx)mx=Math.abs(x);const at=Math.abs(a+ag[i]);if(at>mxa)mxa=at;}return{sd:mx,sa:mxa};}
// Brune (1970) köşe frekansı: fc = 4,906·10⁶ β (Δσ/M0)^(1/3); β km/s, Δσ bar, M0 dyn·cm
const brunefc=(M,beta=3.5,ds=30)=>4.906e6*beta*Math.pow(ds/(M0of(M)*1e7),1/3);
// Stokastik ivme kaydı (Boore 1983 yöntemi, sadeleştirilmiş): rastgele fazlı gürültü, pencere, Brune ivme spektrumu
function accel(M,r,soil,seed,dt=0.01){const R=mulberry(seed),fc=brunefc(M),D=1/fc+0.05*r+2,N=Math.pow(2,Math.ceil(Math.log2((D*1.6+4)/dt)));const re=new Float64Array(N),im=new Float64Array(N);
 const e=0.2,eta=0.2,eps=0.2;const bb=-eps*Math.log(eta)/(1+eps*(Math.log(eps)-1)),cc=bb/(eps*D),aa=Math.pow(Math.E/(eps*D),bb);
 for(let i=0;i<N;i++){const t=i*dt;re[i]=t<D*1.6?gauss(R)*aa*Math.pow(t,bb)*Math.exp(-cc*t):0;}void e;
 fft(re,im,false);for(let i=0;i<=N/2;i++){const f=i/(N*dt),w=2*Math.PI*f;let A=w*w/(1+(f/fc)**2)*Math.exp(-Math.PI*f*0.04);if(soil)A*=siteAmp(f,soil);if(f<0.05)A*=(f/0.05)**2;
  re[i]*=A;im[i]*=A;if(i>0&&i<N/2){re[N-i]=re[i];im[N-i]=-im[i];}}fft(re,im,true);const out=new Float64Array(Math.round((D*1.6+2)/dt));for(let i=0;i<out.length;i++)out[i]=re[i];return out;}
// zemin büyütmesi: yumuşak tabaka (kalınlık H, hız vs) — çeyrek dalga rezonansı f0 = vs/4H, tepe ≈ empedans oranı (sönümlü)
function siteAmp(f,s){const f0=s.vs/(4*s.H),I=s.I,z=0.05;const k=2*Math.PI*f/s.vs*s.H;const num=1,den=Math.sqrt(Math.cos(k)**2+(Math.sin(k)/I)**2+ (z*k)**2*Math.sin(k)**2);void f0;return num/den;}
function fft(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let len=2;len<=n;len<<=1){const ang=2*Math.PI/len*(inv?1:-1),wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const ur=re[i+j],ui=im[i+j],vr=re[i+j+len/2]*cr-im[i+j+len/2]*ci,vi=re[i+j+len/2]*ci+im[i+j+len/2]*cr;re[i+j]=ur+vr;im[i+j]=ui+vi;re[i+j+len/2]=ur-vr;im[i+j+len/2]=ui-vi;const nr=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=nr;}}}
 if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}}
function respSpec(ag,dt,Ts,z=0.05){return Ts.map(T=>sdof(ag,dt,T,z).sa);}
// ---------- Dünyanın içi: iasp91'e yakın basit hız modeli ve küresel ışın izleme ----------
const RE=6371,RCMB=3482,RICB=1217;
// [derinlik km, vP, vS] düğümleri; aynı derinlikte iki düğüm = süreksizlik (Kennett ve Engdahl 1991, yuvarlanmış)
const EARTH=[[0,5.80,3.36],[20,5.80,3.36],[20,6.50,3.75],[35,6.50,3.75],[35,8.04,4.47],[210,8.30,4.52],[410,9.03,4.87],[410,9.36,5.07],[660,10.20,5.60],[660,10.79,5.95],[760,11.07,6.22],[1500,12.20,6.62],[2000,12.76,6.88],[2500,13.27,7.10],[2740,13.61,7.26],[2889,13.69,7.30],[2889,8.01,0],[3500,8.95,0],[4500,9.95,0],[5154,10.26,0],[5154,11.09,3.50],[6371,11.26,3.67]];
function vAt(d,ph,below){// below: süreksizlikte alt değeri seç
 const k=ph==='P'?1:2;for(let i=0;i<EARTH.length-1;i++){const a=EARTH[i],b=EARTH[i+1];if(d>=a[0]&&d<=b[0]&&b[0]>a[0]){if(d===a[0]&&!below&&i>0&&EARTH[i-1][0]===d)return EARTH[i-1][k];if(d===b[0]&&below&&EARTH[i+2]&&EARTH[i+2][0]===d)return EARTH[i+2][k];return a[k]+(b[k]-a[k])*(d-a[0])/(b[0]-a[0]);}}return EARTH[EARTH.length-1][k];}
// ince kabuklar: her biri sabit hızlı. Işın kabukta düz çizgidir; r·sin i / v = p sabit.
const SHELL=(()=>{const dz=5,sh=[];for(let d=0;d<RE;d+=dz){const d2=Math.min(RE,d+dz);sh.push({r2:RE-d,r1:RE-d2,P:vAt((d+d2)/2,'P'),S:vAt((d+d2)/2,'S')});}return sh;})();
// tek ışın: yüzeyden (derinlik h) p (km⁻¹·s... burada p = r sin i / v, s) ile aşağı. S çekirdeğe giremez.
function ray(p,ph,h=0,path=false){if(p<=0){if(ph==='S')return{D:NaN,T:NaN,bottom:RCMB,blocked:true};let T=0;for(let k=0;k<SHELL.length;k++)T+=(SHELL[k].r2-SHELL[k].r1)/SHELL[k].P*(k>=Math.floor(h/5)?2:1);return{D:180,T,bottom:0,path:path?[[0,RE],[0,0],[Math.PI,RE]]:undefined};}let D=0,T=0,i0=Math.floor(h/5);const pts=path?[]:null;let th=0;
 const seg=(r_a,r_b,v)=>{const b=p*v;const sa=Math.sqrt(Math.max(0,r_a*r_a-b*b)),sb=Math.sqrt(Math.max(0,r_b*r_b-b*b));return{s:Math.abs(sa-sb),ph:Math.abs(Math.acos(Math.min(1,b/r_a))-Math.acos(Math.min(1,b/r_b)))};};
 let turned=false,bottom=RE,blocked=false;const down=[];
 for(let k=0;k<SHELL.length;k++){const sh=SHELL[k],v=sh[ph];if(!(v>0)){blocked=true;bottom=sh.r2;break;}const b=p*v;if(b>=sh.r2){turned=true;bottom=sh.r2;break;}
  if(b>=sh.r1){const q=seg(sh.r2,b,v);down.push([k,q.s,q.ph,v]);turned=true;bottom=b;break;}const q=seg(sh.r2,sh.r1,v);down.push([k,q.s,q.ph,v]);}
 if(blocked||!turned)return{D:NaN,T:NaN,bottom,blocked:true};
 for(const[k,s,phi,v]of down){const m=(k>=i0?1:0)+1;D+=phi*m;T+=s/v*m;}
 if(path){const P=[];let a=0;const lst=down.slice();// yüzeyden inen yol (h=0 varsay), sonra simetrik çıkış
  P.push([0,RE]);for(const[k,s,phi]of lst){a+=phi;P.push([a,SHELL[k].r1===undefined?RE:Math.max(SHELL[k].r1,bottom)]);}const n=P.length;for(let i=n-2;i>=0;i--)P.push([2*a-P[i][0],P[i][1]]);return{D:D/DEG2,T,bottom,path:P};}
 return{D:D/DEG2,T,bottom};}
const DEG2=Math.PI/180;
function ttCurve(ph,h=0,n=600){const v0=SHELL[Math.floor(h/5)][ph],pmax=(RE-h)/v0*0.9999;const out=[];for(let i=1;i<=n;i++){const p=pmax*i/n;const r=ray(p,ph,h);if(isFinite(r.D))out.push([r.D,r.T,p,r.bottom]);}return out;}
function ttAt(ph,deg,h=0){// ilk varış (en küçük T) verilen uzaklıkta; doğrusal ara değer
 const c=ttCurve(ph,h,1500);let best=Infinity;for(let i=1;i<c.length;i++){const a=c[i-1],b=c[i];if((a[0]-deg)*(b[0]-deg)<=0&&Math.abs(b[0]-a[0])<5){const f=(deg-a[0])/(b[0]-a[0]||1);best=Math.min(best,a[1]+f*(b[1]-a[1]));}}return best;}
function shadow(ph,h=0){// manto dalının en büyük uzaklığı; dış çekirdekte dönen (PKP) ve iç çekirdeğe giren (PKIKP) dalların en küçük uzaklığı
 const c=ttCurve(ph,h,3000);let mMax=0,cMin=180,iMin=180;for(const[D,,,bot]of c){if(bot>RCMB+1)mMax=Math.max(mMax,D);else if(bot>RICB+1)cMin=Math.min(cMin,D);else iMin=Math.min(iMin,D);}return{mMax,cMin,iMin};}
// ---------- testler ----------
function runTests(){const rows=[],T=(n,c,q,r,e,ok)=>rows.push([n,c,q,r,e,ok?'geçti':'kaldı']);const f=(v,d)=>(Math.round(v*10**d)/10**d).toFixed(d).replace('.',',').replace('-','−');
 const v=speeds(6,Math.sqrt(3));
 T('S−P kuralı','vP = 6 km/s, vS = vP/√3','km / s (S−P)',f(spK(v),2),'≈ 8 (USGS: “5 mil/s”)',Math.abs(spK(v)-8.2)<0.1);
 const a=arrivals([0,0],10,[100,0],v);T('Varış süresi','100 km uzak, 10 km derin','P / S (s)',f(a.tP,2)+' / '+f(a.tS,2),f(Math.hypot(100,10)/6,2)+' / '+f(Math.hypot(100,10)/v.vs,2),Math.abs(a.tP-Math.hypot(100,10)/6)<1e-9);
 for(const k of['izmit','pazarcik']){const s=SCN[k],P=proj(s),ep=[P.x(s.ep),P.y(s.ep)],st=s.st.map(q=>[P.x([q[1],q[2]]),P.y([q[1],q[2]])]);
  const d=st.map(q=>{const A=arrivals(ep,s.h,q,v);return epiDist(A.tS-A.tP,s.h,v);});const L=locate(st,d,[P.X0,P.X1,P.Y0,P.Y1]);const er=Math.hypot(L.x-ep[0],L.y-ep[1]);
  T('Merkez üssü (kusursuz okuma)',s.n,'hata (km)',f(er,2),'0',er<0.05);
  const rnd=mulberry(7);let e=0;const N=150;for(let i=0;i<N;i++){const dn=st.map(q=>{const A=arrivals(ep,s.h,q,v);return epiDist(A.tS-A.tP+0.3*gauss(rnd),s.h,v);});const Ln=locate(st,dn,[P.X0,P.X1,P.Y0,P.Y1]);e+=Math.hypot(Ln.x-ep[0],Ln.y-ep[1])**2;}
  const rm=Math.sqrt(e/N);T('Merkez üssü (0,3 s okuma hatası)',s.n+', '+N+' deneme','ortalama hata (km)',f(rm,1),'birkaç km (tek istasyonda ≈ '+f(0.3*spK(v),1)+')',rm>0.5&&rm<8);}
 const mI=Mw(moment(145,20,3)),mP=Mw(moment(350,18,4));
 T('Moment büyüklüğü','İzmit: L 145 km, W 20 km, D 3 m','Mw',f(mI,2),'7,4–7,6 (USGS)',mI>7.35&&mI<7.65);
 T('Moment büyüklüğü','Pazarcık: L 350 km, W 18 km, D 4 m','Mw',f(mP,2),'7,8 (USGS)',Math.abs(mP-7.8)<0.1);
 T('Enerji oranı','Mw 6 → 7 / 6 → 8','kat',f(energy(7)/energy(6),1)+' / '+f(energy(8)/energy(6),0),'31,6 / 1000',Math.abs(energy(8)/energy(6)-1000)<1e-6);
 const hM=(Math.log10(15e3*TNT)-4.8)/1.5;T('Hiroşima eşdeğeri','15 kt TNT = 6,3·10¹³ J','Mw',f(hM,2),'≈ 6',Math.abs(hM-6)<0.15);
 T('Kırık uzunluğu (Wells–Coppersmith)','Mw 7,6 / 7,8','km',f(WC.srl(7.6),0)+' / '+f(WC.srl(7.8),0),'≈ 145 (İzmit) / 310–370 (Pazarcık) gözlem',WC.srl(7.6)>80&&WC.srl(7.6)<200&&WC.srl(7.8)>100);
 let bw=0;for(const b of[0.8,1.0,1.2]){const c=grCatalog(5000,b,3,11+b*10);bw=Math.max(bw,Math.abs(akiB(c,3)-b)/b);}T('Gutenberg–Richter b','5000 olay, Mc = 3, b = 0,8 / 1 / 1,2','Aki tahmininin en büyük bağıl hatası',f(bw*100,1)+' %','&lt; %5 (kuramsal 1/√5000 = %1,4)',bw<0.05);
 let num=0;const p=1.08,cc=0.05,steps=200000;for(let i=0;i<steps;i++){const t=7*(i+0.5)/steps;num+=(t+cc)**-p*7/steps;}
 T('Omori integrali','p = 1,08, c = 0,05 gün, 0–7 gün','sayısal / analitik',f(num,3)+' / '+f(omoriN(0,7,p,cc),3),'eşit',Math.abs(num/omoriN(0,7,p,cc)-1)<1e-3);
 // yeni testler
 const iP=[[30,ttAt('P',30)],[60,ttAt('P',60)],[90,ttAt('P',90)]],ref={30:371.9,60:603.9,90:779.4};let wP=0;for(const[d,t]of iP)wP=Math.max(wP,Math.abs(t/ref[d]-1));
 T('Küresel P varışı','yüzey kaynağı, 30° / 60° / 90°','s',iP.map(x=>f(x[1],0)).join(' / '),'372 / 604 / 779 (iasp91 tablosu)',wP<0.02);
 const iS=ttAt('S',60);T('Küresel S varışı','yüzey kaynağı, 60°','s',f(iS,0),'≈ 1091 (iasp91)',Math.abs(iS/1091-1)<0.025);
 const sh=shadow('P');T('P gölge bölgesi','manto P’sinin sonu / dış çekirdek PKP’sinin başı','derece',f(sh.mMax,1)+' / '+f(sh.cMin,1),'≈ 98–100 / ≈ 143–145 (gözlem)',sh.mMax>95&&sh.mMax<103&&sh.cMin>138&&sh.cMin<150);
 T('Lehmann’ın dalgası','iç çekirdekten geçen PKIKP','ilk görüldüğü uzaklık',f(sh.iMin,1)+'°','gölge bölgesinin içinde (≈ 110°’den sonra zayıf varış; Lehmann 1936)',sh.iMin>100&&sh.iMin<sh.cMin);
 const cS=ttCurve('S',0,2000),minB=Math.min(...cS.map(x=>x[3])),maxD=Math.max(...cS.map(x=>x[0]));T('S gölge bölgesi','sıvı dış çekirdek','S ışınlarının en derin noktası / en uzak varış',f(RE-minB,0)+' km / '+f(maxD,1)+'°','≤ 2889 km (çekirdeğe giremez) / ≈ 100°’den sonra doğrudan S yok',RE-minB<=2889.5&&maxD<105);
 const r1=ray(0.0,'P');T('Merkezden geçen ışın','p = 0 (düşey)','uzaklık / süre',f(r1.D,1)+'° / '+f(r1.T/60,1)+' dk','180° / ≈ 20 dk (PKIKP, iasp91 ≈ 1212 s)',Math.abs(r1.D-180)<1e-6&&Math.abs(r1.T/1212-1)<0.02);
 T('Bina rezonansı','ζ = %5, ω = ωₙ','kararlı durum büyütmesi',f(amp1(1,0.05),2),'1/(2ζ) = 10',Math.abs(amp1(1,0.05)-10)<1e-9);
 {const dt=0.005,Tn=0.5,w=2*Math.PI/Tn,N=Math.round(60/dt),ag=new Float64Array(N);for(let i=0;i<N;i++)ag[i]=Math.sin(w*i*dt);const rr=sdof(ag,dt,Tn,0.05);
  T('Newmark çözümü = analitik','sinüs yer hareketi, rezonansta, 60 s','en büyük yer değiştirme × ωₙ²',f(rr.sd*w*w,2),'10 (kararlı durum)',Math.abs(rr.sd*w*w-10)<0.2);}
 {const fa=brunefc(5),fb=brunefc(7);T('Brune köşe frekansı','Δσ = 30 bar, β = 3,5 km/s, M 5 / M 7','Hz',f(fa,2)+' / '+f(fb,3),'oran 10 (M0 100³ kat) ',Math.abs(fa/fb-10)<1e-9&&fa>0.5&&fa<2);}
 {const s={vs:200,H:50,I:4};let best=0,bf=0;for(let q=1;q<2000;q++){const fq=q*0.005,A=siteAmp(fq,s);if(A>best){best=A;bf=fq;}}
  T('Zemin rezonansı','50 m yumuşak tabaka, vs = 200 m/s, empedans 4','tepe frekansı / büyütme',f(bf,2)+' Hz / '+f(best,2),'vs/4H = 1 Hz / ≈ 4 (sönümle biraz az)',Math.abs(bf-1)<0.03&&best>3&&best<4.01);}
 {const br=blindR(10,v,4);const ww=warnTime([0,0],10,[[0,0]],[br,0],v,4);T('Erken uyarı kör bölgesi','istasyon merkez üssünde, h = 10 km, işlem 4 s','kör bölge yarıçapı',f(br,1)+' km (uyarı süresi orada '+f(Math.abs(ww),3)+' s)','analitik: √((vS(h/vP + 4))² − h²)',Math.abs(ww)<1e-9);}
 {const m1=MMI(7,10,10),m2=MMI(7,100,10);T('Şiddet azalımı','M 7, 10 km ve 100 km','MMI',f(m1,1)+' → '+f(m2,1),'10 kat uzakta ≈ 3 derece az',Math.abs((m1-m2)-3.19*Math.log10(Math.hypot(100,10)/Math.hypot(10,10)))<1e-9);}
 return rows;}
if(typeof module!=='undefined')module.exports={SCN,proj,speeds,spK,arrivals,epiDist,locate,seis,wavelet,moment,Mw,M0of,energy,TNT,WC,grCatalog,akiB,omoriN,rjCount,RJ,BATH,mulberry,gauss,runTests,MU,ray,ttCurve,ttAt,shadow,SHELL,accel,respSpec,sdof,brunefc,siteAmp,MMI,warnTime,blindR};
/*CORE-END*/
