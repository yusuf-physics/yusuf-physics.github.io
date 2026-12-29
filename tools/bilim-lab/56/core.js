/*CORE-START*/
// ================= ÇEKİRDEK: iki kübitlik durumlar, ölçüm, CHSH, modeller =================
const PI=Math.PI,SQ2=Math.SQRT2,TSI=2*SQ2,C_LIGHT=299792.458; // km/s
// --- karmaşık 4x4 matris: {re:Float64Array(16), im:Float64Array(16)} ---
const cm=()=>({re:new Float64Array(16),im:new Float64Array(16)});
const PAU=[[[1,0,0,1],[0,0,0,0]],[[0,1,1,0],[0,0,0,0]],[[0,0,0,0],[0,-1,1,0]],[[1,0,0,-1],[0,0,0,0]]]; // I,X,Y,Z (re,im) 2x2 satır sırası
function kron2(A,B){const o=cm();for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k=0;k<2;k++)for(let l=0;l<2;l++){const ar=A[0][2*i+j],ai=A[1][2*i+j],br=B[0][2*k+l],bi=B[1][2*k+l];const r=2*i+k,c=2*j+l;o.re[4*r+c]=ar*br-ai*bi;o.im[4*r+c]=ar*bi+ai*br;}return o;}
function trProd(R,M){let s=0;for(let i=0;i<4;i++)for(let j=0;j<4;j++){s+=R.re[4*i+j]*M.re[4*j+i]-R.im[4*i+j]*M.im[4*j+i];}return s;}
const SIG=[[0,1,2,3].map(j=>kron2(PAU[0],PAU[j])),[1,2,3].map(i=>[0,1,2,3].map(j=>kron2(PAU[i],PAU[j])))];
// Durum ailesi: |ψ⟩ = cos θ |a⟩ + s e^{iφ} sin θ |b⟩ ; ρ = p[(1−γ)|ψ⟩⟨ψ| + γ diag] + (1−p) I/4  (hepsi X-durumu)
const STATES={phip:{ad:'Φ⁺',a:0,b:3,s:1,tx:'(|HH⟩ + |VV⟩)/√2'},phim:{ad:'Φ⁻',a:0,b:3,s:-1,tx:'(|HH⟩ − |VV⟩)/√2'},psip:{ad:'Ψ⁺',a:1,b:2,s:1,tx:'(|HV⟩ + |VH⟩)/√2'},psim:{ad:'Ψ⁻ (singlet)',a:1,b:2,s:-1,tx:'(|HV⟩ − |VH⟩)/√2'},prod:{ad:'Çarpım |HH⟩',a:0,b:3,s:1,tx:'|H⟩|H⟩ (dolanık değil)',prod:true}};
function rho(st){const D=STATES[st.k]||STATES.phip;const th=D.prod?0:st.th,ph=st.ph||0,p=st.p,g=st.g||0;const R=cm();
 const c=Math.cos(th),s=Math.sin(th);const amp=[[0,0],[0,0],[0,0],[0,0]];amp[D.a]=[c,0];amp[D.b]=[D.s*s*Math.cos(ph),D.s*s*Math.sin(ph)];
 for(let i=0;i<4;i++)for(let j=0;j<4;j++){let re=amp[i][0]*amp[j][0]+amp[i][1]*amp[j][1],im=amp[i][1]*amp[j][0]-amp[i][0]*amp[j][1];if(i!==j){re*=(1-g);im*=(1-g);}R.re[4*i+j]=p*re+(i===j?(1-p)/4:0);R.im[4*i+j]=p*im;}
 return R;}
// Bloch açısı t (x–z düzleminde): n = (sin t, 0, cos t). Fotonda polarizör açısı α → t = 2α.
function proj(t,s){const c=Math.cos(t),n=Math.sin(t);return[(1+s*c)/2,s*n/2,s*n/2,(1-s*c)/2];}
function pq(R,ta,tb){const o=[0,0,0,0];let k=0;for(const sa of[1,-1])for(const sb of[1,-1]){const A=proj(ta,sa),B=proj(tb,sb);let v=0;
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)for(let k2=0;k2<2;k2++)for(let l=0;l<2;l++){v+=R.re[4*(2*i+k2)+(2*j+l)]*A[2*j+i]*B[2*l+k2];}o[k++]=Math.max(0,v);}
 const z=o[0]+o[1]+o[2]+o[3];return o.map(v=>v/z);} // [++,+−,−+,−−]
const Ecorr=P=>P[0]-P[1]-P[2]+P[3];
function Tmat(R){const T=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<3;i++)for(let j=0;j<3;j++)T[i][j]=trProd(R,SIG[1][i][j+1]);return T;}
function blochA(R){return[1,2,3].map(i=>trProd(R,SIG[1][i-1][0]));}
function blochB(R){return[1,2,3].map(j=>trProd(R,SIG[0][j]));}
function jacobi3(A){const a=A.map(r=>r.slice());const V=[[1,0,0],[0,1,0],[0,0,1]];for(let sw=0;sw<60;sw++){let off=0;for(let p=0;p<3;p++)for(let q=p+1;q<3;q++)off+=a[p][q]**2;if(off<1e-24)break;
  for(let p=0;p<3;p++)for(let q=p+1;q<3;q++){if(Math.abs(a[p][q])<1e-30)continue;const th=(a[q][q]-a[p][p])/(2*a[p][q]);const t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1));const c=1/Math.sqrt(t*t+1),s=t*c;
   for(let k=0;k<3;k++){const akp=a[k][p],akq=a[k][q];a[k][p]=c*akp-s*akq;a[k][q]=s*akp+c*akq;}for(let k=0;k<3;k++){const apk=a[p][k],aqk=a[q][k];a[p][k]=c*apk-s*aqk;a[q][k]=s*apk+c*aqk;}
   for(let k=0;k<3;k++){const vkp=V[k][p],vkq=V[k][q];V[k][p]=c*vkp-s*vkq;V[k][q]=s*vkp+c*vkq;}}}return{w:[a[0][0],a[1][1],a[2][2]],V};}
function horodecki(R){const T=Tmat(R);const U=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)U[i][j]+=T[k][i]*T[k][j];const w=jacobi3(U).w.sort((x,y)=>y-x);return{T,u:w,S:2*Math.sqrt(Math.max(0,w[0]+w[1]))};}
// x–z düzlemi kısıtlı en iyi açılar (2x2 SVD)
function bestAngles(R){const T=Tmat(R);const M=[[T[0][0],T[0][2]],[T[2][0],T[2][2]]];// satır: Alice (x,z), sütun: Bob (x,z)
 const a=M[0][0]**2+M[1][0]**2,b=M[0][0]*M[0][1]+M[1][0]*M[1][1],c=M[0][1]**2+M[1][1]**2;const tr=a+c,dt=Math.sqrt(Math.max(0,((a-c)/2)**2+b*b));const l1=tr/2+dt,l2=Math.max(0,tr/2-dt);
 let v1=Math.abs(b)>1e-14?[b,l1-a]:(a>=c?[1,0]:[0,1]);const nv=Math.hypot(...v1);v1=[v1[0]/nv,v1[1]/nv];const v2=[-v1[1],v1[0]];const s1=Math.sqrt(l1),s2=Math.sqrt(l2);
 const mv=v=>[M[0][0]*v[0]+M[0][1]*v[1],M[1][0]*v[0]+M[1][1]*v[1]];let u1=mv(v1),u2=mv(v2);const nu=u=>{const n=Math.hypot(...u);return n>1e-12?[u[0]/n,u[1]/n]:null;};u1=nu(u1)||[1,0];u2=nu(u2)||[-u1[1],u1[0]];
 const w=Math.atan2(s2,s1);const b1=[Math.cos(w)*v1[0]+Math.sin(w)*v2[0],Math.cos(w)*v1[1]+Math.sin(w)*v2[1]],b2=[Math.cos(w)*v1[0]-Math.sin(w)*v2[0],Math.cos(w)*v1[1]-Math.sin(w)*v2[1]];
 const ang=v=>Math.atan2(v[0],v[1]);return{t:[ang(u1),ang(u2),ang(b1),ang(b2)],S:2*Math.hypot(s1,s2)};}
// X-durumu ölçüleri
function xMeasures(R){const r=(i,j)=>Math.hypot(R.re[4*i+j],R.im[4*i+j]),d=i=>R.re[5*i];
 const C=2*Math.max(0,r(0,3)-Math.sqrt(d(1)*d(2)),r(1,2)-Math.sqrt(d(0)*d(3)));
 const ev=[(d(0)+d(3))/2+Math.hypot((d(0)-d(3))/2,r(1,2)),(d(0)+d(3))/2-Math.hypot((d(0)-d(3))/2,r(1,2)),(d(1)+d(2))/2+Math.hypot((d(1)-d(2))/2,r(0,3)),(d(1)+d(2))/2-Math.hypot((d(1)-d(2))/2,r(0,3))];
 const N=ev.reduce((s,v)=>s+(v<0?-v:0),0);let pur=0;for(let k=0;k<16;k++)pur+=R.re[k]**2+R.im[k]**2;return{C,N,ptMin:Math.min(...ev),pur};}
function fidelityBell(R,k){const D=STATES[k];if(D.prod)return R.re[0];const a=D.a,b=D.b,s=D.s;return(R.re[5*a]+R.re[5*b]+2*s*R.re[4*a+b])/2;}
// --- modeller: P(vA, vB | x, y) ; x,y ∈ {0,1} ayar indisi ; açılar Bloch açısı ---
// m: 'qm','lhv','malus','cheat','comm','pr' ; ctx: {R, t:[a,a',b,b'], sgn (taklit edilen işaret), q (hile oranı), spacelike}
function pairProb(m,ctx,x,y){const ta=ctx.t[x],tb=ctx.t[2+y];
 if(m==='qm')return pq(ctx.R,ta,tb);
 if(m==='lhv'){let d=Math.abs(((ta-tb)%(2*PI)+3*PI)%(2*PI)-PI);const same=1-d/PI;const ps=ctx.sgn>0?same:1-same;return[ps/2,(1-ps)/2,(1-ps)/2,ps/2];}
 if(m==='malus'){const E=ctx.sgn*0.5*Math.cos(ta-tb);return[(1+E)/4,(1-E)/4,(1-E)/4,(1+E)/4];}
 if(m==='pr'){const s=(x&y)?-1:1;return s>0?[0.5,0,0,0.5]:[0,0.5,0.5,0];}
 if(m==='comm'){if(!ctx.spacelike)return pq(ctx.R,ta,tb);// mesaj zamanında gelir: Bob Alice'in ayarını ve sonucunu bilir
  const o=[0,0,0,0];for(const g of[0,1]){const Pg=pq(ctx.R,ctx.t[g],tb);for(const[ia,va]of[[0,1],[1,-1]]){const pa=Pg[2*ia]+Pg[2*ia+1];for(const[ib]of[[0],[1]]){const cond=pa>1e-15?Pg[2*ia+ib]/pa:0.5;o[2*ia+ib]+=0.5*0.5*cond;}}}return o;}
 return pq(ctx.R,ta,tb);}
// 9'lu dağılım: (A ∈ {+,−,∅}) × (B ∈ {+,−,∅}); fiziksel kayıp η ve karanlık sayım d eklenir
function dist9(m,ctx,x,y,ph){const o=new Float64Array(9);const side=(v,eta,d)=>{const q=[0,0,0];const iv=v>0?0:1;q[iv]+=eta;q[0]+=(1-eta)*d/2;q[1]+=(1-eta)*d/2;q[2]+=(1-eta)*(1-d);return q;};
 const add=(P,etA,etB)=>{const vs=[[1,1],[1,-1],[-1,1],[-1,-1]];for(let k=0;k<4;k++){if(P[k]<=0)continue;const qa=side(vs[k][0],etA,ph.d),qb=side(vs[k][1],etB,ph.d);for(let i=0;i<3;i++)for(let j=0;j<3;j++)o[3*i+j]+=P[k]*qa[i]*qb[j];}};
 if(m==='cheat'){const q=ctx.q;// (1−q): hep tıklar, hep +1 ; q: λ bir (i*,j*) seçer, yalnızca ayar eşleşirse tıklar, PR ilişkisi
  add([1,0,0,0],ph.eA,ph.eB);const tmp=o.slice();o.fill(0);for(let k=0;k<9;k++)o[k]=(1-q)*tmp[k];
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){const w=q/4;const s=(i&j)?-1:1;const ca=i===x,cb=j===y;// tıklama yalnızca eşleşmede
   const P=s>0?[0.5,0,0,0.5]:[0,0.5,0.5,0];const vs=[[1,1],[1,-1],[-1,1],[-1,-1]];
   for(let k=0;k<4;k++){if(!P[k])continue;const qa=ca?side(vs[k][0],ph.eA,ph.d):[ph.d/2,ph.d/2,1-ph.d],qb=cb?side(vs[k][1],ph.eB,ph.d):[ph.d/2,ph.d/2,1-ph.d];for(let a=0;a<3;a++)for(let b=0;b<3;b++)o[3*a+b]+=w*P[k]*qa[a]*qb[b];}}
  return o;}
 add(pairProb(m,ctx,x,y),ph.eA,ph.eB);return o;}
// sayımlardan E, S, σ ; fold: ∅ → +1 sayılır mı
function evalCounts(C,fold){const E=[],N=[],sg=[];for(let i=0;i<4;i++){const c=C[i];let pp,pm,mp,mm;
  if(fold){pp=c[0]+c[2]+c[6]+c[8];pm=c[1]+c[7];mp=c[3]+c[5];mm=c[4];}else{pp=c[0];pm=c[1];mp=c[3];mm=c[4];}
  const n=pp+pm+mp+mm;N.push(n);const e=n?(pp+mm-pm-mp)/n:0;E.push(e);sg.push(n?Math.sqrt(Math.max(1e-12,1-e*e)/n):Infinity);}
 const S=E[0]+E[1]+E[2]-E[3];const sS=Math.sqrt(sg.reduce((s,v)=>s+v*v,0));const B=bestS(E);return{E,N,sg,S,sS,best:B.S,form:B.k,n:N.reduce((a,b)=>a+b,0)};}
// 8 CHSH biçiminden en büyüğü: eksi işaretin yeri (4) × genel işaret (2)
function bestS(E){let m=-1e9,k=0;for(let i=0;i<4;i++){let s=0;for(let j=0;j<4;j++)s+=(j===i?-1:1)*E[j];for(const g of[1,-1])if(g*s>m){m=g*s;k=i*2+(g>0?0:1);}}return{S:m,k};}
const Sform=E=>E[0]+E[1]+E[2]-E[3];
function expectedS(m,ctx,ph,fold){const C=[];for(let i=0;i<4;i++)C.push(Array.from(dist9(m,ctx,i>>1,i&1,ph)));return evalCounts(C,fold);}
// rastgele sayı (tekrarlanabilir)
function rng(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return s/4294967296;};}
function pick9(P,u){let a=0;for(let k=0;k<9;k++){a+=P[k];if(u<a)return k;}return 8;}
function simulate(m,ctx,ph,n,R,fixed){const D=[0,1,2,3].map(i=>dist9(m,ctx,i>>1,i&1,ph));const C=[0,1,2,3].map(()=>new Array(9).fill(0));
 for(let k=0;k<n;k++){const i=fixed!=null?fixed:Math.floor(R()*4);C[i][pick9(D[i],R())]++;}return C;}
// ---- yerellik geometrisi ----
// LA, LB: kaynaktan uzaklık (km); v: kanaldaki hız (km/s); ts: ayar seçimi ölçümden ne kadar önce (s); tm: okuma süresi (s)
function locality(LA,LB,v,ts,tm){const D=LA+LB;const tA=LA/v,tB=LB/v;const cA=tA-ts,eB=tB+tm,cB=tB-ts,eA=tA+tm;
 const m1=D/C_LIGHT-Math.abs(eB-cA),m2=D/C_LIGHT-Math.abs(eA-cB);return{ok:m1>0&&m2>0,m1,m2,light:D/C_LIGHT,tA,tB};}
// kanal geçirgenliği
const trans=(L,dbkm,fix)=>10**(-(L*dbkm+(fix||0))/10);
// ---- CHSH oyunu ----
function gameClassicalBest(){let best=0;for(let s=0;s<256;s++){const a=[s&1,(s>>1)&1],b=[(s>>2)&1,(s>>3)&1];let w=0;for(let x=0;x<2;x++)for(let y=0;y<2;y++)if(((a[x]^b[y])===(x&y)))w++;best=Math.max(best,w/4);}return best;}
function gameWin(E){return 0.5+Sform(E)/8;}
// ---- GHZ (3 kübit, 8 bileşenli vektör) ----
function ghzExp(ops,v){// ops: 'XXX' gibi; |GHZ⟩=(|000⟩+|111⟩)/√2 ; görünürlük v
 const P={X:[[0,1],[1,0]],Y:[[0,-1],[1,0]]};// Y = [[0,−i],[i,0]] : (re,im) ayrı
 const op=c=>c==='X'?{re:[0,1,1,0],im:[0,0,0,0]}:{re:[0,0,0,0],im:[0,-1,1,0]};const O=[...ops].map(op);
 const psi={re:new Float64Array(8),im:new Float64Array(8)};psi.re[0]=1/SQ2;psi.re[7]=1/SQ2;
 let out={re:new Float64Array(8),im:new Float64Array(8)};for(let i=0;i<8;i++){const bi=[(i>>2)&1,(i>>1)&1,i&1];for(let j=0;j<8;j++){const bj=[(j>>2)&1,(j>>1)&1,j&1];let r=1,im=0;
   for(let k=0;k<3;k++){const e=2*bi[k]+bj[k];const ar=O[k].re[e],ai=O[k].im[e];const nr=r*ar-im*ai,ni=r*ai+im*ar;r=nr;im=ni;}out.re[i]+=r*psi.re[j]-im*psi.im[j];out.im[i]+=r*psi.im[j]+im*psi.re[j];}}
 let e=0;for(let i=0;i<8;i++)e+=psi.re[i]*out.re[i]+psi.im[i]*out.im[i];return v*e;}
function mermin(v){return ghzExp('XXX',v)-ghzExp('XYY',v)-ghzExp('YXY',v)-ghzExp('YYX',v);}
function merminLHVBest(){let best=-9;for(let s=0;s<64;s++){const x=[0,1,2].map(k=>(s>>k)&1?-1:1),y=[0,1,2].map(k=>(s>>(k+3))&1?-1:1);const M=x[0]*x[1]*x[2]-x[0]*y[1]*y[2]-y[0]*x[1]*y[2]-y[0]*y[1]*x[2];best=Math.max(best,M);}return best;}
// ---- E91 ----
const E91A=[0,PI/4,PI/2],E91B=[PI/4,PI/2,3*PI/4];
function e91E(i,j,v,f){const d=E91A[i]-E91B[j];return(1-f)*v*Math.cos(d)+f*0.5*Math.cos(d);}
function e91Theory(v,f){const E=[e91E(0,0,v,f),e91E(0,2,v,f),e91E(2,0,v,f),e91E(2,2,v,f)];const qber=(1-e91E(1,0,v,f))/2;return{S:Math.abs(E[0]-E[1]+E[2]+E[3]),qber};}
function e91Run(n,v,f,R){const C={};const key={a:[],b:[]};for(let k=0;k<n;k++){const i=Math.floor(R()*3),j=Math.floor(R()*3);const E=e91E(i,j,v,f);const va=R()<0.5?1:-1;const vb=R()<(1+E)/2?va:-va;
  const id=i+''+j;(C[id]=C[id]||[0,0]);C[id][0]++;C[id][1]+=va*vb;if((i===1&&j===0)||(i===2&&j===1)){key.a.push(va>0?0:1);key.b.push(vb>0?0:1);}}
 const Ex=id=>C[id]?C[id][1]/C[id][0]:0;const S=Math.abs(Ex('00')-Ex('02')+Ex('20')+Ex('22'));let err=0;for(let k=0;k<key.a.length;k++)if(key.a[k]!==key.b[k])err++;return{S,key,qber:key.a.length?err/key.a.length:0,C};}
// ---- Werner sınırları ----
const wernerS=p=>TSI*p, wernerC=p=>Math.max(0,(3*p-1)/2);
// ================= TESTLER =================
async function runTests(){const rows=[];const R=rng(20261230);const f=(v,d=6)=>(Object.is(v,-0)?0:v).toFixed(d).replace('.',',').replace('-','−');
 const ok=(c)=>c?'geçti':'kaldı';const ph0={eA:1,eB:1,d:0};
 // 1 Φ+ foton
 {const Rr=rho({k:'phip',th:PI/4,p:1});let e=0;for(let k=0;k<200;k++){const a=R()*PI,b=R()*PI;e=Math.max(e,Math.abs(Ecorr(pq(Rr,2*a,2*b))-Math.cos(2*(a-b))));}
  rows.push(['Φ⁺ fotonda ilişki','200 rastgele polarizör çifti α, β','|E − cos 2(α − β)| en büyük',f(e,12),'< 10⁻¹²',ok(e<1e-12)]);}
 // 2 singlet spin
 {const Rr=rho({k:'psim',th:PI/4,p:1});let e=0;for(let k=0;k<200;k++){const a=R()*2*PI,b=R()*2*PI;e=Math.max(e,Math.abs(Ecorr(pq(Rr,a,b))+Math.cos(a-b)));}
  rows.push(['Singlet spinde ilişki','200 rastgele Stern–Gerlach yönü a, b','|E + cos(a − b)| en büyük',f(e,12),'< 10⁻¹²',ok(e<1e-12)]);}
 // 3 Tsirelson
 {const ctx={R:rho({k:'phip',th:PI/4,p:1}),t:[0,PI/2,PI/4,-PI/4].map(v=>v)};const X=expectedS('qm',ctx,ph0,false);
  rows.push(['Tsirelson sınırı','Φ⁺, polarizörler 0°, 45°, 22,5°, −22,5°','S',f(X.S,9),'2√2 = 2,828427125',ok(Math.abs(X.S-TSI)<1e-12)]);}
 // 4 Horodecki vs sayısal; hiçbir durum 2√2'yi aşmıyor
 {let e=0,mx=0;const ks=Object.keys(STATES);for(let k=0;k<300;k++){const st={k:ks[Math.floor(R()*ks.length)],th:R()*PI/2,ph:0,p:R(),g:R()};const Rr=rho(st);const H=horodecki(Rr),B=bestAngles(Rr);
   const ctx={R:Rr,t:B.t};const X=expectedS('qm',ctx,ph0,false);e=Math.max(e,Math.abs(X.S-H.S),Math.abs(B.S-H.S));mx=Math.max(mx,X.best);}
  rows.push(['Horodecki ölçütü','300 rastgele durum (θ, p, γ, dört Bell türü); bulunan açılarla','|S(açılar) − 2√(u₁ + u₂)| · en büyük S',f(e,10)+' · '+f(mx,6),'< 10⁻⁹ · ≤ 2,828427',ok(e<1e-9&&mx<=TSI+1e-9)]);}
 // 5 Werner
 {let e=0;for(const p of[0,0.2,1/3,0.5,0.6,1/SQ2,0.8,1]){const Rr=rho({k:'psim',th:PI/4,p});const H=horodecki(Rr),M=xMeasures(Rr);e=Math.max(e,Math.abs(H.S-wernerS(p)),Math.abs(M.C-wernerC(p)),Math.abs(M.N-Math.max(0,(3*p-1)/4)));}
  rows.push(['Werner durumu','p = 0 … 1 (8 değer)','S = 2√2 p ; C = (3p − 1)/2 ; N = (3p − 1)/4',f(e,12),'< 10⁻¹²',ok(e<1e-12)]);}
 // 6 kısmi dolanık
 {let e=0,ec=0;for(let k=0;k<20;k++){const th=k/19*PI/4;const Rr=rho({k:'phip',th,p:1});const B=bestAngles(Rr);const X=expectedS('qm',{R:Rr,t:B.t},ph0,false);e=Math.max(e,Math.abs(X.S-2*Math.sqrt(1+Math.sin(2*th)**2)));ec=Math.max(ec,Math.abs(xMeasures(Rr).C-Math.sin(2*th)));}
  rows.push(['Kısmen dolanık saf durum','cos θ|HH⟩ + sin θ|VV⟩, θ = 0 … 45°','S − 2√(1 + sin² 2θ) ; C − sin 2θ',f(e,12)+' ; '+f(ec,12),'< 10⁻¹²',ok(e<1e-12&&ec<1e-12)]);}
 // 7 LHV
 {const cb=4*gameClassicalBest()*2-4;// 4(2w−1)
  const ctx={R:rho({k:'phip',th:PI/4,p:1}),t:[0,PI/2,PI/4,-PI/4],sgn:1};const L=expectedS('lhv',ctx,ph0,false),M=expectedS('malus',ctx,ph0,false);let mx=0;
  for(let k=0;k<2000;k++){const c2={t:[R()*2*PI,R()*2*PI,R()*2*PI,R()*2*PI],sgn:R()<0.5?1:-1};mx=Math.max(mx,expectedS('lhv',c2,ph0,false).best,expectedS('malus',c2,ph0,false).best);}
  rows.push(['Yerel gizli değişkenler','16 × 16 belirlenimci strateji ; Bell’in doğrusal modeli ve Malus modeli, en iyi açılar ; 2000 rastgele açı dörtlüsü','en büyük S: strateji · doğrusal · Malus · rastgele',f(cb,3)+' · '+f(L.best,6)+' · '+f(M.best,6)+' · '+f(mx,6),'2 · 2 · √2 = 1,414214 · ≤ 2',ok(Math.abs(cb-2)<1e-12&&Math.abs(L.best-2)<1e-9&&Math.abs(M.best-SQ2)<1e-9&&mx<=2+1e-9)]);}
 // 8 Monte Carlo
 {const ctx={R:rho({k:'phip',th:PI/4,p:1}),t:[0,PI/2,PI/4,-PI/4]};const C=simulate('qm',ctx,ph0,80000,R);const X=evalCounts(C,false);const z=(X.S-TSI)/X.sS;
  rows.push(['Örnekleme','80 000 çift, ayarlar rastgele','S ± σ ; sapma (σ cinsinden)',f(X.S,4)+' ± '+f(X.sS,4)+' ; '+f(z,2),'|sapma| < 3',ok(Math.abs(z)<3)]);}
 // 9 sinyalsizlik
 {let e=0;for(let k=0;k<200;k++){const st={k:['phip','psim','psip'][k%3],th:R()*PI/2,p:R(),g:R()};const Rr=rho(st);const a=R()*2*PI,b=R()*2*PI,b2=R()*2*PI;const P1=pq(Rr,a,b),P2=pq(Rr,a,b2);e=Math.max(e,Math.abs(P1[0]+P1[1]-P2[0]-P2[1]));}
  rows.push(['Sinyal gönderilemez','200 durum; Bob ayarını değiştirince Alice’in “+” olasılığı','|P(A=+|b) − P(A=+|b′)| en büyük',f(e,13),'< 10⁻¹²',ok(e<1e-12)]);}
 // 10 tespit boşluğu modeli
 {const t=[0,PI/2,PI/4,-PI/4];const q=(2*SQ2-2)/(3*SQ2/2-1);const ctx={t,q};const ph={eA:1,eB:1,d:0};const A=expectedS('cheat',ctx,ph,false),B=expectedS('cheat',ctx,ph,true);const eta=1-q/2;
  rows.push(['Tespit boşluğu','Yerel model, q = '+f(q,4)+' (dedektör verimi '+f(eta*100,2)+' %); yalnızca çakışmalar / ∅ = +1','S',f(A.best,6)+' / '+f(B.best,6),'2,828427 / ≤ 2',ok(Math.abs(A.best-TSI)<1e-9&&B.best<=2+1e-9)]);}
 // 11 iletişim modeli
 {const ctx={R:rho({k:'phip',th:PI/4,p:1}),t:[0,PI/2,PI/4,-PI/4],spacelike:false};const A=expectedS('comm',ctx,ph0,false);ctx.spacelike=true;const B=expectedS('comm',ctx,ph0,false);let mx=0;
  for(let k=0;k<300;k++){const c2={R:rho({k:'phip',th:R()*PI/2,p:R()}),t:[R()*7,R()*7,R()*7,R()*7],spacelike:true};mx=Math.max(mx,expectedS('comm',c2,ph0,false).best);}
  rows.push(['Yerellik boşluğu','Bob’a Alice’in ayarını ve sonucunu bildiren model: zamanında / ışıktan hızlı gerekecekken (300 rastgele düzen)','S',f(A.best,6)+' / '+f(B.best,6)+' (en büyük '+f(mx,6)+')','2,828427 / ≤ 2',ok(Math.abs(A.best-TSI)<1e-9&&mx<=2+1e-9)]);}
 // 12 PR
 {const X=expectedS('pr',{t:[0,1,2,3]},ph0,false);rows.push(['PR kutusu','Popescu–Rohrlich: a ⊕ b = x ∧ y her zaman','S ; Alice marjinali',f(X.best,6)+' ; 0,5','4 ; 0,5',ok(Math.abs(X.best-4)<1e-12)]);}
 // 13 CHSH oyunu
 {const cl=gameClassicalBest();const ctx={R:rho({k:'phip',th:PI/4,p:1}),t:[0,PI/2,PI/4,-PI/4]};const X=expectedS('qm',ctx,ph0,false);const w=gameWin(X.E);
  rows.push(['CHSH oyunu','klasik: 256 strateji ; kuantum: Φ⁺ en iyi açılar','kazanma olasılığı',f(cl,4)+' ; '+f(w,9),'0,75 ; cos²(π/8) = 0,853553390',ok(cl===0.75&&Math.abs(w-Math.cos(PI/8)**2)<1e-12)]);}
 // 14 GHZ
 {const v=[ghzExp('XXX',1),ghzExp('XYY',1),ghzExp('YXY',1),ghzExp('YYX',1)];const M=mermin(1),L=merminLHVBest();
  rows.push(['GHZ ve Mermin','|GHZ⟩ = (|000⟩ + |111⟩)/√2; 64 yerel talimat seti','⟨XXX⟩, ⟨XYY⟩, ⟨YXY⟩, ⟨YYX⟩ ; M ; yerel en büyük M',v.map(x=>f(x,0)).join(', ')+' ; '+f(M,6)+' ; '+f(L,0),'1, −1, −1, −1 ; 4 ; 2',ok(Math.abs(v[0]-1)<1e-12&&v.slice(1).every(x=>Math.abs(x+1)<1e-12)&&Math.abs(M-4)<1e-12&&L===2)]);}
 // 15 E91
 {const a=e91Theory(1,0),b=e91Theory(1,1);const r=e91Run(60000,1,1,R);
  rows.push(['E91 anahtar dağıtımı','Eve yok / her çifti yakalayıp yeniden gönderen Eve (kuram ; 60 000 çiftlik örnek)','S ; hata oranı QBER',f(a.S,6)+' ; '+f(a.qber,3)+' / '+f(b.S,6)+' ; '+f(b.qber,3)+' (örnek '+f(r.S,3)+' ; '+f(r.qber,3)+')','2,828427 ; 0 / √2 ; 0,25',ok(Math.abs(a.S-TSI)<1e-12&&a.qber<1e-12&&Math.abs(b.S-SQ2)<1e-12&&Math.abs(b.qber-0.25)<1e-12&&Math.abs(r.qber-0.25)<0.02)]);}
 // 16 yerellik geometrisi
 {const vF=C_LIGHT/1.468;const W=locality(0.2,0.2,vF,0.5e-6,0.1e-6),Hn=locality(0.64,0.64,C_LIGHT,0.5e-6,3.2e-6),bad=locality(0.006,0.006,C_LIGHT,1e-6,1e-8);
  rows.push(['Yerellik koşulu','Innsbruck (400 m), Delft (1,28 km; ayar seçimi + okuma 3,7 µs), aynı odada yavaş ayar','ışık süresi − zaman farkı (µs)',f(W.m1*1e6,3)+' ; '+f(Hn.m1*1e6,3)+' ; '+f(bad.m1*1e6,3),'> 0 ; > 0 ; < 0',ok(W.ok&&Hn.ok&&!bad.ok)]);}
 // 17 istatistik: σ formülü
 {const ctx={R:rho({k:'phip',th:PI/4,p:0.9}),t:[0,PI/2,PI/4,-PI/4]};const ph={eA:0.6,eB:0.6,d:0.001};const xs=[];let pred=0;
  for(let k=0;k<150;k++){const X=evalCounts(simulate('qm',ctx,ph,4000,R),false);xs.push(X.S);pred+=X.sS/150;}const m=xs.reduce((a,b)=>a+b,0)/xs.length;const sd=Math.sqrt(xs.reduce((a,b)=>a+(b-m)**2,0)/(xs.length-1));
  rows.push(['Hata çubukları','150 tekrar × 4000 çift (η = 0,6, karanlık sayım 10⁻³)','gözlenen sapma / formül σ',f(sd,4)+' / '+f(pred,4),'oran 0,8 … 1,2',ok(sd/pred>0.8&&sd/pred<1.2)]);}
 // 18 karanlık sayım ve uzaklık
 {const ctx={R:rho({k:'phip',th:PI/4,p:1}),t:[0,PI/2,PI/4,-PI/4]};const T=trans(100,0.2);const ph={eA:T*0.9,eB:T*0.9,d:1e-4};const X=expectedS('qm',ctx,ph,false);const ph2={eA:T*0.9,eB:T*0.9,d:0};const Y=expectedS('qm',ctx,ph2,false);
  rows.push(['Kayıp ve karanlık sayım','2 × 100 km fiber (0,2 dB/km), η = 0,9; karanlık sayım 10⁻⁴ / 0','S',f(X.best,4)+' / '+f(Y.best,6),'< 2,828 / 2,828427',ok(X.best<TSI-0.01&&Math.abs(Y.best-TSI)<1e-9)]);}
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={rho,pq,Ecorr,Tmat,horodecki,bestAngles,xMeasures,pairProb,dist9,evalCounts,expectedS,simulate,rng,locality,trans,gameClassicalBest,gameWin,ghzExp,mermin,merminLHVBest,e91Theory,e91Run,runTests,STATES,TSI};
