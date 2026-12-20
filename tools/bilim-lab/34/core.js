/*CORE-START*/
// ---------- Hayat benzeri kurallar ----------
function parseRule(s){const m=/^B([0-8]*)\/S([0-8]*)$/i.exec(s.trim());if(!m)return null;let b=0,sv=0;for(const c of m[1])b|=1<<+c;for(const c of m[2])sv|=1<<+c;return{b,s:sv,str:'B'+m[1]+'/S'+m[2]};}
// RLE çözücü: [[x,y],...] döndürür
function rle(str){const out=[];let x=0,y=0,n='';for(const ch of str.replace(/\s/g,'')){if(ch>='0'&&ch<='9'){n+=ch;continue;}const k=n?+n:1;n='';
 if(ch==='b'||ch==='.'){x+=k;}else if(ch==='o'||ch==='A'){for(let i=0;i<k;i++)out.push([x+i,y]);x+=k;}else if(ch==='$'){y+=k;x=0;}else if(ch==='!')break;}return out;}
const PAT={
 glider:{ad:'Planör',r:'bo$2bo$3o!'},
 lwss:{ad:'Hafif uzay gemisi',r:'bo2bo$o4b$o3bo$4o!'},
 gun:{ad:'Gosper planör tabancası',r:'24bo$22bobo$12b2o6b2o12b2o$11bo3bo4b2o12b2o$2o8bo5bo3b2o$2o8bo3bob2o4bobo$10bo5bo7bo$11bo3bo$12b2o!'},
 rpent:{ad:'R-pentomino',r:'b2o$2o$bo!'},
 diehard:{ad:'Diehard',r:'6bo$2o4b$bo3b3o!'},
 acorn:{ad:'Palamut (acorn)',r:'bo5b$3bo3b$2o2b3o!'},
 pulsar:{ad:'Pulsar',r:'2b3o3b3o2b2$o4bobo4bo$o4bobo4bo$o4bobo4bo$2b3o3b3o2b2$2b3o3b3o2b$o4bobo4bo$o4bobo4bo$o4bobo4bo2$2b3o3b3o!'},
 penta:{ad:'Pentadekatlon',r:'2bo4bo2b$2ob4ob2o$2bo4bo!'},
 blinker:{ad:'Yanıp sönen',r:'3o!'},
 block:{ad:'Blok',r:'2o$2o!'},
 beacon:{ad:'Fener',r:'2o2b$o3b$3bo$2b2o!'}};
class Life{
 constructor(W,H,wrap=true){this.W=W;this.H=H;this.wrap=wrap;this.a=new Uint8Array(W*H);this.b=new Uint8Array(W*H);this.age=new Uint16Array(W*H);this.gen=0;this.pop=0;this.births=0;this.deaths=0;this.rule=parseRule('B3/S23');}
 clear(){this.a.fill(0);this.age.fill(0);this.gen=0;this.pop=0;this.births=0;this.deaths=0;}
 set(x,y,v){if(this.wrap){x=((x%this.W)+this.W)%this.W;y=((y%this.H)+this.H)%this.H;}else if(x<0||y<0||x>=this.W||y>=this.H)return;const i=y*this.W+x;if(this.a[i]!==v){this.a[i]=v;this.pop+=v?1:-1;this.age[i]=0;}}
 get(x,y){if(this.wrap){x=((x%this.W)+this.W)%this.W;y=((y%this.H)+this.H)%this.H;}else if(x<0||y<0||x>=this.W||y>=this.H)return 0;return this.a[y*this.W+x];}
 place(cells,ox,oy,flip=false){for(const[x,y]of cells)this.set(ox+(flip?-x:x),oy+y,1);}
 random(p,rnd){for(let i=0;i<this.a.length;i++){this.a[i]=rnd()<p?1:0;this.age[i]=0;}this.pop=this.a.reduce((s,v)=>s+v,0);this.gen=0;}
 step(){const{W,H,a,b,age}=this,B=this.rule.b,S=this.rule.s;let pop=0,bi=0,de=0;
  for(let y=0;y<H;y++){const ym=y===0?(this.wrap?H-1:-1):y-1,yp=y===H-1?(this.wrap?0:-1):y+1;const r0=ym<0?-1:ym*W,r1=y*W,r2=yp<0?-1:yp*W;
   for(let x=0;x<W;x++){const xm=x===0?(this.wrap?W-1:-1):x-1,xp=x===W-1?(this.wrap?0:-1):x+1;let n=0;
    if(r0>=0){if(xm>=0)n+=a[r0+xm];n+=a[r0+x];if(xp>=0)n+=a[r0+xp];}
    if(xm>=0)n+=a[r1+xm];if(xp>=0)n+=a[r1+xp];
    if(r2>=0){if(xm>=0)n+=a[r2+xm];n+=a[r2+x];if(xp>=0)n+=a[r2+xp];}
    const i=r1+x,c=a[i];const v=c?((S>>n)&1):((B>>n)&1);b[i]=v;if(v){pop++;if(!c){bi++;age[i]=0;}else if(age[i]<65535)age[i]++;}else if(c)de++;}}
  this.a=b;this.b=a;this.gen++;this.pop=pop;this.births=bi;this.deaths=de;return pop;}
 key(){let h=2166136261;for(let i=0;i<this.a.length;i++)if(this.a[i]){h^=i;h=Math.imul(h,16777619);}return h>>>0;}
 bbox(){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<this.H;y++)for(let x=0;x<this.W;x++)if(this.a[y*this.W+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return x1<0?null:[x0,y0,x1,y1];}}
// Sınırsız düzlem için seyrek (küme tabanlı) Hayat: testler ve uzun ömürlüler (metuselahlar)
function sparseRun(cells,gens,rule='B3/S23',onGen){const R=parseRule(rule);const K=(x,y)=>(x+32768)*65536+(y+32768);let L=new Set(cells.map(([x,y])=>K(x,y)));const pops=[L.size];
 for(let g=1;g<=gens;g++){const cnt=new Map();for(const k of L){const x=Math.floor(k/65536)-32768,y=k%65536-32768;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){if(!dx&&!dy)continue;const q=K(x+dx,y+dy);cnt.set(q,(cnt.get(q)||0)+1);}}
  const N=new Set();for(const[k,n]of cnt){if(L.has(k)?((R.s>>n)&1):((R.b>>n)&1))N.add(k);}L=N;pops.push(L.size);if(onGen)onGen(g,L);}return{pops,cells:L};}
function setKey(L){return[...L].sort((a,b)=>a-b).join(',');}
// ---------- tek boyutlu temel hücresel otomatlar (Wolfram) ----------
function ecaStep(rule,a,wrap=true){const n=a.length,b=new Uint8Array(n);for(let i=0;i<n;i++){const l=i?a[i-1]:(wrap?a[n-1]:0),r=i<n-1?a[i+1]:(wrap?a[0]:0);b[i]=(rule>>((l<<2)|(a[i]<<1)|r))&1;}return b;}
function ecaSeed(n){const a=new Uint8Array(n);a[n>>1]=1;return a;}
// Wolfram sınıfı (tanınmış örnekler; 256 kuralın sınıflandırması tartışmalıdır)
const WCLASS={0:1,8:1,32:1,40:1,128:1,136:1,160:1,168:1,4:2,108:2,184:2,90:3,30:3,45:3,22:3,18:3,150:3,105:3,126:3,110:4,54:4,124:4,137:4,193:4};
// ---------- Langton karıncası ve turmitler ----------
class Ant{
 constructor(W,H,rule='RL'){this.W=W;this.H=H;this.rule=rule.toUpperCase().replace(/[^RLNU]/g,'')||'RL';this.k=this.rule.length;this.g=new Uint8Array(W*H);this.x=W>>1;this.y=H>>1;this.d=0;this.n=0;this.cnt=new Int32Array(this.k);this.cnt[0]=W*H;this.x0=this.x;this.y0=this.y;this.ux=0;this.uy=0;}
 // d: 0 yukarı, 1 sağ, 2 aşağı, 3 sol (y aşağı doğru artar)
 step(){const i=this.y*this.W+this.x,c=this.g[i],t=this.rule[c];if(t==='R')this.d=(this.d+1)&3;else if(t==='L')this.d=(this.d+3)&3;else if(t==='U')this.d=(this.d+2)&3;
  const nc=(c+1)%this.k;this.g[i]=nc;this.cnt[c]--;this.cnt[nc]++;
  const dx=[0,1,0,-1][this.d],dy=[-1,0,1,0][this.d];this.x+=dx;this.y+=dy;this.ux+=dx;this.uy+=dy;
  if(this.x<0)this.x+=this.W;else if(this.x>=this.W)this.x-=this.W;if(this.y<0)this.y+=this.H;else if(this.y>=this.H)this.y-=this.H;this.n++;}
 dist(){return Math.hypot(this.ux,this.uy);}}
// Otoyolun başladığı adımı bul: 104 adımlık periyotla (±2, ±2) kayma ve aynı yerel desen
function antHighway(maxN=12000){const A=new Ant(400,400,'RL');const P=[];for(let n=0;n<=maxN;n++){P.push([A.ux,A.uy,A.d,A.g[A.y*A.W+A.x]]);A.step();}
 // n'den sonra hep P[n+104] = P[n] + (sabit kayma) ve aynı yön/hücre rengi ise otoyoldadır
 const ok=n=>{const dx=P[n+104][0]-P[n][0],dy=P[n+104][1]-P[n][1];return Math.abs(dx)===2&&Math.abs(dy)===2&&P[n+104][2]===P[n][2];};
 let s=-1;for(let n=maxN-104;n>=0;n--){if(!ok(n)){s=n+1;break;}}
 return{start:s,dx:P[maxN][0]-P[maxN-104][0],dy:P[maxN][1]-P[maxN-104][1]};}
// ---------- rastgele sayı ----------
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// Rastgele çorba: ilk yoğunluk p, torus, kül yoğunluğu (periyot 1 veya 2'ye oturana ya da maxG'ye kadar)
function soup(p,N,seed,maxG=4000){const L=new Life(N,N,true);L.random(p,mulberry(seed));const seen=new Map();let g=0;
 for(;g<maxG;g++){const k=L.key()+':'+L.pop;if(seen.has(k)&&g-seen.get(k)<=6)break;seen.set(k,g);if(seen.size>64){const it=seen.keys().next().value;seen.delete(it);}L.step();}
 return{dens:L.pop/(N*N),gen:g};}
// ---------- testler ----------
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const tick=()=>new Promise(r=>setTimeout(r,0));
 const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');
 // 1 osilatörler ve planör
 {const per=(name,gens)=>{const L=new Life(40,40,true);L.place(rle(PAT[name].r),15,15);const k0=L.key();let p=0;for(let g=1;g<=gens;g++){L.step();if(L.key()===k0){p=g;break;}}return p;};
  const L=new Life(40,40,true);L.place(rle(PAT.glider.r),10,10);const c0=[...rle(PAT.glider.r)].map(([x,y])=>(y+10)*40+x+10).sort((a,b)=>a-b).join();for(let i=0;i<4;i++)L.step();
  const c4=[];for(let i=0;i<L.a.length;i++)if(L.a[i])c4.push(i);const sh=c4.map(i=>i-41).sort((a,b)=>a-b).join();
  push(['Durağan, salınan ve kayan desenler','Conway kuralı B3/S23; 40 × 40 torus','periyot: blok · yanıp sönen · pulsar · pentadekatlon · planör 4 kuşakta kayma',per('block',5)+' · '+per('blinker',5)+' · '+per('pulsar',10)+' · '+per('penta',20)+' · '+(sh===c0?'(+1, +1)':'HATA'),'1 · 2 · 3 · 15 · (+1, +1): hız c/4']);}
 await tick();
 // 2 Gosper tabancası
 {const r=sparseRun(rle(PAT.gun.r),240);const p=r.pops;push(['Gosper planör tabancası (1970)','sınırsız düzlem','başlangıç nüfusu · 30., 60., 120., 240. kuşakta nüfus',p[0]+' · '+p[30]+', '+p[60]+', '+p[120]+', '+p[240],'36; her 30 kuşakta bir planör (5 hücre) eklenir: 36 + 5k']);}
 await tick();
 // 3 metuselahlar
 {let st=-1;const r=sparseRun(rle(PAT.rpent.r),1200);const p=r.pops;for(let g=1200;g>0;g--){if(p[g-1]!==p[g]){st=g;break;}}
  const d=sparseRun(rle(PAT.diehard.r),140).pops;let dz=d.findIndex(v=>v===0);
  push(['Uzun ömürlü küçük desenler','R-pentomino (5 hücre) ve diehard (7 hücre), sınırsız düzlem','R-pentomino: kararlı hâle geldiği kuşak ve son nüfus · diehard: yok olduğu kuşak',st+' · '+p[1200]+' · '+dz,'1103 · 116 (altısı planör) · 130 (LifeWiki)']);}
 await tick();
 // 4 kül yoğunluğu
 {let s=0,n=0;for(const seed of[1,2,3,4]){const r=soup(0.375,256,seed,6000);s+=r.dens;n++;}push(['Rastgele çorbanın külü','ilk yoğunluk 0,375; 256 × 256 torus; 4 tohum ortalaması','kararlı hâldeki yoğunluk',f(s/n,4),'0,0287 (Flammenkamp; çok büyük torus)']);}
 await tick();
 // 5 Kural 30 ve Kural 90
 {const n=401;let a=ecaSeed(n);const col=[];const g90=[];let b=ecaSeed(n);for(let t=0;t<64;t++){col.push(a[n>>1]);a=ecaStep(30,a);g90.push(b.reduce((s,v)=>s+v,0));b=ecaStep(90,b);}
  const ref='1101110011000101100100111010111001110101011000011001010110';const got=col.slice(0,ref.length).join('');
  const gould=g90.every((v,t)=>v===2**[...t.toString(2)].filter(c=>c==='1').length);
  push(['Tek boyutlu kurallar','tek bir 1 hücresinden; 401 hücre','Kural 30 orta sütunu (ilk 58 bit) · Kural 90’da satırdaki 1 sayısı = 2^(t’nin ikili 1 sayısı), t = 0–63',(got===ref?'aynı':'FARKLI')+' · '+(gould?'64 / 64 satır':'HATA'),'OEIS A051023 · OEIS A001316 (Gould dizisi, Pascal üçgeni mod 2)']);}
 await tick();
 // 6 Kural 184 korunum
 {const r=mulberry(7);let a=new Uint8Array(500);for(let i=0;i<500;i++)a[i]=r()<0.35?1:0;const n0=a.reduce((s,v)=>s+v,0);let ok=true,flow=0;for(let t=0;t<1000;t++){const b=ecaStep(184,a);if(t>=500){for(let i=0;i<500;i++)if(a[i]&&!a[(i+1)%500])flow++;}a=b;if(a.reduce((s,v)=>s+v,0)!==n0)ok=false;}
  push(['Kural 184: trafik akışı','500 hücrelik halka, rastgele araçlar (ρ = '+f(n0/500,3)+'), 1000 adım','araç sayısı korunuyor mu · son 500 adımda ortalama akış (araç/hücre/adım)',(ok?'korunuyor':'HATA')+' · '+f(flow/500/500,3),'korunur · ρ < ½ iken akış = ρ = '+f(n0/500,3)+' (sıkışma çözülür)']);}
 await tick();
 // 7 Langton karıncası
 {const A=new Ant(400,400,'RL');const seq=[];for(let i=0;i<=40;i++){seq.push(A.cnt[1]);A.step();}const ref=[0,1,2,3,4,3,4,5,6,7,6,7,8,9,10,9,8,7,6,7,6,7,8,9,10,9,10,11,12,13,12,11,10,9,10,9,10,11,12,13,12];
  const h=antHighway(12000);
  push(['Langton karıncası (1986)','boş ızgara, kural RL','ilk 40 adımda siyah hücre sayısı · otoyolun başladığı adım · 104 adımda kayma',(seq.join()===ref.join()?'aynı':'FARKLI')+' · '+h.start+' · ('+h.dx+', '+h.dy+')','OEIS A255938 · 9977 · iki yönde 2 hücre']);}
 return rows;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={parseRule,rle,PAT,Life,sparseRun,ecaStep,ecaSeed,Ant,antHighway,mulberry,soup,runTests,WCLASS};
