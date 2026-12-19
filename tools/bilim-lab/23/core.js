/*CORE-START*/
// ---------- Bilim Lab 23 · Dağ oluşumu (orojenez): çekirdek ----------
// Birimler: uzunluk km, zaman milyon yıl (My), hız km/My (1 cm/yıl = 10 km/My), yoğunluk kg/m³.
// Model: 1B ince viskoz levha (England ve McKenzie 1982; Houseman ve England 1986) + Airy ya da esnek (bükülme) izostazi
// + aşınma E = k h [(1 − w) + w min(4, eğim / 0,02)] (w = 0: yükseltiyle orantılı, Ahnert 1970 tipi).
const GR=9.81,MYS=3.15576e13,GG=6.674e-11,SREF=33,LITH=100e3,ETA0=2e22,LSTR=400,SLREF=0.02,EYOUNG=1e11,NU=0.25;
const X0=-500,X1=1700,NX=275,DX=(X1-X0)/NX;
const XC=Array.from({length:NX},(_,i)=>X0+(i+0.5)*DX);
// Airy kökü: h yükselti için kök derinliği r = h ρc/(ρm − ρc)
const airyRoot=(h,rc,rm)=>h*rc/(rm-rc);
// kalınlık fazlası ΔS için yükselti değişimi (Airy): Δh = ΔS (1 − ρc/ρm)
const airyDh=(dS,rc,rm)=>dS*(1-rc/rm);
// sıfırdan boyutlu tek kolon: dS/dt = Ṡ − k h, h = h0 + (S − Sref) f → h(t) analitik
function columnAnalytic(Sdot,k,f,h0,t){const hs=Sdot/k;return hs+(h0-hs)*Math.exp(-f*k*t);}
function flexAlpha(Te,rm){const D=EYOUNG*Math.pow(Te*1e3,3)/(12*(1-NU*NU));return Math.pow(4*D/(rm*GR),0.25)/1e3;}// km
// esnek levhanın çizgi yükü yanıtı (Turcotte ve Schubert, Geodynamics, bölüm 3-17): w(x) = (V α³ / 8D) e^(−|x|/α) (cos|x|/α + sin|x|/α)
// hücre üzerinden analitik integral alınır (∫ e^(−ξ)(cos ξ + sin ξ) dξ = −e^(−ξ) cos ξ), böylece toplam dengeleme tam olur
function flexKernel(Te,rm){const a=flexAlpha(Te,rm),D=EYOUNG*Math.pow(Te*1e3,3)/(12*(1-NU*NU)),am=a*1e3,n=Math.min(NX,Math.ceil(8*a/DX)),K=new Float64Array(n+1);
 const c=am*am*am/(8*D)*am,P=x=>-Math.exp(-x)*Math.cos(x),h=DX/2/a;
 K[0]=2*c*(P(h)-P(0));for(let j=1;j<=n;j++)K[j]=c*(P((2*j+1)*h)-P((2*j-1)*h));return{K,n,a};}
function makeState(P){const S=new Float64Array(NX).fill(P.S0);const st={P,t:0,dtMax:0.01,S,h:new Float64Array(NX),E:new Float64Array(NX),u:new Float64Array(NX+1),ed:new Float64Array(NX),root:new Float64Array(NX),
 inflow:0,eroded:0,Va:0,S00:Float64Array.from(S),F:0,hist:[],kern:P.Te>0.5?flexKernel(P.Te,P.rm):null,mk:[],mkNext:0,maxH:0,upl:0,ero:0};
 for(let x=X0;x<=X1;x+=4)st.mk.push({x,x0:x,z:0,id:st.mkNext++});
 elev(st);return st;}
// etkin viskozite: η = η0 · 10^λ · m(x) · (S0/S)³
// m(x): alt levha (x < 0) sütur yakınından uzaklaştıkça (x/60 km)² ile hızla sertleşir; üst levhada sütur yakınında zayıf, uzaklaştıkça (x/400 km)² ile sertleşir.
// Bu, 2B çarpışmada gerilmenin sütur önünde yoğunlaşmasının 1B karşılığıdır; (S0/S)³ kalınlaşan kabuğun ısınıp yumuşamasını temsil eder.
function visc(P,x,S){const m=x<0?0.3+Math.pow(x/60,2):0.3+Math.pow(x/LSTR,2);return ETA0*Math.pow(10,P.lam)*m*Math.pow(P.S0/S,3);}
function elev(st){const P=st.P,f=1-P.rc/P.rm,h0=(P.S0-SREF)*f;const S=st.S,h=st.h;
 if(!st.kern){for(let i=0;i<NX;i++){h[i]=(S[i]-SREF)*f;st.root[i]=(S[i]-P.S0)*P.rc/P.rm;}return;}
 const{K,n}=st.kern;// kök w (m) = Σ G · ρc g ΔS dx
 for(let i=0;i<NX;i++){let w=0;const j0=Math.max(0,i-n),j1=Math.min(NX-1,i+n);for(let j=j0;j<=j1;j++){const d=S[j]-P.S0;if(d!==0)w+=K[Math.abs(i-j)]*P.rc*GR*d*1e3;}
  st.root[i]=w/1e3;h[i]=h0+(S[i]-P.S0)-st.root[i];}}
function veff(P,t){return(t<(P.tstop??1e9)?P.V*P.pay:0)*10;}
function step(st,dt){let left=dt;while(left>1e-9){const d=Math.min(left,st.dtMax||0.01);st.dtMax=sub(st,d);left-=d;}}
function sub(st,dt){const P=st.P,S=st.S,f=1-P.rc/P.rm,G=GR*P.rc*f/2,S0m=P.S0*1e3;const V=veff(P,st.t);
 const ed=st.ed,inv=new Float64Array(NX);let sA=0,sB=0;
 for(let i=0;i<NX;i++){const B=4*visc(P,XC[i],S[i])*LITH,a=G*((S[i]*1e3)**2-S0m*S0m);inv[i]=1/B;sA+=a/B;sB+=1/B;}
 // F: levhaların aktardığı yatay kuvvet (N/m). Gereken kuvvet Fmax'ı aşarsa kuvvet Fmax'ta kalır ve yakınlaşma yavaşlar.
 let F=(sA*MYS*DX+V)/(sB*MYS*DX),Va=V;const Fm=(P.Fmax||1e30);
 if(F>Fm){F=Fm;Va=-(sA-F*sB)*MYS*DX;if(Va<0){Va=0;F=sA/sB;}}st.F=F;st.Va=Va;
 const u=st.u;u[0]=0;for(let i=0;i<NX;i++){const a=G*((S[i]*1e3)**2-S0m*S0m);ed[i]=(a-F)*inv[i]*MYS;u[i+1]=u[i]+ed[i]*DX;}
 // akı (yukarı akış), sağ sınırdan S0 kalınlığında kabuk girer
 const fl=new Float64Array(NX+1);for(let i=1;i<NX;i++)fl[i]=u[i]*(u[i]>0?S[i-1]:S[i]);fl[NX]=u[NX]*(u[NX]>0?S[NX-1]:P.S0);fl[0]=0;
 const w=P.w||0,h=st.h;let er=0;for(let i=0;i<NX;i++){const sl=Math.max(Math.abs(h[Math.min(NX-1,i+1)]-h[i]),Math.abs(h[i]-h[Math.max(0,i-1)]))/DX;const e=Math.min(P.k*Math.max(0,h[i])*((1-w)+w*Math.min(4,sl/SLREF)),S[i]/dt*0.1);st.E[i]=e;S[i]-=dt/DX*(fl[i+1]-fl[i])+dt*e;er+=e*dt*DX;}
 st.inflow+=-fl[NX]*dt;st.eroded+=er;
 // işaretçiler (Lagrange): konum ve aşınmayla açığa çıkan özgün derinlik
 const uat=x=>{const q=(x-X0)/DX;const j=Math.max(0,Math.min(NX,Math.floor(q))),w=q-j;return j>=NX?u[NX]:u[j]*(1-w)+u[j+1]*w;};
 for(const m of st.mk){m.x+=uat(m.x)*dt;const i=Math.max(0,Math.min(NX-1,Math.floor((m.x-X0)/DX)));const phi=S[i]/Math.max(1e-6,P.S0-m.z);m.z=Math.min(P.S0*0.95,m.z+st.E[i]*dt/phi);}
 const last=st.mk[st.mk.length-1];if(X1-last.x>=4)st.mk.push({x:last.x+4,x0:last.x0+4,z:0,id:st.mkNext++});
 st.t+=dt;elev(st);
 let me=0,mu=0;for(let i=0;i<NX;i++)me=Math.max(me,Math.abs(ed[i]));for(let i=0;i<=NX;i++)mu=Math.max(mu,Math.abs(u[i]));
 return (P.dtc||1)*Math.max(0.002,Math.min(0.05,0.02/Math.max(me,1e-9),0.4*DX/Math.max(mu,1e-9)));}
function area(st){let a=0;for(let i=0;i<NX;i++)a+=st.S[i]*DX;return a;}
function stats(st){let mx=-1e9,im=0,sm=0,n=0,smax=0;for(let i=0;i<NX;i++){if(st.h[i]>mx){mx=st.h[i];im=i;}if(st.S[i]>smax)smax=st.S[i];if(st.h[i]>1){sm+=st.h[i];n++;}}
 let w=0;for(let i=0;i<NX;i++)if(st.h[i]>2)w+=DX;let er=0,ne=0;for(let i=0;i<NX;i++)if(st.h[i]>1){er+=st.E[i];ne++;}
 return{maxH:mx,xMax:XC[im],Smax:smax,meanH:n?sm/n:0,width:w,eroMean:ne?er/ne:0,rootMax:Math.max(...st.root)};}
function run(P,T){const st=makeState(P);step(st,T);return st;}
function mohoMax(st){let m=0;for(let i=0;i<NX;i++)m=Math.max(m,st.S[i]-st.h[i]);return m;}
// geçmiş: her `snap` My'de bir anlık görüntü (oynatma ve zaman kaydırıcısı bunları kullanır)
function simulate(P,Tmax,snap){Tmax=Tmax||100;snap=snap||0.25;const st=makeState(P),H={P,snap,T:[],S:[],h:[],root:[],E:[],mk:[],s:[],a0:area(st)};
 const rec=()=>{const s=stats(st);const prev=H.h.length?H.h[H.h.length-1]:null;let su=0,er=0,n=0;
  for(let i=0;i<NX;i++)if(st.h[i]>1){n++;er+=st.E[i];if(prev)su+=(st.h[i]-prev[i])/snap;}
  s.surf=n?su/n:0;s.ero=n?er/n:0;s.rock=s.surf+s.ero;s.moho=mohoMax(st);s.short=st.inflow/P.S0;s.inflow=st.inflow;s.eroded=st.eroded;s.area=area(st);s.F=st.F;s.Va=st.Va??0;
  s.exhum=maxExhum(st);
  H.T.push(st.t);H.S.push(Float32Array.from(st.S));H.h.push(Float32Array.from(st.h));H.root.push(Float32Array.from(st.root));H.E.push(Float32Array.from(st.E));
  const m=new Float32Array(st.mk.length*3);st.mk.forEach((q,j)=>{m[3*j]=q.x;m[3*j+1]=q.x0;m[3*j+2]=q.z;});H.mk.push(m);H.s.push(s);};
 rec();const n=Math.round(Tmax/snap);for(let k=0;k<n;k++){step(st,snap);rec();}H.st=st;return H;}
// en çok aşınan sütunda yüzeye çıkan kayacın özgün derinliği (km, özgün kalınlık ölçeğinde) → bu derinlikteki kayaç şimdi yüzeyde
function maxExhum(st){let m=0;for(const q of st.mk)if(q.x>X0+20&&q.x<X1-20)m=Math.max(m,q.z);return m;}
// Bouguer anomalisi (mGal): kök (Moho çökmesi) 2B düşey şeritler olarak toplanır; ölçüm deniz düzeyinde
function bouguer(S,h,P){const dr=P.rm-P.rc,out=new Float64Array(NX),f=1-P.rc/P.rm,z0=(P.S0-(P.S0-SREF)*f)*1e3,hw=DX*1e3;
 const r=new Float64Array(NX);for(let j=0;j<NX;j++)r[j]=(S[j]-h[j])*1e3-z0;
 for(let i=0;i<NX;i++){let g=0;for(let j=0;j<NX;j++){if(Math.abs(r[j])<1)continue;const d=(XC[i]-XC[j])*1e3,z1=z0,z2=z0+r[j];let s=0;
  // şerit: x yönünde [d − hw/2, d + hw/2], z yönünde [z1, z2]; ∫∫ 2GΔρ z/(x²+z²) dz dx, x'te Simpson
  for(const[xx,c]of[[d-hw/2,1],[d,4],[d+hw/2,1]])s+=c*0.5*Math.log((xx*xx+z2*z2)/(xx*xx+z1*z1));g+=2*GG*dr*s*hw/6;}
  out[i]=-g*1e5;}return out;}
const PRESETS={
 himalaya:{n:'Himalaya–Tibet',Fmax:7.5e12,V:4.5,pay:0.45,S0:35,rc:2800,rm:3300,k:0.18,w:0.95,lam:0.1,Te:0,T:50},
 alpler:{n:'Alpler',Fmax:7.5e12,V:1.2,pay:0.8,S0:33,rc:2800,rm:3300,k:0.15,w:0.5,lam:0,Te:0,T:35},
 anadolu:{n:'Doğu Anadolu (Bitlis–Zagros)',Fmax:7.5e12,V:2,pay:0.5,S0:35,rc:2800,rm:3300,k:0.3,w:0.5,lam:0,Te:0,T:20},
 and:{n:'And Dağları (okyanus–kıta)',Fmax:7.5e12,V:7,pay:0.2,S0:38,rc:2800,rm:3300,k:0.05,w:0.3,lam:0,Te:0,T:25},
 bukulme:{n:'Himalaya, esnek levha',Fmax:7.5e12,V:4.5,pay:0.45,S0:35,rc:2800,rm:3300,k:0.18,w:0.95,lam:0.1,Te:50,T:50},
 asinmasiz:{n:'Aşınma yok',Fmax:7.5e12,V:4.5,pay:0.45,S0:35,rc:2800,rm:3300,k:0,w:0,lam:0.1,Te:0,T:60},
 dur:{n:'Yakınlaşma 40 My’de durur',Fmax:7.5e12,V:4.5,pay:0.45,S0:35,rc:2800,rm:3300,k:0.18,w:0.95,lam:0.1,Te:0,T:100,tstop:40}};
// 2B dikdörtgen kütle (x1..x2, z1..z2) için tam çözüm: g = GΔρ ∫ ln((x²+z2²)/(x²+z1²)) dx
function rectG(x1,x2,z1,z2,dr){const I=(x,a)=>x*Math.log(x*x+a*a)-2*x+2*a*Math.atan(x/a);return GG*dr*((I(x2,z2)-I(x1,z2))-(I(x2,z1)-I(x1,z1)));}
function blockState(P,dS,x1,x2){const st=makeState(P);for(let i=0;i<NX;i++)if(XC[i]>x1&&XC[i]<x2)st.S[i]=P.S0+dS;elev(st);return st;}
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const B={V:0,pay:1,S0:35,rc:2800,rm:3300,k:0,w:0,lam:0,Te:0};const fr=1-2800/3300;const ic=Math.floor((600-X0)/DX);
 push(['Airy kökü','ρc = 2800, ρm = 3300 kg/m³','kök / yükselti',f(airyRoot(1,2800,3300),3),'5,600 = 2800 / (3300 − 2800)']);
 {const st=blockState(B,20,0,1200),dh=st.h[ic]-st.h[0];push(['Airy dengesi (model)','kabuk 20 km kalınlaşır','yükselti / kök (km)',f(dh,3)+' / '+f(st.root[ic],3),f(20*fr,3)+' / '+f(20*2800/3300,3)+' (20(1 − ρc/ρm) / 20 ρc/ρm)']);
  const h1=st.h[ic];st.S[ic]-=1;elev(st);const d=h1-st.h[ic];push(['Aşınma ve izostatik geri sıçrama','tepeden 1 km kayaç kaldırılır','yüzeyin alçalması / kayacın yükselmesi (m)',f(d*1000,1)+' / '+f((1-d)*1000,1),'151,5 / 848,5 (1 km × ρc/ρm)']);}
 {const a=flexAlpha(30,3300),D=EYOUNG*27e12/(12*(1-NU*NU));push(['Esnek levha parametresi','Te = 30 km, E = 100 GPa, ν = 0,25','α (km)',f(a,2),f(Math.pow(4*D/(3300*GR),0.25)/1e3,2)+' (D = '+f(D/1e23,2)+'×10²³ N m)']);
  const P={...B,Te:30},st=blockState(P,20,200,500);let rA=0,dA=0;for(let i=0;i<NX;i++){rA+=st.root[i];dA+=st.S[i]-P.S0;}
  push(['Esnek dengeleme tam mı?','Te = 30 km, 300 km genişlikte 20 km kalınlaşma','toplam kök / Airy kökü',f(rA/(dA*2800/3300),4),'1 (bükülme yükü yayar ama toplamı dengeler)']);
  {const s3=blockState(P,20,300,400);let x1=1e9,x2=-1e9;for(let i=0;i<NX;i++)if(XC[i]>300&&XC[i]<400){x1=Math.min(x1,XC[i]-DX/2);x2=Math.max(x2,XC[i]+DX/2);}
   const i3=Math.floor((350-X0)/DX),x=XC[i3]-(x1+x2)/2,a=(x2-x1)/2,al=flexAlpha(30,3300),q=20*2800/3300,ex=q/2*(2-Math.exp(-(a-x)/al)*Math.cos((a-x)/al)-Math.exp(-(a+x)/al)*Math.cos((a+x)/al));
   push(['Dar yük: esnek levha','Te = 30 km, 96 km genişlikte 20 km kalınlaşma','yük ortasında kök (km) model / analitik',f(s3.root[i3],3)+' / '+f(ex,3),'Airy: '+f(q,3)+' (levha yükün bir kısmını taşır; dağ '+f(s3.h[i3]-blockState(B,20,300,400).h[i3],2)+' km daha yüksek)']);}
  const st2=blockState({...B,Te:3},20,0,1200);push(['Te → 0 sınırı','Te = 3 km, geniş yük','yükselti (km) esnek / Airy',f(st2.h[ic],3)+' / '+f(blockState(B,20,0,1200).h[ic],3),'eşit (fark < %0,1)']);}
 await tick();
 {const st=blockState(B,30,-400,1600),g=bouguer(st.S,st.h,B),r=(st.root[ic])*1e3,z0=(35-(35-SREF)*fr)*1e3;const ex=-rectG(-400e3-XC[ic]*1e3,1600e3-XC[ic]*1e3,z0,z0+r,500)*1e5;
  push(['Bouguer anomalisi','30 km kabuk fazlası, 2000 km genişlik','mGal (model / tam çözüm)',f(g[ic],1)+' / '+f(ex,1),'sonsuz levha: '+f(-2*Math.PI*GG*500*r*1e5,1)+' (−2πGΔρ r)']);}
 await tick();
 {const P={...PRESETS.himalaya,k:0},st=makeState(P),a0=area(st);step(st,50);const e=(area(st)-a0)/st.inflow-1;
  push(['Kabuk korunumu (aşınma yok)','Himalaya, 50 My','alan artışı / giren kabuk − 1',e.toExponential(1).replace('.',',').replace(/-/g,'−'),'0 (makine duyarlılığı)']);
  const P2=PRESETS.himalaya,s2=makeState(P2),b0=area(s2);step(s2,50);push(['Kabuk korunumu (aşınma var)','Himalaya, 50 My','(alan + aşınan) / giren − 1',((area(s2)-b0+s2.eroded)/s2.inflow-1).toExponential(1).replace('.',',').replace(/-/g,'−'),'0']);}
 await tick();
 {const k=0.2,P={...B,k,lam:4},st=blockState(P,30,0,1200),h0=st.h[ic];step(st,20);const an=h0*Math.exp(-fr*k*20);
  push(['Aşınmayla alçalma (analitik)','k = 0,2 /My, yakınlaşma yok, 20 My','yükselti (km) model / analitik',f(st.h[ic],3)+' / '+f(an,3),'h(t) = h₀ e^(−(1 − ρc/ρm) k t); yanıt süresi '+f(1/(fr*k),1)+' My']);}
 {const k=0.3,Sd=2,f0=fr,h=[0];let hh=0;const dt=0.01;for(let t=0;t<100;t+=dt)hh+=f0*(Sd-k*hh)*dt;push(['Kararlı yükselti (tek kolon)','kalınlaşma 2 km/My, k = 0,3 /My','100 My sonra yükselti (km)',f(hh,3),f(columnAnalytic(Sd,k,f0,0,100),3)+' (kararlı: Ṡ/k = '+f(Sd/k,2)+')']);}
 await tick();
 {const H=simulate(PRESETS.himalaya,100,1),s=H.s[100];push(['Akı dengesi','Himalaya, 100 My','aşınan / giren kabuk (son 10 My)',f((H.s[100].eroded-H.s[90].eroded)/(H.s[100].inflow-H.s[90].inflow),2),'kararlı durumda 1; plato hâlâ genişlediği için 1’in altında (Willett ve Brandon 2002)']);
  const s50=H.s[50];let mxE=0;const E=H.E[50];for(let i=0;i<NX;i++)mxE=Math.max(mxE,E[i]);
  push(['Tibet kabuk kalınlığı','Himalaya hazır ayarı, 50 My','km',f(s50.Smax,1),'≈ 70 (Yue vd. 2012; Karplus vd. 2011)']);
  push(['Tibet ortalama yükseltisi','Himalaya hazır ayarı, 50 My','plato yükseltisi (km)',f(s50.maxH,2),'≈ 5 (Everest 8,849 km tek bir zirve)']);
  push(['Himalaya ön cephe aşınma hızı','Himalaya hazır ayarı, 50 My','en büyük aşınma (mm/yıl)',f(mxE,2),'2,7 ± 0,3 Yüksek Himalaya (Vance vd. 2003)']);}
 await tick();
 {const P=PRESETS.asinmasiz,H=simulate(P,100,1),s=H.s[100],G=GR*P.rc*(1-P.rc/P.rm)/2,Sx=Math.sqrt((P.S0*1e3)**2+P.Fmax/G)/1e3;
  push(['Platonun tavanı (aşınma yok)','F_max = 7,5×10¹² N/m, 100 My','kabuk (km) / yükselti (km)',f(s.Smax,2)+' / '+f(s.maxH,2),f(Sx,2)+' / '+f((Sx-SREF)*(1-P.rc/P.rm),2)+' (½ g ρc (1 − ρc/ρm)(S² − S0²) = F_max)']);
  push(['Plato büyüyünce yakınlaşma yavaşlar','aşınma yok, 20 → 100 My','gerçekleşen kısalma hızı (cm/yıl)',f(H.s[20].Va/10,2)+' → '+f(s.Va/10,2),'kuvvet sınırında azalır (Molnar ve Lyon-Caen 1988 düşüncesi)']);}
 await tick();
 {const H=simulate(PRESETS.himalaya,50,1),g=bouguer(H.S[50],H.h[50],PRESETS.himalaya);push(['Tibet Bouguer anomalisi','Himalaya hazır ayarı, 50 My','en düşük (mGal)',f(Math.min(...g),0),'≈ −500 ile −550 arası gözlenir (GRACE ve yer ölçümleri)']);}
 {const H=simulate(PRESETS.anadolu,20,1),s=H.s[20];push(['Doğu Anadolu','Bitlis hazır ayarı, 20 My','kabuk (km) / yükselti (km)',f(s.Smax,1)+' / '+f(s.maxH,2),'≈ 45–46 / ≈ 2 (Zor vd. 2003; Şengör vd. 2003)']);}
 {const H=simulate(PRESETS.and,25,1),s=H.s[25];push(['And Dağları','okyanus–kıta hazır ayarı, 25 My','kabuk (km) / yükselti (km)',f(s.Smax,1)+' / '+f(s.maxH,2),'≈ 70 / ≈ 4 (Ernst 2004): fark, modelde olmayan magmatik eklenmeden']);}
 {const a=run({...PRESETS.himalaya},50),b=run({...PRESETS.himalaya,dtc:0.5},50),A=stats(a),Bs=stats(b);push(['Zaman adımı','Himalaya 50 My, adım yarıya','en yüksek yükselti (km)',f(A.maxH,4)+' / '+f(Bs.maxH,4),'fark < %1']);}
 return rows;}
if(typeof module!=='undefined')module.exports={NX,DX,XC,X0,X1,SREF,airyRoot,airyDh,columnAnalytic,flexAlpha,flexKernel,makeState,step,elev,area,stats,run,simulate,mohoMax,bouguer,PRESETS,veff,runTests};
/*CORE-END*/
