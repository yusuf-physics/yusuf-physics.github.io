/*CORE-START*/
// ---------- Bilim Lab 17 · Salgın modelleri: çekirdek ----------
// Bölmeler: S duyarlı, E kuluçkada (bulaştırmayan), I bulaştırıcı, R iyileşip bağışık, D ölen, V aşıyla bağışık.
// Homojen karışım: β = R0·γ; gizlilik süresi L = 1/σ, bulaştırıcılık süresi Ti = 1/γ (üstel dağılımlı). L = 0 ise SIR.
// Önlem: tInt gününden sonra temaslar 'cut' oranında azalır (β → β(1 − cut)).
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function cutAt(p,t){return t>=p.tInt?p.cut:0;}
function deriv(y,p,t){const[S,E,I]=y,N=p.N,g=1/p.Ti,b=p.R0*g*(1-cutAt(p,t)),inf=b*S*I/N,rem=g*I,f=p.f||0;
 if(p.L>0){const s=1/p.L;return[-inf,inf-s*E,s*E-rem,rem*(1-f),rem*f,0];}
 return[-inf,0,inf-rem,rem*(1-f),rem*f,0];}
function rk4(y,p,t,h){const a=deriv(y,p,t),y2=y.map((v,i)=>v+h/2*a[i]),b=deriv(y2,p,t+h/2),y3=y.map((v,i)=>v+h/2*b[i]),c=deriv(y3,p,t+h/2),y4=y.map((v,i)=>v+h*c[i]),d=deriv(y4,p,t+h);
 return y.map((v,i)=>v+h/6*(a[i]+2*b[i]+2*c[i]+d[i]));}
function init(p){const N=p.N,I0=p.I0,V=(N-I0)*(p.vc||0)*(p.ve??1);return[N-I0-V,0,I0,0,0,V];}
// gün gün kayıt; h adım (gün). Önlem gününe adım sınırı denk gelsin diye h, 1 günü tam böler.
function ode(p,tMax,h){h=h||0.05;let y=init(p),t=0;const out=[{t:0,y:y.slice()}];const n=Math.round(1/h);
 for(let d=1;d<=tMax;d++){for(let k=0;k<n;k++){y=rk4(y,p,t,h);t=(d-1)+(k+1)*h;}t=d;out.push({t:d,y:y.slice()});
  if(p.stopEarly&&y[1]+y[2]<0.01&&d>10)break;}return out;}
// ---------- analitik büyüklükler ----------
const hit=R0=>Math.max(0,1-1/R0);                                   // sürü bağışıklığı eşiği
function growth(R0,L,Ti){const g=1/Ti;if(!(L>0))return g*(R0-1);const s=1/L;return(-(s+g)+Math.sqrt((s-g)*(s-g)+4*R0*s*g))/2;} // (r+σ)(r+γ) = R0σγ
// son büyüklük: A = s0 (1 − e^(−R0 A)); A toplam nüfusun hasta olan oranı (başlangıçtaki çok küçük I0 ihmal)
function finalSize(R0,s0){s0=s0??1;if(R0*s0<=1)return 0;let A=s0;for(let i=0;i<100;i++){const F=A-s0*(1-Math.exp(-R0*A)),dF=1-s0*R0*Math.exp(-R0*A);A-=F/dF;}return A;}
const peakSIR=R0=>R0<=1?0:1-(1+Math.log(R0))/R0;                      // SIR tepe I/N (S0 ≈ N)
// ---------- ajan modeli ----------
// türler: 'mix' homojen karışım, 'er' rastgele ağ, 'sw' küçük dünya (yerel + %5 uzak bağ), 'sf' ölçeksiz (Barabási–Albert)
function makeNet(type,n,k,seed){const r=mulberry(seed||1),x=new Float32Array(n),y=new Float32Array(n),adj=Array.from({length:n},()=>[]);const key=new Set();
 const add=(a,b)=>{if(a===b)return false;const s=a<b?a*n+b:b*n+a;if(key.has(s))return false;key.add(s);adj[a].push(b);adj[b].push(a);return true;};
 if(type==='sw'){const m=Math.ceil(Math.sqrt(n*1.25)),rows=Math.ceil(n/m);for(let i=0;i<n;i++){x[i]=((i%m)+0.5+0.7*(r()-0.5))/m;y[i]=(Math.floor(i/m)+0.5+0.7*(r()-0.5))/rows;}}
 else for(let i=0;i<n;i++){x[i]=r();y[i]=r();}
 if(type==='mix')return{type,n,k,x,y,adj:null,kmean:k,q:k};
 const M=Math.round(n*k/2);
 if(type==='er'){let c=0;while(c<M){if(add(Math.floor(r()*n),Math.floor(r()*n)))c++;}}
 else if(type==='sw'){// her düğüm en yakın komşularına; toplam M bağ, sonra %5'i rastgele yeniden bağlanır
  const cell=8,G=new Map(),ci=v=>Math.min(cell-1,Math.floor(v*cell));for(let i=0;i<n;i++){const kk=ci(x[i])+','+ci(y[i]);(G.get(kk)||G.set(kk,[]).get(kk)).push(i);}
  const cand=[];for(let i=0;i<n;i++){const cx=ci(x[i]),cy=ci(y[i]),L=[];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const g=G.get((cx+a)+','+(cy+b));if(g)for(const j of g)if(j>i)L.push([Math.hypot(x[i]-x[j],y[i]-y[j]),i,j]);}cand.push(...L);}
  cand.sort((a,b)=>a[0]-b[0]);let c=0;for(const[,i,j]of cand){if(c>=M)break;if(add(i,j))c++;}
  for(let i=0;i<n;i++)for(let q=0;q<adj[i].length;q++){const j=adj[i][q];if(j<i||r()>0.05)continue;let t;do{t=Math.floor(r()*n);}while(t===i||key.has(i<t?i*n+t:t*n+i));
   key.delete(i*n+j);adj[i][q]=t;const w=adj[j].indexOf(i);adj[j].splice(w,1);key.add(i<t?i*n+t:t*n+i);adj[t].push(i);}}
 else{// BA: her yeni düğüm m = k/2 bağla gelir; konum: bağlandığı düğümün yakınına
  const m=Math.max(1,Math.round(k/2)),pool=[];for(let i=0;i<=m;i++)for(let j=0;j<i;j++){add(i,j);pool.push(i,j);}
  for(let i=0;i<=m;i++){const a=2*Math.PI*i/(m+1);x[i]=0.5+0.06*Math.cos(a);y[i]=0.5+0.06*Math.sin(a);}
  for(let i=m+1;i<n;i++){let c=0,first=-1;while(c<m){const t=pool[Math.floor(r()*pool.length)];if(add(i,t)){pool.push(i,t);c++;if(first<0)first=t;}}
   const rad=0.02+0.5*Math.pow(i/n,0.9)*r(),a=2*Math.PI*r();x[i]=Math.min(0.99,Math.max(0.01,x[first]+rad*Math.cos(a)*0.6+0.0*(r()-0.5)));y[i]=Math.min(0.99,Math.max(0.01,y[first]+rad*Math.sin(a)*0.6));}}
 if(type!=='sw'&&n<=1500)layout(x,y,adj,n);
 let s1=0,s2=0;for(const a of adj){s1+=a.length;s2+=a.length*a.length;}const kmean=s1/n,q=(s2-s1)/s1;// q: fazla derece ortalaması (⟨k²⟩−⟨k⟩)/⟨k⟩
 return{type,n,k,x,y,adj,kmean,q,kmax:Math.max(...adj.map(a=>a.length))};}
// yalnızca görsel: yay–itme (Fruchterman–Reingold benzeri) yerleşim, sonra birim kareye ölçekleme
function layout(x,y,adj,n){const K=1/Math.sqrt(n),dx=new Float32Array(n),dy=new Float32Array(n);let T=0.08;
 for(let it=0;it<120;it++){dx.fill(0);dy.fill(0);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let ux=x[i]-x[j],uy=y[i]-y[j],d2=ux*ux+uy*uy+1e-6;if(d2>9*K*K*16)continue;const f=K*K/d2;dx[i]+=ux*f;dy[i]+=uy*f;dx[j]-=ux*f;dy[j]-=uy*f;}
  for(let i=0;i<n;i++)for(const j of adj[i])if(j>i){const ux=x[i]-x[j],uy=y[i]-y[j],d=Math.sqrt(ux*ux+uy*uy)+1e-9,f=d/K*0.5;dx[i]-=ux*f;dy[i]-=uy*f;dx[j]+=ux*f;dy[j]+=uy*f;}
  for(let i=0;i<n;i++){dx[i]+=(0.5-x[i])*0.02;dy[i]+=(0.5-y[i])*0.02;const d=Math.hypot(dx[i],dy[i])+1e-9,m=Math.min(d,T);x[i]+=dx[i]/d*m;y[i]+=dy[i]/d*m;}T*=0.97;}
 const q=(a,p)=>{const s=Array.from(a).sort((u,v)=>u-v);return s[Math.floor(p*(s.length-1))];};const x0=q(x,0.01),x1=q(x,0.99),y0=q(y,0.01),y1=q(y,0.99);
 for(let i=0;i<n;i++){x[i]=Math.min(1,Math.max(0,(x[i]-x0)/(x1-x0)));y[i]=Math.min(1,Math.max(0,(y[i]-y0)/(y1-y0)));}}
// bağ başına bulaşma olasılığı T = R0/⟨k⟩ (rastgele ağda R0'ı verir); bağ başına oran τ: T = τ/(τ+γ)
function edgeT(p,net){return Math.min(0.999,p.R0/net.kmean);}
function netR0(p,net){return net.adj?edgeT(p,net)*net.q:p.R0;}
function agentInit(net,p,seed){const n=net.n,r=mulberry(seed||7),st=new Uint8Array(n),src=new Int32Array(n).fill(-1),off=new Uint16Array(n),tI=new Float32Array(n).fill(1e9);
 for(let i=0;i<n;i++)if(r()<(p.vc||0)*(p.ve??1))st[i]=5;
 const free=[];for(let i=0;i<n;i++)if(st[i]===0)free.push(i);for(let c=0;c<Math.min(p.I0,free.length);c++){const j=c+Math.floor(r()*(free.length-c));[free[c],free[j]]=[free[j],free[c]];st[free[c]]=2;src[free[c]]=-2;tI[free[c]]=0;}
 return{net,st,src,off,tI,t:0,r,cum:Math.min(p.I0,free.length),hist:[]};}
// ayrık adım: bulaştırıcı kalınan adım sayısı geometrik, ortalaması 1/(γ dt); bağ başına toplam bulaşma olasılığı tam olarak T olacak biçimde pT seçilir
function agentStep(A,p,dt){const{net,st,src,off,r}=A,n=net.n,g=1/p.Ti,c=1-cutAt(p,A.t),pE=p.L>0?Math.min(1,dt/p.L):1,pR=Math.min(1,g*dt),newly=[];
 if(net.adj){const T=edgeT(p,net),pT=c*T*pR/(1-T*(1-pR));
  for(let i=0;i<n;i++)if(st[i]===2)for(const j of net.adj[i])if(st[j]===0&&r()<pT){newly.push(j,i);}}
 else{const lam=p.R0*pR*c;for(let i=0;i<n;i++)if(st[i]===2){let k=0,P=Math.exp(-lam),u=r(),s=P;while(u>s&&k<50){k++;P*=lam/k;s+=P;}
  for(let q=0;q<k;q++){const j=Math.floor(r()*n);if(st[j]===0&&j!==i)newly.push(j,i);}}}
 for(let i=0;i<n;i++){if(st[i]===2&&r()<pR)st[i]=r()<(p.f||0)?4:3;else if(st[i]===1&&r()<pE)st[i]=2;}
 for(let q=0;q<newly.length;q+=2){const j=newly[q];if(st[j]!==0)continue;st[j]=p.L>0?1:2;src[j]=newly[q+1];A.tI[j]=A.t;off[newly[q+1]]++;A.cum++;}
 A.t+=dt;}
function counts(A){const c=[0,0,0,0,0,0];for(const s of A.st)c[s]++;return c;}
// tek vakadan başlayan salgının sönme olasılığı (Monte Carlo). 'büyük salgın' = toplam vaka ≥ big
function extinctionMC(p,net,runs,big,seed){let ext=0;const q={...p,I0:1};for(let k=0;k<runs;k++){const A=agentInit(net,q,(seed||11)+k*7919);
 for(let s=0;s<1e5;s++){agentStep(A,q,0.2);if(A.cum>=big)break;let act=false;for(const v of A.st)if(v===1||v===2){act=true;break;}if(!act){ext++;break;}}}return ext/runs;}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const N=1e6,base={N,I0:1,R0:2.5,L:0,Ti:5,vc:0,ve:1,f:0,tInt:1e9,cut:0};
 {const o=ode(base,400);const A=o[o.length-1].y[3]/N;push(['Son salgın büyüklüğü (SIR)','R0 = 2,5','hastalanan oran: benzetim / z = 1 − e^(−R0 z)',f(A,5),f(finalSize(2.5),5)]);}
 {const p={...base,L:4,R0:1.5},o=ode(p,800),A=o[o.length-1].y[3]/N;push(['Son salgın büyüklüğü (SEIR)','R0 = 1,5, gizlilik 4 g','hastalanan oran (gizlilik sonucu değiştirmez)',f(A,5),f(finalSize(1.5),5)]);}
 {const p={...base,R0:3,vc:0.4,ve:0.9},o=ode(p,600),A=o[o.length-1].y[3]/N;push(['Son büyüklük, aşılı nüfus','R0 = 3, kapsam %40, etkinlik %90','hastalanan oran: benzetim / A = s₀(1 − e^(−R0 A))',f(A,5),f(finalSize(3,1-0.36),5)]);}
 {const p={...base,L:5,Ti:7,R0:2.8,f:0.1,tInt:40,cut:0.5};let mx=0;const o=ode(p,500);for(const q of o)mx=Math.max(mx,Math.abs(q.y.reduce((a,b)=>a+b)-N));push(['Korunum','SEIR + ölüm + önlem, 500 gün','en büyük |S+E+I+R+D+V − N| / N',f(mx/N*1e12,3)+' × 10⁻¹²','0 (yuvarlama)']);}
 {const o=ode(base,400);let k0=1;for(let k=1;k<o.length-1;k++)if(o[k].y[2]>o[k0].y[2])k0=k;const a=o[k0-1].y[2],b=o[k0].y[2],cc=o[k0+1].y[2],mx=b+(a-cc)*(a-cc)/(8*(2*b-a-cc));push(['Tepe noktası (SIR)','R0 = 2,5','en yüksek I / N (günlük örneklerden parabolle)',f(mx/N,4),f(peakSIR(2.5),4)+' (1 − (1 + ln R0)/R0)']);}
 await tick();
 {const p={...base,L:5,Ti:7,R0:2.8,N:1e9},o=ode(p,60),r=Math.log(o[50].y[2]/o[40].y[2])/10;push(['Erken büyüme hızı (SEIR)','R0 = 2,8, gizlilik 5 g, bulaştırıcılık 7 g, 40–50. gün','r (1/gün): benzetim / (r+σ)(r+γ) = R0σγ',f(r,5),f(growth(2.8,5,7),5)]);
  push(['İkiye katlanma süresi','aynı koşul','gün: ln 2 / r',f(Math.LN2/r,3),f(Math.LN2/growth(2.8,5,7),3)]);}
 {const p={...base,L:3,Ti:5,R0:3,vc:0.7,ve:1,I0:100},o=ode(p,300);let mx=0;for(const q of o)mx=Math.max(mx,q.y[1]+q.y[2]);
  const p2={...p,vc:0.6},o2=ode(p2,300);let mx2=0;for(const q of o2)mx2=Math.max(mx2,q.y[1]+q.y[2]);
  push(['Sürü bağışıklığı','R0 = 3 (eşik %66,7), 100 vakayla başla','en yüksek (E+I): kapsam %70 / %60',f(mx,0)+' / '+f(mx2,0),'≤ 100 / salgın']);}
 {const ex=t=>{const p={...base,L:3,Ti:5,R0:2.5},o=ode(p,30,t);return o[30].y[2];},ref=ex(0.005),e1=Math.abs(ex(0.5)-ref),e2=Math.abs(ex(0.25)-ref);
  push(['RK4 yakınsaması','SEIR, 30. gün, adım 0,5 → 0,25 gün','hata oranı',f(e1/e2,2),'≈ 16 (dördüncü mertebe)']);}
 await tick();
 {const net=makeNet('mix',3000,10,3);const q2=extinctionMC({...base,R0:2,L:2,Ti:5},net,1500,60,5);push(['Sönme olasılığı (ajan, homojen)','tek vaka, R0 = 2, 1500 deneme','60 vakaya ulaşamayan oran',f(q2,3)+' ± '+f(Math.sqrt(q2*(1-q2)/1500),3),'0,500 (dallanma süreci: 1/R0)']);
  await tick();const q3=extinctionMC({...base,R0:3,L:2,Ti:5},net,1500,60,9);push(['Sönme olasılığı (ajan, homojen)','tek vaka, R0 = 3','60 vakaya ulaşamayan oran',f(q3,3)+' ± '+f(Math.sqrt(q3*(1-q3)/1500),3),'0,333 (1/R0)']);}
 await tick();
 {const net=makeNet('mix',4000,10,5),p={...base,R0:2.5,L:2,Ti:4,I0:20};let fs=0;const R=8;for(let k=0;k<R;k++){const A=agentInit(net,p,100+k);while(true){agentStep(A,p,0.2);let act=false;for(const v of A.st)if(v===1||v===2){act=true;break;}if(!act)break;}fs+=A.cum/net.n;}
  push(['Ajan modeli son büyüklük','homojen, N = 4000, R0 = 2,5, 8 koşu','hastalanan oran (ortalama)',f(fs/R,3),f(finalSize(2.5),3)+' (ODE)']);}
 await tick();
 {const er=makeNet('er',4000,8,2),sf=makeNet('sf',4000,8,2),p={...base,R0:2};push(['Ağ yapısı ve R0','⟨k⟩ = 8, bağ başına T = 0,25','R0 = T(⟨k²⟩ − ⟨k⟩)/⟨k⟩: rastgele / ölçeksiz',f(netR0(p,er),2)+' / '+f(netR0(p,sf),2),'≈ 2 / > 2 (merkez düğümler)']);
  // ölçeksiz ağda erken kuşakların ölçülen ortalama ikincil vaka sayısı
  let tot=0,tot2=0,cnt=0;for(let k=0;k<30;k++){const A=agentInit(er,{...p,I0:1},300+k);while(A.cum<150){agentStep(A,p,0.2);let act=false;for(const v of A.st)if(v===1||v===2){act=true;break;}if(!act)break;}
   if(A.cum<150)continue;// erken vakalar: ilk 40 vakanın ardılları bitene dek sürdür
   const early=[];for(let i=0;i<er.n;i++)if(A.src[i]>=0)early.push(i);early.sort((a,b)=>A.tI[a]-A.tI[b]);early.length=Math.min(early.length,40);while(true){let act=false;for(const i of early)if(A.st[i]===1||A.st[i]===2){act=true;break;}if(!act)break;agentStep(A,p,0.2);}
   for(const i of early){tot+=A.off[i];tot2+=A.off[i]*A.off[i];cnt++;}}
  push(['Ağda ölçülen R0','rastgele ağ, erken vakalar (indeks hariç)','ortalama ikincil vaka',f(tot/cnt,2)+' ± '+f(Math.sqrt((tot2/cnt-(tot/cnt)**2)/cnt),2),f(netR0(p,er),2)+' (kuram)']);}
 push(['Kızamık için eşik','R0 = 12–18 (Guerra vd. 2017)','1 − 1/R0','%'+f(100*hit(12),1)+' – %'+f(100*hit(18),1),'DSÖ hedefi: iki dozda %95 kapsam']);
 return rows;}
if(typeof module!=='undefined')module.exports={mulberry,deriv,rk4,init,ode,hit,growth,finalSize,peakSIR,makeNet,edgeT,netR0,agentInit,agentStep,counts,extinctionMC,runTests};
/*CORE-END*/
