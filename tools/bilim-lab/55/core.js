/*CORE-START*/
// ===== Bilim Lab 55 · Topoloji: çekirdek hesaplar =====
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vlen=a=>Math.hypot(a[0],a[1],a[2]),vnorm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const TAU=2*Math.PI;
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const supK=s=>String(s).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const sub=n=>String(n).replace(/-/g,'₋').replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c]);
// ================= ÇOKYÜZLÜLER VE EULER KARAKTERİSTİĞİ =================
// Ağ: {V:[[x,y,z]...], F:[[i,j,k,...]...]}  (yüzler dışarıdan bakınca saat yönünün tersine)
function centerScale(m,R=1){const c=[0,0,0];for(const p of m.V){c[0]+=p[0];c[1]+=p[1];c[2]+=p[2];}const n=m.V.length;const cc=vmul(c,1/n);let r=0;m.V=m.V.map(p=>vsub(p,cc));for(const p of m.V)r=Math.max(r,vlen(p));m.V=m.V.map(p=>vmul(p,R/r));return m;}
function orientOut(m){// her yüzü merkezden dışa bakacak biçimde çevir (dışbükey çokyüzlüler için)
 m.F=m.F.map(f=>{const c=f.reduce((s,i)=>vadd(s,m.V[i]),[0,0,0]);const n=vcross(vsub(m.V[f[1]],m.V[f[0]]),vsub(m.V[f[2]],m.V[f[0]]));return vdot(n,c)<0?f.slice().reverse():f;});return m;}
function hullFaces(V){// küçük dışbükey çokyüzlü: düzlemsel yüzleri kaba kuvvetle bul
 const F=[];const n=V.length;const seen=new Set();
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){let nn=vcross(vsub(V[j],V[i]),vsub(V[k],V[i]));if(vlen(nn)<1e-9)continue;nn=vnorm(nn);const d=vdot(nn,V[i]);
  let pos=0,neg=0;const on=[];for(let q=0;q<n;q++){const s=vdot(nn,V[q])-d;if(s>1e-6)pos++;else if(s<-1e-6)neg++;else on.push(q);}
  if(pos&&neg)continue;const key=on.slice().sort((a,b)=>a-b).join(',');if(seen.has(key))continue;seen.add(key);
  // düzlemdeki noktaları açıya göre sırala
  const c=on.reduce((s,q)=>vadd(s,V[q]),[0,0,0]).map(x=>x/on.length);const nrm=pos?vmul(nn,-1):nn;const e1=vnorm(vsub(V[on[0]],c)),e2=vcross(nrm,e1);
  F.push(on.slice().sort((a,b)=>Math.atan2(vdot(vsub(V[a],c),e2),vdot(vsub(V[a],c),e1))-Math.atan2(vdot(vsub(V[b],c),e2),vdot(vsub(V[b],c),e1))));}
 return F;}
const PHI=(1+Math.sqrt(5))/2;
function solid(k){let V;
 if(k==='tetra')V=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];
 else if(k==='cube')V=[];if(k==='cube')for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])V.push([x,y,z]);
 if(k==='octa')V=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 if(k==='icosa'){V=[];for(const a of[-1,1])for(const b of[-1,1]){V.push([0,a,b*PHI],[a,b*PHI,0],[b*PHI,0,a]);}}
 if(k==='dodeca'){V=[];for(const x of[-1,1])for(const y of[-1,1])for(const z of[-1,1])V.push([x,y,z]);for(const a of[-1,1])for(const b of[-1,1]){V.push([0,a/PHI,b*PHI],[a/PHI,b*PHI,0],[b*PHI,0,a/PHI]);}}
 if(/^prism\d+$/.test(k)){const n=+k.slice(5);V=[];for(let i=0;i<n;i++){const a=i*TAU/n;V.push([Math.cos(a),Math.sin(a),0.6],[Math.cos(a),Math.sin(a),-0.6]);}}
 if(/^pyr\d+$/.test(k)){const n=+k.slice(3);V=[[0,0,1.1]];for(let i=0;i<n;i++){const a=i*TAU/n;V.push([Math.cos(a),Math.sin(a),-0.5]);}}
 if(k==='cubocta'){V=[];for(const a of[-1,1])for(const b of[-1,1])V.push([a,b,0],[a,0,b],[0,a,b]);}
 return centerScale(orientOut({V,F:hullFaces(V)}),1.3);}
// Küplerden (vokselden) yapılmış cisimlerin yüzeyi
function voxelMesh(cells){const S=new Set(cells.map(c=>c.join(',')));const V=[],F=[],vi=new Map();const vid=p=>{const k=p.join(',');if(!vi.has(k)){vi.set(k,V.length);V.push(p.slice());}return vi.get(k);};
 const dirs=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
 for(const c of cells)for(const d of dirs){const nb=vadd(c,d);if(S.has(nb.join(',')))continue;
  // dışa bakan kare yüz
  const ax=d[0]?0:d[1]?1:2,sg=d[ax];const o=[(ax+1)%3,(ax+2)%3];const base=c.slice();base[ax]+=sg>0?1:0;
  const q=[[0,0],[1,0],[1,1],[0,1]].map(([a,b])=>{const p=base.slice();p[o[0]]+=a;p[o[1]]+=b;return vid(p);});F.push(sg>0?q:q.slice().reverse());}
 return centerScale({V,F},1.4);}
const VOX={
 cube1:[[0,0,0]],
 ring:[[0,0,0],[1,0,0],[2,0,0],[0,1,0],[2,1,0],[0,2,0],[1,2,0],[2,2,0]],
 ring2:[[0,0,0],[1,0,0],[2,0,0],[3,0,0],[4,0,0],[0,1,0],[2,1,0],[4,1,0],[0,2,0],[1,2,0],[2,2,0],[3,2,0],[4,2,0]],
 ring3:[[0,0,0],[1,0,0],[2,0,0],[3,0,0],[4,0,0],[5,0,0],[6,0,0],[0,1,0],[2,1,0],[4,1,0],[6,1,0],[0,2,0],[1,2,0],[2,2,0],[3,2,0],[4,2,0],[5,2,0],[6,2,0]],
 cup:[[0,0,0],[1,0,0],[2,0,0],[0,1,0],[1,1,0],[2,1,0],[0,2,0],[1,2,0],[2,2,0],[0,0,1],[1,0,1],[2,0,1],[0,1,1],[2,1,1],[0,2,1],[1,2,1],[2,2,1]]};
// Simit ağı: n × m dörtgen
function torusMesh(n=12,m=8,R=1,r=0.42){const V=[],F=[];for(let i=0;i<n;i++)for(let j=0;j<m;j++){const u=i*TAU/n,v=j*TAU/m;V.push([(R+r*Math.cos(v))*Math.cos(u),(R+r*Math.cos(v))*Math.sin(u),r*Math.sin(v)]);}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const a=i*m+j,b=((i+1)%n)*m+j,c=((i+1)%n)*m+(j+1)%m,d=i*m+(j+1)%m;F.push([a,b,c,d]);}return{V,F};}
function edgesOf(m){const E=new Map();m.F.forEach((f,fi)=>{for(let k=0;k<f.length;k++){const a=f[k],b=f[(k+1)%f.length];const key=a<b?a+'_'+b:b+'_'+a;if(!E.has(key))E.set(key,{a:Math.min(a,b),b:Math.max(a,b),f:[]});E.get(key).f.push([fi,a,b]);}});return E;}
function euler(m){const E=edgesOf(m);const used=new Set();for(const f of m.F)for(const i of f)used.add(i);
 let bnd=0,orient=true,manifold=true;for(const e of E.values()){if(e.f.length===1)bnd++;else if(e.f.length===2){if(e.f[0][1]===e.f[1][1])orient=false;}else manifold=false;}
 const V=used.size,Ec=E.size,F=m.F.length;const chi=V-Ec+F;return{V,E:Ec,F,chi,bnd,orient,manifold,g:orient&&!bnd?(2-chi)/2:null};}
// ---- işlemler (χ değişmez)
function opSplitEdge(m,key){const E=edgesOf(m);const e=E.get(key)||[...E.values()][0];const p=vmul(vadd(m.V[e.a],m.V[e.b]),0.5);const ni=m.V.length;m.V.push(p);
 m.F=m.F.map(f=>{for(let k=0;k<f.length;k++){const a=f[k],b=f[(k+1)%f.length];if((a===e.a&&b===e.b)||(a===e.b&&b===e.a)){const g=f.slice();g.splice(k+1,0,ni);return g;}}return f;});return{m,hi:{v:[ni]}};}
function opSplitFace(m,fi){const f=m.F[fi];if(!f||f.length<4)return null;const h=Math.floor(f.length/2);const A=f.slice(0,h+1),B=[...f.slice(h),f[0]];m.F.splice(fi,1,A,B);return{m,hi:{e:[[f[0],f[h]]]}};}
function opStellate(m,fi,out=0.25){const f=m.F[fi];if(!f)return null;const c=vmul(f.reduce((s,i)=>vadd(s,m.V[i]),[0,0,0]),1/f.length);const n=vnorm(vcross(vsub(m.V[f[1]],m.V[f[0]]),vsub(m.V[f[2]],m.V[f[0]])));
 const r=Math.sqrt(f.reduce((s,i)=>s+vlen(vsub(m.V[i],c))**2,0)/f.length);const ni=m.V.length;m.V.push(vadd(c,vmul(n,out*r)));const nf=f.map((a,k)=>[a,f[(k+1)%f.length],ni]);m.F.splice(fi,1,...nf);return{m,hi:{v:[ni]}};}
function opTruncate(m,v,t=0.3){// v köşesini kes: komşu kenarlar üzerinde yeni noktalar, yeni bir yüz
 const inc=m.F.map((f,fi)=>[f,fi]).filter(([f])=>f.includes(v));if(inc.length<3)return null;const nb=new Map();const np=u=>{if(!nb.has(u)){nb.set(u,m.V.length);m.V.push(vadd(m.V[v],vmul(vsub(m.V[u],m.V[v]),t)));}return nb.get(u);};
 const next=new Map();for(const[f,fi]of inc){const k=f.indexOf(v);const prev=f[(k-1+f.length)%f.length],nxt=f[(k+1)%f.length];const g=f.slice();g.splice(k,1,np(prev),np(nxt));m.F[fi]=g;next.set(np(nxt),np(prev));}
 // yeni yüz: döngüyü izle (ters yönde, dışa bakması için)
 const start=[...next.keys()][0];const cyc=[start];let c=next.get(start),guard=0;while(c!==start&&guard++<50){cyc.push(c);c=next.get(c);}m.F.push(cyc);return{m,hi:{v:cyc}};}
// Descartes açı açığı: her köşede 2π − (o köşedeki yüz açılarının toplamı)
function angleDefects(m){// yüzler yelpaze üçgenlerine bölünür: düzlemsel olmayan yüzlerde de Σδ = 2πχ tam olarak sağlanır
 const s=new Array(m.V.length).fill(0),used=new Array(m.V.length).fill(false);const ang=(b,a,c)=>{const u=vsub(m.V[a],m.V[b]),w=vsub(m.V[c],m.V[b]);return Math.acos(Math.max(-1,Math.min(1,vdot(u,w)/(vlen(u)*vlen(w)))));};
 for(const f of m.F){for(const i of f)used[i]=true;for(let k=1;k<f.length-1;k++){const a=f[0],b=f[k],c=f[k+1];s[a]+=ang(a,b,c);s[b]+=ang(b,c,a);s[c]+=ang(c,a,b);}}
 return s.map((x,i)=>used[i]?TAU-x:0);}
// ================= KARE MODELİ: kenar eşlemeleriyle yüzeyler =================
// id: (u,v) ∈ [0,1]²; kenar eşlemesi: L–R ve B–T için 0 yok, 1 aynı yön, −1 ters yön; 'pole' kenarı tek noktaya büzülür
const SQ={disk:{lr:0,bt:0},cyl:{lr:1,bt:0},mob:{lr:-1,bt:0},torus:{lr:1,bt:1},klein:{lr:1,bt:-1},rp2:{lr:-1,bt:-1},sphere:{lr:1,bt:'pole'}};
function squareMesh(k,n=8){const R=SQ[k];const key=(i,j)=>{// köşe (i,j), 0..n; özdeşleştirilmiş sınıf anahtarı
  let I=i,J=j;for(let it=0;it<3;it++){if(R.bt==='pole'){if(J===0)return'S';if(J===n)return'N';}
   if(R.lr&&I===n){I=0;if(R.lr<0)J=n-J;}
   if(R.bt===1&&J===n){J=0;}if(R.bt===-1&&J===n){J=0;I=n-I;}
   if(R.lr&&I===n){I=0;if(R.lr<0)J=n-J;}}
  // aynı noktanın farklı temsilcileri: sınıfı en küçük temsilciyle adlandır
  const cand=[[I,J]];const add=(a,b)=>cand.push([a,b]);
  if(R.lr&&I===0)add(n,R.lr<0?n-J:J);if(R.bt===1&&J===0)add(I,n);if(R.bt===-1&&J===0)add(n-I,n);
  for(let t=0;t<4;t++)for(const[a,b]of cand.slice()){if(R.lr&&a===0)add(n,R.lr<0?n-b:b);if(R.lr&&a===n)add(0,R.lr<0?n-b:b);if(R.bt===1&&b===0)add(a,n);if(R.bt===1&&b===n)add(a,0);if(R.bt===-1&&b===0)add(n-a,n);if(R.bt===-1&&b===n)add(n-a,0);}
  return cand.map(([a,b])=>a+','+b).sort()[0];};
 const vid=new Map(),F=[];const id=(i,j)=>{const k2=key(i,j);if(!vid.has(k2))vid.set(k2,vid.size);return vid.get(k2);};
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const q=[id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1)];const f=q.filter((x,t)=>x!==q[(t+3)%4]);if(f.length>=3)F.push(f);}
 return{V:new Array(vid.size).fill([0,0,0]),F};}
// ================= PARAMETRİK YÜZEYLER =================
// Her yüzey kare modelindeki (u,v) ∈ [0,1]² ile verilir; SQ eşlemeleri 3B'de de sürekli olmalı (test edilir)
function sqDisk(u,v){const a=2*u-1,b=2*v-1;return[a*Math.sqrt(1-b*b/2),b*Math.sqrt(1-a*a/2)];}
function boy(u,v){// Bryant–Kusner parametrelemesi; birim disk, sınırda w ~ −w
 const[x,y]=sqDisk(u,v);const w={re:x*0.9999,im:y*0.9999};
 const mul=(a,b)=>({re:a.re*b.re-a.im*b.im,im:a.re*b.im+a.im*b.re}),add=(a,b)=>({re:a.re+b.re,im:a.im+b.im}),sc=(a,k)=>({re:a.re*k,im:a.im*k});
 const div=(a,b)=>{const d=b.re*b.re+b.im*b.im;return{re:(a.re*b.re+a.im*b.im)/d,im:(a.im*b.re-a.re*b.im)/d};};
 const w2=mul(w,w),w3=mul(w2,w),w4=mul(w2,w2),w6=mul(w3,w3);const den=add(add(w6,sc(w3,Math.sqrt(5))),{re:-1,im:0});
 const g1=-1.5*div(mul(w,add({re:1,im:0},sc(w4,-1))),den).im,g2=-1.5*div(mul(w,add({re:1,im:0},w4)),den).re,g3=div(add({re:1,im:0},w6),den).im-0.5;
 const g=g1*g1+g2*g2+g3*g3;return[g1/g,g2/g,g3/g];}
function kleinBottle(u,v){// Wikipedia'daki şişe biçimli daldırma: U ∈ [0,π), V ∈ [0,2π)
 const U=Math.PI*v,W=TAU*(u-0.25),c=Math.cos(U),s=Math.sin(U),cv=Math.cos(W),sv=Math.sin(W);
 const x=-2/15*c*(3*cv-30*s+90*c**4*s-60*c**6*s+5*c*cv*s);
 const y=-1/15*s*(3*cv-3*c*c*cv-48*c**4*cv+48*c**6*cv-60*s+5*c*cv*s-5*c**3*cv*s-80*c**5*cv*s+80*c**7*cv*s);
 const z=2/15*(3+5*c*s)*sv;return[y*0.55,z*0.55,-(x-0.2)*0.55];}
const SURF={
 disk:{ad:'Disk',sq:'disk',f:(u,v)=>{const[a,b]=sqDisk(u,v);return[a*1.3,b*1.3,0];}},
 sphere:{ad:'Küre',sq:'sphere',f:(u,v)=>{const t=TAU*u,p=Math.PI*v;return[1.25*Math.sin(p)*Math.cos(t),1.25*Math.sin(p)*Math.sin(t),-1.25*Math.cos(p)];}},
 cyl:{ad:'Silindir',sq:'cyl',f:(u,v)=>{const t=TAU*u;return[1.1*Math.cos(t),1.1*Math.sin(t),(v-0.5)*1.3];}},
 mob:{ad:'Möbius şeridi',sq:'mob',f:(u,v)=>{const t=TAU*u,w=(v-0.5)*0.9;return[(1+w*Math.cos(t/2))*Math.cos(t)*1.15,(1+w*Math.cos(t/2))*Math.sin(t)*1.15,w*Math.sin(t/2)*1.15];}},
 torus:{ad:'Simit (torus)',sq:'torus',f:(u,v)=>{const t=TAU*u,p=TAU*v;return[(1+0.42*Math.cos(p))*Math.cos(t),(1+0.42*Math.cos(p))*Math.sin(t),0.42*Math.sin(p)];}},
 klein:{ad:'Klein şişesi',sq:'klein',f:kleinBottle},
 klein8:{ad:'Klein şişesi (sekiz)',sq:'klein',f:(u,v)=>{const t=TAU*v,p=TAU*u,r=1.1,a=r+Math.cos(t/2)*Math.sin(p)*0.45-Math.sin(t/2)*Math.sin(2*p)*0.45;return[a*Math.cos(t),a*Math.sin(t),(Math.sin(t/2)*Math.sin(p)+Math.cos(t/2)*Math.sin(2*p))*0.45];}},
 rp2:{ad:'Projektif düzlem (Boy yüzeyi)',sq:'rp2',f:(u,v)=>{const p=boy(u,v);return[p[0]*1.05,p[1]*1.05,(p[2]-0.42)*1.05];}}};
function seamGap(k,n=40){// eşlenen kenar noktaları 3B'de aynı yere düşmeli
 const S=SURF[k],R=SQ[S.sq];let m=0;for(let i=0;i<=n;i++){const t=i/n;
  if(R.lr)m=Math.max(m,vlen(vsub(S.f(0,t),S.f(1,R.lr<0?1-t:t))));
  if(R.bt===1)m=Math.max(m,vlen(vsub(S.f(t,0),S.f(t,1))));if(R.bt===-1)m=Math.max(m,vlen(vsub(S.f(t,0),S.f(1-t,1))));
  if(R.bt==='pole'){m=Math.max(m,vlen(vsub(S.f(t,0),S.f(0,0))),vlen(vsub(S.f(t,1),S.f(0,1))));}}return m;}
// Kısmi türevler ve normal
function sd(f,u,v,h=1e-4){const pu=vmul(vsub(f(u+h,v),f(u-h,v)),1/(2*h)),pv=vmul(vsub(f(u,v+h),f(u,v-h)),1/(2*h));return{p:f(u,v),pu,pv,n:vcross(pu,pv)};}
// Gauss eğriliği K = (LN − M²)/(EG − F²)
function gaussK(f,u,v,h=2e-3){const p=f(u,v),pu=vmul(vsub(f(u+h,v),f(u-h,v)),1/(2*h)),pv=vmul(vsub(f(u,v+h),f(u,v-h)),1/(2*h));
 const puu=vmul(vadd(vsub(f(u+h,v),vmul(p,2)),f(u-h,v)),1/(h*h)),pvv=vmul(vadd(vsub(f(u,v+h),vmul(p,2)),f(u,v-h)),1/(h*h));
 const puv=vmul(vsub(vsub(f(u+h,v+h),f(u+h,v-h)),vsub(f(u-h,v+h),f(u-h,v-h))),1/(4*h*h));const N=vcross(pu,pv),nl=vlen(N);if(nl<1e-12)return{K:0,dA:0};const n=vmul(N,1/nl);
 const E=vdot(pu,pu),F=vdot(pu,pv),G=vdot(pv,pv),L=vdot(puu,n),M=vdot(puv,n),Nn=vdot(pvv,n);return{K:(L*Nn-M*M)/(E*G-F*F),dA:nl};}
// Gauss–Bonnet: ∫K dA + ∫κ·ν ds (sınırda) = 2πχ
function gaussBonnet(k,n=160){const S=SURF[k],R=SQ[S.sq];let I=0;const h=1/n;
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){const g=gaussK(S.f,(i+0.5)*h,(j+0.5)*h);I+=g.K*g.dA*h*h;}
 let B=0;const bnd=[];if(!R.bt)bnd.push(t=>[t,0],t=>[t,1]);if(!R.lr)bnd.push(t=>[0,t],t=>[1,t]);
 if(bnd.length){B=boundaryTurn(k,4000);}
 return{K:I,B,tot:I+B};}
function boundaryTurn(k,m){// sınır bileşenlerini kapalı çokgenler olarak izle, her köşede yüzey içinde dönme açısı
 const S=SURF[k],R=SQ[S.sq];const loops=[];const ed=(a,b)=>t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 if(k==='disk'){const pts=[];const sides=[ed([0,0],[1,0]),ed([1,0],[1,1]),ed([1,1],[0,1]),ed([0,1],[0,0])];for(const s of sides)for(let i=0;i<m;i++)pts.push(s(i/m));loops.push(pts);}
 else if(R.lr===1&&!R.bt){for(const v of[0,1]){const pts=[];for(let i=0;i<m;i++)pts.push([i/m,v]);loops.push(pts);}}
 else if(R.lr===-1&&!R.bt){const pts=[];for(let i=0;i<m;i++)pts.push([i/m,0]);for(let i=0;i<m;i++)pts.push([i/m,1]);loops.push(pts);}// Möbius: tek sınır
 let tot=0;for(const L of loops){const n=L.length;for(let i=0;i<n;i++){const a=S.f(...L[(i-1+n)%n]),b=S.f(...L[i]),c=S.f(...L[(i+1)%n]);
  const d1=vsub(b,a),d2=vsub(c,b);const th=Math.acos(Math.max(-1,Math.min(1,vdot(d1,d2)/(vlen(d1)*vlen(d2)))));if(th<1e-12)continue;
  // içe bakan yön: sınırdan kare içine doğru küçük bir adım
  const[u,v]=L[i];const ui=Math.min(0.999,Math.max(0.001,u+(u<=0?1e-3:u>=1?-1e-3:0))),vi=Math.min(0.999,Math.max(0.001,v+(v<=0?1e-3:v>=1?-1e-3:0)));
  let inn=vsub(S.f(ui,vi),b);const T=vnorm(vadd(vnorm(d1),vnorm(d2)));inn=vnorm(vsub(inn,vmul(T,vdot(inn,T))));const kv=vsub(vnorm(d2),vnorm(d1));tot+=vdot(kv,inn);}}
 return tot;}
// ================= KARINCA VE BOYA (kare modelinde) =================
// Karınca: (u,v) konumu, h yönü (kare içinde), s haritaya göre el yönü (+1/−1), mir: gerçek ayna dönmesi
function antInit(u=0.1,v=0.5,h=0){return{u,v,h,s:1,mir:false,cross:0,flip:0,path:[[u,v]],dist:0};}
function antStep(a,sq,ds){const R=SQ[sq];let{u,v,h}=a;u+=Math.cos(h)*ds;v+=Math.sin(h)*ds;let jump=false;
 for(let it=0;it<3;it++){
  if(u>1||u<0){if(R.lr){const back=u>1;u+=back?-1:1;if(R.lr<0){v=1-v;h=-h;a.s=-a.s;a.mir=!a.mir;a.flip++;}a.cross++;jump=true;}else{u=u>1?2-u:-u;h=Math.PI-h;}}
  if(v>1||v<0){if(R.bt==='pole'){const top=v>1;v=top?2-v:-v;u=(u+0.5)%1;h=-h;a.s=-a.s;a.cross++;jump=true;}
   else if(R.bt){v+=v>1?-1:1;if(R.bt<0){u=1-u;h=Math.PI-h;a.s=-a.s;a.mir=!a.mir;a.flip++;}a.cross++;jump=true;}else{v=v>1?2-v:-v;h=-h;}}}
 a.u=u;a.v=v;a.h=h;a.dist+=ds;if(jump)a.path.push(null);a.path.push([u,v]);if(a.path.length>4000)a.path.splice(0,a.path.length-4000);return a;}
// Boya: n×n hücre, her hücrenin iki yüzü (harita normaline göre +/−)
function paintNb(sq,n,i,j,s){const R=SQ[sq],o=[];const go=(I,J,S)=>o.push([I,J,S]);
 for(const[di,dj]of[[1,0],[-1,0],[0,1],[0,-1]]){let I=i+di,J=j+dj,S=s;
  if(I<0||I>=n){if(!R.lr)continue;I=(I+n)%n;if(R.lr<0){J=n-1-J;S=-S;}}
  if(J<0||J>=n){if(R.bt==='pole'){J=J<0?0:n-1;I=(I+n/2)%n;}else if(R.bt){J=(J+n)%n;if(R.bt<0){I=n-1-I;S=-S;}}else continue;}
  go(I,J,S);}return o;}
function paintRun(sq,n,i0,j0,s0){// genişlik öncelikli yayılma; katman numarası döner
 const L=new Int16Array(2*n*n).fill(-1);const idx=(i,j,s)=>2*(i*n+j)+(s>0?0:1);let fr=[[i0,j0,s0]];L[idx(i0,j0,s0)]=0;let k=0;
 while(fr.length){k++;const nx=[];for(const[i,j,s]of fr)for(const[I,J,S]of paintNb(sq,n,i,j,s)){const q=idx(I,J,S);if(L[q]<0){L[q]=k;nx.push([I,J,S]);}}fr=nx;}
 let c=0;for(const x of L)if(x>=0)c++;return{L,frac:c/L.length,layers:k};}
// ================= DÜĞÜMLER =================
function sampleCurve(f,N){const o=[];for(let i=0;i<N;i++)o.push(f(TAU*i/N));return o;}
const torusKnot=(p,q,R=1,r=0.45)=>t=>[(R+r*Math.cos(q*t))*Math.cos(p*t),(R+r*Math.cos(q*t))*Math.sin(p*t),r*Math.sin(q*t)];
const lissa=(a,b,c,pa,pb,pc)=>t=>[Math.cos(a*t+pa),Math.cos(b*t+pb),Math.cos(c*t+pc)*0.9];
function normCurve(cs,R=1.3){let c=[0,0,0],n=0;for(const P of cs)for(const p of P){c=vadd(c,p);n++;}c=vmul(c,1/n);let m=0;for(const P of cs)for(const p of P)m=Math.max(m,vlen(vsub(p,c)));return cs.map(P=>P.map(p=>vmul(vsub(p,c),R/m)));}
// Diyagram: izdüşüm, kesişmeler, üstten geçen, yaylar
function diagram(cs,R){const segs=[];const Q=cs.map(P=>P.map(p=>[R[0]*p[0]+R[1]*p[1]+R[2]*p[2],R[3]*p[0]+R[4]*p[1]+R[5]*p[2],R[6]*p[0]+R[7]*p[1]+R[8]*p[2]]));
 Q.forEach((P,c)=>{const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n];segs.push({c,i,n,a,b,x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),y0:Math.min(a[1],b[1]),y1:Math.max(a[1],b[1])});}});
 const ord=segs.map((s,k)=>k).sort((p,q)=>segs[p].x0-segs[q].x0);const X=[];
 for(let ii=0;ii<ord.length;ii++){const A=segs[ord[ii]];for(let jj=ii+1;jj<ord.length;jj++){const B=segs[ord[jj]];if(B.x0>A.x1)break;if(B.y0>A.y1||B.y1<A.y0)continue;
   if(A.c===B.c&&(Math.abs(A.i-B.i)<=1||Math.abs(A.i-B.i)===A.n-1))continue;
   const dx1=A.b[0]-A.a[0],dy1=A.b[1]-A.a[1],dx2=B.b[0]-B.a[0],dy2=B.b[1]-B.a[1];const den=dx1*dy2-dy1*dx2;if(Math.abs(den)<1e-14)continue;
   const ex=B.a[0]-A.a[0],ey=B.a[1]-A.a[1];const s=(ex*dy2-ey*dx2)/den,t=(ex*dy1-ey*dx1)/den;if(s<0||s>=1||t<0||t>=1)continue;
   const za=A.a[2]+(A.b[2]-A.a[2])*s,zb=B.a[2]+(B.b[2]-B.a[2])*t;const ovA=za>zb;const O=ovA?A:B,U=ovA?B:A,so=ovA?s:t,su=ovA?t:s;
   const od=[O.b[0]-O.a[0],O.b[1]-O.a[1]],ud=[U.b[0]-U.a[0],U.b[1]-U.a[1]];const sg=Math.sign(od[0]*ud[1]-od[1]*ud[0]);
   X.push({oc:O.c,op:O.i+so,uc:U.c,up:U.i+su,sg,x:A.a[0]+dx1*s,y:A.a[1]+dy1*s,dz:Math.abs(za-zb)});}}
 // yaylar: her bileşen alttan geçişlerde bölünür
 const under=cs.map(()=>[]);X.forEach((x,k)=>under[x.uc].push([x.up,k]));under.forEach(u=>u.sort((a,b)=>a[0]-b[0]));
 const arcBase=[];let na=0;for(const u of under){arcBase.push(na);na+=Math.max(1,u.length);}
 const arcAt=(c,pos)=>{const u=under[c];if(!u.length)return arcBase[c];let k=-1;for(let q=0;q<u.length;q++)if(u[q][0]<pos)k=q;return arcBase[c]+(k<0?u.length-1:k);};
 for(const x of X){x.ko=arcAt(x.oc,x.op);x.ki=arcAt(x.uc,x.up-1e-9);x.kj=arcAt(x.uc,x.up+1e-9);}
 return{X,Q,na,under,arcAt,nc:cs.length};}
// BigInt çok terimliler: p[i] = t^i katsayısı
const P0=()=>[0n],pz=p=>p.every(c=>c===0n),ptrim=p=>{let q=p.slice();while(q.length>1&&q[q.length-1]===0n)q.pop();return q;};
const padd=(a,b)=>{const n=Math.max(a.length,b.length),o=[];for(let i=0;i<n;i++)o.push((a[i]||0n)+(b[i]||0n));return ptrim(o);};
const psub=(a,b)=>padd(a,b.map(c=>-c));
const pmul=(a,b)=>{if(pz(a)||pz(b))return P0();const o=new Array(a.length+b.length-1).fill(0n);for(let i=0;i<a.length;i++)if(a[i])for(let j=0;j<b.length;j++)o[i+j]+=a[i]*b[j];return ptrim(o);};
function pdiv(a,b){a=ptrim(a);b=ptrim(b);if(pz(a))return P0();const q=new Array(Math.max(1,a.length-b.length+1)).fill(0n);let r=a.slice();const lb=b[b.length-1];
 for(let i=r.length-b.length;i>=0;i--){const c=r[i+b.length-1];if(c===0n)continue;if(c%lb!==0n)throw new Error('kesirli bölüm');const k=c/lb;q[i]=k;for(let j=0;j<b.length;j++)r[i+j]-=k*b[j];}
 if(!pz(r))throw new Error('kalanlı bölüm');return ptrim(q);}
function pdet(M){// Bareiss
 const n=M.length;if(!n)return[1n];M=M.map(r=>r.map(p=>p.slice()));let prev=[1n],sg=1n;
 for(let k=0;k<n-1;k++){if(pz(M[k][k])){let r=k+1;while(r<n&&pz(M[r][k]))r++;if(r===n)return P0();[M[k],M[r]]=[M[r],M[k]];sg=-sg;}
  for(let i=k+1;i<n;i++)for(let j=k+1;j<n;j++)M[i][j]=pdiv(psub(pmul(M[k][k],M[i][j]),pmul(M[i][k],M[k][j])),prev);prev=M[k][k];}
 return M[n-1][n-1].map(c=>c*sg);}
function alexMatrix(D){const n=D.X.length,m=D.na;const M=[];for(const x of D.X){const r=Array.from({length:m},()=>[0n]);
  const ad=(k,p)=>{r[k]=padd(r[k],p);};
  if(x.sg>0){ad(x.ko,[1n,-1n]);ad(x.ki,[0n,1n]);ad(x.kj,[-1n]);}else{ad(x.ko,[-1n,1n]);ad(x.ki,[1n]);ad(x.kj,[0n,-1n]);}M.push(r);}return M;}
function alexander(D){// bir satır ve bir sütun silinir; Δ(1)=+1 (düğüm) olacak biçimde normalleştirilir
 if(D.X.length===0)return D.nc===1?[1n]:[0n];const M=alexMatrix(D);const red=M.slice(0,-1).map(r=>r.slice(0,-1));let p=pdet(red);if(pz(p))return[0n];
 while(p.length>1&&p[0]===0n)p.shift();if(p[0]<0n)p=p.map(c=>-c);return p;}
const pEval=(p,t)=>p.reduce((s,c,i)=>s+Number(c)*t**i,0);
function polyStr(p,v='t'){const o=[];p.forEach((c,i)=>{if(c===0n)return;const a=c<0n?-c:c;const cs=(a===1n&&i>0?'':String(a))+(i===0?'':i===1?v:v+supK(i));o.push([c<0n?'−':'+',cs]);});if(!o.length)return'0';
 return o.map(([s,c],k)=>k===0?(s==='−'?'−':'')+c:' '+s+' '+c).join('');}
// Fox renklendirmeleri: mod p çekirdek boyutu
function colorings(D,p){const m=D.na,rows=D.X.map(x=>{const r=new Array(m).fill(0);r[x.ko]=(r[x.ko]+2)%p;r[x.ki]=(r[x.ki]+p-1)%p;r[x.kj]=(r[x.kj]+p-1)%p;return r;});
 const inv=a=>{for(let b=1;b<p;b++)if(a*b%p===1)return b;return 0;};let rk=0;const A=rows.map(r=>r.slice());const piv=[];
 for(let c=0;c<m&&rk<A.length;c++){let r=rk;while(r<A.length&&A[r][c]%p===0)r++;if(r===A.length)continue;[A[rk],A[r]]=[A[r],A[rk]];const iv=inv(A[rk][c]);A[rk]=A[rk].map(x=>x*iv%p);
  for(let i=0;i<A.length;i++)if(i!==rk&&A[i][c]){const f=A[i][c];A[i]=A[i].map((x,j)=>((x-f*A[rk][j])%p+p)%p);}piv.push(c);rk++;}
 const free=[...Array(m).keys()].filter(c=>!piv.includes(c));
 // sabit olmayan bir renklendirme bul
 let ex=null;if(free.length>=2){for(const fc of free.slice(1)){const x=new Array(m).fill(0);x[fc]=1;piv.forEach((c,i)=>{x[c]=((-A[i][fc])%p+p)%p;});if(new Set(x).size>1){ex=x;break;}}}
 return{nul:m-rk,count:p**(m-rk),ex};}
function linkingCross(D){const L={};for(const x of D.X){if(x.oc===x.uc)continue;const k=Math.min(x.oc,x.uc)+'-'+Math.max(x.oc,x.uc);L[k]=(L[k]||0)+x.sg/2;}return L;}
function writhe(D){return D.X.reduce((s,x)=>s+(x.oc===x.uc?x.sg:0),0);}
function gaussLink(A,B){let s=0;const n=A.length,m=B.length;for(let i=0;i<n;i++){const a=A[i],da=vsub(A[(i+1)%n],a),am=vadd(a,vmul(da,0.5));
 for(let j=0;j<m;j++){const b=B[j],db=vsub(B[(j+1)%m],b),bm=vadd(b,vmul(db,0.5));const r=vsub(am,bm),d=vlen(r);s+=vdot(r,vcross(da,db))/(d*d*d);}}return s/(4*Math.PI);}
function minSep(cs,skip=3){let m=1e9;cs.forEach((A,ca)=>cs.forEach((B,cb)=>{if(cb<ca)return;for(let i=0;i<A.length;i++)for(let j=(ca===cb?i+skip:0);j<B.length;j++){if(ca===cb&&(A.length-(j-i))<skip)continue;const d=vlen(vsub(A[i],B[j]));if(d<m)m=d;}}));return m;}
// Düğüm enerjisiyle gevşetme: kendini iten, uzunluğu sabit tutulan eğri; adım hiçbir zaman eğriyi kendinden geçirecek kadar büyük değildir
function relaxInitK(cs){const L=cs.map(P=>{let s=0;for(let i=0;i<P.length;i++)s+=vlen(vsub(P[(i+1)%P.length],P[i]));return s;});return{cs:cs.map(P=>P.map(p=>p.slice())),L,it:0,E:0};}
function relaxStepK(st,o={}){const cs=st.cs,kb=o.kb??0.6,ks=o.ks??30;const nC=cs.length;const G=cs.map(P=>P.map(()=>[0,0,0]));let E=0;
 const all=[];cs.forEach((P,c)=>P.forEach((p,i)=>all.push([c,i])));
 const h=cs.map((P,c)=>st.L[c]/P.length);
 for(let a=0;a<all.length;a++){const[ca,ia]=all[a];const pa=cs[ca][ia];for(let b=a+1;b<all.length;b++){const[cb,ib]=all[b];if(ca===cb){const d=Math.abs(ia-ib),n=cs[ca].length;if(Math.min(d,n-d)<3)continue;}
  const r=vsub(pa,cs[cb][ib]);const d2=vdot(r,r);const w=h[ca]*h[cb];E+=w/d2;const f=vmul(r,2*w/(d2*d2));G[ca][ia]=vsub(G[ca][ia],f);G[cb][ib]=vadd(G[cb][ib],f);}}
 cs.forEach((P,c)=>{const n=P.length;for(let i=0;i<n;i++){const a=P[i],b=P[(i+1)%n],pm=P[(i-1+n)%n];const e=vsub(b,a),l=vlen(e),dl=l-h[c];E+=ks*dl*dl/h[c];const f=vmul(e,2*ks*dl/(h[c]*l));G[c][i]=vsub(G[c][i],f);G[c][(i+1)%n]=vadd(G[c][(i+1)%n],f);
  const k=vadd(vsub(b,vmul(a,2)),pm);E+=kb*vdot(k,k)/(h[c]**3)*h[c]*h[c];const fk=vmul(k,2*kb/h[c]);G[c][(i+1)%n]=vadd(G[c][(i+1)%n],fk);G[c][(i-1+n)%n]=vadd(G[c][(i-1+n)%n],fk);G[c][i]=vsub(G[c][i],vmul(fk,2));}});
 // adım: en büyük yer değiştirme, en yakın iki uzak nokta arasındaki uzaklığın küçük bir kesri
 let gm=0;for(const g of G)for(const v of g)gm=Math.max(gm,vlen(v));const sep=minSep(cs,3);const mv=Math.min(0.06*sep,0.25*Math.min(...h));const s=gm>0?mv/gm:0;
 cs.forEach((P,c)=>P.forEach((p,i)=>{P[i]=vsub(p,vmul(G[c][i],s));}));
 st.it++;st.E=E;st.sep=sep;return st;}
function resample(P,N){const n=P.length,L=[0];for(let i=0;i<n;i++)L.push(L[i]+vlen(vsub(P[(i+1)%n],P[i])));const T=L[n],o=[];let k=0;for(let j=0;j<N;j++){const s=T*j/N;while(L[k+1]<s)k++;const t=(s-L[k])/(L[k+1]-L[k]||1);o.push(vadd(P[k],vmul(vsub(P[(k+1)%n],P[k]),t)));}return o;}
// İnen diyagram: her kesişmede önce üstten geçen eğri → her zaman çözülmez düğüm
function descendingUnknot(p,q,d=0.5){const f=torusKnot(p,q,1,0.5);return t=>{const x=f(t);const s=t<TAU-d?t/(TAU-d):1-(t-(TAU-d))/d;const ss=s<1?s:1;const z=0.9*(1-2*(t<TAU-d?ss:1-(t-(TAU-d))/d));return[x[0],x[1],z+x[2]*0.15];};}
// ================= ŞERİT KESME =================
const stripP=(n,h=0.42)=>(th,w)=>{const r=1+h*w*Math.cos(n*th/2);return[r*Math.cos(th),r*Math.sin(th),h*w*Math.sin(n*th/2)];};
function stripPieces(n,c){// n yarım dönmeli şeridi |w| = c boyunca kes (c = 0: tam ortadan)
 const odd=n%2!==0;const P=[];
 if(odd){if(c<=1e-9)P.push({w0:0,w1:1,L:2});else{P.push({w0:-c,w1:c,L:1});P.push({w0:c,w1:1,L:2});}}
 else{P.push({w0:-1,w1:c,L:1});P.push({w0:c,w1:1,L:1});}
 for(const p of P)p.mob=odd&&p.L===1;return P;}
function pieceCurves(n,p,N=240){const f=stripP(n);const curve=(w,L)=>{const M=N*L;const o=[];for(let i=0;i<M;i++)o.push(f(TAU*L*i/M,w));return o;};
 const core=curve((p.w0+p.w1)/2*(p.mob?0:1),p.L);if(p.mob)return{core:curve(0,1),bnd:[curve(p.w1,2)]};return{core,bnd:[curve(p.w0,p.L),curve(p.w1,p.L)]};}
function stripAnalyse(n,c){const P=stripPieces(n,c);const R=[1,0,0,0,1,0,0,0,1];const Rv=[1,0,0,0,0.8,-0.6,0,0.6,0.8];
 const out=P.map(p=>{const cv=pieceCurves(n,p);const D=diagram([cv.core],Rv);const al=alexander(D);
  const lk=cv.bnd.length===2?Math.round(gaussLink(cv.bnd[0],cv.bnd[1])):null;
  return{...p,len:p.L,lk,half:p.mob?Math.abs(n):(lk!==null?2*Math.abs(lk):null),alex:polyStr(al),knot:knotName(al)};});
 let lkP=null;if(P.length===2){const a=pieceCurves(n,P[0]).core,b=pieceCurves(n,P[1]).core;lkP=Math.round(gaussLink(a,b));}
 return{pieces:out,lk:lkP};}
// ================= TEMEL ÇOKGEN KELİMESİ =================
function parseWord(s){const o=[];const t=s.replace(/\s+/g,'').replace(/\^-1|⁻¹|\^\{-1\}/g,"'");for(let i=0;i<t.length;i++){const ch=t[i];if(!/[a-zA-Z]/.test(ch))return null;let e=ch===ch.toUpperCase()?-1:1;if(t[i+1]==="'"){e=-e;i++;}o.push([ch.toLowerCase(),e]);}return o;}
function wordSurface(s){const W=typeof s==='string'?parseWord(s):s;if(!W||!W.length)return{err:'Kelime boş ya da geçersiz.'};const m=W.length;
 const cnt={};for(const[l]of W)cnt[l]=(cnt[l]||0)+1;for(const l in cnt)if(cnt[l]>2)return{err:'“'+l+'” harfi ikiden çok geçiyor; her kenar en çok bir kez eşlenir.'};
 const par=[...Array(m).keys()];const fd=x=>par[x]===x?x:(par[x]=fd(par[x]));const un=(a,b)=>{par[fd(a)]=fd(b);};
 const ends=i=>W[i][1]>0?[i,(i+1)%m]:[(i+1)%m,i];const seen={};let orient=true;
 W.forEach(([l,e],i)=>{if(seen[l]!==undefined){const j=seen[l];const[a0,a1]=ends(i),[b0,b1]=ends(j);un(a0,b0);un(a1,b1);if(W[j][1]===e)orient=false;}else seen[l]=i;});
 const V=new Set([...Array(m).keys()].map(fd)).size;const pairs=Object.values(cnt).filter(c=>c===2).length;const bE=Object.values(cnt).filter(c=>c===1).length;const E=pairs+bE;const chi=V-E+1;
 // sınır bileşenleri: sınır kenarlarının köşe sınıfları üzerindeki bileşenleri
 const bl=W.map(([l],i)=>cnt[l]===1?i:-1).filter(i=>i>=0);const p2={};const f2=x=>p2[x]===undefined||p2[x]===x?(p2[x]=x):(p2[x]=f2(p2[x]));
 for(const i of bl){const a=fd(i),b=fd((i+1)%m);p2[f2(a)]=f2(b);}const b=new Set(bl.map(i=>f2(fd(i)))).size;
 const vcls=[...Array(m).keys()].map(fd);const ids=[...new Set(vcls)];const vclass=vcls.map(x=>ids.indexOf(x));
 let name,g=null,k=null;if(orient){g=(2-chi-b)/2;name=g===0?(b===0?'küre':b===1?'disk':b===2?'silindir (halka)':'küre − '+b+' disk'):(g===1?'simit':g+' delikli simit')+(b?' − '+b+' disk':'');}
 else{k=2-chi-b;name=(k===1?'projektif düzlem':k===2?'Klein şişesi':k+' çapraz başlıklı yüzey')+(b?' − '+b+' disk':'');if(k===1&&b===1)name='Möbius şeridi';}
 return{W,m,V,E,F:1,chi,orient,b,g,k,name,vclass};}
// ================= KÖNİGSBERG =================
const KB={V:['A','B','C','D'],ad:{A:'kuzey kıyı (Altstadt)',B:'güney kıyı (Vorstadt)',C:'Kneiphof adası',D:'Lomse (doğu)'},
 E:[['A','C','Krämerbrücke'],['A','C','Schmiedebrücke'],['B','C','Grüne Brücke'],['B','C','Köttelbrücke'],['A','D','Holzbrücke'],['B','D','Hohe Brücke'],['C','D','Honigbrücke']],
 X:[['A','B','yeni köprü (kıyıdan kıyıya)'],['C','D','ikinci bal köprüsü'],['A','D','ikinci tahta köprü']]};
function eulerPath(Vs,E){const deg={};for(const v of Vs)deg[v]=0;for(const[a,b]of E){deg[a]++;deg[b]++;}const odd=Vs.filter(v=>deg[v]%2);
 // bağlılık
 const used=Vs.filter(v=>deg[v]>0);const seen=new Set();const st=[used[0]];while(st.length){const v=st.pop();if(!v||seen.has(v))continue;seen.add(v);for(const[a,b]of E){if(a===v)st.push(b);if(b===v)st.push(a);}}
 const conn=used.every(v=>seen.has(v));if(!conn||!(odd.length===0||odd.length===2))return{deg,odd,conn,path:null};
 // Hierholzer
 const adj={};for(const v of Vs)adj[v]=[];E.forEach(([a,b],i)=>{adj[a].push([b,i]);adj[b].push([a,i]);});const usedE=new Array(E.length).fill(false);
 const start=odd.length?odd[0]:used[0];const stack=[[start,-1]],path=[];while(stack.length){const[v]=stack[stack.length-1];const nx=adj[v].find(([,i])=>!usedE[i]);if(nx){usedE[nx[1]]=true;stack.push([nx[0],nx[1]]);}else path.push(stack.pop());}
 path.reverse();return{deg,odd,conn,path:path.map(([v,e])=>({v,e})),closed:odd.length===0};}
// ================= DÜĞÜM TABLOSU (Rolfsen; Knot Atlas) =================
const KT=[['0_1','1',1,0,0,'aynasal (amfikiral)'],['3_1','1 − t + t²',3,1,3,'kiral'],['4_1','1 − 3t + t²',5,1,4,'aynasal (amfikiral)'],['5_1','1 − t + t² − t³ + t⁴',5,2,5,'kiral'],['5_2','2 − 3t + 2t²',7,1,5,'kiral'],
 ['6_1','2 − 5t + 2t²',9,1,6,'kiral'],['6_2','1 − 3t + 3t² − 3t³ + t⁴',11,1,6,'kiral'],['6_3','1 − 3t + 5t² − 3t³ + t⁴',13,1,6,'aynasal (amfikiral)'],['7_1','1 − t + t² − t³ + t⁴ − t⁵ + t⁶',7,3,7,'kiral'],
 ['7_2','3 − 5t + 3t²',11,1,7,'kiral'],['7_3','2 − 3t + 3t² − 3t³ + 2t⁴',13,2,7,'kiral'],['7_4','4 − 7t + 4t²',15,2,7,'kiral'],['7_5','2 − 4t + 5t² − 4t³ + 2t⁴',17,2,7,'kiral'],['7_6','1 − 5t + 7t² − 5t³ + t⁴',19,1,7,'kiral'],['7_7','1 − 5t + 9t² − 5t³ + t⁴',21,1,7,'kiral'],
 ['8_19','1 − t + t³ − t⁵ + t⁶',3,3,8,'kiral'],['10_124','1 − t + t³ − t⁴ + t⁵ − t⁷ + t⁸',1,4,10,'kiral']];
const KTK=Object.fromEntries(KT.map(r=>[r[0],r]));
function knotName(al){const s=typeof al==='string'?al:polyStr(al);return KT.filter(r=>r[1]===s).map(r=>r[0]);}
const kname=k=>{const[a,b]=k.split('_');return a+sub(b);};
// ================= HESAPLAR =================
const CALC={
 chi:(V,E,F)=>V-E+F,
 genus:(chi,b=0)=>(2-chi-b)/2,
 torusAlex:(p,q)=>{const tp=n=>{const a=new Array(n+1).fill(0n);a[0]=-1n;a[n]=1n;return a;};return pdiv(pmul(tp(p*q),tp(1)),pmul(tp(p),tp(q)));},
 torusCross:(p,q)=>Math.min(p*(q-1),q*(p-1)),
 torusUnknot:(p,q)=>(p-1)*(q-1)/2,
 gcd:(a,b)=>b?CALC.gcd(b,a%b):Math.abs(a),
 defect:(angles)=>360-angles.reduce((s,x)=>s+x,0),
 polyAngle:(n)=>180*(n-2)/n};
// ================= HAZIR DÜĞÜMLER VE BAĞLAR =================
const circ=(c,a,b,r=1)=>t=>vadd(c,vadd(vmul(a,r*Math.cos(t)),vmul(b,r*Math.sin(t))));
const torusComp=(p,q,j,d)=>t=>{const ph=p*t+TAU*j/(d*p),th=q*t;return[(1+0.45*Math.cos(th))*Math.cos(ph),(1+0.45*Math.cos(th))*Math.sin(ph),0.45*Math.sin(th)];};
const KN={
 un:{ad:'Çözülmez düğüm',k:'0_1',fs:[circ([0,0,0],[1,0,0],[0,1,0])]},
 unx:{ad:'Karışık çözülmez',k:'0_1',fs:[descendingUnknot(2,5)],note:'Beş kesişmeli bir çizim, ama her kesişmede eğri önce üstten geçiyor: böyle “inen” çizimler hep çözülmez düğümdür. Gevşet: düğüm açılır, çembere döner.'},
 unx3:{ad:'Çok karışık çözülmez',k:'0_1',fs:[descendingUnknot(3,5)],N:200,note:'On kesişmeli inen çizim. Değişmezler baştan “çözülmez” der; gevşetince bunu gözle de görürsün (biraz sürer).'},
 tre:{ad:'Yonca (3₁)',k:'3_1',fs:[torusKnot(2,3)]},
 fig8:{ad:'Sekiz (4₁)',k:'4_1',fs:[t=>[(2+Math.cos(2*t))*Math.cos(3*t),(2+Math.cos(2*t))*Math.sin(3*t),Math.sin(4*t)]]},
 c51:{ad:'Beşköşe (5₁)',k:'5_1',fs:[torusKnot(2,5)]},
 k52:{ad:'5₂',k:'5_2',fs:[lissa(3,2,5,1.1,0.7,0)],N:300},
 k61:{ad:'Dokumacı (6₁)',k:'6_1',fs:[lissa(3,2,5,0.1,0.7,0)],N:300},
 t27:{ad:'7₁',k:'7_1',fs:[torusKnot(2,7)],N:300},
 k74:{ad:'7₄',k:'7_4',fs:[lissa(3,2,7,0.1,0.7,0)],N:320},
 t34:{ad:'T(3,4) = 8₁₉',k:'8_19',fs:[torusKnot(3,4)],N:300},
 hopf:{ad:'Hopf bağı',link:true,fs:[circ([-0.5,0,0],[1,0,0],[0,1,0]),circ([0.5,0,0],[1,0,0],[0,0,1])],lk:[1]},
 sol:{ad:'Süleyman bağı',link:true,fs:[torusComp(2,1,0,2),torusComp(2,1,1,2)],lk:[2]},
 borr:{ad:'Borromeo halkaları',link:true,fs:[t=>[Math.cos(t),2*Math.sin(t)*0.55,0],t=>[0,Math.cos(t),2*Math.sin(t)*0.55],t=>[2*Math.sin(t)*0.55,0,Math.cos(t)]],lk:[0,0,0]},
 unl:{ad:'İki ayrı halka',link:true,fs:[circ([-1.05,0,0],[1,0,0],[0,1,0],0.9),circ([1.05,0,0],[0,1,0],[0,0,1],0.9)],lk:[0]}};
function knotCurves(k,N){const d=KN[k];return normCurve(d.fs.map(f=>sampleCurve(f,N||d.N||(d.link?140:220))));}
function rRot(seed){const r=mulberry(seed);const a=vnorm([r()-0.5,r()-0.5,r()-0.5]),th=r()*TAU;const[x,y,z]=a,c=Math.cos(th),s=Math.sin(th),t=1-c;return[t*x*x+c,t*x*y-s*z,t*x*z+s*y,t*x*y+s*z,t*y*y+c,t*y*z-s*x,t*x*z-s*y,t*y*z+s*x,t*z*z+c];}
function invariants(cs,R){const D=diagram(cs,R);const al=alexander(D);const c3=colorings(D,3),c5=colorings(D,5),c7=colorings(D,7);
 return{D,n:D.X.length,al,als:polyStr(al),det:Math.abs(Math.round(pEval(al,-1))),c3,c5,c7,w:writhe(D),lk:linkingCross(D),names:cs.length===1?knotName(al):[]};}
// ================= TESTLER =================
async function runTests(){const rows=[];const T=(a,b,c,d,e,ok)=>rows.push([a,b,c,d,e,ok?'geçti':'KALDI']);const pi=Math.PI;const f4=x=>x.toFixed(4).replace('.',',').replace('-','−');
 {const ks=['tetra','cube','octa','dodeca','icosa','prism5','pyr6','cubocta'];const r=ks.map(k=>euler(solid(k)));T('Euler formülü','8 dışbükey çokyüzlü','V − E + F',r.map(x=>x.V+'−'+x.E+'+'+x.F).join('; '),'hepsinde 2',r.every(x=>x.chi===2));}
 {const r=['cube1','ring','ring2','ring3','cup'].map(k=>euler(voxelMesh(VOX[k])));T('Delik sayısı','küplerden cisim: 0, 1, 2, 3 delik, fincan','χ',r.map(x=>String(x.chi).replace('-','−')).join(', '),'2, 0, −2, −4, 2 (χ = 2 − 2g)',r.map(x=>x.chi).join()==='2,0,-2,-4,2');}
 {let m=solid('cube');const out=[];const ops=[m=>opSplitEdge(m,'0_1'),m=>opSplitFace(m,0),m=>opStellate(m,2),m=>opTruncate(m,5),m=>opStellate(m,0)];for(const o of ops){m=o(m).m;out.push(euler(m).chi);}const sd=angleDefects(m).reduce((x,y)=>x+y,0)*180/Math.PI;T('Değişmezlik','küpe 5 işlem: kenar böl, yüz böl, piramit, köşe kes','χ; Σδ',out.join(', ')+'; '+sd.toFixed(6).replace('.',',')+'°','hep 2; 720°',out.every(x=>x===2)&&Math.abs(sd-720)<1e-6);}
 {const a=['cube','icosa','dodeca'].map(k=>angleDefects(solid(k)).reduce((s,x)=>s+x,0)/pi),b=['ring','ring2','ring3'].map(k=>angleDefects(voxelMesh(VOX[k])).reduce((s,x)=>s+x,0)/pi);
  T('Descartes açı açığı','köşelerdeki açıkların toplamı / π','Σδ / π',a.map(f4).join('; ')+' | '+b.map(f4).join('; '),'4 (χ = 2); 0, −4, −8 (g = 1, 2, 3)',a.every(x=>Math.abs(x-4)<1e-9)&&Math.abs(b[0])<1e-9&&Math.abs(b[1]+4)<1e-9&&Math.abs(b[2]+8)<1e-9);}
 {const ex={disk:[1,true],cyl:[0,true],mob:[0,false],torus:[0,true],klein:[0,false],rp2:[1,false],sphere:[2,true]};const r=Object.keys(ex).map(k=>{const e=euler(squareMesh(k,10));return[k,e.chi,e.orient];});
  T('Kare modeli','kenarları eşlenmiş 10 × 10 ızgara','χ; yönlenebilir',r.map(x=>x[1]+(x[2]?'+':'−')).join(' '),'1+ 0+ 0− 0+ 0− 1− 2+',r.every(x=>x[1]===ex[x[0]][0]&&x[2]===ex[x[0]][1]));}
 {const r=Object.keys(SURF).map(k=>seamGap(k));T('Dikiş','eşlenen kenarlar 3B’de üst üste','en büyük aralık',r.map(x=>x.toExponential(0)).join(' '),'< 10⁻³',r.every(x=>x<1e-3));}
 {const ex={sphere:2,torus:0,klein:0,klein8:0,rp2:1,disk:1,cyl:0,mob:0};const r=Object.keys(ex).map(k=>[k,gaussBonnet(k,160)]);
  T('Gauss–Bonnet','∫K dA + ∫κ_g ds, 160² hücre','/ 2π',r.map(([k,g])=>(g.tot/TAU).toFixed(3).replace('.',',').replace('-','−')).join('; '),'2; 0; 0; 0; 1; 1; 0; 0',r.every(([k,g])=>Math.abs(g.tot/TAU-ex[k])<0.01));}
 {const go=(sq,u,v,h)=>{const a=antInit(u,v,h);for(let i=0;i<500;i++)antStep(a,sq,0.002);return a;};const m=go('mob',0.1,0.5,0),t=go('torus',0.1,0.5,0),m2=go('mob',0.1,0.5,0);for(let i=0;i<500;i++)antStep(m2,'mob',0.002);const k=go('klein',0.5,0.1,Math.PI/2),s=go('sphere',0.1,0.2,Math.PI/2);
  T('Karınca','bir tur: Möbius, simit, iki tur Möbius, Klein (dikey), küre (kutuptan)','ayna?',[m.mir,t.mir,m2.mir,k.mir,s.mir].map(x=>x?'evet':'hayır').join(', '),'evet, hayır, hayır, evet, hayır',m.mir&&!t.mir&&!m2.mir&&k.mir&&!s.mir&&Math.abs(m.u-0.1)<1e-6&&Math.abs(m.v-0.5)<1e-6);}
 {const r=['disk','cyl','mob','torus','klein','rp2','sphere'].map(k=>paintRun(k,24,3,5,1).frac);T('Boya','bir yüzden başlayan boya','boyanan oran',r.map(x=>'%'+Math.round(x*100)).join(' '),'%50 %50 %100 %50 %100 %100 %50',r.map(x=>Math.round(x*100)).join()==='50,50,100,50,100,100,50');}
 {const ks=['tre','fig8','c51','k52','k61','t27','k74','t34'];const bad=[];const out=[];for(const k of ks){const cs=knotCurves(k);const s=new Set();for(let i=1;i<=12;i++)s.add(polyStr(alexander(diagram(cs,rRot(i*13+k.length)))));const v=[...s];out.push(kname(KN[k].k));if(v.length!==1||v[0]!==KTK[KN[k].k][1])bad.push(k+':'+v.join('/'));}
  T('Alexander polinomu','8 düğüm × 12 rastgele bakış','Δ(t)',bad.length?bad.join(' '):out.join(', ')+' tabloyla aynı','Rolfsen tablosu, her bakışta aynı',!bad.length);}
 {const r=['tre','fig8','k61','k74','c51'].map(k=>{const I=invariants(knotCurves(k),rRot(5));return[I.det,I.c3.count];});
  T('Renklendirme','Fox 3-renklendirme sayısı; determinant |Δ(−1)|','det; 3-renk',r.map(x=>x[0]+'; '+x[1]).join(' | '),'3;9 | 5;3 | 9;9 | 15;9 | 5;3',r.map(x=>x.join(';')).join('|')==='3;9|5;3|9;9|15;9|5;3');}
 {const out=[];let ok=true;for(const[p,q]of[[2,3],[2,5],[3,4],[2,7],[3,5]]){const cs=normCurve([sampleCurve(torusKnot(p,q),300)]);const a=polyStr(alexander(diagram(cs,rRot(p*10+q))));const b=polyStr(CALC.torusAlex(p,q));if(a!==b)ok=false;out.push('T('+p+','+q+')');}
  T('Simit düğümleri','Δ = (t^pq − 1)(t − 1) / ((t^p − 1)(t^q − 1))','eşleşen',out.join(' '),'5 / 5',ok);}
 {const r=['hopf','sol','borr','unl'].map(k=>{const cs=knotCurves(k);const L=linkingCross(diagram(cs,rRot(7)));const g=[];for(let i=0;i<cs.length;i++)for(let j=i+1;j<cs.length;j++)g.push(gaussLink(cs[i],cs[j]));return[Object.values(L).map(x=>Math.abs(x)),g.map(x=>Math.abs(x)),colorings(diagram(cs,rRot(7)),3).count];});
  const okk=r.every((x,i)=>{const ex=[[1],[2],[0,0,0],[0]][i];return x[1].every((g,j)=>Math.abs(g-ex[j])<0.02)&&ex.every((e,j)=>(x[0][j]||0)===e);});
  T('Bağlanma sayısı','Hopf, Süleyman, Borromeo, ayrık; kesişmelerden ve Gauss integralinden','|lk|; 3-renk',r.map(x=>x[1].map(g=>tr2(g)).join('/')+'; '+x[2]).join(' | '),'1;3 | 2;3 | 0/0/0;3 | 0;9 (ayrık üç halka: 27)',okk&&r[2][2]<27&&r[0][2]===3);}
 {const st=relaxInitK(knotCurves('unx',120));let ok=true;const s0=diagram(st.cs,[1,0,0,0,1,0,0,0,1]).X.length;for(let k=1;k<=1200;k++){relaxStepK(st);if(k%200===0&&polyStr(alexander(diagram(st.cs,rRot(k))))!=='1')ok=false;}let mn=99;for(let i=1;i<=16;i++)mn=Math.min(mn,diagram(st.cs,rRot(i)).X.length);
  const st2=relaxInitK(knotCurves('tre',120));for(let k=1;k<=600;k++){relaxStepK(st2);if(k%150===0&&polyStr(alexander(diagram(st2.cs,rRot(k))))!=='1 − t + t²')ok=false;}
  T('Gevşetme','karışık çözülmez 1200 adım, yonca 600 adım','kesişme (baştan → en az)',s0+' → '+mn+'; Δ hep aynı','0 kesişmeli bir bakış; Δ değişmez',ok&&mn===0);}
 {const a=stripAnalyse(1,0),b=stripAnalyse(1,1/3),c=stripAnalyse(2,0),d=stripAnalyse(3,0),e=stripAnalyse(5,0);
  const ok=a.pieces.length===1&&Math.abs(a.pieces[0].lk)===2&&b.pieces.length===2&&b.pieces[0].mob&&Math.abs(b.lk)===1&&c.pieces.length===2&&Math.abs(c.lk)===1&&d.pieces[0].knot.includes('3_1')&&e.pieces[0].knot.includes('5_1');
  T('Şerit kesme','Möbius ortadan, üçte birden; 2, 3, 5 yarım dönme ortadan','parça; lk; düğüm','1 parça, |lk| '+Math.abs(a.pieces[0].lk)+' | 2 parça, iç içe '+Math.abs(b.lk)+' | 2 parça, '+Math.abs(c.lk)+' | yonca | 5₁','1, 2 | 2, 1 | 2, 1 | 3₁ | 5₁',ok);}
 {const ex={aA:[2,'küre'],abAB:[0,'simit'],abaB:[0,'Klein şişesi'],aa:[1,'projektif düzlem'],aabb:[0,'Klein şişesi'],abABcdCD:[-2,'2 delikli simit'],abac:[0,'Möbius şeridi'],abcABC:[0,'simit']};const r=Object.keys(ex).map(w=>wordSurface(w));
  T('Temel çokgen','8 kelime','χ ve ad',r.map(x=>String(x.chi).replace('-','−')).join(', '),'2, 0, 0, 1, 0, −2, 0, 0',r.every((x,i)=>x.chi===Object.values(ex)[i][0]&&x.name===Object.values(ex)[i][1]));}
 {const e=eulerPath(KB.V,KB.E),e2=eulerPath(KB.V,KB.E.slice(1));T('Königsberg','7 köprü; bir köprü kaldırılınca','tek dereceli kara',e.odd.length+' ('+KB.V.map(v=>e.deg[v]).join(', ')+'); '+e2.odd.length+' → yol '+(e2.path?e2.path.length-1:0)+' köprü','4 → yol yok; 2 → 6 köprülük yol',!e.path&&e2.path&&e2.path.length===7);}
 return rows;}
const tr2=x=>x.toFixed(2).replace('.',',').replace('-','−');
/*CORE-END*/
if(typeof module!=='undefined')module.exports={runTests,KN,knotCurves,invariants,rRot,SURF,SQ,euler,solid,VOX,voxelMesh,stripAnalyse,wordSurface,eulerPath,KB,gaussBonnet,CALC,polyStr,alexander,diagram,KT,KTK,angleDefects,squareMesh,paintRun,antInit,antStep,relaxInitK,relaxStepK,torusMesh,colorings,gaussLink,linkingCross,seamGap};
