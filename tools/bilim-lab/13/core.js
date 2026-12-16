/*CORE-START*/
// ---------- Bilim Lab 13 · Çift yarık deneyi: çekirdek ----------
const PH={h:6.62607015e-34,c:299792458,e:1.602176634e-19,me:9.1093837015e-31,mn:1.67492749804e-27,u:1.66053906660e-27};
const MASS={elektron:PH.me,notron:PH.mn,c60:720*PH.u};
// de Broglie dalga boyu: elektron için kinetik enerji (eV, göreli), diğerleri için hız (m/s)
function lamElectron(EeV){const E=EeV*PH.e,mc2=PH.me*PH.c*PH.c,p=Math.sqrt(E*E+2*E*mc2)/PH.c;return PH.h/p;}
function lamMass(m,v){return PH.h/(m*v);}
function slitCenters(N,d){const c=[];for(let j=0;j<N;j++)c.push((j-(N-1)/2)*d);return c;}
// Huygens–Fresnel toplamı (Fresnel/paraksiyel olmayan uzaklık, eğiklik çarpanı ihmal): her yarık M alt kaynağa bölünür
// P: {lam,N,d,a,L}; ys: ekran konumları. Dönüş: yarık başına karmaşık genlik (re, im)
function amplitudes(P,ys,M){M=M||64;const k=2*Math.PI/P.lam,cs=slitCenters(P.N,P.d),n=ys.length,out=[];
 for(const c of cs){const re=new Float64Array(n),im=new Float64Array(n);
  for(let s=0;s<M;s++){const yp=c-P.a/2+P.a*(s+0.5)/M;
   for(let q=0;q<n;q++){const D=ys[q]-yp,r=Math.sqrt(P.L*P.L+D*D),ph=k*D*D/(r+P.L),w=Math.sqrt(P.L/r)/M;re[q]+=w*Math.cos(ph);im[q]+=w*Math.sin(ph);}}
  out.push({re,im});}
 return out;}
// ekranda şiddet: dedektörle yol bilgisi D -> girişim terimi γ = √(1−D²) ile çarpılır (Englert 1996)
function intensity(A,gamma,q){let sr=0,si=0,inc=0;for(const s of A){sr+=s.re[q];si+=s.im[q];inc+=s.re[q]*s.re[q]+s.im[q]*s.im[q];}const coh=sr*sr+si*si;return gamma*coh+(1-gamma)*inc;}
function pattern(P,ys,gamma,M){const A=amplitudes(P,ys,M),I=new Float64Array(ys.length);for(let q=0;q<ys.length;q++)I[q]=intensity(A,gamma,q);return{A,I};}
// Fraunhofer (uzak alan) analitik
function fraunhofer(P,y){const s=y/Math.sqrt(P.L*P.L+y*y),b=Math.PI*P.a*s/P.lam,g=Math.PI*P.d*s/P.lam;
 const env=Math.abs(b)<1e-12?1:(Math.sin(b)/b)**2;let arr;const sg=Math.sin(g);if(Math.abs(sg)<1e-12)arr=P.N*P.N;else arr=(Math.sin(P.N*g)/sg)**2;return env*arr;}
function linspace(a,b,n){const o=new Float64Array(n);for(let i=0;i<n;i++)o[i]=a+(b-a)*i/(n-1);return o;}
// ekran penceresi: tek yarık zarfının ilk sıfırının 1,6 katı (yakın alanda yarıkların gölgesi de sığar)
function windowW(P){return Math.max(1.6*P.lam*P.L/P.a,0.6*((P.N-1)*P.d+P.a)+2*Math.sqrt(P.lam*P.L));}
// örnekleme: ayrık dağılımdan ters kümülatif
function cdf(I){const c=new Float64Array(I.length+1);for(let i=0;i<I.length;i++)c[i+1]=c[i]+Math.max(0,I[i]);return c;}
function draw(c,u){const t=u*c[c.length-1];let lo=0,hi=c.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(c[m]<=t)lo=m;else hi=m;}const w=c[hi]-c[lo];return lo+(w>0?(t-c[lo])/w:0.5);}// sürekli indeks [0,n)
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// Parçacık örnekleyici: I_γ = (1−γ)·Σ|ψj|² + γ·|Σψj|² karışımı. Yol bilgisi kaydedilen parçacıklar yarık numarasıyla döner.
function makeSampler(P,gamma,n,M){const W=windowW(P),ys=new Float64Array(n);for(let q=0;q<n;q++)ys[q]=-W+2*W*(q+0.5)/n;const A=amplitudes(P,ys,M);
 const coh=new Float64Array(n),per=A.map(()=>new Float64Array(n));let Nc=0,Ninc=0;
 for(let q=0;q<n;q++){let sr=0,si=0;A.forEach((s,j)=>{sr+=s.re[q];si+=s.im[q];const v=s.re[q]**2+s.im[q]**2;per[j][q]=v;Ninc+=v;});coh[q]=sr*sr+si*si;Nc+=coh[q];}
 const cC=cdf(coh),cP=per.map(cdf),wP=per.map(p=>p.reduce((a,b)=>a+b,0)),wI=(1-gamma)*Ninc,wC=gamma*Nc,I=new Float64Array(n);
 for(let q=0;q<n;q++){let inc=0;for(const p of per)inc+=p[q];I[q]=gamma*coh[q]+(1-gamma)*inc;}
 return{W,ys,I,A,next(r){let idx,slit=-1;if(r()*(wI+wC)<wC)idx=draw(cC,r());else{let t=r()*Ninc,j=0;while(j<wP.length-1&&t>wP[j]){t-=wP[j];j++;}slit=j;idx=draw(cP[j],r());}
  const y=-W+2*W*(idx/n);return{y,slit};}};}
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
 return rows;}
if(typeof module!=='undefined')module.exports={PH,MASS,lamElectron,lamMass,slitCenters,amplitudes,intensity,pattern,fraunhofer,linspace,windowW,cdf,draw,mulberry,makeSampler,visibility,peaks,linfit,runTests};
/*CORE-END*/
