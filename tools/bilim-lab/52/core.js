/*CORE-START*/
// Birimler: uzunluk kpc, zaman Myr (milyon yıl), kütle 10^10 Güneş kütlesi.
const KMS=1.0227122e-3;              // 1 km/s = 1,0227e-3 kpc/Myr
const G=4.30091727e-6*1e10*KMS*KMS;  // = 0,044985 kpc³ /(10^10 M☉ · Myr²)
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function gauss(rn){let u=0,v=0;while(u===0)u=rn();while(v===0)v=rn();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
const norm3=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return[v[0]/l,v[1]/l,v[2]/l];};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot3=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
// Diskin normali: θ (z ekseninden eğim, derece) ve φ (azimut). θ < 90 → saat yönünün tersine (z'den bakınca) döner.
const nrmTP=(th,ph)=>{const t=th*Math.PI/180,p=ph*Math.PI/180;return[Math.sin(t)*Math.cos(p),Math.sin(t)*Math.sin(p),Math.cos(t)];};
const tpN=n=>[Math.acos(Math.max(-1,Math.min(1,n[2])))*180/Math.PI,((Math.atan2(n[1],n[0])*180/Math.PI)+360)%360];

// Galaksi türleri (model parametreleri). Mb,Md,Mh: çekirdek (bulge), disk, hale kütlesi [10^10 M☉];
// ab: Hernquist ölçeği, ad/bd: Miyamoto–Nagai disk, ah: Hernquist hale ölçeği, Rd: yıldız diskinin üstel ölçek uzunluğu, Rmax: parçacık diskinin kenarı; gas: gaz oranı.
const TYPES={
 mw:{ad:'Samanyolu benzeri sarmal',Mb:0.9,ab:0.6,Md:5.75,ad_:3.0,bd:0.28,Mh:55,ah:20,Rd:2.6,Rmax:16,gas:0.35,disk:true},
 m31:{ad:'Andromeda benzeri sarmal',Mb:3.0,ab:0.9,Md:7.0,ad_:4.5,bd:0.35,Mh:160,ah:34,Rd:5.0,Rmax:24,gas:0.3,disk:true},
 m33:{ad:'Küçük sarmal (M33 benzeri)',Mb:0.05,ab:0.3,Md:0.5,ad_:1.6,bd:0.2,Mh:12,ah:16,Rd:1.4,Rmax:8,gas:0.4,disk:true},
 lmc:{ad:'Cüce düzensiz (LMC benzeri)',Mb:0.03,ab:0.4,Md:0.27,ad_:1.5,bd:0.3,Mh:10,ah:12,Rd:1.4,Rmax:6,gas:0.4,disk:true},
 ell:{ad:'Dev eliptik',Mb:15,ab:4,Md:0,ad_:1,bd:1,Mh:200,ah:40,Rd:4,Rmax:30,gas:0,disk:false},
 dE:{ad:'Cüce eliptik (kompakt)',Mb:0.5,ab:0.7,Md:0,ad_:1,bd:1,Mh:3,ah:6,Rd:1,Rmax:5,gas:0,disk:false},
 pt:{ad:'Nokta kütle (Toomre testi)',Mb:10,ab:0.5,Md:0,ad_:1,bd:1,Mh:0,ah:1,Rd:5,Rmax:13,Rmin:3,gas:0.2,disk:true,nob:true}
};
const GCOL=['#7cc6ff','#ffb36b','#b69cff','#7fe3a1','#ff8fb4','#f2e06b'];
class Gal{
 constructor(type,o={}){const T=TYPES[type];this.type=type;this.ad=o.ad||T.ad;
  for(const k of['Mb','ab','Md','bd','Mh','ah','Rd','Rmax','Rmin','gas','nob'])this[k]=o[k]??T[k];this.ad_=o.ad_??T.ad_;this.disk=o.disk??T.disk;
  this.scale=1;if(o.scale&&o.scale!==1)this.setScale(o.scale);this.ov=o.ov||null;if(this.ov)Object.assign(this,this.ov);
  this.x=(o.x||[0,0,0]).slice();this.v=(o.v||[0,0,0]).slice();this.n=norm3(o.n||[0,0,1]);this.np=o.np??2000;this.col=o.col??0;this.lock=-1;this.trail=[];this.seed=o.seed??1;}
 get M(){return this.Mb+this.Md+this.Mh;}
 setScale(s){// kütleyi s kat, boyutları s^(1/3) kat (sabit yoğunluk) değiştir
  const T=TYPES[this.type],l=Math.cbrt(s);if(T.Rmin)this.Rmin=T.Rmin*l;this.Mb=T.Mb*s;this.Md=T.Md*s;this.Mh=T.Mh*s;this.ab=T.ab*l;this.ad_=T.ad_*l;this.bd=T.bd*l;this.ah=T.ah*l;this.Rd=T.Rd*l;this.Rmax=T.Rmax*l;this.scale=s;}
 spec(){return{type:this.type,ad:this.ad,scale:this.scale,ov:this.ov,x:this.x,v:this.v,n:this.n,np:this.np,col:this.col,seed:this.seed};}
 // tam (eksenel simetrik) potansiyelin ivmesi; d = parçacık − merkez
 acc(dx,dy,dz,o){const r2=dx*dx+dy*dy+dz*dz,r=Math.sqrt(r2)+1e-9;let f=0;
  if(this.Mb>0){const q=r+this.ab;f-=G*this.Mb/(r*q*q);} if(this.Mh>0){const q=r+this.ah;f-=G*this.Mh/(r*q*q);}
  let ax=f*dx,ay=f*dy,az=f*dz;
  if(this.Md>0){const n=this.n,z=dx*n[0]+dy*n[1]+dz*n[2],zb=Math.sqrt(z*z+this.bd*this.bd),R2=r2-z*z,s=this.ad_+zb,D=R2+s*s,fd=-G*this.Md/(D*Math.sqrt(D)),k=z*this.ad_/zb;
   ax+=fd*(dx+n[0]*k);ay+=fd*(dy+n[1]*k);az+=fd*(dz+n[2]*k);}
  o[0]+=ax;o[1]+=ay;o[2]+=az;}
 pot(dx,dy,dz){const r=Math.hypot(dx,dy,dz);let p=0;if(this.Mb>0)p-=G*this.Mb/(r+this.ab);if(this.Mh>0)p-=G*this.Mh/(r+this.ah);
  if(this.Md>0){const n=this.n,z=dx*n[0]+dy*n[1]+dz*n[2],zb=Math.sqrt(z*z+this.bd*this.bd),R2=r*r-z*z,s=this.ad_+zb;p-=G*this.Md/Math.sqrt(R2+s*s);}return p;}
 // küresel yaklaşık potansiyel (galaksi–galaksi kuvveti için): disk yerine Plummer (ölçek a+b)
 phiS(r){let p=0;if(this.Mb>0)p-=G*this.Mb/(r+this.ab);if(this.Mh>0)p-=G*this.Mh/(r+this.ah);if(this.Md>0){const a=this.ad_+this.bd;p-=G*this.Md/Math.sqrt(r*r+a*a);}return p;}
 dphiS(r){let g=0;if(this.Mb>0)g+=G*this.Mb/((r+this.ab)**2);if(this.Mh>0)g+=G*this.Mh/((r+this.ah)**2);if(this.Md>0){const a=this.ad_+this.bd;g+=G*this.Md*r/Math.pow(r*r+a*a,1.5);}return g;}
 rho(r){let d=0;r=Math.max(r,0.05);if(this.Mb>0)d+=this.Mb*this.ab/(2*Math.PI*r*(r+this.ab)**3);if(this.Mh>0)d+=this.Mh*this.ah/(2*Math.PI*r*(r+this.ah)**3);if(this.Md>0){const a=this.ad_+this.bd;d+=3*this.Md/(4*Math.PI*a**3)*Math.pow(1+r*r/(a*a),-2.5);}return d;}
 Menc(r){let m=0;if(this.Mb>0)m+=this.Mb*r*r/((r+this.ab)**2);if(this.Mh>0)m+=this.Mh*r*r/((r+this.ah)**2);if(this.Md>0){const a=this.ad_+this.bd;m+=this.Md*r**3/Math.pow(r*r+a*a,1.5);}return m;}
 vcS(r){return Math.sqrt(Math.max(0,r*this.dphiS(r)));}
 // disk düzleminde dönme hızı (tam potansiyelden), kpc/Myr
 vcDisk(R){const n=this.n;let e=Math.abs(n[2])<0.9?[0,0,1]:[1,0,0];e=norm3(cross(n,e));const o=[0,0,0];this.acc(e[0]*R,e[1]*R,e[2]*R,o);return Math.sqrt(Math.max(0,-(o[0]*e[0]+o[1]*e[1]+o[2]*e[2])*R));}
 comp(R){// bileşen bileşen dönme eğrisi (disk düzleminde), km/s
  const vb=this.Mb>0?Math.sqrt(G*this.Mb*R)/(R+this.ab):0,vh=this.Mh>0?Math.sqrt(G*this.Mh*R)/(R+this.ah):0;
  const vd=this.Md>0?Math.sqrt(G*this.Md)*R/Math.pow(R*R+(this.ad_+this.bd)**2,0.75):0;return{b:vb/KMS,d:vd/KMS,h:vh/KMS,t:Math.hypot(vb,vd,vh)/KMS};}
}
// İki galaksinin karşılıklı potansiyel enerjisi: küçük galaksi, büyüğün (genişlemiş) potansiyelinde bir kütle gibi: U(r) = M_küçük Φ_büyük(r).
// Tek bir U(r) olduğundan kuvvetler eşit ve zıttır: enerji ve momentum korunur. Eşit kütlelerde iki yön aynıdır.
const Upair=(A,B,r)=>A.M>=B.M?B.M*A.phiS(r):A.M*B.phiS(r);
const dUpair=(A,B,r)=>A.M>=B.M?B.M*A.dphiS(r):A.M*B.dphiS(r);
// Hata fonksiyonu (Abramowitz–Stegun 7.1.26)
function erf(x){const s=Math.sign(x);x=Math.abs(x);const t=1/(1+0.3275911*x);const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return s*y;}

class Sim{
 constructor(o={}){this.gal=[];this.t=0;this.dt=o.dt??1.0;this.df=o.df??true;this.lnL=o.lnL??1;this.Wdf=0;this.N=0;this.cap=0;
  this.x=new Float64Array(0);this.v=new Float64Array(0);this.own=new Uint8Array(0);this.kind=new Uint8Array(0);this.cur=new Uint8Array(0);this.r0=new Float32Array(0);
  this.E0=null;this.hist=[];this.events=[];this.rp=[];this.lastD=null;this.merges=0;this.sfr0=null;this.tick=0;this.sfr=1;this.frac=[1,0,0,0];this.nself=o.nself??0;}
 add(g){if(this.gal.length>=6)return-1;this.gal.push(g);const i=this.gal.length-1;this.spawn(i);this.E0=null;return i;}
 alloc(n){const N=this.N+n;if(N>this.cap){const c=Math.max(N,this.cap*2,1024);const grow=(A,k)=>{const B=new A.constructor(c*k);B.set(A);return B;};
   this.x=grow(this.x,3);this.v=grow(this.v,3);this.own=grow(this.own,1);this.kind=grow(this.kind,1);this.cur=grow(this.cur,1);this.r0=grow(this.r0,1);this.cap=c;}
  const s=this.N;this.N=N;return s;}
 // Galaksinin parçacıklarını üret: disk (üstel yüzey yoğunluğu, dairesel hız + küçük dağılım) ya da küresel (Hernquist)
 spawn(i){const g=this.gal[i],rn=mulberry(g.seed*7919+i*104729+13),np=g.np;const s=this.alloc(np);
  const n=g.n;let e1=Math.abs(n[2])<0.9?[0,0,1]:[1,0,0];e1=norm3(cross(n,e1));const e2=cross(n,e1);const sgn=1;
  const nb=g.nob?0:g.disk?Math.round(np*0.12*(g.Mb>0.2?1:0.3)):np;
  for(let k=0;k<np;k++){const j=s+k;let px,py,pz,vx,vy,vz,kd;
   if(k>=nb&&g.disk){// disk: R ~ R e^{-R/Rd} (üstel disk), kenar Rmax
    // gaz (HI) diski yıldız diskinden daha geniştir: ölçek 2,5 kat, kenar 1,8 kat
    const isG=rn()<g.gas,ext=g.type==='pt'?1:1,Rd=isG?g.Rd*(g.type==='pt'?1:2.5):g.Rd,Rm=isG?g.Rmax*(g.type==='pt'?1:1.8):g.Rmax;
    let R;do{R=-Rd*Math.log(rn()*rn());}while(R>Rm||R<(g.Rmin||0.3));
    const ph=rn()*2*Math.PI,c=Math.cos(ph),sn=Math.sin(ph),z=gauss(rn)*0.12*Math.min(1,g.Rd/2.6+0.3);
    const ux=e1[0]*c+e2[0]*sn,uy=e1[1]*c+e2[1]*sn,uz=e1[2]*c+e2[2]*sn;px=ux*R+n[0]*z;py=uy*R+n[1]*z;pz=uz*R+n[2]*z;
    const vc=g.vcDisk(R),tx=-e1[0]*sn+e2[0]*c,ty=-e1[1]*sn+e2[1]*c,tz=-e1[2]*sn+e2[2]*c,sd=0.04*vc;
    vx=sgn*vc*tx+gauss(rn)*sd;vy=sgn*vc*ty+gauss(rn)*sd;vz=sgn*vc*tz+gauss(rn)*sd;kd=isG?1:0;}
   else{// küresel bileşen: Hernquist dağılımı, rastgele düzlemde dairesel yörünge
    const a=g.disk?g.ab:g.ab;let r;do{const u=rn(),q=Math.sqrt(u);r=a*q/(1-q);}while(r>(g.disk?Math.min(g.Rmax*0.5,6*a):g.Rmax)||r<0.05);
    const ct=2*rn()-1,st=Math.sqrt(1-ct*ct),ph=rn()*2*Math.PI,u=[st*Math.cos(ph),st*Math.sin(ph),ct];px=u[0]*r;py=u[1]*r;pz=u[2]*r;
    let w=norm3([gauss(rn),gauss(rn),gauss(rn)]);w=norm3(cross(u,w));const o=[0,0,0];g.acc(px,py,pz,o);const vc=Math.sqrt(Math.max(0,-(o[0]*u[0]+o[1]*u[1]+o[2]*u[2])*r));
    vx=w[0]*vc;vy=w[1]*vc;vz=w[2]*vc;kd=2;}
   this.x[3*j]=g.x[0]+px;this.x[3*j+1]=g.x[1]+py;this.x[3*j+2]=g.x[2]+pz;this.v[3*j]=g.v[0]+vx;this.v[3*j+1]=g.v[1]+vy;this.v[3*j+2]=g.v[2]+vz;
   this.own[j]=i;this.cur[j]=i;this.kind[j]=kd;this.r0[j]=Math.hypot(px,py,pz);}}
 remove(i){const keep=[];for(let j=0;j<this.N;j++)if(this.own[j]!==i)keep.push(j);
  for(let k=0;k<keep.length;k++){const j=keep[k];for(let c=0;c<3;c++){this.x[3*k+c]=this.x[3*j+c];this.v[3*k+c]=this.v[3*j+c];}this.own[k]=this.own[j]>i?this.own[j]-1:this.own[j];this.cur[k]=this.cur[j]>i?this.cur[j]-1:this.cur[j];this.kind[k]=this.kind[j];this.r0[k]=this.r0[j];}
  this.N=keep.length;this.gal.splice(i,1);for(const g of this.gal)if(g.lock>=0){if(g.lock===i)g.lock=-1;else if(g.lock>i)g.lock--;}this.E0=null;}
 respawn(i){// galaksinin parçacıklarını yeniden üret (ayarı değişince)
  const g=this.gal[i];const keepT=this.t;this.removeParticles(i);this.spawn(i);this.t=keepT;this.E0=null;}
 removeParticles(i){let k=0;for(let j=0;j<this.N;j++){if(this.own[j]===i)continue;if(k!==j){for(let c=0;c<3;c++){this.x[3*k+c]=this.x[3*j+c];this.v[3*k+c]=this.v[3*j+c];}this.own[k]=this.own[j];this.cur[k]=this.cur[j];this.kind[k]=this.kind[j];this.r0[k]=this.r0[j];}k++;}this.N=k;}
 shift(i,dx,dv){// galaksiyi ve kendi parçacıklarını kaydır
  const g=this.gal[i];for(let c=0;c<3;c++){g.x[c]+=dx[c];g.v[c]+=dv[c];}for(let j=0;j<this.N;j++)if(this.own[j]===i)for(let c=0;c<3;c++){this.x[3*j+c]+=dx[c];this.v[3*j+c]+=dv[c];}this.E0=null;}
 // Kütle merkezleri arası ivmeler (birleşmiş galaksiler kilitli: aynı cisim)
 gacc(){const gs=this.gal,n=gs.length,a=gs.map(()=>[0,0,0]),d=gs.map(()=>[0,0,0]);
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const A=gs[i],B=gs[j];if(this.root(i)===this.root(j))continue;
   const dx=B.x[0]-A.x[0],dy=B.x[1]-A.x[1],dz=B.x[2]-A.x[2],r=Math.hypot(dx,dy,dz)+1e-9,F=dUpair(A,B,r)/r;
   a[i][0]+=F*dx/A.M;a[i][1]+=F*dy/A.M;a[i][2]+=F*dz/A.M;a[j][0]-=F*dx/B.M;a[j][1]-=F*dy/B.M;a[j][2]-=F*dz/B.M;
   if(this.df){// Chandrasekhar dinamik sürtünmesi: küçük olan büyüğün halesi içinde yavaşlar; tepki büyüğe (momentum korunur)
    const [s,h]=A.M<=B.M?[i,j]:[j,i],S=gs[s],H=gs[h];const vr=[S.v[0]-H.v[0],S.v[1]-H.v[1],S.v[2]-H.v[2]],V=Math.hypot(...vr)+1e-9;
    const rho=H.rho(r),sig=Math.max(H.vcS(r)/Math.SQRT2,1e-4),X=V/(Math.SQRT2*sig);
    const Fx=erf(X)-2*X/Math.sqrt(Math.PI)*Math.exp(-X*X);const lnL=this.lnL*Math.log(1+H.M/S.M);// Coulomb logaritması ln(1 + M_ev/M_uydu) × çarpan
    const Ms=S.Menc(r);// uydunun ayrılık içinde kalan kütlesi: dış halesi iz bırakmaz
    let ad=4*Math.PI*G*G*Ms*lnL*rho*Fx/(V*V*V);const mu=S.M*H.M/(S.M+H.M);ad=Math.min(ad,0.25/this.dt*mu/S.M);// sert sönümü sınırla (bir adımda hızın en çok ~%25'i)
    const f=ad*S.M; // kuvvet büyüklüğü / V
    for(let c=0;c<3;c++){d[s][c]-=f*vr[c]/S.M;d[h][c]+=f*vr[c]/H.M;}}}
  // kilitli (birleşmiş) galaksiler: aynı ivme
  const grp={};for(let i=0;i<n;i++){const r=this.root(i);(grp[r]=grp[r]||[]).push(i);}
  for(const A of[a,d])for(const r in grp){const m=grp[r];if(m.length<2)continue;let M=0,s=[0,0,0];for(const i of m){M+=gs[i].M;for(let c=0;c<3;c++)s[c]+=gs[i].M*A[i][c];}for(const i of m)for(let c=0;c<3;c++)A[i][c]=s[c]/M;}
  return{a,d};}
 Kg(){let K=0;for(const g of this.gal)K+=0.5*g.M*(g.v[0]**2+g.v[1]**2+g.v[2]**2);return K;}
 kick(A,h){const gs=this.gal;for(let i=0;i<gs.length;i++)for(let c=0;c<3;c++)gs[i].v[c]+=h*A.a[i][c];if(this.df){const K1=this.Kg();for(let i=0;i<gs.length;i++)for(let c=0;c<3;c++)gs[i].v[c]+=h*A.d[i][c];this.Wdf+=K1-this.Kg();}}
 root(i){let k=i,s=0;while(this.gal[k].lock>=0&&s++<8)k=this.gal[k].lock;return k;}
 energy(){const gs=this.gal,n=gs.length;let K=0,U=0;const seen={};
  for(let i=0;i<n;i++){const g=gs[i];K+=0.5*g.M*(g.v[0]**2+g.v[1]**2+g.v[2]**2);}
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){if(this.root(i)===this.root(j))continue;const A=gs[i],B=gs[j],r=Math.hypot(A.x[0]-B.x[0],A.x[1]-B.x[1],A.x[2]-B.x[2]);U+=Upair(A,B,r);}
  return{K,U,E:K+U};}
 mom(){const p=[0,0,0];for(const g of this.gal)for(let c=0;c<3;c++)p[c]+=g.M*g.v[c];return p;}
 com(){let M=0;const x=[0,0,0],v=[0,0,0];for(const g of this.gal){M+=g.M;for(let c=0;c<3;c++){x[c]+=g.M*g.x[c];v[c]+=g.M*g.v[c];}}return{x:x.map(q=>q/(M||1)),v:v.map(q=>q/(M||1)),M};}
 // parçacıkların ivmesi (bütün galaksilerin tam potansiyeli)
 pacc(j,o){o[0]=o[1]=o[2]=0;const X=this.x;for(const g of this.gal)g.acc(X[3*j]-g.x[0],X[3*j+1]-g.x[1],X[3*j+2]-g.x[2],o);}
 step(dt){dt=dt??this.dt;const gs=this.gal,h=dt/2;if(this.E0===null){this.E0=this.energy().E;this.Wdf=0;this.ga=null;}
  let A=this.ga||this.gacc();this.kick(A,h);
  const N=this.N,X=this.x,V=this.v,o=[0,0,0];
  for(let j=0;j<N;j++){this.pacc(j,o);V[3*j]+=h*o[0];V[3*j+1]+=h*o[1];V[3*j+2]+=h*o[2];}
  for(let i=0;i<gs.length;i++)for(let c=0;c<3;c++)gs[i].x[c]+=dt*gs[i].v[c];
  for(let j=0;j<3*N;j++)X[j]+=dt*V[j];
  A=this.gacc();this.ga=A;this.kick(A,h);
  for(let j=0;j<N;j++){this.pacc(j,o);V[3*j]+=h*o[0];V[3*j+1]+=h*o[1];V[3*j+2]+=h*o[2];}
  this.t+=dt;this.watch();}
 // olaylar: yakın geçiş (perisentr), birleşme
 watch(){const gs=this.gal;for(let i=0;i<gs.length;i++)for(let j=i+1;j<gs.length;j++){if(this.root(i)!==i||this.root(j)!==j)continue;const A=gs[i],B=gs[j];
   const d=Math.hypot(A.x[0]-B.x[0],A.x[1]-B.x[1],A.x[2]-B.x[2]),key=i+'-'+j,L=this.lastD||(this.lastD={});const p=L[key];
   const lastP=this.rp.filter(e=>e.i===i&&e.j===j).pop();
   if(p&&p.d1!==undefined&&p.d1<p.d0&&d>p.d1&&(!lastP||this.t-lastP.t>30)){this.events.push({t:this.t-this.dt,k:'peri',i,j,d:p.d1,v:p.v});this.rp.push({t:this.t-this.dt,d:p.d1,i,j});}
   if(p&&p.d1!==undefined&&p.d1>p.d0&&d<p.d1&&p.d1>20)this.events.push({t:this.t-this.dt,k:'apo',i,j,d:p.d1});
   const vr=Math.hypot(A.v[0]-B.v[0],A.v[1]-B.v[1],A.v[2]-B.v[2]);
   L[key]={d0:p?p.d1:undefined,d1:d,v:vr};
   // birleşme ölçütü: merkezler 1,5 kpc'den yakın ve göreli hız iki galaksinin merkezdeki kaçış hızının altında
   const vesc=Math.sqrt(2*(-A.phiS(0)-B.phiS(0))*0.25);
   if(this.df&&d<Math.max(1.5,0.12*Math.min(A.ah,B.ah))&&vr<0.6*vesc){const r=this.root(i)===i?j:i;const tg=r===j?i:j;const R=this.root(tg),S=gs[r];
    const M=gs[R].M+S.M;const cx=[0,0,0],cv=[0,0,0];const mem=[];for(let k=0;k<gs.length;k++){const rr=this.root(k);if(rr===R||rr===this.root(r))mem.push(k);}
    let MM=0;for(const k of mem){MM+=gs[k].M;for(let c=0;c<3;c++){cx[c]+=gs[k].M*gs[k].x[c];cv[c]+=gs[k].M*gs[k].v[c];}}
    const before=this.energy().E;
    for(const k of mem){for(let c=0;c<3;c++){gs[k].x[c]=cx[c]/MM;gs[k].v[c]=cv[c]/MM;}}
    gs[this.root(r)].lock=R;const after=this.energy().E;this.Wdf+=before-after;this.ga=null;
    this.events.push({t:this.t,k:'merge',i,j,d});this.merges++;}}}
 // yıldızların durumu: kendi galaksisine bağlı / başka galaksiye geçmiş / serbest (kuyruk, köprü)
 classify(){const gs=this.gal,X=this.x,V=this.v;let nb=0,nc=0,nf=0,nt=0;const ng=gs.length;
  for(let j=0;j<this.N;j++){let best=-1,bE=0;for(let i=0;i<ng;i++){const g=gs[i];const dx=X[3*j]-g.x[0],dy=X[3*j+1]-g.x[1],dz=X[3*j+2]-g.x[2];const r=Math.hypot(dx,dy,dz);
    const vv=(V[3*j]-g.v[0])**2+(V[3*j+1]-g.v[1])**2+(V[3*j+2]-g.v[2])**2;let ph=0;// birleşmiş grubun toplam potansiyeli
    if(this.root(i)!==i)continue;for(let k=0;k<ng;k++)if(this.root(k)===i)ph+=gs[k].phiS(r);
    const E=0.5*vv+ph;if(E<bE){bE=E;best=i;}}
   if(best<0){this.cur[j]=255;nf++;}else{this.cur[j]=best;if(this.root(this.own[j])===best){const g=gs[best],r=Math.hypot(X[3*j]-g.x[0],X[3*j+1]-g.x[1],X[3*j+2]-g.x[2]);// kendi galaksisine bağlı ama başlangıç yarıçapının çok dışına savrulmuş: kuyrukta
      if(r>2*this.r0[j]+8){nt++;this.cur[j]=254;}else nb++;}else nc++;}}
  const N=this.N||1;this.frac=[nb/N,nc/N,nf/N,nt/N];return this.frac;}
 // Yıldız oluşumu göstergesi: gaz parçacıklarının 3B ızgara yoğunluğundan Σ n^1.5 (Schmidt yasası, ρ^1,5) — başlangıca oranla
 sfrProxy(cell=1.5){const m=new Map();const X=this.x;let ng=0;for(let j=0;j<this.N;j++){if(this.kind[j]!==1)continue;ng++;
   const k=Math.floor(X[3*j]/cell)+','+Math.floor(X[3*j+1]/cell)+','+Math.floor(X[3*j+2]/cell);m.set(k,(m.get(k)||0)+1);}
  let s=0;for(const c of m.values())s+=Math.pow(c,1.5);return ng?s:0;}
 record(){const e=this.energy();const gs=this.gal;let d01=NaN,v01=NaN;if(gs.length>1){const A=gs[0],B=gs[1];d01=Math.hypot(A.x[0]-B.x[0],A.x[1]-B.x[1],A.x[2]-B.x[2]);v01=Math.hypot(A.v[0]-B.v[0],A.v[1]-B.v[1],A.v[2]-B.v[2])/KMS;}
  const sp=this.sfrProxy();if(this.sfr0===null||this.sfr0===0)this.sfr0=sp||null;this.sfr=this.sfr0?sp/this.sfr0:0;this.classify();
  const ds=[];for(let i=0;i<gs.length;i++)for(let j=i+1;j<gs.length;j++)ds.push(Math.hypot(gs[i].x[0]-gs[j].x[0],gs[i].x[1]-gs[j].x[1],gs[i].x[2]-gs[j].x[2]));
  const row={t:this.t,d01,v01,ds,K:e.K,U:e.U,E:e.E,W:this.Wdf,E0:this.E0??e.E,fb:this.frac[0],fc:this.frac[1],ff:this.frac[2],ft:this.frac[3],sfr:this.sfr};this.hist.push(row);if(this.hist.length>4000)this.hist.splice(0,this.hist.length-4000);return row;}
 run(T,rec=0){let k=0;const n=Math.round(T/this.dt);for(let s=0;s<n;s++){this.step();if(rec&&++k%rec===0)this.record();}return this;}
}

// İki galaksi için yörünge başlangıcı: ayrılık d0, merkezler arası en yakın mesafe rp, sonsuzdaki göreli hız vinf (km/s; negatif → bağlı)
// Kütle merkezi orijinde, yörünge xy düzleminde; perisentr yönü ve zamanı iki-cisim integrasyonuyla bulunur.
function orbitIC(A,B,d0,rp,vinf){const M=A.M+B.M,mu=A.M*B.M/M,v=vinf*KMS,E=0.5*mu*v*Math.abs(v);
 const Ur=r=>Upair(A,B,r);const vp=Math.sqrt(Math.max(0,2*(E-Ur(rp))/mu)),L=mu*rp*vp;
 const vt=L/(mu*d0),vr2=2*(E-Ur(d0))/mu-vt*vt;if(vr2<0)return null;const vr=-Math.sqrt(vr2);
 // göreli konum (B − A) = (d0,0,0), göreli hız (vr, vt, 0)
 const rel={x:[d0,0,0],v:[vr,vt,0]};
 // iki cisim integrasyonu: perisentr
 let x=rel.x.slice(),u=rel.v.slice(),t=0,dt=0.5,prev=d0,peri=null;const acc=(x)=>{const r=Math.hypot(...x);const f=-dUpair(A,B,r)/(mu*r);return x.map(q=>q*f);};
 let a=acc(x);for(let s=0;s<40000;s++){for(let c=0;c<3;c++)u[c]+=0.5*dt*a[c];for(let c=0;c<3;c++)x[c]+=dt*u[c];a=acc(x);for(let c=0;c<3;c++)u[c]+=0.5*dt*a[c];t+=dt;const r=Math.hypot(...x);if(r>prev){peri={t:t-dt,r:prev,dir:norm3(x)};break;}prev=r;}
 const fa=B.M/M,fb=A.M/M;
 return{xA:rel.x.map(q=>-fa*q),vA:rel.v.map(q=>-fa*q),xB:rel.x.map(q=>fb*q),vB:rel.v.map(q=>fb*q),vp,peri,E,L,mu};}
// Toomre açıları: i (disk düzlemi ile yörünge düzlemi arası; 0 = aynı yönde dönen, 180 = ters), ω (düğüm çizgisinden perisentre açı)
function toomreN(i,w,peri){const h=[0,0,1],p=peri?peri.dir:[1,0,0];const W=-w*Math.PI/180;const l=[p[0]*Math.cos(W)-p[1]*Math.sin(W),p[0]*Math.sin(W)+p[1]*Math.cos(W),0];
 const I=i*Math.PI/180,lh=cross(l,h);return norm3([h[0]*Math.cos(I)+lh[0]*Math.sin(I),h[1]*Math.cos(I)+lh[1]*Math.sin(I),h[2]*Math.cos(I)+lh[2]*Math.sin(I)]);}

// Hazır senaryolar. g: galaksi listesi (tür, ölçek, parçacık sayısı, Toomre açıları), o: yörünge (d0, rp, vinf), T: önerilen süre (Myr)
const PRE=[
 {k:'pro',kd:'Toomre: aynı yönde',ad:'Toomre: aynı yönde dönen geçiş',T:900,cam:{yaw:0,pitch:0,zoom:1.6},g:[['pt',1,2200,0,0],['pt',1,0,0,0]],o:[100,22,0],df:false,
  not:'Toomre ve Toomre (1972) düzeni: nokta kütleli iki galaksi, birinde parçacık diski var; disk yörüngeyle aynı yönde dönüyor. Uzun bir gelgit kuyruğu ve öbür galaksiye uzanan bir köprü oluşur.'},
 {k:'retro',kd:'Toomre: ters yönde',ad:'Ters yönde dönen geçiş',T:900,cam:{yaw:0,pitch:0,zoom:1.6},g:[['pt',1,2200,180,0],['pt',1,0,0,0]],o:[100,22,0],df:false,
  not:'Aynı geçiş, ama disk yörüngeye ters dönüyor. Yıldızlar pertürbe eden galaksiyle “rezonansa” giremez: kuyruk neredeyse hiç oluşmaz. Toomre’lerin ana bulgularından biri.'},
 {k:'ant',kd:'Anten',ad:'Anten galaksileri (NGC 4038/39)',T:1400,cam:{yaw:20,pitch:-55,zoom:1.5},g:[['mw',1,2600,60,-30],['mw',1,2600,60,-30]],o:[140,10,-60],df:true,
  not:'Eşit kütleli iki gaz zengini sarmal, eğik disklerle yakın geçiş yapıyor. İlk geçişten yaklaşık 300–600 milyon yıl sonra iki uzun, kavisli kuyruk “anten” görünümü verir; sürtünme galaksileri birleştirir. Uzaklık ≈ 22 Mpc (Schweizer ve ark. 2008).'},
 {k:'mice',kd:'Fareler',ad:'Fareler (NGC 4676)',T:900,cam:{yaw:0,pitch:-35,zoom:1.4},g:[['mw',0.9,2400,25,-60],['mw',0.9,2400,-25,-60]],o:[110,14,0],df:true,
  not:'Benzer iki sarmal, ilk geçişten hemen sonra: her birinin arkasından düz, uzun bir kuyruk uzanır (fare kuyrukları). Yaklaşık 300 milyon ışık yılı uzakta, Berenis’in Saçı takımyıldızında.'},
 {k:'m51',kd:'Girdap (M51)',ad:'Girdap (M51 + NGC 5195)',T:700,cam:{yaw:0,pitch:-20,zoom:1.5},g:[['mw',1,3000,15,0],['dE',6,400,0,0]],o:[100,20,0],df:true,
  not:'Kütlesi büyük galaksinin yaklaşık üçte biri olan bir eşlik eden galaksi, diskin hemen dışından geçiyor. Gelgit iki belirgin sarmal kol uyandırır, biri eşlik edene uzanan köprüdür. M51’in uzaklığı 8,58 Mpc (McQuinn ve ark. 2016).'},
 {k:'cart',kd:'Araba tekerleği',ad:'Araba tekerleği (halka galaksi)',T:450,cam:{yaw:0,pitch:0,zoom:2.4},g:[['mw',1,3200,0,0],['dE',3,300,0,0]],o:[0,0,0],df:false,head:{d:60,v:420,b:1.5},
  not:'Küçük ama yoğun bir galaksi, diskin tam ortasından, diske dik olarak geçiyor. Kısa süreli ek çekim yıldızları içe çeker, sonra hepsi birlikte dışa geri sekip genişleyen bir halka dalgası yapar. Gerçek Araba Tekerleği galaksisinde halka ≈ 53 km/s ile genişliyor (Higdon 1996, HI).'},
 {k:'tad',kd:'İribaş',ad:'İribaş (UGC 10214)',T:900,cam:{yaw:0,pitch:-30,zoom:1.3},g:[['mw',1.2,3000,20,0],['dE',8,300,0,0]],o:[130,13,0],df:false,
  not:'Küçük bir galaksi, büyük sarmalın yanından hızla ve eğik geçiyor. Tek bir uzun kuyruk ve tek taraflı bozulma: “iribaş” şekli. Gerçek galaksi ≈ 420 milyon ışık yılı uzakta; kuyruğu 280.000 ışık yılından uzun.'},
 {k:'mwm31',kd:'Samanyolu–Andromeda',ad:'Samanyolu–Andromeda',T:9000,cam:{yaw:0,pitch:-60,zoom:0.08},g:[['mw',1,2200,30,0,{Mh:110,ah:38}],['m31',1,2200,-60,120,{Mh:160,ah:45}]],o:[770,0,0],df:true,mw:true,dt:2,
  not:'Gerçek başlangıç koşulları: uzaklık ≈ 770 kpc, Andromeda bize 109 km/s ile yaklaşıyor, yanal hızı ≈ 17 km/s (van der Marel ve ark. 2012). Model kütleleri: Samanyolu ≈ 1,2 × 10¹², Andromeda ≈ 1,7 × 10¹² M☉. Bu kütlelerle ilk yakın geçiş yaklaşık 4 milyar yıl sonra, birleşme ondan 2–3 milyar yıl sonra olur; ama kütleler ve yanal hız belirsiz: Sawala ve ark. (2025) 10 milyar yılda birleşme olasılığını ≈ %50 buldu.'},
 {k:'shell',kd:'Kabuklu eliptik',ad:'Kabuklu eliptik (radyal düşüş)',T:3000,cam:{yaw:0,pitch:0,zoom:0.9},g:[['ell',1,0,0,0],['m33',0.5,2800,20,0,{Mh:0.4,ah:3}]],o:null,drop:{d:60,vt:6},df:false,
  not:'Küçük bir disk galaksisi dev bir eliptiğe neredeyse doğrudan düşüyor. Parçalanan yıldızlar dev galaksinin içinde ileri geri salınır; dönüş noktalarında yığılarak iç içe kabuklar oluştururlar (Quinn 1984). NGC 3923 gibi galaksilerde 20’den fazla kabuk görülür.'},
 {k:'fly',kd:'Hızlı geçiş',ad:'Hızlı geçiş (küme içi)',T:500,cam:{yaw:0,pitch:-30,zoom:1.2},g:[['mw',1,2600,30,0],['mw',1,2600,-30,0]],o:[260,25,900],df:false,
  not:'Galaksi kümelerinde galaksiler birbirinin yanından 1000 km/s’den hızlı geçer. Yakın geçişe rağmen etkileşim süresi kısa olduğundan gelgit etkisi zayıftır: diskler yalnız biraz bozulur. Etkinin hız ile nasıl azaldığını Tarayıcı aracında ölç.'},
 {k:'minor',kd:'Uydu yutma',ad:'Küçük birleşme (uydu yutma)',T:4000,cam:{yaw:0,pitch:-70,zoom:1.2},g:[['mw',1,2400,0,0],['lmc',1,1200,60,30]],o:[90,25,-60],df:true,
  not:'LMC benzeri bir uydu Samanyolu benzeri galaksinin çevresinde dolanıyor. Dinamik sürtünme yörüngeyi yavaşça küçültür; gelgit uydunun yıldızlarını yörünge boyunca akıntılara (stellar stream) dönüştürür.'},
 {k:'grp',kd:'Sıkı grup',ad:'Sıkı grup (dört galaksi)',T:3000,cam:{yaw:0,pitch:-50,zoom:0.9},g:[['mw',0.8,1300,30,0],['mw',0.6,1100,120,60],['m33',1.5,900,70,200],['mw',0.7,1100,150,300]],o:null,df:true,grp:true,
  not:'Stephan’ın Beşlisi ya da Hickson sıkı grupları gibi: dört galaksi birbirine yakın ve yavaş. Birkaç yakın geçişten sonra çoğu birleşir; aradan ortak bir gelgit artığı ve dağınık yıldızlar kalır.'}
];
// Senaryoyu kur
function build(p,o={}){const S=new Sim({df:p.df,dt:p.dt||1});const np=o.np??1;const gs=p.g.map(([t,s,n,i,w,ov],k)=>new Gal(t,{scale:s,ov,np:Math.round(n*np),col:k,seed:(o.seed??1)*31+k}));
 if(p.mw){// Samanyolu–Andromeda: göreli hız 109,3 km/s radyal, 17 km/s yanal (van der Marel ve ark. 2012)
  const A=gs[0],B=gs[1],M=A.M+B.M,fa=B.M/M,fb=A.M/M,d=770,vr=-109.3*KMS,vt=17*KMS;
  A.x=[-fa*d,0,0];B.x=[fb*d,0,0];A.v=[-fa*vr,-fa*vt,0];B.v=[fb*vr,fb*vt,0];A.n=nrmTP(p.g[0][3],p.g[0][4]);B.n=nrmTP(p.g[1][3],p.g[1][4]);}
 else if(p.head){// kafa kafaya: küçük galaksi diskin eksenine yakın, diske dik
  const A=gs[0],B=gs[1],M=A.M+B.M,fa=B.M/M,fb=A.M/M,h=p.head,v=h.v*KMS;A.x=[0,0,0];B.x=[h.b,0,h.d];A.n=[0,0,1];
  // B'yi sonsuzdan v ile gelmiş gibi: enerji korunumundan d'deki hız
  const mu=A.M*B.M/M,E=0.5*mu*v*v,vd=Math.sqrt(2*(E-Upair(A,B,h.d))/mu);A.v=[0,0,fa*vd];B.v=[0,0,-fb*vd];A.x=[-fa*h.b,0,-fa*h.d];B.x=[fb*h.b,0,fb*h.d];}
 else if(p.drop){// durgun bırakılan uydu: d uzaklıktan, küçük yanal hızla (Quinn 1984)
  const A=gs[0],B=gs[1],M=A.M+B.M,fa=B.M/M,fb=A.M/M,d=p.drop.d,vt=p.drop.vt*KMS;A.x=[-fa*d,0,0];B.x=[fb*d,0,0];A.v=[0,-fa*vt,0];B.v=[0,fb*vt,0];B.n=nrmTP(p.g[1][3],p.g[1][4]);}
 else if(p.grp){const rn=mulberry(91);const pos=[[0,0,0],[70,25,-10],[-40,60,20],[20,-75,-15]],vel=[[0,0,0],[-40,60,10],[70,-20,-20],[30,60,15]];
  gs.forEach((g,k)=>{g.x=pos[k].slice();g.v=vel[k].map(q=>q*KMS);g.n=nrmTP(p.g[k][3],p.g[k][4]);});const M=gs.reduce((s,g)=>s+g.M,0);const cv=[0,1,2].map(c=>gs.reduce((s,g)=>s+g.M*g.v[c],0)/M),cx=[0,1,2].map(c=>gs.reduce((s,g)=>s+g.M*g.x[c],0)/M);gs.forEach(g=>{for(let c=0;c<3;c++){g.v[c]-=cv[c];g.x[c]-=cx[c];}});}
 else{const [d0,rp,vinf]=p.o;const ic=orbitIC(gs[0],gs[1],d0,rp,vinf);gs[0].x=ic.xA;gs[0].v=ic.vA;gs[1].x=ic.xB;gs[1].v=ic.vB;
  gs[0].n=toomreN(p.g[0][3],p.g[0][4],ic.peri);gs[1].n=toomreN(p.g[1][3],p.g[1][4],ic.peri);S.ic=ic;}
 for(const g of gs)S.add(g);S.preset=p.k;return S;}

// ---------- Öz-kütleçekimli doğrudan N-cisim (Hénon birimleri: G = M = 1, E = −1/4) ----------
function plummer(N,seed,o={}){const rn=mulberry(seed),m=1/N,x=new Float64Array(3*N),v=new Float64Array(3*N);const a=3*Math.PI/16;// virial yarıçap 1 için Plummer ölçeği
 for(let i=0;i<N;i++){let r;do{r=1/Math.sqrt(Math.pow(rn(),-2/3)-1);}while(r>12);
  const u=[2*rn()-1,0,0];const ph=2*Math.PI*rn(),s=Math.sqrt(1-u[0]*u[0]);x[3*i]=a*r*u[0];x[3*i+1]=a*r*s*Math.cos(ph);x[3*i+2]=a*r*s*Math.sin(ph);
  let q,y;do{q=rn();y=0.1*rn();}while(y>q*q*Math.pow(1-q*q,3.5));const ve=Math.SQRT2*Math.pow(1+r*r,-0.25),V=q*ve/Math.sqrt(a);
  const c2=2*rn()-1,s2=Math.sqrt(1-c2*c2),p2=2*Math.PI*rn();v[3*i]=V*c2;v[3*i+1]=V*s2*Math.cos(p2);v[3*i+2]=V*s2*Math.sin(p2);}
 // kütle merkezine taşı
 const cm=[0,0,0],cv=[0,0,0];for(let i=0;i<N;i++)for(let c=0;c<3;c++){cm[c]+=x[3*i+c]/N;cv[c]+=v[3*i+c]/N;}for(let i=0;i<N;i++)for(let c=0;c<3;c++){x[3*i+c]-=cm[c];v[3*i+c]-=cv[c];}
 const q=o.Q??1;for(let i=0;i<3*N;i++)v[i]*=q;return{x,v,m:new Float64Array(N).fill(m),N};}
// düzgün yoğunluklu küre (yarıçap 1), küçük rastgele hızlar: soğuk çöküş deneyi (van Albada 1982)
function uniformSphere(N,seed,q=0){const rn=mulberry(seed),x=new Float64Array(3*N),v=new Float64Array(3*N);
 for(let i=0;i<N;i++){let a,b,c;do{a=2*rn()-1;b=2*rn()-1;c=2*rn()-1;}while(a*a+b*b+c*c>1);x[3*i]=a;x[3*i+1]=b;x[3*i+2]=c;if(q){v[3*i]=gauss(rn)*q;v[3*i+1]=gauss(rn)*q;v[3*i+2]=gauss(rn)*q;}}
 return{x,v,m:new Float64Array(N).fill(1/N),N};}
class NB{
 constructor(P,eps=0.03){this.N=P.N;this.x=P.x;this.v=P.v;this.m=P.m;this.eps=eps;this.a=new Float64Array(3*this.N);this.t=0;this.acc();this.E0=this.energy().E;this.tag=P.tag||new Uint8Array(this.N);}
 acc(){const N=this.N,x=this.x,a=this.a,e2=this.eps*this.eps,m=this.m;a.fill(0);let W=0;
  for(let i=0;i<N;i++){const xi=x[3*i],yi=x[3*i+1],zi=x[3*i+2];let ax=0,ay=0,az=0;
   for(let j=i+1;j<N;j++){const dx=x[3*j]-xi,dy=x[3*j+1]-yi,dz=x[3*j+2]-zi,r2=dx*dx+dy*dy+dz*dz+e2,ir=1/Math.sqrt(r2),ir3=ir*ir*ir;
    ax+=m[j]*dx*ir3;ay+=m[j]*dy*ir3;az+=m[j]*dz*ir3;a[3*j]-=m[i]*dx*ir3;a[3*j+1]-=m[i]*dy*ir3;a[3*j+2]-=m[i]*dz*ir3;W-=m[i]*m[j]*ir;}
   a[3*i]+=ax;a[3*i+1]+=ay;a[3*i+2]+=az;}this.W=W;}
 step(dt){const N=this.N,x=this.x,v=this.v,a=this.a,h=dt/2;for(let i=0;i<3*N;i++){v[i]+=h*a[i];x[i]+=dt*v[i];}this.acc();for(let i=0;i<3*N;i++)v[i]+=h*a[i];this.t+=dt;}
 energy(){let K=0;for(let i=0;i<this.N;i++)K+=0.5*this.m[i]*(this.v[3*i]**2+this.v[3*i+1]**2+this.v[3*i+2]**2);this.acc();return{K,W:this.W,E:K+this.W,Q:2*K/Math.abs(this.W)};}
 lag(fs=[0.1,0.5,0.9]){const N=this.N,cm=[0,0,0];let M=0;for(let i=0;i<N;i++){M+=this.m[i];for(let c=0;c<3;c++)cm[c]+=this.m[i]*this.x[3*i+c];}for(let c=0;c<3;c++)cm[c]/=M;
  const r=[];for(let i=0;i<N;i++)r.push(Math.hypot(this.x[3*i]-cm[0],this.x[3*i+1]-cm[1],this.x[3*i+2]-cm[2]));r.sort((a,b)=>a-b);return fs.map(f=>r[Math.min(N-1,Math.floor(f*N))]);}
}
function nbSetup(k,N,seed=3){
 if(k==='eq')return plummer(N,seed);
 if(k==='cold')return uniformSphere(N,seed,0);
 if(k==='warm')return plummer(N,seed,{Q:0.4});
 if(k==='hot')return plummer(N,seed,{Q:1.25});
 // iki Plummer küresi: birleşme (kütle merkezleri ±1,5, hafif yanal hız)
 const h=Math.floor(N/2),A=plummer(h,seed),B=plummer(N-h,seed+7);const x=new Float64Array(3*N),v=new Float64Array(3*N),m=new Float64Array(N),tag=new Uint8Array(N);
 const off=k==='mergeOff'?0.6:0.15,vv=k==='mergeOff'?0.18:0.25;
 for(let i=0;i<h;i++){for(let c=0;c<3;c++){x[3*i+c]=A.x[3*i+c]*0.6;v[3*i+c]=A.v[3*i+c]/Math.sqrt(0.6*2);}x[3*i]-=1.6;x[3*i+1]-=off;v[3*i]+=vv;m[i]=0.5/h;}
 for(let i=0;i<N-h;i++){const j=h+i;for(let c=0;c<3;c++){x[3*j+c]=B.x[3*i+c]*0.6;v[3*j+c]=B.v[3*i+c]/Math.sqrt(0.6*2);}x[3*j]+=1.6;x[3*j+1]+=off;v[3*j]-=vv;m[j]=0.5/(N-h);tag[j]=1;}
 return{x,v,m,N,tag};}

// ---------- Hesap araçları ----------
const CALC={
 // Jacobi (gelgit) yarıçapı: r_J = D (m / 3M)^(1/3) (nokta kütleler)
 jacobi:(m,M,D)=>D*Math.cbrt(m/(3*M)),
 // dürtü yaklaşımı: hızla geçen M kütleli cismin b uzaklıkta durgun bir yıldıza verdiği hız: Δv = 2GM/(bV)
 kick:(M,b,V)=>2*G*M/(b*V),
 // Chandrasekhar sürtünmesiyle tekil izotermal halede dairesel yörüngenin batma süresi (Binney ve Tremaine 2008, denk. 8.13)
 tfric:(ri,vc,M,lnL)=>1.17/lnL*ri*ri*vc/(G*M),
 // dinamik süre (bir dolanım): 2πr/v
 tdyn:(r,v)=>2*Math.PI*r/v,
 // yıldız çarpışma olasılığı: P = n σ L (σ = π(2R)², kütleçekimsel odaklama ile çarpan 1+ (v_esc/v)²)
 starHit:(npc3,Rsun,Lpc,vkms)=>{const R=Rsun*2.2546e-8;const sig=Math.PI*(2*R)**2*(1+(617.7*Math.sqrt(1/Rsun)/vkms)**2/2);return npc3*sig*Lpc;},
 // ışık yılı – kpc
 kpc2ly:k=>k*3261.56
};
// Düz dönme eğrisi olan bir galaksinin r yarıçapı içindeki kütlesi: M = v²r/G
const Menc=(vkms,r)=>(vkms*KMS)**2*r/G;

// --- Tarayıcı: bir parametre değiştikçe kuyruktaki yıldız oranı ---
function scan(param,val,o={}){const base=JSON.parse(JSON.stringify(PRE.find(p=>p.k==='pro')));base.g[0][2]=o.np||700;base.df=false;
 if(param==='rp')base.o=[100,val,0];if(param==='inc')base.g[0][3]=val;if(param==='vinf')base.o=[140,22,val];if(param==='mr')base.g[1][1]=val;
 const S=build(base);const ic=S.ic;const T=(ic&&ic.peri?ic.peri.t:150)+(o.after??300);S.run(T);S.classify();return{ff:S.frac[2],fc:S.frac[1],fb:S.frac[0],tp:ic&&ic.peri?ic.peri.t:NaN};}

async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));const ok=b=>b?'geçti':'KALDI';
 // 1 Kepler: iki nokta kütle (çok küçük ölçek) elips yörünge periyodu
 {const A=new Gal('pt',{np:0,ab:0.01}),B=new Gal('pt',{np:0,ab:0.01});A.Mb=B.Mb=10;const S=new Sim({df:false,dt:0.25});const M=20,a=60,e=0.5,rp=a*(1-e),vp=Math.sqrt(G*M*(1+e)/rp);
  A.x=[-rp/2,0,0];B.x=[rp/2,0,0];A.v=[0,-vp/2,0];B.v=[0,vp/2,0];S.add(A);S.add(B);const T=2*Math.PI*Math.sqrt(a**3/(G*M));
  let tp=[];let p0=null,p1=null;for(let s=0;s<Math.round(2.2*T/0.25);s++){S.step();const d=Math.hypot(B.x[0]-A.x[0],B.x[1]-A.x[1]);if(p1!==null&&p1<p0&&d>p1)tp.push(S.t-0.25);p0=p1;p1=d;}
  const Tm=tp.length>1?tp[1]-tp[0]:NaN;push(['Kepler yörüngesi','iki nokta kütle, a = 60 kpc, e = 0,5','dolanım süresi',f(Tm,1)+' Myr','2π√(a³/GM) = '+f(T,1)+' Myr',ok(Math.abs(Tm/T-1)<0.005)]);}
 await tick();
 // 2 Enerji ve momentum korunumu (sürtünme kapalı, iki genişlemiş galaksi, 3 milyar yıl)
 {const p=PRE.find(q=>q.k==='pro');const S=build(p,{np:0});S.dt=1;const e0=S.energy(),E0=e0.E,P0=S.mom();S.run(3000);const E1=S.energy().E,P1=S.mom();const dE=Math.abs(E1-E0)/Math.abs(e0.U),dP=Math.hypot(P1[0]-P0[0],P1[1]-P0[1],P1[2]-P0[2]);
  push(['Enerji korunumu','iki galaksi, sürtünme kapalı, dt = 1 Myr, 3 milyar yıl','|ΔE| / |U₀|',f(dE*1e6,2)+' × 10⁻⁶','< 10⁻⁴ (simplektik leapfrog)',ok(dE<1e-4)]);
  push(['Momentum korunumu','aynı','|Δp| (10¹⁰ M☉·kpc/Myr)',dP.toExponential(1).replace('.',','),'≈ 0 (eşit ve zıt kuvvetler)',ok(dP<1e-10)]);}
 // 3 Hernquist + MN: sayısal türev = analitik ivme
 {const g=new Gal('mw',{n:norm3([0.3,0.2,1])});const p=[5.1,-3.2,1.7],o=[0,0,0];g.acc(...p,o);const h=1e-4;const num=[0,1,2].map(c=>{const a=p.slice(),b=p.slice();a[c]+=h;b[c]-=h;return-(g.pot(...a)-g.pot(...b))/(2*h);});
  const err=Math.hypot(num[0]-o[0],num[1]-o[1],num[2]-o[2])/Math.hypot(...o);push(['Potansiyel ve kuvvet tutarlı','Hernquist çekirdek + Miyamoto–Nagai disk + Hernquist hale, eğik disk','|a − (−∇Φ)| / |a|',f(err*1e6,2)+' × 10⁻⁶','< 10⁻⁵',ok(err<1e-5)]);}
 await tick();
 // 4 Samanyolu dönme eğrisi
 {const g=new Gal('mw');const v8=g.vcDisk(8.122)/KMS;const rs=[6,10,15,20,25];const dev=rs.map(R=>g.vcDisk(R)/KMS-(229-1.7*(R-8.122)));const mx=Math.max(...dev.map(Math.abs));
  push(['Samanyolu dönme eğrisi','model, Güneş’in yarıçapı R₀ = 8,12 kpc','v_c(R₀); 6–25 kpc’de en büyük sapma',f(v8,1)+' km/s; '+f(mx,1)+' km/s','229,0 km/s, eğim −1,7 km/s/kpc (Eilers ve ark. 2019); sapma < 12 km/s',ok(Math.abs(v8-229)<6&&mx<12)]);}
 // 5 Disk kararlılığı: yalnız bir galaksi, 2 milyar yıl
 {const S=new Sim({df:false,dt:1});const g=new Gal('mw',{np:1200});S.add(g);const r0=[];for(let j=0;j<S.N;j++)if(S.kind[j]!==2)r0.push([j,S.r0[j]]);S.run(2000);
  let s=0,n=0;for(const[j,r]of r0){const R=Math.hypot(S.x[3*j],S.x[3*j+1]);s+=Math.abs(R-r)/r;n++;}const m=s/n;S.classify();
  push(['Yalnız galaksi kararlı','Samanyolu benzeri disk, 1.200 yıldız, 2 milyar yıl (≈ 8 dolanım)','yarıçapta ortalama göreli değişim; bağlı oran','%'+f(m*100,1)+'; %'+f(S.frac[0]*100,1),'< %8 (küçük hız dağılımından); %100 bağlı',ok(m<0.08&&S.frac[0]>0.999)]);}
 await tick();
 // 6 Perisentr mesafesi: istenen rp = ölçülen
 {const p=PRE.find(q=>q.k==='ant');const S=build(p,{np:0});S.df=false;S.run(900);const e=S.rp[0];push(['Yörünge kurulumu','Anten senaryosu, sürtünme kapalı, istenen en yakın mesafe 10 kpc','ölçülen en yakın mesafe; zamanı',f(e.d,2)+' kpc; '+f(e.t,0)+' Myr','10 kpc; iki-cisim integrasyonu '+f(S.ic.peri.t,0)+' Myr',ok(Math.abs(e.d-10)<0.15&&Math.abs(e.t-S.ic.peri.t)<3)]);}
 // 7 Dürtü yaklaşımı: hızlı geçişte tek yıldıza verilen hız
 {const A=new Gal('pt',{np:0,ab:0.02});A.Mb=10;const S=new Sim({df:false,dt:0.05});const b=10,V=3000*KMS;A.x=[-300,b,0];A.v=[V,0,0];S.add(A);
  const j=S.alloc(1);S.x.set([0,0,0],0);S.v.set([0,0,0],0);S.own[j]=0;S.cur[j]=0;S.kind[j]=0;S.run(600/V);const dv=Math.hypot(S.v[0],S.v[1],S.v[2]);const th=CALC.kick(10,b,V);
  push(['Dürtü yaklaşımı','10¹¹ M☉ nokta kütle, b = 10 kpc, V = 3000 km/s','yıldıza verilen hız Δv',f(dv/KMS,2)+' km/s','2GM/(bV) = '+f(th/KMS,2)+' km/s',ok(Math.abs(dv/th-1)<0.03)]);}
 await tick();
 // 8 Toomre: aynı yönde ≫ ters yönde
 {const r=[];for(const k of['pro','retro']){const p=PRE.find(q=>q.k===k);const S=build(p,{np:0.45});S.run(700);S.classify();r.push(S.frac[2]+S.frac[1]);}
  push(['Toomre: dönüş yönü','eşit kütle, parabolik, en yakın 22 kpc, 700 Myr','kuyruk + köprüdeki yıldız oranı: aynı yön / ters yön','%'+f(r[0]*100,1)+' / %'+f(r[1]*100,1),'aynı yönde çok daha fazla (en az 4 kat)',ok(r[0]>4*r[1]&&r[0]>0.08)]);}
 await tick();
 // 9 Dinamik sürtünme: enerji hep azalır, bağlı çift birleşir
 {const p=PRE.find(q=>q.k==='ant');const S=build(p,{np:0});S.dt=0.5;let mono=true,Eprev=S.energy().E+0,bal=0;S.run(1);for(let k=0;k<5200;k++){S.step();const en=S.energy(),e=en.E;if(!S.merges){if(e>Eprev+1e-9*Math.abs(Eprev))mono=false;bal=Math.max(bal,Math.abs(e+S.Wdf-S.E0)/Math.abs(en.U));}Eprev=e;}
  const mg=S.events.find(e=>e.k==='merge');
  push(['Dinamik sürtünme','Anten senaryosu, sürtünme açık, dt = 0,5 Myr','birleşme zamanı; enerji bütçesi en büyük |E + W_sürt − E₀| / |U|',mg?f(mg.t,0)+' Myr; '+f(bal*1e3,2)+' × 10⁻³':'birleşmedi','birleşir; yörünge enerjisi tekdüze azalır; bütçe < 5 × 10⁻³',ok(!!mg&&mono&&bal<5e-3)]);}
 await tick();
 // 10 Samanyolu–Andromeda
 {const p=PRE.find(q=>q.k==='mwm31');const S=build(p,{np:0});S.dt=2;S.run(9000);const pe=S.rp[0],mg=S.events.find(e=>e.k==='merge');
  push(['Samanyolu–Andromeda','770 kpc, 109,3 km/s yaklaşma, 17 km/s yanal, sürtünme açık','ilk yakın geçiş; birleşme',pe?f(pe.t/1000,2)+' milyar yıl ('+f(pe.d,0)+' kpc); '+(mg?f(mg.t/1000,1)+' milyar yıl':'yok'):'–','van der Marel ve ark. 2012: 3,87 (+0,42/−0,32) milyar yıl, birleşme 5,86 (+1,61/−0,72)',ok(pe&&pe.t>3300&&pe.t<4600&&mg&&mg.t>4500&&mg.t<8000)]);}
 await tick();
 // 11 Plummer küresi viryel dengede kalır
 {const nb=new NB(plummer(400,5),0.05);const e0=nb.energy();const l0=nb.lag();for(let k=0;k<800;k++)nb.step(0.01);const e1=nb.energy(),l1=nb.lag();
  push(['Plummer küresi dengede','400 parçacık, ε = 0,05, 8 N-cisim zaman birimi (≈ 3 geçiş süresi)','2K/|W| başta → sonda; |ΔE/E|; yarı kütle yarıçapı',f(e0.Q,2)+' → '+f(e1.Q,2)+'; '+f(Math.abs(e1.E/e0.E-1)*100,2)+'%; '+f(l0[1],2)+' → '+f(l1[1],2),'≈ 1 (viryel); < %1; ≈ 0,77 (kuramsal, ε = 0)',ok(Math.abs(e1.Q-1)<0.15&&Math.abs(e1.E/e0.E-1)<0.01&&Math.abs(l1[1]/l0[1]-1)<0.15)]);}
 await tick();
 // 12 Soğuk çöküş viryelleşir
 {const nb=new NB(uniformSphere(400,6),0.05);const e0=nb.energy();let qmax=0;for(let k=0;k<600;k++){nb.step(0.005);if(k%5===0)qmax=Math.max(qmax,nb.energy().Q);}const qs=[];for(let k=0;k<1000;k++){nb.step(0.005);if(k%50===0)qs.push(nb.energy().Q);}const qm=qs.slice(-10).reduce((a,b)=>a+b,0)/10,e1=nb.energy();
  push(['Soğuk çöküş (şiddetli durulma)','400 parçacık, düzgün küre, başta hareketsiz, ε = 0,05','2K/|W|: tepe; son 2,5 birimde ortalama; |ΔE/E|',f(qmax,2)+'; '+f(qm,2)+'; '+f(Math.abs(e1.E/e0.E-1)*100,1)+'%','tepe > 1,5, sonra ≈ 1’e oturur (viryel teoremi)',ok(qmax>1.5&&Math.abs(qm-1)<0.25&&Math.abs(e1.E/e0.E-1)<0.05)]);}
 await tick();
 // 13 Jacobi yarıçapı
 {const rJ=CALC.jacobi(1,100,50);push(['Gelgit (Jacobi) yarıçapı','m = 10¹⁰, M = 10¹² M☉, D = 50 kpc','r_J = D (m/3M)^⅓',f(rJ,2)+' kpc','50 × (1/300)^⅓ = 7,47 kpc',ok(Math.abs(rJ-7.469)<0.01)]);}
 // 14 Yıldız çarpışması: güneş benzeri yıldız, 0,1 yıldız/pc³, 1 kpc yol, 300 km/s
 {const P=CALC.starHit(0.1,1,1000,300);push(['Yıldızlar çarpışmaz','0,1 yıldız/pc³, Güneş yarıçapı, 1 kpc yol, 300 km/s','bir yıldızın çarpma olasılığı',P.toExponential(1).replace('.',','),'≈ 10⁻¹² mertebesi',ok(P>1e-13&&P<1e-11)]);}
 return rows;}

if(typeof module!=='undefined')module.exports={KMS,G,TYPES,GCOL,Gal,Sim,Upair,dUpair,erf,orbitIC,toomreN,PRE,build,plummer,uniformSphere,NB,nbSetup,CALC,Menc,scan,runTests,mulberry,nrmTP,tpN,norm3,cross,dot3};
/*CORE-END*/
