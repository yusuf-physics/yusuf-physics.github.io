/*CORE-START*/

// ================= KARBONAT KİMYASI =================
// Denge sabitleri: Plummer ve Busenberg (1982); su: Harned–Owen biçimi. Etkinlik: genişletilmiş Debye–Hückel.
const L10=Math.log10,MCAL=0.1,RHOC=2700,VMOL=MCAL/RHOC; // kg/mol, kg/m³, m³/mol
function Ks(TC){const T=TC+273.15;return{
 K1:10**(-356.3094-0.06091964*T+21834.37/T+126.8339*L10(T)-1684915/(T*T)),
 K2:10**(-107.8871-0.03252849*T+5151.79/T+38.92561*L10(T)-563713.9/(T*T)),
 Kc:10**(-171.9065-0.077993*T+2839.319/T+71.595*L10(T)),
 KH:10**(108.3865+0.01985076*T-6919.53/T-40.45154*L10(T)+669365/(T*T)),
 Kw:10**(-(4470.99/T-6.0875+0.01706*T))};}
function gam(z,I,TC,a){const s=Math.sqrt(I);return 10**(-(0.4883+8.074e-4*TC)*z*z*s/(1+(0.3241+1.6e-4*TC)*a*s));}
function gams(I,TC){return{H:gam(1,I,TC,9),OH:gam(1,I,TC,3.5),HC:gam(1,I,TC,4),C:gam(2,I,TC,4.5),Ca:gam(2,I,TC,6)};}
// açık sistem (pCO2 sabit) kalsit dengesi
function eqOpen(pCO2,TC){const k=Ks(TC);let I=1e-3,r=null;for(let it=0;it<80;it++){const g=gams(I,TC);const h2=k.KH*pCO2;
 const f=aH=>{const hc=k.K1*h2/aH/g.HC,c3=k.K2*k.K1*h2/(aH*aH)/g.C,oh=k.Kw/aH/g.OH,ca=k.Kc/(c3*g.C)/g.Ca;return 2*ca+aH/g.H-hc-2*c3-oh;};
 let lo=1e-13,hi=1e-2;for(let i=0;i<120;i++){const m=Math.sqrt(lo*hi);if(f(m)>0)hi=m;else lo=m;}const aH=Math.sqrt(lo*hi);
 const hc=k.K1*h2/aH/g.HC,c3=k.K2*k.K1*h2/(aH*aH)/g.C,ca=k.Kc/(c3*g.C)/g.Ca;const In=0.5*(4*ca+aH/g.H+hc+4*c3+k.Kw/aH/g.OH);
 r={Ca:ca,pH:-L10(aH),HCO3:hc,CO3:c3,H2CO3:h2,DIC:h2+hc+c3,I:In};if(Math.abs(In-I)<1e-14)break;I=In;}return r;}
// kapalı sistem türleşmesi: toplam Ca ve DIC (mol/L) verilince pH, pCO2 ve doygunluk indeksi SI
function spec(Ca,DIC,TC){const k=Ks(TC);let I=3*Ca,r=null;for(let it=0;it<80;it++){const g=gams(I,TC);
 const dist=aH=>{const a0=1,a1=k.K1/aH/g.HC,a2=k.K1*k.K2/(aH*aH)/g.C,s=a0+a1+a2;return[DIC*a0/s,DIC*a1/s,DIC*a2/s];};
 const f=aH=>{const[,hc,c3]=dist(aH);return 2*Ca+aH/g.H-hc-2*c3-k.Kw/aH/g.OH;};
 let lo=1e-13,hi=1e-2;for(let i=0;i<120;i++){const m=Math.sqrt(lo*hi);if(f(m)>0)hi=m;else lo=m;}const aH=Math.sqrt(lo*hi);const[h2,hc,c3]=dist(aH);
 const In=0.5*(4*Ca+aH/g.H+hc+4*c3+k.Kw/aH/g.OH);r={pH:-L10(aH),pCO2:h2/k.KH,SI:L10(Ca*g.Ca*c3*g.C/k.Kc),I:In};if(Math.abs(In-I)<1e-14)break;I=In;}return r;}
// iki suyun karışımı (Bögli’nin karışım korozyonu)
function mixSI(pA,pB,f,TC){const A=eqOpen(pA,TC),B=eqOpen(pB,TC);return spec(f*A.Ca+(1-f)*B.Ca,f*A.DIC+(1-f)*B.DIC,TC);}
// ================= ÇÖZÜNME KİNETİĞİ (Dreybrodt) =================
// F = k1(1−c/ceq) (c < cs), F = kn(1−c/ceq)^4 (c ≥ cs); kn = k1/(1−cs)³ süreklilik için. Birimler: mol/m²/s, c mol/m³
const KIN={k1:4e-7,cs:0.9,n:4};
const knOf=k=>k.k1/(1-k.cs)**(k.n-1);
function rateF(c,ceq,k=KIN){const u=1-c/ceq;if(u<=0)return 0;return u>1-k.cs?k.k1*u:knOf(k)*u**k.n;}
// çatlak boyunca bir hücreyi geçen suyun çıkış derişimi: dc/ds = (P/Q) F(c), P = ıslak çevre (m), s = uzunluk (m). Kapalı çözüm.
function cOut(cin,ceq,Q,P,len,k=KIN){if(Q<=0)return ceq;let u=1-cin/ceq;if(u<=0)return cin;const us=1-k.cs;let s=len;
 if(u>us){const b=P*k.k1/(Q*ceq);const sNeed=Math.log(u/us)/b;if(sNeed>=s)return ceq*(1-u*Math.exp(-b*s));s-=sNeed;u=us;}
 if(k.n===1){const b=P*k.k1/(Q*ceq);return ceq*(1-u*Math.exp(-b*s));}
 const bn=P*knOf(k)/(Q*ceq);u=(u**(1-k.n)+(k.n-1)*bn*s)**(1/(1-k.n));return ceq*(1-u);}
// ================= DAMLATAŞ (Dreybrodt ve Romanov 2008) =================
// R = α (c − ceq) mol/cm²/s; 1 mol cm⁻² s⁻¹ = 1,168·10⁹ cm/yıl (M/ρ × yıldaki saniye); Req = √(V/(π α τ))
const CMYR=MCAL*1000/2.7*31557600; // 1,169·10⁹ cm/yıl
function alphaT(TC){return Math.exp(-12.1669+0.09888*TC-7.15e-4*TC*TC);} // 0, 10, 30 °C değerlerinden (5,2e-6; 1,3e-5; 5,3e-5 cm/s)
function stalW0(dc_molL,TC){return alphaT(TC)*dc_molL*1e-3*CMYR;} // cm/yıl
function stalReq(Vcm3,tau,TC){return Math.sqrt(Vcm3/(Math.PI*alphaT(TC)*tau));} // cm
// ================= AYRIK ÇÖZÜCÜ: bantlı Cholesky =================
function bandSolve(n,bw,A,b){// A: (n × (bw+1)) alt bant, A[i*(bw+1)+d] = a(i, i−d)
 const W=bw+1;for(let i=0;i<n;i++){const ri=i*W;for(let d=Math.min(bw,i);d>=0;d--){const j=i-d,rj=j*W;let s=A[ri+d];const m=Math.min(bw-d,j);for(let k=1;k<=m;k++)s-=A[ri+d+k]*A[rj+k];
   if(d===0){A[ri]=Math.sqrt(Math.max(s,1e-300));}else A[ri+d]=s/A[rj];}}
 for(let i=0;i<n;i++){const ri=i*W;let s=b[i];const m=Math.min(bw,i);for(let d=1;d<=m;d++)s-=A[ri+d]*b[i-d];b[i]=s/A[ri];}
 for(let i=n-1;i>=0;i--){let s=b[i];const m=Math.min(bw,n-1-i);for(let d=1;d<=m;d++)s-=A[(i+d)*W+d]*b[i+d];b[i]=s/A[i*W];}return b;}
// ================= KARST KESİTİ =================
// Izgara NX × NY, hücre DX m. Her hücrede temsilî bir çatlak: açıklık a (m), düzleme dik genişlik WOUT. Kübik yasa: Q = G a³ ∇h × WOUT.
const SEC={NX:80,NY:40,DX:12.5,WOUT:10,ACAP:0.03,A_BG:1.5e-5,VZH:0.02};
const SEC_YIL=31557600;
function rhoGmu(TC){const mu=2.414e-5*10**(247.8/(TC+273.15-140));return 1000*9.81/(12*mu);}
function mkSec(o={}){const NX=o.NX||SEC.NX,NY=o.NY||SEC.NY,DX=o.DX||SEC.DX;const N=NX*NY;
 const s={NX,NY,DX,N,a:new Float64Array(N),ins:new Uint8Array(N),cav:new Float64Array(N),sp:new Float64Array(N),h:new Float64Array(N),c:new Float64Array(N),Qd:new Float64Array(N),
  ztop:new Float64Array(NX),z0:new Float64Array(NX),zr:o.zr??NY*DX*0.35,t:0,P:{R:0.5,pCO2:0.01,T:10,inc:0,fE:0.5,pump:0,pCave:0.001},wells:[],seep:new Uint8Array(N),hist:[],ev:[],dol:0,den:0,rng:o.seed||1};
 return s;}
function rnd(s){let x=s.rng;x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;s.rng=x||1;return x/4294967296;}
function gaussR(s){return Math.sqrt(-2*Math.log(rnd(s)||1e-12))*Math.cos(2*Math.PI*rnd(s));}
const zc=(s,j)=>(s.NY-j-0.5)*s.DX;
const isRock=(s,i,j)=>zc(s,j)<s.ztop[i];
// başlangıç: plato, vadi, çatlak ağı
function initSec(s,o={}){const{NX,NY,DX}=s;const H=NY*DX;const plat=o.plat??H*0.86,vw=o.vw??14;
 for(let i=0;i<NX;i++){const d=NX-1-i;s.ztop[i]=Math.min(plat,s.zr+4+d*DX*(plat-s.zr)/(vw*DX)*(d<vw?1:1e9));if(d>=vw)s.ztop[i]=plat;s.z0[i]=s.ztop[i];}
 const js=o.js??6,bs=o.bs??5,aj=o.aj??6e-5,ab=o.ab??5e-5,sig=o.sig??0.35;const off=Math.floor(rnd(s)*js);s.bs=bs;s.js=js;s.off=off;
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;let a=SEC.A_BG*Math.exp(sig*gaussR(s));if(((i+off)%js)===0)a=Math.max(a,aj*Math.exp(sig*gaussR(s)));if(j%bs===bs-1)a=Math.max(a,ab*Math.exp(sig*gaussR(s)));s.a[k]=a;}
 if(o.cap){const[c0,c1,th]=o.cap;for(let i=c0;i<c1;i++){s.ztop[i]+=th*DX;s.z0[i]=s.ztop[i];for(let j=0;j<NY;j++)if(zc(s,j)<s.ztop[i]&&zc(s,j)>s.ztop[i]-th*DX)s.ins[j*NX+i]=1;}}
 if(o.marl!=null){for(let j=o.marl;j<NY;j++)for(let i=0;i<NX;i++)s.ins[j*NX+i]=1;}
 // hazır mağara katı: [i0, i1, j, açıklık]; kaynağa ince bir kanalla bağlı
 if(o.cave){const[c0,c1,cj,ca]=o.cave;for(let i=c0;i<NX;i++){const k=cj*NX+i;if(!isRock(s,i,cj))continue;s.a[k]=Math.max(s.a[k],i<=c1?ca*(0.75+0.5*rnd(s)):0.02);}}
 s.h.fill(s.zr);return s;}
function cond(s,k,TC){if(s.ins[k])return 1e-14;const a=Math.min(s.a[k],SEC.ACAP);return rhoGmu(TC)*a*a*a*SEC.WOUT;} // m²/s × (1/uzunluk dışarıda)
// akış çözümü: kaçak (sızma) yüzey hücreleri yinelemeli
function solveFlow(s){const{NX,NY,N}=s,TC=s.P.T;const C=new Float64Array(N);for(let k=0;k<N;k++)C[k]=isRock(s,k%NX,(k/NX)|0)?cond(s,k,TC):0;
 const vz=new Uint8Array(N);for(let k=0;k<N;k++)vz[k]=s.h[k]<zc(s,(k/NX)|0)?1:0;
 const hm=(a,b)=>a>0&&b>0?2*a*b/(a+b):0;const hx=(k,m)=>hm(C[k],C[m])*(vz[k]||vz[m]?SEC.VZH:1);const gg=(k,m)=>(m===k-1||m===k+1)?hx(k,m):hm(C[k],C[m]);const qR=s.P.R/SEC_YIL*s.DX*SEC.WOUT; // m³/s her yüzey hücresine
 const top=new Int32Array(NX).fill(-1);for(let i=0;i<NX;i++)for(let j=0;j<NY;j++)if(isRock(s,i,j)){top[i]=j;break;}
 s.top=top;const fix=new Float64Array(N).fill(NaN);
 // taban seviyesi: sağ kenar sütunu ve akarsu yatağının altındaki hücreler
 for(let j=0;j<NY;j++){const k=j*NX+NX-1;if(isRock(s,NX-1,j))fix[k]=s.zr;}
 const well=new Float64Array(N);const wk=[];for(const w of s.wells){const i=w.i;let jb=-1;for(let j=NY-1;j>=0;j--)if(isRock(s,i,j)&&!s.ins[j*NX+i]){jb=j;break;}if(jb>=0){well[jb*NX+i]-=s.P.pump;wk.push(jb*NX+i);}w.j=jb;}
 // kaynak yalnız boşaltır (akarsudan akifere geri akış yok); kuyu, su seviyesi dibine inince kurur ve yalnız gelen suyu çeker
 const rel=s.rel||(s.rel=new Uint8Array(N)),dry=s.dry||(s.dry=new Uint8Array(N));for(let k=0;k<N;k++){if(isNaN(fix[k]))rel[k]=0;}for(const k of wk)fix[k]=NaN;
 const wbot=k=>zc(s,(k/NX)|0)-s.DX*0.45;
 const fixed=k=>(!isNaN(fix[k])&&!rel[k])?fix[k]:dry[k]&&well[k]<0?wbot(k):NaN;
 let seep=s.seep;for(let it=0;it<16;it++){
  const W=NX+1,A=new Float64Array(N*W),b=new Float64Array(N);
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(!C[k]){A[k*W]=1;b[k]=zc(s,j);continue;}
   const fk=fixed(k);const fx=!isNaN(fk)?fk:seep[k]?s.ztop[i]:NaN;if(!isNaN(fx)){A[k*W]=1;b[k]=fx;continue;}
   let d=0;const nb=[[i-1,j,1],[i+1,j,1],[i,j-1,NX],[i,j+1,NX]];
   for(const[ii,jj]of nb){if(ii<0||ii>=NX||jj<0||jj>=NY)continue;const m=jj*NX+ii;const g=gg(k,m);if(!g)continue;d+=g;
    const fmm=fixed(m);const fm=!isNaN(fmm)?fmm:seep[m]?s.ztop[ii]:NaN;const unk=!isNaN(fm)?false:true;
    if(!unk)b[k]+=g*fm;else if(m<k)A[k*W+(k-m)]-=g;}
   A[k*W]+=d+1e-18;if(top[i]===j)b[k]+=qR+(s.ron?s.ron[i]:0);if(!dry[k])b[k]+=well[k];}
  // simetri: unknown–unknown bağları yalnız alt bantta; Dirichlet satırlarından gelen katkı b’ye eklendi
  const h=bandSolve(N,NX,A,b);let ch=0;const ns=new Uint8Array(N);
  for(let i=0;i<NX;i++){const j=top[i];if(j<0)continue;const k=j*NX+i;if(!isNaN(fix[k]))continue;
   if(seep[k]){// sızma hücresinden yüzeye çıkış ≥ 0 olmalı
    let disc=qR+(s.ron?s.ron[i]:0)+well[k];for(const[ii,jj]of[[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){if(ii<0||ii>=NX||jj<0||jj>=NY)continue;const m=jj*NX+ii;const g=gg(k,m);disc+=g*(h[m]-h[k]);}
    ns[k]=disc<-1e-15?0:1;}else ns[k]=h[k]>s.ztop[i]?1:0;if(ns[k]!==seep[k])ch++;}
  // kaynak hücreleri: akış akarsudan içeri yöneliyorsa serbest bırak; serbest hücrenin yükü akarsuyun üstüne çıkarsa yeniden sabitle
  for(let j=0;j<NY;j++){const k=j*NX+NX-1;if(isNaN(fix[k]))continue;if(!rel[k]){const g=gg(k,k-1);if(g&&h[k-1]<fix[k]-1e-9){rel[k]=1;ch++;}}else if(h[k]>fix[k]+1e-9){rel[k]=0;ch++;}}
  // kuyular
  for(const k of wk){if(!dry[k]){if(h[k]<wbot(k)){dry[k]=1;ch++;}}else{let inf=0;const i=k%NX,j=(k/NX)|0;for(const[ii,jj]of[[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){if(ii<0||ii>=NX||jj<0||jj>=NY)continue;const m=jj*NX+ii;inf+=gg(k,m)*(h[m]-h[k]);}if(top[i]===j)inf+=qR+(s.ron?s.ron[i]:0);if(it<8&&inf>-well[k]*1.0001){dry[k]=0;ch++;}}}
  s.h.set(h);seep=ns;if(!ch)break;}
 // kuru kuyunun gerçek çekimi = içine akan su
 for(const k of wk)if(dry[k]){let inf=0;const i=k%NX,j=(k/NX)|0;for(const[ii,jj]of[[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){if(ii<0||ii>=NX||jj<0||jj>=NY)continue;const m=jj*NX+ii;inf+=gg(k,m)*(s.h[m]-s.h[k]);}if(top[i]===j)inf+=qR+(s.ron?s.ron[i]:0);well[k]=-Math.max(0,inf);}
 for(const w of s.wells)w.dry=w.j>=0&&dry[w.j*NX+w.i]===1;
 s.seep=seep;s.C=C;
 // bağ debileri (m³/s, pozitif = i’den i+1’e ya da j’den j+1’e)
 const Qx=new Float64Array(N),Qy=new Float64Array(N);for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(i<NX-1){const g=hx(k,k+1);Qx[k]=g*(s.h[k]-s.h[k+1]);}if(j<NY-1){const g=hm(C[k],C[k+NX]);Qy[k]=g*(s.h[k]-s.h[k+NX]);}}
 s.Qx=Qx;s.Qy=Qy;s.qR=qR;s.well=well;
 // bilanço: yağış, yüzey akışı, kaynak (taban seviyesi), kuyu
 let rain=0,run=0,spr=0,wel=0;const dc=new Float64Array(NX);for(let i=0;i<NX-1;i++){if(top[i]>=0){rain+=qR;}}
 for(let i=0;i<NX;i++){const j=top[i];if(j<0)continue;const k=j*NX+i;if(seep[k]&&isNaN(fix[k])){let disc=qR+(s.ron?s.ron[i]:0)+well[k];for(const[ii,jj]of[[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){if(ii<0||ii>=NX||jj<0||jj>=NY)continue;const m=jj*NX+ii;disc+=gg(k,m)*(s.h[m]-s.h[k]);}run+=disc;dc[i]=Math.max(0,disc);}}
 route(s,dc,top);
 for(let j=0;j<NY;j++){const k=j*NX+NX-1;if(isNaN(fix[k])||rel[k])continue;const m=k-1;spr+=Qx[m];}
 for(let k=0;k<N;k++)wel-=well[k];
 // sağ sütunun kendi içindeki düşey akışları ve yüzeyden doğrudan giriş: bilanço için kaynak = yağış − yüzey − kuyu
 const runR=s.ronOut||0;s.bal={rain,run:runR,spr,wel,sink:s.sinkQ||0,err:(rain-runR-wel-spr)/Math.max(rain,1e-30)};
 return s;}
// yüzey akışı yokuş aşağı: sızma hücresinden çıkan su, eğim yönünde ilk geçirgen (sızmayan) yüzey hücresinde batar (düden)
function route(s,dc,top){const{NX}=s;const ron=new Float64Array(NX);let carry=0,out=0,sink=0;
 // yüzeyin eğimi: her sütun, daha alçak komşusuna akıtır; vadide sağa doğru
 const ord=[...Array(NX).keys()].sort((p,q)=>s.ztop[q]-s.ztop[p]);const acc=new Float64Array(NX);for(let i=0;i<NX;i++)acc[i]=dc[i];
 for(const i of ord){if(i===NX-1){out+=acc[i];continue;}const j=top[i];const k=j*NX+i;
  if(!s.seep[k]&&i!==NX-1&&acc[i]>dc[i]){/* gelen akış burada batar */}
  const l=i>0?s.ztop[i-1]:1e9,r=s.ztop[i+1];const to=r<=l?i+1:i-1;
  if(acc[i]>0){const tj=top[to];const tk=tj>=0?tj*NX+to:-1;if(to===NX-1){out+=acc[i];}else if(tk>=0&&!s.seep[tk]&&s.ztop[to]<=s.ztop[i]){ron[to]+=acc[i];sink+=acc[i];}else acc[to]+=acc[i];}}
 // bir önceki adımın ron’u ile yumuşat (kararlılık)
 if(s.ron)for(let i=0;i<NX;i++)ron[i]=0.5*ron[i]+0.5*s.ron[i];
 s.ron=ron;s.ronOut=out;s.sinkQ=sink;}
// taşınım ve çözünme: hücreler azalan yük sırasıyla
function chem(s,dt){const{NX,NY,N,DX}=s;const ceq=eqOpen(s.P.pCO2,s.P.T).Ca*1000;const cR=s.P.fE*ceq;s.ceq=ceq;const cC=eqOpen(s.P.pCave,s.P.T).Ca*1000;s.ceqCave=cC;
 const idx=[];for(let k=0;k<N;k++)if(s.C[k])idx.push(k);idx.sort((p,q)=>s.h[q]-s.h[p]);
 const qin=new Float64Array(N),min=new Float64Array(N);// gelen debi ve madde
 for(let i=0;i<NX;i++){const j=s.top[i];if(j<0)continue;const k=j*NX+i;if(s.seep[k])continue;qin[k]+=s.qR;min[k]+=s.qR*cR;if(s.ron&&s.ron[i]>0){qin[k]+=s.ron[i];min[k]+=s.ron[i]*cR*0.2;}}
 let maxr=0,dis=0;const da=new Float64Array(N);
 for(const k of idx){const i=k%NX,j=(k/NX)|0;// çıkışlar
  const outs=[];if(i>0&&s.Qx[k-1]<0)outs.push([k-1,-s.Qx[k-1]]);if(i<NX-1&&s.Qx[k]>0)outs.push([k+1,s.Qx[k]]);if(j>0&&s.Qy[k-NX]<0)outs.push([k-NX,-s.Qy[k-NX]]);if(j<NY-1&&s.Qy[k]>0)outs.push([k+NX,s.Qy[k]]);
  const ins=[];if(i>0&&s.Qx[k-1]>0)ins.push(s.Qx[k-1]);if(i<NX-1&&s.Qx[k]<0)ins.push(-s.Qx[k]);if(j>0&&s.Qy[k-NX]>0)ins.push(s.Qy[k-NX]);if(j<NY-1&&s.Qy[k]<0)ins.push(-s.Qy[k]);
  const Q=qin[k];s.Qd[k]=Q;const cin=Q>0?min[k]/Q:ceq;
  let co=cin;if(!s.ins[k]&&Q>1e-14){co=cOut(cin,ceq,Q,2*SEC.WOUT,DX);const mol=Q*(co-cin);dis+=mol;da[k]=mol*VMOL/(SEC.WOUT*DX);}
  s.c[k]=co;let qo=0;for(const[,q]of outs)qo+=q;for(const[m,q]of outs){qin[m]+=q;min[m]+=q*co;}
  if(da[k]>0&&s.a[k]<SEC.ACAP)maxr=Math.max(maxr,da[k]/s.a[k]);}
 s.dis=dis;return{da,maxr};}
// bir zaman adımı: akış → kimya → açıklık → çökme → yüzey aşınması → taban seviyesi
function stepSec(s,opt={}){solveFlow(s);const{da,maxr}=chem(s,0);const{NX,NY,N,DX}=s;
 let dt=Math.min(opt.dtMax??5000*SEC_YIL,(opt.rel??0.25)/Math.max(maxr,1e-30));dt=Math.max(dt,opt.dtMin??1*SEC_YIL);
 for(let k=0;k<N;k++){if(da[k]>0)s.a[k]=Math.min(s.a[k]+da[k]*dt,DX*0.8);}
 // mağara: açıklığı ≥ 0,5 m hücreler; havada (yükün üstünde) damlataş
 const W0=stalW0(Math.max(0,s.ceq-s.ceqCave)*0.6/1000,s.P.T)/100;// m/yıl
 for(let k=0;k<N;k++){const j=(k/NX)|0;if(s.a[k]>0.5&&s.h[k]<zc(s,j)-DX/2){const kd=k-NX;if(j>0&&s.Qy[kd]>0)s.sp[k]=Math.min(s.sp[k]+W0*dt/SEC_YIL*20,DX*0.4);}}
 // yüzey aşınması (epikarst): sızan su cR’ye kadar çözer
 const den=s.P.R*s.P.fE*s.ceq*VMOL;// m/yıl
 for(let i=0;i<NX;i++){const j=s.top[i];if(j<0)continue;const k=j*NX+i;if(!s.seep[k]&&!s.ins[k])s.ztop[i]-=den*dt/SEC_YIL;}
 s.den=den;
 // taban seviyesi alçalması (akarsu kazısı, m/bin yıl)
 if(s.P.inc>0){const dz=s.P.inc/1000*dt/SEC_YIL;s.zr=Math.max(DX*2,s.zr-dz);const vw=14;for(let i=NX-vw;i<NX;i++){const d=NX-1-i;s.ztop[i]=Math.min(s.ztop[i],s.zr+4+d*DX*(s.z0[NX-vw]-s.zr)/(vw*DX));}}
 collapse(s,dt/SEC_YIL);s.t+=dt;
 s.hist.push([s.t/SEC_YIL,s.bal.spr,s.bal.run,maxA(s),s.bal.rain,s.bal.wel,s.bal.sink]);if(s.hist.length>3000)s.hist.splice(0,s.hist.length-3000);return dt;}
function maxA(s){let m=0;for(let k=0;k<s.N;k++)if(s.C&&s.C[k]&&s.a[k]>m)m=s.a[k];return m;}
// çökme: geniş, hava dolu bir boşluğun tavanı zamanla döküntü hâlinde göçer; boşluk yukarı ilerler (“stoping”).
// Yüzeye ulaşınca dolin (obruk) açılır. Su dolu boşlukta suyun kaldırma desteği göçmeyi ~10 kat yavaşlatır.
const STOPE={big:0.15,tau:2000,wet:40,span:3};
function collapse(s,dtY){const{NX,NY,DX}=s;const big=STOPE.big*DX;
 for(let j=1;j<NY;j++)for(let i=1;i<NX-1;i++){const k=j*NX+i;if(s.a[k]<big||!isRock(s,i,j))continue;
  let i0=i,i1=i;while(i0>0&&s.a[j*NX+i0-1]>=big)i0--;while(i1<NX-1&&s.a[j*NX+i1+1]>=big)i1++;if(i1-i0+1<STOPE.span||i!==((i0+i1)>>1))continue;
  const dm=s.dmark||(s.dmark=new Uint8Array(NX));if(dm[i])continue;
  const air=s.h[k]<zc(s,j);const p=1-Math.exp(-dtY/(STOPE.tau*(air?1:STOPE.wet)));if(rnd(s)>p)continue;
  const ku=k-NX;if(!isRock(s,i,j-1)||s.ins[ku]&&!air)continue;
  const roof=(()=>{let r=0;for(let jj=j-1;jj>=0;jj--)if(isRock(s,i,jj))r++;return r;})();
  if(roof<=1){// yüzeye ulaştı: dolin / obruk
   for(let ii=i0;ii<=i1;ii++){const w=1-Math.abs(ii-i)/((i1-i0)/2+1);s.ztop[ii]-=DX*(0.6+0.9*w);}s.dol++;s.ev.push([s.t/SEC_YIL,air?'obruk':'dolin',i0,i1,air]);for(let ii=i0;ii<=i1;ii++)dm[ii]=1;
   for(let ii=i0;ii<=i1;ii++)for(let jj=0;jj<NY;jj++){const m=jj*NX+ii;if(isRock(s,ii,jj)&&zc(s,jj)>zc(s,j)-DX){s.a[m]=0.05;s.ins[m]=0;}}} // göçük blokları: geçirgen moloz
  else{for(let ii=Math.max(i0,i-1);ii<=Math.min(i1,i+1);ii++){const m=(j-1)*NX+ii;if(!isRock(s,ii,j-1))continue;s.a[m]=Math.max(s.a[m],0.6*DX);s.ins[m]=0;}s.a[k]=Math.max(0.3*DX,s.a[k]*0.6);s.stope=(s.stope||0)+1;}
  return;}}
// ================= TEK ÇATLAK (Dreybrodt’un 1B açılma modeli) =================
// L uzunluğunda, w genişliğinde, a0 açıklıklı çatlak; sabit yük farkı Δh. Akış kübik yasa, giriş suyu c = 0.
function frac1D(o){const L=o.L??1000,w=o.w??1,a0=o.a0??2e-4,dh=o.dh??50,N=o.N??100,TC=o.T??10,k=o.k??KIN,ceq=o.ceq??eqOpen(o.pCO2??0.01,TC).Ca*1000,tMax=(o.tMax??1e6)*SEC_YIL;
 const G=rhoGmu(TC),dx=L/N;const a=new Float64Array(N).fill(a0);let t=0;const out=[];const snaps=[];let Q0=null,tB=null;let nextSnap=0;
 for(let it=0;it<20000&&t<tMax;it++){let R=0;for(let i=0;i<N;i++)R+=dx/(G*w*a[i]**3);const Q=dh/R;if(Q0==null)Q0=Q;out.push([t/SEC_YIL,Q]);
  if(tB==null&&Q>1000*Q0){tB=t/SEC_YIL;}if(o.stopAtB&&tB!=null)break;
  let c=0,mr=0;const d=new Float64Array(N);for(let i=0;i<N;i++){const co=cOut(c,ceq,Q,2*w,dx,k);d[i]=Q*(co-c)*VMOL/(w*dx);c=co;mr=Math.max(mr,d[i]/a[i]);}
  if(o.snapN&&(it===0||t/SEC_YIL>=nextSnap)){snaps.push([t/SEC_YIL,Array.from(a)]);nextSnap=(t/SEC_YIL||1)*(o.snapF||2);}
  if(Q>1e6*Q0)break;const dt=Math.min(0.05/Math.max(mr,1e-30),tMax-t);for(let i=0;i<N;i++)a[i]+=d[i]*dt;t+=dt;}
 return{tB,Q0,out,snaps,a};}
// yüzey aşınması (denudasyon): D = q · ceq · M/ρ
function denud(R,pCO2,TC){return R*eqOpen(pCO2,TC).Ca*1000*VMOL;} // m/yıl

async function runTests(){const R=[];const f=(v,d)=>{let t=(+v).toFixed(d);if(/^-0\.?0*$/.test(t))t=t.slice(1);return t.replace('.',',').replace('-','−');};const ok=b=>b?'geçti':'kaldı';const yld=()=>new Promise(r=>setTimeout(r,0));
 const ex=(v,d=1)=>{if(v===0)return'0';const e=Math.floor(Math.log10(Math.abs(v)));return f(v/10**e,d)+' × 10'+String(e).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};
 // 1. denge sabitleri
 {const k=Ks(25);const v=[k.K1,k.K2,k.Kc,k.KH].map(x=>Math.log10(x));const w=[-6.352,-10.329,-8.480,-1.468];const m=Math.max(...v.map((x,i)=>Math.abs(x-w[i])));
  R.push(['Karbonat denge sabitleri','Plummer ve Busenberg (1982) sıcaklık bağıntıları, 25 °C','log K₁ · log K₂ · log Kc · log KH',v.map(x=>f(x,3)).join(' · '),w.map(x=>f(x,3)).join(' · '),ok(m<0.002)]);}
 // 2. atmosferle denge
 {const r=eqOpen(10**-3.408,25);R.push(['Kalsit + atmosfer CO₂ (açık sistem)','25 °C, pCO₂ = 10⁻³·⁴⁰⁸ atm; karşılaştırma: aqion hesabı','pH · Ca (mmol/L)',f(r.pH,3)+' · '+f(r.Ca*1e3,3),'8,22 · 0,53 (±%5)',ok(Math.abs(r.pH-8.22)<0.02&&Math.abs(r.Ca*1e3/0.53-1)<0.05)]);}
 // 3. küp kök yasası ve sıcaklık
 {const a=eqOpen(0.01,10).Ca,b=eqOpen(0.1,10).Ca,c0=eqOpen(0.01,0).Ca,c25=eqOpen(0.01,25).Ca;
  R.push(['CO₂ ile çözünürlük','10 °C; pCO₂ 0,01 → 0,1 atm (toprak havası → çok zengin)','Ca oranı',f(b/a,3),'≈ 10^⅓ = 2,154 (etkinlik düzeltmesiyle biraz fazla)',ok(b/a>2.1&&b/a<2.4)]);
  R.push(['Ters sıcaklık bağımlılığı','pCO₂ = 0,01 atm; 0 °C ve 25 °C','Ca (mmol/L)',f(c0*1e3,3)+' · '+f(c25*1e3,3),'soğuk su daha çok çözer',ok(c0>c25*1.3)]);}
 // 4. karışım korozyonu
 {const A=eqOpen(0.001,10),B=eqOpen(0.05,10);const sa=spec(A.Ca,A.DIC,10).SI,sb=spec(B.Ca,B.DIC,10).SI,m=mixSI(0.001,0.05,0.5,10).SI;
  R.push(['Karışım korozyonu (Bögli 1964)','10 °C; pCO₂ = 0,001 ve 0,05 atm’de doygun iki su, yarı yarıya','SI: A · B · karışım',f(sa,5)+' · '+f(sb,5)+' · '+f(m,3),'0 · 0 · < 0 (yeniden çözer)',ok(Math.abs(sa)<1e-4&&Math.abs(sb)<1e-4&&m<-0.05)]);}
 await yld();
 // 5. kinetik: kapalı çözüm ↔ RK4
 {const ceq=2,Q=1e-5,P=2,L=50;let c=0.3;const n=20000,h=L/n;const fn=x=>P/Q*rateF(x,ceq);for(let i=0;i<n;i++){const k1=fn(c),k2=fn(c+h/2*k1),k3=fn(c+h/2*k2),k4=fn(c+h*k3);c+=h/6*(k1+2*k2+2*k3+k4);}
  const a=cOut(0.3,ceq,Q,P,L);R.push(['Çözünme kinetiği (Dreybrodt)','Doğrusal (c < 0,9 ceq) + dördüncü dereceden yasa; 50 m çatlak, kapalı çözüm ↔ RK4','c/ceq çıkışta',f(a/ceq,7)+' · '+f(c/ceq,7),'aynı (10⁻⁶)',ok(Math.abs(a-c)/ceq<1e-6)]);}
 // 6. tek çatlak: açılma (breakthrough)
 {const base={L:1000,a0:2e-4,dh:50,N:60,stopAtB:true,tMax:1e8};const t1=frac1D(base).tB,t2=frac1D({...base,N:120}).tB;await yld();
  const tA=frac1D({...base,a0:4e-4}).tB,tH=frac1D({...base,dh:200}).tB,tL=frac1D({...base,k:{k1:KIN.k1,cs:0.9,n:1}}).tB;
  R.push(['Çatlağın açılma süresi','1 km, a₀ = 0,2 mm, Δh = 50 m, 10 °C; 60 ↔ 120 hücre','T_B (yıl)',f(t1,0)+' · '+f(t2,0),'ızgaradan bağımsız (±%2)',ok(t1&&t2&&Math.abs(t1/t2-1)<0.02)]);
  const eA=Math.log(t1/tA)/Math.log(2),eH=Math.log(t1/tH)/Math.log(4);
  R.push(['Açılma süresinin ölçeklenmesi','Dreybrodt (1996): T_B ∝ a₀^−(2n+1)/(n−1) · i^−n/(n−1); n = 4','üsler: a₀ · eğim',f(eA,2)+' · '+f(eH,2),'3 · 1,33 (±%10)',ok(Math.abs(eA/3-1)<0.1&&Math.abs(eH/(4/3)-1)<0.1)]);
  R.push(['Doğrusal kinetikle açılma olmaz','Aynı çatlak, yalnız birinci dereceden çözünme','T_B',tL==null?'100 milyon yılda yok':f(tL,0)+' yıl','yok: su girişte doyar',ok(tL==null)]);}
 await yld();
 // 7. bantlı çözücü
 {const NX=12,NY=8,N=NX*NY,W=NX+1,A=new Float64Array(N*W),b=new Float64Array(N);// Laplace, sol ve sağ kenar Dirichlet
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*NX+i;if(i===0||i===NX-1){A[k*W]=1;b[k]=i===0?10:4;continue;}let d=0;for(const[ii,jj]of[[i-1,j],[i+1,j],[i,j-1],[i,j+1]]){if(jj<0||jj>=NY)continue;d++;const m=jj*NX+ii;const fx=ii===0?10:ii===NX-1?4:NaN;if(!isNaN(fx))b[k]+=fx;else if(m<k)A[k*W+(k-m)]=-1;}A[k*W]=d;}
  const h=bandSolve(N,NX,A,b);let e=0;for(let j=0;j<NY;j++)for(let i=0;i<NX;i++)e=Math.max(e,Math.abs(h[j*NX+i]-(10-6*i/(NX-1))));
  R.push(['Akış çözücüsü (bantlı Cholesky)','Düzgün ortam, iki kenarda sabit yük; analitik çözüm doğrusal','en büyük hata (m)',ex(e+1e-17),'< 10⁻¹⁰',ok(e<1e-10)]);}
 // 8. kesit modeli: su bilançosu ve sızma koşulu
 {const s=initSec(mkSec({NX:40,NY:20,DX:25,seed:3,zr:20*25*0.35}),{vw:7});solveFlow(s);let bad=0;for(let i=0;i<s.NX-1;i++){const j=s.top[i];if(j<0)continue;const k=j*s.NX+i;if(!s.seep[k]&&s.h[k]>s.ztop[i]+1e-6)bad++;}
  const b=s.bal;const e=Math.abs(b.rain-b.spr-b.run-b.sink-b.wel)/b.rain;
  R.push(['Kesit: su bilançosu','40 × 20 hücre; yağış = kaynak + yüzey akışı + batan akış','göreli hata · yüzeyin üstüne çıkan yük',ex(e+1e-17)+' · '+bad,'< 10⁻⁶ · 0',ok(e<1e-6&&bad===0)]);
  await yld();let r0=b.run+b.sink;for(let n=0;n<260;n++)stepSec(s,{dtMax:5000*SEC_YIL});const r1=s.bal.run;
  R.push(['Kesit: karstlaşma','Aynı kesit, ~'+f(s.t/SEC_YIL/1000,0)+' bin yıl','yüzeye çıkan suyun payı: başta · sonda','%'+f(100*r0/b.rain,0)+' · %'+f(100*r1/s.bal.rain,1),'yüzey akışı yeraltına geçer (< %5)',ok(r0/b.rain>0.3&&r1/s.bal.rain<0.05)]);}
 await yld();
 // 9. damlataş
 {const R0=stalReq(0.1,30,10),a10=alphaT(10),a0=alphaT(0),a30=alphaT(30);
  R.push(['Dikitin denge yarıçapı','Dreybrodt ve Romanov (2008): Req = √(V/(π α τ)); V = 0,1 cm³, τ = 30 s, 10 °C','Req (cm)',f(R0,2),'9 (makaledeki örnek)',ok(Math.abs(R0-9)<0.15)]);
  R.push(['Çökelme hız sabiti α(T)','Baker ve ark. (1998) değerlerinin uydurması','α (cm/s): 0 · 10 · 30 °C',ex(a0,2)+' · '+ex(a10,2)+' · '+ex(a30,2),'5,2 · 13 · 53 × 10⁻⁶',ok(Math.abs(a0/5.2e-6-1)<0.01&&Math.abs(a10/1.3e-5-1)<0.01&&Math.abs(a30/5.3e-5-1)<0.01)]);
  R.push(['Birim dönüşümü','1 mol cm⁻² s⁻¹ kalsit, M = 100 g/mol, ρ = 2,7 g/cm³','cm/yıl',ex(CMYR,3),'1,168 × 10⁹',ok(Math.abs(CMYR/1.168e9-1)<0.001)]);}
 // 10. denudasyon
 {const D=denud(0.5,0.01,10)*1e6;R.push(['Karst yüzeyinin aşınma hızı','D = q · ceq · M/ρ; sızma 500 mm/yıl, toprak pCO₂ = 0,01 atm, 10 °C','D (mm/bin yıl)',f(D,1),'ölçülen 10–100 aralığında',ok(D>10&&D<100)]);}
 return R;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={runTests,Ks,eqOpen,spec,mixSI,rateF,cOut,KIN,stalReq,stalW0,alphaT,CMYR,bandSolve,SEC,mkSec,initSec,solveFlow,stepSec,frac1D,denud,SEC_YIL,maxA};
