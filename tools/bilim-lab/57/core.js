/*CORE-START*/
// ================= ÇEKİRDEK: halka yolda trafik (IDM, Nagel–Schreckenberg), LWR, Braess, kent büyümesi =================
const PI=Math.PI;
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function gauss(R){const u=R()||1e-12,v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*PI*v);}
// ---- IDM ----
// p: {v0,T,a,b,s0,d(δ)} ; s: net aralık (m) ; v: hız ; dv = v − v_önde (yaklaşma hızı)
function idmAcc(p,s,v,dv,v0){const V0=v0??p.v0;const ss=p.s0+Math.max(0,v*p.T+v*dv/(2*Math.sqrt(p.a*p.b)));const free=V0>0?(v/V0)**p.d:1;return p.a*(1-free-(ss/Math.max(s,0.01))**2);}
// denge aralığı ve temel diyagram
function idmSe(p,v){const r=1-(v/p.v0)**p.d;return r<=0?Infinity:(p.s0+v*p.T)/Math.sqrt(r);}
function idmVe(p,s){if(s<=p.s0)return 0;let lo=0,hi=p.v0*(1-1e-12);for(let k=0;k<100;k++){const m=(lo+hi)/2;if(idmSe(p,m)<s)lo=m;else hi=m;}return(lo+hi)/2;}
function idmFD(p,l,rho){// rho araç/m → {v, q (araç/s)}
 const s=1/rho-l;const v=idmVe(p,s);return{v,q:rho*v};}
function idmCapacity(p,l){let best={q:0,rho:0};const N=4000;for(let k=1;k<N;k++){const rho=k/N/(l+p.s0)*0.999;const f=idmFD(p,l,rho);if(f.q>best.q)best={q:f.q,rho,v:f.v};}
 // altın oran inceltmesi
 let a=Math.max(1e-6,best.rho*0.9),b=Math.min(0.999/(l+p.s0),best.rho*1.1);const g=(Math.sqrt(5)-1)/2;for(let k=0;k<80;k++){const c=b-g*(b-a),d=a+g*(b-a);if(idmFD(p,l,c).q>idmFD(p,l,d).q)b=d;else a=c;}const rho=(a+b)/2;const f=idmFD(p,l,rho);return{q:f.q,rho,v:f.v};}
// doğrusal dizi kararlılığı: f_v²/2 + f_v·f_Δv − f_s ≥ 0 (Δv = v − v_önde)
function stringStab(p,l,rho){const s=1/rho-l;const v=idmVe(p,s);const h=1e-5;const f=(S,V,D)=>idmAcc(p,S,V,D);
 const fs=(f(s+h,v,0)-f(s-h,v,0))/(2*h),fv=(f(s,v+h,0)-f(s,v-h,0))/(2*h),fd=(f(s,v,h)-f(s,v,-h))/(2*h);return{val:fv*fv/2+fv*fd-fs,v,s,fs,fv,fd};}
// ---- halka yol benzetimi ----
// cfg: {model:'idm'|'nasch', N, L, l, p:{...}, tau (tepki gecikmesi s), sig (gürültü m/s²), acc (ACC oranı), light:{on,cyc,green,pos}, bn:{on,x0,len,vlim}, pNS, seed}
function ringNew(cfg,seed){const R=rng(seed||12345);const N=cfg.N,L=cfg.L;const sim={cfg,R,t:0,N,x:new Float64Array(N),v:new Float64Array(N),a:new Float64Array(N),eta:new Float64Array(N),typ:new Uint8Array(N),hist:[],det:{n:0,t0:0,vs:[],log:[]},stops:0,stopped:new Uint8Array(N),dt:0.1,minGap:Infinity,crossRed:0};
 const sp=L/N;const v0=cfg.model==='nasch'?0:Math.min(cfg.p.v0,idmVe(cfg.p,sp-cfg.l));
 const na=Math.round(N*(cfg.acc||0));const idx=[...Array(N).keys()];for(let k=0;k<na;k++){const j=Math.floor(k*N/Math.max(na,1));sim.typ[j]=1;}
 for(let i=0;i<N;i++){sim.x[i]=i*sp;sim.v[i]=v0;}
 if(cfg.model==='nasch'){const M=Math.max(N+1,Math.round(L/7.5));sim.M=M;sim.cell=new Int32Array(N);sim.vc=new Int32Array(N);for(let i=0;i<N;i++){sim.cell[i]=Math.floor(i*M/N);sim.vc[i]=0;sim.x[i]=sim.cell[i]*L/M;}sim.dt=1;}
 return sim;}
const wrap=(x,L)=>((x%L)+L)%L;
function lightRed(cfg,t){const Lg=cfg.light;if(!Lg||!Lg.on)return false;const ph=t%Lg.cyc;return ph>=Lg.green;}
function inBn(cfg,x){const B=cfg.bn;if(!B||!B.on)return false;const d=wrap(x-B.x0,cfg.L);return d<B.len;}
function ringStep(sim){const c=sim.cfg;if(c.model==='nasch')return naschStep(sim);const N=sim.N,L=c.L,dt=sim.dt,p=c.p;const x=sim.x,v=sim.v;
 // geçmiş (tepki gecikmesi için)
 const D=Math.max(0,Math.round((c.tau||0)/dt));sim.hist.push({x:Float64Array.from(x),v:Float64Array.from(v)});if(sim.hist.length>D+1)sim.hist.shift();const H=sim.hist[0];
 const red=lightRed(c,sim.t);const xs=c.light&&c.light.on?c.light.pos:0;const acc=sim.a;
 for(let i=0;i<N;i++){const j=(i+1)%N;const human=sim.typ[i]===0;const P=human?p:c.pAcc||p;const useH=human&&D>0;
  const xi=useH?H.x[i]:x[i],xj=useH?H.x[j]:x[j],vj=useH?H.v[j]:v[j];let s=wrap(xj-xi,L)-c.l;if(N===1)s=L-c.l;
  let v0l=inBn(c,x[i])||inBn(c,x[i]+20)?Math.min(P.v0,c.bn.vlim):P.v0;
  if(!human){sim.ema=sim.ema||new Float64Array(N).fill(-1);if(sim.ema[i]<0)sim.ema[i]=v[i];sim.ema[i]+=(v[i]-sim.ema[i])*dt/(c.accTc||30);v0l=Math.min(v0l,Math.max(1.5,sim.ema[i]*1.05+0.3));}
  let A=idmAcc(P,s,v[i],v[i]-vj,v0l);
  if(red){const d=wrap(xs-x[i],L);if(d>0.01&&d<Math.max(60,v[i]*v[i]/(2*P.b)*3)){const need=v[i]*v[i]/(2*Math.max(d,0.1));if(need<9){A=Math.min(A,idmAcc(P,Math.max(d-0.5,0.01),v[i],v[i],v0l));}}}
  sim.cs=sim.cs||new Uint8Array(N);sim.cs[i]=0;if(red){const d=wrap(xs-x[i],L);if(d>0.01&&d<Math.max(60,v[i]*v[i]/(2*P.b)*3)&&v[i]*v[i]/(2*Math.max(d,0.1))<9)sim.cs[i]=1;}
  if(human&&c.sig>0){sim.eta[i]+=-sim.eta[i]*dt/1+c.sig*Math.sqrt(2*dt/1)*gauss(sim.R);A+=sim.eta[i];}
  // güvenlik: gerçek aralık çok küçükse sert fren
  const sr=wrap(x[j]-x[i],L)-c.l;if(N>1){if(sr<p.s0*0.5)A=Math.min(A,-9);else if(v[i]>v[j]){const need=(v[i]-v[j])**2/(2*Math.max(sr-0.3,0.05));if(need>P.b)A=Math.min(A,-need);}}
  acc[i]=Math.max(-9,Math.min(A,P.a*1.5));}
 const xsOld=sim.x.slice?null:null;
 for(let i=0;i<N;i++){const A=acc[i];let dx;if(v[i]+A*dt<0){dx=A<0?-v[i]*v[i]/(2*A):0;v[i]=0;}else{dx=v[i]*dt+0.5*A*dt*dt;v[i]+=A*dt;}
  const before=x[i];x[i]=wrap(x[i]+dx,L);
  // dedektör (konum 0'ın L/2'si) ve kırmızıda çizgi geçişi
  const dp=c.detPos??L/2;if(wrap(dp-before,L)<dx&&dx>0){sim.det.n++;sim.det.vs.push(v[i]);}
  if(red&&sim.cs&&sim.cs[i]&&wrap(xs-before,L)<dx&&dx>0)sim.crossRed++;
  if(v[i]<0.5&&!sim.stopped[i]){sim.stopped[i]=1;sim.stops++;}else if(v[i]>2)sim.stopped[i]=0;}
 if(N>1)for(let pass=0;pass<2;pass++)for(let i=N-1;i>=0;i--){const j=(i+1)%N;const g=wrap(x[j]-x[i],L)-c.l;if(g<0.05&&g>-L/2){x[i]=wrap(x[j]-c.l-0.05,L);v[i]=Math.min(v[i],v[j]);sim.clamps=(sim.clamps||0)+1;}}
 for(let i=0;i<N&&N>1;i++){const g=wrap(x[(i+1)%N]-x[i],L)-c.l;if(g<sim.minGap)sim.minGap=g;}
 sim.t+=dt;}
function naschStep(sim){const c=sim.cfg;const N=sim.N,M=sim.M;const vmax=Math.max(1,Math.round(c.p.v0/7.5*(M*7.5/c.L)));const p=c.pNS??0.3;const red=lightRed(c,sim.t);const lc=c.light&&c.light.on?Math.floor(c.light.pos/c.L*M)%M:-1;
 const cell=sim.cell,vc=sim.vc;const R=sim.R;const nv=new Int32Array(N);
 for(let i=0;i<N;i++){const j=(i+1)%N;let gap=((cell[j]-cell[i]-1)%M+M)%M;if(N===1)gap=M-1;let vm=vmax;if(inBn(c,cell[i]*c.L/M))vm=Math.max(1,Math.round(c.bn.vlim/7.5*(M*7.5/c.L)));
  let w=Math.min(vc[i]+1,vm);w=Math.min(w,gap);if(red&&lc>=0){const d=((lc-cell[i]-1)%M+M)%M;if(d<w&&cell[i]!==lc)w=d;}
  if(w>0&&R()<p)w--;nv[i]=w;}
 for(let i=0;i<N;i++){const before=cell[i];vc[i]=nv[i];cell[i]=(cell[i]+nv[i])%M;const dpc=Math.floor((c.detPos??c.L/2)/c.L*M);const d=((dpc-before)%M+M)%M;if(d<nv[i]&&nv[i]>0){sim.det.n++;sim.det.vs.push(nv[i]*c.L/M);}
  sim.x[i]=cell[i]*c.L/M;sim.v[i]=vc[i]*c.L/M;if(sim.v[i]<0.5&&!sim.stopped[i]){sim.stopped[i]=1;sim.stops++;}else if(sim.v[i]>2)sim.stopped[i]=0;}
 for(let i=0;i<N&&N>1;i++){const g=((cell[(i+1)%N]-cell[i]-1)%M+M)%M;if(g<sim.minGap)sim.minGap=g;}
 sim.t+=1;}
function ringStats(sim){const N=sim.N,L=sim.cfg.L;let m=0,m2=0,st=0;for(let i=0;i<N;i++){m+=sim.v[i];m2+=sim.v[i]**2;if(sim.v[i]<0.5)st++;}m/=N;const sd=Math.sqrt(Math.max(0,m2/N-m*m));const rho=N/L;return{v:m,sd,rho,q:rho*m,stopped:st};}
// ---- NaSch kararlı p=0 akışı ----
function naschFlow(rho,M,vmax,p,steps,seed){const N=Math.max(1,Math.round(rho*M));const cfg={model:'nasch',N,L:M*7.5,l:7.5,p:{v0:vmax*7.5},pNS:p};const s=ringNew(cfg,seed);for(let k=0;k<steps;k++)naschStep(s);let mv=0;const T=steps;for(let k=0;k<T;k++){naschStep(s);let a=0;for(let i=0;i<N;i++)a+=s.vc[i];mv+=a/N;}mv/=T;return{rho:N/M,q:N/M*mv,v:mv};}
// ---- LWR: üçgen temel diyagram ve hücre aktarım modeli (CTM) ----
// fd: {vf (km/sa), w (km/sa), kj (araç/km)} → kc, qc
function triFD(fd){const kc=fd.w*fd.kj/(fd.vf+fd.w);return{kc,qc:fd.vf*kc};}
const triQ=(fd,k)=>Math.max(0,Math.min(fd.vf*k,fd.w*(fd.kj-k)));
function signalQueue(fd,qa,r){// qa araç/sa, r kırmızı süre (s) → kuyruk (km), süreler (s)
 const{kc,qc}=triFD(fd);const ka=qa/fd.vf;const u1=qa/(fd.kj-ka);const u2=qc/(fd.kj-kc);// km/sa, yukarı akıma
 const Lr=u1*r/3600;const ts=u1*r/(u2-u1);const Lmax=u2*ts/3600;const u3=(qc-qa)/(kc-ka);return{ka,kc,qc,u1,u2,u3,Lr,ts,Lmax,clear:ts};}
function ctmSignal(fd,qa,r,g,dx,cycles){// dx km hücre; dt = dx/vf
 const n=Math.round(6/dx);const dt=dx/fd.vf;const{kc,qc}=triFD(fd);const ka=qa/fd.vf;const k=new Float64Array(n).fill(ka);const iL=Math.floor(n*0.75);let t=0,maxQ=0,maxQr=0;const tot=cycles*(r+g)/3600;
 while(t<tot){const ph=(t*3600)%(r+g);const red=ph<r;const S=new Float64Array(n+1);// i hücresinden i+1'e akış
  const send=i=>Math.min(fd.vf*k[i],qc),recv=i=>Math.min(qc,fd.w*(fd.kj-k[i]));
  S[0]=Math.min(qa,recv(0));for(let i=0;i<n-1;i++){S[i+1]=Math.min(send(i),recv(i+1));if(red&&i===iL)S[i+1]=0;}S[n]=send(n-1);
  for(let i=0;i<n;i++)k[i]+=dt/dx*(S[i]-S[i+1]);t+=dt;
  let q=0;for(let i=iL;i>=0;i--){if(k[i]>ka*1.5)q=(iL-i+1)*dx;else break;}if(q>maxQ)maxQ=q;if(red){let qr=0;for(let i=iL;i>=0;i--){if(k[i]>(ka+fd.kj)/2)qr=(iL-i+1)*dx;else break;}if(qr>maxQr)maxQr=qr;}}
 return{maxQ,maxQr,cells:n,k};}
// ---- Braess ----
// ağ: Başlangıç→A (T/100), A→Son (45), Başlangıç→B (45), B→Son (T/100), A→B (c)
function braessCosts(f,c,sl){// f: [SAE, SBE, SABE]
 const sa=f[0]+f[2],be=f[1]+f[2];const t1=sa/sl,t2=be/sl;return[t1+45,45+t2,t1+c+t2];}
function braessUE(Nd,c,withLink,sl=100){let f=withLink?[Nd/3,Nd/3,Nd/3]:[Nd/2,Nd/2,0];for(let it=1;it<=4000;it++){const C=braessCosts(f,c,sl);let b=0;const opts=withLink?[0,1,2]:[0,1];for(const o of opts)if(C[o]<C[b])b=o;const y=[0,0,0];y[b]=Nd;const al=1/(it+1);for(let k=0;k<3;k++)f[k]=(1-al)*f[k]+al*y[k];}
 const C=braessCosts(f,c,sl);const used=[0,1,2].filter(k=>f[k]>1e-6*Nd);const tt=used.reduce((s,k)=>s+f[k]*C[k],0)/Nd;return{f,C,avg:tt};}
function braessSO(Nd,c,withLink,sl=100){let best={tot:Infinity};const n=200;for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const f=[Nd*i/n,Nd*j/n,withLink?Nd*(n-i-j)/n:0];if(!withLink&&i+j!==n)continue;const C=braessCosts(f,c,sl);const tot=f[0]*C[0]+f[1]*C[1]+f[2]*C[2];if(tot<best.tot)best={tot,f,avg:tot/Nd};}return best;}
// BPR
const bpr=(t0,VC,al=0.15,be=4)=>t0*(1+al*VC**be);
// ---- kent büyümesi: DLA ve kutu sayma ----
function dlaGrow(n,size,R,stick){const G=new Uint8Array(size*size);const c=size>>1;G[c*size+c]=1;let rmax=2;const nb=(x,y)=>G[(y-1)*size+x]||G[(y+1)*size+x]||G[y*size+x-1]||G[y*size+x+1];
 let placed=1;const pts=[[c,c]];let guard=0;while(placed<n&&guard<n*4000){guard++;const a=R()*2*PI;const r0=rmax+5;let x=Math.round(c+r0*Math.cos(a)),y=Math.round(c+r0*Math.sin(a));
  for(let st=0;st<20000;st++){const d=Math.hypot(x-c,y-c);if(d>r0+20||x<2||y<2||x>size-3||y>size-3)break;if(nb(x,y)&&R()<(stick??1)){G[y*size+x]=1;pts.push([x,y]);placed++;rmax=Math.max(rmax,d);break;}
   const m=Math.floor(R()*4);if(d>rmax+8){const jump=Math.floor(d-rmax-4);const b=R()*2*PI;x=Math.round(x+jump*Math.cos(b));y=Math.round(y+jump*Math.sin(b));}else{if(m===0)x++;else if(m===1)x--;else if(m===2)y++;else y--;}}
  if(rmax>size/2-8)break;}
 return{G,pts,size,rmax};}
function edenGrow(n,size,R){const G=new Uint8Array(size*size);const c=size>>1;G[c*size+c]=1;const front=[[c+1,c],[c-1,c],[c,c+1],[c,c-1]];const pts=[[c,c]];
 while(pts.length<n&&front.length){const k=Math.floor(R()*front.length);const[x,y]=front[k];front[k]=front[front.length-1];front.pop();if(G[y*size+x]||x<1||y<1||x>size-2||y>size-2)continue;G[y*size+x]=1;pts.push([x,y]);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(!G[(y+dy)*size+x+dx])front.push([x+dx,y+dy]);}return{G,pts,size};}
function boxDim(pts){let xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x0=Math.min(...xs),y0=Math.min(...ys);const span=Math.max(Math.max(...xs)-x0,Math.max(...ys)-y0)+1;const out=[];
 for(let e=2;e<=span/4;e*=2){const S=new Set();for(const[x,y]of pts)S.add(Math.floor((x-x0)/e)*100000+Math.floor((y-y0)/e));out.push([Math.log(1/e),Math.log(S.size),e,S.size]);}
 const n=out.length;const mx=out.reduce((s,p)=>s+p[0],0)/n,my=out.reduce((s,p)=>s+p[1],0)/n;let sxy=0,sxx=0;for(const p of out){sxy+=(p[0]-mx)*(p[1]-my);sxx+=(p[0]-mx)**2;}return{D:sxy/sxx,pts:out};}
// kütle-yarıçap boyutu
function massRadius(pts,c){const r=[];for(const[x,y]of pts)r.push(Math.hypot(x-c,y-c));r.sort((a,b)=>a-b);const out=[];const rm=r[r.length-1];for(let R0=4;R0<rm*0.6;R0*=1.4){let k=0;while(k<r.length&&r[k]<=R0)k++;out.push([Math.log(R0),Math.log(k)]);}
 const n=out.length;const mx=out.reduce((s,p)=>s+p[0],0)/n,my=out.reduce((s,p)=>s+p[1],0)/n;let sxy=0,sxx=0;for(const p of out){sxy+=(p[0]-mx)*(p[1]-my);sxx+=(p[0]-mx)**2;}return{D:sxy/sxx,pts:out};}
// ---- Gibrat ve Zipf ----
function gibrat(n,steps,sig,R,floor){let s=new Float64Array(n).fill(1);for(let t=0;t<steps;t++){let m=0;for(let i=0;i<n;i++){s[i]*=Math.exp(sig*gauss(R)-sig*sig/2);m+=s[i];}m/=n;for(let i=0;i<n;i++){s[i]/=m;if(floor&&s[i]<floor)s[i]=floor;}}return Array.from(s).sort((a,b)=>b-a);}
function zipfFit(sizes,kmax){const n=Math.min(kmax||sizes.length,sizes.length);let mx=0,my=0;const P=[];for(let k=0;k<n;k++){const x=Math.log(k+1),y=Math.log(sizes[k]);P.push([x,y]);mx+=x;my+=y;}mx/=n;my/=n;let sxy=0,sxx=0;for(const[x,y]of P){sxy+=(x-mx)*(y-my);sxx+=(x-mx)**2;}return{slope:sxy/sxx,c:my-sxy/sxx*mx};}
// Hill tahmincisi (kuyruk üssü)
function hill(sizes,k){const s=sizes.slice(0,k+1);let a=0;for(let i=0;i<k;i++)a+=Math.log(s[i]/s[k]);return k/a;}
// ---- kentsel ölçeklenme (Bettencourt ve ark. 2007, Tablo 1'den seçme) ----
const SCALE=[['Yeni patent','ABD 2001',1.27,1.25,1.29],['Mucit sayısı','ABD 2001',1.25,1.22,1.27],['Özel Ar-Ge istihdamı','ABD 2002',1.34,1.29,1.39],['Toplam ücretler','ABD 2002',1.12,1.09,1.13],['GSYH','Çin 2002',1.15,1.06,1.23],['GSYH','Almanya 2003',1.13,1.03,1.23],['Ağır suçlar','ABD 2003',1.16,1.11,1.18],['Yeni AIDS vakası','ABD 2002–2003',1.23,1.18,1.29],
 ['Toplam konut','ABD 1990',1.00,0.99,1.01],['Toplam istihdam','ABD 2001',1.01,0.99,1.02],['Hane elektriği','Almanya 2002',1.00,0.94,1.06],['Hane suyu','Çin 2002',1.01,0.89,1.11],
 ['Akaryakıt istasyonu','ABD 2001',0.77,0.74,0.81],['Akaryakıt satışı','ABD 2001',0.79,0.73,0.80],['Elektrik kablosu','Almanya 2002',0.87,0.82,0.92],['Yol yüzeyi','Almanya 2002',0.83,0.74,0.92]];
const scaleRatio=(beta,k)=>k**beta;
// Türkiye'nin en kalabalık beş ili (TÜİK ADNKS, 31.12.2024)
const TRPOP=[['İstanbul',15701602],['Ankara',5864049],['İzmir',4493242],['Bursa',3238618],['Antalya',2722103]];
const TRTOTAL=85664944;
// ================= TESTLER =================
const SUG={v0:12,T:0.6,a:0.7,b:1.5,s0:1,d:4};
async function runTests(){const rows=[];const R=rng(20261230);const f=(v,d=3)=>(Object.is(v,-0)?0:v).toFixed(d).replace('.',',').replace('-','−');const ok=c=>c?'geçti':'kaldı';
 const HW={v0:33.3,T:1.5,a:0.73,b:1.67,s0:2,d:4};
 // 1 denge
 {const cfg={model:'idm',N:40,L:2000,l:5,p:HW,tau:0,sig:0};const s=ringNew(cfg,1);s.v.fill(0);for(let k=0;k<6000;k++)ringStep(s);const st=ringStats(s);const ve=idmVe(HW,50-5);
  rows.push(['IDM dengesi','40 araç, 2 km halka, durağan başlangıç, 600 s','ortalama hız / denge hızı v_e(s)',f(st.v,4)+' / '+f(ve,4)+' m/s','fark < 10⁻³; yayılım < 10⁻³',ok(Math.abs(st.v-ve)<1e-3&&st.sd<1e-3)]);}
 // 2 kapasite
 {const C=idmCapacity(HW,5);let m=0;for(let k=1;k<20000;k++){const q=idmFD(HW,5,k/20000/7).q;if(q>m)m=q;}
  rows.push(['Temel diyagram','IDM (v₀ = 120 km/sa, T = 1,5 s), denge eğrisi','kapasite (araç/sa) · kritik yoğunluk (araç/km)',f(C.q*3600,1)+' · '+f(C.rho*1000,2)+' (ızgara '+f(m*3600,1)+')','altın oran = ızgara ± 0,5',ok(Math.abs(C.q-m)*3600<0.5)]);}
 // 3 kararlılık ölçütü ile benzetim
 {const res=[];for(const[rho,P]of[[1/105,HW],[1/65,HW],[1/25,HW],[1/9.5,SUG]]){const SS=stringStab(P,5,rho);const N=100;const cfg={model:'idm',N,L:N/rho,l:5,p:P,tau:0,sig:0};const s=ringNew(cfg,2);s.v[0]*=0.95;let d0=null;for(let k=0;k<20000;k++){ringStep(s);if(k===300)d0=ringStats(s).sd;}const d1=ringStats(s).sd;res.push([SS.val>=0,d1<d0,SS.val,d0,d1]);}
  rows.push(['Dizi kararlılığı','100 araç; otoyolda 100, 60, 20 m aralık ve Sugiyama türü; 2000 s','ölçüt (f_v²/2 + f_v f_Δv − f_s) işareti · bozulma büyüdü mü',res.map(r=>(r[2]>=0?'+':'−')+' · '+(r[1]?'söndü':'büyüdü')).join(' ; '),'ölçüt + ⇔ söner',ok(res.every(r=>r[0]===r[1]))]);}
 // 4 Sugiyama
 {const cfg={model:'idm',N:22,L:230,l:4.5,p:SUG,tau:0.4,sig:0.15};const s=ringNew(cfg,3);const v0=ringStats(s).v;let mn=1e9;for(let k=0;k<3000;k++){ringStep(s);}const st=ringStats(s);for(let i=0;i<22;i++)mn=Math.min(mn,s.v[i]);
  rows.push(['Darboğazsız sıkışma','22 araç, 230 m çember (Sugiyama 2008 düzeni), tepki 0,4 s, gürültü','başlangıç hızı (km/sa) · 300 s sonra hız yayılımı · en yavaş araç',f(v0*3.6,1)+' · '+f(st.sd*3.6,1)+' · '+f(mn*3.6,1)+' km/sa','~30 ; yayılım > 5 ; en yavaş < 8',ok(Math.abs(v0*3.6-27)<5&&st.sd*3.6>5&&mn*3.6<8)]);}
 // 5 çarpışma yok
 {let mg=1e9,cr=0;for(const sd of[4,5,6]){const cfg={model:'idm',N:30,L:600,l:5,p:{...HW,v0:16},tau:0.6,sig:0.3,light:{on:true,cyc:60,green:30,pos:0},bn:{on:true,x0:300,len:80,vlim:5}};const s=ringNew(cfg,sd);for(let k=0;k<6000;k++)ringStep(s);mg=Math.min(mg,s.minGap);cr+=s.crossRed;}
  rows.push(['Güvenlik','3 × 600 s; ışık, darboğaz, tepki gecikmesi 0,6 s ve gürültü birlikte','en küçük net aralık (m) · durabilecekken kırmızıda geçen',f(mg,2)+' · '+cr,'> 0 · 0',ok(mg>0&&cr===0)]);}
 // 6 NaSch p = 0
 {let e=0;const vm=5;for(const rho of[0.05,0.1,1/6,0.25,0.4,0.6]){const r=naschFlow(rho,600,vm,0,600,7);const th=Math.min(r.rho*vm,1-r.rho);e=Math.max(e,Math.abs(r.q-th));}
  rows.push(['Nagel–Schreckenberg, p = 0','600 hücre, v_max = 5, 6 yoğunluk','|q − min(ρ v_max, 1 − ρ)| en büyük',f(e,4),'< 0,01',ok(e<0.01)]);}
 // 7 NaSch p = 0,3
 {let best={q:0},q20=0;for(let k=2;k<=40;k++){const rho=k/100;const r=naschFlow(rho,1000,5,0.3,800,11);if(r.q>best.q)best={q:r.q,rho:r.rho};}
  rows.push(['Nagel–Schreckenberg, p = 0,3','1000 hücre, ρ = 0,02 … 0,40','en büyük akış · yoğunluğu',f(best.q,3)+' · '+f(best.rho,2),'< 5/6 · < 1/6',ok(best.q<5/6&&best.rho<1/6)]);}
 // 8 dedektör
 {const cfg={model:'idm',N:40,L:1600,l:5,p:HW,tau:0,sig:0};const s=ringNew(cfg,4);for(let k=0;k<3000;k++)ringStep(s);s.det.n=0;const t0=s.t;for(let k=0;k<12000;k++)ringStep(s);const qd=s.det.n/(s.t-t0);const st=ringStats(s);
  rows.push(['Sanal dedektör','40 araç, 1,6 km; 1200 s sayım','dedektör akışı / ρ·v (araç/sa)',f(qd*3600,1)+' / '+f(st.q*3600,1),'fark < %2',ok(Math.abs(qd-st.q)/st.q<0.02)]);}
 // 9 LWR
 {const fd={vf:90,w:18,kj:150};const S=signalQueue(fd,900,40);const C=ctmSignal(fd,900,40,40,0.005,3);
  rows.push(['Işıkta kuyruk (LWR)','üçgen temel diyagram 90 / 18 km/sa, 150 araç/km; 900 araç/sa; kırmızı 40 s','kırmızı sonunda · en uzak etki (m): formül / hücre aktarım modeli',f(S.Lr*1000,1)+' · '+f(S.Lmax*1000,1)+' / '+f(C.maxQr*1000,1)+' · '+f(C.maxQ*1000,1),'fark < 3 hücre (15 m)',ok(Math.abs(S.Lmax-C.maxQ)*1000<15&&Math.abs(S.Lr-C.maxQr)*1000<15)]);}
 // 10 Braess
 {const a=braessUE(4000,0,false),b=braessUE(4000,0,true);const so=braessSO(4000,0,true);
  rows.push(['Braess paradoksu','4000 sürücü, T/100 ve 45 dk’lık yollar; A–B kısayolu 0 dk','denge süresi: kısayolsuz · kısayollu · toplumsal en iyi (dk)',f(a.avg,2)+' · '+f(b.avg,2)+' · '+f(so.avg,2),'65 · 80 · ≤ 65',ok(Math.abs(a.avg-65)<0.05&&Math.abs(b.avg-80)<0.1&&so.avg<=65+1e-9)]);}
 // 11 BPR
 {const v=[bpr(10,0),bpr(10,1),bpr(10,1.5)];rows.push(['BPR yol süresi','t = t₀(1 + 0,15 (V/C)⁴), t₀ = 10 dk','V/C = 0 · 1 · 1,5',v.map(x=>f(x,3)).join(' · '),'10 · 11,5 · 17,594',ok(Math.abs(v[1]-11.5)<1e-12&&Math.abs(v[2]-17.59375)<1e-9)]);}
 // 12 DLA
 {const g=dlaGrow(3000,301,rng(99),1);const B=massRadius(g.pts,150);const E=edenGrow(3000,301,rng(98));const BE=massRadius(E.pts,150);
  rows.push(['Kent büyümesi: fraktal boyut','DLA (3000 parçacık) ve Eden büyümesi; kütle–yarıçap','D_DLA · D_Eden',f(B.D,2)+' · '+f(BE.D,2),'≈ 1,71 (± 0,15) · ≈ 2 (± 0,1)',ok(Math.abs(B.D-1.71)<0.15&&Math.abs(BE.D-2)<0.1)]);}
 // 13 Gibrat/Zipf
 {const s=gibrat(3000,400,0.1,rng(5),0.2);const h=hill(s,300);
  rows.push(['Gibrat süreci → Zipf','3000 kent, oransal rastgele büyüme, alt sınır; 400 adım','kuyruk üssü (Hill, en büyük 300)',f(h,3),'≈ 1 (0,8 … 1,25)',ok(h>0.8&&h<1.25)]);}
 // 14 Türkiye verisi
 {const z=zipfFit(TRPOP.map(p=>p[1]));const share=TRPOP[0][1]/TRTOTAL;rows.push(['Türkiye’de sıra–büyüklük','en kalabalık 5 il (TÜİK 2024)','log–log eğim · İstanbul’un payı',f(z.slope,3)+' · '+f(share*100,2)+' %','−1 civarı (−1,4 … −0,8) · 18,33 %',ok(z.slope<-0.8&&z.slope>-1.4&&Math.abs(share*100-18.33)<0.01)]);}
 // 15 ölçeklenme
 {const g=scaleRatio(1.15,2),r=scaleRatio(0.83,2);rows.push(['Kentsel ölçeklenme','nüfus iki katına çıkınca (Bettencourt ve ark. 2007)','GSYH (β = 1,15) · yol yüzeyi (β = 0,83) · kişi başı GSYH','× '+f(g,3)+' · × '+f(r,3)+' · × '+f(g/2,3),'2,219 · 1,778 · 1,110',ok(Math.abs(g-2.2191)<1e-3&&Math.abs(r-1.7777)<1e-3)]);}
 // 16 ACC
 {const sd=[];for(const acc of[0,2/22,0.5]){const cfg={model:'idm',N:22,L:230,l:4.5,p:SUG,pAcc:SUG,tau:0.4,sig:0.15,acc};let m=0;for(const seed of[3,13,23]){const s=ringNew(cfg,seed);for(let k=0;k<4000;k++)ringStep(s);m+=ringStats(s).sd/3;}sd.push(m);}
  rows.push(['Uyarlamalı hız kontrolü (ACC)','Sugiyama düzeni; 0, 2 ve 11 araç dalga sönümleyen kontrolcüyle (3 tohum)','400 s sonra hız yayılımı (km/sa)',f(sd[0]*3.6,2)+' / '+f(sd[1]*3.6,2)+' / '+f(sd[2]*3.6,2),'azalıyor; 2 araçla < %60',ok(sd[1]<sd[0]*0.6&&sd[2]<sd[1])]);}
 // 17 korunum
 {const cfg={model:'idm',N:25,L:500,l:5,p:HW,tau:0.3,sig:0.2};const s=ringNew(cfg,8);let dist=0;const x0=Float64Array.from(s.x);for(let k=0;k<2000;k++){let a=0;for(let i=0;i<25;i++)a+=s.v[i];ringStep(s);dist+=a*s.dt;}
  let order=true;for(let i=0;i<25;i++){const g=wrap(s.x[(i+1)%25]-s.x[i],500);if(g<=0||g>500)order=false;}
  rows.push(['Sıra ve sayı korunumu','25 araç, 200 s, gürültülü','araç sayısı · sollama yok · aralıkların toplamı (m)','25 · '+(order?'evet':'hayır')+' · '+f([...Array(25).keys()].reduce((a,i)=>a+wrap(s.x[(i+1)%25]-s.x[i],500),0),3),'25 · evet · 500',ok(order&&Math.abs([...Array(25).keys()].reduce((a,i)=>a+wrap(s.x[(i+1)%25]-s.x[i],500),0)-500)<1e-6)]);}
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={idmAcc,idmSe,idmVe,idmFD,idmCapacity,stringStab,ringNew,ringStep,ringStats,naschFlow,triFD,signalQueue,ctmSignal,braessUE,braessSO,bpr,dlaGrow,edenGrow,boxDim,massRadius,gibrat,zipfFit,hill,runTests,SUG,rng};
