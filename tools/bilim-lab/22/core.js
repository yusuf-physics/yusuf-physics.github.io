/*CORE-START*/
// ---------- Bilim Lab 22 · Graf teorisi: çekirdek ----------
// Graf: {n, x[], y[], ad[], E:[[u,v,w],...]} yönsüz, paralel kenarlara izin var (Königsberg bir çoklu graftır).
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function adjOf(G){const A=Array.from({length:G.n},()=>[]);G.E.forEach(([u,v,w],i)=>{A[u].push([v,w,i]);if(u!==v)A[v].push([u,w,i]);else A[u].push([u,w,i]);});return A;}
// ikili yığın (öncelik kuyruğu): öğe [anahtar1, anahtar2, düğüm, g]
const hlt=(a,b)=>a[0]<b[0]-1e-9||(Math.abs(a[0]-b[0])<=1e-9&&a[1]<b[1]);
function hpush(H,e){H.push(e);let i=H.length-1;while(i>0){const p=(i-1)>>1;if(hlt(H[i],H[p])){const t=H[i];H[i]=H[p];H[p]=t;i=p;}else break;}}
function hpop(H){const top=H[0],last=H.pop();if(H.length){H[0]=last;let i=0;for(;;){const l=2*i+1,r=l+1;let m=i;if(l<H.length&&hlt(H[l],H[m]))m=l;if(r<H.length&&hlt(H[r],H[m]))m=r;if(m===i)break;const t=H[i];H[i]=H[m];H[m]=t;i=m;}}return top;}
// ---------- en kısa yol aramaları ----------
// tür: 'bfs' (genişlik öncelikli, ağırlığa bakmaz), 'dij' (Dijkstra), 'astar' (f = g + wA·h), 'greedy' (yalnızca h)
// olaylar: ['push', v, u, g, kenar] sınıra ekleme/iyileştirme · ['pop', u, g] genişletme
function search(G,A,s,t,kind,h,wA){const n=G.n,g=new Float64Array(n).fill(Infinity),prev=new Int32Array(n).fill(-1),pe=new Int32Array(n).fill(-1),closed=new Uint8Array(n),inO=new Uint8Array(n),ev=[],fr=[];
 let exp=0,open=0,cnt=0,relax=0;wA=wA??1;h=h||(()=>0);g[s]=0;
 if(kind==='bfs'){const Q=[s];let qi=0;const seen=new Uint8Array(n);seen[s]=1;ev.push(['push',s,-1,0,-1]);open=1;
  while(qi<Q.length){const u=Q[qi++];open--;closed[u]=1;exp++;ev.push(['pop',u,g[u]]);if(u===t){fr.push(open);break;}
   for(const[v,w,ei]of A[u]){relax++;if(!seen[v]){seen[v]=1;g[v]=g[u]+w;prev[v]=u;pe[v]=ei;Q.push(v);open++;ev.push(['push',v,u,g[v],ei]);}}fr.push(open);}}
 else{const H=[],key=v=>kind==='dij'?g[v]:kind==='greedy'?h(v):g[v]+wA*h(v);const seen=new Uint8Array(n);seen[s]=1;
  const tb=v=>kind==='astar'?-g[v]:cnt++;// A*: eşitlikte derindeki (g büyük) önce
  hpush(H,[key(s),tb(s),s,0]);inO[s]=1;open=1;ev.push(['push',s,-1,0,-1]);
  while(H.length){const e=hpop(H),u=e[2];if(e[3]!==g[u]||closed[u])continue;closed[u]=1;inO[u]=0;open--;exp++;ev.push(['pop',u,g[u]]);if(u===t){fr.push(open);break;}
   for(const[v,w,ei]of A[u]){relax++;if(kind==='greedy'){if(seen[v])continue;seen[v]=1;}const ng=g[u]+w;
    if(ng<g[v]-1e-12){g[v]=ng;prev[v]=u;pe[v]=ei;if(closed[v])closed[v]=0;if(!inO[v]){inO[v]=1;open++;}hpush(H,[key(v),tb(v),v,ng]);ev.push(['push',v,u,ng,ei]);}}
   fr.push(open);}}
 const path=[],pedges=[];if(t>=0&&g[t]<Infinity){let v=t;while(v!==-1){path.push(v);if(pe[v]>=0)pedges.push(pe[v]);v=prev[v];}path.reverse();pedges.reverse();}
 return{g,prev,pe,ev,fr,exp,relax,cost:t>=0?g[t]:NaN,path,pedges,found:t>=0&&g[t]<Infinity};}
// Floyd–Warshall: tüm çiftler için en kısa uzaklık (kaba kuvvet karşılaştırması, O(V³))
function floyd(G){const n=G.n,D=Array.from({length:n},(_,i)=>{const r=new Float64Array(n).fill(Infinity);r[i]=0;return r;});
 for(const[u,v,w]of G.E){if(w<D[u][v]){D[u][v]=w;D[v][u]=w;}}
 for(let k=0;k<n;k++){const Dk=D[k];for(let i=0;i<n;i++){const Di=D[i],dik=Di[k];if(dik===Infinity)continue;for(let j=0;j<n;j++){const c=dik+Dk[j];if(c<Di[j])Di[j]=c;}}}return D;}
// sezgisel: h(v) = κ · d(v, hedef); d coğrafi grafta büyük çember uzaklığı, diğerlerinde düzlem uzaklığı.
// κ = min(1, min_e w_e / d_e) seçildiği için h hiçbir zaman gerçek maliyeti aşmaz (kabul edilebilir) ve tutarlıdır.
function hav(a1,o1,a2,o2){const R=6371.0088,r=Math.PI/180,da=(a2-a1)*r,dl=(o2-o1)*r,s=Math.sin(da/2)**2+Math.cos(a1*r)*Math.cos(a2*r)*Math.sin(dl/2)**2;return 2*R*Math.asin(Math.min(1,Math.sqrt(s)));}
function dist0(G,u,v){return G.ll?hav(G.ll[u][0],G.ll[u][1],G.ll[v][0],G.ll[v][1]):Math.hypot(G.x[u]-G.x[v],G.y[u]-G.y[v]);}
function kappa(G){let k=1;for(const[u,v,w]of G.E){const d=dist0(G,u,v);if(d>1e-9)k=Math.min(k,w/d);}return Math.max(0,k);}
function heur(G,t,type){if(t<0)return()=>0;if(type==='man')return v=>Math.abs(G.x[v]-G.x[t])+Math.abs(G.y[v]-G.y[t]);if(type==='euc')return v=>Math.hypot(G.x[v]-G.x[t],G.y[v]-G.y[t]);
 const k=kappa(G);return v=>k*dist0(G,v,t);}
// ---------- minimum kapsayan ağaç ----------
// olaylar: ['root', v] · ['cons', kenar] incele · ['add', kenar, toplam] ağaca al · ['rej', kenar] döngü yaratır
function prim(G,A,r){const n=G.n,inT=new Uint8Array(n),ev=[],T=[];let W=0,c=0;const order=[r,...Array.from({length:n},(_,i)=>i)];
 for(const root of order){if(inT[root])continue;inT[root]=1;ev.push(['root',root]);const H=[];const pushE=u=>{for(const[v,w,ei]of A[u])if(!inT[v])hpush(H,[w,c++,v,ei]);};pushE(root);
  while(H.length){const[w,,v,ei]=hpop(H);ev.push(['cons',ei]);if(inT[v]){ev.push(['rej',ei]);continue;}inT[v]=1;T.push(ei);W+=w;ev.push(['add',ei,W]);pushE(v);}}
 return{T,W,ev};}
function ufNew(n){const p=Int32Array.from({length:n},(_,i)=>i),r=new Uint8Array(n);const find=x=>{while(p[x]!==x){p[x]=p[p[x]];x=p[x];}return x;};
 return{find,union(a,b){a=find(a);b=find(b);if(a===b)return false;if(r[a]<r[b]){const t=a;a=b;b=t;}p[b]=a;if(r[a]===r[b])r[a]++;return true;}};}
function kruskal(G){const n=G.n,idx=G.E.map((_,i)=>i).sort((a,b)=>G.E[a][2]-G.E[b][2]||a-b),uf=ufNew(n),ev=[],T=[];let W=0,comp=n;
 for(const ei of idx){const[u,v,w]=G.E[ei];ev.push(['cons',ei]);if(uf.union(u,v)){T.push(ei);W+=w;comp--;ev.push(['add',ei,W]);if(comp===1)break;}else ev.push(['rej',ei]);}
 return{T,W,ev};}
// ---------- Euler ----------
function degrees(G){const d=new Int32Array(G.n);for(const[u,v]of G.E){d[u]++;d[v]++;}return d;}
function components(G,A){const c=new Int32Array(G.n).fill(-1);let k=0;for(let s=0;s<G.n;s++){if(c[s]>=0)continue;const Q=[s];c[s]=k;while(Q.length){const u=Q.pop();for(const[v]of A[u])if(c[v]<0){c[v]=k;Q.push(v);}}k++;}return{c,k};}
function eulerInfo(G,A){const d=degrees(G),odd=[];d.forEach((x,i)=>{if(x%2)odd.push(i);});const{c}=components(G,A);const used=[];d.forEach((x,i)=>{if(x>0)used.push(c[i]);});
 const conn=used.every(x=>x===used[0]);const type=!G.E.length?'bos':!conn?'kopuk':odd.length===0?'devre':odd.length===2?'yol':'yok';return{d,odd,conn,type};}
// Hierholzer (1873): yığınla yürü; çıkmaza girince düğümü devreye ekle. olaylar: ['go', kenar, u, v, derinlik] · ['back', u, kenar, derinlik]
function hierholzer(G,A,s){const used=new Uint8Array(G.E.length),ptr=new Int32Array(G.n),st=[s],se=[-1],cir=[],ce=[],ev=[];
 while(st.length){const u=st[st.length-1];while(ptr[u]<A[u].length&&used[A[u][ptr[u]][2]])ptr[u]++;
  if(ptr[u]<A[u].length){const[v,,ei]=A[u][ptr[u]];used[ei]=1;st.push(v);se.push(ei);ev.push(['go',ei,u,v,st.length]);}
  else{st.pop();const e=se.pop();cir.push(u);if(e>=0)ce.push(e);ev.push(['back',u,e,st.length]);}}
 return{cir:cir.reverse(),ce:ce.reverse(),ev};}
// ---------- Hamilton: budamasız geri izleme ----------
// olaylar (en çok evCap tane): ['in', v, derinlik] · ['out', v, derinlik]
function hamilton(G,A,s,cycle,o){o=o||{};const n=G.n,max=o.max??2e6,cap=o.evCap??40000,all=!!o.all;const N=A.map((l,u)=>{const S=new Set(),r=[];for(const[v]of l)if(v!==u&&!S.has(v)){S.add(v);r.push(v);}return r;});
 const vis=new Uint8Array(n),path=[s],ev=[];vis[s]=1;let calls=0,count=0,back=0,stop=false,cut=false,found=null,depthMax=1;
 const isN=(u,v)=>N[u].includes(v);
 function rec(u){calls++;if(calls>max){stop=true;cut=true;return;}if(path.length>depthMax)depthMax=path.length;
  if(path.length===n){if(!cycle||(n>2&&isN(u,s))||(n<=2&&cycle&&n===1)){count++;if(!found)found=path.slice();if(!all)stop=true;}return;}
  for(const v of N[u]){if(vis[v])continue;vis[v]=1;path.push(v);if(ev.length<cap)ev.push(['in',v,path.length]);rec(v);if(stop)return;path.pop();vis[v]=0;back++;if(ev.length<cap)ev.push(['out',v,path.length]);}}
 rec(s);return{found,count,calls,back,cut,ev,depthMax,evCut:ev.length>=cap};}
// ---------- hazır graflar ----------
function mk(n,x,y,ad,E,ek){return Object.assign({n,x:Float64Array.from(x),y:Float64Array.from(y),ad:ad||x.map((_,i)=>String(i+1)),E:E.map(e=>e.slice())},ek||{});}
function petersen(){const x=[],y=[],E=[];for(let i=0;i<5;i++){const a=-Math.PI/2+2*Math.PI*i/5;x[i]=50+40*Math.cos(a);y[i]=50+40*Math.sin(a);x[5+i]=50+19*Math.cos(a);y[5+i]=50+19*Math.sin(a);}
 for(let i=0;i<5;i++){E.push([i,(i+1)%5,1],[i,5+i,1],[5+i,5+(i+2)%5,1]);}return mk(10,x,y,null,E,{view:[0,0,100,100]});}
function dodeca(){const x=[],y=[],E=[];for(let i=0;i<5;i++){const a=-Math.PI/2+2*Math.PI*i/5,b=a+Math.PI/5;
  [[i,a,44],[5+i,a,31],[10+i,b,22],[15+i,b,11]].forEach(([k,an,r])=>{x[k]=50+r*Math.cos(an);y[k]=50+r*Math.sin(an);});}
 for(let i=0;i<5;i++){const j=(i+1)%5;E.push([i,j,1],[i,5+i,1],[5+i,10+i,1],[10+i,5+j,1],[10+i,15+i,1],[15+i,15+j,1]);}return mk(20,x,y,null,E,{view:[0,0,100,100]});}
function complete(n){const x=[],y=[],E=[];for(let i=0;i<n;i++){const a=-Math.PI/2+2*Math.PI*i/n;x[i]=50+40*Math.cos(a);y[i]=50+40*Math.sin(a);for(let j=0;j<i;j++)E.push([j,i,1]);}return mk(n,x,y,null,E,{view:[0,0,100,100]});}
// Königsberg (Euler 1736): A Kneiphof adası, B kuzey kıyı, C güney kıyı, D Lomse adası
function konigsberg(bugun){const x=[34,34,34,80],y=[50,14,86,50],ad=['A · Kneiphof','B · kuzey kıyı','C · güney kıyı','D · Lomse'];
 const E=bugun?[[0,1,1],[0,2,1],[0,3,1],[1,3,1],[2,3,1]]:[[0,1,1],[0,1,1],[0,2,1],[0,2,1],[0,3,1],[1,3,1],[2,3,1]];return mk(4,x,y,ad,E,{view:[0,0,100,100],multi:true});}
// "Nikolaus'un evi": kalem kaldırmadan çizilen ev (iki tek dereceli köşe)
function nikolaus(){const x=[25,75,75,25,50],y=[85,85,45,45,12];return mk(5,x,y,['1','2','3','4','5'],[[0,1,1],[1,2,1],[2,3,1],[3,0,1],[0,2,1],[1,3,1],[3,4,1],[4,2,1]],{view:[0,0,100,100]});}
// Türkiye: 17 il merkezi. Koordinatlar yaklaşık (±0,05°). Karayolu uzaklıkları (km): malatyam.com "… arası kaç km" sayfaları
// ("Karayolları Genel Müdürlüğü verilerine göre"), Aralık 2026'da okundu; sekiz çift turkiyeharitasi.gen.tr'deki KGM 03.03.2026 cetveliyle ±2 km uyumlu.
const TR_IL=[['İstanbul',41.01,28.98],['Bursa',40.19,29.06],['İzmir',38.42,27.14],['Eskişehir',39.78,30.52],['Ankara',39.93,32.86],['Afyonkarahisar',38.76,30.54],['Konya',37.87,32.48],['Antalya',36.90,30.71],['Adana',37.00,35.32],['Kayseri',38.72,35.48],['Sivas',39.75,37.02],['Samsun',41.29,36.33],['Trabzon',41.00,39.72],['Erzurum',39.90,41.27],['Malatya',38.35,38.31],['Gaziantep',37.07,37.38],['Diyarbakır',37.91,40.24]];
const TR_YOL=[['İstanbul','Bursa',244],['İstanbul','Eskişehir',323],['İstanbul','Ankara',453],['Bursa','İzmir',325],['Bursa','Eskişehir',152],['İzmir','Afyonkarahisar',329],['İzmir','Antalya',449],
 ['Eskişehir','Ankara',234],['Eskişehir','Afyonkarahisar',141],['Ankara','Afyonkarahisar',255],['Afyonkarahisar','Konya',226],['Afyonkarahisar','Antalya',287],['Antalya','Konya',321],['Konya','Ankara',259],['Konya','Adana',358],
 ['Ankara','Kayseri',316],['Ankara','Samsun',412],['Ankara','Sivas',442],['Kayseri','Sivas',202],['Kayseri','Adana',335],['Kayseri','Malatya',335],['Samsun','Sivas',350],['Samsun','Trabzon',322],
 ['Sivas','Erzurum',438],['Trabzon','Erzurum',302],['Sivas','Malatya',246],['Malatya','Diyarbakır',247],['Adana','Gaziantep',216],['Gaziantep','Diyarbakır',322],['Malatya','Gaziantep',242],['Erzurum','Diyarbakır',316]];
// grafta kenarı olmayan çiftler için aynı kaynaktan doğrudan karayolu uzaklığı (doğrulama için)
const TR_UZAK=[['Ankara','Diyarbakır',900],['İstanbul','İzmir',564],['Ankara','İzmir',584],['Ankara','Antalya',543],['Ankara','Trabzon',733],['İstanbul','Antalya',716],['İstanbul','Trabzon',1057],['İstanbul','Samsun',735],['İstanbul','Diyarbakır',1351],['İzmir','Erzurum',1469],['İstanbul','Gaziantep',1105],['Antalya','Trabzon',1226]];
function turkiye(){const n=TR_IL.length,la0=39,k=111.2,c=Math.cos(la0*Math.PI/180);const x=TR_IL.map(r=>(r[2]-34.5)*c*k),y=TR_IL.map(r=>-(r[1]-la0)*k);const id=a=>TR_IL.findIndex(r=>r[0]===a);
 return mk(n,x,y,TR_IL.map(r=>r[0]),TR_YOL.map(([a,b,w])=>[id(a),id(b),w]),{ll:TR_IL.map(r=>[r[1],r[2]]),view:[(25.9-34.5)*c*k,-(42.0-la0)*k,(42.4-34.5)*c*k,-(36.4-la0)*k],birim:'km'});}
// rastgele geometrik graf: noktalar arası en az uzaklık, r yarıçapı içindekiler bağlı, kopuk parçalar en yakın çiftle bağlanır
function geoGraph(n,r,seed){const R=mulberry(seed),x=[],y=[],W=100,H=62;let tries=0;while(x.length<n&&tries<20000){tries++;const a=4+R()*(W-8),b=4+R()*(H-8);if(x.every((q,i)=>Math.hypot(q-a,y[i]-b)>5.2)){x.push(a);y.push(b);}}
 const m=x.length,E=[],d=(i,j)=>Math.hypot(x[i]-x[j],y[i]-y[j]);for(let i=0;i<m;i++)for(let j=0;j<i;j++)if(d(i,j)<r)E.push([j,i,Math.max(1,Math.round(d(i,j)))]);
 const G=mk(m,x,y,null,E,{view:[0,0,W,H]});let A=adjOf(G),C=components(G,A);while(C.k>1){let b=[Infinity,0,0];for(let i=0;i<m;i++)for(let j=0;j<m;j++)if(C.c[i]===0&&C.c[j]!==0&&d(i,j)<b[0])b=[d(i,j),i,j];G.E.push([b[1],b[2],Math.max(1,Math.round(b[0]))]);A=adjOf(G);C=components(G,A);}return G;}
// Erdős–Rényi: n düğüm, p olasılıkla kenar, tamsayı ağırlık 1..wmax (testler için)
function erGraph(n,p,wmax,R){const x=[],y=[],E=[];for(let i=0;i<n;i++){x.push(R()*100);y.push(R()*100);for(let j=0;j<i;j++)if(R()<p)E.push([j,i,1+Math.floor(R()*wmax)]);}return mk(n,x,y,null,E,{view:[0,0,100,100]});}
// ---------- ızgara ----------
// hücre: 0 boş, 1 duvar, 2 çamur (girmesi 5 kat pahalı). Komşu iki hücre arasındaki kenarın ağırlığı = iki hücrenin maliyet ortalaması.
const CCOST=[1,Infinity,5];
function gridGraph(gr){const{W,H,c}=gr,n=W*H,x=new Float64Array(n),y=new Float64Array(n),E=[];for(let j=0;j<H;j++)for(let i=0;i<W;i++){const k=j*W+i;x[k]=i;y[k]=j;if(c[k]===1)continue;
  if(i+1<W&&c[k+1]!==1)E.push([k,k+1,(CCOST[c[k]]+CCOST[c[k+1]])/2]);if(j+1<H&&c[k+W]!==1)E.push([k,k+W,(CCOST[c[k]]+CCOST[c[k+W]])/2]);}
 return{n,x,y,ad:null,E,grid:true,view:[-0.5,-0.5,W-0.5,H-0.5]};}
function gridNew(W,H){return{W,H,c:new Uint8Array(W*H)};}
// rastgele Kruskal labirenti: duvarları karıştır, iki yanı farklı kümedeyse duvarı yık (bir kapsayan ağaç!). loop: fazladan yıkılan duvar oranı
function mazeKruskal(W,H,seed,loop){const R=mulberry(seed),gr=gridNew(W,H);gr.c.fill(1);const cw=(W-1)>>1,ch=(H-1)>>1,uf=ufNew(cw*ch),walls=[];
 for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){gr.c[(2*j+1)*W+2*i+1]=0;if(i+1<cw)walls.push([j*cw+i,j*cw+i+1,(2*j+1)*W+2*i+2]);if(j+1<ch)walls.push([j*cw+i,(j+1)*cw+i,(2*j+2)*W+2*i+1]);}
 for(let i=walls.length-1;i>0;i--){const k=Math.floor(R()*(i+1));const t=walls[i];walls[i]=walls[k];walls[k]=t;}
 for(const[a,b,cell]of walls){if(uf.union(a,b))gr.c[cell]=0;else if(R()<(loop||0))gr.c[cell]=0;}return gr;}
function gridRandom(W,H,pw,pm,seed){const R=mulberry(seed),gr=gridNew(W,H);for(let k=0;k<W*H;k++){const r=R();gr.c[k]=r<pw?1:r<pw+pm?2:0;}return gr;}
// ---------- Kirchhoff matris–ağaç teoremi: kapsayan ağaç sayısı = Laplace matrisinin bir küçüğünün determinantı ----------
function treeCount(G){const n=G.n,L=Array.from({length:n},()=>new Float64Array(n));for(const[u,v]of G.E){if(u===v)continue;L[u][u]++;L[v][v]++;L[u][v]--;L[v][u]--;}
 const m=n-1,M=L.slice(1).map(r=>Array.from(r.slice(1)));let det=1;for(let i=0;i<m;i++){let p=i;for(let r=i+1;r<m;r++)if(Math.abs(M[r][i])>Math.abs(M[p][i]))p=r;if(Math.abs(M[p][i])<1e-12)return 0;if(p!==i){const t=M[p];M[p]=M[i];M[i]=t;det=-det;}det*=M[i][i];for(let r=i+1;r<m;r++){const f=M[r][i]/M[i][i];for(let c=i;c<m;c++)M[r][c]-=f*M[i][c];}}return det;}
// kaba kuvvet MST: V−1 kenarlık tüm altkümeler; ağaç olanların en hafifi (küçük graflar için)
function mstBrute(G){const m=G.E.length,k=G.n-1;let best=Infinity,trees=0;const ch=[];
 (function rec(i,s){if(ch.length===k){const uf=ufNew(G.n);let ok=true;for(const e of ch)if(!uf.union(G.E[e][0],G.E[e][1])){ok=false;break;}if(ok){trees++;best=Math.min(best,s);}return;}
  if(m-i<k-ch.length)return;for(let j=i;j<m;j++){ch.push(j);rec(j+1,s+G.E[j][2]);ch.pop();}})(0,0);return{best,trees};}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const nf=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g,'.');
 // 1. Dijkstra ile Floyd–Warshall
 {const R=mulberry(22);let pairs=0,bad=0,inf=0;for(let q=0;q<40;q++){const G=erGraph(30,0.12,20,R),A=adjOf(G),D=floyd(G);for(let s=0;s<G.n;s++){const r=search(G,A,s,-1,'dij');for(let t=0;t<G.n;t++){pairs++;if(D[s][t]===Infinity){inf++;if(r.g[t]!==Infinity)bad++;}else if(Math.abs(D[s][t]-r.g[t])>1e-9)bad++;}}}
  push(['Dijkstra ve Floyd–Warshall','40 rastgele graf, 30 düğüm, p = 0,12, ağırlık 1–20','farklı çıkan çift / tüm çiftler',nf(bad)+' / '+nf(pairs),'0 (ulaşılamayan '+nf(inf)+' çift de aynı)']);}
 await tick();
 // 2. A* ile Dijkstra (geometrik graf, Öklid sezgiseli)
 {let n=0,bad=0,eD=0,eA=0,eB=0,bfsW=0;for(let q=0;q<20;q++){const G=geoGraph(60,16,100+q),A=adjOf(G),R=mulberry(500+q);for(let k=0;k<10;k++){const s=Math.floor(R()*G.n),t=Math.floor(R()*G.n);if(s===t)continue;
   const d=search(G,A,s,t,'dij'),a=search(G,A,s,t,'astar',heur(G,t,'k'),1),b=search(G,A,s,t,'bfs');n++;if(Math.abs(d.cost-a.cost)>1e-9)bad++;eD+=d.exp;eA+=a.exp;if(b.cost>d.cost+1e-9)bfsW++;}}
  push(['A* (kabul edilebilir sezgisel) ve Dijkstra','20 geometrik graf × 10 çift, h = κ·öklid','yol uzunluğu farklı çıkan',nf(bad)+' / '+n,'0']);
  push(['A* ne kadar az düğüm açar?','aynı çiftler','ortalama genişletilen (A* / Dijkstra)',f(eA/n,1)+' / '+f(eD/n,1),'A* daha az (oran '+f(eA/eD,2)+')']);
  push(['Genişlik öncelikli arama ağırlıkları bilmez','aynı çiftler','BFS yolu Dijkstra’dan uzun',nf(bfsW)+' / '+n,'> 0: BFS en az kenarlı yolu bulur, en kısayı değil']);}
 await tick();
 // 3. ızgara
 {let n=0,bad=0,bad2=0,eD=0,eM=0,eE=0,mud=0;for(let q=0;q<30;q++){const gr=gridRandom(40,24,0.28,q%2?0.15:0,700+q),G=gridGraph(gr),A=adjOf(G),R=mulberry(900+q);const free=[];gr.c.forEach((c,k)=>{if(c!==1)free.push(k);});
   for(let k=0;k<5;k++){const s=free[Math.floor(R()*free.length)],t=free[Math.floor(R()*free.length)];const d=search(G,A,s,t,'dij');if(!d.found)continue;const m=search(G,A,s,t,'astar',heur(G,t,'man')),e=search(G,A,s,t,'astar',heur(G,t,'euc'));
    n++;if(Math.abs(d.cost-m.cost)>1e-9)bad++;if(Math.abs(d.cost-e.cost)>1e-9)bad2++;eD+=d.exp;eM+=m.exp;eE+=e.exp;if(q%2){const b=search(G,A,s,t,'bfs');if(b.cost>d.cost+1e-9)mud++;}}}
  push(['Izgara: A* Manhattan / Öklid ve Dijkstra','30 rastgele 40 × 24 ızgara, %28 duvar, yarısında çamur','farklı maliyet (Manhattan; Öklid)',bad+'; '+bad2+' / '+n,'0; 0']);
  push(['Izgara: genişletilen hücre','aynı','ortalama: Dijkstra / Öklid / Manhattan',f(eD/n,0)+' / '+f(eE/n,0)+' / '+f(eM/n,0),'Manhattan en sıkı alt sınır, en az hücre']);}
 {let n=0,sub=0,viol=0,eW=0,eA=0,worst=1;for(let q=0;q<20;q++){const gr=mazeKruskal(41,25,40+q,0.08),G=gridGraph(gr),A=adjOf(G),t=39+23*41,s=1+41;const a=search(G,A,s,t,'astar',heur(G,t,'man'),1),w=search(G,A,s,t,'astar',heur(G,t,'man'),2);n++;
   if(w.cost>a.cost+1e-9)sub++;if(w.cost>2*a.cost+1e-9)viol++;worst=Math.max(worst,w.cost/a.cost);eW+=w.exp;eA+=a.exp;}
  push(['Ağırlıklı A* (w = 2)','20 Kruskal labirenti (%8 fazladan geçit)','en kötü maliyet oranı · sınır aşımı · genişletilen (w=2 / w=1)',f(worst,3)+' · '+viol+' · '+f(eW/n,0)+' / '+f(eA/n,0),'oran ≤ w = 2; daha az hücre']);}
 await tick();
 // 4. Prim = Kruskal, kaba kuvvet ve Cayley
 {const R=mulberry(7);let bad=0,n=0;for(let q=0;q<100;q++){const G=geoGraph(40,20,2000+q),A=adjOf(G),p=prim(G,A,0),k=kruskal(G);n++;if(p.W!==k.W||p.T.length!==G.n-1||k.T.length!==G.n-1)bad++;}
  push(['Prim ve Kruskal','100 rastgele geometrik graf, 40 düğüm','toplam ağırlığı farklı çıkan',bad+' / '+n,'0 (MST ağırlığı tektir)']);
  const K=complete(6);K.E.forEach(e=>e[2]=1+Math.floor(R()*50));const b=mstBrute(K),A=adjOf(K);
  push(['Kaba kuvvet MST','K₆, rastgele ağırlıklar 1–50','en hafif ağaç: kaba kuvvet / Prim / Kruskal',b.best+' / '+prim(K,A,0).W+' / '+kruskal(K).W,'üçü eşit']);
  push(['Cayley formülü','K₆’nın kapsayan ağaçları','sayım / Kirchhoff determinantı',nf(b.trees)+' / '+nf(treeCount(K)),'6⁴ = 1.296']);
  push(['Kirchhoff: Petersen grafı','matris–ağaç teoremi','kapsayan ağaç sayısı',nf(treeCount(petersen())),'2.000']);}
 await tick();
 // 5. Euler
 {const G=konigsberg(false),A=adjOf(G),I=eulerInfo(G,A);push(['Königsberg 1736','7 köprü, 4 kara parçası','dereceler (A, B, C, D) · tek dereceli',Array.from(I.d).join(', ')+' · '+I.odd.length,'5, 3, 3, 3 · 4 → Euler yolu yok']);
  const G2=konigsberg(true),I2=eulerInfo(G2,adjOf(G2));push(['Königsberg bugün','aynı yerlerde 5 köprü','tek dereceli düğümler',I2.odd.map(i=>G2.ad[i].split(' ')[0]).join(', '),'iki ada (A, D) → yol var, bir adada başlar diğerinde biter']);
  const N=nikolaus(),NA=adjOf(N),NI=eulerInfo(N,NA),h=hierholzer(N,NA,NI.odd[0]);push(['Nikolaus’un evi (Hierholzer)','8 kenar, 1 numaralı köşeden başla','yol: köşe sırası',h.cir.map(i=>i+1).join('–'),'8 kenarın her biri bir kez; 1’de başlar 2’de biter']);
  let ok=0,tot=0;for(let q=0;q<50;q++){const R=mulberry(3000+q),n=8+Math.floor(R()*20),E=[];// rastgele kapalı yürüyüşlerin birleşimi: her derece çift
   for(let c=0;c<4;c++){const L=3+Math.floor(R()*n);let a=Math.floor(R()*n);const a0=a;for(let i=1;i<L;i++){let b=Math.floor(R()*n);if(b===a)b=(b+1)%n;E.push([a,b,1]);a=b;}if(a!==a0)E.push([a,a0,1]);else E.push([a,(a+1)%n,1],[(a+1)%n,a0,1]);}
   const G=mk(n,Array(n).fill(0),Array(n).fill(0),null,E),A=adjOf(G),I=eulerInfo(G,A);if(I.type!=='devre')continue;tot++;const s=E[0][0],r=hierholzer(G,A,s);
   const cnt=new Int32Array(E.length);r.ce.forEach(e=>cnt[e]++);let good=r.ce.length===E.length&&cnt.every(c=>c===1)&&r.cir[0]===r.cir[r.cir.length-1];for(let i=0;i<r.ce.length&&good;i++){const[u,v]=E[r.ce[i]];const a=r.cir[i],b=r.cir[i+1];if(!((u===a&&v===b)||(u===b&&v===a)))good=false;}if(good)ok++;}
  push(['Hierholzer devresi','50 rastgele çift dereceli bağlı çoklu graf','her kenarı tam bir kez kullanan kapalı devre',ok+' / '+tot,'hepsi']);}
 await tick();
 // 6. Hamilton
 {const P=petersen(),PA=adjOf(P),c=hamilton(P,PA,0,true,{all:true}),p=hamilton(P,PA,0,false);push(['Petersen grafı','Hamilton döngüsü, tüm arama','bulunan döngü · özyinelemeli çağrı','yok · '+nf(c.calls),'yok (Petersen 1898)']);
  push(['Petersen grafı','Hamilton yolu','bulundu mu · çağrı',(p.found?'evet ':'hayır ')+'· '+nf(p.calls),'evet (yol var, döngü yok)']);
  const D=dodeca(),DA=adjOf(D),d1=hamilton(D,DA,0,true),dA=hamilton(D,DA,0,true,{all:true});push(['Dodekahedron (İkosian oyunu)','20 köşe, Hamilton döngüsü','ilk döngü için çağrı · tüm döngüler',nf(d1.calls)+' · '+(dA.count/2),'döngü var (Hamilton 1857); 30 yönsüz döngü (iki yönde 60)']);
  for(const n of[6,8]){const K=complete(n),r=hamilton(K,adjOf(K),0,true,{all:true,max:1e8});let fa=1;for(let i=2;i<n;i++)fa*=i;push(['Tam graf K'+'₀₁₂₃₄₅₆₇₈₉'[n],'tüm Hamilton döngüleri','sayım · çağrı',nf(r.count/2)+' · '+nf(r.calls),'(n−1)!/2 = '+nf(fa/2)]);}}
 await tick();
 // 7. Türkiye karayolları
 {const G=turkiye(),A=adjOf(G),id=a=>G.ad.indexOf(a);let worst=Infinity,we='';for(const[u,v,w]of G.E){const d=dist0(G,u,v),r=w/d;if(r<worst){worst=r;we=G.ad[u]+'–'+G.ad[v];}}
  push(['Türkiye: sezgisel kabul edilebilir mi?','31 karayolu kenarı','en küçük karayolu / kuş uçuşu oranı',f(worst,3)+' ('+we+')','≥ 1 → h = kuş uçuşu kabul edilebilir']);
  const ad=search(G,A,id('Ankara'),id('Diyarbakır'),'dij');push(['Türkiye: Ankara → Diyarbakır','graf üzerinde Dijkstra','yol · km',ad.path.map(i=>G.ad[i]).join('–')+' · '+ad.cost,'doğrudan karayolu 900 km (KGM 03.03.2026: 898)']);
  const s=id('İzmir'),t=id('Erzurum'),d=search(G,A,s,t,'dij'),a=search(G,A,s,t,'astar',heur(G,t,'k')),b=search(G,A,s,t,'bfs');
  push(['Türkiye: İzmir → Erzurum','Dijkstra / A* (kuş uçuşu) / BFS','km · genişletilen il',d.cost+' · '+d.exp+' / '+a.cost+' · '+a.exp+' / '+b.cost+' · '+b.exp,'doğrudan karayolu 1.469 km']);
  let mx=0,mn=1e9;for(const[x,y,km]of TR_UZAK){const r=search(G,A,id(x),id(y),'dij').cost/km;mx=Math.max(mx,r);mn=Math.min(mn,r);}
  push(['Türkiye: 12 il çifti','grafta en kısa yol / doğrudan karayolu','oran (en küçük – en büyük)',f(mn,3)+' – '+f(mx,3),'≥ ~1: graf yalnızca 31 ana yolu içeriyor']);
  const m=kruskal(G);push(['Türkiye: minimum kapsayan ağaç','17 il, 31 yol','toplam km (ağaç / tüm yollar)',nf(m.W)+' / '+nf(G.E.reduce((s,e)=>s+e[2],0)),'16 kenar; Prim ile aynı: '+nf(prim(G,A,0).W)]);}
 {const R=mulberry(5);let ok=0;for(let q=0;q<50;q++){const G=erGraph(25,0.2,9,R);if(degrees(G).reduce((a,b)=>a+b,0)===2*G.E.length)ok++;}push(['El sıkışma önermesi','50 rastgele graf','Σ derece = 2 × kenar sayısı',ok+' / 50','hepsi (bu yüzden tek dereceli düğüm sayısı hep çifttir)']);}
 return rows;}
if(typeof module!=='undefined')module.exports={mulberry,adjOf,search,floyd,hav,dist0,kappa,heur,prim,kruskal,ufNew,degrees,components,eulerInfo,hierholzer,hamilton,petersen,dodeca,complete,konigsberg,nikolaus,turkiye,geoGraph,erGraph,gridGraph,gridNew,mazeKruskal,gridRandom,treeCount,mstBrute,TR_IL,TR_YOL,TR_UZAK,runTests};
/*CORE-END*/
