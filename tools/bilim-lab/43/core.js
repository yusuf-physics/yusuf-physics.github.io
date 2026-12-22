/*CORE-START*/
// ===== Bilim Lab 43 · Kütleçekim dalgaları: çekirdek =====
// Birimler: zaman saniye, kütle Güneş kütlesi; geometrik birimlerde M (s) = m·T☉
const TS=4.925490947641267e-6;// GM☉/c³ (s)
const CL=299792458,GN=6.6743e-11,MS=1.988409870698051e30,MPC=3.0856775814913673e22,MPCS=MPC/CL,YIL=365.25*86400,KPC=MPC/1000;
const TWO_PI=2*Math.PI;const RNS=12e3;// nötron yıldızı yarıçapı (m)
// ---------- birleşme sonrası kara delik (dönmesiz bileşenler) ----------
// son kütle: Tichy & Marronetti (2008); son dönme: Rezzolla vd. (2008)
function remnant(eta){const mf=1+(Math.sqrt(8/9)-1)*eta-0.4333*eta*eta-0.4392*eta**3;const af=2*Math.sqrt(3)*eta-3.871*eta*eta+4.028*eta**3;return{mf,af};}
// Kerr l=m=2, n=0 kuasinormal kip: Berti, Cardoso & Will (2006) uydurması; Mω ve kalite çarpanı Q
function qnm(a){const w=1.5251-1.1568*Math.pow(1-a,0.1292),Q=0.7+1.4187*Math.pow(1-a,-0.499);return{w,Q,wi:w/(2*Q)};}
// ikili sistemin özeti
function binary(m1,m2){const M=m1+m2,eta=m1*m2/M/M,Mc=M*Math.pow(eta,0.6),mu=m1*m2/M,R=remnant(eta),Mf=M*R.mf,q=qnm(R.af);const Ms=M*TS,Mfs=Mf*TS;
 const fisco=1/(Math.pow(6,1.5)*Math.PI*Ms);// dalga frekansı (2 × yörünge)
 const fqnm=q.w/(TWO_PI*Mfs),tau=2*q.Q/(q.w/Mfs);
 const wpk=0.62*q.w/R.mf;// en büyük genlikteki dalga frekansı (M birimi); eşit kütlede 0,359 (sayısal görelilik)
 return{m1,m2,M,eta,Mc,mu,q:Math.max(m1,m2)/Math.min(m1,m2),Mf,af:R.af,Erad:M-Mf,fisco,fqnm,tau,Qq:q.Q,wqnm:q.w,wpk,fpk:wpk/(TWO_PI*Ms),Ms,Mfs,Mcs:Mc*TS,ns:m1<3&&m2<3,fcon:Math.sqrt(GN*M*MS/(2*RNS)**3)/Math.PI};}
// ---------- post-Newton yörünge daralması (TaylorT4, 2PN, dönmesiz) ----------
// x = (Mω)^{2/3}, ω yörünge açısal frekansı. dx/dt (M=1 birimi)
function dxdt(x,eta,pn=2){let s=1;if(pn>=1)s+=(-743/336-11/4*eta)*x;if(pn>=1.5)s+=4*Math.PI*Math.pow(x,1.5);if(pn>=2)s+=(34103/18144+13661/2016*eta+59/18*eta*eta)*x*x;return 64/5*eta*Math.pow(x,5)*s;}
// sarmal: x0'dan x_son'a; t (saniye, birleşmede 0 olacak biçimde sonra kaydırılır), orbital faz Φ
function inspiral(B,f0,pn=2,N=null){const Ms=B.Ms,eta=B.eta;const x0=Math.pow(Math.PI*Ms*f0,2/3);let xe=Math.pow(B.wpk/2,2/3);if(B.ns)xe=Math.min(xe,Math.pow(Math.PI*Ms*B.fcon,2/3));// iki nötron yıldızı: yüzeyler değince dur
 // PN serisi çok yakında bozulursa (dx/dt artmayı keserse) orada dur
 let prev=0;for(let x=x0;x<xe;x*=1.002){const v=dxdt(x,eta,pn)/Math.pow(x,5);if(v<0.2||(prev&&v>prev*1.5)){xe=x;break;}prev=v;}
 if(x0>=xe)return null;
 // uyarlanır ızgara: her adımda Δln x ≤ 0,002 ve evre artışı ≤ ΔΦ (Hermite ara değerlemesi evreyi düzgün izler)
 const g=x=>[Ms/dxdt(x,eta,pn),Math.pow(x,1.5)/dxdt(x,eta,pn)];// dt/dx (s), dΦ/dx
 const Ptot=(Math.pow(x0,-2.5)-Math.pow(xe,-2.5))/(32*eta);const dPh=Math.max(1.5,Ptot/(N||150000));
 const X=[x0],T=[0],P=[0];let x=x0;while(x<xe){const r=g(x)[1]*x;let dl=Math.min(0.002,dPh/r);let xn=Math.min(xe,x*Math.exp(dl));if(xe-xn<x*1e-6)xn=xe;const h=xn-x;const k1=g(x),k2=g(x+h/2),k4=g(xn);
  T.push(T[T.length-1]+h/6*(k1[0]+4*k2[0]+k4[0]));P.push(P[P.length-1]+h/6*(k1[1]+4*k2[1]+k4[1]));X.push(xn);x=xn;}
 N=X.length-1;
 return{X:Float64Array.from(X),T:Float64Array.from(T),P:Float64Array.from(P),N,xe,x0,dur:T[N]};}
// tam dalga biçimi (sarmal + birleşme + sönüm); t = 0 en büyük genlik anı
// h+ = A (1+cos²ι)/2 cos φ, h× = A cos ι sin φ; A yüz yüze genlik, D Mpc
function makeWave(m1,m2,f0,pn=2){const B=binary(m1,m2);const I=inspiral(B,f0,pn);if(!I)return null;const Ms=B.Ms;
 const xi=1/6;const tpk=I.dur,xE=I.X[I.N];const wE=2*Math.pow(xE,1.5)/Ms;// sarmal sonu dalga açısal frekansı (rad/s)
 const wq=B.wqnm/B.Mfs,tq=B.tau;const Apk=0.993*B.eta;// en büyük genlik (M/D birimi), η'ye ölçekli NR değeri
 // ISCO anı
 let ki=0;while(ki<I.N&&I.X[ki]<xi)ki++;const tI=I.T[ki],AI=4*B.eta*Math.min(xi,I.X[ki]);
 const W={B,I,tpk,wE,wq,tq,Apk,tI,AI,Ms,f0,pn,phiE:2*I.P[I.N]};if(B.ns){W.wq=wE;W.tq=1e-3;W.Apk=4*B.eta*xE;W.tI=tpk+1;}
 W.tStart=-tpk;W.tEnd=10*tq;return W;}
// t anındaki değerler (t: birleşmeden önce negatif)
function waveAt(W,t){const I=W.I,Ms=W.Ms,tt=t+W.tpk;
 if(tt<=I.T[I.N]){let lo=0,hi=I.N;if(tt<=0)return{x:I.X[0],phi:0,A:4*W.B.eta*I.X[0],f:Math.pow(I.X[0],1.5)/(Math.PI*Ms),ph:'s'};
  while(hi-lo>1){const m=(lo+hi)>>1;if(I.T[m]<tt)lo=m;else hi=m;}const h=I.T[hi]-I.T[lo],s=(tt-I.T[lo])/h;
  // Hermite: dΦ/dt = x^{3/2}/M bilinen türev
  const d0=Math.pow(I.X[lo],1.5)/Ms*h,d1=Math.pow(I.X[hi],1.5)/Ms*h;const s2=s*s,s3=s2*s;const Phi=(2*s3-3*s2+1)*I.P[lo]+(s3-2*s2+s)*d0+(-2*s3+3*s2)*I.P[hi]+(s3-s2)*d1;
  const x=I.X[lo]+(I.X[hi]-I.X[lo])*s;let A=4*W.B.eta*x;if(tt>W.tI){const u=(tt-W.tI)/(I.T[I.N]-W.tI);A=W.AI+(W.Apk-W.AI)*u*u*(3-2*u);}
  return{x,phi:2*Phi,A,f:Math.pow(x,1.5)/(Math.PI*Ms),ph:tt>W.tI?'b':'s'};}
 const dt=tt-I.T[I.N];const tw=W.tq/3;const w=W.wq+(W.wE-W.wq)*Math.exp(-dt/tw);// açısal frekans yumuşakça kuasinormal değere
 const phi=W.phiE+W.wq*dt+(W.wE-W.wq)*tw*(1-Math.exp(-dt/tw));const A=W.Apk*Math.exp(-dt/W.tq);return{x:NaN,phi,A,f:w/TWO_PI,ph:'r'};}
// gözlenen gerinim: D (Mpc), ι eğiklik, F+ F× anten
function strain(W,t,D,iota,Fp=1,Fx=0){const s=waveAt(W,t);const k=W.Ms/(D*MPCS);const c=Math.cos(iota);const hp=s.A*k*(1+c*c)/2*Math.cos(s.phi),hc=s.A*k*c*Math.sin(s.phi);return{hp,hc,h:Fp*hp+Fx*hc,f:s.f,A:s.A*k,ph:s.ph};}
// ---------- dedektör ----------
// L biçimli girişimölçer, kollar x ve y eksenlerinde; θ, φ kaynak yönü, ψ kutuplanma açısı
function antenna(th,ph,psi){const a=0.5*(1+Math.cos(th)**2)*Math.cos(2*ph),b=Math.cos(th)*Math.sin(2*ph);return{Fp:a*Math.cos(2*psi)-b*Math.sin(2*psi),Fx:a*Math.sin(2*psi)+b*Math.cos(2*psi)};}
// tek yönlü gürültü güç yoğunlukları S_n(f) (1/Hz)
const DETS={yer:{ad:'İleri yer dedektörü (4 km)',L:4e3,fmin:10,fmax:5000},ucuncu:{ad:'Üçüncü nesil yer dedektörü (10 km)',L:1e4,fmin:3,fmax:8000},uzay:{ad:'Uzay dedektörü (2,5 milyon km)',L:2.5e9,fmin:2e-5,fmax:0.5}};
function Sn(det,f){if(det==='yer'){if(f<10)return Infinity;const x=f/245.4;return 1e-48*(0.0152*Math.pow(x,-4)+0.2935*Math.pow(x,9/4)+2.7951*Math.pow(x,1.5)-6.508*Math.pow(x,0.75)+17.7622);}
 if(det==='ucuncu'){if(f<1)return Infinity;const x=f/100;const s=2.39e-27*Math.pow(x,-15.64)+0.349*Math.pow(x,-2.145)+1.76*Math.pow(x,-0.12)+0.409*Math.pow(x,1.10);return 1e-50*s*s;}
 if(det==='uzay'){if(f<1e-5)return Infinity;const L=2.5e9,fs=19.09e-3;const Poms=(1.5e-11)**2*(1+Math.pow(2e-3/f,4)),Pacc=(3e-15)**2*(1+Math.pow(4e-4/f,2))*(1+Math.pow(f/8e-3,4));
  return 10/(3*L*L)*(Poms+2*(1+Math.cos(f/fs)**2)*Pacc/Math.pow(TWO_PI*f,4))*(1+0.6*(f/fs)**2);}return Infinity;}
// durağan faz yaklaşımıyla sarmalın Fourier genliği (yüz yüze, F+ = 1), D Mpc
function hfSPA(Mc,f,D){const Mcs=Mc*TS;return Math.sqrt(5/24)*Math.pow(Math.PI,-2/3)*Math.pow(Mcs,5/6)*Math.pow(f,-7/6)/(D*MPCS);}
// ---------- FFT (kök-2, yerinde) ----------
function fft(re,im,inv=false){const n=re.length;for(let i=1,j=0;i<n;i++){let b=n>>1;for(;j&b;b>>=1)j^=b;j|=b;if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]];}}
 for(let len=2;len<=n;len<<=1){const a=(inv?2:-2)*Math.PI/len,wr=Math.cos(a),wi=Math.sin(a);for(let i=0;i<n;i+=len){let cr=1,ci=0;for(let k=0;k<len/2;k++){const p=i+k,q=p+len/2;const tr=re[q]*cr-im[q]*ci,ti=re[q]*ci+im[q]*cr;re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;const t=cr*wr-ci*wi;ci=cr*wi+ci*wr;cr=t;}}}
 if(inv){for(let i=0;i<n;i++){re[i]/=n;im[i]/=n;}}}
// dalga biçiminin frekans genliği: düşük frekanslar SPA, birleşme bölgesi kuyruğun FFT'si (aynı modelle)
function spectrum(W,D,nf=200,fmin=null,fmax=null){const B=W.B;const fa=fmin||W.f0,fb=fmax||B.fqnm*4;const fst=Math.min(0.5*B.fisco,B.fqnm/4);
 // kuyruk: dalga frekansının fst/2'yi geçtiği andan sonrası
 let ts=-W.tpk;{let lo=-W.tpk,hi=0;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(waveAt(W,m).f<fst*0.5)lo=m;else hi=m;}ts=lo;}
 const fsamp=Math.max(16*B.fqnm,64*fst);const dur=(-ts)+W.tEnd;let n=1;while(n<dur*fsamp*2)n<<=1;n=Math.max(n,4096);const dt=1/fsamp;
 const re=new Float64Array(n),im=new Float64Array(n);const k=W.Ms/(D*MPCS);for(let i=0;i<n;i++){const t=ts+i*dt;if(t>W.tEnd)break;const s=waveAt(W,t);const u=(t-ts)/((fst*0.5<=0?1:(-ts)*0.25));const win=u<1?0.5-0.5*Math.cos(Math.PI*u):1;re[i]=s.A*k*Math.cos(s.phi)*win;}
 fft(re,im);const out=[];for(let j=0;j<nf;j++){const f=fa*Math.pow(fb/fa,j/(nf-1));let a;if(f<fst)a=spaPN(W,f,D);else{const b=f*n*dt;const i0=Math.floor(b),w=b-i0;if(i0+1>=n/2)a=0;else a=dt*((1-w)*Math.hypot(re[i0],im[i0])+w*Math.hypot(re[i0+1],im[i0+1]));}out.push([f,a]);}
 // birleştirme noktasında süreklilik: kuyruk FFT'sini SPA'ya ölçekleme yapılmaz, yalnız rapor edilir
 return out;}
// modelle tutarlı durağan faz genliği: Newton formülü × (ḟ_N/ḟ_PN)^{1/2}
function spaPN(W,f,D){const B=W.B,x=Math.pow(Math.PI*B.Ms*f,2/3);return hfSPA(B.Mc,f,D)*Math.sqrt(dxdt(x,B.eta,0)/dxdt(x,B.eta,W.pn));}
// SNR (en uygun yönelim): ρ² = 4 ∫ |h̃|²/S_n df
function snr(spec,det){let s=0;for(let i=1;i<spec.length;i++){const[f0,a0]=spec[i-1],[f1,a1]=spec[i];const g=(f,a)=>{const n=Sn(det,f);return isFinite(n)?a*a/n:0;};s+=(g(f0,a0)+g(f1,a1))/2*(f1-f0);}return Math.sqrt(4*s);}
// ---------- Peters & Mathews (1963): eksantrik yörüngede dönem azalması ----------
function petersPdot(Pb,e,mp,mc){// Pb saniye; sonuç s/s
 const fe=(1+73/24*e*e+37/96*e**4)/Math.pow(1-e*e,3.5);return -192*Math.PI/5*Math.pow(TWO_PI*TS/Pb,5/3)*fe*mp*mc/Math.pow(mp+mc,1/3);}
// dairesel yörüngede birleşmeye kalan süre (s), a (m)
function tMergeCirc(a,m1,m2){const M=(m1+m2)*MS,mu=m1*m2/(m1+m2)*MS;return 5/256*Math.pow(CL,5)*Math.pow(a,4)/(GN**3*mu*M*M);}
// Peters (1964): eksantrik yörüngede birleşmeye kalan süre; a(e) bağıntısıyla e üzerinden sayısal integral
function tMerge(Pb,e0,m1,m2){const M=(m1+m2)*MS;const a0=Math.cbrt(GN*M*(Pb/TWO_PI)**2);if(e0<1e-6)return{a:a0,T:tMergeCirc(a0,m1,m2)};
 const beta=GN**3*m1*m2*MS*MS*M/CL**5;/* Peters: de/dt = −(304/15) e β /(a⁴(1−e²)^{5/2})(1+121/304 e²) */const g=e=>Math.pow(e,12/19)/(1-e*e)*Math.pow(1+121/304*e*e,870/2299);const c0=a0/g(e0);
 // e = e0·s^{19/48} değişkeni: integrand s→0'da düzgün
 const N=4000;let T=0;const F=s=>{if(s<=0)return 0;const e=e0*Math.pow(s,19/48),de=e0*19/48*Math.pow(s,19/48-1);const a=c0*g(e);return 15/304*a**4*Math.pow(1-e*e,2.5)/(beta*e*(1+121/304*e*e))*de;};
 for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;T+=(b-a)/6*(F(a)+4*F((a+b)/2)+F(b));}return{a:a0,T};}
// dairesel ikili: yörünge ayrımı (m) ↔ dalga frekansı
const aOfF=(f,M)=>Math.cbrt(GN*M*MS/(Math.PI*f)**2),fOfA=(a,M)=>Math.sqrt(GN*M*MS/a**3)/Math.PI;
// kütleçekim ışıma gücü (W), dairesel: 32/5 G⁴ μ² M³ /(c⁵ a⁵)
const Lgw=(a,m1,m2)=>32/5*GN**4*(m1*m2*MS*MS)**2*((m1+m2)*MS)/(CL**5*a**5);
// ---------- eşleşik süzgeç ----------
// Newton chirp'i (yalnızca sarmal), örnekleme fs, uzunluk n; tc birleşme örneği
function chirpN(Mc,fs,n,tc,f0,ph0=0){const Mcs=Mc*TS,out=new Float64Array(n);for(let i=0;i<n;i++){const tau=(tc-i)/fs;if(tau<=0)break;const f=Math.pow(5/256/tau,3/8)*Math.pow(Mcs,-5/8)/Math.PI;if(f<f0)continue;if(f>fs*0.4)break;// örnekleme sınırının altında kes (örtüşme olmasın)
  const phi=-2*Math.pow(tau/(5*Mcs),5/8)+ph0;out[i]=Math.pow(Mcs,5/3)*Math.pow(Math.PI*f,2/3)*4*Math.cos(phi);}return out;}
// veri ile şablon arasındaki normalleştirilmiş ilişki (beyaz gürültü için): zaman ve fazda en büyük
function matchFilter(data,tmpl,sigma){const n=data.length;const dr=Float64Array.from(data),di=new Float64Array(n),tr=Float64Array.from(tmpl),ti=new Float64Array(n);fft(dr,di);fft(tr,ti);
 // analitik sinyal: yalnız pozitif frekanslar ×2
 const zr=new Float64Array(n),zi=new Float64Array(n);for(let k=1;k<n/2;k++){zr[k]=2*(dr[k]*tr[k]+di[k]*ti[k]);zi[k]=2*(di[k]*tr[k]-dr[k]*ti[k]);}fft(zr,zi,true);
 let nt=0;for(let i=0;i<n;i++)nt+=tmpl[i]*tmpl[i];const norm=Math.sqrt(nt)*sigma;let best=0,bi=0;const z=new Float64Array(n);for(let i=0;i<n;i++){z[i]=Math.hypot(zr[i],zi[i])/norm;if(z[i]>best){best=z[i];bi=i;}}return{z,best,shift:bi};}
// tekrarlanabilir rastgele sayılar
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function gauss(r){let u=0,v=0;while(u===0)u=r();v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(TWO_PI*v);}
// ---------- kozmoloji: ışınım uzaklığı ↔ kırmızıya kayma (düz ΛCDM, H₀ = 67,7, Ωm = 0,31) ----------
const H0=67.7,OM=0.31;
function dLz(z){const N=200;let s=0;for(let i=0;i<N;i++){const a=i/N*z,b=(i+1)/N*z,E=q=>1/Math.sqrt(OM*(1+q)**3+1-OM);s+=(b-a)/6*(E(a)+4*E((a+b)/2)+E(b));}return(1+z)*CL/1000/H0*s;}
function zOfD(D){if(D<=0)return 0;let lo=0,hi=50;for(let i=0;i<60;i++){const m=(lo+hi)/2;if(dLz(m)<D)lo=m;else hi=m;}return(lo+hi)/2;}
// birleşmeye τ saniye kala dalga frekansı (Newton) ve tersi
const fOfTau=(Mc,tau)=>Math.pow(5/256/tau,3/8)*Math.pow(Mc*TS,-5/8)/Math.PI,tauOfF=(Mc,f)=>5/256*Math.pow(Math.PI*f,-8/3)*Math.pow(Mc*TS,-5/3);
// ---------- doğrulama ----------
async function runTests(){const R=[];const f=(v,d)=>(+v).toFixed(d).replace('.',',').replace('-','−');const ok=b=>b?'geçti':'kaldı';const tn0=v=>Math.round(v).toLocaleString('tr-TR');const SUP={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};const ex=(v,d)=>{const e=Math.floor(Math.log10(Math.abs(v)));return f(v/10**e,d)+' × 10'+String(e).split('').map(c=>SUP[c]).join('');};
 // 1. Hulse–Taylor çift atarcası
 {const P=0.322997448918*86400,e=0.6171340;const pd=petersPdot(P,e,1.438,1.390);const exp=-2.40263e-12;
  R.push(['Hulse–Taylor atarcası: dönem azalması','PSR B1913+16; P = 0,322997 gün, e = 0,61713, m = 1,438 + 1,390 M☉ (Weisberg & Huang 2016). Genel göreliliğin öngörüsü −2,40263 × 10⁻¹²; kütleler üç basamağa yuvarlı','dP/dt',ex(pd,4),ex(exp,4)+' (±%0,1)',ok(Math.abs(pd/exp-1)<1e-3)]);
  const T=tMerge(P,e,1.438,1.390).T/YIL/1e6,Tc=tMerge(P,1e-9,1.438,1.390).T,Ta=tMergeCirc(tMerge(P,1e-9,1.438,1.390).a,1.438,1.390);
  R.push(['Hulse–Taylor: birleşmeye kalan süre','Peters (1964) denklemlerinin sayısal integrali; dairesel sınırda kapalı formül 5c⁵a⁴/(256 G³μM²)','süre · dairesel sınır oranı',f(T,1)+' milyon yıl · '+f(Tc/Ta,5),'≈ 300 milyon yıl · 1',ok(Math.abs(T-300)<10&&Math.abs(Tc/Ta-1)<1e-3)]);}
 // 2. eşit kütleli birleşme: sayısal görelilik
 {const r=remnant(0.25);R.push(['Eşit kütleli birleşmenin kalıntısı','Dönmesiz eşit kütleler; sayısal görelilik (Scheel vd. 2009): M_son = 0,95162 M, χ = 0,68646','son kütle · son dönme',f(r.mf,4)+' · '+f(r.af,4),'0,9516 · 0,6865 (±0,002)',ok(Math.abs(r.mf-0.95162)<0.002&&Math.abs(r.af-0.68646)<0.002)]);}
 // 3. kuasinormal kip
 {const q=qnm(0),q7=qnm(0.7);R.push(['Kara deliğin “çınlaması” (kuasinormal kip)','l = m = 2, n = 0. Schwarzschild: Mω = 0,37367 − 0,08896i (Leaver 1985); a = 0,7: 0,5326 − 0,0808i (Berti tabloları)','Mω (a=0) · Mω (a=0,7)',f(q.w,4)+' − '+f(q.wi,4)+'i · '+f(q7.w,4)+' − '+f(q7.wi,4)+'i','uydurma hatası < %2,5',ok(Math.abs(q.w/0.37367-1)<0.025&&Math.abs(q.wi/0.08896-1)<0.025&&Math.abs(q7.w/0.5326-1)<0.025&&Math.abs(q7.wi/0.0808-1)<0.025)]);}
 // 4. GW150914
 {const z=1.09,B=binary(36,29),Bd=binary(36*z,29*z);
  R.push(['GW150914: kalıntı kara delik','m = 36 + 29 M☉ (kaynak çerçevesi). LIGO–Virgo (2016): son kütle 62 ± 4 M☉, dönme 0,67 (+0,05 −0,07), ışınan enerji 3,0 ± 0,5 M☉c²','son kütle · dönme · enerji',f(B.Mf,1)+' · '+f(B.af,3)+' · '+f(B.Erad,2),'62 ± 4 · 0,60–0,72 · 2,5–3,5',ok(Math.abs(B.Mf-62)<4&&B.af>0.6&&B.af<0.72&&Math.abs(B.Erad-3)<0.5)]);
  R.push(['GW150914: sönüm frekansı ve süresi','Aynı kalıntı, gözlenen (kırmızıya kaymış, z = 0,09) çerçevede. Genel görelilik sınaması makalesi: f ≈ 251 Hz, τ ≈ 4 ms','f · τ',f(Bd.fqnm,1)+' Hz · '+f(Bd.tau*1000,2)+' ms','251 Hz · 4 ms (±%5)',ok(Math.abs(Bd.fqnm/251-1)<0.05&&Math.abs(Bd.tau/0.004-1)<0.05)]);}
 // 5. dörtkutup formülü: küre üzerinde enerji akısı
 {const m1=1.4,m2=1.4,a=1e6;const M=(m1+m2)*MS,mu=m1*m2/(m1+m2)*MS,w=Math.sqrt(GN*M/a**3);const D=1;const A=4*GN*mu*w*w*a*a/(CL**4*D);// h genliği (yüz yüze)
  // ⟨ḣ+² + ḣ×²⟩ = (2ω)² A²/2 · [((1+c²)/2)² + c²]
  let s=0;const N=2000;for(let i=0;i<N;i++){const c=-1+(i+0.5)*2/N;s+=(((1+c*c)/2)**2+c*c)*2/N;}const P=CL**3*D*D/(16*Math.PI*GN)*(2*w)**2*A*A/2*2*Math.PI*s;
  R.push(['Kütleçekim ışıma gücü','Dairesel ikilinin h+ ve h× genliklerinden küre üzerinde sayısal enerji akısı; karşılaştırma Peters–Mathews formülü L = 32G⁴μ²M³/(5c⁵a⁵)','L_sayısal / L_formül',f(P/Lgw(a,m1,m2),6),'1',ok(Math.abs(P/Lgw(a,m1,m2)-1)<1e-5)]);}
 // 6. anten örüntüsü
 {let s=0,n=0;for(let i=0;i<60;i++)for(let j=0;j<60;j++)for(let k=0;k<8;k++){const c=-1+(i+0.5)/30,th=Math.acos(c),ph=(j+0.5)/60*TWO_PI,ps=(k+0.5)/8*Math.PI;const F=antenna(th,ph,ps);s+=F.Fp**2+F.Fx**2;n++;}
  const z=antenna(0,0,0);R.push(['L biçimli dedektörün anten örüntüsü','Gökyüzü ve kutuplanma ortalaması ⟨F+² + F×²⟩ = 2/5; başucundan gelen dalga için F+ = 1','ortalama · F+(başucu)',f(s/n,4)+' · '+f(z.Fp,3),'0,4000 · 1',ok(Math.abs(s/n-0.4)<1e-3&&Math.abs(z.Fp-1)<1e-12)]);}
 // 7. durağan faz yaklaşımı ↔ FFT
 {const Mc=1.2,fs=4096,n=1<<16,tc=n-200,f0=25;const h=chirpN(Mc,fs,n,tc,f0);const D=100*MPCS;// genlik birimi: Mcs⁵ᐟ³ ... /D
  // pencere: başlangıçta yumuşak açılış
  const re=new Float64Array(n),im=new Float64Array(n);let st=0;while(st<n&&h[st]===0)st++;for(let i=0;i<n;i++){const u=(i-st)/(fs*0.5);re[i]=h[i]/D*(u<0?0:u<1?0.5-0.5*Math.cos(Math.PI*u):1);}fft(re,im);
  let sr=0,cnt=0;for(let k=1;k<n/2;k++){const fk=k*fs/n;if(fk<60||fk>300)continue;sr+=Math.hypot(re[k],im[k])/fs/hfSPA(Mc,fk,100);cnt++;}const r=sr/cnt;
  R.push(['Fourier genliği: durağan faz yaklaşımı','Newton chirp’i (𝓜 = 1,2 M☉, 25 Hz’den), 4096 Hz örnekleme, FFT; 60–300 Hz ortalaması. Formül |h̃| = √(5/24) π^(−2/3) 𝓜^(5/6) f^(−7/6)/D','FFT / formül',f(r,4),'1 (±%2)',ok(Math.abs(r-1)<0.02)]);}
 // 8. sarmal süresi ve dönüş sayısı
 {const B=binary(1.4,1.4);const I0=inspiral(B,10,0,20000);const Mcs=B.Mcs;// Newton terimi ile
  const f1=Math.pow(I0.xe,1.5)/(Math.PI*B.Ms);const tau=t=>5/256*Math.pow(Math.PI*t,-8/3)*Math.pow(Mcs,-5/3);const Ta=tau(10)-tau(f1);const Na=1/(32*Math.pow(Math.PI,8/3))*Math.pow(Mcs,-5/3)*(Math.pow(10,-5/3)-Math.pow(f1,-5/3));
  const I2=inspiral(B,10,2,20000);R.push(['Sarmalın süresi ve dönüş sayısı','1,4 + 1,4 M☉, 10 Hz’den; Newton düzeyinde sayısal integral ↔ kapalı formül τ = (5/256)(πf)^(−8/3)𝓜^(−5/3). 2PN düzeltmesiyle süre','süre · dalga dönüşü · 2PN süre',f(I0.dur,2)+' s · '+f(I0.P[I0.N]/Math.PI,1)+' · '+f(I2.dur,1)+' s',f(Ta,2)+' s · '+f(Na,1),ok(Math.abs(I0.dur/Ta-1)<1e-5&&Math.abs(I0.P[I0.N]/Math.PI/Na-1)<1e-5)]);}
 // 9. tayf: SPA ile birleşme kuyruğunun dikişi
 {const W=makeWave(30,30,20);const sp=spectrum(W,400,400);const B=W.B;const fst=Math.min(0.5*B.fisco,B.fqnm/4);let a=0,b=0;for(const[fq,v]of sp){if(fq<fst&&fq>fst*0.85)a=v/spaPN(W,fq,400);if(fq>fst&&fq<fst*1.15&&!b)b=v/spaPN(W,fq,400);}
  R.push(['Tayf dikişi','30 + 30 M☉: düşük frekansta durağan faz formülü (2PN ḟ ile), birleşme bölgesinde aynı dalga biçiminin FFT’si; dikiş noktasının iki yanında formüle oran','sol · sağ',f(a,3)+' · '+f(b,3),'1 · 1 (±%5)',ok(Math.abs(a-1)<1e-9&&Math.abs(b-1)<0.05)]);}
 // 10. eşleşik süzgeç
 {const fs=1024,n=1<<14,tc=n-600,f0=30,Mc=8;const r=rng(42);const sig=chirpN(Mc,fs,n,tc,f0);let e=0;for(const v of sig)e+=v*v;const amp=12/Math.sqrt(e);// ρ = 12 için gürültüye göre ölçek (σ = 1)
  const d=new Float64Array(n);for(let i=0;i<n;i++)d[i]=amp*sig[i]+gauss(r);let best=0,bm=0;for(let m=7;m<=9;m+=0.01){const t=chirpN(m,fs,n,n-600,f0);const z=matchFilter(d,t,1);if(z.best>best){best=z.best;bm=m;}}
  R.push(['Eşleşik süzgeç','Beyaz gürültüye 𝓜 = 8 M☉ chirp’i ρ = 12 ile gizlendi (tohum 42); 7–9 M☉ şablon taraması','bulunan 𝓜 · en büyük ρ',f(bm,2)+' M☉ · '+f(best,1),'8 ± 0,1 · ≈ 12',ok(Math.abs(bm-8)<0.1&&Math.abs(best-12)<2.5)]);}
 // 11. kozmoloji
 {const d=dLz(1),z=zOfD(440);R.push(['Kozmolojik uzaklık','Düz ΛCDM (H₀ = 67,7 km/s/Mpc, Ωm = 0,31). Planck 2018 parametreleriyle z = 1’de ışınım uzaklığı ≈ 6,79 Gpc; GW150914’ün 440 Mpc’si z ≈ 0,09','d_L(z=1) · z(440 Mpc)',tn0(d)+' Mpc · '+f(z,3),'≈ 6.790 · ≈ 0,09',ok(Math.abs(d/6790-1)<0.01&&Math.abs(z-0.094)<0.006)]);}
 return R;}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={runTests,binary,makeWave,waveAt,strain,spectrum,snr,Sn,hfSPA,petersPdot,tMerge,tMergeCirc,Lgw,antenna,remnant,qnm,chirpN,matchFilter,DETS,TS,MS,MPCS,YIL,dLz,zOfD,fOfTau,tauOfF};
