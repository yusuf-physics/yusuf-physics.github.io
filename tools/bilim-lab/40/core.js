/*CORE-START*/
// ---------- 2×2 ----------
const M2={
 det:m=>m[0]*m[3]-m[1]*m[2],
 tr:m=>m[0]+m[3],
 mul:(a,b)=>[a[0]*b[0]+a[1]*b[2],a[0]*b[1]+a[1]*b[3],a[2]*b[0]+a[3]*b[2],a[2]*b[1]+a[3]*b[3]],
 app:(m,v)=>[m[0]*v[0]+m[1]*v[1],m[2]*v[0]+m[3]*v[1]],
 inv:m=>{const d=m[0]*m[3]-m[1]*m[2];if(Math.abs(d)<1e-12)return null;return[m[3]/d,-m[1]/d,-m[2]/d,m[0]/d];},
 lerp:(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t),
 I:[1,0,0,1]};
// özdeğerler ve özvektörler (gerçek ya da karmaşık)
function eig2(m){const t=m[0]+m[3],d=m[0]*m[3]-m[1]*m[2],D=t*t/4-d;
 if(D<-1e-14){const re=t/2,im=Math.sqrt(-D);return{real:false,re,im,l:[[re,im],[re,-im]],v:[]};}
 const s=Math.sqrt(Math.max(0,D)),l1=t/2+s,l2=t/2-s;
 const vec=l=>{let v;const a=m[0]-l,b=m[1],c=m[2],dd=m[3]-l;
  if(Math.abs(b)+Math.abs(a)>Math.abs(c)+Math.abs(dd))v=Math.abs(b)>1e-12||Math.abs(a)>1e-12?[b,-a]:[1,0];else v=Math.abs(dd)>1e-12||Math.abs(c)>1e-12?[dd,-c]:[0,1];
  if(Math.abs(a)<1e-12&&Math.abs(b)<1e-12&&Math.abs(c)<1e-12&&Math.abs(dd)<1e-12)return null; // her vektör özvektör
  const n=Math.hypot(v[0],v[1]);return[v[0]/n,v[1]/n];};
 let v1=vec(l1),v2=vec(l2);
 if(s<1e-9&&v1&&v2&&Math.abs(v1[0]*v2[1]-v1[1]*v2[0])<1e-9)v2=null; // kusurlu: tek doğrultu
 if(s<1e-9&&!v1){v1=[1,0];v2=[0,1];}
 return{real:true,l:[l1,l2],v:[v1,v2],rep:s<1e-9};}
// tekil değer ayrışımı A = U Σ Vᵀ
function svd2(m){const[a,b,c,d]=m;const E=(a+d)/2,F=(a-d)/2,G=(c+b)/2,H=(c-b)/2;
 const Q=Math.hypot(E,H),R=Math.hypot(F,G);const s1=Q+R,s2=Q-R;const a1=Math.atan2(G,F),a2=Math.atan2(H,E);
 const th=(a2-a1)/2,ph=(a2+a1)/2;// V dönme th, U dönme ph
 return{s:[s1,Math.abs(s2)],sgn:Math.sign(s2)||1,U:ph,V:th};} // A = R(U)·diag(σ₁, sgn·σ₂)·R(V)
function kind2(m){const d=M2.det(m),t=M2.tr(m),e=1e-9;const[a,b,c,dd]=m;
 if(Math.abs(a-1)<e&&Math.abs(b)<e&&Math.abs(c)<e&&Math.abs(dd-1)<e)return'birim dönüşüm';
 if(Math.abs(d)<e)return Math.abs(a)+Math.abs(b)+Math.abs(c)+Math.abs(dd)<e?'sıfır dönüşüm':'tekil: düzlemi bir doğruya ezer';
 const sym=Math.abs(b-c)<e,orth=Math.abs(a*a+c*c-1)<1e-6&&Math.abs(b*b+dd*dd-1)<1e-6&&Math.abs(a*b+c*dd)<1e-6;
 if(orth)return d>0?'dönme ('+tr0(Math.atan2(c,a)*180/Math.PI)+'°)':'yansıma';
 if(Math.abs(b)<e&&Math.abs(c)<e)return Math.abs(a-dd)<e?'düzgün ölçekleme':'eksenler boyunca ölçekleme';
 if(Math.abs(a-1)<e&&Math.abs(dd-1)<e&&(Math.abs(b)<e||Math.abs(c)<e))return'kayma';
 if(sym)return d>0?'simetrik: dik eksenler boyunca ölçekleme':'simetrik: bir eksende ters çevirme ve ölçekleme';
 const D=t*t-4*d;if(D<0)return'dönme ve ölçekleme (karmaşık özdeğerler)';
 return d>0?'genel dönüşüm (yön korunuyor)':'genel dönüşüm (yön ters dönüyor)';}
function tr0(v){return(Math.round(v*10)/10).toString().replace('.',',').replace('-','−');}
// iz–determinant sınıflaması (x' = A x)
function classify(m){const t=M2.tr(m),d=M2.det(m),D=t*t-4*d,e=1e-9;
 if(Math.abs(d)<e)return'tekil (bir doğru boyunca denge noktaları)';
 if(d<0)return'eyer noktası';
 if(Math.abs(t)<e)return'merkez (kapalı yörüngeler)';
 if(D<0)return t<0?'kararlı sarmal (içe dolanır)':'kararsız sarmal (dışa dolanır)';
 if(Math.abs(D)<e)return t<0?'kararlı dejenere düğüm':'kararsız dejenere düğüm';
 return t<0?'kararlı düğüm':'kararsız düğüm';}
// ---------- n×n ----------
const Mn={
 id:n=>Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>i===j?1:0)),
 mul:(A,B)=>A.map(r=>B[0].map((_,j)=>r.reduce((s,x,k)=>s+x*B[k][j],0))),
 add:(A,B,s=1)=>A.map((r,i)=>r.map((x,j)=>x+s*B[i][j])),
 sc:(A,s)=>A.map(r=>r.map(x=>x*s)),
 T:A=>A[0].map((_,j)=>A.map(r=>r[j])),
 tr:A=>A.reduce((s,r,i)=>s+r[i],0),
 app:(A,v)=>A.map(r=>r.reduce((s,x,k)=>s+x*v[k],0)),
 norm:A=>Math.sqrt(A.flat().reduce((s,x)=>s+x*x,0)),
 maxAbs:A=>Math.max(...A.flat().map(Math.abs)),
 copy:A=>A.map(r=>r.slice())};
function det(A){const n=A.length,M=Mn.copy(A);let d=1;
 for(let k=0;k<n;k++){let p=k;for(let i=k+1;i<n;i++)if(Math.abs(M[i][k])>Math.abs(M[p][k]))p=i;
  if(Math.abs(M[p][k])<1e-14)return 0;if(p!==k){[M[p],M[k]]=[M[k],M[p]];d=-d;}d*=M[k][k];
  for(let i=k+1;i<n;i++){const f=M[i][k]/M[k][k];for(let j=k;j<n;j++)M[i][j]-=f*M[k][j];}}return d;}
// Gauss–Jordan; adım adım satır işlemleri
function gaussJordan(A,B,keep){const n=A.length,m=B[0].length;const M=A.map((r,i)=>r.concat(B[i]));const steps=[];let rank=0;const piv=[];
 const snap=t=>{if(keep)steps.push({t,M:Mn.copy(M)});};snap('Başlangıç: genişletilmiş matris');
 for(let c=0,r=0;c<n&&r<n;c++){let p=r;for(let i=r+1;i<n;i++)if(Math.abs(M[i][c])>Math.abs(M[p][c]))p=i;
  if(Math.abs(M[p][c])<1e-10)continue;
  if(p!==r){[M[p],M[r]]=[M[r],M[p]];snap('S'+(r+1)+' ↔ S'+(p+1)+' (en büyük öğeyi pivot yap)');}
  const pv=M[r][c];if(Math.abs(pv-1)>1e-12){for(let j=0;j<n+m;j++)M[r][j]/=pv;snap('S'+(r+1)+' ← S'+(r+1)+' ÷ '+(pv<0?'('+fmt(pv)+')':fmt(pv)));}
  for(let i=0;i<n;i++){if(i===r)continue;const f=M[i][c];if(Math.abs(f)<1e-14)continue;for(let j=0;j<n+m;j++)M[i][j]-=f*M[r][j];snap('S'+(i+1)+' ← S'+(i+1)+(f<0?' + ':' − ')+(Math.abs(Math.abs(f)-1)<1e-12?'':fmt(Math.abs(f))+'·')+'S'+(r+1));}
  piv.push(c);r++;rank++;}
 return{R:M.map(r=>r.slice(0,n)),X:M.map(r=>r.slice(n)),rank,piv,steps};}
function fmt(v){const r=Math.round(v*1000)/1000;return(Object.is(r,-0)?0:r).toString().replace('.',',').replace('-','−');}
function inverse(A){const n=A.length;const g=gaussJordan(A,Mn.id(n));return g.rank<n?null:g.X;}
function rank(A){const n=A.length,m=A[0].length;const M=Mn.copy(A);let r=0;
 for(let c=0;c<m&&r<n;c++){let p=r;for(let i=r+1;i<n;i++)if(Math.abs(M[i][c])>Math.abs(M[p][c]))p=i;if(Math.abs(M[p][c])<1e-10)continue;[M[p],M[r]]=[M[r],M[p]];
  for(let i=r+1;i<n;i++){const f=M[i][c]/M[r][c];for(let j=c;j<m;j++)M[i][j]-=f*M[r][j];}r++;}return r;}
// karakteristik polinom (Faddeev–LeVerrier): det(λI−A)=λⁿ+c1λⁿ⁻¹+...+cn
function charPoly(A){const n=A.length;let M=Mn.id(n).map(r=>r.map(()=>0));const c=[1];let Mk=Mn.id(n);
 for(let k=1;k<=n;k++){const AM=Mn.mul(A,k===1?Mn.id(n):Mk);const ck=-Mn.tr(AM)/k;c.push(ck);Mk=Mn.add(AM,Mn.id(n),0);for(let i=0;i<n;i++)Mk[i][i]+=ck;}
 return c;}
// polinom kökleri (Durand–Kerner), karmaşık [re,im]
function roots(c){const n=c.length-1;if(n<1)return[];let z=Array.from({length:n},(_,k)=>[Math.cos(2*Math.PI*k/n+.4)*1.3,Math.sin(2*Math.PI*k/n+.4)*1.3]);
 const sc=Math.max(1,...c.slice(1).map(Math.abs));z=z.map(([a,b])=>[a*sc,b*sc]);
 const ev=(x)=>{let r=[1,0];for(let k=1;k<=n;k++)r=[r[0]*x[0]-r[1]*x[1]+c[k],r[0]*x[1]+r[1]*x[0]];return r;};
 for(let it=0;it<500;it++){let mv=0;for(let i=0;i<n;i++){let den=[1,0];for(let j=0;j<n;j++){if(i===j)continue;const d=[z[i][0]-z[j][0],z[i][1]-z[j][1]];den=[den[0]*d[0]-den[1]*d[1],den[0]*d[1]+den[1]*d[0]];}
  const p=ev(z[i]);const q=den[0]**2+den[1]**2||1e-300;const w=[(p[0]*den[0]+p[1]*den[1])/q,(p[1]*den[0]-p[0]*den[1])/q];z[i]=[z[i][0]-w[0],z[i][1]-w[1]];mv=Math.max(mv,Math.hypot(w[0],w[1]));}
  if(mv<1e-14)break;}
 // katlı kökler DK'da yavaş yakınsar: birbirine çok yakın kökleri kümele, ortalamalarını al (katlı kökün en iyi kestirimi)
 const tol=1e-4*Math.max(1,...z.map(q=>Math.hypot(q[0],q[1]))),used=new Array(n).fill(false),out=[];
 for(let i=0;i<n;i++){if(used[i])continue;const g=[i];used[i]=true;for(let j=i+1;j<n;j++)if(!used[j]&&Math.hypot(z[i][0]-z[j][0],z[i][1]-z[j][1])<tol){g.push(j);used[j]=true;}
  let m=[g.reduce((s,k)=>s+z[k][0],0)/g.length,g.reduce((s,k)=>s+z[k][1],0)/g.length];
  if(g.length>1){// m katlı kök, p'nin (m−1). türevinin basit köküdür: orada Newton ile cilala
   let d=c.map((ck,k)=>ck);for(let t=1;t<g.length;t++){const N=d.length-1;d=d.slice(0,N).map((ck,k)=>ck*(N-k));}
   const evd=(q,x)=>{let r=[0,0];for(const ck of q)r=[r[0]*x[0]-r[1]*x[1]+ck,r[0]*x[1]+r[1]*x[0]];return r;};const N=d.length-1,dd=d.slice(0,N).map((ck,k)=>ck*(N-k));
   for(let it=0;it<20;it++){const f=evd(d,m),fp=evd(dd,m);const q=fp[0]**2+fp[1]**2;if(q<1e-300)break;const w=[(f[0]*fp[0]+f[1]*fp[1])/q,(f[1]*fp[0]-f[0]*fp[1])/q];m=[m[0]-w[0],m[1]-w[1]];if(Math.hypot(w[0],w[1])<1e-15*Math.max(1,Math.hypot(m[0],m[1])))break;}}
  for(const k of g)out.push(m.slice());}
 return out.map(([a,b])=>[a,Math.abs(b)<1e-7*Math.max(1,Math.abs(a))?0:b]).sort((p,q)=>q[0]-p[0]||q[1]-p[1]);}
// gerçek özdeğer için özvektör (sıfır uzayı)
function nullVec(A,l){const n=A.length;const M=A.map((r,i)=>r.map((x,j)=>x-(i===j?l:0)));const g=gaussJordan(M,M.map(()=>[0]));
 const free=[];for(let c=0;c<n;c++)if(!g.piv.includes(c))free.push(c);if(!free.length)return null;const f=free[0];const v=Array(n).fill(0);v[f]=1;
 g.piv.forEach((c,r)=>{v[c]=-g.R[r][f];});const nn=Math.hypot(...v);return v.map(x=>x/nn);}
function eigN(A){const r=roots(charPoly(A));return r.map(([re,im])=>({re,im,v:im===0?nullVec(A,re):null}));}
// simetrik matrisler için Jacobi dönmeleri (karşılaştırma)
function jacobiEig(S){const n=S.length;let A=Mn.copy(S);for(let sw=0;sw<60;sw++){let off=0;for(let p=0;p<n;p++)for(let q=p+1;q<n;q++)off+=A[p][q]**2;if(off<1e-24)break;
 for(let p=0;p<n;p++)for(let q=p+1;q<n;q++){if(Math.abs(A[p][q])<1e-300)continue;const th=(A[q][q]-A[p][p])/(2*A[p][q]);const t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1));const c=1/Math.sqrt(t*t+1),s=t*c;
  for(let k=0;k<n;k++){const akp=A[k][p],akq=A[k][q];A[k][p]=c*akp-s*akq;A[k][q]=s*akp+c*akq;}for(let k=0;k<n;k++){const apk=A[p][k],aqk=A[q][k];A[p][k]=c*apk-s*aqk;A[q][k]=s*apk+c*aqk;}}}
 return A.map((r,i)=>r[i]).sort((a,b)=>b-a);}
function powerIter(A,v,k){const hist=[];let x=v.slice();let lam=0;for(let i=0;i<k;i++){const y=Mn.app(A,x);const n=Math.hypot(...y);lam=x.reduce((s,xi,j)=>s+xi*y[j],0)/x.reduce((s,xi)=>s+xi*xi,0);x=y.map(q=>q/n);hist.push({x:x.slice(),lam});}return hist;}
// en küçük kareler y = a + b x ; ana bileşen ekseni
function leastSq(P){const n=P.length;if(n<2)return null;let sx=0,sy=0;for(const[x,y]of P){sx+=x;sy+=y;}const mx=sx/n,my=sy/n;let sxx=0,sxy=0,syy=0;for(const[x,y]of P){sxx+=(x-mx)**2;sxy+=(x-mx)*(y-my);syy+=(y-my)**2;}
 const b=sxx>1e-12?sxy/sxx:NaN,a=my-b*mx;let ss=0;for(const[x,y]of P)ss+=(y-a-b*x)**2;const r2=syy>0?1-ss/syy:1;
 const C=[sxx/n,sxy/n,sxy/n,syy/n];const e=eig2(C);const pc=e.v[0]||[1,0];
 return{a,b,r2,ss,mx,my,pc,var:e.l,r:sxy/Math.sqrt(sxx*syy)};}
function leastSqNormal(P){// AᵀA x = Aᵀy
 const A=P.map(([x])=>[1,x]),y=P.map(([,y])=>[y]);const At=Mn.T(A);const g=gaussJordan(Mn.mul(At,A),Mn.mul(At,y));return[g.X[0][0],g.X[1][0]];}
function polyArea(pts){let s=0;for(let i=0;i<pts.length;i++){const[a,b]=pts[i],[c,d]=pts[(i+1)%pts.length];s+=a*d-b*c;}return s/2;}
function mpow(A,k){let R=Mn.id(A.length),B=Mn.copy(A);while(k>0){if(k&1)R=Mn.mul(R,B);B=Mn.mul(B,B);k>>=1;}return R;}
function markovStat(P){// sütun-stokastik P: P x = x
 const n=P.length;const A=P.map((r,i)=>r.map((x,j)=>x-(i===j?1:0)));A[n-1]=Array(n).fill(1);const b=Array(n).fill(0).map((_,i)=>[i===n-1?1:0]);return gaussJordan(A,b).X.map(r=>r[0]);}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const e=v=>{if(v===0)return'0';const k=Math.floor(Math.log10(Math.abs(v)));return f(v/10**k,1)+'×10'+String(k).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};
 const R=mulberry(7),rnd=n=>Array.from({length:n},()=>Array.from({length:n},()=>R()*2-1));
 {const A=rnd(4),B=rnd(4);const l=det(Mn.mul(A,B)),r=det(A)*det(B);push(['Çarpımın determinantı','rastgele 4×4 A ve B','det(AB) ve det(A)·det(B)',f(l,6)+' · '+f(r,6),'eşit (göreli fark '+e(Math.abs(l-r)/Math.abs(r)||0)+')']);}
 {const H=[0,1,2,3].map(i=>[0,1,2,3].map(j=>1/(i+j+1)));const Hi=inverse(H);const E=Mn.add(Mn.mul(H,Hi),Mn.id(4),-1);push(['Ters matris (Gauss–Jordan)','4×4 Hilbert matrisi H (kötü koşullu)','‖H·H⁻¹ − I‖ · H⁻¹’in köşe öğesi',e(Mn.maxAbs(E))+' · '+f(Hi[3][3],4),'0 · 2800 (tam sonuç)']);}
 {const A=[2,1,1,3];const r=eig2(A);let res=0;for(let k=0;k<2;k++){const v=r.v[k],Av=M2.app(A,v);res=Math.max(res,Math.hypot(Av[0]-r.l[k]*v[0],Av[1]-r.l[k]*v[1]));}push(['Özdeğerler (2×2)','A = [[2, 1], [1, 3]]','λ₁, λ₂ · ‖Av − λv‖',f(r.l[0],6)+', '+f(r.l[1],6)+' · '+e(res||1e-17),'(5 ± √5)/2 = 3,618034, 1,381966']);}
 {const S=[[4,1,2],[1,3,0],[2,0,5]];const a=eigN(S).map(q=>q.re),b=jacobiEig(S);push(['Özdeğerler (3×3)','simetrik S; karakteristik polinomun kökleri','üç özdeğer',a.map(x=>f(x,5)).join(' · '),'Jacobi dönmeleri: '+b.map(x=>f(x,5)).join(' · ')]);}
 {const A=[[1,2,0],[3,-1,4],[0,2,2]];const c=charPoly(A);let P=Mn.id(3).map(r=>r.map(()=>0));let Ak=Mn.id(3);for(let k=3;k>=0;k--){P=Mn.add(P,Mn.sc(Ak,c[k]));Ak=Mn.mul(Ak,A);}push(['Cayley–Hamilton','A = [[1,2,0],[3,−1,4],[0,2,2]]','‖p(A)‖ (her matris kendi karakteristik polinomunu sağlar)',e(Mn.maxAbs(P)||1e-17),'0']);}
 {const A=[1.5,0.8,-0.4,0.9];const s=svd2(A);const rot=t=>[Math.cos(t),-Math.sin(t),Math.sin(t),Math.cos(t)];const Sg=[s.s[0],0,0,s.s[1]*s.sgn];const Rc=M2.mul(M2.mul(rot(s.U),Sg),rot(s.V));
  const err=Math.max(...Rc.map((x,i)=>Math.abs(x-A[i])));push(['Tekil değer ayrışımı','A = [[1,5, 0,8], [−0,4, 0,9]]','‖UΣVᵀ − A‖ · σ₁σ₂ ile |det A|',e(err||1e-17)+' · '+f(s.s[0]*s.s[1],6),f(Math.abs(M2.det(A)),6)]);}
 {const F=[[1,1],[1,0]];const P=mpow(F,50);const phi=(1+Math.sqrt(5))/2;const binet=Math.round((phi**50-(-1/phi)**50)/Math.sqrt(5));push(['Fibonacci matrisi','[[1,1],[1,0]]⁵⁰','F₅₀ · F₅₁/F₅₀',P[0][1].toLocaleString('tr-TR')+' · '+f(P[0][0]/P[0][1],12),binet.toLocaleString('tr-TR')+' (Binet) · φ = '+f(phi,12)]);}
 {const A=[[2,1],[1,3]];const h=powerIter(A,[1,0],20);const l1=(5+Math.sqrt(5))/2,l2=(5-Math.sqrt(5))/2;const v=[1,l1-2];const nv=Math.hypot(...v);const ang=k=>{const x=h[k].x;return Math.acos(Math.min(1,Math.abs(x[0]*v[0]+x[1]*v[1])/nv));};
  const rate=ang(15)/ang(14);push(['Kuvvet yinelemesi','[[2,1],[1,3]], v₀ = (1, 0), 20 adım','λ tahmini · açısal hatanın adım başına küçülme oranı',f(h[19].lam,9)+' · '+f(rate,4),f(l1,9)+' · λ₂/λ₁ = '+f(l2/l1,4)]);}
 {const P=[[1,2.1],[2,3.9],[3,6.2],[4,7.8],[5,10.1],[6,12.2]];const L=leastSq(P),N=leastSqNormal(P);push(['En küçük kareler','6 nokta, y = a + b x','normal denklemler AᵀA x = Aᵀy: a, b',f(N[0],6)+', '+f(N[1],6),'kapalı formül: '+f(L.a,6)+', '+f(L.b,6)]);}
 {const A=[1.2,0.7,-0.5,1.6];const sq=[[0,0],[1,0],[1,1],[0,1]],img=sq.map(p=>M2.app(A,p));const star=[];for(let k=0;k<10;k++){const r=k%2?0.4:1,a=Math.PI*k/5;star.push([r*Math.cos(a),r*Math.sin(a)]);}
  const rs=polyArea(star.map(p=>M2.app(A,p)))/polyArea(star);push(['Determinant = alan çarpanı','A = [[1,2, 0,7], [−0,5, 1,6]]; kare ve yıldız','görüntü alanı / ilk alan',f(polyArea(img),6)+' · '+f(rs,6),'det A = '+f(M2.det(A),6)]);}
 {const P=[[0.9,0.5],[0.1,0.5]];const s=markovStat(P);const Pk=mpow(P,60);push(['Markov zinciri','hava: güneşli→güneşli 0,9, yağmurlu→güneşli 0,5','durağan dağılım · P⁶⁰’ın ilk sütunu',f(s[0],6)+', '+f(s[1],6)+' · '+f(Pk[0][0],6)+', '+f(Pk[1][0],6),'5/6 = 0,833333, 1/6 = 0,166667']);}
 {const A=[[2,1,-1],[-3,-1,2],[-2,1,2]],b=[[8],[-11],[-3]];const g=gaussJordan(A,b);const d=det(A);const cr=[0,1,2].map(k=>det(A.map((r,i)=>r.map((x,j)=>j===k?b[i][0]:x)))/d);push(['Doğrusal denklem sistemi','3 bilinmeyenli klasik örnek','Gauss–Jordan: x, y, z',g.X.map(r=>f(r[0],6)).join(', '),'Cramer: '+cr.map(x=>f(x,6)).join(', ')]);}
 return rows;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={M2,eig2,svd2,kind2,classify,Mn,det,gaussJordan,inverse,rank,charPoly,roots,nullVec,eigN,jacobiEig,powerIter,leastSq,leastSqNormal,polyArea,mpow,markovStat,runTests};
