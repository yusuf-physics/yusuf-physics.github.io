/*CORE-START*/
// ---------- karmaşık sayılar ve 2×2 matrisler ----------
const cx=(re,im=0)=>[re,im];
const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]],csub=(a,b)=>[a[0]-b[0],a[1]-b[1]],cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],cconj=a=>[a[0],-a[1]],cabs2=a=>a[0]*a[0]+a[1]*a[1],cscale=(a,s)=>[a[0]*s,a[1]*s];
const cexp=th=>[Math.cos(th),Math.sin(th)];
function mmul(A,B){return[[cadd(cmul(A[0][0],B[0][0]),cmul(A[0][1],B[1][0])),cadd(cmul(A[0][0],B[0][1]),cmul(A[0][1],B[1][1]))],[cadd(cmul(A[1][0],B[0][0]),cmul(A[1][1],B[1][0])),cadd(cmul(A[1][0],B[0][1]),cmul(A[1][1],B[1][1]))]];}
function mvec(A,v){return[cadd(cmul(A[0][0],v[0]),cmul(A[0][1],v[1])),cadd(cmul(A[1][0],v[0]),cmul(A[1][1],v[1]))];}
function mdiff(A,B){let s=0;for(let i=0;i<2;i++)for(let j=0;j<2;j++)s=Math.max(s,Math.sqrt(cabs2(csub(A[i][j],B[i][j]))));return s;}
// küresel fazı yok sayarak karşılaştırma
function mdiffPhase(A,B){let k=null;for(let i=0;i<2&&!k;i++)for(let j=0;j<2&&!k;j++)if(cabs2(B[i][j])>1e-12){const b=B[i][j],a=A[i][j],d=cabs2(b);k=[(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];}
 return mdiff(A,[[cmul(k,B[0][0]),cmul(k,B[0][1])],[cmul(k,B[1][0]),cmul(k,B[1][1])]]);}
const I2=[[cx(1),cx(0)],[cx(0),cx(1)]];
const s2=Math.SQRT1_2;
const GATES={
 X:[[cx(0),cx(1)],[cx(1),cx(0)]],Y:[[cx(0),cx(0,-1)],[cx(0,1),cx(0)]],Z:[[cx(1),cx(0)],[cx(0),cx(-1)]],
 H:[[cx(s2),cx(s2)],[cx(s2),cx(-s2)]],S:[[cx(1),cx(0)],[cx(0),cx(0,1)]],Sd:[[cx(1),cx(0)],[cx(0),cx(0,-1)]],T:[[cx(1),cx(0)],[cx(0),cexp(Math.PI/4)]]};
// n ekseni etrafında θ dönmesi: U = cos(θ/2) I − i sin(θ/2) n·σ
function rot(n,th){const c=Math.cos(th/2),s=Math.sin(th/2),[x,y,z]=n;return[[cx(c,-s*z),cx(-s*y,-s*x)],[cx(s*y,-s*x),cx(c,s*z)]];}
// Bloch vektörü
function bloch(v){const[a,b]=v,ab=cmul(cconj(a),b);return[2*ab[0],2*ab[1],cabs2(a)-cabs2(b)];}
function fromBloch(th,ph){return[cx(Math.cos(th/2)),cscale(cexp(ph),Math.sin(th/2))];}
function norm(v){const n=Math.sqrt(cabs2(v[0])+cabs2(v[1]));return[cscale(v[0],1/n),cscale(v[1],1/n)];}
// n yönünde ölçüm: + sonucunun olasılığı (1 + n·r)/2
const probPlus=(r,n)=>(1+r[0]*n[0]+r[1]*n[1]+r[2]*n[2])/2;
// ---------- jiromanyetik oranlar (CODATA 2018), γ/2π ----------
const GAMMA={proton:42.577478518e6,elektron:28.024951e9,'¹³C':10.7084e6,'¹⁹F':40.078e6,'³¹P':17.235e6};
// ---------- Rabi ----------
// dönen çerçevede H = (Δ σz + Ω σx)/2 ; |0⟩'dan başlayınca |1⟩ olasılığı
const rabiP=(Om,De,t)=>{const W=Math.sqrt(Om*Om+De*De);return W===0?0:Om*Om/(W*W)*Math.sin(W*t/2)**2;};
// Schrödinger denklemini RK4 ile çöz (karşılaştırma için)
function schrodRK4(Om,De,T,dt){let v=[cx(1),cx(0)];const f=u=>{const[a,b]=u;// i dψ/dt = Hψ → dψ/dt = −i Hψ
  const Ha=cadd(cscale(a,De/2),cscale(b,Om/2)),Hb=cadd(cscale(a,Om/2),cscale(b,-De/2));return[[Ha[1],-Ha[0]],[Hb[1],-Hb[0]]];};
 const ad=(u,k,h)=>[cadd(u[0],cscale(k[0],h)),cadd(u[1],cscale(k[1],h))];
 for(let t=0;t<T-1e-12;t+=dt){const k1=f(v),k2=f(ad(v,k1,dt/2)),k3=f(ad(v,k2,dt/2)),k4=f(ad(v,k3,dt));v=[cadd(v[0],cscale(cadd(cadd(k1[0],cscale(k2[0],2)),cadd(cscale(k3[0],2),k4[0])),dt/6)),cadd(v[1],cscale(cadd(cadd(k1[1],cscale(k2[1],2)),cadd(cscale(k3[1],2),k4[1])),dt/6))];}return v;}
// ---------- Bloch denklemleri ----------
// dM/dt = ω × M − (Mx/T2, My/T2, (Mz − M0)/T1); ω = (Ω cos φ, Ω sin φ, Δ)
function blochF(w,T1,T2,M0=1){return M=>[w[1]*M[2]-w[2]*M[1]-M[0]/T2,w[2]*M[0]-w[0]*M[2]-M[1]/T2,w[0]*M[1]-w[1]*M[0]-(M[2]-M0)/T1];}
function rk4v(f,y,dt){const k1=f(y),a=y.map((v,i)=>v+dt/2*k1[i]),k2=f(a),b=y.map((v,i)=>v+dt/2*k2[i]),k3=f(b),c=y.map((v,i)=>v+dt*k3[i]),k4=f(c);return y.map((v,i)=>v+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));}
// eksen etrafında katı dönme (Rodrigues)
function rotV(M,n,th){const[c,s]=[Math.cos(th),Math.sin(th)],d=n[0]*M[0]+n[1]*M[1]+n[2]*M[2],cr=[n[1]*M[2]-n[2]*M[1],n[2]*M[0]-n[0]*M[2],n[0]*M[1]-n[1]*M[0]];return M.map((v,i)=>v*c+cr[i]*s+n[i]*d*(1-c));}
// Lorentz dağılımlı frekans kaymaları (T2*): deterministik nicelikler
function lorentzOffsets(N,T2s){const g=1/T2s,o=[];for(let i=0;i<N;i++){const u=(i+0.5)/N;o.push(g*Math.tan(Math.PI*(u-0.5)));}return o;}
function gaussOffsets(N,sig){const o=[];for(let i=0;i<N;i++){const u=(i+0.5)/N;// ters hata fonksiyonu yaklaşık (Acklam yerine basit Newton)
  let x=0;for(let k=0;k<40;k++){const F=0.5*(1+erf(x/Math.SQRT2))-u;x-=F/(Math.exp(-x*x/2)/Math.sqrt(2*Math.PI));}o.push(sig*x);}return o;}
function erf(x){const t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y;}
// serbest evrim, kesin çözüm: z etrafında Δ·t dönme, enine e^(−t/T2), boyuna T1 toparlanması
function freeStep(M,d,T1,T2,h,M0=1){const c=Math.cos(d*h),s=Math.sin(d*h),e2=Math.exp(-h/T2),e1=Math.exp(-h/T1);return[(M[0]*c-M[1]*s)*e2,(M[0]*s+M[1]*c)*e2,M0+(M[2]-M0)*e1];}
// darbe dizisi: [{p:açı, ax:[x,y,z]} | {f:süre}] ; ideal (anlık) darbeler, serbest evrimde Δ_i ve T1/T2
function runSeq(seq,offs,T1,T2,dt,rec){let Ms=offs.map(()=>[0,0,1]);let t=0;const out=[];const sample=()=>{let s=[0,0,0];for(const M of Ms)for(let k=0;k<3;k++)s[k]+=M[k]/Ms.length;out.push([t,...s]);};sample();
 for(const st of seq){if(st.p!=null){Ms=Ms.map(M=>rotV(M,st.ax,st.p));sample();continue;}const n=Math.max(1,Math.round(st.f/dt)),h=st.f/n;for(let k=0;k<n;k++){Ms=Ms.map((M,i)=>freeStep(M,offs[i],T1,T2,h));t+=h;if(rec&&k%rec===0)sample();}sample();}
 return{Ms,out};}
// ---------- testler ----------
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 // 1 Larmor
 {const B=1.5,fp=GAMMA.proton*B/1e6,fe=GAMMA.elektron*0.35/1e9;// sayısal: Bloch vektörünün z ekseni etrafında dönme hızı
  const w=2*Math.PI*fp;let M=[1,0,0];const T=1/fp*20.5,dt=T/20500;let cr=0,prev=0;for(let t=0;t<T;t+=dt){const nM=rk4v(blochF([0,0,w],1e9,1e9),M,dt);if(prev<0&&nM[1]>=0)cr++;prev=nM[1];M=nM;}
  push(['Larmor frekansı','γ/2π (proton) = 42,577 MHz/T, B = 1,5 T; elektron, B = 0,35 T (X bandı EPR)','proton f = γB/2π (MHz) · 20 periyotta sayılan dönüş · elektron (GHz)',f(fp,3)+' · '+cr+' · '+f(fe,3),'63,866 MHz (1,5 T MR) · 20 · 9,809 GHz']);}
 await tick();
 // 2 Rabi
 {let e=0;const Om=2*Math.PI;for(const De of[0,Om/2,Om,2*Om])for(const t of[0.13,0.5,0.77,1.3]){const v=schrodRK4(Om,De,t,1e-4);e=Math.max(e,Math.abs(cabs2(v[1])-rabiP(Om,De,t)));}
  push(['Rabi formülü','Ω/2π = 1, Δ = 0, Ω/2, Ω, 2Ω; Schrödinger denklemi RK4 ile, adım 10⁻⁴','|1⟩ olasılığında formül ile sayısal çözüm arasındaki en büyük fark · Δ = Ω için en büyük olasılık',f(e*1e12,3)+' × 10⁻¹² · '+f(rabiP(Om,Om,0.5/Math.SQRT2),3),'≈ 0 · Ω²/(Ω² + Δ²) = 0,500']);}
 await tick();
 // 3 kapı cebiri
 {const G=GATES,H=G.H;const c=[['HXH = Z',mdiff(mmul(mmul(H,G.X),H),G.Z)],['HZH = X',mdiff(mmul(mmul(H,G.Z),H),G.X)],['S² = Z',mdiff(mmul(G.S,G.S),G.Z)],['T² = S',mdiff(mmul(G.T,G.T),G.S)],['H² = I',mdiff(mmul(H,H),I2)],['XYZ = iI',mdiff(mmul(mmul(G.X,G.Y),G.Z),[[cx(0,1),cx(0)],[cx(0),cx(0,1)]])],['Rz(π) ∝ Z',mdiffPhase(rot([0,0,1],Math.PI),G.Z)],['Ry(π/2)·Rz(π) ∝ H',mdiffPhase(mmul(rot([0,1,0],Math.PI/2),rot([0,0,1],Math.PI)),H)]];
  push(['Kuantum kapıları','Pauli, Hadamard, S, T matrisleri; dönmeler U = cos(θ/2) I − i sin(θ/2) n·σ','sekiz özdeşlikte en büyük matris farkı',(()=>{const m=Math.max(...c.map(q=>q[1]));if(m===0)return'0';const e=Math.floor(Math.log10(m));return f(m/10**e,1)+' × 10'+String(e).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);})(),c.map(q=>q[0]).join(', ')]);}
 // 4 ölçüm istatistiği
 {const rr=mulberry(42);const N=20000;const out=[];for(const[th,n,lab]of[[Math.PI/2,[0,0,1],'|+⟩, z'],[Math.PI/3,[0,0,1],'θ = 60°, z'],[Math.PI/3,[1,0,0],'θ = 60°, x']]){const r=bloch(fromBloch(th,0));const p=probPlus(r,n);let k=0;for(let i=0;i<N;i++)if(rr()<p)k++;out.push([lab,k/N,p]);}
  push(['Ölçüm olasılıkları (Born kuralı)','20 000 ölçüm; durum ve ölçüm ekseni','+ sonucunun sıklığı / olasılık: '+out.map(q=>q[0]).join(' · '),out.map(q=>f(q[1],3)+' / '+f(q[2],3)).join(' · '),'cos²(α/2): 0,500 · 0,750 · 0,933 (α ölçüm ekseniyle açı)']);}
 await tick();
 // 5 Bloch: T2 ve T1
 {const T1=50,T2=10;let M=[1,0,0];for(let t=0;t<10;t+=0.01)M=rk4v(blochF([0,0,0],T1,T2),M,0.01);const mxy=Math.hypot(M[0],M[1]);
  let N=[0,0,-1],tz=NaN,prev=-1;for(let t=0;t<100;t+=0.001){const nN=rk4v(blochF([0,0,0],T1,T2),N,0.001);if(prev<0&&nN[2]>=0)tz=t+0.001;prev=nN[2];N=nN;}
  push(['Durulma (T1, T2)','T1 = 50, T2 = 10 ms; enine mıknatıslanma ve ters çevirme–toparlanma','t = T2’de |Mxy| · Mz’nin sıfırdan geçtiği an (ms)',f(mxy,5)+' · '+f(tz,3),'e⁻¹ = 0,36788 · T1 ln 2 = 34,657']);}
 await tick();
 // 6 spin yankısı
 {const T2=40,T2s=2,NS=50000,offs=lorentzOffsets(NS,T2s),tau=5;const seq=[{p:Math.PI/2,ax:[1,0,0]},{f:tau},{p:Math.PI,ax:[0,1,0]},{f:tau}];const r=runSeq(seq,offs,1e9,T2,tau,0);const M=r.Ms.reduce((s,m)=>[s[0]+m[0]/NS,s[1]+m[1]/NS,s[2]],[0,0,0]);
  const fid=runSeq([{p:Math.PI/2,ax:[1,0,0]},{f:2*tau}],offs,1e9,T2,2*tau,0).Ms.reduce((s,m)=>[s[0]+m[0]/NS,s[1]+m[1]/NS],[0,0]);
  push(['Hahn yankısı (1950)','50 000 spin, T2* = 2 ms (Lorentz), T2 = 40 ms; 90° – 5 ms – 180° – 5 ms','|Mxy|: yankıda · yankısız serbest sönüm, aynı anda (10 ms)',f(Math.hypot(M[0],M[1]),4)+' · '+f(Math.hypot(fid[0],fid[1]),4),'e^(−2τ/T2) = '+f(Math.exp(-2*tau/T2),4)+' · e^(−2τ/T2* − 2τ/T2) = '+f(Math.exp(-2*tau/T2s-2*tau/T2),4)]);}
 await tick();
 // 7 Ramsey
 {let e=0;for(const De of[0.3,1.1,2.5])for(const tau of[0.5,1.7,3]){let v=[cx(1),cx(0)];const P=rot([1,0,0],Math.PI/2);v=mvec(P,v);v=mvec(rot([0,0,1],De*tau),v);v=mvec(P,v);e=Math.max(e,Math.abs(cabs2(v[1])-Math.cos(De*tau/2)**2));}
  push(['Ramsey girişimi','iki ideal π/2 darbesi arasında τ süre, kayma Δ','|1⟩ olasılığında formülden en büyük fark',f(e*1e15,2)+' × 10⁻¹⁵','P = cos²(Δτ/2); atom saatlerinin temeli']);}
 // 8 Stern–Gerlach zinciri
 {const rr=mulberry(7);let n1=0,n2=0,N=20000;for(let i=0;i<N;i++){let r=[0,0,1];// z+ seçildi
   const px=probPlus(r,[1,0,0]);r=rr()<px?[1,0,0]:[-1,0,0];if(r[0]<0)continue;n1++;const pz=probPlus(r,[0,0,1]);if(rr()<pz)n2++;}
  push(['Ardışık Stern–Gerlach','z+ seçilmiş atomlar → x ölçümü, x+ seçilir → yeniden z','x+ oranı · ikinci z ölçümünde z+ oranı',f(n1/N,3)+' · '+f(n2/n1,3),'0,5 · 0,5: x ölçümü z bilgisini siler']);}
 return rows;}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
/*CORE-END*/
if(typeof module!=="undefined")module.exports={freeStep,cx,cadd,cmul,cabs2,mmul,mvec,GATES,rot,bloch,fromBloch,norm,probPlus,GAMMA,rabiP,schrodRK4,blochF,rk4v,rotV,lorentzOffsets,runSeq,mulberry,runTests,mdiff,I2};
