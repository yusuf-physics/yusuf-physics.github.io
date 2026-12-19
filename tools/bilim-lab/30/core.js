/*CORE-START*/
// Hodgkin–Huxley (1952) modeli, modern işaret kuralı (dinlenme −65 mV), birimler: mV, ms, µA/cm², mS/cm², µF/cm²
const HH0={C:1,gNa:120,gK:36,gL:0.3,ENa:50,EK:-77,EL:-54.387,T:6.3};
const phiT=T=>Math.pow(3,(T-6.3)/10);
function rates(V){const xm=V+40,xn=V+55;
 const am=Math.abs(xm)<1e-7?1:0.1*xm/(1-Math.exp(-xm/10)),bm=4*Math.exp(-(V+65)/18);
 const ah=0.07*Math.exp(-(V+65)/20),bh=1/(1+Math.exp(-(V+35)/10));
 const an=Math.abs(xn)<1e-7?0.1:0.01*xn/(1-Math.exp(-xn/10)),bn=0.125*Math.exp(-(V+65)/80);
 return[am,bm,ah,bh,an,bn];}
function gatesInf(V){const r=rates(V);return[r[0]/(r[0]+r[1]),r[2]/(r[2]+r[3]),r[4]/(r[4]+r[5])];}
function gateTau(V,T){const r=rates(V),k=phiT(T);return[1/(k*(r[0]+r[1])),1/(k*(r[2]+r[3])),1/(k*(r[4]+r[5]))];}
function currents(V,m,h,n,P){const INa=P.gNa*m*m*m*h*(V-P.ENa),IK=P.gK*n*n*n*n*(V-P.EK),IL=P.gL*(V-P.EL);return[INa,IK,IL];}
function deriv(y,I,P,k){const V=y[0],m=y[1],h=y[2],n=y[3],r=rates(V);const c=currents(V,m,h,n,P);
 return[(I-c[0]-c[1]-c[2])/P.C,k*(r[0]*(1-m)-r[1]*m),k*(r[2]*(1-h)-r[3]*h),k*(r[4]*(1-n)-r[5]*n)];}
function rk4(y,t,dt,P,Ifn,k){const a=deriv(y,Ifn(t+dt*1e-9),P,k),y2=y.map((v,i)=>v+dt/2*a[i]),b=deriv(y2,Ifn(t+dt/2),P,k),y3=y.map((v,i)=>v+dt/2*b[i]),c=deriv(y3,Ifn(t+dt/2),P,k),y4=y.map((v,i)=>v+dt*c[i]),d=deriv(y4,Ifn(t+dt*(1-1e-9)),P,k);
 return y.map((v,i)=>v+dt/6*(a[i]+2*b[i]+2*c[i]+d[i]));}
// Durağan durum: I = Σ I_iyon(V, kapılar ∞)
function Iss(V,P){const g=gatesInf(V),c=currents(V,g[0],g[1],g[2],P);return c[0]+c[1]+c[2];}
function restState(P,I=0){let a=-110,b=60;for(let i=0;i<200;i++){const m=(a+b)/2;if(Iss(m,P)-I>0)b=m;else a=m;}const V=(a+b)/2,g=gatesInf(V);return[V,g[0],g[1],g[2]];}
// Uyarı fonksiyonları
function stimFn(S){// S.kind: pulse|pair|step|ramp|hyper|none ; t ms
 const a=S.amp,d=S.dur,t0=S.t0??5;
 if(S.kind==='pulse')return t=>(t>=t0&&t<t0+d)?a:0;
 if(S.kind==='pair')return t=>((t>=t0&&t<t0+d)||(t>=t0+S.gap&&t<t0+S.gap+d))?(t<t0+S.gap?a:(S.amp2??a)):0;
 if(S.kind==='step')return t=>(t>=t0&&t<t0+d)?a:0;
 if(S.kind==='kick')return t=>(t>=t0&&t<t0+d)?a:((t>=S.kt&&t<S.kt+1)?S.ka:0);
 if(S.kind==='ramp')return t=>(t>=t0&&t<t0+d)?a*(t-t0)/d:0;
 if(S.kind==='train')return t=>{if(t<t0||t>=t0+d)return 0;const per=1000/S.f;return((t-t0)%per)<1?a:0;};
 if(S.kind==='bist')return t=>{let I=t<t0?0:t<t0+40?a*(t-t0)/40:a;if(t>=S.kt&&t<S.kt+1)I+=S.ka;return I;};
 return()=>0;}
function simulate(P,Ifn,tEnd,o={}){const dt=o.dt||0.01,k=phiT(P.T),every=o.every||Math.max(1,Math.round(0.05/dt));let y=o.y0?o.y0.slice():restState(P);
 const out={t:[],V:[],m:[],h:[],n:[],INa:[],IK:[],IL:[],I:[],spk:[]};let t=0,prev=y[0];const N=Math.round(tEnd/dt);
 for(let i=0;i<=N;i++){if(i%every===0){const c=currents(y[0],y[1],y[2],y[3],P);out.t.push(t);out.V.push(y[0]);out.m.push(y[1]);out.h.push(y[2]);out.n.push(y[3]);out.INa.push(c[0]);out.IK.push(c[1]);out.IL.push(c[2]);out.I.push(Ifn(t));}
  if(i===N)break;y=rk4(y,t,dt,P,Ifn,k);t=(i+1)*dt;if(prev<0&&y[0]>=0)out.spk.push(t-dt*y[0]/(y[0]-prev));prev=y[0];}
 out.y=y;return out;}
// Hızlı: yalnızca ani atım zamanları
function spikes(P,Ifn,tEnd,dt=0.025,y0,th=0){const k=phiT(P.T);let y=y0?y0.slice():restState(P),t=0,prev=y[0],arm=th===0||y[0]<th-1;const s=[];const N=Math.round(tEnd/dt);
 for(let i=0;i<N;i++){y=rk4(y,t,dt,P,Ifn,k);t=(i+1)*dt;if(arm&&prev<th&&y[0]>=th){s.push(t);if(th!==0)arm=false;}if(y[0]<th-1)arm=true;prev=y[0];if(y[0]!==y[0])break;}return{s,y};}
// Voltaj kıskacı: kapılar tam (üstel) çözülür
function vclamp(P,Vh,Vc,t1,tEnd,dt=0.01){const k=phiT(P.T);let g=gatesInf(Vh),t=0;const out={t:[],V:[],m:[],h:[],n:[],INa:[],IK:[],IL:[],gNa:[],gK:[]};
 for(let i=0;t<=tEnd+1e-9;i++){const V=(t>=1&&t<1+t1)?Vc:Vh;const c=currents(V,g[0],g[1],g[2],P);
  if(i%2===0){out.t.push(t);out.V.push(V);out.m.push(g[0]);out.h.push(g[1]);out.n.push(g[2]);out.INa.push(c[0]);out.IK.push(c[1]);out.IL.push(c[2]);out.gNa.push(P.gNa*g[0]**3*g[1]);out.gK.push(P.gK*g[2]**4);}
  const inf=gatesInf(V),tau=gateTau(V,P.T);g=g.map((x,j)=>inf[j]+(x-inf[j])*Math.exp(-dt/tau[j]));t+=dt;}
 return out;}
// 4×4 Jacobi ve özdeğerler
function jac(y,P,I){const k=phiT(P.T),J=[];for(let j=0;j<4;j++){const h=j?1e-6:1e-5,a=y.slice(),b=y.slice();a[j]+=h;b[j]-=h;const fa=deriv(a,I,P,k),fb=deriv(b,I,P,k);J.push(fa.map((v,i)=>(v-fb[i])/(2*h)));}
 return[0,1,2,3].map(i=>[0,1,2,3].map(j=>J[j][i]));}
function charPoly(A){// Faddeev–LeVerrier: λ⁴ + c1 λ³ + ...
 const n=4;let M=[0,1,2,3].map(i=>[0,1,2,3].map(j=>0));const c=[1];const I=[0,1,2,3].map(i=>[0,1,2,3].map(j=>i===j?1:0));
 for(let k=1;k<=n;k++){const AM=A.map((r,i)=>r.map((_,j)=>r.reduce((s,_,l)=>s+A[i][l]*M[l][j],0)));const Mk=AM.map((r,i)=>r.map((v,j)=>v+c[k-1]*I[i][j]));
  const AMk=A.map((r,i)=>r.map((_,j)=>r.reduce((s,_,l)=>s+A[i][l]*Mk[l][j],0)));let tr=0;for(let i=0;i<n;i++)tr+=AMk[i][i];c.push(-tr/k);M=Mk;}
 return c;}
function polyRoots(c){// Durand–Kerner, monik
 const n=c.length-1;let z=[];for(let i=0;i<n;i++)z.push([Math.cos(2*Math.PI*i/n+0.4)*2,Math.sin(2*Math.PI*i/n+0.4)*2]);
 const sc=Math.max(...c.slice(1).map((v,i)=>Math.pow(Math.abs(v),1/(i+1))));z=z.map(([a,b])=>[a*sc,b*sc]);
 const ev=([a,b])=>{let r=[1,0];for(let k=1;k<=n;k++)r=[r[0]*a-r[1]*b+c[k],r[0]*b+r[1]*a];return r;};
 for(let it=0;it<500;it++){let mv=0;z=z.map((zi,i)=>{let d=[1,0];z.forEach((zj,j)=>{if(j!==i){const p=[zi[0]-zj[0],zi[1]-zj[1]];d=[d[0]*p[0]-d[1]*p[1],d[0]*p[1]+d[1]*p[0]];}});const f=ev(zi),q=d[0]*d[0]+d[1]*d[1],w=[(f[0]*d[0]+f[1]*d[1])/q,(f[1]*d[0]-f[0]*d[1])/q];mv=Math.max(mv,Math.hypot(...w)/(1+Math.hypot(...zi)));return[zi[0]-w[0],zi[1]-w[1]];});if(mv<1e-15)break;}
 return z;}
function eigAt(P,I){const y=restState(P,I);return polyRoots(charPoly(jac(y,P,I)));}
const maxRe=(P,I)=>Math.max(...eigAt(P,I).map(z=>z[0]));
function hopfs(P,lo=0,hi=250){// maxRe işaret değiştirdiği akımlar
 const out=[];let pI=lo,pv=maxRe(P,lo);for(let I=lo+0.5;I<=hi;I+=0.5){const v=maxRe(P,I);if((v>0)!==(pv>0)){let a=pI,b=I;for(let k=0;k<40;k++){const m=(a+b)/2;if((maxRe(P,m)>0)===(pv>0))a=m;else b=m;}out.push((a+b)/2);}pI=I;pv=v;}return out;}
// Sürekli akımda frekans: dinlenmeden (yukarı) ya da ateşleyen durumdan (aşağı)
function rateAt(P,I,y0,T=400,Tm=200,dt=0.025,th=0){const r=spikes(P,()=>I,T,dt,y0,th);const s=r.s.filter(t=>t>T-Tm);let f=0;if(s.length>=2)f=1000*(s.length-1)/(s[s.length-1]-s[0]);return{f,y:r.y,n:s.length};}
function cycleSeed(P,I=12){const r=spikes(P,()=>I,200,0.025);return r.y;}
function fICurve(P,Is,o={}){const seed=cycleSeed(P,Math.max(12,Is[Is.length-1]*0.3));const up=[],dn=[];
 for(const I of Is)up.push(rateAt(P,I,restState(P,I),o.T||400,o.Tm||200).f);
 for(const I of Is)dn.push(rateAt(P,I,seed,o.T||400,o.Tm||200).f);return{up,dn};}
function onsetCurrent(P,hi=9.5,tol=0.005){// süreklilik: ateşlerken akımı adım adım azalt
 let y=cycleSeed(P,hi+0.5),I=hi,st=0.2;for(;;){const r=rateAt(P,I,y,600,300);if(r.n<2){if(st<=tol)return I+st/2;I+=st;st/=4;I-=st;continue;}y=r.y;I-=st;if(I<0)return 0;}}
// Eşik: verilen süreli atım için ani atım üreten en küçük genlik
function fires(P,amp,dur,pre){const t0=pre?pre.t0:2;const f=pre?(t=>((t>=2&&t<2+pre.d)?pre.a:0)+((t>=t0&&t<t0+dur)?amp:0)):(t=>(t>=2&&t<2+dur)?amp:0);
 const r=spikes(P,f,t0+dur+25,0.01);return r.s.filter(t=>t>=t0-0.01).length>0;}
function threshold(P,dur,o={}){let a=0,b=o.max||400;if(!fires(P,b,dur,o.pre))return Infinity;for(let k=0;k<(o.it||30);k++){const m=(a+b)/2;if(fires(P,m,dur,o.pre))b=m;else a=m;}return b;}
function strengthDuration(P,durs){return durs.map(d=>threshold(P,d,{it:24}));}
function refractory(P,gaps,d=0.5){const th=threshold(P,d,{it:24});return{th,r:gaps.map(g=>{const t=threshold(P,d,{pre:{a:th*1.2,d,t0:2+g},it:22,max:th*30});return t/th;})};}
// Kablo (akson): örtük Euler V, kapılar üstel; uçlar kapalı
function makeAxon(o){const L=o.L||8,dx=o.dx||0.02,N=Math.round(L/dx)+1,a=(o.a||238)*1e-4,Ri=o.Ri||35.4;// a cm
 const D=a/(2*Ri)*1e3;// µA/cm² per mV/cm²  (a/2Ri S × 1e-3 V/mV ×1e6 µA/A)
 const P=Object.assign({},HH0,o.P||{});const y0=restState(P);const ax={L,dx,N,D,P,a:o.a||238,Ri,t:0,V:new Float64Array(N).fill(y0[0]),m:new Float64Array(N).fill(y0[1]),h:new Float64Array(N).fill(y0[2]),n:new Float64Array(N).fill(y0[3]),blk:o.blk||null,stim:o.stim||[{x:0.1,t0:0,d:0.2,amp:o.amp||200,w:0.2}]};
 ax.cA=new Float64Array(N);ax.cB=new Float64Array(N);ax.cC=new Float64Array(N);ax.cR=new Float64Array(N);return ax;}
function axonStep(ax,dt){const{N,dx,D,P,V,m,h,n}=ax;const k=phiT(P.T),r=D/(dx*dx),A=ax.cA,B=ax.cB,Cc=ax.cC,R=ax.cR;const t=ax.t+dt/2;
 for(let i=0;i<N;i++){const v=V[i],rt=rates(v);// kapılar (yarım adım kayık)
  const am=rt[0]*k,bm=rt[1]*k,ah=rt[2]*k,bh=rt[3]*k,an=rt[4]*k,bn=rt[5]*k;
  let s=am+bm;m[i]=am/s+(m[i]-am/s)*Math.exp(-dt*s);s=ah+bh;h[i]=ah/s+(h[i]-ah/s)*Math.exp(-dt*s);s=an+bn;n[i]=an/s+(n[i]-an/s)*Math.exp(-dt*s);
  const x=i*dx,bl=ax.blk&&x>=ax.blk[0]&&x<=ax.blk[1]?0:1;const gNa=bl*P.gNa*m[i]**3*h[i],gK=P.gK*n[i]**4,G=gNa+gK+P.gL;let Ie=0;
  for(const s of ax.stim)if(t>=s.t0&&t<s.t0+s.d&&Math.abs(x-s.x)<=s.w/2)Ie+=s.amp;
  const lap=(i>0?1:0)+(i<N-1?1:0);A[i]=i>0?-r*dt/P.C:0;Cc[i]=i<N-1?-r*dt/P.C:0;B[i]=1+(lap*r+G)*dt/P.C;R[i]=v+dt/P.C*(gNa*P.ENa+gK*P.EK+P.gL*P.EL+Ie);}
 // Thomas
 for(let i=1;i<N;i++){const w=A[i]/B[i-1];B[i]-=w*Cc[i-1];R[i]-=w*R[i-1];}V[N-1]=R[N-1]/B[N-1];for(let i=N-2;i>=0;i--)V[i]=(R[i]-Cc[i]*V[i+1])/B[i];ax.t+=dt;}
function axonVelocity(o,dt=0.01){const ax=makeAxon(o);const x1=o.x1??(ax.L*0.375),x2=o.x2??(ax.L*0.625),i1=Math.round(x1/ax.dx),i2=Math.round(x2/ax.dx);let t1=null,t2=null,p1=ax.V[i1],p2=ax.V[i2];const T=o.T||12;
 while(ax.t<T){axonStep(ax,dt);const v1=ax.V[i1],v2=ax.V[i2];if(t1===null&&p1<0&&v1>=0)t1=ax.t-dt*v1/(v1-p1);if(t2===null&&p2<0&&v2>=0){t2=ax.t-dt*v2/(v2-p2);break;}p1=v1;p2=v2;}
 if(t1===null||t2===null)return{v:NaN,t1,t2};return{v:(x2-x1)/(t2-t1)*10,t1,t2,peak:null};}// cm/ms → m/s ×10
// Sinaps (Destexhe, Mainen ve Sejnowski 1994 kinetik modeli)
const SYN={ampa:{al:1.1,be:0.19,E:0},gaba:{al:5,be:0.18,E:-80}};
function synSim(o){const P=Object.assign({},HH0,o.P||{}),k=phiT(P.T),dt=o.dt||0.01,T=o.T||120,S=SYN[o.type||'ampa'];const Ifn=stimFn(o.stim);
 let a=restState(P),b=restState(P),s=0,t=0;const out={t:[],VA:[],VB:[],s:[],g:[],sa:[],sb:[]};let pa=a[0],pb=b[0];const N=Math.round(T/dt);
 for(let i=0;i<=N;i++){if(i%5===0){out.t.push(t);out.VA.push(a[0]);out.VB.push(b[0]);out.s.push(s);out.g.push(o.g*s);}
  if(i===N)break;
  const Tr=1/(1+Math.exp(-(a[0]-2)/5));const fs=x=>S.al*Tr*(1-x)-S.be*x;const s1=s+dt*fs(s);s=s+dt/2*(fs(s)+fs(s1));
  const gs=o.g*s,IB=-gs*(b[0]-S.E)+(o.IB||0);a=rk4(a,t,dt,P,Ifn,k);b=rk4(b,t,dt,P,()=>IB,k);t+=dt;
  if(pa<0&&a[0]>=0)out.sa.push(t);if(pb<0&&b[0]>=0)out.sb.push(t);pa=a[0];pb=b[0];}
 return out;}
// Na yükü: bir atımda giren Na yükü ve en az gereken (C·ΔV)
function chargeStats(r){let qNa=0;for(let i=1;i<r.t.length;i++)qNa+=-Math.min(0,r.INa[i])*(r.t[i]-r.t[i-1]);const vmax=Math.max(...r.V),vmin=r.V[0];return{qNa,qmin:1*(vmax-vmin),ratio:qNa/(vmax-vmin)};}// nC/cm²
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');
 const e=v=>{if(v===0)return'0';const k=Math.floor(Math.log10(Math.abs(v)));return f(v/10**k,1)+'·10'+String(k).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};const tick=()=>new Promise(r=>setTimeout(r,0));const P=Object.assign({},HH0);
 // 1 Dinlenme
 {const y=restState(P);push(['Dinlenme durumu','I = 0, 6,3 °C','V · m∞ · h∞ · n∞',f(y[0],3)+' mV · '+f(y[1],4)+' · '+f(y[2],4)+' · '+f(y[3],4),'≈ −65 mV · 0,053 · 0,596 · 0,318']);}
 // 2 Adım yakınsaması
 {const Ifn=stimFn({kind:'pulse',amp:10,dur:1,t0:1}),TT=3.4;const ref=simulate(P,Ifn,TT,{dt:0.0005}).y[0];const o=[];for(const dt of[0.05,0.025,0.0125]){o.push(Math.abs(simulate(P,Ifn,TT,{dt}).y[0]-ref));}
  push(['RK4 adım yakınsaması','10 µA/cm², 1 ms atım; yükselme sırasında t = 3,4 ms’deki V, dt = 0,0005 ms çözüme göre','hata: dt = 0,05 / 0,025 / 0,0125 ms · log₂ oran',o.map(x=>e(x)+' mV').join(' / ')+' · '+f(Math.log2(o[0]/o[1]),2)+' / '+f(Math.log2(o[1]/o[2]),2),'oran ≈ 4 (dördüncü mertebe)']);}
 await tick();
 // 3 Tek atım şekli
 {const r=simulate(P,stimFn({kind:'pulse',amp:10,dur:1,t0:1}),25,{dt:0.01,every:1});let vm=-1e9,im=0;r.V.forEach((v,i)=>{if(v>vm){vm=v;im=i;}});const vmin=Math.min(...r.V.slice(im));const i0=r.V.findIndex(v=>v>0),i1=r.V.findIndex((v,i)=>i>i0&&v<0);
  push(['Aksiyon potansiyeli','10 µA/cm², 1 ms, 6,3 °C','tepe · ard-hiperpolarizasyon · 0 mV üstünde kalma',f(vm,1)+' mV · '+f(vmin,1)+' mV · '+f(r.t[i1]-r.t[i0],2)+' ms','tepe ENa = 50 mV’nin altında; çukur EK = −77 mV’nin üstünde']);}
 // 4 Hopf noktaları
 {const H=hopfs(P,0,200);push(['Dinlenme durumunun kararlılığı','sabit akım, 6,3 °C; 4×4 Jacobi özdeğerleri','kararlılığın bittiği / geri geldiği akım',H.map(x=>f(x,2)).join(' / ')+' µA/cm²','≈ 9,78 (alt kritik Hopf) / ≈ 154 (depolarizasyon bloğu)']);}
 await tick();
 // 5 Ateşlemenin başlangıcı
 {const Iv=onsetCurrent(P);let y=cycleSeed(P,10),r;for(let I=9.5;I>=6.3-1e-9;I-=0.2){r=rateAt(P,I,y,600,300);y=r.y;}r=rateAt(P,6.3,y,1000,400);
  push(['Sürekli ateşlemenin alt sınırı','ateşleyen durumdan başlayarak akım azaltılır; ikiye bölme','en küçük akım · 6,3 µA/cm²’de frekans',f(Iv,2)+' µA/cm² · '+f(r.f,1)+' Hz','≈ 6,26–6,27 µA/cm²; frekans sıfırdan değil ≈ 50 Hz’den başlar (2. sınıf)']);
  const rr=rateAt(P,8,restState(P,8),600,300),rc=rateAt(P,8,cycleSeed(P,10),600,300);
  push(['Çift kararlılık','I = 8 µA/cm² (6,26 ile 9,78 arası)','dinlenmeden başlayınca / ateşlerken frekans',f(rr.f,1)+' / '+f(rc.f,1)+' Hz','0 / > 0: iki durum yan yana']);}
 await tick();
 // 6 Sıcaklık
 {const o=[];for(const T of[6.3,18.5]){const r=simulate(Object.assign({},P,{T}),stimFn({kind:'pulse',amp:T>10?30:10,dur:T>10?0.3:1,t0:1}),20,{dt:0.005});const i0=r.V.findIndex(v=>v>0),i1=r.V.findIndex((v,i)=>i>i0&&v<0);o.push(r.t[i1]-r.t[i0]);}
  push(['Sıcaklık katsayısı','Q₁₀ = 3, φ = 3^((T − 6,3)/10)','0 mV üstünde kalma: 6,3 °C / 18,5 °C · oran',f(o[0],3)+' / '+f(o[1],3)+' ms · '+f(o[0]/o[1],2),'kapılar φ(18,5) = '+f(phiT(18.5),2)+' kat hızlanır; atım genliği de küçüldüğü için 0 mV üstü süre daha çok kısalır']);}
 await tick();
 // 7 Yayılma hızı
 {const v1=axonVelocity({a:238,Ri:35.4,P:{T:18.5},L:8,dx:0.02},0.01).v,v2=axonVelocity({a:238,Ri:35.4,P:{T:18.5},L:8,dx:0.01},0.005).v;
  push(['Kalamar dev aksonunda yayılma hızı','a = 238 µm, R₂ = 35,4 Ω·cm, 18,5 °C (HH 1952)','hız: dx = 0,2 mm, dt = 0,01 ms / dx = 0,1 mm, dt = 0,005 ms',f(v1,2)+' / '+f(v2,2)+' m/s','HH’nin hesabı 18,8 m/s; ölçülen 21,2 m/s']);
  await tick();
  const va=axonVelocity({a:59.5,Ri:35.4,P:{T:18.5},L:4,dx:0.01},0.005).v;
  push(['Hız ve akson yarıçapı','a = 238 ve 59,5 µm (4 kat ince), aynı zar','hız oranı',f(v2/va,3),'kablo kuramı: √4 = 2 (miyelinsiz lifte v ∝ √a)']);}
 await tick();
 // 8 Güç–süre
 {const d=[0.05,0.1,0.5,1,5,20],th=strengthDuration(P,d);const rh=th[th.length-1];const ch=(()=>{for(let i=1;i<d.length;i++)if(th[i]<=2*rh){const a=Math.log(d[i-1]),b=Math.log(d[i]),u=(Math.log(2*rh)-Math.log(th[i-1]))/(Math.log(th[i])-Math.log(th[i-1]));return Math.exp(a+u*(b-a));}return NaN;})();
  push(['Güç–süre ilişkisi','tek dikdörtgen atım, 6,3 °C','eşik (µA/cm²) 0,05 / 0,1 / 0,5 / 1 / 5 / 20 ms · Q = I·d (0,05 / 0,1 ms)',th.map(x=>f(x,2)).join(' / ')+' · '+f(th[0]*d[0],3)+' / '+f(th[1]*d[1],3)+' nC/cm²','kısa atımda yük ≈ sabit (Lapicque); kronaksi ≈ '+f(ch,2)+' ms']);}
 await tick();
 // 9 Refrakter
 {const R=refractory(P,[3,5,8,12,20]);push(['Refrakter dönem','0,5 ms atım çifti; ikinci atımın eşiği / tek atım eşiği','aralık 3 / 5 / 8 / 12 / 20 ms',R.r.map(x=>isFinite(x)?f(x,2):'∞').join(' / '),'mutlak refrakterde ateşleme yok (∞), sonra 1’e doğru iner']);}
 await tick();
 // 10 Anot kırılması ve TTX
 {const a=simulate(P,stimFn({kind:'step',amp:-10,dur:20,t0:5}),50,{dt:0.01});const ttx=simulate(Object.assign({},P,{gNa:0}),stimFn({kind:'pulse',amp:50,dur:1,t0:1}),20,{dt:0.01});
  push(['Anot kırılması · TTX','−10 µA/cm², 20 ms sonra serbest · gNa = 0, 50 µA/cm² atım','atım sayısı · en yüksek V',a.spk.length+' (t = '+f(a.spk[0]||0,1)+' ms) · '+f(Math.max(...ttx.V),1)+' mV','1 (akım kesilince) · ani atım yok']);}
 // 11 Voltaj kıskacı
 {const r=vclamp(P,-65,0,10,12);const iK=r.gK[r.t.findIndex(t=>t>=10.9)],g=gatesInf(0);const ipk=Math.min(...r.INa);
  push(['Voltaj kıskacı','−65 → 0 mV, 10 ms','gK (10 ms) / gK·n∞⁴ · en büyük Na akımı',f(iK,3)+' / '+f(36*g[2]**4,3)+' mS/cm² · '+f(ipk,0)+' µA/cm²','gK kararlı değere oturur; Na akımı içeri (eksi) ve geçici']);}
 // 12 Sinaps
 {const r=synSim({type:'ampa',g:0.1,stim:{kind:'pulse',amp:20,dur:1,t0:5},T:60});const i=r.s.indexOf(Math.max(...r.s));const s1=r.s[i],j=r.s.findIndex((v,k)=>k>i&&v<s1/Math.E);
  push(['Sinaps (AMPA, kinetik model)','tek ön ateşleme; α = 1,1 /mM/ms, β = 0,19 /ms','açık kesir tepe · sönüm zamanı',f(s1,3)+' · '+f(r.t[j]-r.t[i],2)+' ms','sönüm 1/β = '+f(1/0.19,2)+' ms']);}
 // 13 Na verimi
 {const o=[];for(const T of[6.3,18.5]){const r=simulate(Object.assign({},P,{T}),stimFn({kind:'pulse',amp:T>10?40:10,dur:T>10?0.3:1,t0:1}),25,{dt:0.002,every:1});o.push(chargeStats(r));}
  push(['Na yükünün verimi','tek aksiyon potansiyeli; 6,3 °C ve 18,5 °C','giren Na yükü / C·ΔV (en az gereken)',o.map(q=>f(q.qNa,0)+' / '+f(q.qmin,0)+' nC/cm² = '+f(q.ratio,1)).join(' · '),'> 1: Na ve K akımları üst üste biner; Hodgkin’in kalamar ölçümü ≈ 4 kat']);}
 await tick();
 // 14 Sıcak blok
 {const ok=T=>{const v=axonVelocity({a:238,Ri:35.4,P:{T},L:6,dx:0.02,amp:400},0.005).v;return isFinite(v)&&v>0;};let a=20,b=45;for(let k=0;k<14;k++){const m=(a+b)/2;if(ok(m))a=m;else b=m;}
  const vs=[6.3,18.5,25].map(T=>axonVelocity({a:238,Ri:35.4,P:{T},L:6,dx:0.02,amp:400},0.005).v);
  push(['Sıcaklık ve iletim bloğu','a = 238 µm akson, sıcaklık artırılır','hız 6,3 / 18,5 / 25 °C · iletimin durduğu sıcaklık',vs.map(v=>f(v,1)).join(' / ')+' m/s · '+f((a+b)/2,1)+' °C','HH modeli ≈ 28 °C üstünde atım üretemez (literatür)']);}
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={HH0,rates,gatesInf,gateTau,restState,simulate,stimFn,spikes,vclamp,hopfs,maxRe,onsetCurrent,rateAt,cycleSeed,fICurve,threshold,strengthDuration,refractory,makeAxon,axonStep,axonVelocity,synSim,chargeStats,phiT,runTests};
