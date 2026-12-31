/*CORE-START*/
// ===== Özel görelilik çekirdeği. Birimler: c = 1 (aksi belirtilmedikçe) =====
const C_SI=299792458,G_SI=6.67430e-11,YR_S=365.25*86400,LY_M=C_SI*YR_S,GEARTH=9.80665,GM_E=3.986004418e14,R_E=6.371e6;
const G_LY=GEARTH*YR_S*YR_S/LY_M; // 1 g, ışık yılı / yıl² biriminde ≈ 1,032
const gam=b=>1/Math.sqrt(1-b*b),rap=b=>Math.atanh(b),bOf=eta=>Math.tanh(eta);
// Lorentz dönüşümü: S'nin S'e göre hızı b; olay [t,x] → [t',x']
const boost=(ev,b)=>{const g=gam(b);return[g*(ev[0]-b*ev[1]),g*(ev[1]-b*ev[0])];};
const interval=(a,b)=>{const dt=b[0]-a[0],dx=b[1]-a[1];return dt*dt-dx*dx;}; // > 0 zaman benzeri
const addV=(u,v)=>(u+v)/(1+u*v);
// Doppler çarpanı: kaynak gözlemciye göre b hızıyla, gözlemcinin çerçevesinde hareket yönüyle θ açısı yapan doğrultuda
const dopplerD=(b,th)=>1/(gam(b)*(1-b*Math.cos(th)));
const dopL=b=>Math.sqrt((1+b)/(1-b)); // yaklaşan kaynak
// Sapınma (aberasyon): durgun çerçevede hareket yönüyle θ açısındaki yıldız, hareketli gözlemciye θ' de görünür
const aberr=(th,b)=>Math.acos((Math.cos(th)+b)/(1+b*Math.cos(th)));
// Görünür ışıktan hızlı hareket (jet): β_görünür = β sin θ / (1 − β cos θ)
const betaApp=(b,th)=>b*Math.sin(th)/(1-b*Math.cos(th));
// Sabit öz ivmeli hareket (a, c = 1): öz zaman τ'da konum ve zaman (başlangıç: dinginlikte)
const hyper=(a,tau)=>[Math.sinh(a*tau)/a,(Math.cosh(a*tau)-1)/a];
// Yolculuk planı: d uzaklığa a ivmesiyle, en çok bmax hızına kadar; dönüşlü ya da tek yön (frende durur)
// Döner: aşamalar [{tip,dtau,dt,dx,b0,b1}], toplam öz zaman ve koordinat zamanı
function tripPlan(d,a,bmax,ret){const etaM=bmax>=1?Infinity:rap(bmax),xAcc=(Math.cosh(etaM)-1)/a;let ph=[];
 if(2*xAcc>=d){const eta=Math.acosh(1+a*d/2);const tA=Math.sinh(eta)/a,tauA=eta/a;ph=[{tip:'hızlanma',dtau:tauA,dt:tA,dx:d/2,e0:0,e1:eta},{tip:'yavaşlama',dtau:tauA,dt:tA,dx:d/2,e0:eta,e1:0}];}
 else{const tA=Math.sinh(etaM)/a,tauA=etaM/a,dc=d-2*xAcc,bm=bOf(etaM);ph=[{tip:'hızlanma',dtau:tauA,dt:tA,dx:xAcc,e0:0,e1:etaM},{tip:'serbest',dtau:dc/bm/gam(bm),dt:dc/bm,dx:dc,e0:etaM,e1:etaM},{tip:'yavaşlama',dtau:tauA,dt:tA,dx:xAcc,e0:etaM,e1:0}];}
 if(ret)ph=ph.concat(ph.map(p=>Object.assign({},p,{dx:-p.dx,e0:-p.e0,e1:-p.e1})));
 let T=0,Tau=0,X=0;for(const p of ph){p.t0=T;p.tau0=Tau;p.x0=X;T+=p.dt;Tau+=p.dtau;X+=p.dx;}return{ph,T,Tau,a,etaMax:Math.max(...ph.map(p=>Math.abs(p.e1)))};}
// Planın öz zamanda konumu: [t,x,b]
function tripAt(pl,tau){const ph=pl.ph,a=pl.a;let p=ph[ph.length-1];for(const q of ph)if(tau<=q.tau0+q.dtau){p=q;break;}const s=Math.max(0,Math.min(p.dtau,tau-p.tau0));
 if(p.e0===p.e1){const b=bOf(p.e0);return[p.t0+s*gam(b),p.x0+s*gam(b)*b,b];}
 const sg=Math.sign(p.e1-p.e0),e=p.e0+sg*a*s;return[p.t0+(Math.sinh(e)-Math.sinh(p.e0))/(sg*a),p.x0+(Math.cosh(e)-Math.cosh(p.e0))/(sg*a),bOf(e)];}
// Saydığımız sinyaller: Dünya her yıl bir sinyal yollar; yolcu öz zamanında kaç tane alır (ve tersi)
function signals(pl,n=4000){const out=[],back=[];// Dünya → gemi: t_e = t − |x| (gemi uzaklaşırken ve dönerken x>0 bölgesinde)
 for(let k=0;k<=n;k++){const tau=k/n*pl.Tau,[t,x]=tripAt(pl,tau);out.push([tau,t-Math.abs(x)]);back.push([tau,t+Math.abs(x)]);}return{out,back};}
// Fotonlu roket: her hızlanma ya da yavaşlama Δη kadar hızlılık değiştirir, kütle oranı e^{Δη}
const photonRatio=pl=>Math.exp(pl.ph.reduce((s,p)=>s+Math.abs(p.e1-p.e0),0));
// Enerji ve momentum (MeV, c = 1)
const PART={e:['Elektron',0.51099895,Infinity],mu:['Müon',105.6583755,2.1969811e-6],pi:['Pion (π±)',139.57039,2.6033e-8],p:['Proton',938.27208816,Infinity],a:['Alfa',3727.3794066,Infinity]};
const fromKE=(K,m)=>{const g=1+K/m,b=Math.sqrt(1-1/(g*g));return{g,b,E:g*m,p:g*m*b,om:1/(g*g*(1+b))};}; // om = 1 − β (sayısal olarak güvenli)
const sqrtsFixed=(E,m,M)=>Math.sqrt(m*m+M*M+2*E*M); // E: gelen parçacığın toplam enerjisi, M: hedef
const sqrtsColl=(E1,E2,m1,m2)=>{const p1=Math.sqrt(E1*E1-m1*m1),p2=Math.sqrt(E2*E2-m2*m2);return Math.sqrt((E1+E2)**2-(p1-p2)**2);};
// Müon hayatta kalma: h yüksekliği b hızıyla (SI)
const survive=(h,b,tau0,rel=true)=>Math.exp(-h/(b*C_SI)/((rel?gam(b):1)*tau0));
// Uydu saatleri (SI): dairesel yörüngede günlük kayma (s/gün), özel görelilik ve kütleçekim katkısı ayrı
function clockRates(r){const v=Math.sqrt(GM_E/r),sr=-v*v/(2*C_SI*C_SI),grav=GM_E/(C_SI*C_SI)*(1/R_E-1/r);// yeryüzünün dönmesi ihmal
 return{v,sr:sr*86400,gr:grav*86400,net:(sr+grav)*86400};}
// Kara cisim rengi: Planck × CIE renk eşleme (Wyman, Sloan, Shirley 2013 çok terimli Gauss yaklaşımı) → doğrusal sRGB
function cie(l){const g=(x,m,s1,s2)=>{const t=(x-m)/(x<m?s1:s2);return Math.exp(-0.5*t*t);};
 return[1.056*g(l,599.8,37.9,31)+0.362*g(l,442,16,26.7)-0.065*g(l,501.1,20.4,26.2),0.821*g(l,568.8,46.9,40.5)+0.286*g(l,530.9,16.3,31.1),1.217*g(l,437,11.8,36)+0.681*g(l,459,26,13.8)];}
const planck=(l,T)=>{const lm=l*1e-9;return 1/(lm**5*(Math.exp(0.0143877735/(lm*T))-1));};
function bbXYZ(T){let X=0,Y=0,Z=0;for(let l=380;l<=780;l+=5){const p=planck(l,T),c=cie(l);X+=p*c[0];Y+=p*c[1];Z+=p*c[2];}return[X,Y,Z];}
function bbRGB(T){const[X,Y,Z]=bbXYZ(T);const r=3.2406*X-1.5372*Y-0.4986*Z,g=-0.9689*X+1.8758*Y+0.0415*Z,b=0.0557*X-0.204*Y+1.057*Z;const m=Math.max(r,g,b);return[Math.max(0,r/m),Math.max(0,g/m),Math.max(0,b/m)];}
const bbY=T=>bbXYZ(T)[1];
function rng(seed){let a=0x9e3779b9,b=0x243f6a88,c=0xb7e15162,d=(seed>>>0)||1;const f=()=>{a>>>=0;b>>>=0;c>>>=0;d>>>=0;let t=(a+b)|0;a=b^(b>>>9);b=(c+(c<<3))|0;c=(c<<21)|(c>>>11);d=(d+1)|0;t=(t+d)|0;c=(c+t)|0;return(t>>>0)/4294967296;};for(let i=0;i<12;i++)f();return f;}
// Kütleli cismin hızı u (S'de) olan dünya çizgisinin S' (hızı b) çerçevesinde görünüşü
const vIn=(u,b)=>(u-b)/(1-u*b);
// Uzaklıklar (ışık yılı)
const DEST=[['Proxima Centauri',4.2465],['Barnard’ın yıldızı',5.963],['Sirius',8.60],['Vega',25.04],['TRAPPIST-1',40.66],['Pleiades',444],['Samanyolu’nun merkezi',26670],['Andromeda gökadası',2.537e6]];
function runTests(){const rows=[],P=(n,c,q,r,e,ok)=>rows.push([n,c,q,r,e,ok?'geçti':'kaldı']);const f=(v,d=3)=>(Math.round(v*10**d)/10**d).toString().replace('.',',').replace('-','−');
 const ex=v=>{if(v===0)return'0';const e=Math.floor(Math.log10(Math.abs(v)));return f(v/10**e,2)+'e'+(e<0?'−':'')+Math.abs(e);};const R=rng(7);
 // 1 aralık değişmezliği
 let w=0;for(let k=0;k<2000;k++){const a=[R()*20-10,R()*20-10],b2=[R()*20-10,R()*20-10],v=R()*1.98-0.99;const s0=interval(a,b2),s1=interval(boost(a,v),boost(b2,v));w=Math.max(w,Math.abs(s1-s0)/(Math.abs(s0)+1));}
 P('Aralık değişmezliği','2000 rastgele olay çifti, |β| < 0,99','(Δt)² − (Δx)² farkı (göreli)',ex(w||1e-17),'< 10⁻¹²',w<1e-12);
 // 2 dönüşümlerin bileşimi = hızların göreli toplamı
 w=0;for(let k=0;k<500;k++){const u=R()*1.9-0.95,v=R()*1.9-0.95,e=[R()*10,R()*10];const a=boost(boost(e,u),v),b2=boost(e,addV(u,v));w=Math.max(w,Math.hypot(a[0]-b2[0],a[1]-b2[1]));}
 P('İki dönüşümün bileşimi','β₁ ardından β₂ dönüşümü, β = (β₁ + β₂)/(1 + β₁β₂) ile tek dönüşüm','en büyük fark',ex(w||1e-17),'< 10⁻¹⁰',w<1e-10);
 // 3 gamma değerleri ve hızlılık toplanırlığı
 const g6=gam(0.6),g8=gam(0.8),hh=addV(0.5,0.5),hc=addV(0.9,1);P('γ ve hızların toplanması','β = 0,6 ve 0,8; 0,5c + 0,5c; 0,9c + c','γ · γ · toplam · toplam',f(g6,4)+' · '+f(g8,4)+' · '+f(hh,4)+' · '+f(hc,4),'1,25 · 1,6667 · 0,8 · 1',Math.abs(g6-1.25)<1e-12&&Math.abs(g8-5/3)<1e-12&&Math.abs(hh-0.8)<1e-12&&Math.abs(hc-1)<1e-12);
 // 4 eşzamanlılık: uzay benzeri olayların sırası, kritik hız Δt/Δx'te değişir
 const A=[0,0],B=[1,3],bc=1/3;const ok4=Math.sign(boost(B,bc-1e-6)[0]-boost(A,bc-1e-6)[0])>0&&Math.abs(boost(B,bc)[0]-boost(A,bc)[0])<1e-12&&boost(B,bc+0.01)[0]<0;
 P('Eşzamanlılığın göreliliği','A = (0, 0), B = (1, 3): uzay benzeri','B’nin A’ya göre zamanı: β = 0,33 · 1/3 · 0,34',f(boost(B,bc-0.01)[0],4)+' · '+f(boost(B,bc)[0],4)+' · '+f(boost(B,bc+0.01)[0],4),'+ · 0 · − (sıra β = Δt/Δx’te değişir)',ok4);
 // 5 Doppler: boyuna, enine ve sapınma ile katı açının korunumu
 const dl=dopplerD(0.6,0),dt=dopplerD(0.6,Math.PI/2),dl2=dopL(0.6);let fw=0;const N5=200000;for(let k=0;k<N5;k++){const c=2*R()-1;if(Math.cos(aberr(Math.acos(c),0.9))>0)fw++;}
 const fwT=(1+0.9)/2; // ileri yarıküreye düşen kesir: cosθ' > 0 ⇔ cosθ > −β
 P('Doppler ve sapınma','β = 0,6; β = 0,9’da 200 000 rastgele yıldız','yaklaşan D · enine D · ileri yarıküredeki yıldız kesri',f(dl,4)+' · '+f(dt,4)+' · '+f(fw/N5,4),'2 · 1/γ = 0,8 · (1 + β)/2 = 0,95',Math.abs(dl-2)<1e-12&&Math.abs(dl2-2)<1e-12&&Math.abs(dt-0.8)<1e-12&&Math.abs(fw/N5-fwT)<0.003);
 // 6 Sabit ivme: x² − t² sabit, öz ivme sabit (sayısal türevle)
 const a6=G_LY;let w6=0,w6b=0;for(let k=1;k<50;k++){const tau=k*0.1,[t,x]=hyper(a6,tau);w6=Math.max(w6,Math.abs((x+1/a6)**2-t*t-1/(a6*a6))*a6*a6);
  const h=1e-2,u=[-2,-1,0,1,2].map(s=>hyper(a6,tau+s*h)),d2=i=>(-u[0][i]+16*u[1][i]-30*u[2][i]+16*u[3][i]-u[4][i])/(12*h*h),A0=d2(0),A1=d2(1);w6b=Math.max(w6b,Math.abs(Math.sqrt(A1*A1-A0*A0)-a6)/a6);}
 P('Sabit öz ivmeli hareket','a = 1 g, τ = 0,1 … 4,9 yıl','hiperbol sapması · öz ivme sapması',ex(w6||1e-17)+' · '+ex(w6b),'< 10⁻⁹ · < 10⁻⁵',w6<1e-9&&w6b<1e-5);
 // 7 Yolculuk: 1 g ile Andromeda ve Proxima, analitik formülle
 const pA=tripPlan(2.537e6,G_LY,1,false),anA=2/G_LY*Math.acosh(1+G_LY*2.537e6/2);const pP=tripPlan(4.2465,G_LY,1,true);
 let wt=0;{const n=20000;let tau=0,s=0;for(let k=0;k<n;k++){const t1=pP.Tau*k/n,t2=pP.Tau*(k+1)/n,a=tripAt(pP,t1),b2=tripAt(pP,t2);s+=Math.sqrt(Math.max(0,(b2[0]-a[0])**2-(b2[1]-a[1])**2));}wt=Math.abs(s-pP.Tau);}
 P('1 g ile yıldızlararası yolculuk','Andromeda (2,537 milyon ışık yılı, tek yön); Proxima gidiş-dönüş','gemi zamanı Andromeda (yıl) · Proxima (yıl) · Dünya zamanı (yıl) · dünya çizgisi boyunca ∫dτ hatası',f(pA.Tau,2)+' · '+f(pP.Tau,2)+' · '+f(pP.T,2)+' · '+ex(wt||1e-17),'(2c/a) arcosh(1 + ad/2c²) = '+f(anA,2)+' · 7,08 · 11,75 · < 10⁻⁶',Math.abs(pA.Tau-anA)<1e-9&&Math.abs(pP.Tau-4/G_LY*Math.acosh(1+G_LY*4.2465/2))<1e-9&&Math.abs(pP.T-4/G_LY*Math.sinh(Math.acosh(1+G_LY*4.2465/2)))<1e-9&&wt<1e-6);
 // 8 İkiz: 0,8c ile 4 ışık yılı (sabit hız sınırına yakın ivme)
 const pT=tripPlan(4,1e4,0.8,true);const sg=signals(pT,40000);const recv=sg.out[sg.out.length-1][1];
 P('İkiz paradoksu (0,8c, 4 ışık yılı)','çok büyük ivme, en çok 0,8c; Dünya yılda bir sinyal yollar','Dünya zamanı · gezgin zamanı · gezginin aldığı Dünya sinyali',f(pT.T,3)+' · '+f(pT.Tau,3)+' · '+f(recv,3),'10 · 6 · 10',Math.abs(pT.T-10)<0.01&&Math.abs(pT.Tau-6)<0.01&&Math.abs(recv-10)<0.01);
 // 9 CERN müon depolama halkası (Bailey ve ark. 1977)
 const t9=64.419/29.33,t9m=64.368/29.33;P('CERN müon halkası (1977)','γ = 29,33; ölçülen ömür μ⁺ 64,419 µs, μ⁻ 64,368 µs','öz ömür τ = τ_lab/γ (µs)',f(t9,4)+' · '+f(t9m,4),'2,1970 (durgun müon)',Math.abs(t9-2.19698)<0.003&&Math.abs(t9m-2.19698)<0.004);
 // 10 Müonlar ve atmosfer
 const b10=0.995,s10=survive(1917,b10,2.1969811e-6),c10=survive(1917,b10,2.1969811e-6,false);
 P('Müonun 1917 m’lik yolculuğu','β = 0,995 (Frisch ve Smith 1963 düzeni: Washington Dağı – deniz düzeyi)','hayatta kalma: görelilikle · görelilik olmadan',f(s10,3)+' · '+f(c10,3),'e^(−6,43 µs / (10,0 · 2,197 µs)) = 0,747 · e^(−6,43/2,197) = 0,054',Math.abs(s10-0.747)<0.002&&Math.abs(c10-0.054)<0.003);
 // 11 GPS saatleri
 const cr=clockRates(26561.75e3);P('GPS saatleri','yörünge yarıçapı 26 562 km','özel görelilik · kütleçekim · net (µs/gün)',f(cr.sr*1e6,2)+' · '+f(cr.gr*1e6,2)+' · '+f(cr.net*1e6,2),'≈ −7,2 · ≈ +45,7 · ≈ +38,5',Math.abs(cr.sr*1e6+7.2)<0.1&&Math.abs(cr.gr*1e6-45.7)<0.2&&Math.abs(cr.net*1e6-38.5)<0.3);
 // 12 Net saat kayması sıfırı: r = 1,5 R_E
 let lo=R_E*1.01,hi=R_E*10;for(let k=0;k<100;k++){const m=(lo+hi)/2;if(clockRates(m).net<0)lo=m;else hi=m;}
 P('Saat kaymasının sıfır olduğu yörünge','kütleçekim ve hız etkisinin dengesi','r / R_E',f(lo/R_E,4),'1,5 (analitik)',Math.abs(lo/R_E-1.5)<1e-4);
 // 13 Enerji: dört-momentum değişmezi
 const el=fromKE(1,PART.e[1]);let w13=0;for(const v of[0.3,-0.7,0.99]){const g=gam(v),E2=g*(el.E-v*el.p),p2=g*(el.p-v*el.E);w13=Math.max(w13,Math.abs(Math.sqrt(E2*E2-p2*p2)-PART.e[1]));}
 P('Enerji ve momentum','1 MeV kinetik enerjili elektron; farklı çerçeveler','β · E² − p² değişmezinden kütle sapması (MeV)',f(el.b,4)+' · '+ex(w13||1e-17),'0,9411 · < 10⁻¹²',Math.abs(el.b-0.94108)<1e-4&&w13<1e-12);
 // 14 Çarpıştırıcı ve sabit hedef
 const Ep=6800e3+938.272,sF=sqrtsFixed(Ep,938.272,938.272)/1e3,sC=sqrtsColl(Ep,Ep,938.272,938.272)/1e6;
 P('Çarpıştırıcı mı, sabit hedef mi','6,8 TeV kinetik enerjili proton','√s: duran protona çarparsa (GeV) · iki demet çarpışırsa (TeV)',f(sF,1)+' · '+f(sC,3),'≈ 113 · 13,6',Math.abs(sF-113)<1&&Math.abs(sC-13.6019)<0.001);
 // 15 Fresnel sürüklenmesi (Fizeau deneyi)
 const n=1.333,u=addV(1/n,7/C_SI),fr=(u-1/n)/(7/C_SI);P('Akan suda ışık (Fizeau)','n = 1,333, su hızı 7 m/s; ışığın hızlarının göreli toplamı','sürüklenme katsayısı',f(fr,4),'1 − 1/n² = 0,4372 (Michelson ve Morley 1886: 0,434 ± 0,02)',Math.abs(fr-(1-1/n/n))<1e-5);
 // 16 Kara cisim rengi ve Doppler: T' = D T
 const rS=bbRGB(5772),rR=bbRGB(3000),rB=bbRGB(20000);P('Kara cisim renkleri','Güneş (5772 K), 3000 K, 20 000 K','sRGB (kırmızı/mavi oranı)',f(rS[0]/rS[2],2)+' · '+f(rR[0]/rR[2],2)+' · '+f(rB[0]/rB[2],2),'≈ 1 (beyazımsı) · ≫ 1 (turuncu) · < 1 (mavimsi)',rS[0]/rS[2]>0.9&&rS[0]/rS[2]<1.6&&rR[0]/rR[2]>2.5&&rB[0]/rB[2]<0.85);
 // 17 Görünür ışıktan hızlı hareket: en büyük değer βγ, cos θ = β'da
 let mx=0,thm=0;for(let k=1;k<20000;k++){const th=k/20000*Math.PI,v=betaApp(0.99,th);if(v>mx){mx=v;thm=th;}}
 P('Görünür ışıktan hızlı jet','β = 0,99','en büyük görünür hız · açı (°)',f(mx,3)+' · '+f(thm*180/Math.PI,2),'βγ = 7,018 · arccos β = 8,11',Math.abs(mx-0.99*gam(0.99))<1e-3&&Math.abs(Math.cos(thm)-0.99)<1e-3);
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={runTests,gam,boost,interval,addV,dopplerD,aberr,tripPlan,tripAt,signals,fromKE,clockRates,bbRGB,G_LY,PART};
