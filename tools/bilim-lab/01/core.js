/*CORE-START*/
const AU={E:27.211386,t:24.188843,L:0.0529177};
function makeFFT(N){
  const lg=Math.log2(N),rev=new Uint32Array(N),cs=new Float64Array(N/2),sn=new Float64Array(N/2);
  for(let i=0;i<N;i++){let r=0;for(let b=0;b<lg;b++)r|=((i>>b)&1)<<(lg-1-b);rev[i]=r;}
  for(let i=0;i<N/2;i++){cs[i]=Math.cos(-2*Math.PI*i/N);sn[i]=Math.sin(-2*Math.PI*i/N);}
  return function(re,im,inv){
    for(let i=0;i<N;i++){const j=rev[i];if(j>i){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
    const sg=inv?-1:1;
    for(let s=2;s<=N;s<<=1){const h=s>>1,st=N/s;
      for(let a=0;a<N;a+=s)for(let j=0;j<h;j++){const c=cs[j*st],d=sg*sn[j*st],p=a+j,q=p+h;
        const tr=re[q]*c-im[q]*d,ti=re[q]*d+im[q]*c;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;}}
    if(inv){for(let i=0;i<N;i++){re[i]/=N;im[i]/=N;}}
  };
}
function makeSim(N,L,absorb){
  const S={N,L,dx:L/N,x:new Float64Array(N),k:new Float64Array(N),V:new Float64Array(N),W:new Float64Array(N),
    re:new Float64Array(N),im:new Float64Array(N),t:0,dt:0.01,absL:0,absR:0,fft:makeFFT(N),
    pc:new Float64Array(N),ps:new Float64Array(N),kc:new Float64Array(N),ks:new Float64Array(N),wd:new Float64Array(N)};
  for(let i=0;i<N;i++){S.x[i]=-L/2+i*S.dx;S.k[i]=2*Math.PI/L*(i<N/2?i:i-N);}
  const wA=14;
  for(let i=0;i<N;i++){const d=Math.abs(S.x[i])-(L/2-wA);S.W[i]=absorb&&d>0?3*(d/wA)**2:0;}
  S.prep=function(){const dt=S.dt;
    for(let i=0;i<N;i++){const p=-S.V[i]*dt/2;S.pc[i]=Math.cos(p);S.ps[i]=Math.sin(p);
      const q=-S.k[i]*S.k[i]/2*dt;S.kc[i]=Math.cos(q);S.ks[i]=Math.sin(q);S.wd[i]=Math.exp(-S.W[i]*dt);}};
  const mul=(re,im,c,s)=>{for(let i=0;i<N;i++){const a=re[i],b=im[i];re[i]=a*c[i]-b*s[i];im[i]=a*s[i]+b*c[i];}};
  S.step=function(n){const re=S.re,im=S.im;
    for(let m=0;m<n;m++){mul(re,im,S.pc,S.ps);S.fft(re,im,false);mul(re,im,S.kc,S.ks);S.fft(re,im,true);mul(re,im,S.pc,S.ps);
      for(let i=0;i<N;i++){const w=S.wd[i];if(w<1){const p=re[i]*re[i]+im[i]*im[i];re[i]*=w;im[i]*=w;const lost=p*(1-w*w)*S.dx;if(i<N/2)S.absL+=lost;else S.absR+=lost;}}
      S.t+=S.dt;}};
  S.packet=function(x0,k0,sg){S.t=0;S.absL=0;S.absR=0;const A=Math.pow(2*Math.PI*sg*sg,-0.25);
    for(let i=0;i<N;i++){const g=A*Math.exp(-((S.x[i]-x0)**2)/(4*sg*sg));S.re[i]=g*Math.cos(k0*S.x[i]);S.im[i]=g*Math.sin(k0*S.x[i]);}};
  S.norm=function(){let s=0;for(let i=0;i<N;i++)s+=S.re[i]**2+S.im[i]**2;return s*S.dx;};
  S.region=function(a,b){let l=0,m=0,r=0;for(let i=0;i<N;i++){const p=(S.re[i]**2+S.im[i]**2)*S.dx;if(S.x[i]<a)l+=p;else if(S.x[i]>b)r+=p;else m+=p;}return[l+S.absL,m,r+S.absR];};
  S.moments=function(){let s=0,sx=0,sxx=0;for(let i=0;i<N;i++){const p=S.re[i]**2+S.im[i]**2;s+=p;sx+=p*S.x[i];sxx+=p*S.x[i]**2;}const m=sx/s;return[m,Math.sqrt(Math.max(0,sxx/s-m*m))];};
  const tr=new Float64Array(N),ti=new Float64Array(N);
  S.energy=function(){let ev=0,s=0;for(let i=0;i<N;i++){const p=S.re[i]**2+S.im[i]**2;s+=p;ev+=p*S.V[i];}
    tr.set(S.re);ti.set(S.im);S.fft(tr,ti,false);let ek=0,sk=0;for(let i=0;i<N;i++){const p=tr[i]**2+ti[i]**2;sk+=p;ek+=p*S.k[i]**2/2;}
    return s>0?ek/sk+ev/s:0;};
  return S;
}
function Tbar(E,V0,a){ if(E<=0)return 0;
  if(Math.abs(E-V0)<1e-9)return 1/(1+a*a*V0/2);
  if(E<V0){const k=Math.sqrt(2*(V0-E)),sh=Math.sinh(k*a);return 1/(1+V0*V0*sh*sh/(4*E*(V0-E)));}
  const q=Math.sqrt(2*(E-V0)),sn=Math.sin(q*a);return 1/(1+V0*V0*sn*sn/(4*E*(E-V0)));}
function Tavg(k0,sg,V0,a){const sk=1/(2*sg);let s=0,w=0;for(let j=-400;j<=400;j++){const k=k0+j*sk*6/400;if(k<=0)continue;const g=Math.exp(-((k-k0)**2)/(2*sk*sk));s+=g*Tbar(k*k/2,V0,a);w+=g;}return w?s/w:0;}

function tmT(S,E,i0,i1){const N=S.N,V=S.V,dx=S.dx,VL=V[i0-1],VR=V[i1+1];
  if(E<=VR||E<=VL)return 0;const kL=Math.sqrt(2*(E-VL)),kR=Math.sqrt(2*(E-VR));
  let x=S.x[i1]+dx/2;let pr=Math.cos(kR*x),pi=Math.sin(kR*x),dr=-kR*pi,di=kR*pr;
  for(let i=i1;i>=i0;i--){const q2=2*(E-V[i]);let c,s1,s2;
    if(q2>1e-12){const q=Math.sqrt(q2);c=Math.cos(q*dx);s1=Math.sin(q*dx)/q;s2=q*Math.sin(q*dx);}
    else if(q2<-1e-12){const k=Math.sqrt(-q2);c=Math.cosh(k*dx);s1=Math.sinh(k*dx)/k;s2=-k*Math.sinh(k*dx);}
    else{c=1;s1=dx;s2=0;}
    const nr=c*pr-s1*dr,ni=c*pi-s1*di,mr=s2*pr+c*dr,mi=s2*pi+c*di;pr=nr;pi=ni;dr=mr;di=mi;}
  x-= (i1-i0+1)*dx;
  // A = (psi + psi'/(i kL)) e^{-i kL x}/2 ; psi'/(i k) = (dr+ i di)/(i kL) = (di - i dr)/kL
  const ur=(pr+di/kL)/2,ui=(pi-dr/kL)/2,c=Math.cos(kL*x),s=Math.sin(kL*x);
  const ar=ur*c+ui*s,ai=ui*c-ur*s;return (kR/kL)/(ar*ar+ai*ai);}
function potRange(S){const N=S.N,V=S.V;let i0=-1,i1=-1;const VL=V[1],VR=V[N-2];
  for(let i=1;i<N-1;i++)if(Math.abs(V[i]-VL)>1e-12){i0=i;break;}
  for(let i=N-2;i>0;i--)if(Math.abs(V[i]-VR)>1e-12){i1=i;break;}
  return i0<0?null:[i0,i1];}
function tmAvg(S,k0,sg,rg){const sk=1/(2*sg);let s=0,w=0;for(let j=-150;j<=150;j++){const k=k0+j*sk*5/150;if(k<=0)continue;const g=Math.exp(-((k-k0)**2)/(2*sk*sk));s+=g*tmT(S,k*k/2+S.V[rg[0]-1],rg[0],rg[1]);w+=g;}return w?s/w:0;}

async function runTests(report){const tick=()=>new Promise(r=>setTimeout(r,0));const N=2048,L=200,out=[];
  const rect=(S,c,a,V0)=>{const n=Math.round(a/S.dx),s=Math.round((c+L/2)/S.dx-n/2);for(let i=s;i<s+n;i++)S.V[i]=V0;};
  const run=async(S,n)=>{for(let d=0;d<n;d+=400){S.step(Math.min(400,n-d));await tick();}};
  let S=makeSim(N,L,false);S.dt=0.005;rect(S,0,1,2.5);S.prep();S.packet(-30,2,4);const n0=S.norm(),e0=S.energy();await run(S,4000);
  out.push(['Olasılık korunumu','Soğurucusuz, engelli, 4000 adım','|Δ∫|ψ|²|',Math.abs(S.norm()-n0).toExponential(1),'< 1e-10']);report(out);
  out.push(['Enerji korunumu','Aynı koşu','|ΔE|/E',(Math.abs(S.energy()-e0)/e0).toExponential(1),'< 1e-4']);report(out);
  S=makeSim(N,L,false);S.dt=0.005;S.prep();S.packet(0,0,1.5);await run(S,2000);const sg=S.moments()[1],an=1.5*Math.sqrt(1+(S.t/(2*2.25))**2);
  out.push(['Serbest yayılma','σ(t)=σ₀√(1+(t/2σ₀²)²) ile','bağıl fark',(Math.abs(sg-an)/an).toExponential(1),'< 1e-6']);report(out);
  const w=0.2;S=makeSim(N,L,false);S.dt=0.005;for(let i=0;i<N;i++)S.V[i]=0.5*w*w*S.x[i]**2;S.prep();S.packet(-20,0,Math.sqrt(1/(2*w)));await run(S,Math.round(Math.PI/w/S.dt));
  const m=S.moments();out.push(['Harmonik osilatör','Yarım periyotta ⟨x⟩ = +20 a₀ beklenir','⟨x⟩, genişlik',m[0].toFixed(3)+' a₀, '+m[1].toFixed(3),'20.000, 1.581']);report(out);
  S=makeSim(N,L,true);S.dt=0.005;rect(S,0,1,2.5);S.prep();const rg=potRange(S);S.packet(-25,2,4);await run(S,Math.round(75/S.dt));
  const r=S.region(S.x[rg[0]],S.x[rg[1]]),ta=tmAvg(S,2,4,rg);
  out.push(['Tünelleme olasılığı','Zaman adımlı T ile transfer matrisi','T sayısal / T durağan',(100*r[2]).toFixed(2)+'% / '+(100*ta).toFixed(2)+'%','fark %'+Math.abs(100*(r[2]-ta)/ta).toFixed(2)]);report(out);
  return out;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={makeSim,Tbar,Tavg,AU,tmT,potRange,tmAvg,runTests};
