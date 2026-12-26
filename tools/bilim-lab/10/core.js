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
// ================= SÜRÜM 2 EKLERİ =================
// ---- formül aileleri: z² + c, z³ + c, z⁴ + c, yanan gemi, üç boynuz ----
const FAM={z2:{n:'z² + c (Mandelbrot)',d:2},z3:{n:'z³ + c',d:3},z4:{n:'z⁴ + c',d:4},ship:{n:'Yanan gemi',d:2},tri:{n:'Üç boynuz (tricorn)',d:2}};
function escapeF(zx,zy,cx,cy,max,fam){if(fam==='z2'||!fam)return escape(zx,zy,cx,cy,max);let x=zx,y=zy,n=0,r2=x*x+y*y;const d=FAM[fam].d;
 while(n<max&&r2<=256){let nx,ny;if(fam==='ship'){const ax=Math.abs(x),ay=Math.abs(y);nx=ax*ax-ay*ay+cx;ny=2*ax*ay+cy;}else if(fam==='tri'){nx=x*x-y*y+cx;ny=-2*x*y+cy;}
  else if(d===3){const x2=x*x,y2=y*y;nx=x*(x2-3*y2)+cx;ny=y*(3*x2-y2)+cy;}else{const x2=x*x,y2=y*y,a=x2-y2,b=2*x*y;nx=a*a-b*b+cx;ny=2*a*b+cy;}x=nx;y=ny;r2=x*x+y*y;n++;}
 if(n>=max)return -1;return n+1-Math.log(0.5*Math.log2(r2))/Math.log(d);}
const mandelF=(cx,cy,max,fam)=>(fam==='z2'||!fam)?mandel(cx,cy,max):escapeF(0,0,cx,cy,max,fam);
// ---- çeken döngünün periyodu (z² + c); kaçarsa 0, bulunamazsa −1 ----
function period(cx,cy,warm=4000,maxP=64,eps=1e-9){let x=0,y=0;for(let i=0;i<warm;i++){const t=x*x-y*y+cx;y=2*x*y+cy;x=t;if(x*x+y*y>4)return 0;}
 const x0=x,y0=y;for(let p=1;p<=maxP;p++){const t=x*x-y*y+cx;y=2*x*y+cy;x=t;if((x-x0)**2+(y-y0)**2<eps*eps)return p;}return -1;}
// ---- karmaşık Newton ile periyot-p hiperbolik bileşen merkezi: f_c^p(0) = 0 ----
function center(p,gx,gy){let cx=gx,cy=gy;for(let it=0;it<80;it++){let zx=0,zy=0,dx=0,dy=0;for(let i=0;i<p;i++){const ndx=2*(zx*dx-zy*dy)+1,ndy=2*(zx*dy+zy*dx);dx=ndx;dy=ndy;const t=zx*zx-zy*zy+cx;zy=2*zx*zy+cy;zx=t;}
  const den=dx*dx+dy*dy;if(den===0)break;const sx=(zx*dx+zy*dy)/den,sy=(zy*dx-zx*dy)/den;cx-=sx;cy-=sy;if(sx*sx+sy*sy<1e-30)break;}return[cx,cy];}
// ---- Newton fraktalı: kökleri verilen polinom; adım z ← z − a / Σ 1/(z − r_k) ----
function newton(zx,zy,R,max,a=1,tol=1e-6){let x=zx,y=zy;for(let n=0;n<max;n++){let sx=0,sy=0;for(let k=0;k<R.length;k++){const dx=x-R[k][0],dy=y-R[k][1],q=dx*dx+dy*dy;if(q<tol*tol)return[k,n];sx+=dx/q;sy+=-dy/q;}
  const q=sx*sx+sy*sy;if(q===0)return[-1,n];x-=a*sx/q;y-=a*(-sy)/q;}return[-1,max];}
// ---- IFS: [a,b,c,d,e,f,p] → x' = a x + b y + e, y' = c x + d y + f ----
const IFS={
 egrelti:{n:'Barnsley eğreltisi',m:[[0,0,0,0.16,0,0,0.01],[0.85,0.04,-0.04,0.85,0,1.6,0.85],[0.2,-0.26,0.23,0.22,0,1.6,0.07],[-0.15,0.28,0.26,0.24,0,0.44,0.07]]},
 sier:{n:'Sierpinski üçgeni',m:[[0.5,0,0,0.5,0,0,1/3],[0.5,0,0,0.5,0.5,0,1/3],[0.5,0,0,0.5,0.25,0.433,1/3]],dim:Math.log(3)/Math.log(2)},
 hali:{n:'Sierpinski halısı',m:[[0,0],[1,0],[2,0],[0,1],[2,1],[0,2],[1,2],[2,2]].map(([i,j])=>[1/3,0,0,1/3,i/3,j/3,1/8]),dim:Math.log(8)/Math.log(3)},
 vicsek:{n:'Vicsek fraktalı',m:[[0,0],[2,0],[1,1],[0,2],[2,2]].map(([i,j])=>[1/3,0,0,1/3,i/3,j/3,1/5]),dim:Math.log(5)/Math.log(3)},
 ejder:{n:'Heighway ejderhası',m:[[0.5,-0.5,0.5,0.5,0,0,0.5],[-0.5,-0.5,0.5,-0.5,1,0,0.5]],dim:2},
 levy:{n:'Lévy C eğrisi',m:[[0.5,-0.5,0.5,0.5,0,0,0.5],[0.5,0.5,-0.5,0.5,0.5,0.5,0.5]],dim:2},
 koch:{n:'Koch eğrisi',m:[[1/3,0,0,1/3,0,0,0.25],[1/6,-0.2887,0.2887,1/6,1/3,0,0.25],[1/6,0.2887,-0.2887,1/6,0.5,0.2887,0.25],[1/3,0,0,1/3,2/3,0,0.25]],dim:Math.log(4)/Math.log(3)},
 agac:{n:'Simetrik ağaç',m:[[0.05,0,0,0.6,0,0,0.1],[0.05,0,0,-0.5,0,1,0.1],[0.46,-0.321,0.386,0.383,0,0.6,0.4],[0.47,-0.154,0.171,0.423,0,1.1,0.4]].map(r=>{const s=r.slice();return s;})},
 kristal:{n:'Kar kristali (altıgen)',m:[[1/3,0,0,1/3,0,0,1/7]].concat([0,1,2,3,4,5].map(k=>[1/3,0,0,1/3,2/3*Math.cos(k*Math.PI/3),2/3*Math.sin(k*Math.PI/3),1/7])),dim:Math.log(7)/Math.log(3)},
 cantor:{n:'Cantor tozu (2B)',m:[[0,0],[2,0],[0,2],[2,2]].map(([i,j])=>[1/3,0,0,1/3,i/3,j/3,0.25]),dim:Math.log(4)/Math.log(3)}};
function ifsPts(m,n,seed,skip=20){const rng=mulb(seed||1),cum=[];let s=0;for(const r of m){s+=r[6];cum.push(s);}const P=new Float64Array(2*n);let x=0,y=0;
 for(let i=-skip;i<n;i++){const u=rng()*s;let k=0;while(k<cum.length-1&&u>cum[k])k++;const r=m[k],nx=r[0]*x+r[1]*y+r[4],ny=r[2]*x+r[3]*y+r[5];x=nx;y=ny;if(i>=0){P[2*i]=x;P[2*i+1]=y;}}return P;}
function mulb(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---- kaos oyunu: köşeler, oran r (yolun yüzde kaçı), kural ----
function chaosGame(V,r,rule,n,seed){const rng=mulb(seed||3),P=new Float64Array(2*n);let x=V[0][0],y=V[0][1],last=-1,last2=-1;const k=V.length;
 for(let i=-20;i<n;i++){let j;for(let t=0;t<50;t++){j=Math.floor(rng()*k);if(rule==='ayni'&&j===last)continue;if(rule==='komsu'&&last>=0&&k>3&&(j===(last+1)%k||j===(last+k-1)%k))continue;if(rule==='ikiayni'&&last>=0&&last===last2&&j===last)continue;break;}
  x+=(V[j][0]-x)*r;y+=(V[j][1]-y)*r;last2=last;last=j;if(i>=0){P[2*i]=x;P[2*i+1]=y;}}return P;}
// ---- Moran denklemi: Σ r_iᴰ = 1 ----
function moran(rs){let lo=0,hi=10;for(let i=0;i<200;i++){const m=(lo+hi)/2,s=rs.reduce((a,r)=>a+r**m,0);if(s>1)lo=m;else hi=m;}return(lo+hi)/2;}
// ---- kutu sayma (Float64Array noktaları, [0,1]² içinde) ----
function normPts(P){let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(let i=0;i<P.length;i+=2){x0=Math.min(x0,P[i]);x1=Math.max(x1,P[i]);y0=Math.min(y0,P[i+1]);y1=Math.max(y1,P[i+1]);}const S=Math.max(x1-x0,y1-y0)||1,Q=[];for(let i=0;i<P.length;i+=2)Q.push([(P[i]-x0)/S*0.999999,(P[i+1]-y0)/S*0.999999]);return Q;}
// ---- Koch kar tanesi: n. nesil çevre ve alan (ilk kenar 1) ----
const snow=n=>({seg:3*4**n,side:3**-n,per:3*(4/3)**n,area:Math.sqrt(3)/4*(8-3*(4/9)**n)/5});
// ---- fBm grafiği (orta nokta yer değiştirme), Hurst H → kutu boyutu 2 − H ----
function fbm(H,K,seed){const n=2**K,y=new Float64Array(n+1),rng=mulb(seed||7);const g=()=>{let s=0;for(let i=0;i<12;i++)s+=rng();return s-6;};y[n]=g();let sd=1;
 for(let st=n;st>1;st/=2){sd*=0.5**H;for(let i=0;i<n;i+=st){y[i+st/2]=(y[i]+y[i+st])/2+sd*g()*Math.sqrt(1-2**(2*H-2));}}return y;}
// grafik için kutu sayma: her sütunda kapsanan kutu aralığı (doğru yöntem: sütun başına ⌈(max−min)/ε⌉+1)
function graphBox(y,ks){const n=y.length-1;let lo=Infinity,hi=-Infinity;for(const v of y){lo=Math.min(lo,v);hi=Math.max(hi,v);}const S=hi-lo||1,pts=[];
 for(const k of ks){const m=2**k,w=n/m,eps=1/m;let N=0;for(let c=0;c<m;c++){let a=Infinity,b=-Infinity;for(let i=c*w;i<=(c+1)*w;i++){const v=(y[i]-lo)/S;a=Math.min(a,v);b=Math.max(b,v);}N+=Math.floor(b/eps)-Math.floor(a/eps)+1;}pts.push([Math.log(m),Math.log(N)]);}const f=fit(pts);return{dim:f.m,pts,fit:f};}
// ---- gerçek eksen çatallanma: lojistik harita ile ilişki r = 1 + √(1 − 4c) ----
const c2r=c=>1+Math.sqrt(1-4*c),r2c=r=>(1-(r-1)**2)/4;
async function runTests(cb){const rows=[],f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−'),ok=b=>b?'geçti':'KALDI',push=r=>{rows.push(r);cb&&cb(rows.slice());};const tick=()=>new Promise(r=>setTimeout(r,0));
 for(const[k,g,th,tol]of[['koch',7,0,0.01],['koch',7,30,0.01],['koch',7,80,0.03],['sier',9,0,0.03],['kar',6,0,0.025]]){const L=LS[k],d=rulerDim(turtle(L,g,th||undefined)).dim,e=th?kochDim(th):L.dim;push(['Fraktal boyut (cetvel)',L.n+', '+g+'. nesil'+(th?', açı '+th+'°':''),th?'log 4 / log(2+2cos θ)':'tam değer',f(d,3),f(e,3),ok(Math.abs(d-e)<tol)]);await tick();}
 {const L=LS.koch,s=turtle(L,5);push(['Uzunluk','Koch eğrisi, 5. nesil','toplam uzunluk (ilk = 1)',f(s.length/3**5,4),f((4/3)**5,4),ok(Math.abs(s.length/3**5-(4/3)**5)<1e-9)]);}
 {const a=snow(12),e=Math.sqrt(3)/4*8/5;push(['Kar tanesi alanı','12. nesil, kenar 1','alan; çevre',f(a.area,5)+'; '+f(a.per,1),'8/5 · √3/4 = '+f(e,5)+'; ∞’a gider',ok(Math.abs(a.area-e)<1e-4&&a.per>90)]);}
 {const j=juliaDim(-1,0,10,400);push(['Julia sınırı (kutu sayma)','c = −1 (Basilika), 1024² ızgara','Pollicott 2025: 1,268352–1,268353',f(j.dim,3),'1,268',ok(Math.abs(j.dim-1.2684)<0.03)]);await tick();}
 {const j=juliaDim(0,0,10,100);push(['Julia sınırı (kutu sayma)','c = 0 (birim çember)','düzgün eğri',f(j.dim,3),'1,000',ok(Math.abs(j.dim-1)<0.03)]);await tick();}
 {const A=mandelArea(1600,3000);push(['Mandelbrot alanı','1600 × 800 ızgara, 3000 adım','piksel sayma; Förstemann 1,5065918849',f(A,4),'1,5066',ok(Math.abs(A-1.5066)<0.005)]);await tick();}
 const s=superSeq(9);push(['Süperkararlı c','periyot 4 (gerçek eksen)','f⁴(0) = 0',f(s[2],7),'−1,3107026',ok(Math.abs(s[2]+1.3107026)<1e-6)]);
 const dl=(s[7]-s[6])/(s[8]-s[7]),lim=s[8]+(s[8]-s[7])/(dl-1);push(['Feigenbaum δ','periyot 128 → 256 aralık oranı','(c₇−c₆)/(c₈−c₇)',f(dl,4),'4,6692',ok(Math.abs(dl-4.6692)<0.002)]);
 push(['Feigenbaum noktası','süperkararlı dizinin limiti','c∞',f(lim,6),'−1,401155',ok(Math.abs(lim+1.401155)<2e-6)]);
 {const o=orbit(0,0,-1,0,6);push(['Periyot-2 yörünge','c = −1','0 → −1 → 0 → …',o.slice(0,5).map(p=>f(p[0],0)).join(' '),'0 −1 0 −1 0',ok(o[2][0]===0&&o[3][0]===-1)]);}
 {const ins=[[-2,0,true],[0.25,0,true],[0.26,0,false],[-2.01,0,false],[0,1,true]];let k=0;for(const[x,y,e]of ins)if((mandel(x,y,5000)<0)===e)k++;push(['Sınır noktaları','c = −2, 1/4, i içeride; 0,26 ve −2,01 dışarıda','doğru sınıflanan',k+' / 5','5 / 5',ok(k===5)]);}
 // --- Sürüm 2 ---
 {const rb=center(3,-0.12,0.74),ps=[period(-1,0),period(-1.7548776662,0),period(rb[0],rb[1]),period(-0.1,0.1),period(0.3,0)];push(['Çeken döngü periyodu','c = −1; −1,7549; tavşan merkezi; −0,1+0,1i; 0,3','yörüngenin tekrar adımı',ps.join(', ')+' (0: kaçar)','2, 3, 3, 1, 0',ok(ps.join()==='2,3,3,1,0')]);
  push(['Tavşan merkezi','periyot 3, karmaşık Newton','f³(0) = 0 kökü',f(rb[0],6)+' + '+f(rb[1],6)+'i','−0,122561 + 0,744862i',ok(Math.abs(rb[0]+0.122561)<1e-6&&Math.abs(rb[1]-0.744862)<1e-6)]);}
 {const R=[[1,0],[-0.5,Math.sqrt(3)/2],[-0.5,-Math.sqrt(3)/2]],cnt=[0,0,0,0],N=240;let tot=0;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=-2+4*(i+0.5)/N,y=-2+4*(j+0.5)/N;if(x*x+y*y>4)continue;tot++;const r=newton(x,y,R,80);cnt[r[0]+1]++;}const sh=cnt.slice(1).map(c=>c/tot);
  push(['Newton havzaları','z³ − 1, 240² ızgara, |z| < 2 diski','üç kökün havza payı',sh.map(v=>'%'+f(v*100,1)).join(' · '),'üçü eşit (%33,3; 120° simetri)',ok(sh.every(v=>Math.abs(v-1/3)<0.01)&&cnt[0]/tot<0.01)]);}
 {const u=(-1+Math.sqrt(17))/8,e=Math.log(u)/Math.log(0.5),m=moran([0.5,0.25,0.25,0.25,0.25]);push(['Moran denklemi','oranlar ½, ¼, ¼, ¼, ¼','Σ rᴰ = 1 çözümü',f(m,6),'log((√17 − 1)/8) / log ½ = '+f(e,6),ok(Math.abs(m-e)<1e-9)]);}
 {const P=normPts(chaosGame([[0,0],[1,0],[0.5,0.866]],0.5,'yok',300000,5)),b=boxPts(P,4,128);push(['Kaos oyunu','3 köşe, r = ½, 300.000 nokta','kutu sayma boyutu',f(b.dim,3),'log 3 / log 2 = 1,585',ok(Math.abs(b.dim-1.585)<0.04)]);await tick();}
 {const P=normPts(ifsPts(IFS.hali.m,400000,9)),b=boxPts(P,4,128);push(['IFS: Sierpinski halısı','8 dönüşüm, 400.000 nokta','kutu sayma boyutu',f(b.dim,3),'log 8 / log 3 = 1,893',ok(Math.abs(b.dim-1.893)<0.04)]);await tick();}
 {const P=normPts(chaosGame([[0,0],[1,0],[1,1],[0,1]],0.5,'ayni',200000,4)),b=boxPts(P,4,128);push(['Kaos oyunu, kurallı','kare, r = ½, aynı köşe iki kez seçilmez','kutu sayma boyutu',f(b.dim,3),'< 2: kural boşluklar açar',ok(b.dim<1.97&&b.dim>1.6)]);await tick();}
 for(const H of[0.5,0.8]){const y=fbm(H,16,11),b=graphBox(y,[4,5,6,7,8,9,10]);push(['Kesirli Brown grafiği','Hurst H = '+f(H,1)+', 65.537 nokta','kutu sayma boyutu',f(b.dim,3),'2 − H = '+f(2-H,1),ok(Math.abs(b.dim-(2-H))<0.08)]);}
 {let ok3=0,n=0;const rng=mulb(2);for(let i=0;i<400;i++){const x=-1.5+3*rng(),y=-1.5+3*rng(),a=mandelF(x,y,200,'z3'),b=mandelF(-x,-y,200,'z3');n++;if((a<0)===(b<0))ok3++;}push(['Multibrot simetrisi','z³ + c, 400 rastgele c','c ile −c aynı sınıfta',ok3+' / '+n,n+' / '+n+' (d − 1 = 2 katlı simetri)',ok(ok3===n)]);}
 {const c=-0.75+0.01,r=c2r(c);push(['Lojistik harita bağı','c = −0,74','r = 1 + √(1 − 4c)',f(r,4),'2,9900; c = (1 − (r − 1)²)/4 geri verir',ok(Math.abs(r2c(r)-c)<1e-12)]);}
 return rows;}
/*CORE-END*/
module.exports={FAM,escapeF,mandelF,period,center,newton,IFS,ifsPts,mulb,chaosGame,moran,normPts,snow,fbm,graphBox,c2r,r2c,boxPts,fit,escape,mandel,orbit,mandelArea,superstable,superSeq,bifur,LS,expand,turtle,rulerDim,lsysDim,juliaDim,juliaBorder,kochDim,runTests,inMainBulbs,verts,divider};
