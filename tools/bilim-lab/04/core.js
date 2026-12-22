/*CORE-START*/
const TAU=2*Math.PI;
// ---- closed curve -> uniform arc-length samples (complex numbers as [re,im]) ----
function resample(pts,M){
 const n=pts.length,L=[0];for(let i=0;i<n;i++){const a=pts[i],b=pts[(i+1)%n];L.push(L[i]+Math.hypot(b[0]-a[0],b[1]-a[1]));}
 const tot=L[n],out=[];let j=0;
 for(let k=0;k<M;k++){const s=tot*k/M;while(L[j+1]<s)j++;const a=pts[j],b=pts[(j+1)%n],seg=L[j+1]-L[j],u=seg>0?(s-L[j])/seg:0;out.push([a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u]);}
 return out;}
// centre and scale to unit rms radius about the centroid
function normalize(z){const N=z.length;let cx=0,cy=0;for(const p of z){cx+=p[0];cy+=p[1];}cx/=N;cy/=N;let r=0;for(const p of z)r+=(p[0]-cx)**2+(p[1]-cy)**2;r=Math.sqrt(r/N)||1;return z.map(p=>[(p[0]-cx)/r,(p[1]-cy)/r]);}
// ---- discrete Fourier transform: c_k = (1/N) sum z_n e^{-i 2pi k n/N}, k = -N/2 .. N/2-1 ----
function dft(z){const N=z.length,out=[],cs=new Float64Array(N),sn=new Float64Array(N);
 for(let m=0;m<N;m++){cs[m]=Math.cos(TAU*m/N);sn[m]=Math.sin(TAU*m/N);}
 for(let k=-Math.floor(N/2);k<Math.ceil(N/2);k++){let re=0,im=0;const kk=((k%N)+N)%N;
  for(let n=0;n<N;n++){const m=(kk*n)%N,c=cs[m],s=sn[m];re+=z[n][0]*c+z[n][1]*s;im+=z[n][1]*c-z[n][0]*s;}
  re/=N;im/=N;out.push({f:k,re,im,amp:Math.hypot(re,im),ph:Math.atan2(im,re)});}
 return out;}
// order: centre term first, then by amplitude (default) or by |frequency|
function order(C,byAmp){const c0=C.find(c=>c.f===0),r=C.filter(c=>c.f!==0);
 r.sort(byAmp?(a,b)=>b.amp-a.amp:(a,b)=>Math.abs(a.f)-Math.abs(b.f)||b.f-a.f);return[c0,...r];}
// sum of the first n terms at phase t in [0,1)
function partial(C,n,t){let x=0,y=0;for(let i=0;i<n&&i<C.length;i++){const c=C[i],a=TAU*c.f*t;x+=c.re*Math.cos(a)-c.im*Math.sin(a);y+=c.re*Math.sin(a)+c.im*Math.cos(a);}return[x,y];}
// rms distance between the n-term curve and the samples
function curveErr(C,n,z){let e=0;const N=z.length;for(let i=0;i<N;i++){const p=partial(C,n,i/N);e+=(p[0]-z[i][0])**2+(p[1]-z[i][1])**2;}return Math.sqrt(e/N);}

// ---- 1D periodic signals on x in [-pi, pi): f(x), analytic sine/cosine coefficients ----
const WAVES={
 kare:{n:'Kare dalga',f:x=>x===0||Math.abs(x)===Math.PI?0:(x>0?1:-1),a0:0,a:k=>0,b:k=>k%2?4/(Math.PI*k):0,jump:2},
 testere:{n:'Testere dişi',f:x=>Math.abs(x)===Math.PI?0:x/Math.PI,a0:0,a:k=>0,b:k=>2*(k%2?1:-1)/(Math.PI*k),jump:2},
 ucgen:{n:'Üçgen dalga',f:x=>1-2*Math.abs(x)/Math.PI,a0:0,a:k=>k%2?8/(Math.PI*Math.PI*k*k):0,b:k=>0,jump:0},
 yarim:{n:'Yarım dalga doğrultucu',f:x=>Math.max(0,Math.sin(x)),a0:2/Math.PI,a:k=>k%2?0:-2/(Math.PI*(k*k-1)),b:k=>k===1?0.5:0,jump:0},
 darbe:{n:'Darbe dizisi (%20)',f:x=>Math.abs(x)<0.2*Math.PI?1:0,a0:0.4,a:k=>2*Math.sin(0.2*Math.PI*k)/(Math.PI*k),b:k=>0,jump:1}};
// numerical coefficients by the midpoint rule with M samples (used for checking and for drawn signals)
function coefNum(f,K,M){M=M||8192;const a=new Float64Array(K+1),b=new Float64Array(K+1);
 for(let m=0;m<M;m++){const x=-Math.PI+TAU*(m+0.5)/M,v=f(x);for(let k=0;k<=K;k++){a[k]+=v*Math.cos(k*x);b[k]+=v*Math.sin(k*x);}}
 for(let k=0;k<=K;k++){a[k]*=2/M;b[k]*=2/M;}return{a0:a[0],a,b};}
function coefAn(w,K){const a=new Float64Array(K+1),b=new Float64Array(K+1);for(let k=1;k<=K;k++){a[k]=w.a(k);b[k]=w.b(k);}return{a0:w.a0,a,b};}
function S(c,N,x){let s=c.a0/2;for(let k=1;k<=N;k++)s+=c.a[k]*Math.cos(k*x)+c.b[k]*Math.sin(k*x);return s;}
// rms error of S_N against f on a fine grid
function rmsErr(f,c,N,M){M=M||4096;let e=0;for(let m=0;m<M;m++){const x=-Math.PI+TAU*(m+0.5)/M;e+=(f(x)-S(c,N,x))**2;}return Math.sqrt(e/M);}
// maximum of S_N on (0, pi): for the square wave this is the Gibbs overshoot
function gibbsMax(c,N){let m=-1e9;const M=4000,x1=Math.min(Math.PI,6*Math.PI/N+0.01);for(let i=1;i<=M;i++){const v=S(c,N,x1*i/M);if(v>m)m=v;}return m;}
function slope(xs,ys){const n=xs.length,mx=xs.reduce((s,v)=>s+v,0)/n,my=ys.reduce((s,v)=>s+v,0)/n;let a=0,b=0;for(let i=0;i<n;i++){a+=(xs[i]-mx)*(ys[i]-my);b+=(xs[i]-mx)**2;}return a/b;}
function heart(M){const p=[];for(let i=0;i<M;i++){const t=TAU*i/M;p.push([16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]);}return p;}

// ---- validation (shared by gen_static and the page button) ----
async function runTests(cb,tur){const rows=[],f=v=>v.toPrecision(4).replace('.',',').replace('-','−'),pause=()=>new Promise(r=>setTimeout(r,0));
 // 1. exact reconstruction and Parseval on a drawn-like curve
 const z=normalize(resample(heart(400),256)),C=dft(z),Co=order(C,true);
 let rec=0;for(let i=0;i<z.length;i++){const p=partial(Co,C.length,i/z.length);rec=Math.max(rec,Math.hypot(p[0]-z[i][0],p[1]-z[i][1]));}
 rows.push(['Tam geri çatma','Kalp, 256 epiçember','En büyük nokta hatası',rec.toExponential(1),'0 (yuvarlama)']);
 let pe=0,pc=0;for(const p of z)pe+=p[0]**2+p[1]**2;pe/=z.length;for(const c of C)pc+=c.amp**2;
 rows.push(['Parseval özdeşliği','Kalp, 256 örnek','Σ|cₖ|² / ortalama |z|²',f(pc/pe),'1']);
 // 2. sorting by amplitude is never worse than sorting by frequency
 const Cf=order(C,false),e10a=curveErr(Co,11,z),e10f=curveErr(Cf,11,z);
 rows.push(['Büyüklüğe göre sıralama','Kalp, 10 epiçember','rms hata: büyüklük / frekans sırası',f(e10a)+' / '+f(e10f),'ilki ≤ ikincisi']);
 if(tur){const zt=normalize(resample(tur,1024)),Ct=order(dft(zt),true);const e=[20,60,200].map(n=>curveErr(Ct,n+1,zt));
  rows.push(['Türkiye kıyı çizgisi','1024 örnek','rms hata (20 / 60 / 200 epiçember)',e.map(v=>'%'+(100*v).toFixed(1).replace('.',',')).join(' / '),'azalmalı']);}
 cb&&cb(rows.slice());await pause();
 // 3. analytic coefficients vs numerical integration
 for(const k of['kare','testere','ucgen','yarim','darbe']){const w=WAVES[k],an=coefAn(w,15),nu=coefNum(w.f,15);let m=Math.abs(an.a0-nu.a0);for(let i=1;i<=15;i++)m=Math.max(m,Math.abs(an.a[i]-nu.a[i]),Math.abs(an.b[i]-nu.b[i]));
  rows.push(['Katsayılar',w.n+', k ≤ 15','analitik − sayısal integral (en büyük)',m.toExponential(1),'< 1e-3']);}
 cb&&cb(rows.slice());await pause();
 // 4. Gibbs overshoot
 const cq=coefAn(WAVES.kare,401),g=[25,101,401].map(N=>gibbsMax(cq,N));
 rows.push(['Gibbs aşması','Kare dalga, N = 25 / 101 / 401','tepe değeri',g.map(v=>v.toFixed(4).replace('.',',')).join(' / '),'1,1790 (2/π·Si(π))']);
 // 5. convergence rates
 const Ns=[16,32,64,128],cs=coefAn(WAVES.kare,128),ct=coefAn(WAVES.ucgen,128);
 const es=Ns.map(N=>rmsErr(WAVES.kare.f,cs,N)),et=Ns.map(N=>rmsErr(WAVES.ucgen.f,ct,N)),lx=Ns.map(Math.log);
 rows.push(['Yakınsama hızı','Kare dalga (sıçramalı)','rms hata ∝ N^p, p',f(slope(lx,es.map(Math.log))),'−0,5']);
 rows.push(['Yakınsama hızı','Üçgen dalga (kırıklı)','rms hata ∝ N^p, p',f(slope(lx,et.map(Math.log))),'−1,5']);
 // 6. Parseval for the square wave: sum b_k^2 / 2 -> mean f^2 = 1  (pi^2/8 identity)
 let s=0;for(let k=1;k<=401;k+=2)s+=cq.b[k]**2/2;rows.push(['Parseval (kare dalga)','k ≤ 401','Σ bₖ²/2',f(s),'1 (π²/8 = Σ 1/k²)']);
 cb&&cb(rows.slice());return runTests2(cb,rows);}

// ===================== Sürüm 2: FFT, pencereler, ısı denklemi, titreşen tel, 2B dönüşüm =====================
// kök-2 hızlı Fourier dönüşümü (yerinde); inv ise 1/n ile böler
function fftc(re,im,inv){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j|=b;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t;}}
 for(let len=2;len<=n;len<<=1){const a=(inv?2:-2)*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const p=i+k,q=p+len/2;const xr=re[q]*cr-im[q]*ci,xi=re[q]*ci+im[q]*cr;re[q]=re[p]-xr;im[q]=im[p]-xi;re[p]+=xr;im[p]+=xi;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}
 if(inv)for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}}
// pencere işlevleri (periyodik biçim, uzunluk N)
const WINS={dik:{n:'Dikdörtgen',w:(i,N)=>1},hann:{n:'Hann',w:(i,N)=>0.5-0.5*Math.cos(TAU*i/N)},hamming:{n:'Hamming',w:(i,N)=>0.54-0.46*Math.cos(TAU*i/N)},blackman:{n:'Blackman',w:(i,N)=>0.42-0.5*Math.cos(TAU*i/N)+0.08*Math.cos(2*TAU*i/N)}};
// gerçek bir sinyalin tek yanlı genlik tayfı; pencerenin ortalama kazancı düzeltilir (kutuya oturan sinüsün genliği doğru çıkar)
function ampSpec(x,fs,win){const N=x.length,w=WINS[win||'dik'].w;let g=0;const re=new Float64Array(N),im=new Float64Array(N);for(let i=0;i<N;i++){const v=w(i,N);g+=v;re[i]=x[i]*v;}g/=N;fftc(re,im);
 const f=[],a=[];for(let k=0;k<=N/2;k++){f.push(k*fs/N);a.push((k===0||k===N/2?1:2)*Math.hypot(re[k],im[k])/(N*g));}return{f,a};}
// örtüşme: fs ile örneklenen f frekanslı sinüsün görünen frekansı
function aliasF(f,fs){const r=((f%fs)+fs)%fs;return r>fs/2?fs-r:r;}
// pencerenin en yüksek yan lob düzeyi (dB) ve kutu arası kayıp (dB)
function winStats(win,N=64,pad=256){const M=N*pad,re=new Float64Array(M),im=new Float64Array(M),w=WINS[win].w;for(let i=0;i<N;i++)re[i]=w(i,N);fftc(re,im);const m=[];for(let k=0;k<=M/2;k++)m.push(Math.hypot(re[k],im[k]));
 let k=1;while(k<m.length-1&&m[k+1]<m[k])k++;let s=0;for(;k<m.length;k++)s=Math.max(s,m[k]);return{side:20*Math.log10(s/m[0]),scal:20*Math.log10(m[pad/2]/m[0])};}
// ---- ısı denklemi: [0, L] çubuk, uçlar 0 sıcaklıkta tutulur ----
// bₖ = (2/L)∫ f(x) sin(kπx/L) dx  (orta nokta kuralı)
function heatCoef(f,L,K,M){M=M||2000;const b=new Float64Array(K+1);for(let m=0;m<M;m++){const x=L*(m+0.5)/M,v=f(x);for(let k=1;k<=K;k++)b[k]+=v*Math.sin(k*Math.PI*x/L);}for(let k=1;k<=K;k++)b[k]*=2/M;return b;}
function heatU(b,L,al,t,x){let s=0;for(let k=1;k<b.length;k++){if(!b[k])continue;s+=b[k]*Math.exp(-al*(k*Math.PI/L)**2*t)*Math.sin(k*Math.PI*x/L);}return s;}
// sonlu farklar (açık yöntem) ile karşılaştırma çözümü
function heatFD(f,L,al,T,nx){nx=nx||200;const dx=L/nx,dt0=0.25*dx*dx/al,ns=Math.max(1,Math.ceil(T/dt0)),dt=T/ns,r=al*dt/(dx*dx);let u=new Float64Array(nx+1),v=new Float64Array(nx+1);for(let i=1;i<nx;i++)u[i]=f(i*dx);
 for(let s=0;s<ns;s++){for(let i=1;i<nx;i++)v[i]=u[i]+r*(u[i+1]-2*u[i]+u[i-1]);v[0]=0;v[nx]=0;const t=u;u=v;v=t;}return u;}
// ---- titreşen tel: L boyunda, p noktasından h kadar çekilip bırakılan tel ----
function pluckCoef(p,L,h,K){const b=new Float64Array(K+1);for(let k=1;k<=K;k++)b[k]=2*h*L*L/(Math.PI**2*k*k*p*(L-p))*Math.sin(k*Math.PI*p/L);return b;}
// dar bir çekiçle vurulan tel: başlangıç hızı p'de yoğun, genlik ∝ sin(kπp/L)/k
function strikeCoef(p,L,v,K,w){w=w||0.01*L;const b=new Float64Array(K+1);for(let k=1;k<=K;k++){const kk=k*Math.PI/L;const s=Math.sin(kk*w/2)/(kk*w/2||1);b[k]=2*v*w/L*Math.sin(kk*p)*s/(k*Math.PI);}return b;}
// ---- 2B ayrık Fourier dönüşümü (n × n, n ikinin kuvveti) ----
function fft2(re,im,n,inv){const r=new Float64Array(n),i_=new Float64Array(n);for(let y=0;y<n;y++){for(let x=0;x<n;x++){r[x]=re[y*n+x];i_[x]=im[y*n+x];}fftc(r,i_,inv);for(let x=0;x<n;x++){re[y*n+x]=r[x];im[y*n+x]=i_[x];}}
 for(let x=0;x<n;x++){for(let y=0;y<n;y++){r[y]=re[y*n+x];i_[y]=im[y*n+x];}fftc(r,i_,inv);for(let y=0;y<n;y++){re[y*n+x]=r[y];im[y*n+x]=i_[y];}}}
// en büyük p oranındaki katsayıları tutup geri çat; tutulan enerji payını da döndür
function compress2(img,n,keep){const re=Float64Array.from(img),im=new Float64Array(n*n);fft2(re,im,n,false);const m=new Float64Array(n*n);let tot=0;for(let i=0;i<n*n;i++){m[i]=re[i]*re[i]+im[i]*im[i];tot+=m[i];}
 const K=Math.max(1,Math.round(keep*n*n));const s=Float64Array.from(m).sort();const th=s[n*n-K];let kept=0,cnt=0;for(let i=0;i<n*n;i++){if(m[i]>=th&&cnt<K){kept+=m[i];cnt++;}else{re[i]=0;im[i]=0;}}fft2(re,im,n,true);return{rec:re,frac:kept/tot,K:cnt};}
// Fejér ortalaması (Cesàro): σ_N = Σ (1 − k/(N+1)) (aₖ cos kx + bₖ sin kx)
function Sfejer(c,N,x){let s=c.a0/2;for(let k=1;k<=N;k++){const w=1-k/(N+1);s+=w*(c.a[k]*Math.cos(k*x)+c.b[k]*Math.sin(k*x));}return s;}
async function runTests2(cb,rows){const f=v=>v.toPrecision(4).replace('.',',').replace('-','−'),db=v=>v.toFixed(1).replace('.',',').replace('-','−');
 // FFT ↔ doğrudan DFT
 {const N=256;let s=12345;const R=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648-0.5;};const z=[];for(let i=0;i<N;i++)z.push([R(),R()]);const D=dft(z);const re=Float64Array.from(z.map(p=>p[0])),im=Float64Array.from(z.map(p=>p[1]));fftc(re,im);let m=0;for(const c of D){const k=((c.f%N)+N)%N;m=Math.max(m,Math.abs(re[k]/N-c.re),Math.abs(im[k]/N-c.im));}
  rows.push(['Hızlı Fourier dönüşümü','256 rastgele karmaşık sayı','FFT − doğrudan DFT (en büyük fark)',m.toExponential(1),'< 1e-12']);}
 // örtüşme
 {const fs=1000,N=1000*1;const n=1024,x=new Float64Array(n);for(let i=0;i<n;i++)x[i]=Math.sin(TAU*900*i/fs);const sp=ampSpec(x,fs,'hann');let bi=0;for(let k=1;k<sp.a.length;k++)if(sp.a[k]>sp.a[bi])bi=k;
  rows.push(['Örtüşme (aliasing)','900 Hz sinüs, 1000 Hz örnekleme','tayftaki tepe',tr0(sp.f[bi])+' Hz',tr0(aliasF(900,fs))+' Hz (fs − f)']);}
 // pencereler
 {const r=['dik','hann','blackman'].map(w=>winStats(w));rows.push(['Pencere yan lobları','Dikdörtgen / Hann / Blackman','en yüksek yan lob (dB)',r.map(q=>db(q.side)).join(' / '),'−13,3 / −31,5 / −58,1']);
  rows.push(['Kutu arası kayıp','Dikdörtgen / Hann / Blackman, yarım kutu kayık','genlik kaybı (dB)',r.map(q=>db(q.scal)).join(' / '),'−3,9 / −1,4 / −1,1']);}
 // genlik kestirimi
 {const fs=1024,n=1024,x=new Float64Array(n);for(let i=0;i<n;i++)x[i]=0.7*Math.cos(TAU*100*i/fs)+0.3*Math.sin(TAU*250*i/fs);const a=['dik','hann','blackman'].map(w=>{const s=ampSpec(x,fs,w);return s.a[100].toFixed(4)+'·'+s.a[250].toFixed(4);});
  rows.push(['Genlik kestirimi','0,7 cos(100 Hz) + 0,3 sin(250 Hz), kutuya oturan frekanslar','dik / Hann / Blackman',a.join(' / ').replace(/\./g,','),'0,7000·0,3000 hepsinde']);}
 cb&&cb(rows.slice());await new Promise(r=>setTimeout(r,0));
 // belirsizlik ilkesi: Gauss darbesi
 {const n=4096,fs=1000,sg=0.02,x=new Float64Array(n),im=new Float64Array(n);let st=0,w=0;for(let i=0;i<n;i++){const t=(i-n/2)/fs;x[i]=Math.exp(-t*t/(2*sg*sg));st+=t*t*x[i]**2;w+=x[i]**2;}st=Math.sqrt(st/w);fftc(x,im);let sf=0,wf=0;for(let k=0;k<n;k++){const fk=(k<n/2?k:k-n)*fs/n,p=x[k]**2+im[k]**2;sf+=fk*fk*p;wf+=p;}sf=Math.sqrt(sf/wf);
  rows.push(['Belirsizlik ilkesi','Gauss darbesi, σ = 20 ms','σ_t · σ_f',f(st*sf),'1/(4π) = 0,07958 (en küçük olası)']);}
 // ısı denklemi
 {const L=1,al=1e-2,T=2,F=x=>Math.max(0,1-Math.abs(x-0.45)/0.15);const b=heatCoef(F,L,400,8000),u=heatFD(F,L,al,T,200);let m=0;for(let i=1;i<200;i++)m=Math.max(m,Math.abs(u[i]-heatU(b,L,al,T,i/200)));
  rows.push(['Isı denklemi','Çatı biçimli profil, α = 0,01, t = 2; 400 terim ↔ 200 aralıklı sonlu farklar','seri − sonlu farklar (en büyük)',m.toExponential(1),'< 1e-5 (ızgara hatası, Δx²)']);
  const t1=1/(al*Math.PI**2),r=heatU(b.map((v,k)=>k===1?v:0),L,al,t1,0.5)/b[1];rows.push(['Isı: ilk kipin sönümü','τ₁ = L²/(π²α) sonra','b₁(τ₁)/b₁(0)',f(r),'1/e = 0,3679']);}
 // titreşen tel
 {const L=0.65,p=L/3,h=0.004,K=12,an=pluckCoef(p,L,h,K),nu=heatCoef(x=>x<p?h*x/p:h*(L-x)/(L-p),L,K,20000);let m=0;for(let k=1;k<=K;k++)m=Math.max(m,Math.abs(an[k]-nu[k]));
  rows.push(['Çekilen tel','Gitar teli, L/3 noktasından 4 mm','analitik − sayısal katsayı; |b₃| / b₁',m.toExponential(1)+'; '+Math.abs(an[3]/an[1]).toExponential(1),'< 1e-6; 0 (3. harmonik yok)']);}
 // 2B Parseval
 {const n=64,img=new Float64Array(n*n);for(let y=0;y<n;y++)for(let x=0;x<n;x++)img[y*n+x]=((x-30)**2+(y-34)**2<300?1:0)+0.3*Math.sin(x*0.4+y*0.2);const re=Float64Array.from(img),im=new Float64Array(n*n);fft2(re,im,n,false);let a=0,b=0;for(let i=0;i<n*n;i++){a+=img[i]**2;b+=(re[i]**2+im[i]**2)/(n*n);}
  fft2(re,im,n,true);let m=0;for(let i=0;i<n*n;i++)m=Math.max(m,Math.abs(re[i]-img[i]));rows.push(['2B dönüşüm','64 × 64 görüntü','Parseval oranı; ileri + geri hata',f(b/a)+'; '+m.toExponential(1),'1; < 1e-12']);}
 // Fejér: aşma yok
 {const c=coefAn(WAVES.kare,401);let m=-1;for(let i=1;i<=4000;i++){const x=Math.PI*i/4000;m=Math.max(m,Sfejer(c,101,x));}rows.push(['Fejér ortalaması','Kare dalga, N = 101','en büyük değer',f(m),'≤ 1 (Gibbs aşması yok)']);}
 // ünlü toplamlar
 {let b=0,l=0;for(let k=1;k<=200000;k++){b+=1/(k*k);}const c=coefAn(WAVES.kare,20001);l=S(c,20001,Math.PI/2);rows.push(['Ünlü toplamlar','Σ 1/k² (200 bin terim); kare dalga x = π/2’de','6Σ1/k² ; S_N(π/2)',f(Math.sqrt(6*b))+' ; '+f(l),'π = 3,142 ; 1 (Leibniz: π/4 = 1 − 1/3 + 1/5 …)']);}
 cb&&cb(rows.slice());return rows;}
const tr0=v=>String(Math.round(v));
/*CORE-END*/
if(typeof module!=='undefined')module.exports={resample,normalize,dft,order,partial,curveErr,WAVES,coefNum,coefAn,S,rmsErr,gibbsMax,slope,heart,runTests,fftc,WINS,ampSpec,aliasF,winStats,heatCoef,heatU,heatFD,pluckCoef,strikeCoef,fft2,compress2,Sfejer};
