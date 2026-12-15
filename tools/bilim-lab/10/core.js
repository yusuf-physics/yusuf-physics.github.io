/*CORE-START*/
// ---- Bilim Lab 10 · Fraktallar: Mandelbrot/Julia, L-sistemleri, kutu sayma ----
// kaçış zamanı; düzgün (smooth) iterasyon sayısı; içerideyse -1
function escape(zx,zy,cx,cy,max){let x=zx,y=zy,x2=x*x,y2=y*y,n=0;
 while(n<max&&x2+y2<=256){y=2*x*y+cy;x=x2-y2+cx;x2=x*x;y2=y*y;n++;}
 if(n>=max)return -1;return n+1-Math.log2(0.5*Math.log2(x2+y2));}
// ana kardiyoid ve periyot-2 diski: hızlı içerde testi
function inMainBulbs(cx,cy){const q=(cx-0.25)**2+cy*cy;if(q*(q+(cx-0.25))<=0.25*cy*cy)return true;return (cx+1)**2+cy*cy<=1/16;}
function mandel(cx,cy,max){return inMainBulbs(cx,cy)?-1:escape(0,0,cx,cy,max);}
function orbit(zx,zy,cx,cy,n){const o=[[zx,zy]];let x=zx,y=zy;for(let i=0;i<n;i++){const t=x*x-y*y+cx;y=2*x*y+cy;x=t;o.push([x,y]);if(x*x+y*y>1e6)break;}return o;}
// Mandelbrot alanı: ızgara örneklemesi (simetri: üst yarı)
function mandelArea(N,max){let inside=0;const x0=-2,x1=0.5,y1=1.15,dx=(x1-x0)/N,dy=y1/(N/2);for(let j=0;j<N/2;j++){const cy=(j+0.5)*dy;for(let i=0;i<N;i++){const cx=x0+(i+0.5)*dx;if(mandel(cx,cy,max)<0)inside++;}}return 2*inside*dx*dy;}
// süperkararlı parametreler: f_c^(2^k)(0)=0 kökleri (gerçek eksen), Newton
function superstable(k,guess){const p=2**k;let c=guess;for(let it=0;it<60;it++){let z=0,dz=0;for(let i=0;i<p;i++){dz=2*z*dz+1;z=z*z+c;}const st=z/dz;c-=st;if(Math.abs(st)<1e-15)break;}return c;}
function superSeq(K){const s=[0,-1];for(let k=2;k<=K;k++){const d=s[k-1]-s[k-2],g=s[k-1]+d/4.6692;s.push(superstable(k,g));}return s;}
// çatallanma diyagramı: gerçek c için çekeren noktalar
function bifur(c,warm=600,keep=120){let x=0;for(let i=0;i<warm;i++)x=x*x+c;const o=[];for(let i=0;i<keep;i++){x=x*x+c;if(Math.abs(x)>3)break;o.push(x);}return o;}
// ---- L-sistemleri ----
const LS={
 koch:{n:'Koch eğrisi',ax:'F',r:{F:'F+F--F+F'},a:60,g:5,gmax:7,dim:Math.log(4)/Math.log(3)},
 kar:{n:'Koch kar tanesi',ax:'F--F--F',r:{F:'F+F--F+F'},a:60,g:4,gmax:6,dim:Math.log(4)/Math.log(3)},
 sier:{n:'Sierpinski üçgeni',ax:'A',r:{A:'B-A-B',B:'A+B+A'},a:60,g:7,gmax:9,dim:Math.log(3)/Math.log(2),draw:'AB'},
 ejder:{n:'Ejderha eğrisi',ax:'FX',r:{X:'X+YF+',Y:'-FX-Y'},a:90,g:12,gmax:15,dim:2},
 hilbert:{n:'Hilbert eğrisi',ax:'A',r:{A:'+BF-AFA-FB+',B:'-AF+BFB+FA-'},a:90,g:5,gmax:7,dim:2},
 levy:{n:'Lévy C eğrisi',ax:'F',r:{F:'+F--F+'},a:45,g:10,gmax:14,dim:2},
 bitki:{n:'Fraktal bitki',ax:'X',r:{X:'F+[[X]-X]-F[-FX]+X',F:'FF'},a:25,g:5,gmax:6,dim:null,start:65,tree:1}};
function expand(L,g){let s=L.ax;for(let i=0;i<g;i++){let t='';for(const ch of s)t+=L.r[ch]??ch;s=t;if(s.length>4e6)break;}return s;}
// kaplumbağa: doğru parçaları [x1,y1,x2,y2]
function turtle(L,g,ang){const s=expand(L,g),a=(ang??L.a)*Math.PI/180,dr=L.draw||'F',seg=[],st=[];let x=0,y=0,h=(L.start??0)*Math.PI/180;
 for(const ch of s){if(dr.includes(ch)){const nx=x+Math.cos(h),ny=y+Math.sin(h);seg.push([x,y,nx,ny]);x=nx;y=ny;}else if(ch==='+')h+=a;else if(ch==='-')h-=a;else if(ch==='[')st.push([x,y,h]);else if(ch===']')[x,y,h]=st.pop();}
 return seg;}
// normalleştirilmiş köşe noktaları (en büyük kenar = 1)
function verts(seg){const V=[[seg[0][0],seg[0][1]]];for(const s of seg)V.push([s[2],s[3]]);let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const[x,y]of V){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}const S=Math.max(x1-x0,y1-y0)||1;return V.map(([x,y])=>[(x-x0)/S,(y-y0)/S]);}
// Richardson cetvel (pergel) yöntemi: r açıklıklı pergelle eğri boyunca adım at; L(r) = N·r
function divider(V,r){let p=V[0],i=1,n=0;const r2=r*r;while(i<V.length){while(i<V.length&&(V[i][0]-p[0])**2+(V[i][1]-p[1])**2<r2)i++;if(i>=V.length)break;
 const a=V[i-1],b=V[i],dx=b[0]-a[0],dy=b[1]-a[1],fx=a[0]-p[0],fy=a[1]-p[1],A=dx*dx+dy*dy,B=2*(fx*dx+fy*dy),C=fx*fx+fy*fy-r2,disc=Math.sqrt(Math.max(0,B*B-4*A*C));let t=(-B+disc)/(2*A);if(!(t>=0&&t<=1))t=1;p=[a[0]+t*dx,a[1]+t*dy];n++;}
 const last=V[V.length-1];return n*r+Math.hypot(last[0]-p[0],last[1]-p[1]);}
function fit(pts){const n=pts.length;if(n<2)return{m:NaN,b:NaN};let sx=0,sy=0,sxx=0,sxy=0;for(const[x,y]of pts){sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;}const m=(n*sxy-sx*sy)/(n*sxx-sx*sx);return{m,b:(sy-m*sx)/n};}
// D = 1 − eğim(log L, log r); r: 3 parça boyu … 0,15
function rulerDim(seg){const V=verts(seg),l=Math.hypot(V[1][0]-V[0][0],V[1][1]-V[0][1]),pts=[];for(let r=0.15;r>=3*l;r/=1.2)pts.push([Math.log(r),Math.log(divider(V,r))]);const f=fit(pts);return{dim:1-f.m,pts,fit:f,l};}
// kutu sayma (dallanan şekiller ve Julia sınırları için): geometrik kutu boyutları, 4 ızgara kaymasının en küçüğü
function boxPts(P,nmin,nmax){const r=[],off=[[0,0],[.5,.5],[.25,.75],[.75,.25]];for(let n=nmin;n<=nmax;n*=1.2){let best=Infinity;for(const o of off){const s=new Set();for(const[x,y]of P)s.add(Math.floor(x*n+o[0])*100003+Math.floor(y*n+o[1]));best=Math.min(best,s.size);}r.push([Math.log(n),Math.log(best)]);}const f=fit(r);return{dim:f.m,pts:r,fit:f};}
function segPts(seg){const V=verts(seg),P=[];for(let i=1;i<V.length;i++)for(let k=0;k<4;k++)P.push([V[i-1][0]+(V[i][0]-V[i-1][0])*k/4,V[i-1][1]+(V[i][1]-V[i-1][1])*k/4]);return P;}
function treePts(seg){let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const s of seg){x0=Math.min(x0,s[0],s[2]);x1=Math.max(x1,s[0],s[2]);y0=Math.min(y0,s[1],s[3]);y1=Math.max(y1,s[1],s[3]);}const S=Math.max(x1-x0,y1-y0)||1,P=[];for(const s of seg)for(let k=0;k<4;k++)P.push([(s[0]+(s[2]-s[0])*k/4-x0)/S,(s[1]+(s[3]-s[1])*k/4-y0)/S]);const l=Math.hypot(seg[0][2]-seg[0][0],seg[0][3]-seg[0][1])/S;return{P,l};}
function lsysDim(L,seg){if(L.tree){const{P,l}=treePts(seg);return Object.assign(boxPts(P,4,0.25/l),{meth:'kutu'});}return Object.assign(rulerDim(seg),{meth:'cetvel'});}
// Julia kümesi sınırı: 2^K ızgarasında dış komşusu olan iç pikseller
function juliaBorder(cx,cy,K,max,R=1.8){const n=2**K,ins=new Uint8Array(n*n),h=2*R/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++)ins[j*n+i]=escape(-R+(i+0.5)*h,-R+(j+0.5)*h,cx,cy,max)<0?1:0;
 const B=[];for(let j=1;j<n-1;j++)for(let i=1;i<n-1;i++){if(ins[j*n+i]&&(!ins[j*n+i-1]||!ins[j*n+i+1]||!ins[(j-1)*n+i]||!ins[(j+1)*n+i]))B.push([(i+.5)/n,(j+.5)/n]);}return B;}
function juliaDim(cx,cy,K=10,max=400){const B=juliaBorder(cx,cy,K,max),n=2**K;if(B.length<50)return{dim:NaN,pts:[],B:B.length};return Object.assign(boxPts(B,8,n/8),{B:B.length});}
const kochDim=th=>Math.log(4)/Math.log(2+2*Math.cos(th*Math.PI/180));
async function runTests(cb){const rows=[],f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−'),push=r=>{rows.push(r);cb&&cb(rows.slice());};const tick=()=>new Promise(r=>setTimeout(r,0));
 for(const[k,g,th]of[['koch',7],['koch',7,30],['koch',7,80],['sier',9],['kar',6]]){const L=LS[k],d=rulerDim(turtle(L,g,th)).dim;push(['Fraktal boyut (cetvel)',L.n+', '+g+'. nesil'+(th?', açı '+th+'°':''),th?'log 4 / log(2+2cos θ)':'tam değer',f(d,3),f(th?kochDim(th):L.dim,3)]);await tick();}
 {const L=LS.koch,s=turtle(L,5);push(['Uzunluk','Koch eğrisi, 5. nesil','toplam uzunluk (ilk = 1)',f(s.length/3**5,4),f((4/3)**5,4)]);}
 {const j=juliaDim(-1,0,10,400);push(['Julia sınırı (kutu sayma)','c = −1 (Basilika), 1024² ızgara','Pollicott 2025: 1,268352–1,268353',f(j.dim,3),'1,268']);await tick();}
 {const j=juliaDim(0,0,10,100);push(['Julia sınırı (kutu sayma)','c = 0 (birim çember)','düzgün eğri',f(j.dim,3),'1,000']);await tick();}
 {const A=mandelArea(1600,3000);push(['Mandelbrot alanı','1600 × 800 ızgara, 3000 adım','piksel sayma; Förstemann 1,5065918849',f(A,4),'1,5066']);await tick();}
 const s=superSeq(9);push(['Süperkararlı c','periyot 4 (gerçek eksen)','f⁴(0) = 0',f(s[2],7),'−1,3107026']);
 const dl=(s[7]-s[6])/(s[8]-s[7]),lim=s[8]+(s[8]-s[7])/(dl-1);push(['Feigenbaum δ','periyot 128 → 256 aralık oranı','(c₇−c₆)/(c₈−c₇)',f(dl,4),'4,6692']);
 push(['Feigenbaum noktası','süperkararlı dizinin limiti','c∞',f(lim,6),'−1,401155']);
 {const o=orbit(0,0,-1,0,6);push(['Periyot-2 yörünge','c = −1','0 → −1 → 0 → …',o.slice(0,5).map(p=>f(p[0],0)).join(' '),'0 −1 0 −1 0']);}
 {const ins=[[-2,0,true],[0.25,0,true],[0.26,0,false],[-2.01,0,false],[0,1,true]];let ok=0;for(const[x,y,e]of ins)if((mandel(x,y,5000)<0)===e)ok++;push(['Sınır noktaları','c = −2, 1/4, i içeride; 0,26 ve −2,01 dışarıda','doğru sınıflanan',ok+' / 5','5 / 5']);}
 return rows;}
/*CORE-END*/
module.exports={escape,mandel,orbit,mandelArea,superstable,superSeq,bifur,LS,expand,turtle,rulerDim,lsysDim,juliaDim,juliaBorder,kochDim,runTests,inMainBulbs,verts,divider};
