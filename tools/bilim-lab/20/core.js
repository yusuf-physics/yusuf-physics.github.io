/*CORE-START*/
// ---------- Bilim Lab 20 · Sera etkisi ve Dünya'nın enerji dengesi: çekirdek ----------
const SIG=5.670374419e-8;            // Stefan–Boltzmann (CODATA 2018), W m⁻² K⁻⁴
const S0=1361;                       // güneş sabiti, W/m² (NASA Earth Fact Sheet: 1361,0)
const C0REF=286.8;                   // 1850 CO₂ (Law Dome, MacFarling Meure vd. 2006), ppm: modelin başlangıç dengesi
const PLANETS=[// ad, güneş ışınımı W/m², Bond albedosu, NASA kara cisim sıcaklığı K, ortalama yüzey sıcaklığı K (NASA Planetary Fact Sheets)
 ['Venüs',2601.3,0.77,226.6,737],['Dünya',1361.0,0.294,254.0,288],['Mars',586.2,0.25,209.8,214]];
const Te=(S,a)=>Math.pow(S*(1-a)/(4*SIG),0.25);
// ---- gri atmosfer: N katman, her biri kızılötesinde ε soğurur (güneş ışığına saydam) ----
// bilinmeyenler: E_s = σTs⁴, E_i = σT_i⁴ (i = 1 yüzeye en yakın). Doğrusal denklem takımı Gauss eliminasyonuyla çözülür.
function greyLayers(N,eps,S,a){const Fsw=S*(1-a)/4;const n=N+1,M=[],b=[];for(let i=0;i<n;i++){M.push(new Array(n).fill(0));b.push(0);}
 // aşağıdan yukarı giden ve yukarıdan aşağı inen ışınım: katmanı geçerken (1−ε) ile zayıflar
 // up_k: k. katmanın tabanına gelen yukarı akı; katsayılarla ifade: up = Σ c_j E_j
 const tr=1-eps;
 const upInto=k=>{const c=new Array(n).fill(0);c[0]=1;for(let j=1;j<k;j++){for(let q=0;q<n;q++)c[q]*=tr;c[j]+=eps;}return c;};// k: 1..N+1 (N+1 = uzaya)
 const downInto=k=>{const c=new Array(n).fill(0);for(let j=N;j>k;j--){for(let q=0;q<n;q++)c[q]*=tr;c[j]+=eps;}return c;};// k: 0..N (0 = yüzey)
 // yüzey: E_s = Fsw + down_0
 {const d=downInto(0);for(let q=0;q<n;q++)M[0][q]=-d[q];M[0][0]+=1;b[0]=Fsw;}
 // katman k: 2 ε E_k = ε (up_k + down_k)
 for(let k=1;k<=N;k++){const u=upInto(k),d=downInto(k);for(let q=0;q<n;q++)M[k][q]=-(u[q]+d[q]);M[k][k]+=2;b[k]=0;}
 const E=gauss(M,b);const dot=c=>c.reduce((s,v,q)=>s+v*E[q],0),olr=dot(upInto(N+1));
 // arayüz k (k−1 ile k arası; 0 = yüzey): yukarı ve aşağı akılar
 const up=[],dn=[];for(let k=1;k<=N+1;k++){up.push(dot(upInto(k)));dn.push(dot(downInto(k-1)));}
 return{Ts:Math.pow(E[0]/SIG,0.25),T:E.slice(1).map(e=>Math.pow(Math.max(e,0)/SIG,0.25)),E,olr,Fsw,up,dn};}
function gauss(A,b){const n=b.length;A=A.map(r=>r.slice());b=b.slice();for(let i=0;i<n;i++){let p=i;for(let r=i+1;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;[A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];
  for(let r=i+1;r<n;r++){const f=A[r][i]/A[i][i];for(let c=i;c<n;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i];}}
 const x=new Array(n).fill(0);for(let i=n-1;i>=0;i--){let s=b[i];for(let c=i+1;c<n;c++)s-=A[i][c]*x[c];x[i]=s/A[i][i];}return x;}
// ---- ışınımsal zorlama (Myhre vd. 1998; IPCC TAR Tablo 6.2) ----
const FCO2=(C,Cref)=>5.35*Math.log(C/(Cref||C0REF));
const F2X=5.35*Math.log(2);
// ---- CO₂ derişimi: geçmiş ve senaryolar ----
// 1850–1950: Law Dome buz çekirdeği eğrisi (MacFarling Meure vd. 2006, NOAA NCEI law2006.txt)
const HIST_ICE=[[1850,286.8],[1860,286.1],[1870,287.9],[1880,289.8],[1890,293.0],[1900,296.1],[1910,299.3],[1920,303.4],[1930,306.6],[1940,310.5],[1950,311.2]];
// 1959–2025: Mauna Loa yıllık ortalamaları (NOAA GML co2_annmean_mlo.txt)
const MLO=[315.98,316.91,317.64,318.45,318.99,319.62,320.04,321.37,322.18,323.05,324.62,325.68,326.32,327.46,329.68,330.19,331.13,332.03,333.84,335.41,336.83,338.76,340.12,341.48,343.15,344.87,346.35,347.61,349.31,351.69,353.20,354.45,355.70,356.54,357.21,358.96,360.97,362.74,363.88,366.84,368.54,369.71,371.32,373.45,375.98,377.70,379.98,382.09,384.02,385.83,387.64,390.10,391.85,394.06,396.74,398.81,401.01,404.41,406.76,408.72,411.65,414.21,416.41,418.53,421.08,424.61,427.35];
// SSP derişimleri, küresel ortalama (Meinshausen vd. 2020, GMD 13, 3571, Tablo 5): 2050, 2075, 2100, 2150, 2200, 2250, 2300
const SSPY=[2050,2075,2100,2150,2200,2250,2300];
const SSP={
 'SSP1-1.9':[437.6,419.7,393.5,349.0,343.4,343.3,342.0],
 'SSP1-2.6':[469.3,471.0,445.6,411.1,403.2,399.7,396.0],
 'SSP2-4.5':[506.9,575.5,602.8,626.3,643.1,637.0,621.3],
 'SSP3-7.0':[540.6,683.0,867.2,1235.3,1456.8,1513.7,1482.8],
 'SSP5-8.5':[562.8,801.7,1135.2,1737.3,2108.3,2206.4,2161.7]};
const HIST=(()=>{const p=HIST_ICE.slice();MLO.forEach((v,i)=>p.push([1959+i,v]));return p;})();
function interp(P,x){if(x<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(x<=P[i][0]){const[a,u]=P[i-1],[b,v]=P[i];return u+(v-u)*(x-a)/(b-a);}return P[P.length-1][1];}
function co2(year,sc){if(sc==='2x')return year<1850?C0REF:2*C0REF;
 if(sc==='1pct')return C0REF*Math.min(2,Math.pow(1.01,Math.max(0,year-1850)));
 if(year<=2025||sc==='sabit')return interp(HIST,Math.min(year,2025));
 const v=SSP[sc];const P=[[2025,427.35]];SSPY.forEach((y,i)=>P.push([y,v[i]]));return interp(P,year);}
// ---- iki kutulu enerji dengesi modeli (Held vd. 2010; Geoffroy vd. 2013) ----
// C dT/dt = F − λT − γ(T − T_D);  C_D dT_D/dt = γ(T − T_D). Birimler: W yıl m⁻² K⁻¹, W m⁻² K⁻¹, yıl.
const RHOCP=1030*4180,YRS=3.15576e7,FOCEAN=0.7;
const capFromDepth=h=>RHOCP*h*FOCEAN/YRS;// karışık katman derinliği (m) → C (Geoffroy vd. 2013, denk. 22 biçimi)
const MP={C:capFromDepth(80),CD:106,gamma:0.7,ecs:3};
function twoBoxDeriv(s,F,P){const lam=F2X/P.ecs;return[(F-lam*s[0]-P.gamma*(s[0]-s[1]))/P.C,P.gamma*(s[0]-s[1])/P.CD];}
// tek RK4 adımı; enerji muhasebesi: Ein = ∫F dt, Eout = ∫λT dt (W yıl m⁻²)
function twoBoxStep(s,Ffun,t,dt,P){const lam=F2X/P.ecs;
 const k1=twoBoxDeriv(s,Ffun(t),P),s2=[s[0]+dt/2*k1[0],s[1]+dt/2*k1[1]],k2=twoBoxDeriv(s2,Ffun(t+dt/2),P),s3=[s[0]+dt/2*k2[0],s[1]+dt/2*k2[1]],k3=twoBoxDeriv(s3,Ffun(t+dt/2),P),s4=[s[0]+dt*k3[0],s[1]+dt*k3[1]],k4=twoBoxDeriv(s4,Ffun(t+dt),P);
 const n=[s[0]+dt/6*(k1[0]+2*k2[0]+2*k3[0]+k4[0]),s[1]+dt/6*(k1[1]+2*k2[1]+2*k3[1]+k4[1])];
 const Fin=dt/6*(Ffun(t)+4*Ffun(t+dt/2)+Ffun(t+dt)),Lout=dt/6*lam*(s[0]+2*s2[0]+2*s3[0]+s4[0]);
 return{s:n,Fin,Lout};}
// geçmiş + senaryo koşusu: yıl başına kayıt
const KALL=2.72/2.16;// AR6: 2019'da toplam insan kaynaklı ERF / CO₂ ERF
function runClimate(sc,P,y0,y1,dAlb,kmul){y0=y0||1850;y1=y1||2300;const dt=0.25;const Fx=dAlb?-S0/4*dAlb:0;kmul=kmul||1;
 const Ff=t=>kmul*FCO2(co2(t,sc))+(t>=2026?Fx:0);let s=[0,0],Ein=0,Eout=0;const R=[];
 for(let y=y0;y<=y1;y++){const lam=F2X/P.ecs;const F=Ff(y);R.push({y,C:co2(y,sc),F,T:s[0],TD:s[1],N:F-lam*s[0],Ein,Eout});
  for(let k=0;k<4;k++){const r=twoBoxStep(s,Ff,y+k*dt,dt,P);s=r.s;Ein+=r.Fin;Eout+=r.Lout;}}
 return R;}
// basamak zorlamasına analitik çözüm (Geoffroy vd. 2013 Part I, denk. 10–13)
function twoBoxAnalytic(F,P,t){const lam=F2X/P.ecs,{C,CD,gamma:g}=P;const b=(lam+g)/C+g/CD,bs=(lam+g)/C-g/CD,d=b*b-4*lam*g/(C*CD),sd=Math.sqrt(d);
 const tf=C*CD/(2*lam*g)*(b-sd),ts=C*CD/(2*lam*g)*(b+sd),phf=C/(2*g)*(bs-sd),phs=C/(2*g)*(bs+sd);
 const af=phs*tf*lam/(C*(phs-phf)),as=-phf*ts*lam/(C*(phs-phf));const Teq=F/lam;
 return Teq*(1-af*Math.exp(-t/tf)-as*Math.exp(-t/ts));}
// ---- Budyko–Sellers tipi 1-B enlem modeli (North vd. 1981 parametreleri) ----
// D d/dx[(1−x²) dT/dx] ... ; x = sin(enlem), yarıküre, simetrik. T °C.
const BS={A:203.3,B:2.09,D:0.649,Q:335,S2:-0.477,a0:0.681,a2:-0.202,aIce:0.38,Tice:-10};
const P2=x=>(3*x*x-1)/2;
function bsGrid(n){n=n||90;const x=[],w=[];for(let i=0;i<n;i++){x.push((i+0.5)/n);}return{n,x,dx:1/n};}
// kararlı durum: (−D d/dx(1−x²)d/dx + B) T = Q q S(x) a(x,T) − A + ΔF  (sabit nokta yinelemesi, örtük çözüm)
function bsSolveLinear(G,rhs,P){const n=G.n,dx=G.dx,a=new Float64Array(n),b=new Float64Array(n),c=new Float64Array(n),d=Float64Array.from(rhs);
 for(let i=0;i<n;i++){const xl=i*dx,xr=(i+1)*dx,kl=P.D*(1-xl*xl)/(dx*dx),kr=P.D*(1-xr*xr)/(dx*dx);// xl=0'da simetri (sıfır akı), xr=1'de (1−x²)=0
  a[i]=i>0?-kl:0;c[i]=i<n-1?-kr:0;b[i]=P.B+(i>0?kl:0)+(i<n-1?kr:0);}
 for(let i=1;i<n;i++){const m=a[i]/b[i-1];b[i]-=m*c[i-1];d[i]-=m*d[i-1];}
 const T=new Float64Array(n);T[n-1]=d[n-1]/b[n-1];for(let i=n-2;i>=0;i--)T[i]=(d[i]-c[i]*T[i+1])/b[i];return T;}
function coalb(x,T,P,ice){return ice&&T<P.Tice?P.aIce:P.a0+P.a2*P2(x);}
// zaman adımı (örtük difüzyon, açık albedo): Cb dT/dt = ... ; Cb = W yıl m⁻² K⁻¹
function bsStep(G,T,q,dF,dt,P,ice){P=P||BS;const n=G.n,Cb=10,rhs=new Float64Array(n);const Bp=P.B+Cb/dt;
 for(let i=0;i<n;i++){const x=G.x[i];rhs[i]=P.Q*q*(1+P.S2*P2(x))*coalb(x,T[i],P,ice!==false)-P.A+dF+Cb/dt*T[i];}
 return bsSolveLinear(G,rhs,{...P,B:Bp});}
function bsEquil(G,T,q,dF,P,ice){P=P||BS;let Tn=T;for(let k=0;k<4000;k++){const Tm=bsStep(G,Tn,q,dF,50,P,ice);let mx=0;for(let i=0;i<G.n;i++)mx=Math.max(mx,Math.abs(Tm[i]-Tn[i]));Tn=Tm;if(mx<1e-7)break;}return Tn;}
function bsMean(G,T){let s=0;for(let i=0;i<G.n;i++)s+=T[i]*G.dx;return s;}
function bsIceLine(G,T,P){P=P||BS;if(T[0]<P.Tice)return 0;for(let i=1;i<G.n;i++)if(T[i]<P.Tice){const f=(T[i-1]-P.Tice)/(T[i-1]-T[i]);return G.x[i-1]+f*G.dx;}return 1;}
function bsLegendre(G,T,k){let s=0;for(let i=0;i<G.n;i++){const x=G.x[i];s+=T[i]*(k===0?1:P2(x))*G.dx;}return k===0?s:5*s;}
// histerezis: güneş çarpanını azaltıp artırarak dengeleri izle
function bsHysteresis(G,dF,qs){const down=[],up=[];let T=bsEquil(G,new Float64Array(G.n).fill(15),qs[0],dF);
 for(const q of qs){T=bsEquil(G,T,q,dF);down.push([q,bsIceLine(G,T),bsMean(G,T)]);}
 for(let i=qs.length-1;i>=0;i--){T=bsEquil(G,T,qs[i],dF);up.push([qs[i],bsIceLine(G,T),bsMean(G,T)]);}
 return{down,up};}
// kartopunun eridiği güneş çarpanı (tamamen buzlu analitik çözüm: ekvator −10 °C'ye ulaşır)
function bsMeltAnalytic(P){P=P||BS;const T2c=P.aIce*P.S2/(P.B+6*P.D);return(P.Tice+P.A/P.B)/(P.Q*(P.aIce/P.B-T2c/2));}
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 push(['Etkin ışınım sıcaklığı','S = 1361 W/m², albedo 0,30','T<sub>e</sub> (K)',f(Te(1361,0.3),1),'≈ 255 (ders kitabı değeri)']);
 for(const[n,S,a,bb]of PLANETS)push(['Kara cisim sıcaklığı: '+n,'S = '+f(S,1)+', albedo '+f(a,3),'T<sub>e</sub> (K)',f(Te(S,a),1),f(bb,1)+' (NASA Fact Sheet'+(n==='Dünya'?'; NASA’nın hesabı %0,4 farklı, yöntemi belirtilmemiş)':')')]);
 {const g=greyLayers(1,1,1361,0.3);push(['Tek katmanlı gri atmosfer','ε = 1, sayısal çözüm','T<sub>s</sub> / T<sub>e</sub>',f(g.Ts/Te(1361,0.3),5),f(Math.pow(2,0.25),5)+' (2<sup>1/4</sup>)']);}
 {const g=greyLayers(4,1,1361,0.3),te=Te(1361,0.3);push(['Dört katmanlı gri atmosfer','ε = 1','T<sub>s</sub> / T<sub>e</sub> · en üst katman / T<sub>e</sub>',f(g.Ts/te,5)+' · '+f(g.T[3]/te,5),f(Math.pow(5,0.25),5)+' · 1,00000']);
  push(['Uzaya giden ışınım (OLR)','4 katman, ε = 1','W/m² (OLR / soğurulan güneş)',f(g.olr,3)+' / '+f(g.Fsw,3),'eşit (enerji dengesi)']);}
 {const te=Te(1361,0.3),e=2*(1-Math.pow(te/288,4)),g=greyLayers(1,e,1361,0.3);push(['Kısmen soğuran tek katman','T<sub>s</sub> = 288 K için ε','ε · sayısal T<sub>s</sub> (K)',f(e,3)+' · '+f(g.Ts,2),'T<sub>s</sub> = 288,00']);}
 push(['CO₂ zorlaması, 2 × CO₂','ΔF = 5,35 ln 2','W/m²',f(F2X,3),'3,7 (IPCC TAR); AR6 ERF 3,93']);
 push(['CO₂ zorlaması, 2019','409,9 ppm, 1750 = 278,3 ppm','W/m²',f(FCO2(409.9,278.3),2),'2,16 (AR6 ERF)']);
 await tick();
 {const P={...MP},R=runClimate('2x',P,1850,6850);const last=R[R.length-1];push(['Denge ısınması (iki kutu)','2 × CO₂, ECS = 3, 5000 yıl','ΔT (°C)',f(last.T,4),f(F2X/(F2X/3),4)+' (= ΔF/λ)']);
  const st=P.C*last.T+P.CD*last.TD,res=last.Ein-last.Eout-st;push(['Enerjinin korunumu','aynı koşu, 5000 yıl','∫F dt − ∫λT dt − depolanan (W yıl/m²)',f(res,6)+' (toplam '+f(last.Ein,0)+')','0']);}
 {const P={...MP},R=runClimate('2x',P,1850,2050);let mx=0;for(const r of R){const t=r.y-1850;if(t<1)continue;mx=Math.max(mx,Math.abs(r.T-twoBoxAnalytic(F2X,P,t)));}push(['RK4 ile analitik çözüm','ani 2 × CO₂, 200 yıl','en büyük fark (°C)',f(mx,7),'< 10⁻⁵ (Geoffroy vd. 2013)']);
  const yr=t=>R[t].T;push(['Hızlı ve yavaş tepki','ani 2 × CO₂','ΔT 10 / 100 yıl (°C)',f(yr(10),2)+' / '+f(yr(100),2),'denge: '+f(3,2)+' (yavaş derin okyanus)']);}
 {const P={...MP},R=runClimate('1pct',P,1850,1940);const tcr=(R[69].T+R[70].T+R[71].T)/3;push(['Geçici iklim tepkisi (TCR)','%1/yıl CO₂ artışı, 70. yıl, ECS = 3','ΔT (°C)',f(tcr,2),'1,8 [1,4–2,2] (AR6)']);}
 {const P={...MP},R=runClimate('SSP2-4.5',P,1850,2100);let s=0;for(let y=2011;y<=2020;y++)s+=R[y-1850].T;push(['Gözlenen ısınma','yalnız CO₂ zorlaması, ECS = 3','2011–2020 ort. ΔT (°C)',f(s/10,2),'1,09 [0,95–1,20] (AR6, 1850–1900’e göre)']);
  let n=0;for(let y=2006;y<=2018;y++)n+=R[y-1850].N;push(['Enerji dengesizliği','yalnız CO₂, ECS = 3','2006–2018 ort. N (W/m²)',f(n/13,2),'0,79 [0,52–1,06] (AR6, gözlem)']);
  const Ra=runClimate('SSP2-4.5',P,1850,2100,0,KALL);let sa=0;for(let y=2011;y<=2020;y++)sa+=Ra[y-1850].T;push(['Gözlenen ısınma','CO₂ × 2,72/2,16 (tüm etkenler, kaba), ECS = 3','2011–2020 ort. ΔT (°C)',f(sa/10,2),'1,09 [0,95–1,20] (AR6)']);
  let s2=0;for(let y=2081;y<=2100;y++)s2+=R[y-1850].T;push(['Senaryo SSP2-4.5','yalnız CO₂, ECS = 3','2081–2100 ort. ΔT (°C)',f(s2/20,2),'2,7 [2,1–3,5] (AR6; tüm zorlamalarla)']);}
 await tick();
 {const G=bsGrid(120),P={...BS};const rhs=new Float64Array(G.n);for(let i=0;i<G.n;i++){const x=G.x[i];rhs[i]=P.Q*(1+P.S2*P2(x))*(P.a0+P.a2*P2(x))-P.A;}const T=bsSolveLinear(G,rhs,P);
  const H0=P.a0+P.a2*P.S2/5,H2=P.a2+P.a0*P.S2+2/7*P.a2*P.S2;push(['Enlem modeli, sabit albedo','North vd. 1981 parametreleri','T₀ · T₂ (°C)',f(bsLegendre(G,T,0),2)+' · '+f(bsLegendre(G,T,2),2),f((P.Q*H0-P.A)/P.B,2)+' · '+f(P.Q*H2/(P.B+6*P.D),2)+' (analitik; makale 14,97 · −28,0)']);}
 {const G=bsGrid(120);let T=bsEquil(G,new Float64Array(G.n).fill(15),1,0);const xs=bsIceLine(G,T);push(['Buz çizgisi, bugünkü Güneş','q = 1, −10 °C eş sıcaklık','enlem · küresel ort. T',f(Math.asin(xs)*180/Math.PI,1)+'° · '+f(bsMean(G,T),1)+' °C','yaklaşık 72° (North vd. 1981, sin = 0,95)']);
  let Ts=bsEquil(G,new Float64Array(G.n).fill(-40),1,0);push(['Histerezis: iki kararlı iklim','q = 1, buzlu başlangıç','küresel ort. T (°C)',f(bsMean(G,Ts),1)+' (buz çizgisi '+f(Math.asin(bsIceLine(G,Ts))*180/Math.PI,0)+'°)','kartopu ve bugünkü iklim aynı Güneş altında']);
  await tick();
  // eşikler: azaltarak donma, artırarak erime
  let q=1,Tw=T;for(;q>0.8;q-=0.002){Tw=bsEquil(G,Tw,q,0);if(bsIceLine(G,Tw)<0.01)break;}
  let q2=1;let Tc=Ts;for(;q2<1.5;q2+=0.002){Tc=bsEquil(G,Tc,q2,0);if(bsIceLine(G,Tc)>0.01)break;}
  push(['Kartopu eşikleri','q’yu 0,002 adımlarla değiştir','donma · erime (q)',f(q,3)+' · '+f(q2,3),'erime analitik: '+f(bsMeltAnalytic(),3)]);}
 return rows;}
if(typeof module!=='undefined')module.exports={SIG,S0,C0REF,PLANETS,Te,greyLayers,gauss,FCO2,F2X,HIST,MLO,SSP,SSPY,co2,interp,capFromDepth,MP,twoBoxStep,runClimate,KALL,twoBoxAnalytic,BS,P2,bsGrid,bsSolveLinear,bsStep,bsEquil,bsMean,bsIceLine,bsLegendre,bsHysteresis,bsMeltAnalytic,runTests};
/*CORE-END*/
