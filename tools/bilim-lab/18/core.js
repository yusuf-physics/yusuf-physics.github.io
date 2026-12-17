/*CORE-START*/
// ---------- Bilim Lab 18 · Kayaç döngüsü ve mineraller: çekirdek ----------
const GR=9.81,RHO_C=2800,RHO_M=3300,Z_MOHO=35,KAPPA=1e-6,SYR=3.15576e7;
// ---- litostatik basınç: P = ∫ρ g dz (kbar; z km). Kabuk 2800, manto 3300 kg/m³ ----
function pressure(z,zm){zm=zm??Z_MOHO;z=Math.max(0,z);const zc=Math.min(z,zm),zl=Math.max(0,z-zm);return(RHO_C*GR*zc*1e3+RHO_M*GR*zl*1e3)/1e8;}
function depthOf(P,zm){zm=zm??Z_MOHO;const Pm=pressure(zm,zm);return P<=Pm?P*1e8/(RHO_C*GR*1e3):zm+(P-Pm)*1e8/(RHO_M*GR*1e3);}
// ---- kararlı iletimle jeoterm, ısı üretimi derinlikle üstel azalır (Turcotte ve Schubert, Geodynamics, 4. bölüm) ----
// T(z) = T0 + qm z / k + A0 hr² / k (1 − e^{−z/hr}),  qm = q0 − A0 hr
const KCOND=2.5,HR=10,T0S=10;
function geotherm(z,q0,A0){const q=q0*1e-3,A=A0*1e-6,h=HR*1e3,zz=Math.max(0,z)*1e3,qm=Math.max(0,q-A*h);return T0S+qm*zz/KCOND+A*h*h/KCOND*(1-Math.exp(-zz/h));}
// ---- su doygun granit solidusu (P kbar → T °C). 2, 10, 25, 35 kbar: Stern ve Wyllie (1973) / Huang ve Wyllie;
//      1 kbar noktası Tuttle ve Bowen (1958) eğrisinden yaklaşık (kaynaktan kontrol edilmedi) ----
const SOL=[[0.5,760],[1,715],[2,680],[10,620],[25,655],[35,700]];
function solidus(P){const s=SOL;if(P<=s[0][0])return s[0][1];for(let i=1;i<s.length;i++)if(P<=s[i][0]){const[a,b]=[s[i-1],s[i]];return a[1]+(b[1]-a[1])*(P-a[0])/(b[0]-a[0]);}return s[s.length-1][1];}
// ---- metamorfik fasiyesler (T °C, P kbar). Sınırlar: Univ. Houston GEOS 1330 ders notu tablosu (zeolit <250 °C <4 kb;
//      yeşilşist 250–450; amfibolit 450–700; granülit >700 °C; eklojit >10 kb; burada alt sınır 500 °C'de 10 kbar'dan 800 °C'de 13 kbar'a eğimli); mavişist >8 kb ve <500 °C (Evans 1990, Okay 2002 aktarımı).
//      Gerçekte sınırlar eğimli ve geçişlidir; burada dikdörtgenlerle yuvarlanmıştır. ----
const FAC={diyajenez:'diyajenez',zeolit:'zeolit',prehnit:'prehnit–pumpelliit',mavisist:'mavişist',eklojit:'eklojit',hornfels:'hornfels (dokanak)',yesilsist:'yeşilşist',amfibolit:'amfibolit',granulit:'granülit'};
function facies(T,P){if(T<150)return'diyajenez';if(T>=500&&P>=10+0.01*(T-500))return'eklojit';if(P>=8&&T<500)return'mavisist';if(T<250)return P<4?'zeolit':'prehnit';if(P<2&&T>=450)return'hornfels';if(T<450)return'yesilsist';if(T<700)return'amfibolit';return'granulit';}
// ---- Al2SiO5 (andaluzit–kiyanit–sillimanit) üçlü noktası: 530 °C, 4,2 kbar (Bohlen, Montana ve Kerrick 1991).
//      Kiyanit = sillimanit: üçlü noktadan geçen doğru, eğim USGS deneylerine en küçük kareler (600–1000 °C).
//      Andaluzit eğrilerinin eğimleri yaklaşık (kaynaktan kontrol edilmedi). ----
const TP=[530,4.2],KYSIL_DATA=[[600,6.25],[800,9.75],[900,11.55],[1000,14.45]];
const KYSIL_SLOPE=(()=>{let n=0,d=0;for(const[T,P]of KYSIL_DATA){n+=(T-TP[0])*(P-TP[1]);d+=(T-TP[0])**2;}return n/d;})();// kbar/°C
const ANDKY_SLOPE=0.012,ANDSIL_SLOPE=-0.015;
const kySil=T=>TP[1]+KYSIL_SLOPE*(T-TP[0]),andKy=T=>TP[1]+ANDKY_SLOPE*(T-TP[0]),andSil=T=>TP[1]+ANDSIL_SLOPE*(T-TP[0]);
function al2sio5(T,P){if(T<=TP[0])return P>andKy(T)?'kiyanit':'andaluzit';if(P>kySil(T))return'kiyanit';return P>andSil(T)?'sillimanit':'andaluzit';}
// ---- tane çökelme hızı: Stokes ve Ferguson–Church (2004) w = R g D² / (C1 ν + √(0,75 C2 R g D³)) ----
const RHO_W=1000,NU_W=1.0e-6;
function wsStokes(D,rs){return(rs-RHO_W)/RHO_W*GR*D*D/(18*NU_W);}
function wsFC(D,rs,C1,C2){C1=C1??18;C2=C2??1.0;const R=(rs-RHO_W)/RHO_W;return R*GR*D*D/(C1*NU_W+Math.sqrt(0.75*C2*R*GR*D*D*D));}
// ---- magma soğuması ve kristal boyu (bu sayfanın modeli) ----
// Aşırı soğuma ΔT = q t; çekirdeklenme I = I0 ΔT^m (cm⁻³ yıl⁻¹), büyüme hızı G sabit (≈10⁻¹⁰ cm/s, Cashman ve Marsh 1988 mertebesi).
// Avrami: X(t) = (4π/3) G³ ∫ I(τ)(t−τ)³ dτ = c t^(m+4), φ = 1 − e^(−X); kristal sayısı N = ∫ I e^(−X) dt; boy L = N^(−1/3).
// Kapalı çözüm: N = (a/n) c^(−(m+1)/n) Γ((m+1)/n), n = m+4  →  L ∝ q^(−m/(m+4)).
// Kalibrasyon (bu sayfanın seçimi): q = 1 °C/yıl'da L = 1 mm.
const G_CRY=1e-10*SYR;// cm/yıl
function lgam(x){const c=[676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];if(x<0.5)return Math.log(Math.PI/Math.abs(Math.sin(Math.PI*x)))-lgam(1-x);x-=1;let a=0.99999999999980993;const t=x+7.5;for(let i=0;i<8;i++)a+=c[i]/(x+i+1);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a);}
function cryC(q,m,I0){const a=I0*Math.pow(q,m);return{a,c:4*Math.PI/3*Math.pow(G_CRY,3)*a*6*Math.exp(lgam(m+1)-lgam(m+5)),n:m+4};}
function cryNraw(q,m,I0){const{a,c,n}=cryC(q,m,I0);return Math.exp(Math.log(a/n)-(m+1)/n*Math.log(c)+lgam((m+1)/n));}
const I0cache={};
function cryI0(m){const k=m.toFixed(3);if(I0cache[k])return I0cache[k];const N1=cryNraw(1,m,1),Nt=1/Math.pow(0.1,3);return I0cache[k]=Math.pow(Nt/N1,(m+4)/3);}
function crystal(q,m){const I0=cryI0(m),N=cryNraw(q,m,I0),{c,n}=cryC(q,m,I0),t=Math.pow(Math.LN2/c,1/n);return{N,L:Math.pow(N,-1/3),t,dT:q*t};}// L cm, t yıl
// sayısal Avrami (doğrulama için): X ve N'yi doğrudan integralle hesaplar
function crystalNum(q,m,steps){const I0=cryI0(m),tc=crystal(q,m).t,T=tc*6,ns=steps||4000,dt=T/ns;let N=0;const Iv=t=>I0*Math.pow(q*t,m);
 const X=t=>{const k=400,h=t/k;let s=0;for(let i=0;i<k;i++){const u=(i+0.5)*h;s+=Iv(u)*Math.pow(t-u,3);}return 4*Math.PI/3*G_CRY**3*s*h;};
 let phi=0;for(let i=0;i<ns;i++){const t=(i+0.5)*dt,x=X(t);N+=Iv(t)*Math.exp(-x)*dt;}phi=1-Math.exp(-X(T));return{N,L:Math.pow(N,-1/3),phi};}
// soğuma hızı: kalınlığı H (m) olan levha biçimli cisim, iletimle; τ = (H/2)² / κ, q = ΔT / τ
function coolRate(H,dT){dT=dT??200;const tau=(H/2)**2/KAPPA/SYR;return{tau,q:dT/tau};}
// ---- mineraller (Wikipedia mineral bilgi kutuları; Mohs mutlak sertlikleri Wikipedia "Mohs scale") ----
// [ad, formül, Hmin, Hmax, yoğunluk g/cm³, çizgi rengi, çizgi hex, parlaklık, dilinim, örnek rengi, not]
const MIN=[
['Talk','Mg₃Si₄O₁₀(OH)₂',1,1,2.75,'beyaz','#f2f2f0','sedefsi, yağımsı','1 yönde mükemmel','#d9e3d3','Mohs 1'],
['Alçıtaşı (jips)','CaSO₄·2H₂O',1.5,2,2.32,'beyaz','#f2f2f0','camsı, ipeksi','1 yönde mükemmel','#efe9dc','Mohs 2; tırnakla çizilir'],
['Kalsit','CaCO₃',3,3,2.71,'beyaz','#f2f2f0','camsı','3 yönde mükemmel (eşkenar dörtyüzlü, 75°)','#f4efe2','Mohs 3; seyreltik asitte köpürür'],
['Florit','CaF₂',4,4,3.18,'beyaz','#f2f2f0','camsı','4 yönde mükemmel (sekizyüzlü)','#9b7fc4','Mohs 4'],
['Apatit','Ca₅(PO₄)₃(F,Cl,OH)',5,5,3.19,'beyaz','#f2f2f0','camsı','belirsiz','#5fa39a','Mohs 5; diş ve kemiğin minerali'],
['Ortoklaz','KAlSi₃O₈',6,6,2.59,'beyaz','#f2f2f0','camsı','2 yönde, 90°','#e8b9a0','Mohs 6; granitin pembe feldspatı'],
['Kuvars','SiO₂',7,7,2.65,'beyaz','#f2f2f0','camsı','yok (midye kabuğu kırılma)','#e9ecef','Mohs 7; kumun ana minerali'],
['Topaz','Al₂SiO₄(F,OH)₂',8,8,3.53,'beyaz','#f2f2f0','camsı','1 yönde mükemmel','#f1c27a','Mohs 8'],
['Korindon','Al₂O₃',9,9,4.02,'beyaz (renksiz)','#f2f2f0','elmassı–camsı','yok (ayrılma)','#7a8fc6','Mohs 9; yakut ve safir'],
['Elmas','C',10,10,3.52,'renksiz','#f2f2f0','elmassı','4 yönde mükemmel','#eef6fb','Mohs 10'],
['Halit (kaya tuzu)','NaCl',2,2.5,2.17,'beyaz','#f2f2f0','camsı','3 yönde, 90° (küp)','#f0f0ee','tuzlu tadı; Tuz Gölü'],
['Muskovit','KAl₂(AlSi₃O₁₀)(OH)₂',2,2.5,2.83,'beyaz','#f2f2f0','camsı, sedefsi','1 yönde mükemmel (yaprak)','#d8d2bf','açık renkli mika'],
['Biyotit','K(Mg,Fe)₃AlSi₃O₁₀(OH)₂',2.5,3,3.0,'beyaz','#f2f2f0','camsı, sedefsi','1 yönde mükemmel (yaprak)','#2b2520','koyu mika'],
['Dolomit','CaMg(CO₃)₂',3.5,4,2.85,'beyaz','#f2f2f0','camsı, sedefsi','3 yönde (eşkenar dörtyüzlü)','#e6d6c4','tozu asitte zayıf köpürür'],
['Kolemanit','CaB₃O₄(OH)₃·H₂O',4.5,4.5,2.42,'beyaz','#f2f2f0','camsı','1 yönde mükemmel','#f3f1ea','bor minerali; Emet, Bigadiç, Kestelek'],
['Üleksit','NaCaB₅O₆(OH)₆·5H₂O',2.5,2.5,1.96,'beyaz','#f2f2f0','camsı, ipeksi','1 yönde mükemmel','#f5f3ee','bor minerali; lifli “televizyon taşı”'],
['Galen','PbS',2.5,2.75,7.4,'kurşun grisi','#5b5e63','metalik','3 yönde, 90° (küp)','#7d8088','kurşun cevheri; çok ağır'],
['Pirit','FeS₂',6,6.5,5.02,'yeşilimsi siyah','#2e3329','metalik','belirsiz','#c9ac4c','“aptal altını”'],
['Manyetit','Fe₃O₄',5.5,6.5,5.18,'siyah','#151515','metalik','yok','#2b2b2e','mıknatısa yapışır'],
['Hematit','Fe₂O₃',5.5,6.5,5.26,'kırmızı–kahve','#8e2b1d','metalik, toprağımsı','yok','#4a3537','çizgisi kan kırmızısı'],
['Kromit','FeCr₂O₄',5.5,5.5,4.65,'kahverengi','#5a3e2b','reçinemsi, yarı metalik','yok','#2a2826','krom cevheri; Türkiye ofiyolitleri'],
['Olivin','(Mg,Fe)₂SiO₄',6.5,7,3.32,'renksiz, beyaz','#f2f2f0','camsı','zayıf','#7f9a3a','bazalt ve mantonun yeşil minerali'],
['Ojit (piroksen)','(Ca,Na)(Mg,Fe,Al)(Si,Al)₂O₆',5.5,6,3.38,'yeşilimsi beyaz','#d9e0d2','camsı','2 yönde, ≈87°','#2f3a2c','bazalt ve gabroda'],
['Hornblend (amfibol)','Ca₂(Mg,Fe,Al)₅(Al,Si)₈O₂₂(OH)₂',5,6,3.2,'açık gri','#d6d8d6','camsı','2 yönde, 56° ve 124°','#22261f','andezit, diyorit, amfibolit'],
['Almandin (granat)','Fe₃Al₂Si₃O₁₂',7,7.5,4.05,'beyaz','#f2f2f0','camsı, yağımsı','yok','#7b2433','şist ve gnaysta'],
['Plajiyoklaz','(Na,Ca)(Si,Al)₄O₈',6,6.5,2.69,'beyaz','#f2f2f0','camsı','2 yönde, ≈90°','#e9e6de','kabuğun en bol minerali'],
['Kiyanit','Al₂SiO₅',4.5,7,3.6,'beyaz','#f2f2f0','camsı','1 yönde mükemmel','#4f7fb8','sertliği yöne bağlı (4,5–7)'],
['Glokofan','Na₂(Mg,Fe)₃Al₂Si₈O₂₂(OH)₂',6,6.5,3.07,'mavimsi gri','#8e9aae','camsı, sedefsi','2 yönde','#3c4f7a','mavişistin mavi amfibolü']];
const MOHS=[['Talk',1,1],['Alçıtaşı',2,2],['Kalsit',3,14],['Florit',4,21],['Apatit',5,48],['Ortoklaz',6,72],['Kuvars',7,100],['Topaz',8,200],['Korindon',9,400],['Elmas',10,1500]];
// gündelik araçlar (eğitim kaynakları: Wikibooks, CUNY, Open University; değerler yaklaşık)
const TOOLS=[['Tırnak',2.5,2.5],['Bakır para',3,3.5],['Çakı ağzı (sert çelik)',5.5,5.5],['Pencere camı',5.5,5.5],['Çelik eğe',6.5,6.5],['Porselen çizgi levhası',6.5,7]];
const hMid=o=>(o[2]+o[3])/2;
// sert olan yumuşağı çizer; fark 0,25'ten küçükse ikisi de zorlukla çizer
function scratch(hTool,hMin){const d=hTool-hMin;return d>0.25?1:d<-0.25?-1:0;}
// Arşimet: havada W1, suda W2 (aynı birim) → ρ = W1 / (W1 − W2) (su = 1 g/cm³)
function archimedes(m,rho){const w1=m,w2=m-m/rho;return{w1,w2,rho:w1/(w1-w2)};}
// ---- küresel kayaç döngüsü kutu modeli (kütle 10²¹ kg; akı Gt/yıl; zaman milyon yıl) ----
// Temsilî değerler: kıtasal kabuk ≈ 7×10⁹ km³ × 2,8 g/cm³ ≈ 2×10²² kg; akarsuların denize taşıdığı tortu ≈ 20 Gt/yıl (Milliman ve Syvitski 1992);
// Fanerozoyik tortul kütle 2,08×10²¹ kg (Wold ve Hay 1990). Diğer akılar bu sayfanın kararlı duruma göre seçtiği yuvarlak değerler.
const BOX={names:['Gevşek tortu','Tortul kayaç','Metamorfik kayaç','Magmatik kayaç','Magma'],M:[0.5,2.5,8,8,0.05],
 F:[[1,0,13,'aşınma','e'],[3,0,4,'aşınma','e'],[2,0,3,'aşınma','e'],[0,1,20,'taşlaşma','l'],[1,2,7,'gömülme, metamorfizma','b'],[3,2,1,'metamorfizma','b'],[2,4,5,'erime','m'],[4,3,5,'kristallenme','c']]};
function boxK(mul){mul=mul||{};const n=BOX.M.length,K=[];for(let i=0;i<n;i++)K.push(new Array(n).fill(0));
 for(const[i,j,F,,t]of BOX.F){K[i][j]+=F/(BOX.M[i]*1e3)*(mul[t]??1);}return K;}// 1/My
function boxRate(M,K){const n=M.length,d=new Array(n).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(K[i][j]){const f=K[i][j]*M[i];d[i]-=f;d[j]+=f;}return d;}
function boxStep(M,K,dt){const a=boxRate(M,K),b=boxRate(M.map((v,i)=>v+a[i]*dt/2),K),c=boxRate(M.map((v,i)=>v+b[i]*dt/2),K),d=boxRate(M.map((v,i)=>v+c[i]*dt),K);return M.map((v,i)=>v+dt/6*(a[i]+2*b[i]+2*c[i]+d[i]));}
function boxSteady(K,total){const n=K.length,A=[];for(let j=0;j<n;j++){const r=new Array(n+1).fill(0);for(let i=0;i<n;i++){r[i]+=K[i][j];r[j]-=K[j][i];}A.push(r);}
 A[n-1]=new Array(n).fill(1).concat([total]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(A[r][c])>Math.abs(A[p][c]))p=r;[A[c],A[p]]=[A[p],A[c]];for(let r=0;r<n;r++)if(r!==c){const f=A[r][c]/A[c][c];for(let k=c;k<=n;k++)A[r][k]-=f*A[c][k];}}
 return A.map((r,i)=>r[n]/r[i]);}
function boxOut(K,i){return K[i].reduce((s,v)=>s+v,0);}// 1/My; kalış süresi = 1/çıkış
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));const fe=v=>{if(!v)return'0';const e=Math.floor(Math.log10(v)),m=v/10**e;return f(m,1)+' × 10'+String(e).replace('-','⁻').split('').map(ch=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[ch]??ch).join('');};
 // 1 basınç
 {let s=0;const n=50000,Z=50;for(let i=0;i<n;i++){const z=(i+0.5)*Z/n;s+=(z<Z_MOHO?RHO_C:RHO_M)*GR*Z/n*1e3;}
  push(['Litostatik basınç','ρ = 2800 kg/m³, 10 km','kbar',f(pressure(10),3),'2,747 (ρgh = 2800·9,81·10⁴ Pa)']);
  push(['Litostatik basınç','50 km (35 km kabuk + manto)','kbar (sayısal ∫ρg dz / analitik)',f(s/1e8,3)+' / '+f(pressure(50),3),'aynı; 1 GPa ≈ '+f(depthOf(10),1)+' km derinlik']);}
 // 2 jeoterm
 {const q0=60,A0=1.5;let T=T0S,dT=q0*1e-3/KCOND,z=0;const h=1;const acc=zz=>-(A0*1e-6*Math.exp(-zz/(HR*1e3)))/KCOND;
  for(let i=0;i<35000;i++){const k1=dT,l1=acc(z),k2=dT+l1*h/2,l2=acc(z+h/2),k3=dT+l2*h/2,l3=acc(z+h/2),k4=dT+l3*h,l4=acc(z+h);T+=h/6*(k1+2*k2+2*k3+k4);dT+=h/6*(l1+2*l2+2*l3+l4);z+=h;}
  push(['Jeoterm','q₀ = 60 mW/m², A₀ = 1,5 µW/m³, 35 km','°C (RK4 ısı denklemi / analitik)',f(T,2)+' / '+f(geotherm(35,q0,A0),2),'aynı; Moho sıcaklığı tipik olarak 500–800 °C']);
  push(['Yüzeyde sıcaklık artışı','q₀ / k, k = 2,5 W/m·K','°C/km',f(q0/KCOND,1),'25–30 °C/km (Wikipedia: Geothermal gradient)']);}
 // 3 fasiyes yolları
 {const path=(fT,zmax)=>{const s=[];for(let z=0;z<=zmax;z+=0.5){const fc=facies(fT(z),pressure(z));if(s[s.length-1]!==fc)s.push(fc);}return s.map(k=>FAC[k]).join(' → ');};
  push(['Fasiyes dizisi: normal jeoterm','q₀ = 60, 0–40 km','sırayla geçilen fasiyesler',path(z=>geotherm(z,60,1.5),40),'yeşilşist → amfibolit → granülit (Barrow tipi)']);
  push(['Fasiyes dizisi: dalan levha','10 °C/km, 0–70 km','sırayla geçilen fasiyesler',path(z=>10+10*z,70),'… → mavişist → eklojit (yüksek P, düşük T)']);}
 // 4 solidus
 {let lo=10,hi=60;const g=z=>geotherm(z,60,1.5)-solidus(pressure(z));for(let i=0;i<60;i++){const m=(lo+hi)/2;if(g(m)>0)hi=m;else lo=m;}
  push(['Islak granit solidusu','2 ve 10 kbar','°C',f(solidus(2),0)+' ve '+f(solidus(10),0),'680 ve 620 (Stern ve Wyllie 1973)']);
  push(['Erime derinliği','q₀ = 60 jeotermi solidusu keser','km (sıcaklık)',f(lo,1)+' km ('+f(geotherm(lo,60,1.5),0)+' °C)','kalın kabuğun alt kısmı: kısmi erime, migmatit']);
  let ok=true;for(let z=0;z<=50;z++)if(geotherm(z,40,1.5)>=solidus(pressure(z)))ok=false;push(['Soğuk kabuk','q₀ = 40, 0–50 km','solidusa ulaşılıyor mu?',ok?'hayır':'evet','hayır: soğuk kabukta 50 km derinlikte bile su doygun granit erimez']);}
 // 5 Al2SiO5
 {const res=KYSIL_DATA.map(([T,P])=>kySil(T)-P);const mx=Math.max(...res.map(Math.abs));
  push(['Kiyanit = sillimanit','üçlü noktadan geçen en küçük kareler doğrusu','eğim (bar/°C), en büyük sapma',f(KYSIL_SLOPE*1000,1)+', '+f(mx,2)+' kbar','deney aralıkları ±0,25 kbar (Bohlen vd. 1991); düz doğru 0,6 kbar içinde']);
  push(['Al₂SiO₅ sınıflaması','400 °C 2 kbar / 450 °C 8 kbar / 700 °C 4 kbar','kararlı mineral',al2sio5(400,2)+' / '+al2sio5(450,8)+' / '+al2sio5(700,4),'andaluzit / kiyanit / sillimanit']);}
 await tick();
 // 6 çökelme
 {const D1=10e-6,r1=wsFC(D1,2650)/wsStokes(D1,2650),D2=0.05,imp=Math.sqrt(4*1.65*GR*D2/3),r2=wsFC(D2,2650)/imp,w=wsStokes(2e-6,2650);
  push(['Çökelme: Stokes sınırı','kuvars silt, D = 10 µm','Ferguson–Church / Stokes',f(r1,4),'→ 1 (küçük tanede sürüklenme viskoz)']);
  push(['Çökelme: büyük tane sınırı','çakıl, D = 5 cm','F–C / √(4RgD / 3C₂)',f(r2,3),'→ 1 (büyük tanede direnç sabit katsayılı)']);
  const D3=0.2e-3,w3=wsFC(D3,2650);push(['İnce kum, 0,2 mm','Reynolds sayısı wD/ν','cm/s, Re',f(w3*100,2)+' cm/s, Re = '+f(w3*D3/NU_W,1),'Re ≈ 1: Stokes yasasının sınırında']);
  push(['Kil, 2 µm, 100 m su','Stokes çökelme süresi','gün',f(100/w/86400,0),'aylar: kil denizde uzağa taşınır (topaklanma hızlandırır)']);}
 // 7 kristal boyu
 {const m=4,qs=[0.01,1,100],Ls=qs.map(q=>crystal(q,m).L),sl=Math.log(Ls[2]/Ls[0])/Math.log(qs[2]/qs[0]);
  push(['Kristal boyu – soğuma hızı','m = 4, q = 0,01–100 °C/yıl','log–log eğim',f(sl,4),f(-m/(m+4),4)+' (−m/(m+4), boyut analizi)']);
  const nm=crystalNum(10,m,3000);push(['Avrami integrali','q = 10 °C/yıl, m = 4','L (mm) sayısal / kapalı çözüm',f(nm.L*10,4)+' / '+f(crystal(10,m).L*10,4),'aynı; sonda kristal oranı %'+f(nm.phi*100,2)]);
  const m0=0,nm0=crystalNum(5,m0,3000);push(['Sabit çekirdeklenme','m = 0 (Johnson–Mehl–Avrami)','kristal sayısı N (cm⁻³) sayısal / kapalı',f(nm0.N,2)+' / '+f(crystal(5,m0).N,2),'N = Γ(1/4) a^(3/4) / (4 (πG³/3)^(1/4))']);
  const r=[[0.02,'cam'],[10,'lav'],[2000,'pluton']].map(([H])=>crystal(coolRate(H).q,4).L);
  push(['Örnek cisimler','2 cm kabuk / 10 m lav / 2 km pluton','ortalama kristal boyu',f(r[0]*1e4,2)+' µm / '+f(r[1]*1e4,0)+' µm / '+f(r[2]*10,1)+' mm','cam (< 1 µm) / bazalt hamuru (10–100 µm) / granit (mm–cm)']);}
 await tick();
 // 8 Mohs
 {let mono=true;for(let i=1;i<MOHS.length;i++)if(MOHS[i][2]<=MOHS[i-1][2])mono=false;
  push(['Mohs sırası','mutlak sertlik (sklerometre)','sırayla artıyor mu? elmas / korindon',(mono?'evet':'hayır')+', '+f(1500/400,2)+' kat','evet; 10 ile 9 arasındaki fark 1–9 arasının tamamından büyük']);
  const t=(a,b)=>['çizmez','yakın','çizer'][scratch(a,b)+1];
  push(['Çizme testi','tırnak→alçıtaşı / tırnak→kalsit / kuvars→cam','sonuç',t(2.5,2)+' / '+t(2.5,3)+' / '+t(7,5.5),'çizer / çizmez / çizer']);
  const a=archimedes(132.5,2.65);push(['Arşimet yoğunluğu','kuvars 132,5 g havada, suda '+f(a.w2,1)+' g','g/cm³',f(a.rho,3),'2,65']);}
 // 9 kutu modeli
 {const K=boxK(),tot=BOX.M.reduce((s,v)=>s+v,0);let M=[0,0,0,tot-0.05,0.05];for(let t=0;t<4000;t+=0.5)M=boxStep(M,K,0.5);let M2=M.slice();for(let t=4000;t<30000;t+=1)M2=boxStep(M2,K,1);const sum=M.reduce((s,v)=>s+v,0);
  push(['Kutu modeli: kütle korunumu','hepsi magmatik başlangıç, 4 milyar yıl, RK4','göreli kütle değişimi',fe(Math.abs(sum-tot)/tot),'< 10⁻¹² (makine duyarlığı)']);
  const ss=boxSteady(K,tot);let mx=0,mx4=0;ss.forEach((v,i)=>{mx=Math.max(mx,Math.abs(M2[i]-v)/v);mx4=Math.max(mx4,Math.abs(M[i]-v)/v);});
  push(['Kutu modeli: kararlı durum','30 milyar yıllık integral / doğrusal çözüm','en büyük göreli fark',fe(mx),'→ 0 (4 milyar yılda %'+f(mx4*100,1)+': magmatik kayaç yavaş dengelenir)']);
  push(['Kalış süresi','tortul kayaç: M / çıkış akısı','milyon yıl',f(1/boxOut(K,1),0),'2,5×10²¹ kg / 20 Gt/yıl = 125; (Garrels–Mackenzie yarı kütle yaşı ≈ 600)']);
  {const k=0.01;let m=1;for(let t=0;t<100;t+=0.5){const a1=-k*m,a2=-k*(m+a1*0.25),a3=-k*(m+a2*0.25),a4=-k*(m+a3*0.5);m+=0.5/6*(a1+2*a2+2*a3+a4);}
   push(['Tek kutu boşalması','τ = 100 My, t = 100 My','M / M₀ (RK4 / e⁻¹)',f(m,6)+' / '+f(Math.exp(-1),6),'aynı']);}}
 return rows;}
if(typeof module!=='undefined')module.exports={pressure,depthOf,geotherm,solidus,facies,FAC,al2sio5,kySil,andKy,andSil,TP,KYSIL_SLOPE,wsStokes,wsFC,crystal,crystalNum,coolRate,MIN,MOHS,TOOLS,scratch,archimedes,BOX,boxK,boxStep,boxSteady,boxOut,runTests};
/*CORE-END*/
