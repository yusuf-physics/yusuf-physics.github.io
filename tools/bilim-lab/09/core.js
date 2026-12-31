/*CORE-START*/
// ---- Bilim Lab 09 · Kristal yapılar (sürüm 2): kafes, baz, yoğunluk, komşuluk, boşluklar, düzlemler, istif, X-ışını kırınımı ----
const NA=6.02214076e23;
// Elementler: Z atom numarası, M mol kütlesi (g/mol), c renk
const SP={H:[1,1.008,'#e8e8e8'],Li:[3,6.94,'#b07bd8'],Be:[4,9.012,'#9bd85a'],B:[5,10.81,'#e8a87c'],C:[6,12.011,'#4a4f57'],N:[7,14.007,'#3f6fd8'],O:[8,15.999,'#d8402f'],F:[9,18.998,'#7fd04a'],
 Na:[11,22.990,'#8e6fd6'],Mg:[12,24.305,'#7fae6a'],Al:[13,26.982,'#a9b3bd'],Si:[14,28.085,'#5d7fa8'],P:[15,30.974,'#e08a2c'],S:[16,32.06,'#d8b42a'],Cl:[17,35.45,'#3fae6e'],
 K:[19,39.098,'#9b5fd0'],Ca:[20,40.078,'#5aa8a0'],Ti:[22,47.867,'#8c96a0'],V:[23,50.942,'#8f8fa8'],Cr:[24,51.996,'#7f94b8'],Mn:[25,54.938,'#9c7ac7'],Fe:[26,55.845,'#9a7b5c'],Co:[27,58.933,'#5c74c4'],
 Ni:[28,58.693,'#6fae8c'],Cu:[29,63.546,'#c27840'],Zn:[30,65.38,'#8f9aa6'],Ga:[31,69.723,'#b88a8a'],Ge:[32,72.630,'#7a9a8a'],As:[33,74.922,'#a679c9'],Br:[35,79.904,'#a5442a'],
 Sr:[38,87.62,'#3fa88f'],Zr:[40,91.224,'#7fb0b0'],Nb:[41,92.906,'#6fa0b8'],Mo:[42,95.95,'#5a9ab0'],Ag:[47,107.868,'#b8bcc4'],Cd:[48,112.414,'#d0b85a'],In:[49,114.818,'#a87c74'],
 Sn:[50,118.71,'#7a8590'],Te:[52,127.60,'#c08a3a'],I:[53,126.904,'#7a3fa0'],Cs:[55,132.905,'#c9653b'],Ba:[56,137.327,'#3fa860'],Ce:[58,140.116,'#d0d07a'],
 W:[74,183.84,'#6f7f8f'],Pt:[78,195.084,'#cfd2d8'],Au:[79,196.967,'#d4a72c'],Pb:[82,207.2,'#5a5e70'],Po:[84,208.98,'#8a6fb5'],U:[92,238.029,'#4f8f4f']};
// Yapı türleri. b: [x, y, z, alt örgü]; sys: cub | tet | hex. u parametresi olanlar fonksiyon.
const F4=[[0,0,0],[.5,.5,0],[.5,0,.5],[0,.5,.5]],T8=[];for(const a of[.25,.75])for(const b of[.25,.75])for(const c of[.25,.75])T8.push([a,b,c]);
const TYP={
 sc:{n:'Basit kübik',sb:'Aₕ',sys:'cub',b:()=>[[0,0,0,0]]},
 bcc:{n:'Hacim merkezli kübik (HMK)',sb:'A2',sys:'cub',b:()=>[[0,0,0,0],[.5,.5,.5,0]]},
 fcc:{n:'Yüzey merkezli kübik (YMK)',sb:'A1',sys:'cub',b:()=>F4.map(p=>[...p,0])},
 hcp:{n:'Sıkı paketli altıgen (SPA)',sb:'A3',sys:'hex',b:()=>[[1/3,2/3,.25,0],[2/3,1/3,.75,0]]},
 dia:{n:'Elmas kübik',sb:'A4',sys:'cub',b:()=>[...F4.map(p=>[...p,0]),...F4.map(p=>[p[0]+.25,p[1]+.25,p[2]+.25,0])]},
 gra:{n:'Grafit (altıgen, AB)',sb:'A9',sys:'hex',b:()=>[[0,0,.25,0],[0,0,.75,0],[1/3,2/3,.25,0],[2/3,1/3,.75,0]]},
 nacl:{n:'Kaya tuzu (NaCl)',sb:'B1',sys:'cub',b:()=>[...F4.map(p=>[...p,0]),...F4.map(p=>[(p[0]+.5)%1,p[1],p[2],1])]},
 cscl:{n:'Sezyum klorür (CsCl)',sb:'B2',sys:'cub',b:()=>[[0,0,0,0],[.5,.5,.5,1]]},
 zns:{n:'Çinko sülfür (sfalerit)',sb:'B3',sys:'cub',b:()=>[...F4.map(p=>[...p,0]),...F4.map(p=>[p[0]+.25,p[1]+.25,p[2]+.25,1])]},
 wur:{n:'Vürtzit',sb:'B4',sys:'hex',b:u=>[[1/3,2/3,0,0],[2/3,1/3,.5,0],[1/3,2/3,u,1],[2/3,1/3,.5+u,1]]},
 flu:{n:'Fluorit (CaF₂) ve antifluorit',sb:'C1',sys:'cub',b:()=>[...F4.map(p=>[...p,0]),...T8.map(p=>[...p,1])]},
 rut:{n:'Rutil (TiO₂)',sb:'C4',sys:'tet',b:u=>[[0,0,0,0],[.5,.5,.5,0],[u,u,0,1],[1-u,1-u,0,1],[.5+u,.5-u,.5,1],[.5-u,.5+u,.5,1]]},
 per:{n:'Kübik perovskit (ABO₃)',sb:'E2₁',sys:'cub',b:()=>[[0,0,0,0],[.5,.5,.5,1],[.5,.5,0,2],[.5,0,.5,2],[0,.5,.5,2]]},
 l12:{n:'Düzenli alaşım (Cu₃Au)',sb:'L1₂',sys:'cub',b:()=>[[0,0,0,0],[.5,.5,0,1],[.5,0,.5,1],[0,.5,.5,1]]},
 ozel:{n:'Kendi kristalin',sb:'—',sys:'cub',b:()=>[]}};
// Malzemeler: oda sıcaklığında kafes sabitleri (Å) ve ölçülen yoğunluklar (g/cm³). r: Shannon iyon yarıçapları (Å, yapıdaki koordinasyona göre); q: iyon yükleri.
const MAT={
 po:{n:'Polonyum (α)',t:'sc',sp:['Po'],a:3.352,rho:9.196},
 fe:{n:'Demir (α, ferrit)',t:'bcc',sp:['Fe'],a:2.8665,rho:7.874},cr:{n:'Krom',t:'bcc',sp:['Cr'],a:2.8846,rho:7.19},mo:{n:'Molibden',t:'bcc',sp:['Mo'],a:3.1470,rho:10.28},
 w:{n:'Tungsten',t:'bcc',sp:['W'],a:3.1652,rho:19.25},nb:{n:'Niyobyum',t:'bcc',sp:['Nb'],a:3.3004,rho:8.57},na:{n:'Sodyum',t:'bcc',sp:['Na'],a:4.2906,rho:0.968},
 k:{n:'Potasyum',t:'bcc',sp:['K'],a:5.328,rho:0.862},li:{n:'Lityum',t:'bcc',sp:['Li'],a:3.5100,rho:0.534},
 cu:{n:'Bakır',t:'fcc',sp:['Cu'],a:3.6149,rho:8.96},al:{n:'Alüminyum',t:'fcc',sp:['Al'],a:4.0495,rho:2.70},au:{n:'Altın',t:'fcc',sp:['Au'],a:4.0786,rho:19.30},
 ag:{n:'Gümüş',t:'fcc',sp:['Ag'],a:4.0862,rho:10.49},ni:{n:'Nikel',t:'fcc',sp:['Ni'],a:3.5240,rho:8.908},pb:{n:'Kurşun',t:'fcc',sp:['Pb'],a:4.9508,rho:11.34},
 pt:{n:'Platin',t:'fcc',sp:['Pt'],a:3.9242,rho:21.45},ca:{n:'Kalsiyum',t:'fcc',sp:['Ca'],a:5.5884,rho:1.55},feg:{n:'Demir (γ, östenit, 1000 °C)',t:'fcc',sp:['Fe'],a:3.647,rho:null},
 mg:{n:'Magnezyum',t:'hcp',sp:['Mg'],a:3.2094,c:5.2108,rho:1.738},ti:{n:'Titanyum (α)',t:'hcp',sp:['Ti'],a:2.9508,c:4.6855,rho:4.506},zn:{n:'Çinko',t:'hcp',sp:['Zn'],a:2.6649,c:4.9468,rho:7.14},
 co:{n:'Kobalt (α)',t:'hcp',sp:['Co'],a:2.5071,c:4.0695,rho:8.90},cd:{n:'Kadmiyum',t:'hcp',sp:['Cd'],a:2.9794,c:5.6186,rho:8.65},zr:{n:'Zirkonyum',t:'hcp',sp:['Zr'],a:3.2316,c:5.1475,rho:6.52},
 be:{n:'Berilyum',t:'hcp',sp:['Be'],a:2.2858,c:3.5843,rho:1.85},
 c:{n:'Elmas',t:'dia',sp:['C'],a:3.5668,rho:3.515},si:{n:'Silisyum',t:'dia',sp:['Si'],a:5.4310,rho:2.329},ge:{n:'Germanyum',t:'dia',sp:['Ge'],a:5.6579,rho:5.323},
 sn:{n:'Kalay (α, gri)',t:'dia',sp:['Sn'],a:6.4892,rho:5.769},gra:{n:'Grafit',t:'gra',sp:['C'],a:2.461,c:6.708,rho:2.26},
 nacl:{n:'Sodyum klorür (halit)',t:'nacl',sp:['Na','Cl'],q:[1,-1],r:[1.02,1.81],a:5.6402,rho:2.165},kcl:{n:'Potasyum klorür (silvit)',t:'nacl',sp:['K','Cl'],q:[1,-1],r:[1.38,1.81],a:6.2931,rho:1.984},
 lif:{n:'Lityum florür',t:'nacl',sp:['Li','F'],q:[1,-1],r:[0.76,1.33],a:4.0263,rho:2.635},mgo:{n:'Magnezyum oksit (periklaz)',t:'nacl',sp:['Mg','O'],q:[2,-2],r:[0.72,1.40],a:4.2112,rho:3.58},
 cao:{n:'Kalsiyum oksit (sönmemiş kireç)',t:'nacl',sp:['Ca','O'],q:[2,-2],r:[1.00,1.40],a:4.8105,rho:3.34},pbs:{n:'Kurşun sülfür (galen)',t:'nacl',sp:['Pb','S'],q:[2,-2],r:[1.19,1.84],a:5.936,rho:7.60},
 agcl:{n:'Gümüş klorür',t:'nacl',sp:['Ag','Cl'],q:[1,-1],r:[1.15,1.81],a:5.5463,rho:5.56},kbr:{n:'Potasyum bromür',t:'nacl',sp:['K','Br'],q:[1,-1],r:[1.38,1.96],a:6.600,rho:2.74},
 cscl:{n:'Sezyum klorür',t:'cscl',sp:['Cs','Cl'],q:[1,-1],r:[1.74,1.81],a:4.123,rho:3.988},csbr:{n:'Sezyum bromür',t:'cscl',sp:['Cs','Br'],q:[1,-1],r:[1.74,1.96],a:4.296,rho:4.44},
 csi:{n:'Sezyum iyodür',t:'cscl',sp:['Cs','I'],q:[1,-1],r:[1.74,2.20],a:4.567,rho:4.51},
 zns:{n:'Çinko sülfür (sfalerit)',t:'zns',sp:['Zn','S'],q:[2,-2],r:[0.60,1.84],a:5.4093,rho:4.09},gaas:{n:'Galyum arsenür',t:'zns',sp:['Ga','As'],a:5.6533,rho:5.3176},
 inp:{n:'İndiyum fosfür',t:'zns',sp:['In','P'],a:5.8687,rho:4.81},inas:{n:'İndiyum arsenür',t:'zns',sp:['In','As'],a:6.0583,rho:5.67},gap:{n:'Galyum fosfür',t:'zns',sp:['Ga','P'],a:5.4505,rho:4.138},
 cdte:{n:'Kadmiyum tellür',t:'zns',sp:['Cd','Te'],a:6.481,rho:5.85},sic:{n:'Silisyum karbür (3C)',t:'zns',sp:['Si','C'],a:4.3596,rho:3.21},bn:{n:'Bor nitrür (kübik)',t:'zns',sp:['B','N'],a:3.6157,rho:3.45},
 zno:{n:'Çinko oksit (zinkit)',t:'wur',sp:['Zn','O'],q:[2,-2],r:[0.60,1.38],a:3.2498,c:5.2066,u:0.3819,rho:5.606},gan:{n:'Galyum nitrür',t:'wur',sp:['Ga','N'],a:3.189,c:5.185,u:0.377,rho:6.15},
 aln:{n:'Alüminyum nitrür',t:'wur',sp:['Al','N'],a:3.112,c:4.982,u:0.382,rho:3.255},cds:{n:'Kadmiyum sülfür (grinokit)',t:'wur',sp:['Cd','S'],a:4.1367,c:6.7161,u:0.377,rho:4.82},
 caf2:{n:'Kalsiyum florür (fluorit)',t:'flu',sp:['Ca','F'],q:[2,-1],r:[1.12,1.31],a:5.4626,rho:3.18},baf2:{n:'Baryum florür',t:'flu',sp:['Ba','F'],q:[2,-1],r:[1.42,1.31],a:6.2001,rho:4.89},
 uo2:{n:'Uranyum dioksit (nükleer yakıt)',t:'flu',sp:['U','O'],q:[4,-2],r:[1.00,1.38],a:5.4704,rho:10.97},ceo2:{n:'Seryum dioksit',t:'flu',sp:['Ce','O'],q:[4,-2],r:[0.97,1.38],a:5.411,rho:7.215},
 li2o:{n:'Lityum oksit (antifluorit)',t:'flu',sp:['O','Li'],q:[-2,1],r:[1.40,0.59],a:4.6114,rho:2.013},
 tio2:{n:'Titanyum dioksit (rutil)',t:'rut',sp:['Ti','O'],q:[4,-2],r:[0.605,1.40],a:4.5937,c:2.9587,u:0.3048,rho:4.25},sno2:{n:'Kalay dioksit (kasiterit)',t:'rut',sp:['Sn','O'],q:[4,-2],r:[0.69,1.40],a:4.7374,c:3.1864,u:0.3057,rho:6.95},
 mgf2:{n:'Magnezyum florür (sellait)',t:'rut',sp:['Mg','F'],q:[2,-1],r:[0.72,1.33],a:4.6213,c:3.0519,u:0.303,rho:3.177},
 srtio3:{n:'Stronsiyum titanat (perovskit)',t:'per',sp:['Sr','Ti','O'],q:[2,4,-2],r:[1.44,0.605,1.40],a:3.905,rho:5.12},
 cu3au:{n:'Cu₃Au (düzenli alaşım)',t:'l12',sp:['Au','Cu'],a:3.7493,rho:null}};
const GROUPS=[['Metaller · HMK',['fe','cr','mo','w','nb','na','k','li']],['Metaller · YMK',['cu','al','au','ag','ni','pb','pt','ca','feg']],['Metaller · SPA',['mg','ti','zn','co','cd','zr','be']],
 ['Basit kübik',['po']],['Kovalent ağlar',['c','si','ge','sn','gra']],['Kaya tuzu (B1)',['nacl','kcl','lif','mgo','cao','pbs','agcl','kbr']],['CsCl (B2)',['cscl','csbr','csi']],
 ['Sfalerit (B3)',['zns','gaas','inp','inas','gap','cdte','sic','bn']],['Vürtzit (B4)',['zno','gan','aln','cds']],['Fluorit (C1)',['caf2','baf2','uo2','ceo2','li2o']],['Rutil (C4)',['tio2','sno2','mgf2']],['Perovskit ve alaşım',['srtio3','cu3au']]];
// ---- geometri
const sysOf=m=>m.t==='ozel'?m.sys:TYP[m.t].sys;
function lat(m){const a=m.a,c=m.c||m.a,s=sysOf(m);if(s==='hex')return[[a,0,0],[-a/2,a*Math.sqrt(3)/2,0],[0,0,c]];return[[a,0,0],[0,a,0],[0,0,s==='tet'?c:a]];}
function basis(m){return(m.t==='ozel'?m.b:TYP[m.t].b(m.u)).map(q=>[((q[0]%1)+1)%1,((q[1]%1)+1)%1,((q[2]%1)+1)%1,q[3]]);}
const cart=(L,f)=>[0,1,2].map(i=>f[0]*L[0][i]+f[1]*L[1][i]+f[2]*L[2][i]);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=a=>{const l=Math.hypot(...a);return a.map(v=>v/l);};
const dist=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);
function vol(m){const[a,b,c]=lat(m);return Math.abs(dot(a,crs(b,c)));}
function recip(m){const[a,b,c]=lat(m),V=dot(a,crs(b,c));return[crs(b,c).map(v=>v/V),crs(c,a).map(v=>v/V),crs(a,b).map(v=>v/V)];}
const Gv=(m,h)=>{const R=recip(m);return[0,1,2].map(i=>h[0]*R[0][i]+h[1]*R[1][i]+h[2]*R[2][i]);};
const dhkl=(m,h,k,l)=>1/Math.hypot(...Gv(m,[h,k,l]));
function angPl(m,h1,h2){const a=Gv(m,h1),b=Gv(m,h2);return Math.acos(Math.max(-1,Math.min(1,dot(a,b)/Math.hypot(...a)/Math.hypot(...b))))*180/Math.PI;}
// komşular: i. taban atomundan R içindeki bütün atomlar (vektör, uzaklık, alt örgü, taban indisi)
function neigh(m,i,R){const L=lat(m),B=basis(m),o=cart(L,B[i]),out=[];const n=[0,1,2].map(k=>Math.ceil(R/(Math.hypot(...L[k])*0.5))+1);
 const[ax,by,cz]=[Math.hypot(...L[0]),Math.hypot(...L[1]),Math.hypot(...L[2])];const nx=Math.ceil(R/ax*1.2)+1,ny=Math.ceil(R/by*1.2)+1,nz=Math.ceil(R/cz)+1;
 for(let x=-nx;x<=nx;x++)for(let y=-ny;y<=ny;y++)for(let z=-nz;z<=nz;z++)B.forEach((q,j)=>{const p=cart(L,[q[0]+x,q[1]+y,q[2]+z]),v=sub(p,o),d=Math.hypot(...v);if(d>1e-6&&d<=R)out.push({v,d,s:q[3],j});});
 return out.sort((u,w)=>u.d-w.d);}
function shells(m,i=0,R){if(!basis(m).length)return[];R=R||2.1*Math.max(m.a,m.c||0);const sh=[];for(const e of neigh(m,i,R)){const l=sh[sh.length-1];if(l&&e.d-l.d<0.015*l.d){l.n++;l.sp[e.s]=(l.sp[e.s]||0)+1;l.v.push(e.v);}else sh.push({d:e.d,n:1,sp:{[e.s]:1},v:[e.v]});}return sh;}
// ilk kabuk: önce karşı alt örgüden en yakınlar (iyonik ve ikili yapılarda), yoksa genel
function firstShell(m,i){const B=basis(m),s0=B[i][3],multi=new Set(B.map(q=>q[3])).size>1,sh=shells(m,i);if(!sh.length)return null;
 if(multi){const o=neigh(m,i,2.2*Math.max(m.a,m.c||0)).filter(e=>e.s!==s0);if(o.length){const d0=o[0].d,f=o.filter(e=>e.d<d0*1.08);return{d:d0,n:f.length,v:f.map(e=>e.v),sp:{[f[0].s]:f.length},dmax:f[f.length-1].d};}}
 return{...sh[0],dmax:sh[0].d};}
function radii(m){if(m.r)return m.r;const B=basis(m);if(!B.length)return[1];const nn=shells(m,0)[0].d;return m.sp.map(()=>nn/2);}
function formula(m){const B=basis(m),cnt=m.sp.map((_,k)=>B.filter(q=>q[3]===k).length);const g=(a,b)=>b?g(b,a%b):a;const G=cnt.filter(v=>v).reduce(g,0)||1;return{cnt,G,red:cnt.map(v=>v/G)};}
const SUBD='₀₁₂₃₄₅₆₇₈₉';const subN=n=>n===1?'':String(n).split('').map(d=>SUBD[d]).join('');
function fstr(m){const f=formula(m);return m.sp.map((s,k)=>f.red[k]?s+subN(f.red[k]):'').join('')||'—';}
function props(m){const B=basis(m),V=vol(m);if(!B.length)return{V,Z:0,rho:0,pf:0,cn:0,nn:0,r:[1],fu:0,q:0};const r=radii(m),mass=B.reduce((s,q)=>s+SP[m.sp[q[3]]][1],0),f=formula(m);
 const pf=B.reduce((s,q)=>s+4/3*Math.PI*r[q[3]]**3,0)/V,fs=firstShell(m,0),q=m.q?B.reduce((s,b)=>s+m.q[b[3]],0):0;
 return{V,Z:B.length,fu:f.G,rho:mass/(NA*V*1e-24),pf,cn:fs.n,nn:fs.d,r,ratio:m.sp.length>1&&m.r?Math.min(...m.r)/Math.max(...m.r):null,ca:m.c?m.c/m.a:null,q,mass};}
// ---- düzlem ve doğrultu yoğunlukları
function planeDensity(m,h){const B=basis(m),on=B.filter(q=>{const v=h[0]*q[0]+h[1]*q[1]+h[2]*q[2];return Math.abs(v-Math.round(v))<1e-6;}).length;return{on,d:dhkl(m,...h),rho:on*dhkl(m,...h)/vol(m)};}
function lineDensity(m,u){const B=basis(m),L=lat(m),len=Math.hypot(...cart(L,u));let n=0;const uu=dot(u,u);
 for(const q of B){let hit=false;for(let x=-2;x<=2&&!hit;x++)for(let y=-2;y<=2&&!hit;y++)for(let z=-2;z<=2&&!hit;z++){const f=[q[0]+x,q[1]+y,q[2]+z],t=dot(f,u)/uu;if(t<-1e-9||t>1-1e-9)continue;if(Math.hypot(f[0]-t*u[0],f[1]-t*u[1],f[2]-t*u[2])<1e-6)hit=true;}if(hit)n++;}
 return{n,len,rho:n/len};}
// düzlemdeki atom deseni: h·f ≈ n0 olan atomların düzlem koordinatları
function planeAtoms(m,h,n0,R){const B=basis(m),L=lat(m),G=Gv(m,h),gn=nrm(G),d=1/Math.hypot(...G);let e1=crs(gn,[0,0,1]);if(Math.hypot(...e1)<1e-6)e1=crs(gn,[0,1,0]);e1=nrm(e1);const e2=crs(gn,e1);
 const o=gn.map(v=>v*n0*d),pts=[],N=Math.ceil(R/Math.min(m.a,m.c||m.a))+2;
 for(let x=-N;x<=N;x++)for(let y=-N;y<=N;y++)for(let z=-N;z<=N;z++)for(const q of B){const f=[q[0]+x,q[1]+y,q[2]+z],s=h[0]*f[0]+h[1]*f[1]+h[2]*f[2];if(Math.abs(s-n0)>1e-6)continue;const p=sub(cart(L,f),o),u=dot(p,e1),v=dot(p,e2);if(Math.abs(u)<=R&&Math.abs(v)<=R)pts.push([u,v,q[3]]);}
 return{pts,d};}
// ---- boşluklar (arayer konumları) ve en büyük sığan küre
const VOIDS={fcc:{oct:[[.5,.5,.5],[.5,0,0],[0,.5,0],[0,0,.5]],tet:T8},bcc:{oct:[[.5,.5,0],[.5,0,.5],[0,.5,.5],[.5,0,0],[0,.5,0],[0,0,.5]],tet:[[.5,.25,0],[.5,.75,0],[.25,.5,0],[.75,.5,0],[.5,0,.25],[.5,0,.75],[.25,0,.5],[.75,0,.5],[0,.5,.25],[0,.5,.75],[0,.25,.5],[0,.75,.5]]},
 hcp:{oct:[[0,0,0],[0,0,.5]],tet:[[1/3,2/3,.625],[1/3,2/3,.875],[2/3,1/3,.125],[2/3,1/3,.375]]}};
function holeR(m,f){const L=lat(m),B=basis(m),p=cart(L,f),r=radii(m);let best=Infinity,cnt=0;const dl=[];
 for(let x=-2;x<=2;x++)for(let y=-2;y<=2;y++)for(let z=-2;z<=2;z++)B.forEach(q=>{const d=dist(cart(L,[q[0]+x,q[1]+y,q[2]+z]),p)-r[q[3]];dl.push(d);if(d<best)best=d;});cnt=dl.filter(d=>d<best+1e-6+0.02*Math.abs(best)).length;return{r:best,n:cnt};}
// ---- istif dizisi (A, B, C)
function stackInfo(seq){seq=(seq||'').toUpperCase().replace(/[^ABC]/g,'');const n=seq.length;if(n<2)return{ok:false,why:'En az iki katman gerekir.'};
 for(let i=0;i<n;i++)if(seq[i]===seq[(i+1)%n])return{ok:false,why:'Ardışık iki katman aynı konumda olamaz ('+seq[i]+seq[(i+1)%n]+'), çünkü küreler üst üste biner.'};
 const hc=[...seq].map((s,i)=>seq[(i-1+n)%n]===seq[(i+1)%n]?'h':'c');const hx=hc.filter(c=>c==='h').length/n;
 let per=n;for(let p=1;p<=n;p++){if(n%p)continue;let ok=true;for(let i=0;i<n;i++){const sh=(seq.charCodeAt(i)-seq.charCodeAt(i%p)+3)%3;if(i>=p&&sh!==((seq.charCodeAt(i)-seq.charCodeAt(i-p)+3)%3)){ok=false;break;}}if(ok&&[...seq].every((s,i)=>i<p||s===seq[i-p])){per=p;break;}}
 const name=hx===0?'YMK (3C)':hx===1?'SPA (2H)':(hc.join('')).replace(/(.+?)\1+$/,'$1');return{ok:true,seq,n,hc:hc.join(''),hx,per,name};}
function stackPF(seq,a=1){const S=stackInfo(seq);if(!S.ok)return null;const off={A:[0,0],B:[a/2,a/(2*Math.sqrt(3))],C:[a,a/Math.sqrt(3)]},h=a*Math.sqrt(2/3);// her katmanda bir küre / iki boyutlu altıgen hücre
 const pts=[...S.seq].map((s,i)=>[off[s][0],off[s][1],i*h]);const A2=a*a*Math.sqrt(3)/2,V=A2*h*S.n;// en yakın uzaklığı denetle
 let dmin=Infinity;const L=[[a,0,0],[a/2,a*Math.sqrt(3)/2,0],[0,0,h*S.n]];for(let i=0;i<pts.length;i++)for(let j=0;j<pts.length;j++)for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){if(i===j&&!x&&!y&&!z)continue;const p=[0,1,2].map(k=>pts[j][k]+x*L[0][k]+y*L[1][k]+z*L[2][k]);dmin=Math.min(dmin,dist(p,pts[i]));}
 return{pf:S.n*4/3*Math.PI*(dmin/2)**3/V,dmin,c:h*S.n};}
// ---- yarıçap oranı: çokyüzlü boşluğunun kritik oranı (sayısal)
const POLY={3:[[1,0,0],[-.5,Math.sqrt(3)/2,0],[-.5,-Math.sqrt(3)/2,0]],4:[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]],6:[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]],8:[[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]]};
function critRatio(cn){const P=POLY[cn].map(nrm);let dmin=Infinity;for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)dmin=Math.min(dmin,dist(P[i],P[j]));const R=dmin/2;return(1-R)/R;}// anyonlar birbirine değer: R = yarıçap, merkez uzaklığı 1
function cnFromRatio(x){return x<0.155?2:x<0.225?3:x<0.414?4:x<0.732?6:x<1?8:12;}
// ---- X-ışını toz kırınımı
const TUBES={Cr:2.2910,Fe:1.9373,Co:1.7890,Cu:1.5406,Mo:0.7093,Ag:0.5594};
const ff=(Z,s)=>Z*(0.62*Math.exp(-11*s*s)+0.38*Math.exp(-1.3*s*s));// nitel atom saçılma çarpanı (s = sinθ/λ)
function eln(m,k){return SP[m.sp[k]][0]-((m.q&&m.q[k])||0);}
function Fhkl(m,h,k,l,s){let re=0,im=0;for(const q of basis(m)){const f=s==null?eln(m,q[3]):ff(eln(m,q[3]),s),ph=2*Math.PI*(h*q[0]+k*q[1]+l*q[2]);re+=f*Math.cos(ph);im+=f*Math.sin(ph);}return[re,im];}
function famKey(m,h){const s=sysOf(m),a=h.map(Math.abs);if(s==='cub')return a.slice().sort((x,y)=>y-x).join(',');if(s==='tet')return[Math.max(a[0],a[1]),Math.min(a[0],a[1]),a[2]].join(',');return h.join(',');}
function xrd(m,lam,tmax=150){const out=[];if(!basis(m).length)return out;const dmin=lam/(2*Math.sin(tmax/2*Math.PI/180)),L=lat(m),H=[0,1,2].map(k=>Math.ceil(Math.hypot(...L[k])/dmin)+1);
 for(let h=-H[0];h<=H[0];h++)for(let k=-H[1];k<=H[1];k++)for(let l=-H[2];l<=H[2];l++){if(!h&&!k&&!l)continue;const d=dhkl(m,h,k,l);if(d<dmin)continue;const s=1/(2*d),F=Fhkl(m,h,k,l,s),F2=F[0]**2+F[1]**2;if(F2<1e-6)continue;
  const th=Math.asin(lam/(2*d)),LP=(1+Math.cos(2*th)**2)/(Math.sin(th)**2*Math.cos(th)),I=F2*LP*Math.exp(-2*0.4*s*s);
  let p=out.find(p=>Math.abs(p.d-d)<1e-5*d);if(!p){p={d,tt:2*th*180/Math.PI,I:0,mult:0,hkl:[h,k,l],sc:-1};out.push(p);}p.I+=I;p.mult++;const sc=(h>=0)*4+(k>=0)*2+(l>=0)+(h>=k?.5:0)+(k>=l&&sysOf(m)==='cub'?.25:0);if(sc>p.sc){p.sc=sc;p.hkl=[h,k,l];}}
 const mx=Math.max(...out.map(p=>p.I));out.forEach(p=>p.I=100*p.I/mx);return out.filter(p=>p.I>0.05).sort((a,b)=>a.tt-b.tt);}
const scherrer=(L_nm,lam,tt)=>0.9*lam/(L_nm*10*Math.cos(tt/2*Math.PI/180))*180/Math.PI;// FWHM, derece (2θ)
function profile(pk,lam,Lnm,t0,t1,n){const y=new Float64Array(n),inst=0.08;for(const p of pk){const w=Math.hypot(Lnm?scherrer(Lnm,lam,p.tt):0,inst),sg=w/2.3548;const i0=Math.max(0,Math.floor((p.tt-5*w-t0)/(t1-t0)*(n-1))),i1=Math.min(n-1,Math.ceil((p.tt+5*w-t0)/(t1-t0)*(n-1)));
 for(let i=i0;i<=i1;i++){const x=t0+(t1-t0)*i/(n-1);y[i]+=p.I*Math.exp(-0.5*((x-p.tt)/sg)**2);}}return y;}
const vegard=(a1,a2,x)=>(1-x)*a1+x*a2;
// ---- sınama
function runTests(){const rows=[],P=(n,c,q,r,e,ok)=>rows.push([n,c,q,r,e,ok?'geçti':'kaldı']);const f=(v,d=3)=>(Math.round(v*10**d)/10**d).toFixed(d).replace('.',',').replace('-','−');
 const PF={sc:Math.PI/6,bcc:Math.sqrt(3)*Math.PI/8,fcc:Math.PI/(3*Math.sqrt(2)),dia:Math.sqrt(3)*Math.PI/16};
 {const v=['po','fe','cu','si'].map(k=>props(MAT[k]).pf),e=['sc','bcc','fcc','dia'].map(t=>PF[t]);P('Doluluk oranı','basit kübik · HMK · YMK · elmas','π/6 · √3π/8 · π/(3√2) · √3π/16',v.map(x=>f(x,4)).join(' · '),e.map(x=>f(x,4)).join(' · '),v.every((x,i)=>Math.abs(x-e[i])<1e-9));}
 {const m={...MAT.mg,c:MAT.mg.a*Math.sqrt(8/3)},p=props(m);P('İdeal SPA','c/a = √(8/3) = 1,633','doluluk · koordinasyon',f(p.pf,4)+' · '+p.cn,f(PF.fcc,4)+' · 12',Math.abs(p.pf-PF.fcc)<1e-9&&p.cn===12);}
 {const L=[['po',6],['fe',8],['cu',12],['nacl',6],['cscl',8],['c',4],['zns',4],['gra',3],['zno',4],['tio2',6]],v=L.map(([k])=>props(MAT[k]).cn);
  P('Koordinasyon sayısı','Po · Fe · Cu · NaCl · CsCl · elmas · ZnS · grafit · ZnO · TiO₂','en yakın komşu sayısı',v.join(' · '),L.map(x=>x[1]).join(' · '),v.every((x,i)=>x===L[i][1]));}
 {const m=MAT.caf2,B=basis(m),iF=B.findIndex(q=>q[3]===1),pe=MAT.srtio3,Bp=basis(pe),cA=firstShell(m,0).n,cF=firstShell(m,iF).n,cTi=firstShell(pe,1).n,oSr=neigh(pe,0,3).filter(e=>e.s===2&&e.d<2.8).length;
  P('Koordinasyon (karma yapılar)','CaF₂: Ca ve F · SrTiO₃: Ti–O ve Sr–O','Ca · F · Ti · Sr',[cA,cF,cTi,oSr].join(' · '),'8 · 4 · 6 · 12',cA===8&&cF===4&&cTi===6&&oSr===12);}
 {let w=0,wk='',n=0;for(const k in MAT){const m=MAT[k];if(!m.rho)continue;n++;const e=Math.abs(props(m).rho/m.rho-1);if(e>w){w=e;wk=m.n;}}P('Yoğunluk','katalogdaki '+n+' malzeme: kafes sabitinden hesap / ölçülen','en büyük göreli fark','%'+f(100*w,2)+' ('+wk+')','< %2',w<0.02);}
 {const m=MAT.fe,N=2*SP.Fe[1]/(m.rho*(m.a*1e-8)**3);P('Avogadro sayısı','α-demirin kafes sabiti ve yoğunluğundan','N = 2M/(ρa³)',f(N/1e23,4)+'×10²³',f(NA/1e23,4)+'×10²³',Math.abs(N/NA-1)<2e-3);}
 {const lam=TUBES.Cu,L=[['cu','1,1,1',43.30],['cu','2,0,0',50.43],['fe','1,1,0',44.67],['si','1,1,1',28.44],['nacl','2,0,0',31.70],['gra','0,0,2',26.55],['zno','1,0,1',36.25],['tio2','1,1,0',27.45]];
  const v=L.map(([k,h])=>{const hh=h.split(',').map(Number);return 2*Math.asin(lam/(2*dhkl(MAT[k],...hh)))*180/Math.PI;});
  P('Bragg açısı 2θ (Cu Kα)','Cu(111) · Cu(200) · Fe(110) · Si(111) · NaCl(200) · grafit(002) · ZnO(101) · TiO₂(110)','2θ (°)',v.map(x=>f(x,2)).join(' · '),L.map(x=>f(x[2],2)).join(' · '),v.every((x,i)=>Math.abs(x-L[i][2])<0.06));}
 {const A=(k,h)=>Math.hypot(...Fhkl(MAT[k],...h,null));const v=[A('cu',[1,0,0]),A('fe',[1,1,1]),A('si',[2,0,0]),A('cscl',[1,0,0]),A('caf2',[2,0,0])];
  P('Sönen ve zayıf yansımalar','YMK(100) · HMK(111) · elmas(200) · CsCl(100) · CaF₂(200)','|F| (elektron)',v.map(x=>f(x,1)).join(' · '),'0 · 0 · 0 · 54 − 18 = 36 · |4·18 − 8·10| = 8',v[0]<1e-9&&v[1]<1e-9&&v[2]<1e-9&&Math.abs(v[3]-36)<1e-9&&Math.abs(v[4]-8)<1e-9);}
 {const m={...MAT.zno,c:MAT.zno.a*Math.sqrt(8/3),u:0.375},fs=firstShell(m,0),ds=fs.v.map(v=>Math.hypot(...v)),ang=Math.acos(dot(fs.v[0],fs.v[1])/ds[0]/ds[1])*180/Math.PI;
  P('İdeal vürtzit','u = 3/8, c/a = √(8/3)','bağ sayısı · bağ boyu farkı · bağ açısı',fs.n+' · '+f(Math.max(...ds)-Math.min(...ds),6)+' · '+f(ang,2)+'°','4 · 0 · 109,47°',fs.n===4&&Math.max(...ds)-Math.min(...ds)<1e-9&&Math.abs(ang-109.4712)<0.01);}
 {const o=neigh(MAT.tio2,0,2.2).filter(e=>e.s===1),s=o.filter(e=>e.d<1.96),l=o.filter(e=>e.d>=1.96);P('Rutilde TiO₆ sekizyüzlüsü','TiO₂, u = 0,3048','4 kısa + 2 uzun Ti–O bağı (Å)',s.length+' × '+f(s[0].d,3)+' + '+l.length+' × '+f(l[0].d,3),'4 × 1,949 + 2 × 1,980 (ölçülen)',s.length===4&&l.length===2&&Math.abs(s[0].d-1.949)<0.005&&Math.abs(l[0].d-1.980)<0.005);}
 {const v=[3,4,6,8].map(critRatio),e=[2/Math.sqrt(3)-1,Math.sqrt(1.5)-1,Math.SQRT2-1,Math.sqrt(3)-1];P('Yarıçap oranı sınırları','üçgen · dörtyüzlü · sekizyüzlü · küp; anyonlar birbirine değiyor','r₊/r₋ (sayısal)',v.map(x=>f(x,3)).join(' · '),'0,155 · 0,225 · 0,414 · 0,732',v.every((x,i)=>Math.abs(x-e[i])<1e-9));}
 {const R=(k,t,f2)=>holeR(MAT[k],f2).r/radii(MAT[k])[0];const v=[R('cu','fcc',[.5,.5,.5]),R('cu','fcc',[.25,.25,.25]),R('fe','bcc',[.5,.5,0]),R('fe','bcc',[.5,.25,0]),R('mg','hcp',VOIDS.hcp.oct[0])];
  P('Boşluk yarıçapları','YMK sekizyüzlü · YMK dörtyüzlü · HMK sekizyüzlü · HMK dörtyüzlü · SPA sekizyüzlü','r_boşluk / r_atom',v.map(x=>f(x,3)).join(' · '),'0,414 · 0,225 · 0,155 · 0,291 · ≈ 0,414',[0.4142,0.2247,0.1547,0.2910].every((e,i)=>Math.abs(v[i]-e)<1e-3)&&Math.abs(v[4]-0.414)<0.01);}
 {const L=[['ABC',0],['AB',1],['ABAC',0.5],['ABCB',0.5],['ABCACB',1/3]],v=L.map(([s])=>stackInfo(s).hx),pf=L.map(([s])=>stackPF(s).pf);
  P('İstif dizileri','ABC · AB · ABAC · ABCB · ABCACB (6H-SiC)','altıgenlik · doluluk',v.map(x=>'%'+f(100*x,0)).join(' · ')+' · '+f(Math.min(...pf),4)+'–'+f(Math.max(...pf),4),'%0 · %100 · %50 · %50 · %33 · hepsi 0,7405',v.every((x,i)=>Math.abs(x-L[i][1])<1e-9)&&pf.every(x=>Math.abs(x-PF.fcc)<1e-9)&&!stackInfo('ABBA').ok);}
 {const a=MAT.cu.a,v=[planeDensity(MAT.cu,[1,1,1]).rho*a*a,planeDensity(MAT.cu,[1,0,0]).rho*a*a,planeDensity(MAT.cu,[1,1,0]).rho*a*a,planeDensity(MAT.cu,[2,0,0]).rho*a*a,lineDensity(MAT.cu,[1,1,0]).rho*a];
  P('Düzlem ve doğrultu yoğunluğu (YMK)','(111) · (100) · (110) · (200) düzlemi; [110] doğrultusu','atom/a² · atom/a',v.map(x=>f(x,3)).join(' · '),'4/√3 = 2,309 · 2 · √2 = 1,414 · 2 · √2',Math.abs(v[0]-4/Math.sqrt(3))<1e-9&&Math.abs(v[1]-2)<1e-9&&Math.abs(v[2]-Math.SQRT2)<1e-9&&Math.abs(v[3]-2)<1e-9&&Math.abs(v[4]-Math.SQRT2)<1e-9);}
 {const v=[angPl(MAT.cu,[1,0,0],[1,1,1]),angPl(MAT.cu,[1,1,0],[1,1,1]),angPl(MAT.mg,[0,0,1],[1,0,0]),angPl(MAT.tio2,[1,1,0],[1,0,1])];
  const g1=Gv(MAT.tio2,[1,1,0]),g2=Gv(MAT.tio2,[1,0,1]),ex=Math.acos((1/MAT.tio2.a**2)/(Math.hypot(...g1)*Math.hypot(...g2)))*180/Math.PI;
  P('Düzlemler arası açı','kübik (100)/(111) · (110)/(111) · SPA (001)/(100) · rutil (110)/(101)','açı (°)',v.map(x=>f(x,2)).join(' · '),'54,74 · 35,26 · 90,00 · '+f(ex,2),Math.abs(v[0]-54.7356)<0.01&&Math.abs(v[1]-35.2644)<0.01&&Math.abs(v[2]-90)<1e-9&&Math.abs(v[3]-ex)<1e-9);}
 {const lam=TUBES.Cu,pk=[{tt:43.3,I:100}],n=20001,t0=42,t1=44.6,y=profile(pk,lam,20,t0,t1,n);let mx=0;for(const v of y)mx=Math.max(mx,v);let a=-1,b=-1;for(let i=0;i<n;i++)if(y[i]>=mx/2){if(a<0)a=i;b=i;}
  const fw=(b-a)*(t1-t0)/(n-1),exp=Math.hypot(scherrer(20,lam,43.3),0.08),Lb=0.9*lam/((Math.sqrt(fw*fw-0.08**2))*Math.PI/180*Math.cos(43.3/2*Math.PI/180))/10;
  P('Scherrer genişlemesi','20 nm’lik bakır taneleri, (111), cihaz genişliği 0,08°','tepe genişliği (°) · geri bulunan tane boyu (nm)',f(fw,3)+' · '+f(Lb,1),f(exp,3)+' · 20,0',Math.abs(fw-exp)<0.002&&Math.abs(Lb-20)<0.3);}
 {const x=(MAT.inp.a-MAT.gaas.a)/(MAT.inas.a-MAT.gaas.a);P('Vegard yasası','InₓGa₁₋ₓAs’nin InP’ye örgü uyumu','indiyum oranı x',f(x,3),'≈ 0,53 (In₀,₅₃Ga₀,₄₇As)',Math.abs(x-0.532)<0.005);}
 {let bad=0,n=0;for(const k in MAT){const m=MAT[k];if(!m.q)continue;n++;if(props(m).q!==0)bad++;}P('Elektrik yükü','iyonik '+n+' malzeme','birim hücredeki toplam yük',bad?bad+' malzemede yük var':'hepsinde 0','0',bad===0);}
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={SP,TYP,MAT,GROUPS,lat,basis,cart,vol,recip,dhkl,angPl,neigh,shells,firstShell,radii,formula,fstr,props,planeDensity,lineDensity,planeAtoms,VOIDS,holeR,stackInfo,stackPF,critRatio,cnFromRatio,TUBES,Fhkl,xrd,scherrer,profile,vegard,runTests,NA};
