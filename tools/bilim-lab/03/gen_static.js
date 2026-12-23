const C=require('./core.js');const rows=[],arr=[];
const tr=(v,d)=>v.toFixed(d).replace('.',',');const pct=v=>'%'+tr(100*v,1);
const sci=v=>{const e=Math.floor(Math.log10(Math.abs(v)));return tr(v/10**e,1)+'×10'+String(e).replace('-','⁻').replace(/\d/g,c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);};
{const M=C.makeMD({thermo:false,Ea:1e9,seed:3});M.add(0,150);M.add(1,150);const e0=M.ke();M.step(0.2,20000);const d=(M.ke()-e0)/e0;
 rows.push(['Enerji korunumu','300 molekül, ısı banyosu ve tepkime kapalı, 20 000 adım','toplam enerjideki göreli değişim',sci(Math.abs(d)||1e-16),'0']);}
{const M=C.makeMD({thermo:false,Ea:1e9,seed:4});M.add(0,300);const v=Math.sqrt(2*C.RK*400/30);const R=C.rng(9);for(let i=0;i<M.N;i++){const a=R()*6.283;M.vx[i]=v*Math.cos(a);M.vy[i]=v*Math.sin(a);}
 M.step(0.2,5000);let s1=0,s2=0,n=0,tail=0;const kT=C.RK*M.temp();for(let r=0;r<200;r++){M.step(0.2,50);for(let i=0;i<M.N;i++){const e=0.5*30*(M.vx[i]**2+M.vy[i]**2);s1+=e;s2+=e*e;n++;if(e>3*kT)tail++;}}
 rows.push(['Maxwell–Boltzmann dağılımı','hepsi aynı hızla başlatılan gaz, çarpışmalardan sonra','⟨E²⟩/⟨E⟩²',tr(s2*n/s1/s1,3),'2 (2B üstel dağılım)']);
 rows.push(['Maxwell–Boltzmann dağılımı','aynı çalıştırma','E > 3kT olan molekül payı',pct(tail/n),pct(Math.exp(-3))+' (e⁻³)']);}
const ks=[];
for(const T of [300,450,700,1000]){const M=C.makeMD({count:true,Ea:10,dH:0,T,seed:7+T});M.add(0,150);M.add(1,150);M.step(0.2,2000);M.nf=0;const t=M.t;
 M.step(0.2,T<400?80000:40000);const k=M.nf/((M.t-t)*150*150/M.area());const kt=C.kTheory(T,10,M);ks.push([T,k,kt]);arr.push([T,k,kt,M.nf]);
 rows.push(['Hız sabiti k(T)','Ea = 10 kJ/mol, T = '+T+' K, '+M.nf+' tepkime çarpışması','ölçülen / çarpışma kuramı',tr(k/kt,3),'1']);}
{const X=ks.map(r=>1/r[0]),Y=ks.map(r=>Math.log(r[1]/Math.sqrt(r[0])));const n=X.length,mx=X.reduce((a,b)=>a+b)/n,my=Y.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(X[i]-mx)*(Y[i]-my);sxx+=(X[i]-mx)**2;}
 rows.push(['Arrhenius eğimi','ln(k/√T) – 1/T doğrusuna en küçük kareler','bulunan Ea',tr(-sxy/sxx*C.RK,2)+' kJ/mol','10,00 kJ/mol']);}
const Ks=[];
for(const[T,Ea,dH,cat]of[[400,8,-3,0],[400,8,-3,4],[600,8,2,0]]){const M=C.makeMD({Ea,dH,T,cat,seed:11});M.add(0,200);M.add(1,200);M.step(0.2,40000);let s=0,n=0,sa=0;const nf0=M.nf;const t0=M.t;
 for(let k=0;k<400;k++){M.step(0.2,100);const c=M.counts();s+=c[2];sa+=c[0];n++;}const Km=(s/n)**2/((sa/n)**2);Ks.push([M.nf-nf0]);
 rows.push(['Denge sabiti K','T = '+T+' K, ΔH = '+tr(dH,0)+' kJ/mol'+(cat?', katalizör −'+cat+' kJ/mol':'')+', 400 molekül','ölçülen ⟨C⟩²/⟨A⟩²',tr(Km,2),tr(C.Keq(T,dH),2)+' = e^(−ΔH/RT)']);}
rows.push(['Katalizörün etkisi','aynı süre, dengede, katalizörlü/katalizörsüz','tepkime sayısı oranı',tr(Ks[1][0]/Ks[0][0],2),tr(Math.exp(4/(C.RK*400)),2)+' = e^(4/RT)']);
rows.push(['Haber K(298 K)','NIST-JANAF ΔfH° ve S°','Kp (bar⁻²)',sci(C.Kp('haber',298.15).K),sci(Math.exp(32.90/(C.RK*298.15)))+' (ΔfG° = −16,45 kJ/mol)']);
rows.push(['N₂O₄ K(298 K)','NIST-JANAF','Kp (bar)',tr(C.Kp('n2o4',298.15).K,3),'≈ 0,15 (deneysel)']);
const LD=[[673,10,3.85],[673,100,25.12],[723,10,2.04],[723,100,16.36],[723,300,35.5]];
for(const[T,P,y]of LD){const e=C.eqComp('haber',T,P*1.01325);rows.push(['Haber denge verimi',(T-273)+' °C, '+P+' atm, N₂:H₂ = 1:3','NH₃ mol %',tr(100*e.y[2],1),tr(y,1)+' (Larson ve Dodge 1923)']);}
for(const r of C.tests2())rows.push(r);
require('fs').writeFileSync('static.json',JSON.stringify({rows,arr}));console.log(rows.map(r=>r.slice(2).join(' | ')).join('\n'));
