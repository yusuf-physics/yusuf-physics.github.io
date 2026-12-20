/*CORE-START*/
// ---------- ızgara ----------
// N × N periyodik ızgara, beş noktalı Laplace işlemcisi
function grid(N){return{N,u:new Float32Array(N*N),v:new Float32Array(N*N),u2:new Float32Array(N*N),v2:new Float32Array(N*N),t:0};}
function swap(s){let a=s.u;s.u=s.u2;s.u2=a;a=s.v;s.v=s.v2;s.v2=a;}
// ---------- Gray–Scott (Pearson 1993) ----------
// u_t = Du ∇²u − u v² + F(1 − u),  v_t = Dv ∇²v + u v² − (F + k) v ; dx = 1, dt = 1
function gsStep(s,F,k,Du,Dv,n){const N=s.N;for(let it=0;it<n;it++){const u=s.u,v=s.v,U=s.u2,V=s.v2;
 for(let y=0;y<N;y++){const ym=(y-1+N)%N*N,yp=(y+1)%N*N,yc=y*N;for(let x=0;x<N;x++){const xm=(x-1+N)%N,xp=(x+1)%N,p=yc+x;
  const uu=u[p],vv=v[p],uvv=uu*vv*vv;
  U[p]=uu+Du*(u[yc+xm]+u[yc+xp]+u[ym+x]+u[yp+x]-4*uu)-uvv+F*(1-uu);
  V[p]=vv+Dv*(v[yc+xm]+v[yc+xp]+v[ym+x]+v[yp+x]-4*vv)+uvv-(F+k)*vv;}}swap(s);s.t+=1;}}
// tekdüze kararlı durumlar: u v² = F(1 − u), u v = F + k
function gsHomog(F,k){const q=F+k,D=1-4*q*q/F;if(D<0)return[];const r=Math.sqrt(D);return[1,-1].map(sg=>{const v=(1+sg*r)/(2*q/F);return{u:1-q*v/F,v};});}
// ---------- Schnakenberg (1979): Turing desenleri ----------
// u_t = Du ∇²u + a − u + u² v,  v_t = Dv ∇²v + b − u² v
function snStep(s,a,b,Du,Dv,dt,n,dx=1){const N=s.N,cu=Du*dt/(dx*dx),cv=Dv*dt/(dx*dx);for(let it=0;it<n;it++){const u=s.u,v=s.v,U=s.u2,V=s.v2;
 for(let y=0;y<N;y++){const ym=(y-1+N)%N*N,yp=(y+1)%N*N,yc=y*N;for(let x=0;x<N;x++){const xm=(x-1+N)%N,xp=(x+1)%N,p=yc+x;
  const uu=u[p],vv=v[p],u2v=uu*uu*vv;
  U[p]=uu+cu*(u[yc+xm]+u[yc+xp]+u[ym+x]+u[yp+x]-4*uu)+dt*(a-uu+u2v);
  V[p]=vv+cv*(v[yc+xm]+v[yc+xp]+v[ym+x]+v[yp+x]-4*vv)+dt*(b-u2v);}}swap(s);s.t+=dt;}}
function snJac(a,b){const us=a+b,vs=b/(us*us);return{us,vs,fu:-1+2*us*vs,fv:us*us,gu:-2*us*vs,gv:-us*us};}
// k dalga sayılı bozulmanın büyüme hızı (en büyük özdeğerin gerçel kısmı)
function snDisp(k2,a,b,Du,Dv){const J=snJac(a,b);const A=J.fu-Du*k2,B=J.fv,C=J.gu,D=J.gv-Dv*k2;const tr=A+D,det=A*D-B*C,disc=tr*tr-4*det;return disc>=0?(tr+Math.sqrt(disc))/2:tr/2;}
function snCrit(a,b){const J=snJac(a,b),det=J.fu*J.gv-J.fv*J.gu;// d fu + gv = 2√(d det) → √d çözümü
 const A=J.fu,B=-2*Math.sqrt(det),C=J.gv;if(A<=0)return Infinity;const s=(-B+Math.sqrt(B*B-4*A*C))/(2*A);return s*s;}
function snKmax(a,b,Du,Dv){let best=-1e9,kb=0;for(let k=0.005;k<3;k+=0.0005){const l=snDisp(k*k,a,b,Du,Dv);if(l>best){best=l;kb=k;}}return{k:kb,l:best};}
// ---------- Barkley (1991): uyarılabilir ortam, BZ dalgaları ----------
// u_t = D∇²u + (1/ε) u (1 − u)(u − (v + b)/a),  v_t = u − v
// kabın kenarı: akısız (yansıtıcı) sınır
function bkStep(s,a,b,eps,D,dt,n,dx){const N=s.N,c=D*dt/(dx*dx),ie=dt/eps,ia=1/a;for(let it=0;it<n;it++){const u=s.u,v=s.v,U=s.u2,V=s.v2;
 for(let y=0;y<N;y++){const ym=(y>0?y-1:1)*N,yp=(y<N-1?y+1:N-2)*N,yc=y*N;for(let x=0;x<N;x++){const xm=x>0?x-1:1,xp=x<N-1?x+1:N-2,p=yc+x;
  const uu=u[p],vv=v[p],th=(vv+b)*ia;
  let nu=uu+c*(u[yc+xm]+u[yc+xp]+u[ym+x]+u[yp+x]-4*uu)+ie*uu*(1-uu)*(uu-th);
  U[p]=nu<0?0:nu>1?1:nu;V[p]=vv+dt*(uu-vv);}}swap(s);s.t+=dt;}}
// ---------- FFT ve radyal güç tayfı ----------
function fft1(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let len=2;len<=n;len<<=1){const ang=2*Math.PI/len*(inv?1:-1),wr=Math.cos(ang),wi=Math.sin(ang);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let j=0;j<len/2;j++){const a=i+j,b=a+len/2,xr=re[b]*cr-im[b]*ci,xi=re[b]*ci+im[b]*cr;re[b]=re[a]-xr;im[b]=im[a]-xi;re[a]+=xr;im[a]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}}
function radialSpectrum(f,N){let m=0;for(let i=0;i<N*N;i++)m+=f[i];m/=N*N;const re=new Float64Array(N*N),im=new Float64Array(N*N);for(let i=0;i<N*N;i++)re[i]=f[i]-m;
 const r=new Float64Array(N),c=new Float64Array(N);
 for(let y=0;y<N;y++){const a=re.subarray(y*N,y*N+N),b=im.subarray(y*N,y*N+N);fft1(a,b,false);}
 const cr=new Float64Array(N),ci=new Float64Array(N);for(let x=0;x<N;x++){for(let y=0;y<N;y++){cr[y]=re[y*N+x];ci[y]=im[y*N+x];}fft1(cr,ci,false);for(let y=0;y<N;y++){re[y*N+x]=cr[y];im[y*N+x]=ci[y];}}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const kx=x<=N/2?x:x-N,ky=y<=N/2?y:y-N,kk=Math.round(Math.hypot(kx,ky));if(kk<N){r[kk]+=re[y*N+x]**2+im[y*N+x]**2;c[kk]++;}}
 for(let k=0;k<N;k++)if(c[k])r[k]/=c[k];return r;}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---------- testler ----------
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1 difüzyon: nokta kaynağın yayılması ve kütle
 {const N=128;const g=grid(N);g.u[64*N+64]=1;const c=0.2;for(let it=0;it<500;it++){const u=g.u,U=g.u2;for(let y=0;y<N;y++){const ym=(y-1+N)%N*N,yp=(y+1)%N*N,yc=y*N;for(let x=0;x<N;x++){const p=yc+x;U[p]=u[p]+c*(u[yc+(x-1+N)%N]+u[yc+(x+1)%N]+u[ym+x]+u[yp+x]-4*u[p]);}}const t=g.u;g.u=g.u2;g.u2=t;}
  let m=0,vx=0;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=g.u[y*N+x];m+=w;vx+=w*(x-64)**2;}
  push(['Difüzyon','nokta kaynak, D = 1, t = 100 (500 adım)','x yönünde varyans · toplam madde',f(vx/m,2)+' · '+f(m,6),'2Dt = 200,00 · 1']);}
 await tick();
 // 2 Fisher–KPP cephesi
 {const L=200,dx=0.1,n=L/dx,dt=0.004,u=new Float64Array(n),U=new Float64Array(n);for(let i=0;i<20;i++)u[i]=1;let t=0;const pos=()=>{for(let i=n-1;i>=0;i--)if(u[i]>=0.5)return i*dx;return 0;};let x20=0;
  while(t<40-1e-9){for(let i=0;i<n;i++){const l=i?u[i-1]:u[0],r=i<n-1?u[i+1]:u[n-1];U[i]=u[i]+dt*((l+r-2*u[i])/(dx*dx)+u[i]*(1-u[i]));}u.set(U);t+=dt;if(Math.abs(t-20)<dt/2)x20=pos();}
  const c=(pos()-x20)/20;push(['Fisher–KPP cephesi (1937)','D = 1, r = 1; cephenin t = 20 ile 40 arasındaki hızı','ölçülen hız',f(c,3),'2√(rD) − (3/2) ln2 / 20 = '+f(2-1.5*Math.LN2/20,3)+' (Bramson düzeltmesiyle)']);}
 await tick();
 // 3 Nagumo cephesi (Barkley ortamında v = 0)
 {const a=0.75,b=0.06,eps=0.02,D=1,dx=0.02,n=1500,dt=0.00015,u=new Float64Array(n),U=new Float64Array(n);for(let i=0;i<150;i++)u[i]=1;const th=b/a;let t=0,x1=0;
  const pos=()=>{for(let i=n-1;i>0;i--)if(u[i]>=0.5){const w=(u[i]-0.5)/(u[i]-u[i+1]);return(i+w)*dx;}return 0;};
  while(t<1.5-1e-9){for(let i=0;i<n;i++){const l=i?u[i-1]:u[0],r=i<n-1?u[i+1]:u[n-1];U[i]=u[i]+dt*(D*(l+r-2*u[i])/(dx*dx)+u[i]*(1-u[i])*(u[i]-th)/eps);}u.set(U);t+=dt;if(Math.abs(t-0.5)<dt/2)x1=pos();}
  const c=(pos()-x1)/1.0,ce=Math.sqrt(2*D/eps)*(0.5-th);push(['Uyarılma cephesinin hızı','Barkley tepkimesi, v = 0: (1/ε) u(1−u)(u − b/a), ε = 0,02','ölçülen hız',f(c,3),'√(2D/ε)(½ − b/a) = '+f(ce,3)]);}
 await tick();
 // 4 Turing kararsızlığı: doğrusal büyüme hızı
 {const a=0.1,b=0.9,Du=1,Dv=20,N=64,J=snJac(a,b),dt=0.004;const res=[],exp=[];
  for(const m of[3,6,9]){const s=grid(N);const kd=2*Math.PI*m/N,k2=2-2*Math.cos(kd);// ayrık Laplace özdeğeri
   for(let y=0;y<N;y++)for(let x=0;x<N;x++){const p=y*N+x,e=1e-3*Math.cos(kd*x);s.u[p]=J.us+e;s.v[p]=J.vs;}
   const amp=()=>{let r=0;for(let x=0;x<N;x++)r+=(s.u[x]-J.us)*Math.cos(kd*x);return r*2/N;};
   snStep(s,a,b,Du,Dv,dt,1000);const A1=amp();snStep(s,a,b,Du,Dv,dt,1000);const A2=amp();if(m===3)console&&0;
   res.push(Math.log(Math.abs(A2/A1))/(1000*dt));exp.push(snDisp(k2,a,b,Du,Dv));}
  push(['Turing kararsızlığı (1952)','Schnakenberg, a = 0,1, b = 0,9, Dv/Du = 20; küçük sinüs bozulmalar','büyüme hızı: 3, 6 ve 9 dalgalı bozulma',res.map(v=>f(v,3)).join(' · '),'doğrusal kararlılık: '+exp.map(v=>f(v,3)).join(' · ')]);}
 await tick();
 // 5 Turing desenin dalga boyu
 {const a=0.1,b=0.9,Du=1,Dv=20,N=128,s=grid(N),J=snJac(a,b),rnd=mulberry(7);for(let i=0;i<N*N;i++){s.u[i]=J.us*(1+0.02*(rnd()-0.5));s.v[i]=J.vs*(1+0.02*(rnd()-0.5));}
  for(let c=0;c<40;c++){snStep(s,a,b,Du,Dv,0.01,500);await tick();}
  let k0=null,k1=null;for(let k=0.01;k<3;k+=0.001){const l=snDisp(k*k,a,b,Du,Dv);if(l>0&&k0==null)k0=k;if(l>0)k1=k;}const band=[2*Math.PI/k1,2*Math.PI/k0];const sp=radialSpectrum(s.u,N);let m=1;for(let k=2;k<N/2;k++)if(sp[k]>sp[m])m=k;const km=snKmax(a,b,Du,Dv);
  push(['Turing deseninin dalga boyu','128 × 128 ızgara, rastgele başlangıç, t = 200','oluşan desenin dalga boyu (tayfın tepesi, ızgara aralığı)',f(N/m,2),'en hızlı büyüyen 2π/k = '+f(2*Math.PI/km.k,2)+'; kararsız aralık '+band.map(v=>f(v,1)).join('–')]);}
 await tick();
 // 6 Gray–Scott tekdüze durumları
 {const F=0.04,k=0.05,st=gsHomog(F,k);let u=0.3,v=0.3;for(let i=0;i<20000;i++){const uvv=u*v*v;const nu=u-uvv+F*(1-u),nv=v+uvv-(F+k)*v;u=nu;v=nv;}
  const kc=Math.sqrt(0.04)/2-0.04;
  push(['Gray–Scott karışık kap','F = 0,04, k = 0,05; difüzyonsuz, u = v = 0,3’ten','varılan durum (u, v) · eyer–düğüm sınırı: F = 0,04 için k',f(u,4)+', '+f(v,4)+' · '+f(kc,4),'u v² = F(1−u), uv = F + k: '+f(st[0].u,4)+', '+f(st[0].v,4)+' · √F/2 − F = 0,0600']);}
 return rows;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={grid,gsStep,gsHomog,snStep,snJac,snDisp,snCrit,snKmax,bkStep,radialSpectrum,mulberry,runTests};
