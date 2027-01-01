/*CORE-START*/
// ===== Oyun teorisi çekirdeği. Hamleler: 1 = işbirliği (C), 0 = ihanet (D) =====
function rng(seed){let a=seed>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// Axelrod'un ödemeleri: T (ayartı) 5, R (ödül) 3, P (ceza) 1, S (enayi) 0
const PD0={T:5,R:3,P:1,S:0};
const pay=(a,b,G)=>a?(b?G.R:G.S):(b?G.T:G.P);
// Stratejiler: f(benim, onun, r, durum) → hamle. m1: bellek-1 vektörü [CC, CD, DC, DD] ve ilk hamle olasılığı (varsa)
const ST={
 ALLC:{n:'Hep işbirliği',k:'ALLC',col:'#2b9348',m1:[1,1,1,1,1],f:()=>1,d:'Ne olursa olsun işbirliği yapar.'},
 ALLD:{n:'Hep ihanet',k:'ALLD',col:'#c1121f',m1:[0,0,0,0,0],f:()=>0,d:'Ne olursa olsun ihanet eder.'},
 TFT:{n:'Kısasa kısas',k:'TFT',col:'#1d5fb8',m1:[1,0,1,0,1],f:(m,o)=>o.length?o[o.length-1]:1,d:'İşbirliğiyle başlar, sonra rakibin son hamlesini tekrarlar (Rapoport; Axelrod’un iki turnuvasının galibi).'},
 TF2T:{n:'İki kısasa bir kısas',k:'TF2T',col:'#5aa9e6',f:(m,o)=>{const n=o.length;return n>=2&&!o[n-1]&&!o[n-2]?0:1;},d:'Ancak rakip üst üste iki kez ihanet ederse ihanet eder.'},
 STFT:{n:'Şüpheci kısasa kısas',k:'STFT',col:'#7a4fb5',m1:[1,0,1,0,0],f:(m,o)=>o.length?o[o.length-1]:0,d:'İhanetle başlar, sonra rakibi taklit eder.'},
 GRIM:{n:'Kin tutan',k:'GRIM',col:'#3a0ca3',m1:[1,0,0,0,1],f:(m,o)=>o.includes(0)?0:1,d:'Rakip bir kez ihanet ederse sonsuza dek ihanet eder (Friedman).'},
 WSLS:{n:'Kazan-kal, kaybet-değiş',k:'WSLS',col:'#0e7c66',m1:[1,0,0,1,1],f:(m,o)=>{const n=m.length;if(!n)return 1;return m[n-1]===o[n-1]?1:0;},d:'İyi sonuç aldıysa (R ya da T) hamlesini korur, kötü sonuç aldıysa (P ya da S) değiştirir (Nowak ve Sigmund 1993).'},
 GTFT:{n:'Cömert kısasa kısas',k:'GTFT',col:'#48cae4',m1:[1,1/3,1,1/3,1],f:(m,o,r)=>!o.length||o[o.length-1]?1:(r()<1/3?1:0),d:'Kısasa kısas, ama ihanetlerin üçte birini bağışlar.'},
 RAND:{n:'Rastgele',k:'RAND',col:'#8d99ae',m1:[.5,.5,.5,.5,.5],f:(m,o,r)=>r()<0.5?1:0,d:'Yazı tura atar (Axelrod’un ilk turnuvasındaki RANDOM).'},
 JOSS:{n:'Joss (sinsi)',k:'JOSS',col:'#e85d04',m1:[.9,0,.9,0,1],f:(m,o,r)=>!o.length||o[o.length-1]?(r()<0.9?1:0):0,d:'Kısasa kısas gibi, ama işbirliği edeceği yerde %10 olasılıkla ihanet eder.'},
 ALT:{n:'Dönüşümlü',k:'ALT',col:'#ffb703',m1:[0,0,1,1,1],f:m=>m.length?1-m[m.length-1]:1,d:'C, D, C, D… diye sırayla oynar.'},
 PROBE:{n:'Yoklayıcı',k:'PROBE',col:'#9d0208',f:(m,o)=>{const n=m.length;if(n===0)return 0;if(n<3)return 1;if(o[1]&&o[2])return 0;return o[n-1];},d:'D, C, C ile başlar. Rakip 2. ve 3. turda karşılık vermediyse onu sömürür, verdiyse kısasa kısas oynar.'},
 SMAJ:{n:'Yumuşak çoğunluk',k:'SMAJ',col:'#80b918',f:(m,o)=>{let c=0;for(const x of o)c+=x;return c>=o.length-c?1:0;},d:'Rakibin işbirliği sayısı ihanet sayısından az değilse işbirliği yapar.'},
 HMAJ:{n:'Sert çoğunluk',k:'HMAJ',col:'#6a040f',f:(m,o)=>{let c=0;for(const x of o)c+=x;return o.length&&c>o.length-c?1:0;},d:'Rakip çoğunlukla işbirliği yapmadıkça ihanet eder.'},
 EXT:{n:'Şantajcı (ZD, χ = 3)',k:'EXT',col:'#b5179e',m1:[11/13,1/2,7/26,0,1],f:(m,o,r)=>{const n=m.length;if(!n)return 1;const p=[11/13,1/2,7/26,0][(m[n-1]?0:2)+(o[n-1]?0:1)];return r()<p?1:0;},d:'Press ve Dyson’ın (2012) sıfır belirleyicili stratejisi: rakibi ne yaparsa yapsın, kendi kazancını P’nin üstünde rakibinkinin üç katı tutar.'}};
const SK=Object.keys(ST);
// Bir maç: n tur, gürültü eps (hamle eps olasılıkla tersine döner)
function match(a,b,n,G,eps,r){const A=ST[a],B=ST[b];const ma=[],mb=[];let sa=0,sb=0;
 for(let t=0;t<n;t++){let x=A.f(ma,mb,r),y=B.f(mb,ma,r);if(eps){if(r()<eps)x=1-x;if(r()<eps)y=1-y;}ma.push(x);mb.push(y);sa+=pay(x,y,G);sb+=pay(y,x,G);}return{ma,mb,sa,sb};}
// Bellek-1 stratejileri için kesin beklenen kazanç (Markov zinciri). p, q: [CC, CD, DC, DD, ilk]; durumlar X'in gözünden
const noisy=(v,e)=>v.map(p=>p*(1-e)+(1-p)*e);
function m1Dist(p,q,n,e){const P=noisy(p,e),Q=noisy(q,e);const qv=[Q[0],Q[2],Q[1],Q[3]];let v=[P[4]*Q[4],P[4]*(1-Q[4]),(1-P[4])*Q[4],(1-P[4])*(1-Q[4])];const acc=v.slice();
 for(let t=1;t<n;t++){const w=[0,0,0,0];for(let s=0;s<4;s++){const x=P[s],y=qv[s];w[0]+=v[s]*x*y;w[1]+=v[s]*x*(1-y);w[2]+=v[s]*(1-x)*y;w[3]+=v[s]*(1-x)*(1-y);}v=w;for(let s=0;s<4;s++)acc[s]+=v[s];}return acc.map(x=>x/n);}
function m1Pay(p,q,n,G,e){const d=m1Dist(p,q,n,e);return[d[0]*G.R+d[1]*G.S+d[2]*G.T+d[3]*G.P,d[0]*G.R+d[1]*G.T+d[2]*G.S+d[3]*G.P];}
// Durağan dağılım (sonsuz oyun): güç yinelemesi
function m1Stat(p,q,G,e,it=4000){const P=noisy(p,e),Q=noisy(q,e),qv=[Q[0],Q[2],Q[1],Q[3]];let v=[.25,.25,.25,.25];
 for(let t=0;t<it;t++){const w=[0,0,0,0];for(let s=0;s<4;s++){const x=P[s],y=qv[s];w[0]+=v[s]*x*y;w[1]+=v[s]*x*(1-y);w[2]+=v[s]*(1-x)*y;w[3]+=v[s]*(1-x)*(1-y);}v=w.map((x,i)=>0.5*x+0.5*v[i]);}
 return[v[0]*G.R+v[1]*G.S+v[2]*G.T+v[3]*G.P,v[0]*G.R+v[1]*G.T+v[2]*G.S+v[3]*G.P,v];}
// Turnuva: herkes herkesle (kendisiyle dahil) n tur, tekrar sayısı kadar
function tournament(keys,n,G,eps,reps,seed,self=true){const r=rng(seed),k=keys.length,M=Array.from({length:k},()=>new Array(k).fill(0));
 for(let i=0;i<k;i++)for(let j=i;j<k;j++){if(i===j&&!self)continue;let si=0,sj=0;for(let q=0;q<reps;q++){const m=match(keys[i],keys[j],n,G,eps,r);si+=m.sa;sj+=m.sb;}
  if(i===j){M[i][i]=(si+sj)/(2*reps*n);}else{M[i][j]=si/(reps*n);M[j][i]=sj/(reps*n);}}
 const tot=M.map((row,i)=>row.reduce((s,x,j)=>s+(self||i!==j?x:0),0)/(self?k:k-1));return{M,tot};}
// Ekolojik turnuva (Axelrod): paylar puanla orantılı büyür
function ecological(M,x0,gens){let x=x0.slice();const out=[x.slice()];for(let g=0;g<gens;g++){const f=M.map(row=>row.reduce((s,v,j)=>s+v*x[j],0));const fb=f.reduce((s,v,i)=>s+v*x[i],0);x=x.map((v,i)=>v*f[i]/fb);out.push(x.slice());}return out;}
// ---------- 2×2 oyunlar ----------
// A: satır oyuncusunun, B: sütun oyuncusunun ödemeleri [[üst-sol, üst-sağ],[alt-sol, alt-sağ]]
function nash2(A,B){const pure=[];for(let i=0;i<2;i++)for(let j=0;j<2;j++){if(A[i][j]>=A[1-i][j]&&B[i][j]>=B[i][1-j])pure.push([i,j]);}
 const dp=B[0][0]-B[0][1]-B[1][0]+B[1][1],dq=A[0][0]-A[0][1]-A[1][0]+A[1][1];let mixed=null;
 if(Math.abs(dp)>1e-12&&Math.abs(dq)>1e-12){const p=(B[1][1]-B[1][0])/dp,q=(A[1][1]-A[0][1])/dq;if(p>1e-9&&p<1-1e-9&&q>1e-9&&q<1-1e-9)mixed=[p,q];}
 return{pure,mixed};}
const expPay=(M,p,q)=>p*q*M[0][0]+p*(1-q)*M[0][1]+(1-p)*q*M[1][0]+(1-p)*(1-q)*M[1][1];
// ---------- replikatör dinamiği ----------
function repRHS(A,x){const f=A.map(r=>r.reduce((s,v,j)=>s+v*x[j],0)),fb=f.reduce((s,v,i)=>s+v*x[i],0);return x.map((v,i)=>v*(f[i]-fb));}
function repRun(A,x0,T,h=0.01){let x=x0.slice();const out=[x.slice()];const n=Math.round(T/h);for(let k=0;k<n;k++){const a=repRHS(A,x),b=repRHS(A,x.map((v,i)=>v+h/2*a[i])),c=repRHS(A,x.map((v,i)=>v+h/2*b[i])),d=repRHS(A,x.map((v,i)=>v+h*c[i]));
 x=x.map((v,i)=>Math.max(0,v+h/6*(a[i]+2*b[i]+2*c[i]+d[i])));const s=x.reduce((p,q)=>p+q,0);x=x.map(v=>v/s);if(k%5===4)out.push(x.slice());}return out;}
// ---------- Moran süreci ----------
const moranFix=(r,N)=>Math.abs(r-1)<1e-12?1/N:(1-1/r)/(1-Math.pow(1/r,N));
function moranSim(r,N,runs,seed){const R=rng(seed);let fix=0;for(let k=0;k<runs;k++){let i=1;while(i>0&&i<N){const pb=r*i/(r*i+N-i);const born=R()<pb,dies=R()<i/N;if(born&&!dies)i++;else if(!born&&dies)i--;}if(i===N)fix++;}return fix/runs;}
// Oyunla Moran: frekansa bağlı uygunluk (seçilim şiddeti w), mutant i kişi
function moranGameFix(M,N,w){// M: [[a,b],[c,d]] mutant A, yerleşik B
 let s=1,prod=1;for(let i=1;i<N;i++){const fA=1-w+w*(M[0][0]*(i-1)+M[0][1]*(N-i))/(N-1),fB=1-w+w*(M[1][0]*i+M[1][1]*(N-i-1))/(N-1);prod*=fB/fA;s+=prod;}return 1/s;}
// ---------- uzamsal oyun (kafes) ----------
// kafes: n × n, periyodik sınır. strat: Uint8Array (strateji indeksi, keys dizisine göre). PM[i][j]: i'nin j'ye karşı tur başına kazancı
function spNew(n,k0){return{n,s:new Uint8Array(n*n).fill(k0),prev:new Uint8Array(n*n).fill(k0),sc:new Float32Array(n*n),gen:0};}
function spScore(L,PM,moore,self){const n=L.n,s=L.s,sc=L.sc;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,a=s[i];let t=self?PM[a][a]:0;
 for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;if(!moore&&dx&&dy)continue;const j=((y+dy+n)%n)*n+(x+dx+n)%n;t+=PM[a][s[j]];}sc[i]=t;}}
function spStep(L,PM,o,r){spScore(L,PM,o.moore,o.self);const n=L.n,s=L.s,sc=L.sc,nx=new Uint8Array(n*n);L.prev.set(s);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x;let b=s[i];
  if(o.rule==='best'){let bs=sc[i];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;if(!o.moore&&dx&&dy)continue;const j=((y+dy+n)%n)*n+(x+dx+n)%n;if(sc[j]>bs+1e-9){bs=sc[j];b=s[j];}}}
  else{const nb=o.moore?8:4;let dx,dy;do{dx=Math.floor(r()*3)-1;dy=Math.floor(r()*3)-1;}while((!dx&&!dy)||(!o.moore&&dx&&dy));void nb;const j=((y+dy+n)%n)*n+(x+dx+n)%n;const K=o.K||0.1,deg=o.moore?8:4;
   if(r()<1/(1+Math.exp(-(sc[j]-sc[i])/(K*deg))))b=s[j];}
  if(o.mu&&r()<o.mu)b=o.act[Math.floor(r()*o.act.length)];nx[i]=b;}
 L.s=nx;L.gen++;}
function spFrac(L,k){const f=new Array(k).fill(0);for(const v of L.s)f[v]++;return f.map(v=>v/L.s.length);}
// Nowak–May ödemeleri (tek seferlik oyun): R = 1, T = b, S = P = 0
const NM=b=>({T:b,R:1,P:0,S:0});
// ===== testler =====
function runTests(){const rows=[],T=(n,c,q,r,e,ok)=>rows.push([n,c,q,r,e,ok?'geçti':'kaldı']);const f=(v,d=3)=>(Math.round(v*10**d)/10**d).toString().replace('.',',').replace('-','−');const G=PD0,r=rng(1);
 const m1=match('TFT','ALLD',200,G,0,r);T('Kısasa kısas – hep ihanet','200 tur, gürültüsüz','puanlar',m1.sa+' – '+m1.sb,'199 – 204 (S + 199P ve T + 199P)',m1.sa===199&&m1.sb===204);
 const m2=match('TFT','TFT',200,G,0,r);T('Kısasa kısas – kendisi','200 tur','puan',String(m2.sa),'600 (200R)',m2.sa===600);
 const m3=match('WSLS','ALLD',10,G,0,r);T('Kazan-kal – hep ihanet','10 tur','hamleler',m3.ma.join(''),'1010101010 (CDCD…: her P’de değiştirir)',m3.ma.join('')==='1010101010');
 const m4=match('GRIM','TF2T',50,G,0,r);T('Kin tutan – iki kısasa bir','50 tur','puanlar',m4.sa+' – '+m4.sb,'150 – 150 (ikisi de hiç ihanet etmez)',m4.sa===150&&m4.sb===150);
 let acc=[0,0];const rr=rng(7),N=20000;for(let k=0;k<10;k++){const m=match('WSLS','TFT',N,G,0.05,rr);acc[0]+=m.sa/N;acc[1]+=m.sb/N;}const ex=m1Stat(ST.WSLS.m1,ST.TFT.m1,G,0.05);
 T('Markov zinciri = benzetim','WSLS – TFT, gürültü %5','tur başına kazanç',f(acc[0]/10)+' / '+f(acc[1]/10),f(ex[0])+' / '+f(ex[1])+' (durağan dağılım)',Math.abs(acc[0]/10-ex[0])<0.02&&Math.abs(acc[1]/10-ex[1])<0.02);
 const fin=m1Pay(ST.TFT.m1,ST.ALLD.m1,200,G,0);T('Sonlu maçın kesin ortalaması','TFT – ALLD, 200 tur','tur başına',f(fin[0],4)+' / '+f(fin[1],4),'0,995 / 1,02',Math.abs(fin[0]-0.995)<1e-9&&Math.abs(fin[1]-1.02)<1e-9);
 const Rz=rng(3);let worst=0;for(let k=0;k<200;k++){const q=[Rz(),Rz(),Rz(),Rz(),Rz()];const[sx,sy]=m1Stat(ST.EXT.m1,q,G,0,20000);if(sy-G.P>0.05)worst=Math.max(worst,Math.abs((sx-G.P)-3*(sy-G.P)));}
 T('Press–Dyson şantajı','χ = 3, 200 rastgele bellek-1 rakip','|(s_X − P) − 3(s_Y − P)| en büyük',worst.toExponential(1).replace('.',','),'0 (doğrusal bağıntı her rakipte)',worst<1e-6);
 const PDn=nash2([[3,0],[5,1]],[[3,5],[0,1]]);T('Mahkûm ikilemi dengesi','tek seferlik','Nash dengeleri',PDn.pure.map(p=>'('+'CD'[p[0]]+','+'CD'[p[1]]+')').join(' ')+(PDn.mixed?' + karma':''),'yalnız (D, D)',PDn.pure.length===1&&PDn.pure[0][0]===1&&PDn.pure[0][1]===1&&!PDn.mixed);
 const MP=nash2([[1,-1],[-1,1]],[[-1,1],[1,-1]]);T('Yazı-tura eşleştirme','sıfır toplamlı','karma denge (p, q)',MP.mixed?f(MP.mixed[0])+', '+f(MP.mixed[1]):'yok','0,5, 0,5; saf denge yok',MP.mixed&&Math.abs(MP.mixed[0]-0.5)<1e-12&&MP.pure.length===0);
 const BS=nash2([[2,0],[0,1]],[[1,0],[0,2]]);T('Cinsiyetler savaşı','(2,1) ve (1,2) ödemeli','dengeler',BS.pure.length+' saf + karma ('+(BS.mixed?f(BS.mixed[0])+', '+f(BS.mixed[1]):'yok')+')','2 saf + (2/3, 1/3)',BS.pure.length===2&&BS.mixed&&Math.abs(BS.mixed[0]-2/3)<1e-12&&Math.abs(BS.mixed[1]-1/3)<1e-12);
 const HD=repRun([[-1,2],[0,1]],[0.1,0.9],60);const hx=HD[HD.length-1][0];T('Şahin–güvercin ESS','V = 2, C = 4, replikatör','şahin oranı',f(hx,4),'V/C = 0,5',Math.abs(hx-0.5)<1e-3);
 const RPS=[[0,-1,1],[1,0,-1],[-1,1,0]],rp=repRun(RPS,[0.5,0.3,0.2],30,0.005),H0=0.5*0.3*0.2,H1=rp[rp.length-1].reduce((a,b)=>a*b,1);
 T('Taş-kâğıt-makas','replikatör, 30 birim süre','korunan x·y·z',f(H0,5)+' → '+f(H1,5),'sabit (kapalı yörüngeler)',Math.abs(H1/H0-1)<1e-4);
 const SH=repRun([[4,0],[3,3]],[0.74,0.26],40),SH2=repRun([[4,0],[3,3]],[0.76,0.24],40);T('Geyik avı eşiği','R = 4, S = 0, T = 3, P = 3','x* = 0,75 çevresinde son durum',f(SH[SH.length-1][0],2)+' / '+f(SH2[SH2.length-1][0],2),'0 (x₀ = 0,74) / 1 (x₀ = 0,76)',SH[SH.length-1][0]<0.01&&SH2[SH2.length-1][0]>0.99);
 const mf=moranSim(1.1,20,20000,5),mt=moranFix(1.1,20);T('Moran sabitlenme','r = 1,1, N = 20, 20 000 deneme','olasılık',f(mf,4),f(mt,4)+' ((1 − 1/r)/(1 − r⁻ᴺ))',Math.abs(mf-mt)<0.008);
 const mn=moranSim(1,10,40000,6);T('Nötr mutant','r = 1, N = 10','sabitlenme',f(mn,4),'1/N = 0,1',Math.abs(mn-0.1)<0.006);
 const MG=moranGameFix([[1,1],[1,1]],30,0.5);T('Oyunlu Moran, eşit ödemeler','N = 30','sabitlenme',f(MG,5),'1/30 = 0,03333',Math.abs(MG-1/30)<1e-12);
 const L=spNew(41,0),PM=[[1,0],[1.9,0]];L.s[20*41+20]=1;for(let g=0;g<30;g++)spStep(L,PM,{rule:'best',moore:true,self:true},null);let sym=true;for(let y=0;y<41;y++)for(let x=0;x<41;x++){const v=L.s[y*41+x];if(v!==L.s[x*41+y]||v!==L.s[y*41+40-x]||v!==L.s[(40-y)*41+x])sym=false;}
 const fc=spFrac(L,2)[0];T('Nowak–May kaleydoskobu','b = 1,9, ortada tek hain, 30 kuşak','4 katlı simetri, C oranı',(sym?'simetrik':'bozuk')+', '+f(fc,3),'simetri korunur; C ve D bir arada',sym&&fc>0.05&&fc<0.95);
 const L2=spNew(41,0);L2.s[20*41+20]=1;let dmax=0;for(let g=0;g<50;g++){spStep(L2,[[1,0],[1.05,0]],{rule:'best',moore:true,self:true},null);dmax=Math.max(dmax,Math.round(spFrac(L2,2)[1]*1681));}
 T('Zayıf ayartı','b = 1,05, ortada tek hain, 50 kuşak','en çok hain sayısı',String(dmax),'1: hain yayılamaz, çünkü komşuları 9 puanlı işbirlikçileri örnek alır (8,4 < 9)',dmax===1);
 const TT=tournament(['ALLC','ALLD','TFT','GRIM'],200,G,0,1,1);const best=['ALLC','ALLD','TFT','GRIM'][TT.tot.indexOf(Math.max(...TT.tot))];
 T('Küçük turnuva','ALLC, ALLD, TFT, GRIM; 200 tur, kendisiyle dahil','ALLD’nin ortalaması',f(TT.tot[1],4),'(5 + 1,02 + 1,02 + 1)/4 = 2,01; ilk sıra TFT/GRIM berabere',Math.abs(TT.tot[1]-2.01)<1e-9&&(best==='TFT'||best==='GRIM'));
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={runTests,ST,SK,match,m1Pay,m1Stat,tournament,ecological,nash2,repRun,moranFix,moranSim,moranGameFix,spNew,spStep,spFrac,PD0,NM,pay};
