/*CORE-START*/
// ---------- Bilim Lab 59 · Ising modeli: çekirdek ----------
// Rastgele sayı: sfc32 (PractRand testlerini geçen 128 bitlik üreteç)
function rng(seed){let a=0x9e3779b9,b=0x243f6a88,c=0xb7e15162,d=(seed>>>0)||1;const f=()=>{a>>>=0;b>>>=0;c>>>=0;d>>>=0;let t=(a+b)|0;a=b^(b>>>9);b=(c+(c<<3))|0;c=(c<<21)|(c>>>11);d=(d+1)|0;t=(t+d)|0;c=(c+t)|0;return(t>>>0)/4294967296;};for(let i=0;i<16;i++)f();return f;}
const TC=2/Math.log(1+Math.SQRT2);
// ---------- örgü ----------
function lattice(L){const N=L*L,nb=new Int32Array(4*N);for(let y=0;y<L;y++)for(let x=0;x<L;x++){const i=y*L+x;nb[4*i]=y*L+(x+1)%L;nb[4*i+1]=y*L+(x+L-1)%L;nb[4*i+2]=((y+1)%L)*L+x;nb[4*i+3]=((y+L-1)%L)*L+x;}
 return{L,N,nb,s:new Int8Array(N).fill(1),mark:new Uint32Array(N),stamp:1,stack:new Int32Array(N),B:2*N,M:N,last:0,flips:0};}
function recount(S){let B=0,M=0;const s=S.s,nb=S.nb;for(let i=0;i<S.N;i++){M+=s[i];B+=s[i]*(s[nb[4*i]]+s[nb[4*i+2]]);}S.B=B;S.M=M;return S;}
function initSpins(S,mode,R){const L=S.L,s=S.s;for(let y=0;y<L;y++)for(let x=0;x<L;x++){const i=y*L+x;let v=1;
 if(mode==='rand')v=R()<0.5?1:-1;else if(mode==='down')v=-1;else if(mode==='half')v=x<L/2?1:-1;else if(mode==='checker')v=(x+y)%2?-1:1;else if(mode==='drop')v=Math.hypot(x-L/2+0.5,y-L/2+0.5)<L*0.22?1:-1;else if(mode==='m40')v=R()<0.7?1:-1;
 s[i]=v;}if(mode==='m0'||mode==='m40'){const want=mode==='m0'?0:Math.round(0.4*S.N/2)*2;let M=0;for(let i=0;i<S.N;i++)M+=s[i];while(M!==want){const i=(R()*S.N)|0;if(M>want&&s[i]>0){s[i]=-1;M-=2;}else if(M<want&&s[i]<0){s[i]=1;M+=2;}}}
 return recount(S);}
const energy=(S,J,h)=>-J*S.B-h*S.M; // toplam enerji
// ---------- algoritmalar ----------
// Metropolis: rastgele seçilen N spin için kabul min(1, e^{−ΔE/T})
function metropolis(S,T,J,h,R,sw=1){const s=S.s,nb=S.nb,N=S.N;const acc=new Float64Array(10);for(let k=0;k<2;k++)for(let q=0;q<5;q++){const sv=k?1:-1,ns=2*q-4,dE=2*sv*(J*ns+h);acc[k*5+q]=dE<=0?1:(T>0?Math.exp(-dE/T):0);}
 let B=S.B,M=S.M,f=0;for(let n=0,n1=N*sw;n<n1;n++){const i=(R()*N)|0,i4=4*i,si=s[i],ns=s[nb[i4]]+s[nb[i4+1]]+s[nb[i4+2]]+s[nb[i4+3]];const a=acc[(si>0?5:0)+((ns+4)>>1)];if(a>=1||R()<a){s[i]=-si;B-=2*si*ns;M-=2*si;f++;}}S.B=B;S.M=M;S.flips+=f;return f;}
// Isı banyosu (Glauber): spin, komşularının alanında dengedeki olasılığıyla yeniden seçilir
function heatbath(S,T,J,h,R,sw=1){const s=S.s,nb=S.nb,N=S.N;const pu=new Float64Array(5);for(let q=0;q<5;q++){const ns=2*q-4,x=2*(J*ns+h);pu[q]=T>0?1/(1+Math.exp(-x/T)):(x>0?1:x<0?0:0.5);}
 let B=S.B,M=S.M,f=0;for(let n=0,n1=N*sw;n<n1;n++){const i=(R()*N)|0,i4=4*i,si=s[i],ns=s[nb[i4]]+s[nb[i4+1]]+s[nb[i4+2]]+s[nb[i4+3]];const v=R()<pu[(ns+4)>>1]?1:-1;if(v!==si){s[i]=v;B-=2*si*ns;M-=2*si;f++;}}S.B=B;S.M=M;S.flips+=f;return f;}
// Wolff: bir küme kurulur (bağ olasılığı 1 − e^{−2|J|/T}) ve topluca çevrilir; alan varsa çevirme e^{−ΔE_h/T} ile kabul edilir
function wolff(S,T,J,h,R){const s=S.s,nb=S.nb,N=S.N,p=T>0?1-Math.exp(-2*Math.abs(J)/T):1,sg=J>=0?1:-1;if(++S.stamp>4e9){S.mark.fill(0);S.stamp=1;}const st=S.stamp,mk=S.mark,stack=S.stack;
 const i0=(R()*N)|0;mk[i0]=st;stack[0]=i0;let top=1,n=0,sum=0;const cl=[];
 while(top){const i=stack[--top];cl.push(i);n++;sum+=s[i];const want=sg*s[i];for(let k=0;k<4;k++){const j=nb[4*i+k];if(mk[j]!==st&&s[j]===want&&R()<p){mk[j]=st;stack[top++]=j;}}}
 const dEh=2*h*sum;if(dEh>0&&!(T>0&&R()<Math.exp(-dEh/T))){S.last=0;return 0;}
 let dB=0;for(const i of cl){for(let k=0;k<4;k++){const j=nb[4*i+k];if(mk[j]!==st)dB-=2*s[i]*s[j];}}
 for(const i of cl)s[i]=-s[i];S.B+=dB;S.M-=2*sum;S.last=st;S.flips+=n;return n;}
// Kawasaki: komşu iki zıt spin yer değiştirir; mıknatıslanma (madde miktarı) korunur
function kawasaki(S,T,J,h,R,sw=1){const s=S.s,nb=S.nb,N=S.N;let B=S.B,f=0;
 for(let n=0,n1=N*sw;n<n1;n++){const i=(R()*N)|0,j=nb[4*i+((R()*4)|0)],si=s[i],sj=s[j];if(si===sj)continue;
  const ni=s[nb[4*i]]+s[nb[4*i+1]]+s[nb[4*i+2]]+s[nb[4*i+3]],nj=s[nb[4*j]]+s[nb[4*j+1]]+s[nb[4*j+2]]+s[nb[4*j+3]];
  const dB=-2*si*ni-2*sj*nj-4,dE=-J*dB;if(dE<=0||(T>0&&R()<Math.exp(-dE/T))){s[i]=sj;s[j]=si;B+=dB;f++;}}S.B=B;S.flips+=f;return f;}
const ALG={metro:'Metropolis',heat:'Isı banyosu (Glauber)',wolff:'Wolff kümesi',kaw:'Kawasaki (korunumlu)'};
// Bir "tarama" (sweep): N spin güncellemesi. Wolff'ta N / ⟨küme boyu⟩ küme adımı bir taramaya denk sayılır.
// Adım sayısı taramanın başında, geçmiş kümelerin uzun hafızalı ortalamasından sabitlenir: taramayı "N spin çevrilince bitir"
// diye kesmek, büyük kümeli (düzenli) durumlarda daha sık ölçüm yapıp sonucu düzene doğru kaydırırdı.
function sweep(S,alg,T,J,h,R,n=1){if(alg==='metro')return metropolis(S,T,J,h,R,n);if(alg==='heat')return heatbath(S,T,J,h,R,n);if(alg==='kaw')return kawasaki(S,T,J,h,R,n);
 if(S.wT!==T||S.wJ!==J){S.wT=T;S.wJ=J;S.cs=0;S.cn=0;}const k=Math.max(1,Math.round(n*S.N/(S.cn>5?S.cs/S.cn:4)));let f=0;
 for(let q=0;q<k;q++){const c=wolff(S,T,J,h,R);f+=c;S.cs=S.cs*0.998+Math.max(c,1);S.cn=S.cn*0.998+1;if(f>8*n*S.N)break;}return f;} // üst sınır yalnızca dengeye gelirken (küme boyu hızla büyürken) devreye girer
// ---------- ölçüm ----------
function acc0(){return{n:0,e:0,e2:0,m:0,am:0,m2:0,m4:0};}
function accAdd(A,S,J,h){const e=energy(S,J,h)/S.N,m=S.M/S.N,m2=m*m;A.n++;A.e+=e;A.e2+=e*e;A.m+=m;A.am+=Math.abs(m);A.m2+=m2;A.m4+=m2*m2;}
function accRes(A,N,T){const n=A.n||1,e=A.e/n,am=A.am/n,m2=A.m2/n;return{n:A.n,e,m:A.m/n,am,C:N*(A.e2/n-e*e)/(T*T),chi:N*(m2-am*am)/T,U4:m2>0?1-(A.m4/n)/(3*m2*m2):0};}
// Bağlantılı ilinti fonksiyonu G(r) = ⟨s₀ s_r⟩ − m², x ve y yönlerinin ortalaması
function corr(S,rmax){const L=S.L,s=S.s,G=new Float64Array(rmax+1),m=S.M/S.N;for(let y=0;y<L;y++)for(let x=0;x<L;x++){const v=s[y*L+x];for(let r=0;r<=rmax;r++)G[r]+=v*(s[y*L+(x+r)%L]+s[((y+r)%L)*L+x]);}
 for(let r=0;r<=rmax;r++)G[r]=G[r]/(2*S.N)-m*m;return G;}
const broken=S=>(2*S.N-S.B)/2; // kırık (zıt yönlü) bağ sayısı
const domLen=S=>S.N/Math.max(1,broken(S)); // ortalama alan büyüklüğü ölçeği
// ---------- kesin sonuçlar ----------
function ellK(k){let a=1,b=Math.sqrt(Math.max(0,1-k*k));if(b===0)return Infinity;for(let i=0;i<40;i++){const a2=(a+b)/2;b=Math.sqrt(a*b);a=a2;if(Math.abs(a-b)<1e-15)break;}return Math.PI/(2*a);}
// Onsager (1944): sonsuz örgüde spin başına iç enerji (J = 1, k_B = 1)
function onsU(T){const K=1/T,t=Math.tanh(2*K),k=2*Math.sinh(2*K)/Math.cosh(2*K)**2;const f=2*t*t-1;const E=Math.abs(f)<1e-12?0:f*ellK(Math.min(k,1-1e-16));return-(1/t)*(1+(2/Math.PI)*E);}
function onsC(T){const d=Math.abs(T-TC)<2e-3?Math.max(1e-4,Math.abs(T-TC)/4):1e-4;return(onsU(T+d)-onsU(T-d))/(2*d);}
// Onsager–Yang: kendiliğinden mıknatıslanma
const onsM=T=>T<TC?Math.pow(1-Math.pow(Math.sinh(2/T),-4),1/8):0;
// İlinti uzunluğu (satır boyunca, kesin): T > Tc için 1/ξ = 2(K* − K), T < Tc için 1/ξ = 4(K − K*); K* = −½ ln tanh K
function onsXi(T){const K=1/T,Ks=-0.5*Math.log(Math.tanh(K));return T>TC?1/(2*(Ks-K)):T<TC?1/(4*(K-Ks)):Infinity;}
// Ortalama alan: m = tanh((zJm + h)/T)
function mfM(T,J=1,h=0,z=4,m0){let m=m0??(h<0?-1:1);for(let i=0;i<20000;i++){const n=Math.tanh((z*J*m+h)/T);if(Math.abs(n-m)<1e-14){m=n;break;}m=n;}return m;}
// Bethe yaklaşımı (z = 4): Tc = 2J / ln(z/(z−2))
const TBETHE=2/Math.log(2);
// Tek boyut, kesin (aktarma matrisi)
function m1D(T,J,h){const a=Math.sinh(h/T);return a/Math.sqrt(a*a+Math.exp(-4*J/T));}
const xi1D=(T,J=1)=>-1/Math.log(Math.tanh(J/T));
// ---------- küçük örgüde tam sayım ----------
// Bütün 2^N durum Gray koduyla dolaşılır; g(B, M) durum yoğunluğu tutulur
function enumerate(L){const S=lattice(L),N=S.N;S.s.fill(1);recount(S);const g=new Map();const add=()=>{const k=S.B*1000+S.M;g.set(k,(g.get(k)||0)+1);};add();
 const s=S.s,nb=S.nb;for(let c=1;c<2**N;c++){let i=0;while(!((c>>i)&1))i++;const si=s[i],ns=s[nb[4*i]]+s[nb[4*i+1]]+s[nb[4*i+2]]+s[nb[4*i+3]];s[i]=-si;S.B-=2*si*ns;S.M-=2*si;add();}
 const list=[];for(const[k,c]of g){const M=((k%1000)+1000+500)%1000-500,B=Math.round((k-M)/1000);list.push([B,M,c]);}list.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return{L,N,list};}
function exactObs(EN,T,J=1,h=0,fixM){let mx=-Infinity;const w=[];for(const[B,M,c]of EN.list){if(fixM!=null&&M!==fixM){w.push(-Infinity);continue;}const x=(J*B+h*M)/T;w.push(x);if(x>mx)mx=x;}
 let Z=0,e=0,e2=0,am=0,m2=0,m4=0,m=0;const N=EN.N;EN.list.forEach(([B,M,c],k)=>{if(w[k]===-Infinity)return;const p=c*Math.exp(w[k]-mx),E=(-J*B-h*M)/N,mm=M/N;Z+=p;e+=p*E;e2+=p*E*E;am+=p*Math.abs(mm);m+=p*mm;m2+=p*mm*mm;m4+=p*mm**4;});
 e/=Z;e2/=Z;am/=Z;m/=Z;m2/=Z;m4/=Z;return{e,m,am,C:N*(e2-e*e)/(T*T),chi:N*(m2-am*am)/T,chiF:N*(m2-m*m)/T,U4:1-m4/(3*m2*m2),lnZ:Math.log(Z)+mx};}
// ---------- Hopfield ağı ----------
function hopPatterns(N,P,R){return Array.from({length:P},()=>{const x=new Int8Array(N);for(let i=0;i<N;i++)x[i]=R()<0.5?1:-1;return x;});}
function hopWeights(X,N){const W=new Float32Array(N*N);for(const x of X)for(let i=0;i<N;i++){const xi=x[i]/N;for(let j=0;j<N;j++)W[i*N+j]+=xi*x[j];}for(let i=0;i<N;i++)W[i*N+i]=0;return W;}
function hopSweep(W,s,N,T,R){let f=0;for(let n=0;n<N;n++){const i=(R()*N)|0;let hi=0;const o=i*N;for(let j=0;j<N;j++)hi+=W[o+j]*s[j];const v=T>0?(R()<1/(1+Math.exp(-2*hi/T))?1:-1):(hi>0?1:hi<0?-1:s[i]);if(v!==s[i]){s[i]=v;f++;}}return f;}
const overlap=(s,x)=>{let o=0;for(let i=0;i<s.length;i++)o+=s[i]*x[i];return o/s.length;};
function corrupt(x,q,R){const s=Int8Array.from(x);for(let i=0;i<s.length;i++)if(R()<q)s[i]=-s[i];return s;}
// ---------- özilinti ----------
function tauInt(x){const n=x.length;let m=0;for(const v of x)m+=v;m/=n;let v0=0;for(const v of x)v0+=(v-m)**2;v0/=n;if(v0===0)return{tau:0,rho:[1]};let tau=0.5;const rho=[1];
 for(let t=1;t<n/4;t++){let c=0;for(let i=0;i+t<n;i++)c+=(x[i]-m)*(x[i+t]-m);c/=(n-t)*v0;rho.push(c);tau+=c;if(t>=6*tau)break;}return{tau,rho};}
// ---------- başvuru verileri ----------
const MAT=[['Demir (Fe)','ferromanyet','1043 K (770 °C)','Mıknatıs, çelik; Dünya’nın çekirdeği bu sıcaklığın çok üstünde olduğu için kalıcı mıknatıs değildir'],
 ['Kobalt (Co)','ferromanyet','1388 K','Bilinen en yüksek Curie sıcaklığı olan element'],['Nikel (Ni)','ferromanyet','627 K','Ders kitaplarının klasik örneği'],
 ['Gadolinyum (Gd)','ferromanyet','292 K (19 °C)','Oda sıcaklığına yakın; manyetik soğutma deneylerinde kullanılır'],['Manyetit (Fe₃O₄)','ferrimanyet','858 K','Kayaçlardaki doğal mıknatıs; eski manyetik alanın kaydı bu sıcaklığın altında donar'],
 ['Krom dioksit (CrO₂)','ferromanyet','386 K','Eski kaset bantları'],['Neodimyum mıknatıs (Nd₂Fe₁₄B)','ferromanyet','585 K','En güçlü kalıcı mıknatıs; sıcakta gücünü kaybeder'],
 ['Rb₂CoF₄','2B Ising antiferromanyeti','101 K (Néel)','Katmanları arasında bağ zayıf; ölçülen β = 0,12, 2B Ising’in 1/8’ine çok yakın'],['FeF₂','3B Ising antiferromanyeti','78 K (Néel)','Güçlü tek eksen yönelimi: spinler yalnızca yukarı ya da aşağı'],
 ['Su','sıvı–gaz kritik noktası','647,1 K, 22,06 MPa','Kritik noktada 3B Ising üsleriyle davranır (örgü gazı eşlemesi)'],['Karbondioksit','sıvı–gaz kritik noktası','304,1 K, 7,38 MPa','Kritik opalesans: ışığı saçan dev yoğunluk dalgalanmaları']];
const EXPO=[['Ortalama alan','0 (sıçrama)','1/2','1','3','1/2','0'],['2B Ising (kesin)','0 (logaritmik)','1/8','7/4','15','1','1/4'],['3B Ising','0,110','0,3265','1,2372','4,789','0,6300','0,0363'],['Deney: Rb₂CoF₄ (2B)','–','0,119 ± 0,008','–','–','–','–'],['Deney: sıvı–gaz (Xe, CO₂, SF₆)','≈ 0,11','≈ 0,325–0,33','≈ 1,24','≈ 4,8','–','–']];
// ---------- testler ----------
function runTests(){const rows=[],P=(n,c,q,r,e,ok)=>rows.push([n,c,q,r,e,ok?'geçti':'kaldı']);const f=(v,d=4)=>(Math.round(v*10**d)/10**d).toString().replace('.',',').replace('-','−');
 const ex=(v,d=1)=>{if(v===0)return'0';const k=Math.floor(Math.log10(Math.abs(v)));return(v/10**k).toFixed(d).replace('.',',')+'e'+(k<0?'−':'+')+Math.abs(k);};
 // 1. Defter tutma
 {const R=rng(3),S=initSpins(lattice(24),'rand',R);for(let k=0;k<40;k++){metropolis(S,2.3,1,0.1,R);heatbath(S,1.8,1,-0.05,R);wolff(S,2.0,1,0.02,R);kawasaki(S,1.5,1,0,R);}const B=S.B,M=S.M;recount(S);
  P('Enerji ve mıknatıslanma defteri','24 × 24, dört algoritma karışık, 160 tarama, alanlı','artımlı · baştan sayılan bağ toplamı ve M',B+' · '+S.B+' ; '+M+' · '+S.M,'bire bir aynı',B===S.B&&M===S.M);}
 // 2. Tam sayım
 const E4=enumerate(4);{let tot=0,g0=0,g1=0;for(const[B,M,c]of E4.list){tot+=c;if(B===32)g0+=c;if(B===24)g1+=c;}const a=exactObs(E4,1e6);
  P('Tam sayım, 4 × 4','2¹⁶ durum, Gray koduyla','durum sayısı · temel durum · tek spin çevrik · ln Z (T → ∞)',tot+' · '+g0+' · '+g1+' · '+f(a.lnZ,4),'65 536 · 2 · 32 · 16 ln 2 = '+f(16*Math.log(2),4),tot===65536&&g0===2&&g1===32&&Math.abs(a.lnZ-16*Math.log(2))<1e-4);}
 // 3–5. Algoritmalar ve tam sonuç
 const mc=(alg,T,h,n,seed,init='rand')=>{const R=rng(seed),S=initSpins(lattice(4),init,R),A=acc0();for(let k=0;k<2000;k++)sweep(S,alg,T,1,h,R);for(let k=0;k<n;k++){sweep(S,alg,T,1,h,R);accAdd(A,S,1,h);}return accRes(A,16,T);};
 {const T=2.5,a=mc('metro',T,0,150000,5),x=exactObs(E4,T);const ok=Math.abs(a.e-x.e)<0.01&&Math.abs(a.am-x.am)<0.01&&Math.abs(a.C/x.C-1)<0.05;
  P('Metropolis ↔ tam sayım','4 × 4, T = 2,5, h = 0; 150 000 tarama','⟨e⟩ · ⟨|m|⟩ · C',f(a.e)+' · '+f(a.am)+' · '+f(a.C,3),f(x.e)+' · '+f(x.am)+' · '+f(x.C,3)+' (± %1, C ± %5)',ok);}
 {const T=2.0,h=0.1,a=mc('heat',T,h,150000,6),x=exactObs(E4,T,1,h);const ok=Math.abs(a.e-x.e)<0.01&&Math.abs(a.m-x.m)<0.01;
  P('Isı banyosu ↔ tam sayım','4 × 4, T = 2,0, h = 0,1','⟨e⟩ · ⟨m⟩',f(a.e)+' · '+f(a.m),f(x.e)+' · '+f(x.m)+' (± 0,01)',ok);}
 {const T=TC,a=mc('wolff',T,0,100000,7),x=exactObs(E4,T);const ok=Math.abs(a.am-x.am)<0.01&&Math.abs(a.chi/x.chi-1)<0.05&&Math.abs(a.U4-x.U4)<0.02;
  P('Wolff ↔ tam sayım','4 × 4, T = Tc; 100 000 tarama eşdeğeri','⟨|m|⟩ · χ · U₄',f(a.am)+' · '+f(a.chi,3)+' · '+f(a.U4,3),f(x.am)+' · '+f(x.chi,3)+' · '+f(x.U4,3),ok);}
 {const T=2.5,R=rng(8),S=initSpins(lattice(4),'m0',R),A=acc0();for(let k=0;k<2000;k++)kawasaki(S,T,1,0,R);let Mok=true;for(let k=0;k<150000;k++){kawasaki(S,T,1,0,R);if(S.M!==0)Mok=false;accAdd(A,S,1,0);}const a=accRes(A,16,T),x=exactObs(E4,T,1,0,0);
  P('Kawasaki ↔ tam sayım (sabit M)','4 × 4, M = 0, T = 2,5','M hep 0 · ⟨e⟩',(Mok?'evet':'hayır')+' · '+f(a.e),'evet · '+f(x.e)+' (M = 0 kesimi, ± 0,01)',Mok&&Math.abs(a.e-x.e)<0.01);}
 // 6–7. Onsager
 {const out=[],okA=[];for(const[T,seed]of[[2.0,11],[3.0,12]]){const R=rng(seed),S=initSpins(lattice(64),T<TC?'up':'rand',R),A=acc0();for(let k=0;k<300;k++)sweep(S,'wolff',T,1,0,R);for(let k=0;k<2500;k++){sweep(S,'wolff',T,1,0,R);accAdd(A,S,1,0);}const a=accRes(A,S.N,T);out.push([a,T]);okA.push(Math.abs(a.e-onsU(T))<0.004);}
  P('Onsager iç enerjisi','64 × 64, Wolff, 2500 tarama; T = 2,0 ve 3,0','⟨e⟩ (benzetim · kesin)',out.map(([a,T])=>f(a.e)+' · '+f(onsU(T))).join(' ; '),'fark < 0,004',okA.every(Boolean));
  const a=out[0][0];P('Onsager–Yang kendiliğinden mıknatıslanma','64 × 64, T = 2,0','⟨|m|⟩ · (1 − sinh⁻⁴ 2K)^{1/8}',f(a.am)+' · '+f(onsM(2)),'fark < 0,005',Math.abs(a.am-onsM(2))<0.005);}
 // 8. Binder kesişimi
 {const U=(L,T,seed)=>{const R=rng(seed),S=initSpins(lattice(L),'up',R),A=acc0();for(let k=0;k<500;k++)sweep(S,'wolff',T,1,0,R);for(let k=0;k<15000;k++){sweep(S,'wolff',T,1,0,R);accAdd(A,S,1,0);}return accRes(A,S.N,T).U4;};
  const Ts=[2.19,2.23,2.27,2.31,2.35],d=Ts.map((T,k)=>U(16,T,130+k)-U(8,T,140+k));let Tx=NaN;for(let k=0;k+1<Ts.length;k++)if(d[k]>0&&d[k+1]<=0){Tx=Ts[k]+(Ts[k+1]-Ts[k])*d[k]/(d[k]-d[k+1]);break;}
  P('Binder kesişimi → Tc','U₄ = 1 − ⟨m⁴⟩/3⟨m²⟩², L = 8 ve 16; T = 2,19 … 2,35; Wolff, 15 000 tarama','U₁₆ − U₈ (en soğuk · en sıcak) · kesişim',f(d[0],3)+' · '+f(d[4],3)+' · '+f(Tx,3),'+ · − · Tc = 2,269 (± 0,03)',d[0]>0&&d[4]<0&&Math.abs(Tx-TC)<0.03);}
 // 9. Sonlu boyut ölçeklemesi
 {const mL=(L,seed)=>{const R=rng(seed),S=initSpins(lattice(L),'up',R),A=acc0();for(let k=0;k<500;k++)sweep(S,'wolff',TC,1,0,R);for(let k=0;k<10000;k++){sweep(S,'wolff',TC,1,0,R);accAdd(A,S,1,0);}return accRes(A,S.N,TC);};
  const a=mL(8,31),b=mL(32,32),r=b.am/a.am,g=b.chi/a.chi;
  P('Kritik noktada ölçekleme','T = Tc, L = 8 ve 32, Wolff','⟨|m|⟩ oranı · χ oranı',f(r,3)+' · '+f(g,1),'4^{−β/ν} = 4^{−1/8} = 0,841 · 4^{γ/ν} = 4^{7/4} = 11,3 (± %8)',Math.abs(r/4**-0.125-1)<0.04&&Math.abs(g/4**1.75-1)<0.08);}
 // 10. Antiferromanyet eşlemesi
 {const L=16,A1=initSpins(lattice(L),'rand',rng(41)),A2=lattice(L);for(let i=0;i<A1.N;i++){const x=i%L,y=(i/L)|0;A2.s[i]=A1.s[i]*((x+y)%2?-1:1);}recount(A2);const R1=rng(42),R2=rng(42);
  for(let k=0;k<60;k++){metropolis(A1,2.0,1,0,R1);metropolis(A2,2.0,-1,0,R2);}let same=true;for(let i=0;i<A1.N;i++){const x=i%L,y=(i/L)|0;if(A2.s[i]!==A1.s[i]*((x+y)%2?-1:1))same=false;}
  P('Antiferromanyet ↔ ferromanyet','16 × 16, T = 2; aynı rastgele sayılar, satranç tahtası dönüşümü','60 taramadan sonra durumlar · enerji',(same?'birebir eşleşiyor':'eşleşmiyor')+' · '+f(energy(A1,1,0)/A1.N)+' · '+f(energy(A2,-1,0)/A2.N),'eşleşir · eşit',same&&energy(A1,1,0)===energy(A2,-1,0));}
 // 11. Ortalama alan ve 1B
 {const m2=mfM(2),res=Math.abs(m2-Math.tanh(4*m2/2)),m39=mfM(3.9),m41=mfM(4.1);const R=rng(51),Lc=4000,s=new Int8Array(Lc).fill(1);const T=1,h=0.2;let am=0,n=0;
  for(let sw=0;sw<3000;sw++){for(let k=0;k<Lc;k++){const i=(R()*Lc)|0,ns=s[(i+1)%Lc]+s[(i+Lc-1)%Lc],dE=2*s[i]*(ns+h);if(dE<=0||R()<Math.exp(-dE/T))s[i]=-s[i];}if(sw>=500){let M=0;for(const v of s)M+=v;am+=M/Lc;n++;}}am/=n;
  P('Ortalama alan ve tek boyut','m = tanh(4m/T); 1B zincir 4000 spin, T = 1, h = 0,2','artık · m(3,9) · m(4,1) ; 1B ⟨m⟩ benzetim · kesin',ex(res||1e-16)+' · '+f(m39,3)+' · '+f(m41,3)+' ; '+f(am,3)+' · '+f(m1D(T,1,h),3),'< 10⁻¹² · > 0 · 0 (Tc = zJ = 4) ; ± 0,01',res<1e-12&&m39>0.05&&Math.abs(m41)<1e-6&&Math.abs(am-m1D(T,1,h))<0.01);}
 // 12. Kritik yavaşlama
 {const tau=(alg,seed)=>{const R=rng(seed),S=initSpins(lattice(16),'up',R);for(let k=0;k<500;k++)sweep(S,alg,TC,1,0,R);const x=[];for(let k=0;k<30000;k++){sweep(S,alg,TC,1,0,R);x.push(Math.abs(S.M));}return tauInt(x).tau;};
  const tm=tau('metro',61),tw=tau('wolff',62);P('Kritik yavaşlama','16 × 16, T = Tc; |M| özilinti süresi, 30 000 tarama','τ: Metropolis · Wolff (tarama)',f(tm,1)+' · '+f(tw,2),'Metropolis ≫ Wolff (oran > 5)',tm/tw>5);}
 // 13. Kaba taneleşme
 {const R=rng(71),S=initSpins(lattice(128),'rand',R);const pts=[];let t=0;for(const tt of[8,16,32,64,128]){while(t<tt){metropolis(S,1.0,1,0,R);t++;}pts.push([Math.log(t),Math.log(domLen(S))]);}
  let sx=0,sy=0,sxx=0,sxy=0;for(const[x,y]of pts){sx+=x;sy+=y;sxx+=x*x;sxy+=x*y;}const n=pts.length,sl=(n*sxy-sx*sy)/(n*sxx-sx*sx);
  P('Kaba taneleşme (Allen–Cahn)','128 × 128, sonsuz sıcaklıktan T = 1’e ani soğutma, Metropolis','alan boyu ℓ(t) eğimi, 8–128 tarama',f(sl,3),'ℓ ∝ t^{1/2} (0,40 … 0,56)',sl>0.40&&sl<0.56);}
 // 14. Histerezis
 {const R=rng(81),S=initSpins(lattice(32),'up',R),T=1.5;const H=[];for(let k=0;k<=40;k++)H.push(1-k/20);for(let k=1;k<=40;k++)H.push(-1+k/20);const loop=[];for(const h of H){for(let k=0;k<20;k++)metropolis(S,T,1,h,R);loop.push([h,S.M/S.N]);}
  const down=loop.slice(0,41),up=loop.slice(41);const hc=down.find(p=>p[1]<0)[0],hu=up.find(p=>p[1]>0)[0];const rem=down.find(p=>Math.abs(p[0])<1e-9)[1];
  P('Histerezis','32 × 32, T = 1,5; h: 1 → −1 → 1, adım 0,05, 20 tarama','kalıcı m (h = 0) · zorlayıcı alan (iniş · çıkış)',f(rem,3)+' · '+f(hc,2)+' · '+f(hu,2),'onsM(1,5) = '+f(onsM(1.5),3)+' (± 0,01) · alan 0 değil, simetrik',Math.abs(rem-onsM(1.5))<0.01&&hc<-0.1&&hu>0.1&&Math.abs(hc+hu)<0.21);}
 // 15. Hopfield
 {const N=400,R=rng(91),run=(P0,q)=>{const X=hopPatterns(N,P0,R),W=hopWeights(X,N),s=corrupt(X[0],q,R);for(let k=0;k<15;k++)hopSweep(W,s,N,0,R);return overlap(s,X[0]);};const a=run(20,0.15),b=run(100,0.15);
  P('Hopfield ağı: hafıza ve kapasite','N = 400, %15 bozuk ipucu, T = 0; P = 20 (α = 0,05) ve 100 (α = 0,25)','örtüşme m',f(a,3)+' · '+f(b,3),'≥ 0,97 (hatırlar) · < 0,6 (α > 0,138: hatırlayamaz)',a>=0.97&&b<0.6);}
 // 16. Tekrarlanabilirlik
 {const g=()=>{const R=rng(5),S=initSpins(lattice(32),'rand',R);for(let k=0;k<30;k++){sweep(S,'wolff',2.4,1,0,R);sweep(S,'metro',2.4,1,0,R);}return S.B*100000+S.M;};const a=g(),b=g();
  P('Tekrarlanabilirlik','aynı tohum, iki ayrı çalıştırma','son durumun bağ toplamı ve M',String(a)+' · '+String(b),'bit bit aynı',a===b);}
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={rng,TC,lattice,recount,initSpins,energy,metropolis,heatbath,wolff,kawasaki,sweep,ALG,acc0,accAdd,accRes,corr,broken,domLen,ellK,onsU,onsC,onsM,onsXi,mfM,TBETHE,m1D,xi1D,enumerate,exactObs,hopPatterns,hopWeights,hopSweep,overlap,corrupt,tauInt,MAT,EXPO,runTests};
