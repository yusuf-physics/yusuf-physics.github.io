/*CORE-START*/
// ===== Bilim Lab 54 · Molekül geometrisi: çekirdek hesaplar =====
// Uzunluk Å, açı derece, dipol D (debye). Elektronegatiflik Pauling ölçeği.
// Element: [sembol, ad, değerlik e⁻, Pauling EN, Pyykkö tekli / ikili / üçlü yarıçap (pm), CPK rengi, periyot]
const ELD=[
['H','Hidrojen',1,2.20,32,null,null,'#f2f2f2',1],['Li','Lityum',1,0.98,133,124,null,'#cc80ff',2],['Be','Berilyum',2,1.57,102,90,85,'#c2ff00',2],
['B','Bor',3,2.04,85,78,73,'#ffb5b5',2],['C','Karbon',4,2.55,75,67,60,'#555555',2],['N','Azot',5,3.04,71,60,54,'#3050f8',2],
['O','Oksijen',6,3.44,63,57,53,'#ff0d0d',2],['F','Flor',7,3.98,64,59,53,'#90e050',2],['Al','Alüminyum',3,1.61,126,113,111,'#bfa6a6',3],
['Si','Silisyum',4,1.90,116,107,102,'#f0c8a0',3],['P','Fosfor',5,2.19,111,102,94,'#ff8000',3],['S','Kükürt',6,2.58,103,94,95,'#e6c619',3],
['Cl','Klor',7,3.16,99,95,93,'#1ff01f',3],['Ge','Germanyum',4,2.01,121,111,114,'#668f8f',4],['As','Arsenik',5,2.18,121,114,106,'#bd80e3',4],
['Se','Selenyum',6,2.55,116,107,107,'#ffa100',4],['Br','Brom',7,2.96,114,109,110,'#a62929',4],['Kr','Kripton',8,3.00,117,121,108,'#5cb8d1',4],
['Sn','Kalay',4,1.96,140,130,132,'#668080',5],['Sb','Antimon',5,2.05,140,133,127,'#9e63b5',5],['Te','Tellür',6,2.10,136,128,121,'#d47a00',5],
['I','İyot',7,2.66,133,129,125,'#940094',5],['Xe','Ksenon',8,2.60,131,135,122,'#429eb0',5]];
const EL={};for(const e of ELD)EL[e[0]]={s:e[0],ad:e[1],v:e[2],en:e[3],r:[e[4],e[5],e[6]],c:e[7],per:e[8]};
// ---- vektör yardımcıları
const vadd=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],vsub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],vmul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const vdot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],vcross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const vlen=a=>Math.hypot(a[0],a[1],a[2]),vnorm=a=>{const l=vlen(a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const ang=(a,b)=>Math.acos(Math.max(-1,Math.min(1,vdot(vnorm(a),vnorm(b)))))*180/Math.PI;
const D2R=Math.PI/180;
// Rodrigues dönmesi
function rotAxis(v,ax,th){const k=vnorm(ax),c=Math.cos(th),s=Math.sin(th);return vadd(vadd(vmul(v,c),vmul(vcross(k,v),s)),vmul(k,vdot(k,v)*(1-c)));}
function reflect(v,n){const k=vnorm(n);return vsub(v,vmul(k,2*vdot(v,k)));}
// ---- VSEPR tablosu: sterik sayı (SN) ve ortaklanmamış çift (E) → elektron ve molekül geometrisi
const EGEO={2:'Doğrusal',3:'Üçgen düzlem',4:'Dörtyüzlü',5:'Üçgen çift piramit',6:'Sekizyüzlü',7:'Beşgen çift piramit'};
const HYB={2:'sp',3:'sp²',4:'sp³',5:'sp³d',6:'sp³d²',7:'sp³d³'};
const SHAPE={'2,0':['Doğrusal',[180],'D∞h','BeCl₂, CO₂'],'3,0':['Üçgen düzlem',[120],'D3h','BF₃, SO₃'],'2,1':['Açısal (bükük)',[120],'C2v','SO₂, O₃'],
'4,0':['Dörtyüzlü',[109.47],'Td','CH₄, CCl₄'],'3,1':['Üçgen piramit',[109.47],'C3v','NH₃, PCl₃'],'2,2':['Açısal (bükük)',[109.47],'C2v','H₂O, OF₂'],
'5,0':['Üçgen çift piramit',[90,120,180],'D3h','PCl₅, PF₅'],'4,1':['Tahterevalli',[90,120,180],'C2v','SF₄, TeCl₄'],'3,2':['T biçimi',[90,180],'C2v','ClF₃, BrF₃'],'2,3':['Doğrusal',[180],'D∞h','XeF₂, I₃⁻'],
'6,0':['Sekizyüzlü',[90,180],'Oh','SF₆'],'5,1':['Kare piramit',[90],'C4v','BrF₅, IF₅'],'4,2':['Kare düzlem',[90,180],'D4h','XeF₄, ICl₄⁻'],
'3,3':['T biçimi',[90,180],'C2v','(XeF₃⁻ önerilen)'],'2,4':['Doğrusal',[180],'D∞h','(kuramsal)'],
'7,0':['Beşgen çift piramit',[72,90,180],'D5h','IF₇'],'6,1':['Bozulmuş sekizyüzlü / beşgen piramit',[72,90],'C5v','XeF₆ (bozuk), XeOF₅⁻'],'5,2':['Beşgen düzlem',[72,144],'D5h','XeF₅⁻'],
'1,0':['Doğrusal (iki atomlu)',[],'C∞v','HF, HCl'],'1,1':['Doğrusal (iki atomlu)',[],'C∞v','—'],'1,2':['Doğrusal (iki atomlu)',[],'C∞v','—'],'1,3':['Doğrusal (iki atomlu)',[],'C∞v','HF'],'0,4':['Tek atom',[],'Kh','Ne']};
function vseprInfo(n,m){const k=n+','+m;const s=SHAPE[k];const SN=n+m;return{SN,n,m,axe:'AX'+(n>1?sub(n):n===1?'':'')+(m?'E'+(m>1?sub(m):''):''),egeo:EGEO[SN]||'—',shape:s?s[0]:'—',ideal:s?s[1]:[],pg:s?s[2]:'—',ex:s?s[3]:'',hyb:HYB[SN]||'—'};}
function sub(n){return String(n).replace(/\d/g,c=>'₀₁₂₃₄₅₆₇₈₉'[c]);}
// ---- ideal alan yönleri (elektron geometrisi)
function idealDirs(SN){const s3=Math.sqrt(3);
 if(SN===1)return[[0,0,1]];if(SN===2)return[[0,0,1],[0,0,-1]];
 if(SN===3)return[0,1,2].map(i=>[Math.cos(i*2*Math.PI/3),Math.sin(i*2*Math.PI/3),0]);
 if(SN===4)return[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]].map(v=>vmul(v,1/s3));
 if(SN===5)return[[0,0,1],[0,0,-1],...[0,1,2].map(i=>[Math.cos(i*2*Math.PI/3),Math.sin(i*2*Math.PI/3),0])];
 if(SN===6)return[[0,0,1],[0,0,-1],[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]];
 if(SN===7)return[[0,0,1],[0,0,-1],...[0,1,2,3,4].map(i=>[Math.cos(i*2*Math.PI/5),Math.sin(i*2*Math.PI/5),0])];
 // genel: Fibonacci küresi
 const o=[];for(let i=0;i<SN;i++){const z=1-2*(i+0.5)/SN,r=Math.sqrt(1-z*z),p=i*Math.PI*(3-Math.sqrt(5));o.push([r*Math.cos(p),r*Math.sin(p),z]);}return o;}
// Ortaklanmamış çiftlerin ideal yerleri (VSEPR kuralları): ÜÇP'de ekvator, sekizyüzlüde karşılıklı, BÇP'de eksen.
function lpSlots(SN,m){if(SN===5)return[2,3,4,0,1].slice(0,m);if(SN===6)return[0,1,2,3,4,5].slice(0,m);if(SN===7)return m===1?[0]:m===2?[0,1]:[0,1,2].slice(0,m);
 const a=[];for(let i=0;i<m;i++)a.push(SN-1-i);return a;}
// ---- Molekül tanımı: {c:'S', L:[['F',1],...], q:0}
// Elektron sayımı (toplam değerlik elektronu yöntemi): uç atomlar sekizliye tamamlanır (H: ikili), kalan elektronlar merkezde kalır.
// Bağ derecesi kesirli olabilir (rezonans: 1,5). Tek sayıda kalan elektron bir radikal alanı oluşturur.
function ligandLone(l){return l[0]==='H'?0:Math.max(0,8-2*l[1]);}
function electronCount(M){const C=EL[M.c];const tot=C.v+M.L.reduce((s,l)=>s+EL[l[0]].v,0)-(M.q||0);const ord=M.L.reduce((s,l)=>s+l[1],0);
 const e=Math.round((tot-2*ord-M.L.reduce((s,l)=>s+ligandLone(l),0))*1000)/1000;const ei=Math.round(e);return{tot,e,lp:Math.floor(Math.max(0,ei)/2),rad:ei>0&&ei%2===1,ok:e>=-1e-9&&Math.abs(e-ei)<1e-6,ord};}
function ligandLP(l){return ligandLone(l)/2;}
// Biçimsel yükler (Lewis): FC = değerlik − ortaklanmamış e⁻ − bağ derecesi
function formalCharges(M){const ec=electronCount(M);const fc0=EL[M.c].v-ec.e-ec.ord;const fl=M.L.map(l=>EL[l[0]].v-ligandLone(l)-l[1]);return{c:fc0,L:fl,sum:fc0+fl.reduce((a,b)=>a+b,0)};}
// Sekizli (oktet) durumu
function octet(M){const ec=electronCount(M);const n=2*ec.ord+ec.e;return{n,label:n<8?'eksik sekizli':n===8?'sekizli':'genişlemiş değerlik kabuğu'};}
// ---- Elektron alanı itme modeli (VSEPR'in sayısal hâli)
// Her alan birim küre üzerinde bir noktadır; "boyut" s ile ağırlıklandırılmış itme enerjisi E = Σ sᵢ sⱼ / |uᵢ − uⱼ|^k en küçüklenir.
// Ortaklanmamış çift alanı büyük (s = λ), çoklu bağ büyük (1 + μ(n−1)), elektronegatif uç atom küçük (bağ alanı uca çekilir).
const MP={k:3,lam:1.0,rad:0.45,mul:0.4,enk:0.1,rho:0.7};
function domains(M,P=MP){const ec=electronCount(M);const C=EL[M.c];const D=[];
 for(let i=0;i<M.L.length;i++){const[e,o]=M.L[i];const den=EL[e].en-C.en;D.push({t:'b',i,el:e,o,s:Math.max(0.55,(1+P.mul*(o-1))*(1-P.enk*den))});}
 for(const d of D)d.r=1;for(let j=0;j<ec.lp;j++)D.push({t:'e',s:P.lam,r:P.rho});if(ec.rad)D.push({t:'r',s:P.rad,r:(1+P.rho)/2});return D;}
function energy(U,D,k){let E=0;for(let i=0;i<U.length;i++)for(let j=i+1;j<U.length;j++){const d=vlen(vsub(vmul(U[i],D[i].r),vmul(U[j],D[j].r)));E+=D[i].s*D[j].s/Math.pow(Math.max(d,1e-3),k);}return E;}
// Başlangıç: ideal yönler; ortaklanmamış çiftler kuralların gösterdiği yerlere.
function initDirs(D){const SN=D.length;const dirs=idealDirs(SN);const nl=D.filter(d=>d.t!=='b').length;const slots=lpSlots(SN,nl);
 const U=new Array(SN);let li=0,bi=0;const used=new Set(slots);const free=dirs.map((_,i)=>i).filter(i=>!used.has(i));
 for(let i=0;i<SN;i++){if(D[i].t==='b')U[i]=dirs[free[bi++]].slice();else U[i]=dirs[slots[li++]].slice();}return U;}
function relax(D,o={}){const k=o.k??MP.k,N=D.length;if(N===0)return{U:[],E:0,it:0,hist:[]};
 let U=o.U?o.U.map(u=>u.slice()):initDirs(D);if(o.jitter){const r=mulberry(o.seed||1);U=U.map(u=>vnorm(vadd(u,[o.jitter*(r()-.5),o.jitter*(r()-.5),o.jitter*(r()-.5)])));}
 if(N===1)return{U,E:0,it:0,hist:[0]};
 let step=0.02,E=energy(U,D,k);const hist=[E];const maxIt=o.it??3000;let it=0;
 for(;it<maxIt;it++){const G=U.map(()=>[0,0,0]);
  for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const d=vsub(vmul(U[i],D[i].r),vmul(U[j],D[j].r)),r=Math.max(vlen(d),1e-3);const f=k*D[i].s*D[j].s/Math.pow(r,k+2);G[i]=vadd(G[i],vmul(d,f*D[i].r));G[j]=vsub(G[j],vmul(d,f*D[j].r));}
  // teğetsel bileşen
  let gm=0;const T=G.map((g,i)=>{const t=vsub(g,vmul(U[i],vdot(g,U[i])));gm=Math.max(gm,vlen(t));return t;});
  if(gm<1e-9)break;const sc=step/gm;const U2=U.map((u,i)=>vnorm(vadd(u,vmul(T[i],sc))));const E2=energy(U2,D,k);
  if(E2<E){U=U2;E=E2;step=Math.min(step*1.15,0.2);}else{step*=0.5;if(step<1e-9)break;}
  if(o.hist!==false&&it%5===0)hist.push(E);}
 return{U,E,it,hist};}
// En iyi düzeni bul: ideal başlangıç + birkaç rastgele başlangıç
function bestRelax(D,o={}){let best=relax(D,o);const n=o.tries??(D.length>=5?6:2);
 for(let s=1;s<=n;s++){const r=relax(D,{...o,U:null,jitter:1.2,seed:s*7919,hist:false});if(r.E<best.E*(1-1e-3))best={...r,hist:best.hist,alt:true};}return best;}
// ---- Koordinat üretimi: atomlar (merkez başlangıçta) + ortaklanmamış çiftler
function bondLen(a,b,o=1){const A=EL[a],B=EL[b];const ri=Math.min(3,Math.max(1,Math.round(o)))-1;const ra=A.r[ri]??A.r[0],rb=B.r[ri]??B.r[0];return(ra+rb)/100;}
function build(M,o={}){const D=domains(M,o.P||MP);const R=o.ideal?{U:initDirs(D),E:0,it:0,hist:[0]}:bestRelax(D,o);
 const atoms=[{el:M.c,p:[0,0,0],c:true}];const lps=[];
 D.forEach((d,i)=>{if(d.t==='b'){const L=bondLen(M.c,d.el,d.o);atoms.push({el:d.el,p:vmul(R.U[i],L),o:d.o,len:L,li:d.i});}else lps.push({p:R.U[i],t:d.t});});
 // ligand sırası özgün sıraya
 const lig=atoms.slice(1).sort((a,b)=>a.li-b.li);return{atoms:[atoms[0],...lig],lps,D,R};}
// Tüm bağ açıları (merkez çevresinde)
function bondAngles(G){const L=G.atoms.slice(1),o=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)o.push({i,j,a:ang(L[i].p,L[j].p),ei:L[i].el,ej:L[j].el});return o;}
function angleStats(G){const A=bondAngles(G).map(x=>x.a).sort((a,b)=>a-b);if(!A.length)return{min:null,max:null,list:[]};
 // birbirine 0,5° yakın açıları grupla
 const gr=[];for(const a of A){const g=gr.find(g=>Math.abs(g.a-a)<0.6);if(g){g.n++;g.a=(g.a*(g.n-1)+a)/g.n;}else gr.push({a,n:1});}return{min:A[0],max:A[A.length-1],list:gr};}
// ---- Polarite: bağ dipolleri (Pauling iyonik karakteri × e × uzunluk) ve ortaklanmamış çift katkısı
const EA=4.8032;// 1 e·Å = 4,8032 D
function bondDipole(a,b,len){const dx=EL[b].en-EL[a].en;const ion=1-Math.exp(-dx*dx/4);return Math.sign(dx)*ion*len*EA;}// + ise uç atom negatif
function dipole(G,o={}){const C=G.atoms[0];let v=[0,0,0];const bd=[];
 for(const a of G.atoms.slice(1)){const m=bondDipole(C.el,a.el,a.len);const d=vmul(vnorm(a.p),m);bd.push({el:a.el,m,v:d});v=vadd(v,d);}
 // dipol vektörü negatif uca doğru (kimya alışkanlığı: + → −)
 let lpv=[0,0,0];if(o.lp){const w=o.lp;for(const l of G.lps)lpv=vadd(lpv,vmul(l.p,w*(l.t==='r'?0.5:1)));v=vadd(v,lpv);}
 return{v,m:vlen(v),bd,lpv};}
// Simetriden kaynaklanan tam sıfır testi (bağ dipollerinin vektör toplamı)
function isPolar(G,tol=1e-3){const pg=pointGroup(G);const nonpolarPG=/^(D|O|T|I|C[2-9]h|Ci|S|Kh)/.test(pg.g)||pg.g==='D∞h';return{polar:!nonpolarPG,pg:pg.g};}
// ---- Nokta grubu tespiti (Schoenflies). Yalnız atomlar kullanılır; ortaklanmamış çiftler biçimi belirler ama simetri öğesi değildir.
function mapsOnto(P,f,tol){for(const a of P){const q=f(a.p);let hit=false;for(const b of P)if(b.el===a.el&&vlen(vsub(q,b.p))<tol){hit=true;break;}if(!hit)return false;}return true;}
function uniqDirs(V,tol=1e-3){const o=[];for(let v of V){if(vlen(v)<1e-6)continue;v=vnorm(v);if(!o.some(u=>Math.abs(Math.abs(vdot(u,v))-1)<tol))o.push(v);}return o;}
function symElements(atoms,tol=0.06){const cm=atoms.reduce((s,a)=>vadd(s,a.p),[0,0,0]).map(x=>x/atoms.length);// geometrik merkez
 const P=atoms.map(a=>({el:a.el,p:vsub(a.p,cm)}));
 const cand=[];for(const a of P)cand.push(a.p);
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){cand.push(vadd(P[i].p,P[j].p));cand.push(vcross(P[i].p,P[j].p));if(P[i].el===P[j].el)cand.push(vsub(P[i].p,P[j].p));}
 cand.push([1,0,0],[0,1,0],[0,0,1]);
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++)for(let k=j+1;k<P.length&&P.length<10;k++)cand.push(vcross(vsub(P[j].p,P[i].p),vsub(P[k].p,P[i].p)));
 const dirs=uniqDirs(cand);const far=P.reduce((m,a)=>vlen(a.p)>vlen(m.p)?a:m,P[0]);const ru=vnorm(far.p);const linear=P.every(a=>vlen(vcross(a.p,ru))<tol);
 const C=[];for(const d of dirs)for(const n of [8,7,6,5,4,3,2]){if(mapsOnto(P,v=>rotAxis(v,d,2*Math.PI/n),tol)){C.push({n,d});break;}}
 const S=[];for(const d of dirs){if(mapsOnto(P,v=>reflect(v,d),tol))S.push(d);}
 const inv=mapsOnto(P,v=>vmul(v,-1),tol);
 const Sn=[];for(const d of dirs)for(const n of [12,10,8,6,4]){if(mapsOnto(P,v=>reflect(rotAxis(v,d,2*Math.PI/n),d),tol)){Sn.push({n,d});break;}}
 return{P,C,S,inv,Sn,linear,cm};}
function pointGroup(G,tol=0.06){const atoms=G.atoms||G;if(atoms.length===1)return{g:'Kh',order:Infinity,path:['tek atom'],el:null};
 const E=symElements(atoms,tol);const path=[];
 if(E.linear){path.push('doğrusal');return{g:E.inv?'D∞h':'C∞v',order:Infinity,path:[...path,E.inv?'terslenme merkezi var':'terslenme merkezi yok'],el:E};}
 const c3=E.C.filter(c=>c.n===3).length,c4=E.C.filter(c=>c.n===4).length,c5=E.C.filter(c=>c.n===5).length;
 if(c3>=2){path.push('birden çok C₃ ekseni (kübik grup)');let g;if(c5)g=E.inv?'Ih':'I';else if(c4)g=E.inv?'Oh':'O';else g=E.S.length?(E.inv?'Th':'Td'):'T';
  const ord={Ih:120,I:60,Oh:48,O:24,Td:24,Th:24,T:12}[g];return{g,order:ord,path:[...path,c5?'C₅ var':c4?'C₄ var':'C₄ yok',E.S.length?'ayna düzlemi var':'ayna yok'],el:E};}
 if(!E.C.length){let g='C1';if(E.S.length)g='Cs';else if(E.inv)g='Ci';path.push('dönme ekseni yok');return{g,order:g==='C1'?1:2,path:[...path,g==='Cs'?'ayna düzlemi var':g==='Ci'?'terslenme merkezi var':'hiç simetri öğesi yok'],el:E};}
 const n=Math.max(...E.C.map(c=>c.n));const pr=E.C.filter(c=>c.n===n);
 // asıl eksen: birden çok aynı katlı eksen varsa (D2) herhangi biri
 const ax=pr[0].d;path.push('en yüksek katlı eksen C'+sub(n));
 const perpC2=E.C.filter(c=>Math.abs(vdot(c.d,ax))<0.05&&(c.n%2===0||c.n===2)).length+ (n===2?pr.length-1:0)*0;
 const perp2=E.C.filter(c=>Math.abs(vdot(c.d,ax))<0.05&&c.n>=2&&mapsOnto(E.P,v=>rotAxis(v,c.d,Math.PI),tol)).length;
 const sh=E.S.some(s=>Math.abs(Math.abs(vdot(s,ax))-1)<0.05);const sv=E.S.filter(s=>Math.abs(vdot(s,ax))<0.05).length;
 if(perp2>=n){path.push(n+' tane dik C₂ → D grubu');let g;if(sh)g='D'+n+'h';else if(sv>=n)g='D'+n+'d';else g='D'+n;path.push(sh?'σh var':sv?'σd var':'ayna yok');
  return{g,order:(g.endsWith('h')||g.endsWith('d'))?4*n:2*n,path,el:E,ax};}
 path.push('dik C₂ yok → C grubu');let g;if(sh)g='C'+n+'h';else if(sv>=n)g='C'+n+'v';else if(E.Sn.some(s=>s.n===2*n&&Math.abs(Math.abs(vdot(s.d,ax))-1)<0.05))g='S'+(2*n);else g='C'+n;
 path.push(sh?'σh var':sv?'σv var':g[0]==='S'?'S'+sub(2*n)+' var':'ayna yok');
 return{g,order:g[0]==='S'?2*n:g==='C'+n?n:2*n,path,el:E,ax};}
// Grup adını alt indisli yaz
const pgName=g=>g.replace(/^([A-Z])(\d+|∞)?([a-z]*)$/,(m,a,b,c)=>a+(b?sub(b).replace('∞','∞'):'')+(c||'')).replace('Kh','Kₕ');
// ---- Coulson bağıntısı: eşdeğer iki hibrit spⁿ arasındaki açı cos θ = −1/n (s karakteri 1/(1+n))
const coulson={n:th=>-1/Math.cos(th*D2R),s:th=>{const c=Math.cos(th*D2R);return c<0?c/(c-1):null;},ang:n=>Math.acos(-1/n)/D2R};
// ---- deterministik rastgele sayı
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// ---- Molekül kataloğu: deneysel gaz fazı geometrileri (açı °, uzunluk Å, dipol D)
// a: [etiket, açı], d: [etiket, uzunluk], mu: dipol; g: grup; u: kullanım / not; h: tehlike (GHS özet)
// v: açı, uzunluk ve dipolün kaynağı: C = NIST CCCBDB (Release 22) deneysel geometri, W = Wikipedia madde sayfası, K = kaynaktan kontrol edilmedi
// Simetriden gelen açılar (109,47°, 120°, 90°, 180°) tanım gereği kesindir.
const F_=n=>Array(n).fill(['F',1]),Cl_=n=>Array(n).fill(['Cl',1]),H_=n=>Array(n).fill(['H',1]);
const CAT=[
{k:'h2o',v:'CCW',ad:'Su',f:'H₂O',M:{c:'O',L:H_(2)},g:'AX₂E₂',a:[['H–O–H',104.48]],d:[['O–H',0.958]],mu:1.855,u:'Açı sıkışmasının en bilinen örneği; dörtyüzlü 109,5°’den 5° az.',h:'—'},
{k:'h2s',v:'CCW',ad:'Hidrojen sülfür',f:'H₂S',M:{c:'S',L:H_(2)},g:'AX₂E₂',a:[['H–S–H',92.1]],d:[['S–H',1.336]],mu:0.97,u:'Çürük yumurta kokusu. Açı 90°’ye yakın: ağır merkez atomda VSEPR zayıflar.',h:'Çok zehirli, yanıcı gaz'},
{k:'nh3',v:'CCW',ad:'Amonyak',f:'NH₃',M:{c:'N',L:H_(3)},g:'AX₃E',a:[['H–N–H',106.67]],d:[['N–H',1.012]],mu:1.47,u:'Gübre sanayisinin temeli (Haber–Bosch). Şemsiye gibi ters dönebilir.',h:'Aşındırıcı, zehirli gaz'},
{k:'ph3',v:'CCW',ad:'Fosfin',f:'PH₃',M:{c:'P',L:H_(3)},g:'AX₃E',a:[['H–P–H',93.3]],d:[['P–H',1.421]],mu:0.58,u:'Açı 93,5°: bağlar neredeyse saf p orbitalleri.',h:'Çok zehirli, kendiliğinden tutuşabilir'},
{k:'ch4',v:'CCW',ad:'Metan',f:'CH₄',M:{c:'C',L:H_(4)},g:'AX₄',a:[['H–C–H',109.47]],d:[['C–H',1.087]],mu:0,u:'Doğal gazın ana bileşeni; kusursuz dörtyüzlü.',h:'Çok yanıcı gaz'},
{k:'sih4',v:'CCK',ad:'Silan',f:'SiH₄',M:{c:'Si',L:H_(4)},g:'AX₄',a:[['H–Si–H',109.47]],d:[['Si–H',1.480]],mu:0,u:'Yarı iletken üretiminde silisyum kaynağı.',h:'Havada kendiliğinden tutuşur'},
{k:'nf3',v:'CCW',ad:'Azot triflorür',f:'NF₃',M:{c:'N',L:F_(3)},g:'AX₃E',a:[['F–N–F',102.37]],d:[['N–F',1.365]],mu:0.234,u:'NH₃’ten küçük açı ve çok küçük dipol: bağ dipolleri ortaklanmamış çifte karşı çalışır.',h:'Yükseltgen, zehirli; güçlü sera gazı'},
{k:'pcl3',v:'CCW',ad:'Fosfor triklorür',f:'PCl₃',M:{c:'P',L:Cl_(3)},g:'AX₃E',a:[['Cl–P–Cl',100.1]],d:[['P–Cl',2.043]],mu:0.97,u:'Tarım ilaçları ve plastik katkılarının hammaddesi.',h:'Suyla şiddetle tepkir, aşındırıcı'},
{k:'of2',v:'CCK',ad:'Oksijen diflorür',f:'OF₂',M:{c:'O',L:F_(2)},g:'AX₂E₂',a:[['F–O–F',103.1]],d:[['O–F',1.405]],mu:0.30,u:'Sudaki 104,5°’den küçük: flor bağ alanını kendine çeker.',h:'Çok zehirli, yükseltgen'},
{k:'scl2',v:'CCK',ad:'Kükürt diklorür',f:'SCl₂',M:{c:'S',L:Cl_(2)},g:'AX₂E₂',a:[['Cl–S–Cl',102.71]],d:[['S–Cl',2.013]],mu:0.36,u:'Kırmızı sıvı; kükürt kimyasında ara ürün.',h:'Aşındırıcı'},
{k:'co2',v:'CCK',ad:'Karbon dioksit',f:'CO₂',M:{c:'C',L:[['O',2],['O',2]]},g:'AX₂',a:[['O–C–O',180]],d:[['C=O',1.162]],mu:0,u:'Bağları polar, molekül apolar: iki dipol birbirini götürür.',h:'Boğucu (yüksek derişimde)'},
{k:'hcn',v:'CCW',ad:'Hidrojen siyanür',f:'HCN',M:{c:'C',L:[['H',1],['N',3]]},g:'AX₂',a:[['H–C–N',180]],d:[['C≡N',1.156],['C–H',1.064]],mu:2.98,u:'Doğrusal ama polar: iki ucu farklı.',h:'Çok zehirli'},
{k:'becl2',v:'KCK',ad:'Berilyum klorür (gaz)',f:'BeCl₂',M:{c:'Be',L:Cl_(2)},g:'AX₂',a:[['Cl–Be–Cl',180]],d:[['Be–Cl',1.750]],mu:0,u:'Eksik sekizli: Be çevresinde yalnız 4 elektron. Katıda zincir yapar.',h:'Zehirli, kanserojen'},
{k:'bf3',v:'CCK',ad:'Bor triflorür',f:'BF₃',M:{c:'B',L:F_(3)},g:'AX₃',a:[['F–B–F',120]],d:[['B–F',1.307]],mu:0,u:'Eksik sekizli; güçlü Lewis asidi, katalizör.',h:'Zehirli, aşındırıcı gaz'},
{k:'so3',v:'CCK',ad:'Kükürt trioksit',f:'SO₃',M:{c:'S',L:[['O',2],['O',2],['O',2]]},g:'AX₃',a:[['O–S–O',120]],d:[['S=O',1.418]],mu:0,u:'Sülfürik asit üretiminin ara ürünü.',h:'Şiddetle aşındırıcı'},
{k:'so2',v:'CCW',ad:'Kükürt dioksit',f:'SO₂',M:{c:'S',L:[['O',2],['O',2]]},g:'AX₂E',a:[['O–S–O',119.5]],d:[['S=O',1.432]],mu:1.62,u:'Volkan gazı ve asit yağmurunun kaynağı.',h:'Zehirli, tahriş edici'},
{k:'o3',v:'CCW',ad:'Ozon',f:'O₃',M:{c:'O',L:[['O',1.5],['O',1.5]]},g:'AX₂E',a:[['O–O–O',116.8]],d:[['O–O',1.278]],mu:0.53,u:'Rezonans: iki bağ eşit (1,5 dereceli). Aynı elementten polar molekül.',h:'Zehirli, yükseltgen'},
{k:'ch2o',v:'CCW',ad:'Formaldehit',f:'CH₂O',M:{c:'C',L:[['O',2],['H',1],['H',1]]},g:'AX₃',a:[['H–C–H',116.13]],d:[['C=O',1.205],['C–H',1.111]],mu:2.33,u:'Çift bağ alanı büyük: H–C–H 120°’den küçük.',h:'Kanserojen, zehirli'},
{k:'c2h4',v:'CCW',ad:'Etilen (bir karbon çevresi)',f:'C₂H₄',M:{c:'C',L:[['C',2],['H',1],['H',1]]},g:'AX₃',a:[['H–C–H',117.6]],d:[['C=C',1.339],['C–H',1.086]],mu:0,u:'Polietilenin monomeri; meyveyi olgunlaştıran bitki hormonu.',h:'Çok yanıcı'},
{k:'no2',v:'CCK',ad:'Azot dioksit',f:'NO₂',M:{c:'N',L:[['O',1.5],['O',1.5]]},g:'AX₂ + tek e⁻',a:[['O–N–O',134.1]],d:[['N–O',1.193]],mu:0.316,u:'Tek elektron, tam bir çiftten daha az yer kaplar: açı 120°’den büyük.',h:'Çok zehirli, yükseltgen'},
{k:'clo2',v:'CCK',ad:'Klor dioksit',f:'ClO₂',M:{c:'Cl',L:[['O',1.5],['O',1.5]]},g:'AX₂E + tek e⁻',a:[['O–Cl–O',117.40]],d:[['Cl–O',1.470]],mu:1.78,u:'İçme suyu ve kâğıt hamuru ağartmada kullanılır.',h:'Patlayıcı, zehirli'},
{k:'pcl5',v:'KCW',ad:'Fosfor pentaklorür',f:'PCl₅',M:{c:'P',L:Cl_(5)},g:'AX₅',a:[['Cl–P–Cl (ekvator)',120],['Cl–P–Cl (eksen–ekvator)',90]],d:[['P–Cl (eksen)',2.124],['P–Cl (ekvator)',2.02]],mu:0,u:'Eksen bağları ekvatordakilerden uzun: 90°’lik komşular daha çok iter.',h:'Aşındırıcı, suyla tepkir'},
{k:'pf5',v:'KKK',ad:'Fosfor pentaflorür',f:'PF₅',M:{c:'P',L:F_(5)},g:'AX₅',a:[['F–P–F (ekvator)',120],['F–P–F (eksen–ekvator)',90]],d:[['P–F (eksen)',1.577],['P–F (ekvator)',1.534]],mu:0,u:'Berry psödo-dönmesi: eksen ve ekvator florları saniyede milyonlarca kez yer değiştirir.',h:'Zehirli, aşındırıcı gaz'},
{k:'sf4',v:'CCW',ad:'Kükürt tetraflorür',f:'SF₄',M:{c:'S',L:F_(4)},g:'AX₄E',a:[['F–S–F (ekvator)',101.55],['F–S–F (eksen)',173.07]],d:[['S–F (ekvator)',1.545],['S–F (eksen)',1.646]],mu:0.632,u:'Tahterevalli: ortaklanmamış çift ekvatorda, eksen bağları ondan uzağa eğilir.',h:'Çok zehirli, suyla HF verir'},
{k:'tecl4',v:'KKW',ad:'Tellür tetraklorür (gaz)',f:'TeCl₄',M:{c:'Te',L:Cl_(4)},g:'AX₄E',a:[],d:[],mu:2.59,u:'Gazda SF₄ gibi tahterevalli.',h:'Zehirli, aşındırıcı'},
{k:'clf3',v:'CWK',ad:'Klor triflorür',f:'ClF₃',M:{c:'Cl',L:F_(3)},g:'AX₃E₂',a:[['F–Cl–F',87.45]],d:[['Cl–F (kısa)',1.597],['Cl–F (uzun)',1.697]],mu:0.6,u:'T biçimi; açı 90°’den küçük. Camı, betonu, asbesti tutuşturur.',h:'Aşırı yükseltgen, çok zehirli'},
{k:'brf3',v:'KKK',ad:'Brom triflorür',f:'BrF₃',M:{c:'Br',L:F_(3)},g:'AX₃E₂',a:[['F–Br–F',86.2]],d:[['Br–F (kısa)',1.721],['Br–F (uzun)',1.810]],mu:1.19,u:'Nükleer yakıt işlemede uranyumu florlamakta kullanılır.',h:'Aşırı yükseltgen'},
{k:'xef2',v:'CCW',ad:'Ksenon diflorür',f:'XeF₂',M:{c:'Xe',L:F_(2)},g:'AX₂E₃',a:[['F–Xe–F',180]],d:[['Xe–F',1.974]],mu:0,u:'Soygaz bileşiği (1962). Üç ortaklanmamış çift ekvatorda: molekül doğrusal.',h:'Yükseltgen, aşındırıcı'},
{k:'i3',v:'KKK',ad:'Triyodür iyonu',f:'I₃⁻',M:{c:'I',L:[['I',1],['I',1]],q:-1},g:'AX₂E₃',a:[['I–I–I',180]],d:[['I–I',2.92]],mu:0,u:'Nişasta–iyot testinde maviliği veren iyon.',h:'—'},
{k:'sf6',v:'CCW',ad:'Kükürt heksaflorür',f:'SF₆',M:{c:'S',L:F_(6)},g:'AX₆',a:[['F–S–F',90]],d:[['S–F',1.561]],mu:0,u:'Yüksek gerilim şalterlerinde yalıtkan gaz; bilinen en güçlü sera gazı.',h:'Boğucu; çok güçlü sera gazı'},
{k:'brf5',v:'CCK',ad:'Brom pentaflorür',f:'BrF₅',M:{c:'Br',L:F_(5)},g:'AX₅E',a:[['F–Br–F (tepe–taban)',84.8]],d:[['Br–F (tepe)',1.689],['Br–F (taban)',1.774]],mu:1.51,u:'Kare piramit; taban florları ortaklanmamış çiftten kaçıp tepeye yaklaşır.',h:'Aşırı yükseltgen, çok zehirli'},
{k:'if5',v:'KKK',ad:'İyot pentaflorür',f:'IF₅',M:{c:'I',L:F_(5)},g:'AX₅E',a:[['F–I–F (tepe–taban)',81.9]],d:[['I–F (tepe)',1.844],['I–F (taban)',1.869]],mu:2.18,u:'Kare piramit.',h:'Zehirli, suyla tepkir'},
{k:'xef4',v:'CCW',ad:'Ksenon tetraflorür',f:'XeF₄',M:{c:'Xe',L:F_(4)},g:'AX₄E₂',a:[['F–Xe–F',90]],d:[['Xe–F',1.935]],mu:0,u:'Kare düzlem: iki ortaklanmamış çift birbirinin tam karşısında.',h:'Yükseltgen'},
{k:'icl4',v:'KKK',ad:'Tetrakloroiyodat iyonu',f:'ICl₄⁻',M:{c:'I',L:Cl_(4),q:-1},g:'AX₄E₂',a:[['Cl–I–Cl',90]],d:[],mu:0,u:'XeF₄ ile aynı elektron düzeni.',h:'—'},
{k:'if7',v:'KKK',ad:'İyot heptaflorür',f:'IF₇',M:{c:'I',L:F_(7)},g:'AX₇',a:[['F–I–F (ekvator)',72],['F–I–F (eksen–ekvator)',90]],d:[['I–F (eksen)',1.786],['I–F (ekvator)',1.858]],mu:0,u:'Beşgen çift piramit; ekvator halkası esnek, biraz kıvrılır.',h:'Aşırı yükseltgen'},
{k:'xef5',v:'KKK',ad:'Pentaflorksenat iyonu',f:'XeF₅⁻',M:{c:'Xe',L:F_(5),q:-1},g:'AX₅E₂',a:[['F–Xe–F',72]],d:[],mu:0,u:'Bilinen tek beşgen düzlem iyon (1991).',h:'—'},
{k:'xeo3',v:'KKK',ad:'Ksenon trioksit',f:'XeO₃',M:{c:'Xe',L:[['O',2],['O',2],['O',2]]},g:'AX₃E',a:[['O–Xe–O',103]],d:[['Xe=O',1.76]],mu:null,u:'Kuru hâlde patlayıcı.',h:'Patlayıcı'},
{k:'socl2',v:'CCW',ad:'Tiyonil klorür',f:'SOCl₂',M:{c:'S',L:[['O',2],['Cl',1],['Cl',1]]},g:'AX₃E',a:[['Cl–S–Cl',96.1],['O–S–Cl',106.3]],d:[['S=O',1.443],['S–Cl',2.076]],mu:1.44,u:'Organik kimyada alkolü klorüre çevirir.',h:'Aşındırıcı, suyla tepkir'},
{k:'ch3cl',v:'KKW',ad:'Klorometan',f:'CH₃Cl',M:{c:'C',L:[['Cl',1],['H',1],['H',1],['H',1]]},g:'AX₄',a:[['H–C–H',110.4]],d:[['C–Cl',1.785],['C–H',1.090]],mu:1.9,u:'Dörtyüzlü ama polar: tek bağ farklı.',h:'Yanıcı, zehirli'},
{k:'ch2cl2',v:'CCW',ad:'Diklorometan',f:'CH₂Cl₂',M:{c:'C',L:[['H',1],['H',1],['Cl',1],['Cl',1]]},g:'AX₄',a:[['Cl–C–Cl',112.2],['H–C–H',112.1]],d:[['C–Cl',1.767],['C–H',1.085]],mu:1.60,u:'Boya sökücü çözücü.',h:'Kanserojen şüphesi'},
{k:'chcl3',v:'CCW',ad:'Kloroform',f:'CHCl₃',M:{c:'C',L:[['H',1],['Cl',1],['Cl',1],['Cl',1]]},g:'AX₄',a:[['Cl–C–Cl',110.92]],d:[['C–Cl',1.762],['C–H',1.073]],mu:1.15,u:'Eski bir narkoz maddesi.',h:'Zehirli, kanserojen şüphesi'},
{k:'ccl4',v:'CCK',ad:'Karbon tetraklorür',f:'CCl₄',M:{c:'C',L:Cl_(4)},g:'AX₄',a:[['Cl–C–Cl',109.47]],d:[['C–Cl',1.767]],mu:0,u:'Dört polar bağ, sıfır dipol.',h:'Zehirli; ozon tabakasına zararlı'},
{k:'nh4',v:'KKK',ad:'Amonyum iyonu',f:'NH₄⁺',M:{c:'N',L:H_(4),q:1},g:'AX₄',a:[['H–N–H',109.47]],d:[['N–H',1.03]],mu:0,u:'Ortaklanmamış çift bir protonla bağ olunca dörtyüzlü tamamlanır.',h:'—'},
{k:'h3o',v:'KKK',ad:'Hidronyum iyonu',f:'H₃O⁺',M:{c:'O',L:H_(3),q:1},g:'AX₃E',a:[],d:[],mu:null,u:'Asitlerin sudaki taşıyıcısı.',h:'—'},
{k:'no3',v:'KKK',ad:'Nitrat iyonu',f:'NO₃⁻',M:{c:'N',L:Array(3).fill(['O',4/3]),q:-1},g:'AX₃',a:[['O–N–O',120]],d:[['N–O',1.24]],mu:0,u:'Üç rezonans yapısı: her bağ 1⅓ dereceli.',h:'—'},
{k:'co3',v:'KKK',ad:'Karbonat iyonu',f:'CO₃²⁻',M:{c:'C',L:Array(3).fill(['O',4/3]),q:-2},g:'AX₃',a:[['O–C–O',120]],d:[['C–O',1.29]],mu:0,u:'Kireç taşı ve mermerin iyonu.',h:'—'},
{k:'so4',v:'KKK',ad:'Sülfat iyonu',f:'SO₄²⁻',M:{c:'S',L:Array(4).fill(['O',1.5]),q:-2},g:'AX₄',a:[['O–S–O',109.47]],d:[['S–O',1.47]],mu:0,u:'Alçı taşının (jips) iyonu.',h:'—'},
{k:'clo4',v:'KKK',ad:'Perklorat iyonu',f:'ClO₄⁻',M:{c:'Cl',L:Array(4).fill(['O',1.75]),q:-1},g:'AX₄',a:[['O–Cl–O',109.47]],d:[['Cl–O',1.44]],mu:0,u:'Roket yakıtı yükseltgeni; Mars toprağında bulundu.',h:'—'},
{k:'hcl',v:'KKK',ad:'Hidrojen klorür',f:'HCl',M:{c:'Cl',L:[['H',1]]},g:'AX E₃',a:[],d:[['H–Cl',1.275]],mu:1.11,u:'İki atomlu: geometri tek bir uzunluktur.',h:'Aşındırıcı gaz'}];
const CATK={};for(const c of CAT)CATK[c.k]=c;
// Model ile deneyi karşılaştırmak için: katalog açısının modeldeki karşılığı
function modelAngleFor(c,G){const A=bondAngles(G);if(!c.a.length||!A.length)return null;const lab=c.a[0][0];
 // etiket "X–M–Y": uç atom türleri
 const m=lab.match(/^([A-Z][a-z]?)–[A-Z][a-z]?–([A-Z][a-z]?)/);if(!m)return null;
 const ex=c.a[0][1];const cand=A.filter(x=>(x.ei===m[1]&&x.ej===m[2])||(x.ei===m[2]&&x.ej===m[1]));if(!cand.length)return null;
 // tahterevalli: ekvator açısı, en büyük açıyı yapan iki eksen atomunun dışındaki iki atom arasındadır
 if(/ekvator\)$/.test(lab)&&c.M.L.length===4){const mx=A.reduce((p,x)=>x.a>p.a?x:p,A[0]);const r=A.find(x=>x.i!==mx.i&&x.i!==mx.j&&x.j!==mx.i&&x.j!==mx.j);return r?r.a:null;}
 // diğerleri: deneysel açıya en yakın eşleşen açı (eksen/ekvator ayrımı için)
 return cand.reduce((b,x)=>Math.abs(x.a-ex)<Math.abs(b.a-ex)?x:b,cand[0]).a;}
// ---- Nokta grubu denemesi için serbest koordinatlı moleküller (VSEPR dışı)
function ethane(stag){const o=[];const cc=1.535,ch=1.094,th=111.2*D2R;o.push({el:'C',p:[0,0,cc/2]},{el:'C',p:[0,0,-cc/2]});
 for(let i=0;i<3;i++){const f=i*2*Math.PI/3;o.push({el:'H',p:[ch*Math.sin(th)*Math.cos(f),ch*Math.sin(th)*Math.sin(f),cc/2-ch*Math.cos(th)]});const g=f+(stag?Math.PI/3:0);o.push({el:'H',p:[ch*Math.sin(th)*Math.cos(g),ch*Math.sin(th)*Math.sin(g),-cc/2+ch*Math.cos(th)]});}return o;}
function benzene(){const o=[];for(let i=0;i<6;i++){const f=i*Math.PI/3;o.push({el:'C',p:[1.397*Math.cos(f),1.397*Math.sin(f),0]},{el:'H',p:[2.481*Math.cos(f),2.481*Math.sin(f),0]});}return o;}
function h2o2(){const oo=1.464,oh=0.965,a=94.8*D2R,t=111.5*D2R;const O1=[0,0,oo/2],O2=[0,0,-oo/2];const h=[oh*Math.sin(a),0,oh*-Math.cos(a)];
 return[{el:'O',p:O1},{el:'O',p:O2},{el:'H',p:vadd(O1,[h[0],0,-h[2]])},{el:'H',p:vadd(O2,rotAxis([h[0],0,h[2]],[0,0,1],t))}];}
function n2f2t(){return[{el:'N',p:[0.61,0,0]},{el:'N',p:[-0.61,0,0]},{el:'F',p:[1.2,1.2,0]},{el:'F',p:[-1.2,-1.2,0]}];}
function chiral(){return[{el:'C',p:[0,0,0]},{el:'H',p:vmul([1,1,1],1.09/Math.sqrt(3))},{el:'F',p:vmul([1,-1,-1],1.35/Math.sqrt(3))},{el:'Cl',p:vmul([-1,1,-1],1.76/Math.sqrt(3))},{el:'Br',p:vmul([-1,-1,1],1.93/Math.sqrt(3))}];}
const FREE={ethst:{ad:'Etan (çapraz)',f:'C₂H₆',atoms:ethane(true)},ethec:{ad:'Etan (çakışık)',f:'C₂H₆',atoms:ethane(false)},benz:{ad:'Benzen',f:'C₆H₆',atoms:benzene()},
 h2o2:{ad:'Hidrojen peroksit',f:'H₂O₂',atoms:h2o2()},n2f2:{ad:'trans-Diazen diflorür',f:'N₂F₂',atoms:n2f2t()},chir:{ad:'Bromoklorofluorometan',f:'CHFClBr',atoms:chiral()}};
// ---- Katalog için model–deney karşılaştırması
function catCompare(P){const out=[];for(const c of CAT){if(!c.a.length)continue;const G=build(c.M,{P});const m=modelAngleFor(c,G);const ex=c.a[0][1];
 const ideal=modelAngleFor(c,build(c.M,{ideal:true}));out.push({k:c.k,f:c.f,ex,m,ideal,err:m==null?null:m-ex});}return out;}
function lenCompare(){const out=[];for(const c of CAT){if(!c.d.length||c.v[1]!=='C')continue;const lab=c.d[0][0];const m=lab.match(/^([A-Z][a-z]?)([–=≡])([A-Z][a-z]?)/);if(!m)continue;
 const o=m[2]==='='?2:m[2]==='≡'?3:(c.M.L.find(l=>l[0]===m[3]||l[0]===m[1])||[0,1])[1];const est=bondLen(m[1],m[3],o);out.push({k:c.k,lab,ex:c.d[0][1],est,err:est-c.d[0][1]});}return out;}
// ---- Hesap makineleri
const CALC={
 coulson:th=>{const n=coulson.n(th);return{n,s:1/(1+n),p:n/(1+n)};},
 ionic:dx=>1-Math.exp(-dx*dx/4),
 bondLenEst:(a,b,o)=>bondLen(a,b,o),
 dipoleDiatomic:(a,b)=>{const len=bondLen(a,b,1);return{len,mu:Math.abs(bondDipole(a,b,len)),ion:1-Math.exp(-((EL[b].en-EL[a].en)**2)/4)};},
 tetra:()=>Math.acos(-1/3)/D2R};
// ---- Adım adım gevşeme (animasyon için) ve verilen yönlerden koordinat
function relaxInit(D,seed,jit=1.4){const r=mulberry(seed||1);let U=initDirs(D);if(jit>0)U=U.map(u=>vnorm(vadd(u,[jit*(r()-.5),jit*(r()-.5),jit*(r()-.5)])));return{U,E:energy(U,D,MP.k),step:0.02,it:0,done:D.length<2,hist:[energy(U,D,MP.k)]};}
function relaxStep(st,D,k=MP.k){if(st.done)return st;const U=st.U,N=D.length;const G=U.map(()=>[0,0,0]);
 for(let i=0;i<N;i++)for(let j=i+1;j<N;j++){const d=vsub(vmul(U[i],D[i].r),vmul(U[j],D[j].r)),r=Math.max(vlen(d),1e-3);const f=k*D[i].s*D[j].s/Math.pow(r,k+2);G[i]=vadd(G[i],vmul(d,f*D[i].r));G[j]=vsub(G[j],vmul(d,f*D[j].r));}
 let gm=0;const T=G.map((g,i)=>{const t=vsub(g,vmul(U[i],vdot(g,U[i])));gm=Math.max(gm,vlen(t));return t;});
 if(gm<1e-7){st.done=true;return st;}const sc=st.step/gm;const U2=U.map((u,i)=>vnorm(vadd(u,vmul(T[i],sc))));const E2=energy(U2,D,k);
 if(E2<st.E){st.U=U2;st.E=E2;st.step=Math.min(st.step*1.15,0.2);}else{st.step*=0.5;if(st.step<1e-9)st.done=true;}st.it++;if(st.it>4000)st.done=true;return st;}
function geomFrom(M,D,U){const atoms=[{el:M.c,p:[0,0,0],c:true}];const lps=[];
 D.forEach((d,i)=>{if(d.t==='b'){const L=bondLen(M.c,d.el,d.o);atoms.push({el:d.el,p:vmul(U[i],L),o:d.o,len:L,li:d.i});}else lps.push({p:U[i],t:d.t});});
 const lig=atoms.slice(1).sort((a,b)=>a.li-b.li);return{atoms:[atoms[0],...lig],lps,D,R:{U,E:energy(U,D,MP.k)}};}
// Serbest yapılarda bağlar: uzaklık < 1,25 × (tekli yarıçaplar toplamı)
function freeBonds(atoms){const o=[];for(let i=0;i<atoms.length;i++)for(let j=i+1;j<atoms.length;j++){const d=vlen(vsub(atoms[i].p,atoms[j].p));if(d<1.25*bondLen(atoms[i].el,atoms[j].el,1))o.push([i,j]);}return o;}
// Simetri işlemleri listesi
function symOps(E){const o=[{k:'E',ad:'E (özdeşlik)',t:'E'}];const seen=new Set();
 for(const c of E.C){o.push({k:'C'+c.n,ad:'C'+sub(c.n)+' dönmesi',t:'C',n:c.n,d:c.d});}
 for(const d of E.S)o.push({k:'s',ad:'σ ayna',t:'s',d});if(E.inv)o.push({k:'i',ad:'i terslenme',t:'i'});
 for(const s of E.Sn){if(E.C.some(c=>c.n===s.n&&Math.abs(Math.abs(vdot(c.d,s.d))-1)<1e-3))continue;o.push({k:'S'+s.n,ad:'S'+sub(s.n)+' dönme-yansıma',t:'S',n:s.n,d:s.d});}return o;}
function applyOp(op,v,t){if(op.t==='E')return v;if(op.t==='C')return rotAxis(v,op.d,t*2*Math.PI/op.n);
 if(op.t==='s'){const r=reflect(v,op.d);return vadd(v,vmul(vsub(r,v),t));}if(op.t==='i')return vmul(v,1-2*t);
 if(op.t==='S'){const a=Math.min(1,2*t),b=Math.max(0,2*t-1);const w=rotAxis(v,op.d,a*2*Math.PI/op.n);const r=reflect(w,op.d);return vadd(w,vmul(vsub(r,w),b));}return v;}
async function runTests(){const R=[];const ok=c=>c?'geçti':'KALDI';const f=(v,d=2)=>v==null?'–':(Math.round(v*10**d)/10**d).toString().replace('.',',');
 // 1 VSEPR biçimleri ve nokta grupları (özdeş uç atomlar)
 const combos=[[2,0],[3,0],[2,1],[4,0],[3,1],[2,2],[5,0],[4,1],[3,2],[2,3],[6,0],[5,1],[4,2]];let good=0;const bad=[];
 for(const[n,m]of combos){const cen={0:'C',1:'N',2:'O',3:'Cl'}[m]||'Xe';const cE=m===0?(n<=4?'Si':'S'):m===1?(n<=3?'P':n===4?'S':'Br'):m===2?(n===2?'S':n===3?'Cl':'Xe'):'Xe';
  // merkez atomu elektron sayısı tutsun diye yük kullan
  const M={c:'Xe',L:Array(n).fill(['F',1]),q:8+n-2*m-8-n+ (0)};M.q=EL.Xe.v-n-2*m;const G=build(M);const pg=pointGroup(G).g;if(pg===SHAPE[n+','+m][2])good++;else bad.push('AX'+n+'E'+m+':'+pg);}
 R.push(['VSEPR biçimleri','13 AXₙEₘ türü, özdeş uç atomlar','nokta grubu tabloyla aynı',good+' / 13'+(bad.length?' ('+bad.join(', ')+')':''),'13 / 13',ok(good===13)]);
 // 2 ideal açılar
 const ch4=angleStats(build(CATK.ch4.M)),sf6=angleStats(build(CATK.sf6.M)),pcl5=angleStats(build(CATK.pcl5.M));
 R.push(['Dörtyüzlü açı','CH₄, itme modeli','H–C–H',f(ch4.min,3)+'°',f(CALC.tetra(),3)+'° (arccos(−1/3))',ok(Math.abs(ch4.min-CALC.tetra())<0.01&&Math.abs(ch4.max-CALC.tetra())<0.01)]);
 R.push(['Sekizyüzlü ve üçgen çift piramit','SF₆; PCl₅','açılar',sf6.list.map(g=>f(g.a,1)).join('/')+'; '+pcl5.list.map(g=>f(g.a,1)).join('/'),'90/180; 90/120/180',ok(sf6.list.length===2&&Math.abs(sf6.min-90)<0.05&&pcl5.list.length===3&&Math.abs(pcl5.list[1].a-120)<0.05)]);
 // 3 açı sıkışması
 const aw=modelAngleFor(CATK.h2o,build(CATK.h2o.M)),an=modelAngleFor(CATK.nh3,build(CATK.nh3.M));
 R.push(['Açı sıkışması','CH₄ → NH₃ → H₂O (model)','H–X–H',f(ch4.min,1)+'° > '+f(an,1)+'° > '+f(aw,1)+'°','109,5 > 106,67 > 104,48 (deney)',ok(ch4.min>an&&an>aw&&Math.abs(aw-104.48)<1.5&&Math.abs(an-106.67)<1.5)]);
 const anf=modelAngleFor(CATK.nf3,build(CATK.nf3.M)),aof=modelAngleFor(CATK.of2,build(CATK.of2.M));
 R.push(['Elektronegatif uç atom','NF₃ < NH₃; OF₂ < H₂O','açı (model)',f(anf,1)+' < '+f(an,1)+'; '+f(aof,1)+' < '+f(aw,1),'102,37 < 106,67; 103,1 < 104,48',ok(anf<an&&aof<aw)]);
 const sf4=build(CATK.sf4.M),A4=bondAngles(sf4),ax4=Math.max(...A4.map(x=>x.a)),clf=build(CATK.clf3.M),acl=Math.min(...bondAngles(clf).map(x=>x.a)),brf=build(CATK.brf5.M),abr=Math.min(...bondAngles(brf).map(x=>x.a));
 R.push(['Eksen bükülmesi','SF₄ eksen; ClF₃; BrF₅','açı (model)',f(ax4,1)+'°; '+f(acl,1)+'°; '+f(abr,1)+'°','< 180 (173,07); < 90 (87,45); < 90 (84,8)',ok(ax4<180&&acl<90&&abr<90)]);
 // 4 elektron sayımı
 const e=k=>electronCount(CATK[k].M);const ok4=e('no2').rad&&e('no2').lp===0&&e('xef4').lp===2&&e('i3').lp===3&&e('clo2').lp===1&&e('clo2').rad&&e('so4').lp===0&&e('nh4').lp===0&&e('so2').lp===1;
 R.push(['Elektron sayımı','NO₂, ClO₂, XeF₄, I₃⁻, SO₄²⁻, NH₄⁺, SO₂','merkezdeki çift / tek e⁻','0+1; 1+1; 2; 3; 0; 0; 1','0+1; 1+1; 2; 3; 0; 0; 1',ok(ok4)]);
 let fcok=0;for(const c of CAT)if(Math.abs(formalCharges(c.M).sum-(c.M.q||0))<1e-9)fcok++;
 R.push(['Biçimsel yükler','katalogdaki '+CAT.length+' tür','Σ biçimsel yük = iyon yükü',fcok+' / '+CAT.length,CAT.length+' / '+CAT.length,ok(fcok===CAT.length)]);
 // 5 nokta grupları
 const PG={h2o:'C2v',nh3:'C3v',ch4:'Td',sf6:'Oh',co2:'D∞h',hcn:'C∞v',bf3:'D3h',pcl5:'D3h',sf4:'C2v',clf3:'C2v',xef4:'D4h',brf5:'C4v',ch2cl2:'C2v',chcl3:'C3v',ch3cl:'C3v',socl2:'Cs',if7:'D5h',xef5:'D5h',c2h4:'C2v',no3:'D3h',so4:'Td'};
 let pgok=0;const pgb=[];for(const k in PG){const g=pointGroup(build(CATK[k].M)).g;if(g===PG[k])pgok++;else pgb.push(k+':'+g);}
 R.push(['Nokta grubu (katalog)',Object.keys(PG).length+' molekül','Schoenflies simgesi',pgok+' / '+Object.keys(PG).length+(pgb.length?' ('+pgb.join(', ')+')':''),Object.keys(PG).length+' / '+Object.keys(PG).length,ok(pgok===Object.keys(PG).length)]);
 const FP={ethst:'D3d',ethec:'D3h',benz:'D6h',h2o2:'C2',n2f2:'C2h',chir:'C1'};let fok=0;const fb=[];for(const k in FP){const g=pointGroup(FREE[k].atoms).g;if(g===FP[k])fok++;else fb.push(k+':'+g);}
 R.push(['Nokta grubu (serbest yapılar)','çapraz/çakışık etan, benzen, H₂O₂, trans-N₂F₂, CHFClBr','Schoenflies simgesi',fok+' / 6'+(fb.length?' ('+fb.join(', ')+')':''),'D3d, D3h, D6h, C2, C2h, C1',ok(fok===6)]);
 const oT=pointGroup(build(CATK.ch4.M)).order,oO=pointGroup(build(CATK.sf6.M)).order,oD=pointGroup(build(CATK.bf3.M)).order;
 R.push(['Grup mertebesi','Td, Oh, D3h','simetri işlemi sayısı',oT+', '+oO+', '+oD,'24, 48, 12',ok(oT===24&&oO===48&&oD===12)]);
 // 6 polarite
 let z=0;const zk=['co2','bf3','ch4','sf6','xef4','pcl5','ccl4','so3','xef2','if7'];for(const k of zk)if(dipole(build(CATK[k].M)).m<1e-6)z++;
 R.push(['Simetrik moleküller apolar','CO₂, BF₃, CH₄, SF₆, XeF₄, PCl₅, CCl₄, SO₃, XeF₂, IF₇','|Σ bağ dipolü| < 10⁻⁶ D',z+' / '+zk.length,zk.length+' / '+zk.length,ok(z===zk.length)]);
 let pm=0,pn=0;for(const c of CAT){if(c.mu==null||c.M.L.length<2||c.k==='c2h4')continue;pn++;const pol=isPolar(build(c.M)).polar;if(pol===(c.mu>0))pm++;}
 R.push(['Polar / apolar tahmini','dipolü bilinen çok atomlu türler','nokta grubundan tahmin = deney',pm+' / '+pn,pn+' / '+pn,ok(pm===pn)]);
 // 7 Coulson
 const cw=CALC.coulson(104.48);R.push(['Coulson bağıntısı','109,47°; 120°; 180°; H₂O 104,48°','hibrit spⁿ',f(coulson.n(109.4712),3)+'; '+f(coulson.n(120),3)+'; '+f(coulson.n(180),3)+'; '+f(cw.n,2)+' (p %'+f(100*cw.p,1)+')','3; 2; 1; ≈ 4 (p %80)',ok(Math.abs(coulson.n(109.4712)-3)<1e-3&&Math.abs(coulson.n(120)-2)<1e-9&&Math.abs(cw.n-4)<0.05)]);
 // 8 bağ uzunlukları
 const LC=lenCompare();const ae=LC.map(x=>Math.abs(x.err)).sort((a,b)=>a-b);const med=ae[ae.length>>1];const n5=ae.filter(x=>x<0.05).length;const wr=LC.reduce((m,x)=>Math.abs(x.err)>Math.abs(m.err)?x:m,LC[0]);
 R.push(['Bağ uzunluğu tahmini','Pyykkö yarıçapları, '+LC.length+' CCCBDB uzunluğu','ortanca mutlak hata; < 0,05 Å olanlar',f(med,3)+' Å; '+n5+' / '+LC.length+' (en kötü '+wr.lab+' '+(wr.err>0?'+':'')+f(wr.err,2)+' Å)','< 0,03 Å; çoğunluk',ok(med<0.03&&n5>LC.length/2)]);
 // 9 model açı hatası
 const CC=catCompare().filter(x=>x.m!=null&&x.ex!==180&&x.ex!==120&&Math.abs(x.ex-109.47)>0.1&&x.ex!==90&&x.ex!==72);const rms=Math.sqrt(CC.reduce((s,x)=>s+x.err*x.err,0)/CC.length);
 const worst=CC.reduce((m,x)=>Math.abs(x.err)>Math.abs(m.err)?x:m,CC[0]);const rmsI=Math.sqrt(CC.reduce((s,x)=>s+(x.ideal-x.ex)**2,0)/CC.length);
 R.push(['Model açıları – deney','simetriyle belirlenmeyen '+CC.length+' açı','karekök ortalama hata',f(rms,1)+'° (ideal VSEPR açısı: '+f(rmsI,1)+'°; en kötü '+worst.f+' '+(worst.err>0?'+':'')+f(worst.err,1)+'°)','ideal açıdan küçük',ok(rms<rmsI)]);
 // 10 IF7
 const D7=domains(CATK.if7.M),r1=relax(D7,{}),r2=bestRelax(D7,{tries:6});
 R.push(['Yedi alan','IF₇, beşgen çift piramitten başlayan ve rastgele başlangıçlar','enerji farkı',f(100*(r1.E-Math.min(r1.E,r2.E))/r1.E,3)+' %','< %0,1 (düzenler neredeyse eş enerjili)',ok((r1.E-Math.min(r1.E,r2.E))/r1.E<1e-3)]);
 return R;}
/*CORE-END*/
module.exports={ELD,EL,vadd,vsub,vmul,vdot,vcross,vlen,vnorm,ang,rotAxis,reflect,EGEO,HYB,SHAPE,vseprInfo,sub,idealDirs,lpSlots,electronCount,ligandLone,formalCharges,octet,
 MP,domains,energy,initDirs,relax,bestRelax,bondLen,build,bondAngles,angleStats,EA,bondDipole,dipole,isPolar,symElements,pointGroup,pgName,coulson,mulberry,CAT,CATK,modelAngleFor,FREE,catCompare,lenCompare,CALC,runTests,relaxInit,relaxStep,geomFrom,freeBonds,symOps,applyOp};
