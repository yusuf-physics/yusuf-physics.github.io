/*CORE-START*/
// ---------- Bilim Lab 14 · Asit–baz titrasyonu (Sürüm 2): çekirdek ----------
// Her madde bir asit–baz sistemi (tam protonlu biçimin pKa listesi ve yükü z0) ile güçlü iyonlardan (Na⁺, Cl⁻…) oluşur.
// Çözelti: yük denkliği h − Kw/h + Σ güçlü iyon yükü + Σ C Σ αᵢ (z0 − i) = 0; log h üzerinde ikiye bölme.
// İsteğe bağlı etkinlik düzeltmesi (Davies), sıcaklığa bağlı pKw (Harned–Owen biçimi), sonsuz seyreltik iletkenlik.
const ION={na:{z:1,l:50.1,f:'Na⁺'},k:{z:1,l:73.5,f:'K⁺'},ba:{z:2,l:127.2,f:'Ba²⁺'},cl:{z:-1,l:76.3,f:'Cl⁻'},no3:{z:-1,l:71.4,f:'NO₃⁻'},clo4:{z:-1,l:67.3,f:'ClO₄⁻'}};
const LH=349.8,LOH=198.6;
// pk: 25 °C, I → 0 (Harris, Quantitative Chemical Analysis, Ek G; CRC). lam: biçim başına molar iletkenlik (S·cm²/mol), bilinmeyenlerde yükten tahmin.
const SP={
 asetik:{pk:[4.756],z0:0,lam:[0,40.9],ad:['CH₃COOH','CH₃COO⁻']},
 formik:{pk:[3.745],z0:0,lam:[0,54.6],ad:['HCOOH','HCOO⁻']},
 hf:{pk:[3.17],z0:0,lam:[0,55.4],ad:['HF','F⁻']},
 benzoik:{pk:[4.202],z0:0,lam:[0,32.4],ad:['C₆H₅COOH','C₆H₅COO⁻']},
 laktik:{pk:[3.86],z0:0,lam:[0,38.8],ad:['laktik asit','laktat']},
 propanoik:{pk:[4.874],z0:0,lam:[0,35.8],ad:['C₂H₅COOH','C₂H₅COO⁻']},
 kloroasetik:{pk:[2.865],z0:0,lam:[0,42.2],ad:['ClCH₂COOH','ClCH₂COO⁻']},
 aspirin:{pk:[3.5],z0:0,lam:[0,33],ad:['asetilsalisilik asit','asetilsalisilat']},
 askorbik:{pk:[4.10,11.79],z0:0,lam:[0,34,120],ad:['H₂Asc','HAsc⁻','Asc²⁻']},
 oksalik:{pk:[1.250,4.266],z0:0,lam:[0,40.2,148.2],ad:['H₂C₂O₄','HC₂O₄⁻','C₂O₄²⁻']},
 malonik:{pk:[2.847,5.696],z0:0,ad:['H₂Mal','HMal⁻','Mal²⁻']},
 suksinik:{pk:[4.207,5.636],z0:0,ad:['H₂Suc','HSuc⁻','Suc²⁻']},
 tartarik:{pk:[3.036,4.366],z0:0,ad:['H₂Tar','HTar⁻','Tar²⁻']},
 maleik:{pk:[1.92,6.27],z0:0,ad:['H₂Mal','HMal⁻','Mal²⁻']},
 ftalik:{pk:[2.950,5.408],z0:0,ad:['H₂P','HP⁻ (ftalat)','P²⁻']},
 fosforik:{pk:[2.148,7.198,12.375],z0:0,lam:[0,36,114,207],ad:['H₃PO₄','H₂PO₄⁻','HPO₄²⁻','PO₄³⁻']},
 sitrik:{pk:[3.128,4.761,6.396],z0:0,lam:[0,30,110,210],ad:['H₃Cit','H₂Cit⁻','HCit²⁻','Cit³⁻']},
 karbonik:{pk:[6.351,10.329],z0:0,lam:[0,44.5,138.6],ad:['CO₂ (H₂CO₃)','HCO₃⁻','CO₃²⁻']},
 borik:{pk:[9.237],z0:0,lam:[0,32],ad:['B(OH)₃','B(OH)₄⁻']},
 hcn:{pk:[9.21],z0:0,lam:[0,78],ad:['HCN','CN⁻']},
 hocl:{pk:[7.53],z0:0,lam:[0,40],ad:['HOCl','OCl⁻']},
 fenol:{pk:[9.997],z0:0,lam:[0,35],ad:['C₆H₅OH','C₆H₅O⁻']},
 sulfat:{pk:[1.99],z0:-1,lam:[52,160],ad:['HSO₄⁻','SO₄²⁻']},
 glisin:{pk:[2.350,9.778],z0:1,lam:[40,0,40],ad:['H₂Gly⁺','HGly (zwitter iyon)','Gly⁻']},
 amonyak:{pk:[9.245],z0:1,lam:[73.5,0],ad:['NH₄⁺','NH₃']},
 metilamin:{pk:[10.645],z0:1,lam:[58.7,0],ad:['CH₃NH₃⁺','CH₃NH₂']},
 piridin:{pk:[5.20],z0:1,lam:[40,0],ad:['C₅H₅NH⁺','C₅H₅N']},
 anilin:{pk:[4.60],z0:1,lam:[40,0],ad:['C₆H₅NH₃⁺','C₆H₅NH₂']},
 etilendiamin:{pk:[6.848,9.928],z0:2,lam:[120,40,0],ad:['H₂en²⁺','Hen⁺','en']},
 tris:{pk:[8.072],z0:1,lam:[30,0],ad:['TrisH⁺','Tris']}};
// katalog: s = asit–baz sistemi, m = formül başına sistem sayısı, io = formül başına güçlü iyonlar, tc = titrant olarak kapasite (+ baz, − asit)
const CAT={
 hcl:{n:'Hidroklorik asit',f:'HCl',g:'ga',io:[['cl',1]],M:36.46,tc:-1,u:'Mide özsuyu, tuz ruhu'},
 hno3:{n:'Nitrik asit',f:'HNO₃',g:'ga',io:[['no3',1]],M:63.01,tc:-1,u:'Gübre üretimi, metal aşındırma'},
 hclo4:{n:'Perklorik asit',f:'HClO₄',g:'ga',io:[['clo4',1]],M:100.46,tc:-1,u:'Susuz ortam titrasyonları'},
 h2so4:{n:'Sülfürik asit',f:'H₂SO₄',g:'ga',s:'sulfat',M:98.08,tc:-2,u:'Akü asidi; ikinci proton zayıf (pKa 1,99)'},
 naoh:{n:'Sodyum hidroksit',f:'NaOH',g:'gb',io:[['na',1]],M:40.00,tc:1,u:'Sabun yapımı, lavabo açıcı'},
 koh:{n:'Potasyum hidroksit',f:'KOH',g:'gb',io:[['k',1]],M:56.11,tc:1,u:'Sıvı sabun, alkali pil'},
 baoh2:{n:'Baryum hidroksit',f:'Ba(OH)₂',g:'gb',io:[['ba',1]],M:171.34,tc:2,u:'Karbonatsız baz çözeltisi'},
 asetik:{n:'Asetik asit',f:'CH₃COOH',g:'za',s:'asetik',M:60.05,tc:-1,u:'Sirke (%4–6)'},
 formik:{n:'Formik asit',f:'HCOOH',g:'za',s:'formik',M:46.03,u:'Karınca ve ısırgan otu'},
 hf:{n:'Hidroflorik asit',f:'HF',g:'za',s:'hf',M:20.01,u:'Cam aşındırma; çok tehlikeli'},
 benzoik:{n:'Benzoik asit',f:'C₆H₅COOH',g:'za',s:'benzoik',M:122.12,u:'Gıda koruyucusu (E210)'},
 laktik:{n:'Laktik asit',f:'C₃H₆O₃',g:'za',s:'laktik',M:90.08,u:'Yoğurt, kaslarda'},
 propanoik:{n:'Propanoik asit',f:'C₂H₅COOH',g:'za',s:'propanoik',M:74.08,u:'Ekmek koruyucusu (E280)'},
 kloroasetik:{n:'Kloroasetik asit',f:'ClCH₂COOH',g:'za',s:'kloroasetik',M:94.50,u:'Klor çekici etki: asetikten 80 kat güçlü'},
 aspirin:{n:'Asetilsalisilik asit',f:'C₉H₈O₄',g:'za',s:'aspirin',M:180.16,u:'Aspirin'},
 askorbik:{n:'Askorbik asit',f:'C₆H₈O₆',g:'za',s:'askorbik',M:176.12,u:'C vitamini'},
 hocl:{n:'Hipokloröz asit',f:'HOCl',g:'za',s:'hocl',M:52.46,u:'Çamaşır suyunun etkin biçimi'},
 borik:{n:'Borik asit',f:'B(OH)₃',g:'za',s:'borik',M:61.83,u:'Göz yıkama, ahşap koruma'},
 hcn:{n:'Hidrosiyanik asit',f:'HCN',g:'za',s:'hcn',M:27.03,u:'Çok zehirli; yalnız hesap için'},
 fenol:{n:'Fenol',f:'C₆H₅OH',g:'za',s:'fenol',M:94.11,u:'Dezenfektan (tarihî)'},
 oksalik:{n:'Oksalik asit',f:'H₂C₂O₄',g:'pa',s:'oksalik',M:90.03,u:'Ispanak, pas sökücü'},
 malonik:{n:'Malonik asit',f:'CH₂(COOH)₂',g:'pa',s:'malonik',M:104.06,u:'Organik sentez'},
 suksinik:{n:'Süksinik asit',f:'C₄H₆O₄',g:'pa',s:'suksinik',M:118.09,u:'Kehribar, hücre solunumu'},
 tartarik:{n:'Tartarik asit',f:'C₄H₆O₆',g:'pa',s:'tartarik',M:150.09,u:'Üzüm, şarap taşı'},
 maleik:{n:'Maleik asit',f:'C₄H₄O₄',g:'pa',s:'maleik',M:116.07,u:'Polimer sanayisi'},
 fosforik:{n:'Fosforik asit',f:'H₃PO₄',g:'pa',s:'fosforik',M:98.00,u:'Kola içecekleri, pas dönüştürücü'},
 sitrik:{n:'Sitrik asit',f:'C₆H₈O₇',g:'pa',s:'sitrik',M:192.12,u:'Limon, limon tuzu'},
 co2:{n:'Karbonik asit (çözünmüş CO₂)',f:'CO₂ + H₂O',g:'pa',s:'karbonik',M:44.01,u:'Gazlı içecek, yağmur suyu, kan'},
 amonyak:{n:'Amonyak',f:'NH₃',g:'zb',s:'amonyak',M:17.03,tc:1,u:'Cam temizleyici, gübre'},
 metilamin:{n:'Metilamin',f:'CH₃NH₂',g:'zb',s:'metilamin',M:31.06,u:'Balık kokusu'},
 piridin:{n:'Piridin',f:'C₅H₅N',g:'zb',s:'piridin',M:79.10,u:'Çözücü'},
 anilin:{n:'Anilin',f:'C₆H₅NH₂',g:'zb',s:'anilin',M:93.13,u:'Boya sanayisi'},
 etilendiamin:{n:'Etilendiamin',f:'H₂NCH₂CH₂NH₂',g:'zb',s:'etilendiamin',M:60.10,u:'İki bazik grup'},
 tris:{n:'Tris',f:'(HOCH₂)₃CNH₂',g:'zb',s:'tris',M:121.14,u:'Biyokimya tamponu'},
 glisin:{n:'Glisin',f:'H₂NCH₂COOH',g:'am',s:'glisin',M:75.07,u:'En basit amino asit (zwitter iyon)'},
 glisinhcl:{n:'Glisin hidroklorür',f:'H₃N⁺CH₂COOH Cl⁻',g:'am',s:'glisin',io:[['cl',1]],M:111.53,u:'Glisinin tam protonlu biçimi'},
 nacl:{n:'Sodyum klorür',f:'NaCl',g:'tu',io:[['na',1],['cl',1]],M:58.44,u:'Sofra tuzu; pH’yi değiştirmez'},
 naoac:{n:'Sodyum asetat',f:'CH₃COONa',g:'tu',s:'asetik',io:[['na',1]],M:82.03,u:'Asetat tamponu'},
 nh4cl:{n:'Amonyum klorür',f:'NH₄Cl',g:'tu',s:'amonyak',io:[['cl',1]],M:53.49,u:'Lehim pastası, amonyak tamponu'},
 na2co3:{n:'Sodyum karbonat',f:'Na₂CO₃',g:'tu',s:'karbonik',io:[['na',2]],M:105.99,tc:2,u:'Çamaşır sodası; birincil standart'},
 nahco3:{n:'Sodyum bikarbonat',f:'NaHCO₃',g:'tu',s:'karbonik',io:[['na',1]],M:84.01,u:'Kabartma tozu, maden suyu'},
 nah2po4:{n:'Sodyum dihidrojen fosfat',f:'NaH₂PO₄',g:'tu',s:'fosforik',io:[['na',1]],M:119.98,u:'Fosfat tamponu'},
 na2hpo4:{n:'Disodyum hidrojen fosfat',f:'Na₂HPO₄',g:'tu',s:'fosforik',io:[['na',2]],M:141.96,u:'Fosfat tamponu'},
 na3po4:{n:'Trisodyum fosfat',f:'Na₃PO₄',g:'tu',s:'fosforik',io:[['na',3]],M:163.94,u:'Güçlü temizleyici'},
 khp:{n:'Potasyum hidrojen ftalat',f:'KHC₈H₄O₄',g:'tu',s:'ftalik',io:[['k',1]],M:204.22,u:'Bazlar için birincil standart'},
 boraks:{n:'Boraks',f:'Na₂B₄O₇·10H₂O',g:'tu',s:'borik',m:4,io:[['na',2]],M:381.37,u:'Asitler için birincil standart'},
 naocl:{n:'Sodyum hipoklorit',f:'NaOCl',g:'tu',s:'hocl',io:[['na',1]],M:74.44,u:'Çamaşır suyu'}};
const GRP={ga:'Güçlü asitler',za:'Zayıf asitler',pa:'Çok protonlu asitler',gb:'Güçlü bazlar',zb:'Zayıf bazlar',am:'Amino asitler',tu:'Tuzlar ve standartlar'};
const TITRANTS=['naoh','koh','baoh2','hcl','hno3','hclo4','h2so4','amonyak','asetik','na2co3'];
const defLam=z=>{z=Math.abs(z);return z===0?0:z===1?40:z===2?130:210;};
function lamOf(s,i){const S=SP[s];return S.lam&&S.lam[i]!=null?S.lam[i]:defLam(S.z0-i);}
// --- su ve etkinlik
const pKwT=T=>{const K=T+273.15;return 4470.99/K-6.0875+0.01706*K;};
const davA=T=>0.4918+6.6098e-4*T+5.0231e-6*T*T;
function gam(z,I,T){if(!I||!z)return 1;const s=Math.sqrt(I);return 10**(-davA(T??25)*z*z*(s/(1+s)-0.3*I));}
function alphas(pk,h){const n=pk.length,t=[1];let p=1;for(let i=0;i<n;i++){p*=10**(-pk[i])/h;t.push(p);}const s=t.reduce((a,b)=>a+b,0);return t.map(v=>v/s);}
// --- karışım: bileşenler (C, mol/L) → sistemler ve güçlü iyonlar
function compose(list){const sys={},ion={};for(const[k,C]of list){const c=CAT[k];if(!c||!(C>0))continue;
  if(c.s)sys[c.s]=(sys[c.s]||0)+C*(c.m||1);
  for(const[i,n]of(c.io||[]))ion[i]=(ion[i]||0)+C*n;}
 return{sys,ion};}
// yük denkliğine yalnız güçlü iyonlar ve gerçek türler girer: hangi biçimin eklendiği karşı iyonlardan anlaşılır
function strongQ(ion){let q=0;for(const k in ion)q+=ION[k].z*ion[k];return q;}
function chargeAt(lh,m,pk,kw){const h=10**lh;let q=h-kw/h+m.q;for(const s in m.sys){const C=m.sys[s],a=alphas(pk[s],h),z0=SP[s].z0;for(let i=0;i<a.length;i++)q+=C*a[i]*(z0-i);}return q;}
function solveM(m,o={}){const T=o.T??25,act=!!o.act;let I=0,res=null;const base=pKwT(T);
 for(let it=0;it<(act?12:1);it++){const g1=gam(1,I,T),pk={};
  for(const s in m.sys){const S=SP[s];pk[s]=S.pk.map((p,i)=>p+Math.log10(g1*gam(S.z0-i-1,I,T)/gam(S.z0-i,I,T)));}
  const kw=10**(-base)/(g1*g1);let lo=-18,hi=4;for(let k=0;k<90;k++){const mid=(lo+hi)/2;if(chargeAt(mid,m,pk,kw)>0)hi=mid;else lo=mid;}
  const lh=(lo+hi)/2,h=10**lh,oh=kw/h;let I2=0.5*(h+oh);for(const k in m.ion)I2+=0.5*m.ion[k]*ION[k].z**2;
  const al={};for(const s in m.sys){al[s]=alphas(pk[s],h);const z0=SP[s].z0;for(let i=0;i<al[s].length;i++)I2+=0.5*m.sys[s]*al[s][i]*(z0-i)**2;}
  res={pH:-(lh+Math.log10(g1)),pHc:-lh,h,oh,I:I2,g1,al,pk,kw};if(act&&Math.abs(I2-I)<1e-10*(1+I2))break;I=I2;}
 // iletkenlik (mS/cm), 25 °C sonsuz seyreltik molar iletkenliklerle; sıcaklık için %2/°C
 let k=LH*res.h+LOH*res.oh;for(const i in m.ion)k+=ION[i].l*Math.abs(m.ion[i]);for(const s in res.al)res.al[s].forEach((a,i)=>k+=lamOf(s,i)*m.sys[s]*a);
 res.kappa=k*(1+0.02*(T-25));return res;}
// --- titrasyon düzeneği: st = {cs:[[k,C]], Va, t:k, Ct, co3 (titrantta karbonat, mol / mol baz), T, act}
function mixAt(st,V){const Va=st.Va,Vt=Va+V,f=Va/Vt,g=V/Vt;const L=st.cs.map(([k,C])=>[k,C*f]);if(V>0){L.push([st.t,st.Ct*g]);if(st.co3>0&&CAT[st.t].tc>0)L.push(['co2',st.Ct*st.co3*g]);}
 const m=compose(L);m.q=strongQ(m.ion);return m;}
function at(st,V){return solveM(mixAt(st,V),st);}
function pHat(st,V){return at(st,V).pH;}
// --- eşdeğerlik noktaları: tam protonsuz biçime göre gereken güçlü baz (mmol); pKa'lar sırayla
function protonTable(st){let Q0=0;const ps=[];for(const[k,C]of st.cs){const c=CAT[k];if(!c)continue;const n=C*st.Va;if(c.s){const S=SP[c.s],mm=c.m||1;Q0+=n*mm*(S.pk.length-S.z0);for(const p of S.pk)ps.push([p,n*mm,c.s]);}
  for(const[i,q]of(c.io||[]))Q0-=n*q*ION[i].z;}
 ps.sort((a,b)=>a[0]-b[0]);return{Q0,ps};}
function eqPts(st){const{Q0,ps}=protonTable(st),tc=CAT[st.t].tc||1,out=[];let rem=ps.reduce((a,b)=>a+b[1],0);
 for(let j=0;j<=ps.length;j++){if(j>0)rem-=ps[j-1][1];const b=Q0-rem,V=b/(st.Ct*tc);const lo=j?ps[j-1][0]:-Infinity,hi=j<ps.length?ps[j][0]:Infinity;
  if(V>1e-9&&!out.some(o=>Math.abs(o.V-V)<1e-9*(1+V)))out.push({V,lo,hi,gap:hi-lo});}
 out.sort((a,b)=>a.V-b.V);for(const o of out){const d=Math.max(0.002,o.V*0.01);o.pH=pHat(st,o.V);o.jump=Math.abs(pHat(st,o.V+d)-pHat(st,Math.max(0,o.V-d)));o.vis=o.jump>0.35;}
 return out;}
function curve(st,Vmax,n){const V=[],P=[],K=[];for(let i=0;i<=n;i++){const v=Vmax*i/n;const r=at(st,v);V.push(v);P.push(r.pH);K.push(r.kappa);}return{V,P,K};}
function deriv(V,P){const D=[0],D2=[0];for(let i=1;i<V.length;i++)D.push((P[i]-P[i-1])/(V[i]-V[i-1]));for(let i=1;i<V.length;i++)D2.push((D[i]-D[i-1])/(V[i]-V[i-1]));return{D,D2};}
// --- indikatörler: geçiş aralığı ve renk; çok renkliler (doğal) için durak listesi
const IND={
 yok:{n:'İndikatör yok'},
 timolA:{n:'Timol mavisi (asit aralığı)',lo:1.2,hi:2.8,ca:[214,40,50],cb:[240,200,40]},
 metiloranj:{n:'Metil oranj',lo:3.1,hi:4.4,ca:[214,48,39],cb:[245,175,40]},
 bromfenol:{n:'Bromfenol mavisi',lo:3.0,hi:4.6,ca:[240,205,40],cb:[60,70,190]},
 bromkrezol:{n:'Bromkrezol yeşili',lo:3.8,hi:5.4,ca:[235,200,40],cb:[40,110,190]},
 metilkirmizi:{n:'Metil kırmızısı',lo:4.4,hi:6.2,ca:[214,40,60],cb:[245,200,40]},
 bromtimol:{n:'Bromtimol mavisi',lo:6.0,hi:7.6,ca:[230,200,40],cb:[30,90,200]},
 fenolkirmizi:{n:'Fenol kırmızısı',lo:6.4,hi:8.0,ca:[240,200,40],cb:[220,40,70]},
 timolB:{n:'Timol mavisi (baz aralığı)',lo:8.0,hi:9.6,ca:[240,200,40],cb:[40,80,200]},
 fenol:{n:'Fenolftalein',lo:8.2,hi:10.0,ca:null,cb:[214,40,140]},
 timolftalein:{n:'Timolftalein',lo:9.3,hi:10.5,ca:null,cb:[40,80,210]},
 alizarin:{n:'Alizarin sarısı R',lo:10.1,hi:12.0,ca:[245,215,60],cb:[220,70,40]},
 lahana:{n:'Mor lahana suyu (doğal)',multi:[[1,[200,20,50]],[3,[200,40,110]],[5,[140,50,150]],[7,[90,70,180]],[8,[60,100,200]],[9.5,[40,150,160]],[11,[60,170,70]],[13,[225,210,40]]]},
 evrensel:{n:'Evrensel indikatör',multi:[[1,[210,30,40]],[3,[240,110,40]],[5,[245,190,40]],[6,[230,225,50]],[7,[80,170,60]],[8,[40,150,140]],[9,[50,100,200]],[10,[80,60,170]],[12,[120,40,140]]]}};
const IND_LIST=Object.keys(IND);
// göz, iki renkli indikatörde renk ortasını; tek renklide (fenolftalein) rengin belirdiği ya da kaybolduğu alt kenarı görür
function indMid(k){const I=IND[k];return I.lo<I.hi?(I.ca?(I.lo+I.hi)/2:I.lo+0.1*(I.hi-I.lo)):NaN;}
function indFrac(k,pH){const I=IND[k];if(!(I.lo<I.hi))return 0;const mid=(I.lo+I.hi)/2,s=(I.hi-I.lo)/(2*Math.log10(9));return 1/(1+10**((mid-pH)/s));}
function indRGBA(k,pH){const I=IND[k];if(!I||k==='yok')return null;if(I.multi){const M=I.multi;if(pH<=M[0][0])return[...M[0][1],1];for(let i=1;i<M.length;i++)if(pH<=M[i][0]){const f=(pH-M[i-1][0])/(M[i][0]-M[i-1][0]);return[...M[i-1][1].map((v,j)=>v+(M[i][1][j]-v)*f),1];}return[...M[M.length-1][1],1];}
 const f=indFrac(k,pH);const a=I.ca||I.cb;const ca=I.ca?[...I.ca,1]:[...I.cb,0];const cb=[...I.cb,1];return ca.map((v,i)=>v+(cb[i]-v)*f);}
// uç nokta: renk orta noktasının (pKIn) geçildiği ilk hacim (ikiye bölme)
function endPoint(st,ind,Vmax,from=0){const mid=indMid(ind);if(!isFinite(mid))return null;const n=600;let pv=from,pp=pHat(st,from);
 for(let i=1;i<=n;i++){const v=from+(Vmax-from)*i/n,p=pHat(st,v);if((pp-mid)*(p-mid)<=0&&pp!==p){let a=pv,b=v;for(let k=0;k<50;k++){const c=(a+b)/2;if((pHat(st,c)-mid)*(pp-mid)>0)a=c;else b=c;}return(a+b)/2;}pv=v;pp=p;}return null;}
function indError(st,ind,Vmax){const E=eqPts(st).filter(e=>e.V<=Vmax);const v=endPoint(st,ind,Vmax);if(v==null||!E.length)return null;let best=E[0];for(const e of E)if(Math.abs(e.V-v)<Math.abs(best.V-v))best=e;return{V:v,eq:best.V,err:100*(v-best.V)/best.V};}
// --- Gran fonksiyonları: eşdeğerlikten önce (asit) V·10^−pH (zayıf) ya da (Va+V)·10^−pH (güçlü); sonra (Va+V)·10^(pH−pKw)
function granFit(pts,kind,Va,pKw){const xs=[],ys=[];for(const[v,p]of pts){let y;if(kind==='once')y=(Va+v)*10**(-p);else if(kind==='oncez')y=v*10**(-p);else y=(Va+v)*10**(p-pKw);xs.push(v);ys.push(y);}
 const n=xs.length;if(n<2)return null;const mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2;}const b=sxy/sxx,a=my-b*mx;return{a,b,Ve:-a/b,xs,ys};}
// --- tampon kapasitesi β = dCb/dpH (mol/L)
function betaAt(st,V){const m=mixAt(st,V);const e=1e-5;const p1=solveM({...m,q:m.q+e},st).pH,p0=solveM({...m,q:m.q-e},st).pH;return 2*e/Math.abs(p0-p1);}
// --- tampon tasarımı: hedef pH için tam protonlu asit + x mol/L güçlü baz
// x: tam protonlu biçime (yükünü Cl⁻ karşılar) eklenen NaOH (mol/L)
function designBuffer(s,Ct,pHt,o={}){const S=SP[s],base=-S.z0*Ct;const g=x=>solveM({sys:{[s]:Ct},ion:{},q:x+base},o).pH;
 let lo=0,hi=S.pk.length*Ct*1.2+1e-4;if(g(lo)>pHt||g(hi)<pHt)return null;for(let k=0;k<80;k++){const c=(lo+hi)/2;if(g(c)<pHt)lo=c;else hi=c;}const x=(lo+hi)/2;
 const mm={sys:{[s]:Ct},ion:{},q:x+base};const r=solveM(mm,o);const e=1e-5;const b=2*e/Math.abs(solveM({...mm,q:mm.q+e},o).pH-solveM({...mm,q:mm.q-e},o).pH);return{x,r,beta:b};}
// --- kan: Henderson–Hasselbalch, pKa' 6,1, CO₂ çözünürlüğü 0,0307 mmol/L/mmHg
const bloodPH=(hco3,pco2)=>6.1+Math.log10(hco3/(0.0307*pco2));
// --- rastgele (tekrarlanabilir)
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push([r[0],r[1],r[2],r[3],r[4],r[5]?'geçti':'KALDI']);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');
 const st=(cs,t,Ct,o={})=>({cs,Va:o.Va??25,t,Ct,co3:o.co3||0,T:o.T??25,act:!!o.act});
 const A=st([['hcl',0.1]],'naoh',0.1);
 {const p=pHat(A,0);push(['Güçlü asit başlangıcı','25 mL 0,1 M HCl, NaOH ile','pH',f(p,3),'1,000',Math.abs(p-1)<0.002]);}
 {const p=pHat(A,25),n=pKwT(25)/2;push(['Güçlü–güçlü eşdeğerlik','25,00 mL 0,1 M NaOH','pH',f(p,3),f(n,3)+' (pKw / 2)',Math.abs(p-n)<0.01]);}
 {const p=pHat(A,50),e=pKwT(25)+Math.log10(0.1*25/75);push(['Aşırı baz','50 mL NaOH','pH',f(p,3),f(e,3),Math.abs(p-e)<0.003]);}
 const B=st([['asetik',0.1]],'naoh',0.1);
 {const p=pHat(B,0);push(['Zayıf asit','0,1 M asetik asit','pH',f(p,3),'2,88 (½(pKa − log C))',Math.abs(p-2.88)<0.01]);}
 {const d=pHat(B,12.5)-4.756;push(['Yarı eşdeğerlik','12,5 mL NaOH','pH − pKa',f(d,4),'≈ 0 (Henderson–Hasselbalch; seyrelme ve su payı < 0,002)',Math.abs(d)<0.003]);}
 {const p=pHat(B,25),e=pKwT(25)/2+0.5*(4.756+Math.log10(0.05));push(['Zayıf asit eşdeğerliği','0,05 M asetat','pH',f(p,3),f(e,3)+' (pKw/2 + ½(pKa + log C))',Math.abs(p-e)<0.01]);}
 {const c=curve(B,50,5000),{D}=deriv(c.V,c.P);let bi=1;for(let i=1;i<D.length;i++)if(D[i]>D[bi])bi=i;const v=(c.V[bi]+c.V[bi-1])/2;push(['Dönüm noktası','dpH/dV en büyük','V (mL)',f(v,3),'25,000',Math.abs(v-25)<0.02]);}
 {const P=st([['fosforik',0.1]],'naoh',0.1);const E=eqPts(P);const vis=E.filter(e=>e.vis).map(e=>e.V);push(['Fosforik asit eşdeğerlikleri','0,1 M, NaOH ile','görünen sıçramalar',vis.map(v=>f(v,1)).join(' ve ')+' mL; üçüncüsü '+f(E[2].V,1)+' mL’de sıçramasız','25 ve 50 görünür; 75 görünmez (pKa₃ = 12,38)',vis.length===2&&Math.abs(vis[0]-25)<1e-6&&Math.abs(vis[1]-50)<1e-6&&!E[2].vis]);
  const p=pHat(P,37.5);push(['Fosforik asit','37,5 mL (2. yarı eşdeğerlik)','pH',f(p,3),'≈ 7,20 (pKa₂ = 7,198)',Math.abs(p-7.198)<0.03]);}
 {const N=st([['amonyak',0.1]],'hcl',0.1);const p=pHat(N,25),e=0.5*(9.245-Math.log10(0.05));push(['Zayıf baz eşdeğerliği','0,1 M NH₃ + 0,1 M HCl','pH',f(p,3),f(e,3)+' (½(pKa − log C))',Math.abs(p-e)<0.01]);}
 {const W=st([['naoh',0.05],['na2co3',0.05]],'hcl',0.1);const E=eqPts(W).filter(e=>e.vis);const e1=endPoint(W,'fenol',60),e2=endPoint(W,'metiloranj',60,30);
  push(['Warder yöntemi','25 mL: 0,05 M NaOH + 0,05 M Na₂CO₃, HCl ile','eşdeğerlikler; fenolftalein ve metil oranj uç noktaları',E.map(e=>f(e.V,2)).join(' ve ')+' mL; '+f(e1,2)+' ve '+f(e2,2)+' mL','25,00 (OH⁻ + CO₃²⁻ → HCO₃⁻) ve 37,50 mL (HCO₃⁻ → CO₂)',E.length===2&&Math.abs(E[0].V-25)<1e-6&&Math.abs(E[1].V-37.5)<1e-6&&Math.abs(e1-25)<0.6&&Math.abs(e2-37.5)<0.3]);}
 {const G=st([['glisin',0.05]],'naoh',0.1);const p=pHat(G,0);push(['Glisin','0,05 M zwitter iyon','pH (izoelektrik)',f(p,3),'6,06 (½(pKa₁ + pKa₂) = 6,064)',Math.abs(p-6.064)<0.06]);
  const H=st([['glisinhcl',0.05]],'naoh',0.1);const E=eqPts(H);push(['Glisin hidroklorür','0,05 M, NaOH ile','eşdeğerlik hacimleri',E.map(e=>f(e.V,2)).join(' ve ')+' mL','12,50 ve 25,00 mL',E.length===2&&Math.abs(E[0].V-12.5)<1e-6&&Math.abs(E[1].V-25)<1e-6]);}
 {const mm={sys:{asetik:0.1},ion:{na:0.05},q:0.05};const e=1e-6;const bb=2*e/Math.abs(solveM({...mm,q:mm.q+e}).pH-solveM({...mm,q:mm.q-e}).pH);
  push(['Tampon kapasitesi','0,1 M asetat, pH = pKa','β (mol/L)',f(bb,4),'0,0576 (2,303 C / 4)',Math.abs(bb-0.0576)<0.0005]);}
 {const m=mixAt(st([['fosforik',0.1],['sitrik',0.05]],'naoh',0.1),31);const r=solveM(m);const q=chargeAt(-r.pHc,m,r.pk,r.kw);push(['Yük denkliği artığı','fosforik + sitrik, 31 mL','|Σ yük| (mol/L)',Math.abs(q).toExponential(1).replace('.',','),'< 10⁻¹²',Math.abs(q)<1e-12]);}
 {const r=solveM({sys:{},ion:{cl:0.1},q:-0.1},{act:true});push(['Etkinlik (Davies)','0,1 M HCl, I = 0,1','pH = −log a(H⁺)',f(r.pH,3),'1,10 (ölçülen γ± = 0,796 → 1,099)',Math.abs(r.pH-1.099)<0.015]);}
 {const a=pKwT(0),b=pKwT(37),c=pKwT(100);push(['Suyun iyonlaşması','0, 37, 100 °C','pKw',f(a,2)+'; '+f(b,2)+'; '+f(c,2),'14,94; 13,62; 12,26 (Bandura ve Lvov 2006)',Math.abs(a-14.94)<0.03&&Math.abs(b-13.62)<0.03&&Math.abs(c-12.26)<0.08]);}
 {const r=solveM({sys:{},ion:{cl:0.001},q:-0.001});push(['İletkenlik','0,001 M HCl','κ (µS/cm)',f(r.kappa*1000,1),'426,1 (sonsuz seyreltik); ölçülen 421,4',Math.abs(r.kappa*1000-426.1)<0.5]);
  const C=st([['hcl',0.01]],'naoh',0.1,{Va:100});const c=curve(C,20,2000);let bi=0;for(let i=1;i<c.K.length;i++)if(c.K[i]<c.K[bi])bi=i;push(['İletkenlik titrasyonu','100 mL 0,01 M HCl, 0,1 M NaOH','en düşük iletkenlik (mL)',f(c.V[bi],2),'10,00 (eşdeğerlik)',Math.abs(c.V[bi]-10)<0.02]);}
 {const pts=[];for(let v=15;v<=24;v+=0.5)pts.push([v,pHat(B,v)]);const g=granFit(pts,'oncez',25,pKwT(25));push(['Gran yöntemi','asetik asit, 15–24 mL arası 19 nokta','doğrunun kestiği hacim',f(g.Ve,3)+' mL','25,000 mL (± %0,2)',Math.abs(g.Ve-25)<0.05]);}
 {const K=st([['hcl',0.1]],'naoh',0.1,{co3:0.02});const e1=endPoint(K,'fenol',40),e2=endPoint(K,'metiloranj',40);push(['Karbonat hatası','NaOH’ın %2’si karbonat olmuş; HCl titrasyonu','fenolftalein; metil oranj hatası',f(100*(e1-25)/25,2)+' %; '+f(100*(e2-25)/25,2)+' %','≈ +2,0 % (CO₃²⁻ yalnız bir proton alır); ≈ 0',Math.abs(100*(e1-25)/25-2.04)<0.3&&Math.abs(100*(e2-25)/25)<0.4]);}
 {const a=indError(B,'fenol',50),b=indError(B,'metiloranj',50);push(['İndikatör seçimi','asetik asit, NaOH ile','fenolftalein; metil oranj hatası',f(a.err,2)+' %; '+f(b.err,0)+' %','|hata| < %0,2; çok büyük (erken döner)',Math.abs(a.err)<0.2&&b.err<-50]);}
 {const d=designBuffer('asetik',0.1,5.0);const e=0.1/(1+10**(4.756-5));push(['Tampon tasarımı','0,1 M asetik, hedef pH 5,00','gereken NaOH (mol/L)',f(d.x,5),f(e,5)+' (Henderson–Hasselbalch; su payı ihmal)',Math.abs(d.x-e)<1e-4]);}
 {const p=bloodPH(24,40);push(['Kan pH','HCO₃⁻ 24 mM, PCO₂ 40 mmHg','pH',f(p,3),'7,40 (normal: 7,35–7,45)',Math.abs(p-7.39)<0.02]);}
 return rows;}
if(typeof module!=='undefined')module.exports={ION,SP,CAT,GRP,TITRANTS,lamOf,pKwT,gam,alphas,compose,strongQ,chargeAt,solveM,mixAt,at,pHat,protonTable,eqPts,curve,deriv,IND,IND_LIST,indMid,indFrac,indRGBA,endPoint,indError,granFit,betaAt,designBuffer,bloodPH,mulberry,runTests};
/*CORE-END*/
