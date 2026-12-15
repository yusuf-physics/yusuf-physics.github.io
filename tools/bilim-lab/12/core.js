/*CORE-START*/
// ---------- Bilim Lab 12 · Akarsular ve erozyon: çekirdek ----------
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ===== Arazi evrimi: akarsu güç yasası (Braun ve Willett 2013 örtük çözüm) + yamaç difüzyonu =====
const NB=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function makeLand(nx,ny,dx,seed,bnd){const N=nx*ny,r=mulberry(seed),h=new Float64Array(N),base=new Uint8Array(N);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;h[k]=r()*1+ (bnd==='ada'?0:0.02*j);
  if(bnd==='ada'){if(i===0||j===0||i===nx-1||j===ny-1)base[k]=1;}else if(j===0)base[k]=1;}
 for(let k=0;k<N;k++)if(base[k])h[k]=0;
 return{nx,ny,dx,N,h,base,rec:new Int32Array(N),dist:new Float64Array(N),A:new Float64Array(N),stack:new Int32Array(N),t:0,ero:new Float64Array(N),bnd};}
// öncelikli doldurma (Barnes vd. 2014, epsilon)
function fill(L){const{nx,ny,N,h,base}=L,seen=new Uint8Array(N),heap=[],key=h;const eps=1e-3;
 const push=k=>{heap.push(k);let c=heap.length-1;while(c>0){const p=(c-1)>>1;if(key[heap[p]]<=key[heap[c]])break;[heap[p],heap[c]]=[heap[c],heap[p]];c=p;}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let c=0;for(;;){const l=2*c+1,r=l+1;let m=c;if(l<heap.length&&key[heap[l]]<key[heap[m]])m=l;if(r<heap.length&&key[heap[r]]<key[heap[m]])m=r;if(m===c)break;[heap[m],heap[c]]=[heap[c],heap[m]];c=m;}}return top;};
 for(let k=0;k<N;k++)if(base[k]){seen[k]=1;push(k);}
 while(heap.length){const k=pop(),i=k%nx,j=(k-i)/nx;for(const[a,b]of NB){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=nx||jj>=ny)continue;const q=jj*nx+ii;if(seen[q])continue;seen[q]=1;if(h[q]<=h[k]+eps)h[q]=h[k]+eps;push(q);}}}
function route(L){const{nx,ny,N,h,base,rec,dist,dx}=L;
 for(let k=0;k<N;k++){rec[k]=k;dist[k]=dx;if(base[k])continue;const i=k%nx,j=(k-i)/nx;let best=0;
  for(const[a,b]of NB){const ii=i+a,jj=j+b;if(ii<0||jj<0||ii>=nx||jj>=ny)continue;const q=jj*nx+ii,d=dx*(a&&b?Math.SQRT2:1),s=(h[k]-h[q])/d;if(s>best){best=s;rec[k]=q;dist[k]=d;}}}
 // yığın (stack)
 const nd=new Int32Array(N),off=new Int32Array(N+1);for(let k=0;k<N;k++)if(rec[k]!==k)nd[rec[k]]++;for(let k=0;k<N;k++)off[k+1]=off[k]+nd[k];const don=new Int32Array(off[N]),fillc=off.slice(0,N);for(let k=0;k<N;k++)if(rec[k]!==k)don[fillc[rec[k]]++]=k;
 let ns=0;const st=[];for(let k=0;k<N;k++)if(rec[k]===k){st.push(k);while(st.length){const c=st.pop();L.stack[ns++]=c;for(let d=off[c];d<off[c+1];d++)st.push(don[d]);}}
 L.ns=ns;L.don=don;L.off=off;
 const A=L.A;for(let k=0;k<N;k++)A[k]=dx*dx;for(let s=ns-1;s>=0;s--){const k=L.stack[s];if(rec[k]!==k)A[rec[k]]+=A[k];}}
function step(L,P,dt){const{N,h,base,rec,dist,A,stack}=L,old=Float64Array.from(h);
 fill(L);route(L);
 for(let k=0;k<N;k++)if(!base[k])h[k]+=P.U*dt;
 for(let s=0;s<L.ns;s++){const k=stack[s];if(base[k])continue;const r=rec[k];if(r===k)continue;const F=P.K*Math.pow(A[k]*P.rain,P.m)*dt/dist[k];h[k]=(h[k]+F*h[r])/(1+F);}
 if(P.D>0){const{nx,ny,dx}=L,c=P.D*dt/(dx*dx),t=Float64Array.from(h);const g=(i,j,k)=>{if(i<0)i=0;if(j<0)j=0;if(i>=nx)i=nx-1;if(j>=ny)j=ny-1;return t[j*nx+i];};
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=j*nx+i;if(base[k])continue;h[k]+=c*(g(i+1,j)+g(i-1,j)+g(i,j+1)+g(i,j-1)-4*t[k]);}}
 for(let k=0;k<N;k++)L.ero[k]=(old[k]+(base[k]?0:P.U*dt)-h[k])/dt;
 L.t+=dt;}
// analiz
function mainStem(L,start){const{rec,A}=L;let k=start;if(k==null){let best=-1;for(let q=0;q<L.N;q++)if(L.base[q]&&A[q]>(best<0?0:A[best]))best=q;k=best;
  for(;;){let nxt=-1,am=0;for(let d=L.off[k];d<L.off[k+1];d++){const q=L.don[d];if(A[q]>am){am=A[q];nxt=q;}}if(nxt<0||am<L.dx*L.dx*2)break;k=nxt;}}
 const path=[k];while(rec[k]!==k){k=rec[k];path.push(k);}return path;}
function slopeArea(L,Ac){const pts=[];for(let k=0;k<L.N;k++){if(L.base[k]||L.A[k]<Ac)continue;const r=L.rec[k];const S=(L.h[k]-L.h[r])/L.dist[k];if(S>0)pts.push([Math.log10(L.A[k]),Math.log10(S)]);}return pts;}
function linfit(p){let n=p.length,sx=0,sy=0,sxx=0,sxy=0;for(const[x,y]of p){sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;}const b=(n*sxy-sx*sy)/(n*sxx-sx*sx);return{b,a:(sy-b*sx)/n};}
function strahler(L,Ac){const{N,rec,A,stack,ns}=L,ord=new Int8Array(N),mx=new Int8Array(N),cnt=new Int8Array(N);
 for(let s=ns-1;s>=0;s--){const k=stack[s];if(A[k]<Ac)continue;if(mx[k]===0)ord[k]=1;else ord[k]=cnt[k]>=2?mx[k]+1:mx[k];const r=rec[k];if(r!==k){if(ord[k]>mx[r]){mx[r]=ord[k];cnt[r]=1;}else if(ord[k]===mx[r])cnt[r]++;}}
 const Nw=[];for(let k=0;k<N;k++){if(A[k]<Ac)continue;const o=ord[k];// segment başlangıcı: bağışçılarından hiçbiri aynı derecede değil
  let start=true;for(let d=L.off[k];d<L.off[k+1];d++){const q=L.don[d];if(A[q]>=Ac&&ord[q]===o){start=false;break;}}if(start)Nw[o]=(Nw[o]||0)+1;}
 return{ord,Nw};}
function hack(L,Ac){const{N,rec,dist,stack,ns,A}=L,Lm=new Float64Array(N);for(let s=ns-1;s>=0;s--){const k=stack[s],r=rec[k];if(r!==k)Lm[r]=Math.max(Lm[r],Lm[k]+dist[k]);}
 const p=[];for(let k=0;k<N;k++)if(A[k]>=Ac&&Lm[k]>0)p.push([Math.log10(A[k]/1e6),Math.log10(Lm[k]/1e3)]);return{fit:linfit(p),p};}
// kararlı durum analitik profil: dz/dx = (U/K) (A·P)^(−m)  (n = 1)
function ssProfile(L,P,path){const z=new Float64Array(path.length);for(let i=path.length-2;i>=0;i--){const k=path[i];z[i]=z[i+1]+(P.U/P.K)*Math.pow(L.A[k]*P.rain,-P.m)*L.dist[k];}return z;}
// ===== Menderes göçü (Howard ve Knutson 1984 tipi eğrilik modeli), genişlik b = 1 =====
function meanderInit(len,seed){const r=mulberry(seed),n=Math.round(len/0.5)+1,x=[],y=[];let a=0;for(let i=0;i<n;i++){x.push(i*0.5);a+= (r()-0.5)*0.02;y.push(a);}return{x,y,ox:[],t:0,cut:0,scroll:[],len};}
function resample(M,ds){const{x,y}=M,s=[0];for(let i=1;i<x.length;i++)s.push(s[i-1]+Math.hypot(x[i]-x[i-1],y[i]-y[i-1]));const tot=s[s.length-1],n=Math.max(3,Math.round(tot/ds)),nx=[],ny=[];let j=0;
 for(let i=0;i<=n;i++){const ss=tot*i/n;while(j<s.length-2&&s[j+1]<ss)j++;const u=(ss-s[j])/((s[j+1]-s[j])||1);nx.push(x[j]+(x[j+1]-x[j])*u);ny.push(y[j]+(y[j+1]-y[j])*u);}M.x=nx;M.y=ny;}
function meanderStep(M,P,dt){const{x,y}=M,n=x.length,ds=0.5,th=new Float64Array(n),C=new Float64Array(n);
 for(let i=0;i<n;i++){const a=Math.max(0,i-1),b=Math.min(n-1,i+1);th[i]=Math.atan2(y[b]-y[a],x[b]-x[a]);}
 for(let i=1;i<n-1;i++){let d=th[i+1]-th[i-1];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;C[i]=d/(2*ds);}
 const K=Math.min(n,Math.ceil(6/(P.alpha*ds))),G=[];let gs=0;for(let k=0;k<K;k++){G.push(Math.exp(-P.alpha*k*ds));gs+=G[k];}
 const R1=new Float64Array(n);for(let i=0;i<n;i++){let s=0,w=0;for(let k=0;k<K&&i-k>=0;k++){s+=C[i-k]*G[k];w+=G[k];}R1[i]=-1*C[i]+2.5*(w?s/w:0);}
 for(let i=3;i<n-3;i++){const nxl=-Math.sin(th[i]),nyl=Math.cos(th[i]);x[i]+=-R1[i]*nxl*dt*P.E;y[i]+=-R1[i]*nyl*dt*P.E;}
 resample(M,ds);
 // yumuşatma
 const X=M.x,Y=M.y;M.k=(M.k||0)+1;if(M.k%(P.sm||10)===0)for(let i=1;i<X.length-1;i++){X[i]=0.25*X[i-1]+0.5*X[i]+0.25*X[i+1];Y[i]=0.25*Y[i-1]+0.5*Y[i]+0.25*Y[i+1];}
 // kesilme (ızgara ile yakın nokta arama)
 const cell=1.0,grid=new Map();for(let i=0;i<X.length;i++){const key=Math.floor(X[i]/cell)+','+Math.floor(Y[i]/cell);let a=grid.get(key);if(!a)grid.set(key,a=[]);a.push(i);}
 outer:for(let i=0;i<X.length;i++){const cx=Math.floor(X[i]/cell),cy=Math.floor(Y[i]/cell);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const L2=grid.get((cx+a)+','+(cy+b));if(!L2)continue;for(const j of L2){if(j<=i+24)continue;if((X[i]-X[j])**2+(Y[i]-Y[j])**2<P.cutd*P.cutd){
   M.ox.push({x:X.slice(i,j+1),y:Y.slice(i,j+1),t:M.t});M.x=X.slice(0,i+1).concat(X.slice(j));M.y=Y.slice(0,i+1).concat(Y.slice(j));M.cut++;break outer;}}}}
 M.t+=dt;}
function sinuosity(M){let s=0;for(let i=1;i<M.x.length;i++)s+=Math.hypot(M.x[i]-M.x[i-1],M.y[i]-M.y[i-1]);return s/Math.hypot(M.x[M.x.length-1]-M.x[0],M.y[M.y.length-1]-M.y[0]);}
function wavelength(M){const{x,y}=M,n=x.length,th=[],C=[];for(let i=0;i<n;i++){const a=Math.max(0,i-2),b=Math.min(n-1,i+2);th.push(Math.atan2(y[b]-y[a],x[b]-x[a]));}
 for(let i=2;i<n-2;i++){let d=th[i+1]-th[i-1];while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;C.push(d);}
 // eğrilik işaret değişimleri (bükülme noktaları) arası x mesafesi
 const sm=[];for(let i=0;i<C.length;i++){let s=0,c=0;for(let k=-6;k<=6;k++){if(C[i+k]!==undefined){s+=C[i+k];c++;}}sm.push(s/c);}
 const inf=[];for(let i=1;i<sm.length;i++)if(sm[i-1]*sm[i]<0)inf.push(i);if(inf.length<3)return NaN;let arc=0;const ss=[0];for(let i=1;i<n;i++)ss.push(ss[i-1]+Math.hypot(x[i]-x[i-1],y[i]-y[i-1]));
 // dalga boyu: vadi boyunca (x) iki bükülme arası mesafenin iki katı
 let s=0;for(let k=1;k<inf.length;k++)s+=Math.abs(x[inf[k]+2]-x[inf[k-1]+2]);return 2*s/(inf.length-1);}
// ===== Tortu: Shields (Soulsby ve Whitehouse 1997), çökelme hızı (Ferguson ve Church 2004) =====
const SED={g:9.81,rho:1000,rhos:2650,nu:1e-6,kap:0.41};
const Dstar=D=>D*Math.cbrt(SED.g*(SED.rhos/SED.rho-1)/(SED.nu*SED.nu));
const shields=D=>{const d=Dstar(D);return 0.30/(1+1.2*d)+0.055*(1-Math.exp(-0.020*d));};
const ustarCrit=D=>Math.sqrt(shields(D)*(SED.rhos/SED.rho-1)*SED.g*D);
const Ubar=(us,h,D)=>us/SED.kap*(Math.log(h/(2.5*D/30))-1);
const Ucrit=(D,h)=>Ubar(ustarCrit(D),h,D);
const settle=D=>{const R=SED.rhos/SED.rho-1;return R*SED.g*D*D/(18*SED.nu+Math.sqrt(0.75*1*R*SED.g*D*D*D));};
const Ususp=(D,h)=>Ubar(settle(D),h,D);
function sedState(D,U,h){const uc=Ucrit(D,h),us=Ususp(D,h);if(U<uc)return 0;return U<us?1:2;}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1D kararlı durum: tek sıra ızgara
 {const P={U:1e-3,K:2e-5,m:0.5,rain:1,D:0};const L=makeLand(1,120,250,1,'deniz');for(let s=0;s<400;s++)step(L,P,5e3);
  const path=mainStem(L,L.N-1),z=ssProfile(L,P,path);let e=0;for(let i=0;i<path.length;i++)e=Math.max(e,Math.abs(L.h[path[i]]-z[i])/z[0]);
  push(['Kararlı profil (1B)','U = 1 mm/yıl, K = 2×10⁻⁵, 120 hücre','analitikten en büyük sapma',f(e*100,2)+' %','< 1 %']);}
 await tick();
 const P={U:1e-3,K:1e-5,m:0.5,rain:1,D:0.005};const L=makeLand(80,50,500,4,'deniz');for(let s=0;s<700;s++){step(L,P,1e4);if(s%100===0)await tick();}
 const Ac=1e6*1.5,pts=slopeArea(L,Ac),fit=linfit(pts);
 push(['Eğim–alan yasası (2B)','m/n = 0,5, 7 milyon yıl','eğim (−θ)',f(fit.b,3),'−0,500']);
 push(['Diklik indeksi','k = U/K','log₁₀ kₛ',f(fit.a,3),f(Math.log10(P.U/P.K),3)]);
 let se=0,c=0;for(let k=0;k<L.N;k++)if(!L.base[k]){se+=L.ero[k];c++;}push(['Kararlı durum','ortalama aşınma / yükselme','oran',f(se/c/P.U,3),'1,000']);
 const S=strahler(L,Ac),Nw=S.Nw.filter(Boolean);let rb=[];for(let i=1;i+1<S.Nw.length;i++)if(S.Nw[i]&&S.Nw[i+1])rb.push(S.Nw[i]/S.Nw[i+1]);
 const Rb=Math.exp(rb.reduce((a,b)=>a+Math.log(b),0)/rb.length);push(['Horton çatallanma oranı','Strahler dereceleri: '+Nw.join(', '),'Rb',f(Rb,2),'3–5 (doğal ağlar)']);
 const H=hack(L,Ac);push(['Hack yasası','L ∝ Aʰ','h',f(H.fit.b,3),'≈ 0,6 (Hack 1957)']);
 await tick();
 // menderes
 {const M=meanderInit(150,3),Pm={alpha:0.7,E:1,cutd:1.1,sm:40};let s10=0,t1=0;for(let s=1;s<=4000;s++){meanderStep(M,Pm,0.05);if(s===400){s10=sinuosity(M);}if(M.cut&&!t1)t1=s;if(s%500===0)await tick();}
  push(['Menderes: kıvrımlılık','400 / 4000 adım','eğrilik oranı',f(s10,2)+' / '+f(sinuosity(M),2),'> 1,5: menderesli nehir']);
  push(['Menderes: kopma','4000 adımda, ilki '+t1+'. adımda','kesilme sayısı',String(M.cut),'> 0 (mendere gölleri)']);
  push(['Menderes dalga boyu','4000 adım sonra','genişlik cinsinden',f(wavelength(M),1),'10–14 (Leopold ve Wolman 1960)']);}
 await tick();
 push(['Shields eşiği','1 mm kum','θc',f(shields(1e-3),4),'≈ 0,03']);
 push(['Shields eşiği','10 mm çakıl','θc',f(shields(1e-2),4),'≈ 0,05']);
 push(['Çökelme hızı','0,01 mm silt','mm/s (Stokes ile)',f(settle(1e-5)*1e3,4),f(1.65*9.81*1e-10/18e-6*1e3,4)]);
 push(['Çökelme hızı','0,1 mm ince kum','mm/s',f(settle(1e-4)*1e3,2),'≈ 7 (Ferguson ve Church)']);
 push(['Harekete geçme hızı','1 mm kum, 1 m derinlik','m/s',f(Ucrit(1e-3,1),2),'≈ 0,3–0,5 (Hjulström 1935)']);
 return rows;}
if(typeof module!=='undefined')module.exports={makeLand,step,fill,route,mainStem,slopeArea,linfit,strahler,hack,ssProfile,meanderInit,meanderStep,sinuosity,wavelength,resample,SED,shields,ustarCrit,Ucrit,settle,Ususp,sedState,Dstar,runTests,mulberry};
/*CORE-END*/
