/*CORE-START*/
// ---------- Bilim Lab 50 · Sıralama ve arama algoritmaları: çekirdek ----------
// İzleyici: algoritmalar diziye yalnız bu nesne üzerinden dokunur. Her karşılaştırma, takas ve yazma sayılır;
// rec açıksa olaylar kaydedilir (op, a, b, c): 0 karşılaştırma (i, j; −1 = eldeki değer), 1 takas (i, j),
// 2 yazma (i, yeni değer, elemanın kimliği), 3 etkin aralık (lo, hi), 4 pivot (i), 5 yerine oturdu (lo, hi), 6 kova/basamak geçişi (geçiş no)
// ids: her elemanın başlangıçtaki sırası; kararlılık bununla denetlenir.
class Tracer{constructor(a,rec,seed){this.a=Array.from(a);this.n=a.length;this.id=this.a.map((_,i)=>i);this.c=0;this.s=0;this.w=0;this.r=0;this.rec=!!rec;this.ev=rec?[]:null;this.rng=mulberry(seed||12345);}
 E(o,a,b,c){if(this.rec)this.ev.push(o,a,b,c||0);}
 lt(i,j){this.c++;this.r+=2;this.E(0,i,j);return this.a[i]<this.a[j];}
 le(i,j){this.c++;this.r+=2;this.E(0,i,j);return this.a[i]<=this.a[j];}
 // dizideki i. eleman ile eldeki v değerinin karşılaştırılması (i < v ?)
 ltv(i,v){this.c++;this.r++;this.E(0,i,-1);return this.a[i]<v;}
 gtv(i,v){this.c++;this.r++;this.E(0,i,-1);return this.a[i]>v;}
 // iki ayrı (yardımcı dizideki) değerin karşılaştırılması; görsel için ana dizideki yerleri i, j
 cv(x,y,i,j){this.c++;this.E(0,i,j);return x<y;}
 cve(x,y,i,j){this.c++;this.E(0,i,j);return x<=y;}
 get(i){this.r++;return this.a[i];}
 swap(i,j){if(i===j)return;this.s++;this.w+=2;this.r+=2;this.E(1,i,j);const t=this.a[i];this.a[i]=this.a[j];this.a[j]=t;const u=this.id[i];this.id[i]=this.id[j];this.id[j]=u;}
 set(i,v,id){this.w++;this.E(2,i,v,id==null?-1:id);this.a[i]=v;if(id!=null)this.id[i]=id;}
 range(lo,hi){this.E(3,lo,hi);}piv(i){this.E(4,i,0);}fin(lo,hi){this.E(5,lo,hi==null?lo:hi);}pass(k){this.E(6,k,0);}}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---------- sıralama algoritmaları ----------
const SORT={};
SORT.bubble=T=>{const n=T.n;for(let e=n-1;e>0;e--){let sw=false;T.range(0,e);for(let j=0;j<e;j++){if(T.lt(j+1,j)){T.swap(j,j+1);sw=true;}}T.fin(e);if(!sw){T.fin(0,e-1);return;}}T.fin(0);};
SORT.cocktail=T=>{let lo=0,hi=T.n-1;while(lo<hi){let sw=false;T.range(lo,hi);for(let j=lo;j<hi;j++)if(T.lt(j+1,j)){T.swap(j,j+1);sw=true;}T.fin(hi);hi--;if(!sw)break;sw=false;for(let j=hi;j>lo;j--)if(T.lt(j,j-1)){T.swap(j,j-1);sw=true;}T.fin(lo);lo++;if(!sw)break;}T.fin(0,T.n-1);};
SORT.comb=T=>{const n=T.n;let gap=n,sw=true;while(gap>1||sw){gap=Math.max(1,Math.floor(gap/1.3));sw=false;T.pass(gap);for(let i=0;i+gap<n;i++)if(T.lt(i+gap,i)){T.swap(i,i+gap);sw=true;}}T.fin(0,n-1);};
SORT.selection=T=>{const n=T.n;for(let i=0;i<n-1;i++){let m=i;T.range(i,n-1);for(let j=i+1;j<n;j++)if(T.lt(j,m))m=j;T.swap(i,m);T.fin(i);}T.fin(0,n-1);};
SORT.insertion=T=>{const n=T.n;for(let i=1;i<n;i++){const v=T.get(i),id=T.id[i];T.range(0,i);let j=i-1;while(j>=0&&T.gtv(j,v)){T.set(j+1,T.get(j),T.id[j]);j--;}T.set(j+1,v,id);}T.fin(0,n-1);};
// Shell: Ciura (2001) aralıkları, sonra ×2,25
function ciura(n){const g=[1,4,10,23,57,132,301,701,1750];while(g[g.length-1]*2.25<n)g.push(Math.floor(g[g.length-1]*2.25));return g.filter(x=>x<n).reverse();}
SORT.shell=T=>{const n=T.n;for(const gap of ciura(n)){T.pass(gap);for(let i=gap;i<n;i++){const v=T.get(i),id=T.id[i];let j=i;while(j>=gap&&T.gtv(j-gap,v)){T.set(j,T.get(j-gap),T.id[j-gap]);j-=gap;}T.set(j,v,id);}}T.fin(0,n-1);};
// Birleştirmeli (yukarıdan aşağı); yardımcı dizi n eleman
SORT.merge=T=>{const n=T.n,aux=new Array(n),ai=new Array(n);
 const ms=(lo,hi)=>{if(hi<=lo)return;const mid=(lo+hi)>>1;ms(lo,mid);ms(mid+1,hi);T.range(lo,hi);
  for(let k=lo;k<=hi;k++){aux[k]=T.get(k);ai[k]=T.id[k];}let i=lo,j=mid+1;
  for(let k=lo;k<=hi;k++){if(i>mid){T.set(k,aux[j],ai[j]);j++;}else if(j>hi){T.set(k,aux[i],ai[i]);i++;}else if(T.cv(aux[j],aux[i],j,i)){T.set(k,aux[j],ai[j]);j++;}else{T.set(k,aux[i],ai[i]);i++;}}
  if(lo===0&&hi===n-1)T.fin(0,n-1);};ms(0,n-1);};
// Hızlı sıralama (Lomuto bölmesi). pivot: 'son' | 'rastgele' | 'ortanca3'
function quickWith(pv){return T=>{const st=[[0,T.n-1]];while(st.length){const[lo,hi]=st.pop();if(lo>=hi){if(lo===hi)T.fin(lo);continue;}T.range(lo,hi);
  let p=hi;if(pv==='rastgele')p=lo+Math.floor(T.rng()*(hi-lo+1));else if(pv==='ortanca3'&&hi-lo>=2){const m=(lo+hi)>>1;const a=lo,b=m,c=hi;// üçünün ortancası
   if(T.lt(b,a)){if(T.lt(c,b))p=b;else if(T.lt(c,a))p=c;else p=a;}else{if(T.lt(c,a))p=a;else if(T.lt(c,b))p=c;else p=b;}}
  T.swap(p,hi);T.piv(hi);let i=lo;for(let j=lo;j<hi;j++)if(T.lt(j,hi)){T.swap(i,j);i++;}T.swap(i,hi);T.fin(i);
  // küçük parçayı önce: yığın derinliği O(log n)
  if(i-lo<hi-i){st.push([i+1,hi]);st.push([lo,i-1]);}else{st.push([lo,i-1]);st.push([i+1,hi]);}}};}
SORT.quick=quickWith('rastgele');
// Üç yollu hızlı sıralama (Dijkstra): eşit anahtarlar ortada toplanır
SORT.quick3=T=>{const st=[[0,T.n-1]];while(st.length){const[lo,hi]=st.pop();if(lo>=hi){if(lo===hi)T.fin(lo);continue;}T.range(lo,hi);const p=lo+Math.floor(T.rng()*(hi-lo+1));T.swap(lo,p);T.piv(lo);const v=T.get(lo);
  let lt=lo,gt=hi,i=lo+1;while(i<=gt){if(T.ltv(i,v)){T.swap(lt,i);lt++;i++;}else if(T.gtv(i,v)){T.swap(i,gt);gt--;}else i++;}T.fin(lt,gt);st.push([gt+1,hi]);st.push([lo,lt-1]);}};
// Yığın sıralaması (Williams 1964; yığın kurma Floyd 1964)
SORT.heap=T=>{const n=T.n;const sift=(i,m)=>{for(;;){let c=2*i+1;if(c>=m)return;if(c+1<m&&T.lt(c,c+1))c++;if(!T.lt(i,c))return;T.swap(i,c);i=c;}};
 T.range(0,n-1);for(let i=(n>>1)-1;i>=0;i--)sift(i,n);for(let e=n-1;e>0;e--){T.swap(0,e);T.fin(e);T.range(0,e-1);sift(0,e);}T.fin(0);};
// Sayma sıralaması: karşılaştırma yok. Değerler 0…K tamsayı. Kararlı (sondan geriye yerleştirme)
SORT.counting=T=>{const n=T.n;let K=0;const v=new Array(n),id=new Array(n);for(let i=0;i<n;i++){v[i]=T.get(i);id[i]=T.id[i];if(v[i]>K)K=v[i];}
 const cnt=new Array(K+2).fill(0);for(let i=0;i<n;i++)cnt[v[i]]++;for(let k=1;k<=K+1;k++)cnt[k]+=cnt[k-1];T.pass(1);
 const out=new Array(n),oid=new Array(n);for(let i=n-1;i>=0;i--){const p=--cnt[v[i]];out[p]=v[i];oid[p]=id[i];}for(let k=0;k<n;k++)T.set(k,out[k],oid[k]);T.fin(0,n-1);};
// Taban sıralaması (LSD), taban B (varsayılan 10): her basamak için kararlı sayma
function radixWith(B){return T=>{const n=T.n;let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,T.a[i]);let ex=1,pass=0;
 while(Math.floor(mx/ex)>0||ex===1){pass++;T.pass(pass);const v=new Array(n),id=new Array(n);for(let i=0;i<n;i++){v[i]=T.get(i);id[i]=T.id[i];}const cnt=new Array(B+1).fill(0);
  for(let i=0;i<n;i++)cnt[Math.floor(v[i]/ex)%B]++;for(let k=1;k<=B;k++)cnt[k]+=cnt[k-1];const out=new Array(n),oid=new Array(n);
  for(let i=n-1;i>=0;i--){const d=Math.floor(v[i]/ex)%B,p=--cnt[d];out[p]=v[i];oid[p]=id[i];}for(let k=0;k<n;k++)T.set(k,out[k],oid[k]);ex*=B;if(ex>mx)break;}T.fin(0,n-1);};}
SORT.radix=radixWith(10);
// Timsort (basitleştirilmiş): doğal koşuları bul (azalanı ters çevir), en az minrun'a ikili eklemeyle uzat, komşu koşuları kararlı birleştir.
// Gerçek Timsort'taki dörtnala (galloping) kip ve yığın kuralları yok.
function minrun(n){let r=0;while(n>=64){r|=n&1;n>>=1;}return n+r;}
SORT.tim=T=>{const n=T.n,mr=minrun(n),runs=[];let i=0;
 while(i<n){let j=i+1;if(j<n){if(T.lt(j,j-1)){while(j+1<n&&T.lt(j+1,j))j++;for(let a=i,b=j;a<b;a++,b--)T.swap(a,b);}else{while(j+1<n&&!T.lt(j+1,j))j++;}}else j=i;
  let end=Math.min(n-1,Math.max(j,i+mr-1));T.range(i,end);
  for(let k=j+1;k<=end;k++){const v=T.get(k),id=T.id[k];let lo=i,hi=k;while(lo<hi){const m=(lo+hi)>>1;if(T.gtv(m,v))hi=m;else lo=m+1;}for(let t=k;t>lo;t--)T.set(t,T.get(t-1),T.id[t-1]);T.set(lo,v,id);}
  runs.push([i,end]);i=end+1;}
 const aux=new Array(n),ai=new Array(n);
 while(runs.length>1){const nr=[];for(let r=0;r+1<runs.length;r+=2){const[lo,mid]=runs[r],[,hi]=runs[r+1];T.range(lo,hi);for(let k=lo;k<=hi;k++){aux[k]=T.get(k);ai[k]=T.id[k];}
   let a=lo,b=mid+1;for(let k=lo;k<=hi;k++){if(a>mid){T.set(k,aux[b],ai[b]);b++;}else if(b>hi){T.set(k,aux[a],ai[a]);a++;}else if(T.cv(aux[b],aux[a],b,a)){T.set(k,aux[b],ai[b]);b++;}else{T.set(k,aux[a],ai[a]);a++;}}nr.push([lo,hi]);}
  if(runs.length%2)nr.push(runs[runs.length-1]);runs.length=0;runs.push(...nr);}T.fin(0,n-1);};
// ---------- katalog ----------
// k: kısa ad; b/o/w: en iyi/ortalama/en kötü; m: ek bellek; st: kararlı; ip: yerinde; cmp: karşılaştırmalı mı
const ALG={bubble:{ad:'Kabarcık',b:'n',o:'n²',w:'n²',m:'1',st:1,ip:1,cmp:1,yil:'1956 (ad: Iverson 1962)',fn:SORT.bubble,q:1},
 cocktail:{ad:'Kokteyl',b:'n',o:'n²',w:'n²',m:'1',st:1,ip:1,cmp:1,yil:'1960’lar',fn:SORT.cocktail,q:1},
 comb:{ad:'Tarak',b:'n log n',o:'n²/2ᵖ',w:'n²',m:'1',st:0,ip:1,cmp:1,yil:'1980 (Dobosiewicz)',fn:SORT.comb},
 selection:{ad:'Seçmeli',b:'n²',o:'n²',w:'n²',m:'1',st:0,ip:1,cmp:1,yil:'1950’ler',fn:SORT.selection,q:1},
 insertion:{ad:'Eklemeli',b:'n',o:'n²',w:'n²',m:'1',st:1,ip:1,cmp:1,yil:'1946 (Mauchly)',fn:SORT.insertion,q:1},
 shell:{ad:'Shell',b:'n log n',o:'≈ n^1,25',w:'bilinmiyor',m:'1',st:0,ip:1,cmp:1,yil:'1959 (Shell); aralıklar Ciura 2001',fn:SORT.shell},
 merge:{ad:'Birleştirmeli',b:'n log n',o:'n log n',w:'n log n',m:'n',st:1,ip:0,cmp:1,yil:'1945 (von Neumann)',fn:SORT.merge},
 quick:{ad:'Hızlı',b:'n log n',o:'n log n',w:'n²',m:'log n',st:0,ip:1,cmp:1,yil:'1959–61 (Hoare)',fn:SORT.quick},
 quick3:{ad:'Hızlı (3 yollu)',b:'n',o:'n log n',w:'n²',m:'log n',st:0,ip:1,cmp:1,yil:'1976 (Dijkstra)',fn:SORT.quick3},
 heap:{ad:'Yığın',b:'n log n',o:'n log n',w:'n log n',m:'1',st:0,ip:1,cmp:1,yil:'1964 (Williams, Floyd)',fn:SORT.heap},
 counting:{ad:'Sayma',b:'n + k',o:'n + k',w:'n + k',m:'n + k',st:1,ip:0,cmp:0,yil:'1954 (Seward)',fn:SORT.counting},
 radix:{ad:'Taban (LSD)',b:'d(n + b)',o:'d(n + b)',w:'d(n + b)',m:'n + b',st:1,ip:0,cmp:0,yil:'1890’lar–1901 (Hollerith kart sıralayıcıları)',fn:SORT.radix},
 tim:{ad:'Timsort (yalın)',b:'n',o:'n log n',w:'n log n',m:'n',st:1,ip:0,cmp:1,yil:'2002 (Peters)',fn:SORT.tim}};
function run(key,a,rec,seed,opt){const T=new Tracer(a,rec,seed);const f=opt&&opt.pivot&&key==='quick'?quickWith(opt.pivot):opt&&opt.base&&key==='radix'?radixWith(opt.base):ALG[key].fn;f(T);return T;}
// ---------- girdi dizileri ----------
const INPUTS={rastgele:'Rastgele',azsirali:'Neredeyse sıralı',ters:'Ters sıralı',sirali:'Sıralı',azdeger:'Az farklı değer',dag:'Dağ (önce artan, sonra azalan)',testere:'Testere dişi',gauss:'Çan eğrisi (tekrarlı)',kume:'Kümeler'};
function makeInput(kind,n,seed){const r=mulberry(seed||7),a=[];const shuffle=x=>{for(let i=x.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
 if(kind==='sirali')for(let i=1;i<=n;i++)a.push(i);
 else if(kind==='ters')for(let i=n;i>=1;i--)a.push(i);
 else if(kind==='azsirali'){for(let i=1;i<=n;i++)a.push(i);for(let k=0;k<Math.max(1,Math.round(n*0.05));k++){const i=Math.floor(r()*n),j=Math.min(n-1,Math.max(0,i+Math.floor(r()*7)-3));[a[i],a[j]]=[a[j],a[i]];}}
 else if(kind==='azdeger'){for(let i=0;i<n;i++)a.push(Math.max(1,Math.round(n*(1+Math.floor(r()*4))/4)));}
 else if(kind==='dag'){for(let i=0;i<n;i++)a.push(i<n/2?2*i+1:2*(n-i));}
 else if(kind==='testere'){const t=Math.max(2,Math.round(n/5));for(let i=0;i<n;i++)a.push(1+Math.round((i%t)/(t-1)*(n-1)));}
 else if(kind==='gauss'){for(let i=0;i<n;i++){let s=0;for(let k=0;k<6;k++)s+=r();a.push(Math.max(1,Math.min(n,Math.round(n/2+(s-3)*n/5))));}}
 else if(kind==='kume'){const k=4;for(let i=0;i<n;i++){const c=Math.floor(r()*k);a.push(Math.max(1,Math.min(n,Math.round((c+0.5)*n/k+(r()-0.5)*n/(3*k)))));}}
 else{for(let i=1;i<=n;i++)a.push(i);shuffle(a);}
 return a;}
// ters çift (inversion) sayısı, O(n log n)
function inversions(a){const b=Array.from(a),tmp=new Array(b.length);let c=0;const ms=(lo,hi)=>{if(hi-lo<1)return;const m=(lo+hi)>>1;ms(lo,m);ms(m+1,hi);let i=lo,j=m+1,k=lo;while(i<=m&&j<=hi){if(b[j]<b[i]){c+=m-i+1;tmp[k++]=b[j++];}else tmp[k++]=b[i++];}while(i<=m)tmp[k++]=b[i++];while(j<=hi)tmp[k++]=b[j++];for(let t=lo;t<=hi;t++)b[t]=tmp[t];};ms(0,b.length-1);return c;}
function isSorted(a){for(let i=1;i<a.length;i++)if(a[i]<a[i-1])return false;return true;}
// kararlılık: eşit değerlerin başlangıç sıraları (id) artan kalmalı
function isStable(T){for(let i=1;i<T.n;i++)if(T.a[i]===T.a[i-1]&&T.id[i]<T.id[i-1])return false;return true;}
// log₂(n!) (karşılaştırmalı sıralamanın alt sınırı)
function lgamma(x){const g=7,c=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,-176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];if(x<0.5)return Math.log(Math.PI/Math.sin(Math.PI*x))-lgamma(1-x);x-=1;let a=c[0];const t=x+g+0.5;for(let i=1;i<9;i++)a+=c[i]/(x+i);return 0.5*Math.log(2*Math.PI)+(x+0.5)*Math.log(t)-t+Math.log(a);}
const log2fact=n=>lgamma(n+1)/Math.LN2;
const harm=n=>{let h=0;for(let k=1;k<=n;k++)h+=1/k;return h;};
// en kötü durumda birleştirmeli sıralamanın karşılaştırma sayısı: n⌈lg n⌉ − 2^⌈lg n⌉ + 1
const mergeWorst=n=>{const k=Math.ceil(Math.log2(n));return n*k-2**k+1;};
// ---------- arama ----------
// her biri: (sıralı dizi a, hedef x) -> {i: bulunan indis ya da −1, probes: [yoklanan indisler]}
const SEARCH={
 linear:{ad:'Doğrusal',o:'n',fn:(a,x)=>{const p=[];for(let i=0;i<a.length;i++){p.push(i);if(a[i]===x)return{i,probes:p};if(a[i]>x)break;}return{i:-1,probes:p};}},
 binary:{ad:'İkili',o:'log n',fn:(a,x)=>{const p=[];let lo=0,hi=a.length-1;while(lo<=hi){const m=lo+((hi-lo)>>1);p.push(m);if(a[m]===x)return{i:m,probes:p};if(a[m]<x)lo=m+1;else hi=m-1;}return{i:-1,probes:p};}},
 jump:{ad:'Sıçramalı (√n)',o:'√n',fn:(a,x)=>{const p=[],n=a.length,s=Math.max(1,Math.floor(Math.sqrt(n)));let prev=0,k=Math.min(s,n)-1;while(k<n){p.push(k);if(a[k]>=x)break;prev=k+1;k+=s;}const end=Math.min(k,n-1);for(let i=prev;i<=end;i++){p.push(i);if(a[i]===x)return{i,probes:p};if(a[i]>x)break;}return{i:-1,probes:p};}},
 interp:{ad:'Ara değerleme',o:'log log n (düzgün)',fn:(a,x)=>{const p=[];let lo=0,hi=a.length-1;while(lo<=hi&&x>=a[lo]&&x<=a[hi]){let m=a[hi]===a[lo]?lo:lo+Math.floor((x-a[lo])*(hi-lo)/(a[hi]-a[lo]));p.push(m);if(a[m]===x)return{i:m,probes:p};if(a[m]<x)lo=m+1;else hi=m-1;}return{i:-1,probes:p};}},
 expo:{ad:'Üstel',o:'log i',fn:(a,x)=>{const p=[],n=a.length;if(!n)return{i:-1,probes:p};p.push(0);if(a[0]===x)return{i:0,probes:p};let b=1;while(b<n){p.push(b);if(a[b]>=x)break;b*=2;}let lo=b>>1,hi=Math.min(b,n-1);while(lo<=hi){const m=lo+((hi-lo)>>1);if(p[p.length-1]!==m)p.push(m);if(a[m]===x)return{i:m,probes:p};if(a[m]<x)lo=m+1;else hi=m-1;}return{i:-1,probes:p};}}};
function sortedData(kind,n,seed){const r=mulberry(seed||3),a=[];if(kind==='ussel'){for(let i=0;i<n;i++)a.push(Math.round(Math.exp(i/n*Math.log(n*100))));for(let i=1;i<n;i++)if(a[i]<=a[i-1])a[i]=a[i-1]+1;return a;}
 if(kind==='duzgun')for(let i=0;i<n;i++)a.push(3*i+1+Math.floor(r()*3));else{let v=0;for(let i=0;i<n;i++){v+=1+Math.floor(r()*5);a.push(v);}}return a;}
function avgProbes(key,a,samples,seed){const r=mulberry(seed||9);let s=0,mx=0;const n=a.length,K=Math.min(samples||n,n);for(let t=0;t<K;t++){const i=K===n?t:Math.floor(r()*n),pr=SEARCH[key].fn(a,a[i]).probes.length;s+=pr;if(pr>mx)mx=pr;}return{avg:s/K,max:mx};}
// ---------- testler ----------
function fitSlope(xs,ys){const n=xs.length;let sx=0,sy=0,sxx=0,sxy=0;for(let i=0;i<n;i++){sx+=xs[i];sy+=ys[i];sxx+=xs[i]*xs[i];sxy+=xs[i]*ys[i];}return(n*sxy-sx*sy)/(n*sxx-sx*sx);}
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const ok=b=>b?'geçti':'KALDI',th=v=>String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g,'.');
 {let bad=0,tot=0;for(const k in ALG)for(const kind of['rastgele','azdeger','ters','sirali','gauss'])for(const n of[0,1,2,3,7,31,100]){for(let s=1;s<=3;s++){const a=makeInput(kind,n,s*13+n),T=run(k,a,false,s);tot++;const sa=Array.from(a).sort((x,y)=>x-y);if(!isSorted(T.a)||T.a.join()!==sa.join())bad++;}}
  push(['Doğruluk','13 algoritma × 5 girdi türü × 7 boy × 3 tohum','hatalı sıralama',bad+' / '+th(tot),'0 (hepsi sıralı ve aynı elemanlar)',ok(bad===0)]);}
 await tick();
 {const want={bubble:1,cocktail:1,insertion:1,merge:1,counting:1,radix:1,tim:1};const res=[];let good=true;for(const k in ALG){let st=true;for(let s=1;s<=20&&st;s++){const T=run(k,makeInput('azdeger',60,s),false,s);if(!isStable(T))st=false;}res.push(st);if(!!want[k]!==st)good=false;}
  push(['Kararlılık','az farklı değerli 60 eleman, 20 tohum','eşitlerin sırasını koruyanlar',Object.keys(ALG).filter((k,i)=>res[i]).map(k=>ALG[k].ad).join(', '),'kabarcık, kokteyl, eklemeli, birleştirmeli, sayma, taban, Timsort',ok(good)]);}
 {const n=200,T=run('bubble',makeInput('ters',n),false),T2=run('insertion',makeInput('ters',n),false),T3=run('selection',makeInput('rastgele',n,4),false);
  push(['Kabarcık, ters sıralı','n = 200','karşılaştırma',th(T.c),th(n*(n-1)/2)+' = n(n − 1)/2',ok(T.c===n*(n-1)/2)]);
  push(['Eklemeli, ters sıralı','n = 200','karşılaştırma',th(T2.c),th(n*(n-1)/2),ok(T2.c===n*(n-1)/2)]);
  const T4=run('insertion',makeInput('sirali',n),false);push(['Eklemeli, sıralı','n = 200','karşılaştırma',th(T4.c),'199 = n − 1 (en iyi durum)',ok(T4.c===n-1)]);
  push(['Seçmeli, rastgele','n = 200','karşılaştırma',th(T3.c),th(n*(n-1)/2)+' (girdiden bağımsız)',ok(T3.c===n*(n-1)/2)]);}
 {const a=makeInput('rastgele',500,21),inv=inversions(a),T=run('bubble',a,false),T2=run('insertion',a,false);const shifts=T2.w-(500-1);
  push(['Takas = ters çift','n = 500 rastgele, '+th(inv)+' ters çift','kabarcık takası; eklemeli kaydırması',th(T.s)+'; '+th(shifts),th(inv)+'; '+th(inv),ok(T.s===inv&&shifts===inv)]);}
 await tick();
 {const n=1000;let s=0;const K=200;for(let t=0;t<K;t++)s+=run('quick',makeInput('rastgele',n,100+t),false,500+t).c;const m=s/K,ex=2*(n+1)*harm(n)-4*n;
  push(['Hızlı, ortalama','n = 1000, rastgele pivot, 200 deneme','ortalama karşılaştırma',th(m),th(ex)+' = 2(n + 1)Hₙ − 4n',ok(Math.abs(m/ex-1)<0.02)]);}
 {const n=1000,T=run('merge',makeInput('rastgele',n,5),false),lb=log2fact(n),wc=mergeWorst(n);
  push(['Birleştirmeli','n = 1000 rastgele','karşılaştırma',th(T.c),'log₂ n! = '+th(lb)+' ile '+th(wc)+' arasında',ok(T.c>=lb&&T.c<=wc)]);
  const n2=1024,T2=run('merge',makeInput('rastgele',n2,8),false);push(['Birleştirmeli, en kötü sınır','n = 1024','karşılaştırma ≤ n⌈lg n⌉ − 2^⌈lg n⌉ + 1',th(T2.c),'≤ '+th(mergeWorst(n2)),ok(T2.c<=mergeWorst(n2))]);}
 await tick();
 {const n=1000,T=run('heap',makeInput('rastgele',n,6),false);push(['Yığın','n = 1000 rastgele','karşılaştırma / (n log₂ n)',f(T.c/(n*Math.log2(n)),3),'≈ 2 (kurma + her çekişte iki karşılaştırma)',ok(T.c/(n*Math.log2(n))>1.6&&T.c/(n*Math.log2(n))<2.1)]);}
 {const n=1000,Tl=run('quick',makeInput('sirali',n),false,1,{pivot:'son'}),Tm=run('quick',makeInput('sirali',n),false,1,{pivot:'ortanca3'});
  push(['Hızlı, sıralı girdi','n = 1000, pivot = son eleman','karşılaştırma',th(Tl.c),th(n*(n-1)/2)+' (en kötü durum, n²)',ok(Tl.c===n*(n-1)/2)]);
  push(['Üçün ortancası','aynı girdi, ortanca-3 pivotu','karşılaştırma',th(Tm.c),'≈ n log₂ n = '+th(n*Math.log2(n)),ok(Tm.c<1.5*n*Math.log2(n))]);}
 {const n=1000,Ta=run('quick',makeInput('azdeger',n,3),false,3),T3=run('quick3',makeInput('azdeger',n,3),false,3);
  push(['Tekrarlı anahtarlar','n = 1000, yalnız 4 farklı değer','Lomuto / 3 yollu karşılaştırma',th(Ta.c)+' / '+th(T3.c),'3 yollu çok daha az (eşitler bir kerede yerleşir)',ok(T3.c*5<Ta.c)]);}
 await tick();
 {const n=1000,T=run('tim',makeInput('sirali',n),false),T2=run('tim',makeInput('ters',n),false);push(['Timsort, hazır koşular','n = 1000, sıralı ve ters','karşılaştırma',th(T.c)+' ve '+th(T2.c),'999 ve 999 (tek koşu, n − 1)',ok(T.c===n-1&&T2.c===n-1)]);}
 {const n=1000,a=makeInput('rastgele',n,2),T=run('counting',a,false);push(['Sayma','n = 1000, k = 1000','karşılaştırma; yazma',th(T.c)+'; '+th(T.w),'0; 1.000 (karşılaştırma yapmaz)',ok(T.c===0&&T.w===n)]);
  const T2=run('radix',a,false);push(['Taban (10)','n = 1000, en çok 4 basamak','yazma',th(T2.w),'4.000 (basamak × n)',ok(T2.w===4*n)]);}
 await tick();
 {const ns=[128,256,512,1024,2048],sl=k=>{const xs=[],ys=[];for(const n of ns){let c=0;for(let s=0;s<3;s++)c+=run(k,makeInput('rastgele',n,s+1),false,s+1).c;xs.push(Math.log(n));ys.push(Math.log(c/3));}return fitSlope(xs,ys);};
  const si=sl('insertion'),sm=sl('merge'),ss=sl('shell'),th2=fitSlope(ns.map(Math.log),ns.map(n=>Math.log(n*Math.log2(n))));push(['Büyüme üssü','n = 128…2048, log–log eğim','eklemeli; birleştirmeli; Shell',f(si,2)+'; '+f(sm,2)+'; '+f(ss,2),'2; '+f(th2,2)+' (n log n eğrisinin aynı aralıktaki eğimi); 1,1–1,3',ok(Math.abs(si-2)<0.08&&Math.abs(sm-th2)<0.04&&ss>1.05&&ss<1.35)]);}
 await tick();
 {const a=sortedData('duzgun',1000),n=a.length;let mx=0;for(let i=0;i<n;i++)mx=Math.max(mx,SEARCH.binary.fn(a,a[i]).probes.length);const av=avgProbes('binary',a,n).avg;
  push(['İkili arama','n = 1000, bütün hedefler','en çok; ortalama yoklama',mx+'; '+f(av,2),'10 = ⌊log₂ n⌋ + 1; ≈ log₂ n − 1 = '+f(Math.log2(n)-1,2),ok(mx===Math.floor(Math.log2(n))+1&&Math.abs(av-(Math.log2(n)-1))<0.25)]);
  const ip=avgProbes('interp',a,n).avg,jp=avgProbes('jump',a,n).avg;push(['Ara değerleme ve sıçrama','aynı dizi (düzgün)','ortalama yoklama',f(ip,2)+' ve '+f(jp,1),'ikiliden az (log log n); ≈ √n = '+f(Math.sqrt(n),1),ok(ip<av&&jp>Math.sqrt(n)*0.6&&jp<Math.sqrt(n)*1.3)]);
  const b=sortedData('ussel',1000),ipb=avgProbes('interp',b,n).avg;push(['Ara değerlemenin zayıf yeri','n = 1000, üstel dağılmış değerler','ortalama yoklama',f(ipb,1),'ikiliden ('+f(avgProbes('binary',b,n).avg,1)+') çok fazla',ok(ipb>2*avgProbes('binary',b,n).avg)]);
  let miss=0;for(const x of[0,2,1e9])if(SEARCH.binary.fn(a,x).i!==-1)miss++;let bad=0;for(const k in SEARCH)for(let i=0;i<n;i+=37)if(a[SEARCH[k].fn(a,a[i]).i]!==a[i])bad++;
  push(['Arama doğruluğu','5 yöntem, 28 hedef ve 3 olmayan değer','hatalı sonuç',String(bad+miss),'0',ok(bad+miss===0)]);}
 push(['Alt sınır','n = 1000','log₂(n!) (Stirling’siz, lgamma)',th(log2fact(1000)),'8.530 (karşılaştırmalı her algoritmanın ortalamada aşamayacağı sınır)',ok(Math.abs(log2fact(1000)-8529.4)<1)]);
 return rows;}
if(typeof module!=='undefined')module.exports={Tracer,SORT,ALG,run,quickWith,radixWith,ciura,minrun,INPUTS,makeInput,inversions,isSorted,isStable,lgamma,log2fact,harm,mergeWorst,SEARCH,sortedData,avgProbes,fitSlope,mulberry,runTests};
/*CORE-END*/
