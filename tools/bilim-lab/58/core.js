/*CORE-START*/
const IRIS=[[5.1,3.5,1.4,0.2,0],[4.9,3.0,1.4,0.2,0],[4.7,3.2,1.3,0.2,0],[4.6,3.1,1.5,0.2,0],[5.0,3.6,1.4,0.2,0],[5.4,3.9,1.7,0.4,0],[4.6,3.4,1.4,0.3,0],[5.0,3.4,1.5,0.2,0],[4.4,2.9,1.4,0.2,0],[4.9,3.1,1.5,0.1,0],[5.4,3.7,1.5,0.2,0],[4.8,3.4,1.6,0.2,0],[4.8,3.0,1.4,0.1,0],[4.3,3.0,1.1,0.1,0],[5.8,4.0,1.2,0.2,0],[5.7,4.4,1.5,0.4,0],[5.4,3.9,1.3,0.4,0],[5.1,3.5,1.4,0.3,0],[5.7,3.8,1.7,0.3,0],[5.1,3.8,1.5,0.3,0],[5.4,3.4,1.7,0.2,0],[5.1,3.7,1.5,0.4,0],[4.6,3.6,1.0,0.2,0],[5.1,3.3,1.7,0.5,0],[4.8,3.4,1.9,0.2,0],[5.0,3.0,1.6,0.2,0],[5.0,3.4,1.6,0.4,0],[5.2,3.5,1.5,0.2,0],[5.2,3.4,1.4,0.2,0],[4.7,3.2,1.6,0.2,0],[4.8,3.1,1.6,0.2,0],[5.4,3.4,1.5,0.4,0],[5.2,4.1,1.5,0.1,0],[5.5,4.2,1.4,0.2,0],[4.9,3.1,1.5,0.1,0],[5.0,3.2,1.2,0.2,0],[5.5,3.5,1.3,0.2,0],[4.9,3.1,1.5,0.1,0],[4.4,3.0,1.3,0.2,0],[5.1,3.4,1.5,0.2,0],[5.0,3.5,1.3,0.3,0],[4.5,2.3,1.3,0.3,0],[4.4,3.2,1.3,0.2,0],[5.0,3.5,1.6,0.6,0],[5.1,3.8,1.9,0.4,0],[4.8,3.0,1.4,0.3,0],[5.1,3.8,1.6,0.2,0],[4.6,3.2,1.4,0.2,0],[5.3,3.7,1.5,0.2,0],[5.0,3.3,1.4,0.2,0],[7.0,3.2,4.7,1.4,1],[6.4,3.2,4.5,1.5,1],[6.9,3.1,4.9,1.5,1],[5.5,2.3,4.0,1.3,1],[6.5,2.8,4.6,1.5,1],[5.7,2.8,4.5,1.3,1],[6.3,3.3,4.7,1.6,1],[4.9,2.4,3.3,1.0,1],[6.6,2.9,4.6,1.3,1],[5.2,2.7,3.9,1.4,1],[5.0,2.0,3.5,1.0,1],[5.9,3.0,4.2,1.5,1],[6.0,2.2,4.0,1.0,1],[6.1,2.9,4.7,1.4,1],[5.6,2.9,3.6,1.3,1],[6.7,3.1,4.4,1.4,1],[5.6,3.0,4.5,1.5,1],[5.8,2.7,4.1,1.0,1],[6.2,2.2,4.5,1.5,1],[5.6,2.5,3.9,1.1,1],[5.9,3.2,4.8,1.8,1],[6.1,2.8,4.0,1.3,1],[6.3,2.5,4.9,1.5,1],[6.1,2.8,4.7,1.2,1],[6.4,2.9,4.3,1.3,1],[6.6,3.0,4.4,1.4,1],[6.8,2.8,4.8,1.4,1],[6.7,3.0,5.0,1.7,1],[6.0,2.9,4.5,1.5,1],[5.7,2.6,3.5,1.0,1],[5.5,2.4,3.8,1.1,1],[5.5,2.4,3.7,1.0,1],[5.8,2.7,3.9,1.2,1],[6.0,2.7,5.1,1.6,1],[5.4,3.0,4.5,1.5,1],[6.0,3.4,4.5,1.6,1],[6.7,3.1,4.7,1.5,1],[6.3,2.3,4.4,1.3,1],[5.6,3.0,4.1,1.3,1],[5.5,2.5,4.0,1.3,1],[5.5,2.6,4.4,1.2,1],[6.1,3.0,4.6,1.4,1],[5.8,2.6,4.0,1.2,1],[5.0,2.3,3.3,1.0,1],[5.6,2.7,4.2,1.3,1],[5.7,3.0,4.2,1.2,1],[5.7,2.9,4.2,1.3,1],[6.2,2.9,4.3,1.3,1],[5.1,2.5,3.0,1.1,1],[5.7,2.8,4.1,1.3,1],[6.3,3.3,6.0,2.5,2],[5.8,2.7,5.1,1.9,2],[7.1,3.0,5.9,2.1,2],[6.3,2.9,5.6,1.8,2],[6.5,3.0,5.8,2.2,2],[7.6,3.0,6.6,2.1,2],[4.9,2.5,4.5,1.7,2],[7.3,2.9,6.3,1.8,2],[6.7,2.5,5.8,1.8,2],[7.2,3.6,6.1,2.5,2],[6.5,3.2,5.1,2.0,2],[6.4,2.7,5.3,1.9,2],[6.8,3.0,5.5,2.1,2],[5.7,2.5,5.0,2.0,2],[5.8,2.8,5.1,2.4,2],[6.4,3.2,5.3,2.3,2],[6.5,3.0,5.5,1.8,2],[7.7,3.8,6.7,2.2,2],[7.7,2.6,6.9,2.3,2],[6.0,2.2,5.0,1.5,2],[6.9,3.2,5.7,2.3,2],[5.6,2.8,4.9,2.0,2],[7.7,2.8,6.7,2.0,2],[6.3,2.7,4.9,1.8,2],[6.7,3.3,5.7,2.1,2],[7.2,3.2,6.0,1.8,2],[6.2,2.8,4.8,1.8,2],[6.1,3.0,4.9,1.8,2],[6.4,2.8,5.6,2.1,2],[7.2,3.0,5.8,1.6,2],[7.4,2.8,6.1,1.9,2],[7.9,3.8,6.4,2.0,2],[6.4,2.8,5.6,2.2,2],[6.3,2.8,5.1,1.5,2],[6.1,2.6,5.6,1.4,2],[7.7,3.0,6.1,2.3,2],[6.3,3.4,5.6,2.4,2],[6.4,3.1,5.5,1.8,2],[6.0,3.0,4.8,1.8,2],[6.9,3.1,5.4,2.1,2],[6.7,3.1,5.6,2.4,2],[6.9,3.1,5.1,2.3,2],[5.8,2.7,5.1,1.9,2],[6.8,3.2,5.9,2.3,2],[6.7,3.3,5.7,2.5,2],[6.7,3.0,5.2,2.3,2],[6.3,2.5,5.0,1.9,2],[6.5,3.0,5.2,2.0,2],[6.2,3.4,5.4,2.3,2],[5.9,3.0,5.1,1.8,2]];
// ===== rastgele sayılar =====
function rng(seed){let s=(seed>>>0)||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function gauss(R){let u=0;while(u<1e-300)u=R();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R());}
// ===== etkinleştirme fonksiyonları =====
const ACT={
 relu:{n:'ReLU',f:x=>x>0?x:0,d:(x,y)=>x>0?1:0},
 leaky:{n:'Sızdıran ReLU',f:x=>x>0?x:0.01*x,d:(x,y)=>x>0?1:0.01},
 tanh:{n:'tanh',f:x=>Math.tanh(x),d:(x,y)=>1-y*y},
 sigmoid:{n:'Sigmoid',f:x=>1/(1+Math.exp(-x)),d:(x,y)=>y*(1-y)},
 linear:{n:'Doğrusal',f:x=>x,d:()=>1},
 gelu:{n:'GELU',f:x=>0.5*x*(1+Math.tanh(0.7978845608*(x+0.044715*x*x*x))),d:(x,y)=>{const u=0.7978845608*(x+0.044715*x*x*x),t=Math.tanh(u);return 0.5*(1+t)+0.5*x*(1-t*t)*0.7978845608*(1+3*0.044715*x*x);}},
 softplus:{n:'Softplus',f:x=>x>30?x:Math.log1p(Math.exp(x)),d:(x,y)=>1/(1+Math.exp(-x))},
 step:{n:'Basamak',f:x=>x>0?1:0,d:()=>0}};
// ===== girdi öznitelikleri =====
const FEAT={x:{n:'x',f:(x,y)=>x},y:{n:'y',f:(x,y)=>y},x2:{n:'x²',f:(x,y)=>x*x},y2:{n:'y²',f:(x,y)=>y*y},xy:{n:'x·y',f:(x,y)=>x*y},sx:{n:'sin πx',f:(x,y)=>Math.sin(Math.PI*x)},sy:{n:'sin πy',f:(x,y)=>Math.sin(Math.PI*y)},r:{n:'r',f:(x,y)=>Math.hypot(x,y)}};
function featVec(fs,x,y){return fs.map(k=>FEAT[k].f(x,y));}
// ===== ağ =====
// o: {nin, hid:[n1,n2..], nout, act, out:'softmax'|'sigmoid'|'linear', init:'he'|'xavier'|'small', seed}
function makeNet(o){const sz=[o.nin,...o.hid,o.nout],R=rng(o.seed||1),L=sz.length-1,W=[],B=[];
 for(let l=0;l<L;l++){const a=sz[l],b=sz[l+1];const s=o.init==='he'?Math.sqrt(2/a):o.init==='xavier'?Math.sqrt(1/a):o.init==='big'?Math.sqrt(8/a):0.01;const w=new Float64Array(a*b);for(let i=0;i<w.length;i++)w[i]=gauss(R)*s;W.push(w);B.push(new Float64Array(b));}
 const net={sz,L,W,B,act:o.act||'tanh',out:o.out||'softmax',acts:o.acts||null,R,mask:null};resetOpt(net);return net;}
function actOf(net,l){return l===net.L-1?null:(net.acts&&net.acts[l])||net.act;}
function nParams(net){let s=0;for(let l=0;l<net.L;l++)s+=net.W[l].length+net.B[l].length;return s;}
function cloneNet(net){return{...net,W:net.W.map(w=>Float64Array.from(w)),B:net.B.map(b=>Float64Array.from(b)),opt:null};}
// ileri geçiş: tek örnek; z ve a dizilerini döndürür
function forward(net,x,drop){const Z=[],A=[Float64Array.from(x)];let a=A[0];
 for(let l=0;l<net.L;l++){const ni=net.sz[l],no=net.sz[l+1],W=net.W[l],b=net.B[l],z=new Float64Array(no);
  for(let j=0;j<no;j++){let s=b[j];for(let i=0;i<ni;i++)s+=W[j*ni+i]*a[i];z[j]=s;}
  let y;const ak=actOf(net,l);
  if(ak){const F=ACT[ak].f;y=new Float64Array(no);for(let j=0;j<no;j++)y[j]=F(z[j]);
   if(drop&&drop.p>0){const m=new Float64Array(no);for(let j=0;j<no;j++){m[j]=drop.R()<drop.p?0:1/(1-drop.p);y[j]*=m[j];}drop.masks[l]=m;}}
  else if(net.out==='softmax'){let mx=-1e300;for(let j=0;j<no;j++)mx=Math.max(mx,z[j]);let s=0;y=new Float64Array(no);for(let j=0;j<no;j++){y[j]=Math.exp(z[j]-mx);s+=y[j];}for(let j=0;j<no;j++)y[j]/=s;}
  else if(net.out==='sigmoid'){y=new Float64Array(no);for(let j=0;j<no;j++)y[j]=1/(1+Math.exp(-z[j]));}
  else y=Float64Array.from(z);
  Z.push(z);A.push(y);a=y;}
 return{Z,A,out:a};}
function predict(net,x){return forward(net,x).out;}
// kayıp: softmax+çapraz entropi (t sınıf numarası), sigmoid+ikili CE (t 0/1), doğrusal+MSE (t sayı ya da dizi)
function lossOne(net,out,t){if(net.out==='softmax')return -Math.log(Math.max(out[t],1e-300));
 if(net.out==='sigmoid'){const p=Math.min(1-1e-15,Math.max(1e-15,out[0]));return-(t*Math.log(p)+(1-t)*Math.log(1-p));}
 const tt=Array.isArray(t)?t:[t];let s=0;for(let j=0;j<out.length;j++)s+=0.5*(out[j]-tt[j])**2;return s;}
// geri yayılım: bir yığının ortalama gradyanı (+L2)
function zeroGrad(net){return{gW:net.W.map(w=>new Float64Array(w.length)),gB:net.B.map(b=>new Float64Array(b.length))};}
function backprop(net,X,T,o={}){const G=zeroGrad(net),n=X.length;let loss=0;const drop=o.drop>0?{p:o.drop,R:net.R,masks:[]}:null;
 for(let k=0;k<n;k++){const F=forward(net,X[k],drop),out=F.out;loss+=lossOne(net,out,T[k]);
  // çıkış deltası: softmax+CE, sigmoid+CE ve doğrusal+MSE için δ = y − t
  let d=new Float64Array(out.length);if(net.out==='softmax'){for(let j=0;j<out.length;j++)d[j]=out[j]-(j===T[k]?1:0);}else{const tt=Array.isArray(T[k])?T[k]:[T[k]];for(let j=0;j<out.length;j++)d[j]=out[j]-tt[j];}
  for(let l=net.L-1;l>=0;l--){const ni=net.sz[l],no=net.sz[l+1],a=F.A[l],gW=G.gW[l],gB=G.gB[l],W=net.W[l];
   for(let j=0;j<no;j++){const dj=d[j];if(dj===0)continue;gB[j]+=dj;for(let i=0;i<ni;i++)gW[j*ni+i]+=dj*a[i];}
   if(l>0){const dp=new Float64Array(ni);for(let j=0;j<no;j++){const dj=d[j];if(dj===0)continue;for(let i=0;i<ni;i++)dp[i]+=W[j*ni+i]*dj;}
    const ak=actOf(net,l-1),D=ACT[ak].d,zp=F.Z[l-1],ap=F.A[l],m=drop&&drop.masks[l-1];
    for(let i=0;i<ni;i++){const yy=m?(m[i]?ap[i]/m[i]:0):ap[i];dp[i]*=D(zp[i],yy)*(m?m[i]:1);}d=dp;}}}
 const lam=o.l2||0;let reg=0;
 for(let l=0;l<net.L;l++){const gW=G.gW[l],gB=G.gB[l],W=net.W[l];for(let i=0;i<gW.length;i++){gW[i]=gW[i]/n+lam*W[i];reg+=W[i]*W[i];}for(let i=0;i<gB.length;i++)gB[i]/=n;}
 G.loss=loss/n+0.5*lam*reg;G.dataLoss=loss/n;return G;}
// ===== eniyileyiciler =====
const OPT={sgd:'SGD',mom:'Momentum',nest:'Nesterov',rms:'RMSprop',adam:'Adam'};
function resetOpt(net){net.opt={t:0,m:net.W.map(w=>new Float64Array(w.length)),mb:net.B.map(b=>new Float64Array(b.length)),v:net.W.map(w=>new Float64Array(w.length)),vb:net.B.map(b=>new Float64Array(b.length))};}
function optStep(P,Gp,M,V,t,o){const lr=o.lr,ty=o.opt||'sgd',b1=o.b1??0.9,b2=o.b2??0.999,eps=1e-8,mu=o.mu??0.9;
 if(ty==='sgd'){for(let i=0;i<P.length;i++)P[i]-=lr*Gp[i];}
 else if(ty==='mom'){for(let i=0;i<P.length;i++){M[i]=mu*M[i]-lr*Gp[i];P[i]+=M[i];}}
 else if(ty==='nest'){for(let i=0;i<P.length;i++){const mp=M[i];M[i]=mu*M[i]-lr*Gp[i];P[i]+=-mu*mp+(1+mu)*M[i];}}
 else if(ty==='rms'){for(let i=0;i<P.length;i++){V[i]=0.9*V[i]+0.1*Gp[i]*Gp[i];P[i]-=lr*Gp[i]/(Math.sqrt(V[i])+eps);}}
 else{const c1=1-b1**t,c2=1-b2**t;for(let i=0;i<P.length;i++){M[i]=b1*M[i]+(1-b1)*Gp[i];V[i]=b2*V[i]+(1-b2)*Gp[i]*Gp[i];P[i]-=lr*(M[i]/c1)/(Math.sqrt(V[i]/c2)+eps);}}}
function applyGrad(net,G,o){const O=net.opt;O.t++;let gn=[];for(let l=0;l<net.L;l++){let s=0;for(const g of G.gW[l])s+=g*g;gn.push(Math.sqrt(s/G.gW[l].length));
  optStep(net.W[l],G.gW[l],O.m[l],O.v[l],O.t,o);optStep(net.B[l],G.gB[l],O.mb[l],O.vb[l],O.t,o);}return gn;}
// bir dönem (epoch): karıştır, yığınlara böl, adım at
function epoch(net,X,T,o){const n=X.length,bs=Math.max(1,Math.min(n,o.bs||n)),idx=[...Array(n).keys()];const R=net.R;
 for(let i=n-1;i>0;i--){const j=Math.floor(R()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}let L=0,c=0,gn=null;
 for(let s=0;s<n;s+=bs){const b=idx.slice(s,s+bs);const G=backprop(net,b.map(i=>X[i]),b.map(i=>T[i]),o);gn=applyGrad(net,G,o);L+=G.loss*b.length;c+=b.length;}
 return{loss:L/c,gn};}
function evalSet(net,X,T){if(!X.length)return{loss:NaN,acc:NaN};let L=0,ok=0;for(let k=0;k<X.length;k++){const y=predict(net,X[k]);L+=lossOne(net,y,T[k]);
  if(net.out==='softmax'){let b=0;for(let j=1;j<y.length;j++)if(y[j]>y[b])b=j;if(b===T[k])ok++;}else if(net.out==='sigmoid'){if((y[0]>0.5?1:0)===T[k])ok++;}}
 return{loss:L/X.length,acc:ok/X.length};}
function gradNorm(G){let s=0;for(const g of G.gW)for(const v of g)s+=v*v;return Math.sqrt(s);}
function weightNorm(net){let s=0;for(const w of net.W)for(const v of w)s+=v*v;return Math.sqrt(s);}
// sayısal gradyan denetimi: en büyük göreli hata
function gradCheck(net,X,T,o={},h=1e-5){const G=backprop(net,X,T,{l2:o.l2||0});let worst=0;
 const L=()=>backprop(net,X,T,{l2:o.l2||0}).loss;
 for(let l=0;l<net.L;l++){for(const[P,g]of[[net.W[l],G.gW[l]],[net.B[l],G.gB[l]]]){for(let i=0;i<P.length;i++){const v=P[i];P[i]=v+h;const a=L();P[i]=v-h;const b=L();P[i]=v;const num=(a-b)/(2*h);const den=Math.max(1e-4,Math.abs(num)+Math.abs(g[i]));worst=Math.max(worst,Math.abs(num-g[i])/den);}}}
 return worst;}
// ===== veri kümeleri (2B, [-1,1]²) =====
const DS={
 gauss:{n:'İki bulut',k:2},xor:{n:'XOR (dört köşe)',k:2},circle:{n:'Halka ve merkez',k:2},moons:{n:'İki hilal',k:2},spiral:{n:'İki kollu sarmal',k:2},
 spiral3:{n:'Üç kollu sarmal',k:3},check:{n:'Dama tahtası',k:2},blobs3:{n:'Üç bulut',k:3},rings3:{n:'Üç halka',k:3},
 iris:{n:'Süsen çiçekleri (Fisher 1936)',k:3},irisS:{n:'Süsen, çanak yaprak (zor)',k:3},rand:{n:'Rastgele etiketler',k:2}};
const IRIS_N=['Iris setosa','Iris versicolor','Iris virginica'];
function makeData(name,n,noise,seed){const R=rng(seed||7),P=[];const g=()=>gauss(R);
 const add=(x,y,c)=>P.push([Math.max(-1,Math.min(1,x)),Math.max(-1,Math.min(1,y)),c]);
 if(name==='iris'||name==='irisS'){const a=name==='iris'?2:0,b=name==='iris'?3:1;const xs=IRIS.map(r=>r[a]),ys=IRIS.map(r=>r[b]);
  const mx=(Math.min(...xs)+Math.max(...xs))/2,my=(Math.min(...ys)+Math.max(...ys))/2,sx=(Math.max(...xs)-Math.min(...xs))/1.7,sy=(Math.max(...ys)-Math.min(...ys))/1.7;
  for(const r of IRIS)P.push([(r[a]-mx)/sx+noise*0.3*g(),(r[b]-my)/sy+noise*0.3*g(),r[4]]);return{P,scale:{mx,my,sx,sy,a,b}};}
 for(let i=0;i<n;i++){let x,y,c;
  if(name==='gauss'){c=i%2;x=(c?0.45:-0.45)+g()*(0.15+noise*0.3);y=(c?0.35:-0.35)+g()*(0.15+noise*0.3);}
  else if(name==='xor'){x=R()*2-1;y=R()*2-1;if(Math.abs(x)<0.06)x+=x<0?-0.06:0.06;if(Math.abs(y)<0.06)y+=y<0?-0.06:0.06;c=x*y>0?0:1;x+=g()*noise*0.2;y+=g()*noise*0.2;}
  else if(name==='circle'){c=i%2;const r=c?0.55+R()*0.35:R()*0.35,t=R()*2*Math.PI;x=r*Math.cos(t)+g()*noise*0.15;y=r*Math.sin(t)+g()*noise*0.15;}
  else if(name==='moons'){c=i%2;const t=R()*Math.PI;x=c?0.5-Math.cos(t)*0.8+0.05:-0.4+Math.cos(t)*0.8;y=c?0.15-Math.sin(t)*0.6+0.05:-0.2+Math.sin(t)*0.6;y-=0.1*(c?-1:1);x*=0.95;x+=g()*noise*0.15;y+=g()*noise*0.15;}
  else if(name==='spiral'||name==='spiral3'){const K=name==='spiral'?2:3;c=i%K;const r=0.08+0.88*(Math.floor(i/K)/(n/K)),t=1.75*2*Math.PI*r*0.9+c*2*Math.PI/K;x=r*Math.cos(t)+g()*noise*0.1;y=r*Math.sin(t)+g()*noise*0.1;}
  else if(name==='check'){x=R()*2-1;y=R()*2-1;c=(Math.floor((x+1)*1.5)+Math.floor((y+1)*1.5))%2;x+=g()*noise*0.1;y+=g()*noise*0.1;}
  else if(name==='blobs3'){c=i%3;const a=c*2*Math.PI/3+0.5;x=0.5*Math.cos(a)+g()*(0.13+noise*0.3);y=0.5*Math.sin(a)+g()*(0.13+noise*0.3);}
  else if(name==='rings3'){c=i%3;const r=0.15+c*0.33+(R()-0.5)*0.16,t=R()*2*Math.PI;x=r*Math.cos(t)+g()*noise*0.1;y=r*Math.sin(t)+g()*noise*0.1;}
  else{x=R()*2-1;y=R()*2-1;c=R()<0.5?0:1;}
  add(x,y,c);}
 return{P};}
// eğitim/test bölmesi (karıştırılmış)
function split(P,frac,seed){const R=rng(seed||11),idx=[...P.keys()];for(let i=idx.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]];}
 const nt=Math.round(P.length*frac);return{test:idx.slice(0,nt).map(i=>P[i]),train:idx.slice(nt).map(i=>P[i])};}
// ===== eniyileme manzaraları (araç) =====
const LAND={
 quad:{n:'Uzun vadi (koşullanma)',f:(x,y,k)=>0.5*(x*x+k*y*y),g:(x,y,k)=>[x,k*y],min:[0,0],box:[-2.2,2.2,-1.6,1.6],start:[-2,1.2]},
 rosen:{n:'Rosenbrock muz vadisi',f:(x,y)=>(1-x)**2+100*(y-x*x)**2,g:(x,y)=>[-2*(1-x)-400*x*(y-x*x),200*(y-x*x)],min:[1,1],box:[-2,2,-1,3],start:[-1.5,2.2]},
 himm:{n:'Himmelblau (dört çukur)',f:(x,y)=>(x*x+y-11)**2+(x+y*y-7)**2,g:(x,y)=>[4*x*(x*x+y-11)+2*(x+y*y-7),2*(x*x+y-11)+4*y*(x+y*y-7)],min:[3,2],box:[-5,5,-5,5],start:[0.2,-0.4]},
 saddle:{n:'Eyer noktası',f:(x,y)=>0.5*(x*x-y*y)+0.08*y**4,g:(x,y)=>[x,-y+0.32*y**3],min:[0,Math.sqrt(1/0.32)],box:[-2.5,2.5,-3,3],start:[2,0.001]},
 bumpy:{n:'Engebeli (Rastrigin)',f:(x,y)=>20+x*x-10*Math.cos(2*Math.PI*x)+y*y-10*Math.cos(2*Math.PI*y),g:(x,y)=>[2*x+20*Math.PI*Math.sin(2*Math.PI*x),2*y+20*Math.PI*Math.sin(2*Math.PI*y)],min:[0,0],box:[-4,4,-4,4],start:[3.2,-2.7]}};
function descend(L,o,start,n,k){let p=[...start];const M=[0,0],V=[0,0],path=[[...p]];const R=rng(o.seed||3);
 for(let t=1;t<=n;t++){let g=L.g(p[0],p[1],k);if(o.noise)g=[g[0]+gauss(R)*o.noise,g[1]+gauss(R)*o.noise];
  const P=Float64Array.from(p);const Gp=Float64Array.from(g);optStep(P,Gp,M,V,t,o);p=[P[0],P[1]];path.push([...p]);if(!isFinite(p[0])||Math.abs(p[0])>1e6||Math.abs(p[1])>1e6)break;}
 return path;}
function stepsTo(L,o,start,tol,nmax,k){const path=descend(L,o,start,nmax,k);for(let i=0;i<path.length;i++){if(Math.hypot(path[i][0]-L.min[0],path[i][1]-L.min[1])<tol)return i;}return Infinity;}
// ===== 1B regresyon: polinom (Legendre tabanı, ridge) =====
const FUNS={sin:{n:'sin(πx)',f:x=>Math.sin(Math.PI*x)},runge:{n:'Runge: 1/(1+25x²)',f:x=>1/(1+25*x*x)},abs:{n:'|x|',f:x=>Math.abs(x)},step:{n:'Basamak',f:x=>x>0?1:0},cubic:{n:'x³ − x',f:x=>x*x*x-x}};
function legendre(x,d){const P=[1,x];for(let k=2;k<=d;k++)P.push(((2*k-1)*x*P[k-1]-(k-1)*P[k-2])/k);return P.slice(0,d+1);}
function solveSym(A,b){const n=b.length,M=A.map((r,i)=>[...r,b[i]]);for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];const v=M[c][c]||1e-300;
  for(let r=0;r<n;r++){if(r===c)continue;const f=M[r][c]/v;if(f)for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k];}}return M.map((r,i)=>r[n]/(r[i]||1e-300));}
function polyFit(X,Y,d,lam){const m=d+1,A=Array.from({length:m},()=>new Array(m).fill(0)),b=new Array(m).fill(0);
 for(let k=0;k<X.length;k++){const p=legendre(X[k],d);for(let i=0;i<m;i++){b[i]+=p[i]*Y[k];for(let j=0;j<m;j++)A[i][j]+=p[i]*p[j];}}
 for(let i=0;i<m;i++)A[i][i]+=(lam||0)+1e-12;const c=solveSym(A,b);return{c,f:x=>{const p=legendre(x,d);let s=0;for(let i=0;i<m;i++)s+=c[i]*p[i];return s;}};}
function mse(f,X,Y){let s=0;for(let k=0;k<X.length;k++)s+=(f(X[k])-Y[k])**2;return s/X.length;}
function regData(fn,n,noise,seed){const R=rng(seed||5),X=[],Y=[];for(let i=0;i<n;i++){const x=-1+2*(i+0.5)/n+(R()-0.5)*1.6/n;X.push(x);Y.push(FUNS[fn].f(x)+gauss(R)*noise);}return{X,Y};}
// ===== tek nöron ve algılayıcı (perceptron) =====
const GATES={AND:[0,0,0,1],OR:[0,1,1,1],NAND:[1,1,1,0],NOR:[1,0,0,0],XOR:[0,1,1,0],XNOR:[1,0,0,1]};
const GIN=[[0,0],[0,1],[1,0],[1,1]];
function perceptronTrain(X,T,eta,maxE){let w=[0,0],b=0,mist=0,ep=0;for(ep=0;ep<maxE;ep++){let e=0;for(let k=0;k<X.length;k++){const y=w[0]*X[k][0]+w[1]*X[k][1]+b>0?1:0;if(y!==T[k]){const d=T[k]-y;w[0]+=eta*d*X[k][0];w[1]+=eta*d*X[k][1];b+=eta*d;e++;mist++;}}if(!e)return{w,b,mist,ep:ep+1,ok:true};}return{w,b,mist,ep,ok:false};}
// ===== başlatma ve derinlik: sinyal ve gradyan =====
function depthProbe(act,init,depth,width,seed){const R=rng(seed||9);let a=new Float64Array(width);for(let i=0;i<width;i++)a[i]=gauss(R);
 const sd=[],Ws=[],Zs=[],As=[a];const s=init==='he'?Math.sqrt(2/width):init==='xavier'?Math.sqrt(1/width):init==='big'?Math.sqrt(4/width):0.05/Math.sqrt(width)*Math.sqrt(width)*0+0.01;
 for(let l=0;l<depth;l++){const W=new Float64Array(width*width);for(let i=0;i<W.length;i++)W[i]=gauss(R)*s;const z=new Float64Array(width),y=new Float64Array(width);
  for(let j=0;j<width;j++){let q=0;for(let i=0;i<width;i++)q+=W[j*width+i]*a[i];z[j]=q;y[j]=ACT[act].f(q);}Ws.push(W);Zs.push(z);As.push(y);a=y;let m=0,v=0;for(const q of y)m+=q;m/=width;for(const q of y)v+=(q-m)**2;sd.push(Math.sqrt(v/width));}
 // geri: rastgele birim gradyan
 let g=new Float64Array(width);for(let i=0;i<width;i++)g[i]=gauss(R);const gs=new Array(depth);
 for(let l=depth-1;l>=0;l--){const W=Ws[l],z=Zs[l],y=As[l+1];const gz=new Float64Array(width);for(let j=0;j<width;j++)gz[j]=g[j]*ACT[act].d(z[j],y[j]);
  const gp=new Float64Array(width);for(let j=0;j<width;j++){const v=gz[j];if(!v)continue;for(let i=0;i<width;i++)gp[i]+=W[j*width+i]*v;}let q=0;for(const v of gp)q+=v*v;gs[l]=Math.sqrt(q/width);g=gp;}
 return{sd,gs};}
// ===== mimari hesapları =====
function archCount(sz){let p=0,fl=0;for(let l=0;l<sz.length-1;l++){p+=sz[l]*sz[l+1]+sz[l+1];fl+=2*sz[l]*sz[l+1];}return{p,fl};}
// ===== tarihî ağlar ve başvuru =====
const NETS=[
 ['1958','Mark I Perceptron','F. Rosenblatt','400 fotosel (20 × 20), tek katman, ayarlanabilir ağırlıklar potansiyometreyle','harf ve şekil tanıma'],
 ['1989','Posta kodu ağı','Y. LeCun ve ark.','yaklaşık 9 760 ayarlanabilir ağırlık, geri yayılımla eğitilen ilk evrişimli ağlardan','ABD posta kodu rakamları'],
 ['1998','LeNet-5','Y. LeCun, L. Bottou, Y. Bengio, P. Haffner','yaklaşık 60 bin parametre, 7 katman','MNIST el yazısı rakamlar, banka çekleri'],
 ['2012','AlexNet','A. Krizhevsky, I. Sutskever, G. Hinton','yaklaşık 60 milyon parametre, ReLU, dropout, iki GPU','ImageNet ilk 5 hata %15,3 (ikinci %26,2)'],
 ['2014','VGG-16','K. Simonyan, A. Zisserman','138 milyon parametre, 16 katman','ImageNet ilk 5 hata %7,3 (topluluk)'],
 ['2014','GoogLeNet','C. Szegedy ve ark.','yaklaşık 7 milyon parametre, 22 katman','ImageNet ilk 5 hata %6,7'],
 ['2015','ResNet','K. He, X. Zhang, S. Ren, J. Sun','ResNet-50: 25,6 milyon parametre; 152 katmana kadar artık (residual) bağlantılar','ImageNet ilk 5 hata %3,57 (topluluk)'],
 ['2017','Transformer','A. Vaswani ve ark.','dikkat (attention) mekanizması, yinelemesiz','makine çevirisi'],
 ['2018','BERT-base','J. Devlin ve ark.','110 milyon parametre','dil anlama'],
 ['2020','GPT-3','T. Brown ve ark.','175 milyar parametre','dil üretimi, az örnekle öğrenme']];
/*TESTS*/
function runTests(){const rows=[],f=(v,d)=>(Object.is(v,-0)?0:v).toFixed(d).replace('.',',').replace('-','−'),ok=b=>b?'geçti':'kaldı',ex=v=>v.toExponential(1).replace('.',',').replace('-','−');
 const lab=(P)=>({X:P.map(p=>[p[0],p[1]]),T:P.map(p=>p[2])});
 // 1. gradyan denetimi: tanh + softmax + L2
 {const net=makeNet({nin:2,hid:[5,4],nout:3,act:'tanh',out:'softmax',init:'xavier',seed:3});const D=makeData('blobs3',12,0.2,4);const{X,T}=lab(D.P);const e=gradCheck(net,X,T,{l2:0.01});
  rows.push(['Geri yayılım ↔ sayısal türev (tanh, softmax)','2-5-4-3 ağ, 12 örnek, L2 = 0,01; merkezi fark h = 10⁻⁵','en büyük göreli hata |a − s| / max(10⁻⁴, |a| + |s|), 57 parametre',ex(e),'< 10⁻⁶',ok(e<1e-6)]);}
 // 2. gradyan denetimi: sigmoid / GELU / regresyon
 {let w=0;for(const[act,out,seed]of[['sigmoid','sigmoid',5],['gelu','linear',6],['softplus','softmax',7],['leaky','linear',8]]){const net=makeNet({nin:3,hid:[4,3],nout:out==='softmax'?2:1,act,out,init:'xavier',seed});const R=rng(seed),X=[],T=[];for(let i=0;i<8;i++){X.push([gauss(R),gauss(R),gauss(R)]);T.push(out==='linear'?gauss(R):(R()<0.5?0:1));}w=Math.max(w,gradCheck(net,X,T,{}));}
  rows.push(['Geri yayılım, öteki etkinleştirmeler','sigmoid + ikili CE, GELU + MSE, softplus + softmax, sızdıran ReLU + MSE','en büyük göreli hata',ex(w),'< 10⁻⁶',ok(w<1e-6)]);}
 // 3. softmax-CE özellikleri
 {const net=makeNet({nin:2,hid:[],nout:4,out:'softmax',init:'small',seed:1});for(const w of net.W)w.fill(0);const y=predict(net,[0.3,-0.2]);const L=lossOne(net,y,2);
  rows.push(['Softmax ve çapraz entropi','sıfır ağırlıklı 4 sınıflı çıkış','kayıp · olasılıklar toplamı',f(L,6)+' · '+f(y.reduce((a,b)=>a+b,0),6),'ln 4 = '+f(Math.log(4),6)+' · 1',ok(Math.abs(L-Math.log(4))<1e-12&&Math.abs(y.reduce((a,b)=>a+b,0)-1)<1e-12)]);}
 // 4. XOR
 {const net=makeNet({nin:2,hid:[4],nout:2,act:'tanh',out:'softmax',init:'xavier',seed:2});const X=GIN,T=GATES.XOR;for(let e=0;e<1500;e++)epoch(net,X,T,{lr:0.05,opt:'adam',bs:4});const r=evalSet(net,X,T);
  const lin=makeNet({nin:2,hid:[],nout:2,out:'softmax',init:'xavier',seed:2});for(let e=0;e<3000;e++)epoch(lin,X,T,{lr:0.05,opt:'adam',bs:4});const r2=evalSet(lin,X,T);
  rows.push(['XOR: gizli katman gerekir','2-4-2 tanh ağ ve gizli katmansız ağ, Adam, 1500–3000 dönem','doğruluk (gizli · gizlisiz) · kayıp',pct0(r.acc)+' · '+pct0(r2.acc)+' · '+f(r.loss,4),'%100 · ≤ %75 (XOR doğrusal ayrılamaz) · < 0,02',ok(r.acc===1&&r2.acc<=0.75&&r.loss<0.02)]);}
 // 5. algılayıcı yakınsama teoremi
 {const R=rng(21),X=[],T=[];const gam=0.1;while(X.length<200){const x=R()*2-1,y=R()*2-1,s=0.6*x-0.8*y+0.1;if(Math.abs(s)<gam)continue;X.push([x,y]);T.push(s>0?1:0);}
  // ölçek: R = en büyük |(x,y,1)|, γ = en küçük uzaklık
  const Rm=Math.max(...X.map(p=>Math.hypot(p[0],p[1],1))),g2=Math.min(...X.map(p=>Math.abs(0.6*p[0]-0.8*p[1]+0.1)))/Math.hypot(0.6,0.8,0.1);const r=perceptronTrain(X,T,1,1000);const bound=(Rm/g2)**2;
  rows.push(['Algılayıcı yakınsama teoremi (Novikoff 1962)','200 nokta, ayırma payı ≥ 0,1, η = 1','hata sayısı · dönem · tam ayrım',r.mist+' · '+r.ep+' · '+(r.ok?'evet':'hayır'),'≤ (R/γ)² = '+fi0(bound)+' · sonlu · evet',ok(r.ok&&r.mist<=bound)]);}
 // 6. sarmal
 {const D=makeData('spiral',200,0.05,3);const{X,T}=lab(D.P);const net=makeNet({nin:2,hid:[16,16],nout:2,act:'tanh',out:'softmax',init:'xavier',seed:4});for(let e=0;e<500;e++)epoch(net,X,T,{lr:0.01,opt:'adam',bs:20});const r=evalSet(net,X,T);
  rows.push(['İki kollu sarmal','2-16-16-2 tanh, Adam η = 0,01, yığın 20, 500 dönem, 200 nokta','eğitim doğruluğu · kayıp',pct0(r.acc)+' · '+f(r.loss,3),'≥ %97',ok(r.acc>=0.97)]);}
 // 7. süsen
 {const D=makeData('iris',0,0,1);const S=split(D.P,0.3,13);const a=lab(S.train),b=lab(S.test);const net=makeNet({nin:2,hid:[8],nout:3,act:'tanh',out:'softmax',init:'xavier',seed:5});for(let e=0;e<400;e++)epoch(net,a.X,a.T,{lr:0.02,opt:'adam',bs:16});const r1=evalSet(net,a.X,a.T),r2=evalSet(net,b.X,b.T);
  rows.push(['Süsen çiçekleri (gerçek veri)','taç yaprak boyu ve eni; 105 eğitim, 45 test; 2-8-3 tanh, 400 dönem','eğitim · test doğruluğu',pct0(r1.acc)+' · '+pct0(r2.acc),'≥ %93 · ≥ %93 (bu iki öznitelikle bilinen sınır yaklaşık %95–97)',ok(r1.acc>=0.93&&r2.acc>=0.93)]);}
 // 8. öğrenme hızı sınırı (kuadratik)
 {const L=LAND.quad,k=10;const a=descend(L,{lr:0.19,opt:'sgd'},[1,1],200,k),b=descend(L,{lr:0.21,opt:'sgd'},[1,1],200,k);const fa=L.f(...a[a.length-1],k),fb=L.f(...b[Math.min(b.length-1,60)],k);
  const p=descend(L,{lr:0.1,opt:'sgd'},[1,1],10,k);const rate=Math.abs(p[10][0]/p[9][0]),ry=Math.abs(p[10][1]);
  rows.push(['Gradyan inişinin kararlılık sınırı','f = ½(x² + 10y²), L = 10; η = 0,19 ve 0,21','f(200 adım) · f(60 adım) · η = 0,1’de x’in daralma oranı · y',ex(fa)+' · '+ex(fb)+' · '+f(rate,4)+' · '+f(ry,4),'η < 2/L = 0,2 yakınsar, η > 0,2 ıraksar · |1 − η·1| = 0,9 · |1 − η·10| = 0 (tek adımda)',ok(fa<1e-6&&fb>1&&Math.abs(rate-0.9)<1e-12&&ry<1e-12)]);}
 // 9. momentum ve koşullanma
 {const L=LAND.quad,k=100;const lrg=2/(1+k),sg=stepsTo(L,{lr:lrg,opt:'sgd'},[1,1],1e-6,100000,k);const q=Math.sqrt(k),mu=((q-1)/(q+1))**2,lrm=4/(1+q)**2;const sm=stepsTo(L,{lr:lrm,opt:'mom',mu},[1,1],1e-6,100000,k);
  rows.push(['Momentum, kötü koşullanmış vadi','f = ½(x² + 100y²), κ = 100; en iyi η ve μ (Polyak)','10⁻⁶ yakınlığa adım: GD · momentum · oran',sg+' · '+sm+' · '+f(sg/sm,1),'oran ≈ √κ ölçeğinde (GD ∝ κ, momentum ∝ √κ): 4 … 12',ok(sg/sm>4&&sg/sm<12)]);}
 // 10. Adam, Rosenbrock
 {const L=LAND.rosen;const p=descend(L,{lr:0.02,opt:'adam'},[-1.5,2.2],8000);const e=p[p.length-1];const d=Math.hypot(e[0]-1,e[1]-1);const g=descend(L,{lr:0.001,opt:'sgd'},[-1.5,2.2],8000);const eg=g[g.length-1];
  rows.push(['Rosenbrock vadisi','(1−x)² + 100(y−x²)², başlangıç (−1,5; 2,2), 8000 adım','uzaklık (1, 1): Adam η = 0,02 · GD η = 0,001',ex(d)+' · '+f(Math.hypot(eg[0]-1,eg[1]-1),3),'Adam < 10⁻³; GD vadide yavaş ilerler',ok(d<1e-3)]);}
 // 11. polinom ve Runge
 {const n=11,X=[],Y=[];for(let i=0;i<n;i++){const x=-1+2*i/(n-1);X.push(x);Y.push(FUNS.runge.f(x));}const p=polyFit(X,Y,n-1,0);const tr_=mse(p.f,X,Y);let mx=0;for(let i=0;i<=400;i++){const x=-1+i/200;mx=Math.max(mx,Math.abs(p.f(x)-FUNS.runge.f(x)));}
  const p4=polyFit(X,Y,4,0);let m4=0;for(let i=0;i<=400;i++){const x=-1+i/200;m4=Math.max(m4,Math.abs(p4.f(x)-FUNS.runge.f(x)));}
  rows.push(['Runge olayı: aşırı uydurma','1/(1+25x²), 11 eşit aralıklı nokta; derece 10 ve 4','eğitim MSE (d = 10) · en büyük hata d = 10 · d = 4',ex(tr_)+' · '+f(mx,3)+' · '+f(m4,3),'≈ 0 (tam geçer) · 1,916 (bilinen) · daha küçük',ok(tr_<1e-12&&Math.abs(mx-1.916)<0.01&&m4<mx)]);}
 // 12. ezberleme: rastgele etiketler
 {const D=makeData('rand',60,0,17);const S=split(D.P,0.5,3);const a=lab(S.train),b=lab(S.test);const net=makeNet({nin:2,hid:[64,64],nout:2,act:'relu',out:'softmax',init:'he',seed:6});for(let e=0;e<1500;e++)epoch(net,a.X,a.T,{lr:0.01,opt:'adam',bs:30});const r1=evalSet(net,a.X,a.T),r2=evalSet(net,b.X,b.T);
  rows.push(['Ezberleme: rastgele etiketler','30 eğitim, 30 test noktası, etiketler yazı-tura; 2-64-64-2 ReLU','eğitim · test doğruluğu',pct0(r1.acc)+' · '+pct0(r2.acc),'%100 (ezberler) · şans düzeyi ≈ %50 (%25–75)',ok(r1.acc===1&&r2.acc>=0.25&&r2.acc<=0.75)]);}
 // 13. başlatma ve derinlik
 {const he=depthProbe('relu','he',30,200,4),xa=depthProbe('relu','xavier',30,200,4),sm=depthProbe('tanh','small',30,200,4),xt=depthProbe('tanh','xavier',30,200,4);const rH=he.sd[29]/he.sd[0],rX=xa.sd[29]/xa.sd[0];
  rows.push(['Başlatma ve derinlik (30 katman, genişlik 200)','ReLU: He ve Xavier; tanh: küçük (σ = 0,01) ve Xavier','sinyal oranı s₃₀/s₁: ReLU-He · ReLU-Xavier · tanh-küçük',f(rH,2)+' · '+ex(rX)+' · '+ex(sm.sd[29]),'≈ 1 (0,3–3) · ≈ 2^(−29/2) = '+ex(2**(-14.5))+' (×/÷ 4) · ≈ (0,01·√200)²⁹ = '+ex((0.01*Math.sqrt(200))**29)+' (×/÷ 4): sönüyor',ok(rH>0.3&&rH<3&&rX/2**-14.5>0.25&&rX/2**-14.5<4&&sm.sd[29]/(0.01*Math.sqrt(200))**29>0.25&&sm.sd[29]/(0.01*Math.sqrt(200))**29<4)]);}
 // 14. L2 düzenleme
 {const D=makeData('moons',80,0.3,6);const{X,T}=lab(D.P);const n0=makeNet({nin:2,hid:[16],nout:2,act:'tanh',out:'softmax',init:'xavier',seed:8}),n1=makeNet({nin:2,hid:[16],nout:2,act:'tanh',out:'softmax',init:'xavier',seed:8});for(let e=0;e<400;e++){epoch(n0,X,T,{lr:0.02,opt:'adam',bs:16});epoch(n1,X,T,{lr:0.02,opt:'adam',bs:16,l2:0.01});}
  const w0=weightNorm(n0),w1=weightNorm(n1);rows.push(['L2 düzenleme ağırlıkları küçültür','iki hilal, 2-16-2; aynı başlangıç, λ = 0 ve 0,01','‖W‖: λ = 0 · λ = 0,01',f(w0,2)+' · '+f(w1,2),'ikincisi belirgin küçük (< %70)',ok(w1<0.7*w0)]);}
 // 15. evrensel yaklaşım
 {const X=[],T=[];for(let i=0;i<64;i++){const x=-1+2*i/63;X.push([x]);T.push(Math.sin(Math.PI*x));}const net=makeNet({nin:1,hid:[20],nout:1,act:'relu',out:'linear',init:'he',seed:9});for(let e=0;e<3000;e++)epoch(net,X,T,{lr:0.01,opt:'adam',bs:64});
  let m=0;for(let i=0;i<64;i++)m+=(predict(net,X[i])[0]-T[i])**2;m/=64;rows.push(['Evrensel yaklaşım','sin(πx), [−1, 1]; 1-20-1 ReLU, Adam, 3000 dönem','ortalama kare hata',ex(m),'< 10⁻³ (20 kırık çizgi parçası)',ok(m<1e-3)]);}
 // 16. Nesterov = momentum ile aynı uzun dönem; tekrarlanabilirlik
 {const run=()=>{const D=makeData('circle',80,0.1,5);const{X,T}=lab(D.P);const net=makeNet({nin:2,hid:[6],nout:2,act:'tanh',out:'softmax',init:'xavier',seed:12});for(let e=0;e<50;e++)epoch(net,X,T,{lr:0.03,opt:'adam',bs:10});return evalSet(net,X,T).loss;};const a=run(),b=run();
  rows.push(['Tekrarlanabilirlik','aynı tohum, iki ayrı eğitim (halka, 50 dönem)','kayıp · kayıp',f(a,10)+' · '+f(b,10),'bit bit aynı',ok(a===b)]);}
 // 17. dropout beklentisi
 {const net=makeNet({nin:4,hid:[50],nout:1,act:'relu',out:'linear',init:'he',seed:3});const x=[0.3,-0.5,0.8,0.1];const y0=predict(net,x)[0];let s=0;const n=20000;for(let i=0;i<n;i++)s+=forward(net,x,{p:0.5,R:net.R,masks:[]}).out[0];
  rows.push(['Dropout (ters ölçekli) beklentiyi korur','4-50-1 ReLU, p = 0,5; 20 000 rastgele maske','maskeli ortalama / maskesiz çıktı',f(s/n/y0,3),'1 (± 0,03)',ok(Math.abs(s/n/y0-1)<0.03)]);}
 return rows;}
function pct0(v){return '%'+(Math.round(v*1000)/10).toString().replace('.',',');}
function fi0(v){return Math.round(v).toLocaleString('tr-TR');}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={IRIS,IRIS_N,rng,gauss,ACT,FEAT,featVec,makeNet,nParams,cloneNet,forward,predict,lossOne,backprop,resetOpt,optStep,applyGrad,epoch,evalSet,gradNorm,weightNorm,gradCheck,DS,makeData,split,LAND,descend,stepsTo,FUNS,legendre,polyFit,mse,regData,GATES,GIN,perceptronTrain,depthProbe,archCount,NETS,OPT,runTests};
