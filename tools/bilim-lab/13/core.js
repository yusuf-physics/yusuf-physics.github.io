/*CORE-START*/
// ---------- Bilim Lab 13 · Çift yarık deneyi: çekirdek ----------
const PH={h:6.62607015e-34,c:299792458,e:1.602176634e-19,me:9.1093837015e-31,mn:1.67492749804e-27,u:1.66053906660e-27};
const MASS={elektron:PH.me,notron:PH.mn,c60:720*PH.u};
// de Broglie dalga boyu: elektron için kinetik enerji (eV, göreli), diğerleri için hız (m/s)
function lamElectron(EeV){const E=EeV*PH.e,mc2=PH.me*PH.c*PH.c,p=Math.sqrt(E*E+2*E*mc2)/PH.c;return PH.h/p;}
function lamMass(m,v){return PH.h/(m*v);}
function slitCenters(N,d){const c=[];for(let j=0;j<N;j++)c.push((j-(N-1)/2)*d);return c;}
// Yarık listesi: P.slits verilmişse o ({c,a,t,ph}: merkez, genişlik, genlik geçirgenliği, faz), yoksa N, d, a'dan düzenli dizi.
// P.ph1: 1. yarığa konan faz kaydırıcı (radyan).
function slitsOf(P){let s=P.slits?P.slits.map(o=>({c:o.c,a:o.a,t:o.t==null?1:o.t,ph:o.ph||0})):slitCenters(P.N,P.d).map(c=>({c,a:P.a,t:1,ph:0}));if(P.ph1&&s.length)s[0].ph+=P.ph1;return s;}
// Huygens–Fresnel toplamı (Fresnel/paraksiyel olmayan uzaklık, eğiklik çarpanı ihmal): her yarık M alt kaynağa bölünür
// P: {lam,N,d,a,L} ya da {lam,slits,L}; ys: ekran konumları. Dönüş: yarık başına karmaşık genlik (re, im)
function amplitudes(P,ys,M){M=M||64;const k=2*Math.PI/P.lam,sl=slitsOf(P),n=ys.length,out=[];
 for(const S of sl){const re=new Float64Array(n),im=new Float64Array(n),cp=Math.cos(S.ph),sp=Math.sin(S.ph);
  for(let s=0;s<M;s++){const yp=S.c-S.a/2+S.a*(s+0.5)/M;
   for(let q=0;q<n;q++){const D=ys[q]-yp,r=Math.sqrt(P.L*P.L+D*D),ph=k*D*D/(r+P.L),w=Math.sqrt(P.L/r)/M*(S.a/(P.a||S.a));re[q]+=w*Math.cos(ph);im[q]+=w*Math.sin(ph);}}
  // genişlikle orantılı genlik (geniş yarık daha çok dalga geçirir), geçirgenlik ve faz
  for(let q=0;q<n;q++){const r0=re[q]*S.t,i0=im[q]*S.t;re[q]=r0*cp-i0*sp;im[q]=r0*sp+i0*cp;}
  out.push({re,im,c:S.c});}
 return out;}
// uzaysal uyum: açısal boyutu θs olan düzgün yarık kaynak için iki yarık arasındaki karşılıklı uyum (van Cittert–Zernike)
function sinc(x){return Math.abs(x)<1e-12?1:Math.sin(x)/x;}
function muSpatial(P,cj,ck){return P.ths?sinc(Math.PI*P.ths*(cj-ck)/P.lam):1;}
// uyum matrisiyle şiddet: I = Σⱼ|ψⱼ|² + Σ_{j≠k} γ·μⱼₖ·Re(ψⱼψₖ*)
function intensityC(A,P,gamma,q){let I=0;for(let j=0;j<A.length;j++){const a=A[j];I+=a.re[q]*a.re[q]+a.im[q]*a.im[q];
  for(let k=j+1;k<A.length;k++){const b=A[k];I+=2*gamma*muSpatial(P,a.c,b.c)*(a.re[q]*b.re[q]+a.im[q]*b.im[q]);}}return I;}
// tayf: P.bw (dalga sayısında bağıl Gauss genişliği σ) ya da P.white (400–700 nm eşit enerjili beyaz ışık)
function spectrum(P){if(P.white){const o=[];for(let nm=400;nm<=700;nm+=20)o.push({lam:nm*1e-9,w:1});return o;}
 if(!P.bw)return[{lam:P.lam,w:1}];const o=[],K=21,k0=2*Math.PI/P.lam;for(let i=0;i<K;i++){const x=-3.5+7*i/(K-1);o.push({lam:2*Math.PI/(k0*(1+P.bw*x)),w:Math.exp(-x*x/2)});}return o;}
// tam desen: tayf bileşenleri, uyum ve dedektör birlikte. Huygens toplamında merkez şiddeti λ'dan bağımsız çıktığı için
// her bileşen λ₀/λ ile çarpılır: böylece her dalga boyu aynı toplam gücü taşır.
function patternFull(P,ys,gamma,M){const sp=spectrum(P),I=new Float64Array(ys.length);let wt=0;for(const c of sp)wt+=c.w;
 for(const c of sp){const Q={...P,lam:c.lam},A=amplitudes(Q,ys,M);const f=c.w/wt*P.lam/c.lam;for(let q=0;q<ys.length;q++)I[q]+=f*intensityC(A,Q,gamma,q);}return I;}
// kuantum silgisi (N = 2): yarıklar dik polarizasyonla işaretli, sonra 45°'lik polarizörle ölçüm. ± alt kümeleri:
// I± = ½(|ψ₁|² + |ψ₂|² ± 2μ Re ψ₁ψ₂*) ; toplamları girişimsiz desendir.
function eraserParts(A,P,q){const a=A[0],b=A[1],inc=a.re[q]**2+a.im[q]**2+b.re[q]**2+b.im[q]**2,x=2*muSpatial(P,a.c,b.c)*(a.re[q]*b.re[q]+a.im[q]*b.im[q]);return[(inc+x)/2,(inc-x)/2];}
// Talbot halısı: sonsuz ağ (periyot d, yarık a) arkasında paraksiyel alan, Fourier serisiyle.
// u(x,z) = Σ cₙ exp(2πi n x/d) exp(−iπλ z n²/d²), cₙ = (a/d) sinc(π n a/d). z_T = 2d²/λ'da desen kendini yineler.
// apod: Lanczos σ çarpanı, kesik serideki Gibbs dalgalanmalarını yumuşatır (yalnız görselde)
function talbot(d,a,lam,xs,zs,nmax,exact,apod){nmax=nmax||60;const cn=[],kz=[],k=2*Math.PI/lam;for(let n=-nmax;n<=nmax;n++){const kx=2*Math.PI*n/d,ls=apod?sinc(Math.PI*n/(nmax+1)):1;
  // exact: tam yayılma çarpanı exp(i z(√(k²−kx²) − k)); kx > k olan sönümlü (evanescent) dereceler atılır
  if(exact&&Math.abs(kx)>=k){cn.push(0);kz.push(0);continue;}cn.push(ls*(a/d)*sinc(Math.PI*n*a/d));kz.push(exact?Math.sqrt(k*k-kx*kx)-k:-Math.PI*lam*n*n/(d*d));}
 const out=new Float64Array(xs.length*zs.length);zs.forEach((z,iz)=>{xs.forEach((x,ix)=>{let re=0,im=0;for(let i=0;i<cn.length;i++){if(!cn[i])continue;const n=i-nmax,f=2*Math.PI*n*x/d+kz[i]*z;re+=cn[i]*Math.cos(f);im+=cn[i]*Math.sin(f);}out[iz*xs.length+ix]=re*re+im*im;});});return out;}
// ekranda şiddet: dedektörle yol bilgisi D -> girişim terimi γ = √(1−D²) ile çarpılır (Englert 1996)
function intensity(A,gamma,q){let sr=0,si=0,inc=0;for(const s of A){sr+=s.re[q];si+=s.im[q];inc+=s.re[q]*s.re[q]+s.im[q]*s.im[q];}const coh=sr*sr+si*si;return gamma*coh+(1-gamma)*inc;}
function pattern(P,ys,gamma,M){const A=amplitudes(P,ys,M),I=new Float64Array(ys.length);for(let q=0;q<ys.length;q++)I[q]=intensity(A,gamma,q);return{A,I};}
// Fraunhofer (uzak alan) analitik
function fraunhofer(P,y){const s=y/Math.sqrt(P.L*P.L+y*y),b=Math.PI*P.a*s/P.lam,g=Math.PI*P.d*s/P.lam;
 const env=Math.abs(b)<1e-12?1:(Math.sin(b)/b)**2;let arr;const sg=Math.sin(g);if(Math.abs(sg)<1e-12)arr=P.N*P.N;else arr=(Math.sin(P.N*g)/sg)**2;return env*arr;}
function linspace(a,b,n){const o=new Float64Array(n);for(let i=0;i<n;i++)o[i]=a+(b-a)*i/(n-1);return o;}
// ekran penceresi: tek yarık zarfının ilk sıfırının 1,6 katı (yakın alanda yarıkların gölgesi de sığar)
function windowW(P){let am=P.a,sp=(P.N-1)*P.d+P.a;if(P.slits&&P.slits.length){am=Math.min(...P.slits.map(s=>s.a));sp=Math.max(...P.slits.map(s=>Math.abs(s.c)+s.a/2))*2;}return Math.max(1.6*P.lam*P.L/am,0.6*sp+2*Math.sqrt(P.lam*P.L));}
// örnekleme: ayrık dağılımdan ters kümülatif
function cdf(I){const c=new Float64Array(I.length+1);for(let i=0;i<I.length;i++)c[i+1]=c[i]+Math.max(0,I[i]);return c;}
function draw(c,u){const t=u*c[c.length-1];let lo=0,hi=c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<=t)lo=m;else hi=m;}const w=c[hi]-c[lo];return lo+(w>0?(t-c[lo])/w:0.5);}// sürekli indeks [0,n)
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// Parçacık örnekleyici: tayf bileşeni k seçilir (ağırlık wₖ), sonra
// I = (1−γ)·Σ|ψⱼ|² (yolu kaydedilen, yarık numarasıyla) + γ·Iᵤ (uyum matrisli girişim) karışımından konum çekilir.
// opts.eraser (N = 2): yol tam işaretli; her parçacığa 45° polarizörün sonucu (+1 / −1) da atanır.
function makeSampler(P,gamma,n,M,opts){opts=opts||{};const sp=spectrum(P),lmax=Math.max(...sp.map(c=>c.lam)),W=windowW({...P,lam:lmax}),ys=new Float64Array(n);for(let q=0;q<n;q++)ys[q]=-W+2*W*(q+0.5)/n;
 const er=!!opts.eraser&&slitsOf(P).length===2;if(er)gamma=0;
 const comps=[],I=new Float64Array(n),IP=new Float64Array(n),IM=new Float64Array(n);let wsum=0;for(const c of sp)wsum+=c.w;
 for(const c of sp){const Q={...P,lam:c.lam},A=amplitudes(Q,ys,M),coh=new Float64Array(n),per=A.map(()=>new Float64Array(n));let Ninc=0,Nc=0;
  for(let q=0;q<n;q++){A.forEach((s,j)=>{const v=s.re[q]**2+s.im[q]**2;per[j][q]=v;Ninc+=v;});coh[q]=intensityC(A,Q,1,q);Nc+=coh[q];}
  const wP=per.map(p=>p.reduce((a,b)=>a+b,0)),f=c.w/wsum/Ninc;
  for(let q=0;q<n;q++){let inc=0;for(const p of per)inc+=p[q];I[q]+=f*(gamma*coh[q]+(1-gamma)*inc);if(er){const[p,m]=eraserParts(A,Q,q);IP[q]+=f*p;IM[q]+=f*m;}}
  comps.push({Q,A,cC:cdf(coh),cP:per.map(cdf),wP,Ninc,Nc,w:c.w/wsum,wI:(1-gamma),wC:gamma*Nc/Ninc});}
 const cw=cdf(comps.map(c=>c.w*(c.wI+c.wC)));
 return{W,ys,I,IP,IM,A:comps[Math.floor(comps.length/2)].A,comps,eraser:er,next(r){const ki=Math.min(comps.length-1,Math.floor(draw(cw,r()))),C=comps[ki];let idx,slit=-1,sg=0;
  if(r()*(C.wI+C.wC)<C.wC)idx=draw(C.cC,r());else{let t=r()*C.Ninc,j=0;while(j<C.wP.length-1&&t>C.wP[j]){t-=C.wP[j];j++;}slit=j;idx=draw(C.cP[j],r());}
  const y=-W+2*W*(idx/n);
  if(er){const[p,m]=eraserParts(amplitudes(C.Q,[y],M),C.Q,0);sg=r()*(p+m)<p?1:-1;}// işaret olasılığı tam konumda hesaplanır
 return{y,slit,k:ki,lam:C.Q.lam,sg};}};}
// görünürlük: merkezdeki maksimum ile ilk minimumdan (iki yarık)
function visibility(P,gamma){const y1=P.lam*P.L/(2*P.d),ys=Float64Array.from([0,y1,-y1]),{I}=pattern(P,ys,gamma,96);const mn=(I[1]+I[2])/2;return(I[0]-mn)/(I[0]+mn);}
// tepe bulma
function peaks(ys,I,frac){const out=[];const mx=Math.max(...I);for(let i=1;i<I.length-1;i++)if(I[i]>I[i-1]&&I[i]>=I[i+1]&&I[i]>frac*mx){const d=I[i-1]-2*I[i]+I[i+1],o=d?0.5*(I[i-1]-I[i+1])/d:0;out.push({y:ys[i]+o*(ys[1]-ys[0]),v:I[i]});}return out;}
function linfit(x,y){const n=x.length;let sx=0,sy=0,sxx=0,sxy=0;for(let i=0;i<n;i++){sx+=x[i];sy+=y[i];sxx+=x[i]*x[i];sxy+=x[i]*y[i];}const b=(n*sxy-sx*sy)/(n*sxx-sx*sx);return{a:(sy-b*sx)/n,b};}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const Y={lam:650e-9,N:2,d:0.25e-3,a:0.06e-3,L:1.5};
 {const W=windowW(Y),ys=linspace(-W,W,801),{I}=pattern(Y,ys,1,64),I0=I[400];let e=0;for(let q=0;q<ys.length;q++)e=Math.max(e,Math.abs(I[q]/I0-fraunhofer(Y,ys[q])/4));
  push(['Uzak alan (Fraunhofer)','Young: λ = 650 nm, d = 0,25 mm, a = 0,06 mm, L = 1,5 m','sayısal − analitik (en büyük)',f(e*100,3)+' %','< 0,5 %']);
  }
 {const P={...Y,a:0.01e-3},W=4*P.lam*P.L/P.d,ys=linspace(-W,W,4001),{I}=pattern(P,ys,1,32);const pk=peaks(ys,I,0.2).map(p=>p.y).sort((a,b)=>a-b);const m=(pk[pk.length-1]-pk[0])/(pk.length-1);
  push(['Saçak aralığı','a = 0,01 mm, '+pk.length+' tepe','Δy (mm)',f(m*1e3,4),f(P.lam*P.L/P.d*1e3,4)+' (λL/d)']);}
 await tick();
 {const S={...Y,N:1},W=windowW(S),ys=linspace(0,W,2001),{I}=pattern(S,ys,1,128);let im=0;for(let q=10;q<ys.length-1;q++)if(I[q]<I[q-1]&&I[q]<=I[q+1]){im=q;break;}
  push(['Tek yarık ilk karanlık','a = 0,06 mm','y₁ (mm)',f(ys[im]*1e3,3),f(Y.lam*Y.L/Y.a*1e3,3)+' (λL/a)']);}
 {const W=0.25,ys=linspace(-W,W,6001),one=pattern({...Y,N:1},ys,1,48).I,two=pattern(Y,ys,1,48).I;const s1=one.reduce((a,b)=>a+b,0),s2=two.reduce((a,b)=>a+b,0);
  push(['Enerji korunumu','±25 cm ekran','∫I (2 yarık) / ∫I (1 yarık)',f(s2/s1,4),'2,0000: girişim ışığı yalnızca yeniden dağıtır']);}
 await tick();
 {const P={...Y,a:0.01e-3};for(const D of[0.6,0.95]){const g=Math.sqrt(1-D*D);push(['Dalga–parçacık ikiliği','dedektör ayırt ediciliği D = '+f(D,2),'görünürlük V',f(visibility(P,g),4),f(g,4)+' (√(1−D²))']);}}
 {const P={lam:1e-9,d:1e-6,a:0.3e-6,L:1};const a=pattern({...P,N:1},[0],1,64).I[0],b=pattern({...P,N:5},[0],1,64).I[0];push(['Kırınım ağı','N = 5 yarık, merkez','I(N=5) / I(N=1)',f(b/a,3),'25 (= N²)']);
  const W=P.lam*P.L/P.d,ys=linspace(0.02*W,0.98*W,2001),{I}=pattern({...P,N:5},ys,1,32);let c=0;for(let i=1;i<I.length-1;i++)if(I[i]>I[i-1]&&I[i]>=I[i+1])c++;push(['Ara tepeler','N = 5, iki ana tepe arası','ikincil maksimum',String(c),'3 (= N − 2)']);}
 await tick();
 {const r=mulberry(7),S=makeSampler(Y,1,400,48),nb=40,cnt=new Float64Array(nb);const Nn=20000;for(let i=0;i<Nn;i++){const{y}=S.next(r);cnt[Math.min(nb-1,Math.floor((y+S.W)/(2*S.W)*nb))]++;}
  const pb=new Float64Array(nb);let tot=0;for(let q=0;q<S.I.length;q++){const b=Math.min(nb-1,Math.floor(q/S.I.length*nb));pb[b]+=S.I[q];tot+=S.I[q];}let chi=0,dof=0;for(let b=0;b<nb;b++){const e=pb[b]/tot*Nn;if(e>5){chi+=(cnt[b]-e)**2/e;dof++;}}
  push(['Parçacık örneklemesi','20 000 parçacık, 40 kutu','χ² / serbestlik derecesi',f(chi/(dof-1),2),'≈ 1 (istatistiksel uyum)']);
  const xs=[],ys2=[];const r2=mulberry(11),hh=new Float64Array(nb);let n=0;for(const target of[100,300,1000,3000,10000,30000,100000]){while(n<target){const{y}=S.next(r2);hh[Math.min(nb-1,Math.floor((y+S.W)/(2*S.W)*nb))]++;n++;}let l1=0;for(let b=0;b<nb;b++)l1+=Math.abs(hh[b]/n-pb[b]/tot);xs.push(Math.log10(n));ys2.push(Math.log10(l1));}
  push(['Desenin belirginleşmesi','100 → 100 000 parçacık','gürültü üssü (log–log eğim)',f(linfit(xs,ys2).b,3),'−0,5 (√N istatistiği)']);}
 push(['de Broglie: elektron','600 eV (göreli)','λ (pm)',f(lamElectron(600)*1e12,2),'50,0']);
 push(['de Broglie: elektron','50 keV (göreli)','λ (pm)',f(lamElectron(5e4)*1e12,3),'5,355']);
 push(['de Broglie: C₆₀','220 m/s, 720 u','λ (pm)',f(lamMass(MASS.c60,220)*1e12,2),'2,5 (Arndt vd. 1999)']);

 await tick();
 // ---- Sürüm 2 testleri ----
 const vis2=(P,g,y0,half)=>{const ys=linspace(y0-half,y0+half,401),I=patternFull(P,ys,g,24);let mx=-1,mn=1e99;for(const v of I){mx=Math.max(mx,v);mn=Math.min(mn,v);}return(mx-mn)/(mx+mn);};
 const Q={lam:650e-9,N:2,d:0.25e-3,a:0.01e-3,L:1.5},fr0=Q.lam*Q.L/Q.d;
 {const ys=linspace(-3*fr0,3*fr0,601),A=pattern(Q,ys,1,24).I,B=patternFull({...Q,slits:[{c:-Q.d/2,a:Q.a},{c:Q.d/2,a:Q.a}]},ys,1,24);let e=0,m=0;for(let i=0;i<ys.length;i++){e=Math.max(e,Math.abs(A[i]-B[i]));m=Math.max(m,A[i]);}
  push(['Özel maske','elle kurulan 2 yarık = düzenli N = 2','en büyük fark / tepe',f(e/m*100,4)+' %','0 %']);}
 {const ys=Float64Array.from([0]),I0=patternFull({...Q,ph1:Math.PI},ys,1,24)[0],Im=patternFull(Q,ys,1,24)[0];push(['Faz kaydırıcı','1. yarıkta φ = π','merkez şiddeti / φ = 0',f(I0/Im,4),'0: aydınlık merkez karanlık olur']);
  const ys2=linspace(-0.6*fr0,0.6*fr0,2401),I2=patternFull({...Q,ph1:Math.PI/2},ys2,1,24),pk=peaks(ys2,I2,0.5).sort((a,b)=>b.v-a.v)[0];
  push(['Saçak kayması','φ = π/2','tepe kayması / saçak aralığı',f(Math.abs(pk.y)/fr0,4),'0,2500 (φ / 2π)']);}
 {const P2={...Q,slits:[{c:-Q.d/2,a:Q.a,t:1},{c:Q.d/2,a:Q.a,t:0.5}]};push(['Eşit olmayan yarıklar','genlik geçirgenliği 1 ve 0,5','görünürlük V',f(vis2(P2,1,0,fr0/2),4),'0,8000 (2t/(1+t²))']);}
 await tick();
 {const ths=Q.lam/(Math.PI*Q.d);push(['Uzaysal uyum','kaynak açısal boyutu θ = λ/(πd)','görünürlük V',f(vis2({...Q,ths},1,0,fr0/2),4),f(Math.sin(1),4)+' (sinc 1, van Cittert–Zernike)']);
  push(['Uyumun sıfırı','θ = λ/d','görünürlük V',f(vis2({...Q,ths:Q.lam/Q.d},1,0,fr0/2),4),'0: saçaklar kaybolur']);}
 {const bw=0.05,m=3,ys=linspace((m-0.5)*fr0,(m+0.5)*fr0,401),I=patternFull({...Q,bw},ys,1,24);let s=0,sc=0;for(let i=0;i<ys.length;i++){s+=I[i];sc+=I[i]*Math.cos(2*Math.PI*(ys[i]-m*fr0)/fr0);}
  push(['Spektral genişlik','Δk/k = %5, 3. saçak (bir saçaklık Fourier izdüşümü)','görünürlük V',f(2*sc/s,4),f(Math.exp(-((2*Math.PI*m*bw)**2)/2),4)+' (exp(−(2πmσ)²/2))']);}
 await tick();
 {const S=makeSampler(Q,1,400,24,{eraser:true});let e=0,mx=0;const A=amplitudes(Q,S.ys,24);for(let q=0;q<S.ys.length;q++){const inc=A[0].re[q]**2+A[0].im[q]**2+A[1].re[q]**2+A[1].im[q]**2;e=Math.max(e,Math.abs(S.IP[q]+S.IM[q]-S.I[q]));mx=Math.max(mx,S.I[q]);}
  push(['Kuantum silgisi','I₊ + I₋ ile girişimsiz desen','en büyük fark / tepe',f(e/mx*100,4)+' %','0 %: silgi deseni yaratmaz, ayıklar']);
  const r=mulberry(5);let np=0,nm=0;const w=fr0/6;for(let i=0;i<100000;i++){const h=S.next(r);if(Math.abs(h.y)<w){h.sg>0?np++:nm++;}}
  const th=3*Math.sqrt(3)/(4*Math.PI);push(['Silginin alt kümeleri','100 000 parçacık, |y| < Δy/6','“−” / “+” sayım oranı',f(nm/Math.max(1,np),3),f((0.5-th)/(0.5+th),3)+': “+” saçak, “−” karşı saçak']);}
 await tick();
 {const d=10e-6,a=3e-6,lam=500e-9,zT=2*d*d/lam,xs=linspace(-d,d,201);const T0=talbot(d,a,lam,xs,[zT/2],80),T1=talbot(d,a,lam,xs,[zT],80);
  const Pp={lam,N:41,d,a,L:zT},H=pattern(Pp,xs,1,12).I;const corr=(X,Y)=>{const n=X.length;let mx=0,my=0;for(let i=0;i<n;i++){mx+=X[i];my+=Y[i];}mx/=n;my/=n;let sxy=0,sxx=0,syy=0;for(let i=0;i<n;i++){sxy+=(X[i]-mx)*(Y[i]-my);sxx+=(X[i]-mx)**2;syy+=(Y[i]-my)**2;}return sxy/Math.sqrt(sxx*syy);};
  const G=Float64Array.from(xs,x=>Math.abs(((x%d)+1.5*d)%d-d/2)<a/2?1:0);
  push(['Talbot etkisi','d = 10 µm, λ = 500 nm, z_T = 2d²/λ = '+f(zT*1e6,0)+' µm','ağ ile z_T desenin benzerliği (r)',f(corr(G,T1),3),'≈ 1: desen kendini yineler']);
  const Gs=Float64Array.from(xs,x=>Math.abs((((x+d/2)%d)+1.5*d)%d-d/2)<a/2?1:0);
  push(['Yarım Talbot','z_T/2','d/2 kaymış ağ ile benzerlik (r)',f(corr(Gs,T0),3),'≈ 1: yarım periyot kayar']);
  const TE=talbot(d,a,lam,xs,[zT],80,true);push(['Talbot: iki yöntem','41 yarık Huygens toplamı ile tam yayılmalı Fourier serisi (z_T)','benzerlik (r)',f(corr(H,TE),3),'≈ 1']);
  push(['Paraksiyel sınır','aynı ağ, tam yayılma (d/λ = 20)','ağ ile z_T desenin benzerliği (r)',f(corr(G,TE),3),'< 1: tam yineleme yalnız d ≫ λ yaklaşımında']);}
 push(['de Broglie: helyum','He atomu, 1000 m/s','λ (pm)',f(lamMass(4.002602*PH.u,1000)*1e12,1),'≈ 100 (Carnal–Mlynek 1991 düzeyi)']);
 push(['de Broglie: 25 kDa molekül','25 000 u, 300 m/s','λ (fm)',f(lamMass(25000*PH.u,300)*1e15,1),'53 (Fein vd. 2019, en kısa)']);
 return rows;}
if(typeof module!=='undefined')module.exports={slitsOf,sinc,muSpatial,intensityC,spectrum,patternFull,eraserParts,talbot,PH,MASS,lamElectron,lamMass,slitCenters,amplitudes,intensity,pattern,fraunhofer,linspace,windowW,cdf,draw,mulberry,makeSampler,visibility,peaks,linfit,runTests};
/*CORE-END*/
