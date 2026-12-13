/*CORE-START*/
const TAU=2*Math.PI,DEG=Math.PI/180,A_E=6.371e6,G0=9.81,OM_E=7.2921e-5;
// ---------- Held & Hou (1980) / Lindzen & Hou (1988), small-angle (y = sin(lat) ~ lat in rad) ----------
// theta_E(y) = th0*(1 + DH/3*(1-3*(y-y0)^2));  theta_M(y) = th1 - th0*Om^2 a^2/(2 g H) * (y^2-y1^2)^2  (from u_M = Om a (y^2-y1^2) and gradient-wind balance)
// p: {Om, H (m), DH (fraction), y0 (rad), th0 (K)}
function hhAnalytic(p){const R=G0*p.H*p.DH/(p.Om*p.Om*A_E*A_E);return{yH:Math.sqrt(5*R/3),R};}
function thE(p,y){return p.th0*(1+p.DH/3*(1-3*(y-p.y0)**2));}
function thM(p,y,y1,th1){const k=p.th0*p.Om*p.Om*A_E*A_E/(2*G0*p.H);return th1-k*(y*y-y1*y1)**2;}
// integral of (thE - thM) dy between a,b by Simpson
function area(p,a,b,y1,th1){const n=400,h=(b-a)/n;let s=0;for(let i=0;i<=n;i++){const y=a+i*h,f=thE(p,y)-thM(p,y,y1,th1);s+=f*(i===0||i===n?1:i%2?4:2);}return s*h/3;}
// unknowns x=[y1, yw(<y1, winter edge, negative side? we use summer hemisphere positive y0>0 => winter cell spans [ys? ]
// Convention: heating max at y0>=0 (summer hemisphere north). Winter cell: from yw (<0, south) to y1; summer cell: y1 to ys (>0).
function cellEdge(p,y1,dir){// edge e of the cell bounded by y1 (dir=+1 poleward to the north, -1 to the south): continuity + equal area
 const k=p.th0*p.Om*p.Om*A_E*A_E/(2*G0*p.H),th=e=>thE(p,e)+k*(e*e-y1*y1)**2,Af=e=>dir>0?area(p,y1,e,y1,th(e)):area(p,e,y1,y1,th(e));
 // scan outward and keep the outermost sign change (the inner ones are spurious near-edge roots)
 let lo=null,hi=null,flo=null,pe=y1+dir*0.01,pf=Af(pe);for(let i=3;i<=300;i++){const e=y1+dir*i*0.005;if(Math.abs(e)>1.5)break;const fe=Af(e);if(Math.sign(fe)!==Math.sign(pf)){lo=pe;hi=e;flo=pf;}pe=e;pf=fe;}
 if(lo===null)return null;
 for(let i=0;i<60;i++){const m=(lo+hi)/2,fm=Af(m);if(Math.sign(fm)===Math.sign(flo)){lo=m;flo=fm;}else hi=m;}const e=(lo+hi)/2;return{e,th1:th(e)};}
function lindzenHou(p){const sg=p.y0<0?-1:1,q=Object.assign({},p,{y0:Math.abs(p.y0)});
 const D=y1=>{const w=cellEdge(q,y1,-1),s=cellEdge(q,y1,1);return w&&s?{d:w.th1-s.th1,w,s}:null;};
 let r;if(q.y0<1e-9){const z=D(0);r={y1:0,w:z.w,s:z.s};}
 else{let lo=null,hi=null,dl=null,py=null,pd=null;for(let y=0;y<=1.2;y+=0.01){const z=D(y);if(!z){py=null;continue;}if(py!==null&&Math.sign(z.d)!==Math.sign(pd)){lo=py;hi=y;dl=pd;break;}py=y;pd=z.d;}
  if(lo===null)return null;
  for(let i=0;i<45;i++){const m=(lo+hi)/2,dm=D(m);if(dm&&Math.sign(dm.d)===Math.sign(dl)){lo=m;dl=dm.d;}else hi=m;}const y1=(lo+hi)/2,z=D(y1)||D(lo);r={y1,w:z.w,s:z.s};}
 const th1=(r.w.th1+r.s.th1)/2,res=Math.abs(area(q,r.w.e,r.y1,r.y1,r.w.th1))+Math.abs(area(q,r.y1,r.s.e,r.y1,r.s.th1))+Math.abs(r.w.th1-r.s.th1);
 if(!(res<1e-6))return null;
 const o={y1:r.y1,yw:r.w.e,ys:r.s.e,th1,res};return sg<0?{y1:-o.y1,yw:-o.ys,ys:-o.yw,th1,res}:o;}
function norm(v){return Math.sqrt(v.reduce((s,x)=>s+x*x,0));}
function solve4(J,f){// J[j][i] = dF_i/dx_j ; solve sum_j J[j][i] dx_j = f_i
 const n=4,M=[];for(let i=0;i<n;i++){M.push([]);for(let j=0;j<n;j++)M[i].push(J[j][i]);M[i].push(f[i]);}
 for(let c=0;c<n;c++){let pr=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[pr][c]))pr=r;[M[c],M[pr]]=[M[pr],M[c]];
  for(let r=0;r<n;r++){if(r===c)continue;const m=M[r][c]/M[c][c];for(let k=c;k<=n;k++)M[r][k]-=m*M[c][k];}}
 return M.map((r,i)=>r[n]/r[i]);}
// angular-momentum-conserving upper wind (small angle): u = Om a (y^2 - y1^2)/y ; full sphere: Om a (sin^2 - sin^2 y1)/cos
const uM=(Om,y,y1)=>Om*A_E*(Math.sin(y)**2-Math.sin(y1)**2)/Math.cos(y);
// relative mass streamfunction: psi(y) ~ integral from cell edge of (thE - thM) dy (Held–Hou w ~ thE - thM)
function psi(p,sol,y){if(y<=sol.yw||y>=sol.ys)return 0;const sgn=y<sol.y1?-1:1;// winter cell negative
 return y<sol.y1?area(p.y0<0?Object.assign({},p):p,sol.yw,y,sol.y1,sol.th1):-area(p,y,sol.ys,sol.y1,sol.th1);}
// Rhines scale: jet spacing (deg) for eddy-driven cells, U = 10 m/s at 45 deg
function rhinesDeg(Om,U){const beta=2*Om*Math.cos(45*DEG)/A_E;return Math.PI*Math.sqrt(2*U/beta)/A_E/DEG;}
// cells per hemisphere poleward of the Hadley edge
function cellBands(edgeDeg,Om){if(edgeDeg>=89)return[];const L=rhinesDeg(Om,10),n=Math.max(1,Math.round((90-edgeDeg)/L)),w=(90-edgeDeg)/n,b=[];for(let i=0;i<n;i++)b.push([edgeDeg+i*w,edgeDeg+(i+1)*w]);return b;}
// ---------- frictionless parcel on a rotating sphere: inertial oscillation ----------
// state [lat, lon, u(east), v(north)]  du/dt = (f + u tan(lat)/a) v ; dv/dt = -(f + u tan(lat)/a) u
function parcelRHS(s,Om){const[la,lo,u,v]=s,f=2*Om*Math.sin(la),m=u*Math.tan(la)/A_E;return[v/A_E,u/(A_E*Math.cos(la)),(f+m)*v,-(f+m)*u];}
function rk4(s,dt,Om){const k1=parcelRHS(s,Om),a=s.map((x,i)=>x+dt/2*k1[i]),k2=parcelRHS(a,Om),b=s.map((x,i)=>x+dt/2*k2[i]),k3=parcelRHS(b,Om),c=s.map((x,i)=>x+dt*k3[i]),k4=parcelRHS(c,Om);
 return s.map((x,i)=>x+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));}
function inertial(latDeg,U,Om,T){const s0=[latDeg*DEG,0,U,0],dt=60;let s=s0.slice(),t=0,out=[[0,s[0],s[1]]],cross=[],pv=s[3];
 while(t<T){s=rk4(s,dt,Om);t+=dt;out.push([t,s[0],s[1],s[2],s[3]]);if(pv<0&&s[3]>=0)cross.push(t-dt*s[3]/(s[3]-pv));pv=s[3];}
 return{path:out,cross,final:s};}
// ---------- turntable: puck in the rotating frame (Coriolis + centrifugal) vs transformed straight line ----------
function puckRot(x0,y0,vx,vy,Om,T,dt){let s=[x0,y0,vx,vy];const out=[s.slice()],f=s=>[s[2],s[3],2*Om*s[3]+Om*Om*s[0],-2*Om*s[2]+Om*Om*s[1]];
 for(let t=0;t<T-1e-12;t+=dt){const k1=f(s),a=s.map((x,i)=>x+dt/2*k1[i]),k2=f(a),b=s.map((x,i)=>x+dt/2*k2[i]),k3=f(b),c=s.map((x,i)=>x+dt*k3[i]),k4=f(c);s=s.map((x,i)=>x+dt/6*(k1[i]+2*k2[i]+2*k3[i]+k4[i]));out.push(s.slice());}return out;}
// ---------- validation ----------
async function runTests(cb){const rows=[],f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−'),E={Om:OM_E,H:8e3,DH:1/3,y0:0,th0:300};
 const hh=hhAnalytic(E),s0=lindzenHou(Object.assign({},E,{y0:0}));
 rows.push(['Hadley hücresi sınırı','Dünya, Δθ = 100 K, H = 8 km','enlem (sayısal / Held–Hou formülü)',f(-s0.yw/DEG,2)+'° / '+f(hh.yH/DEG,2)+'°','eşit']);
 rows.push(['Eşit alan koşulu','simetrik durum, iki hücre','∫(θ_E − θ_M) dy kalıntısı',s0.res.toExponential(1),'0']);
 rows.push(['Gözlemle karşılaştırma','Dünya, yıllık ortalama','Hadley sınırı','%s°'.replace('%s',f(hh.yH/DEG,0)),'yaklaşık 30° (gözlem)']);
 const uj=uM(OM_E,hh.yH,0);rows.push(['Subtropikal jet','açısal momentum korunumu, sınırda','m/s',f(uj,0),'30–50 (gözlem; eddyler zayıflatır)']);
 const sl=lindzenHou(Object.assign({},E,{y0:6*DEG})),pw=Math.abs(psi(E,sl,(sl.yw+sl.y1)/2)),ps=Math.abs(psi(Object.assign({},E,{y0:6*DEG}),sl,(sl.y1+sl.ys)/2));
 const sw=Math.max(...Array.from({length:60},(_,i)=>Math.abs(psi(Object.assign({},E,{y0:6*DEG}),sl,sl.yw+(sl.y1-sl.yw)*(i+0.5)/60)))),ss=Math.max(...Array.from({length:60},(_,i)=>Math.abs(psi(Object.assign({},E,{y0:6*DEG}),sl,sl.y1+(sl.ys-sl.y1)*(i+0.5)/60))));
 rows.push(['Mevsim (Lindzen–Hou)','ısınma maksimumu 6° K','kış / yaz hücresi genişliği',f((sl.y1-sl.yw)/DEG,1)+'° / '+f((sl.ys-sl.y1)/DEG,1)+'°','kış hücresi geniş']);
 rows.push(['Mevsim (Lindzen–Hou)','ısınma maksimumu 6° K','kış / yaz hücresi şiddet oranı',f(sw/ss,1),'≫ 1']);
 rows.push(['Mevsim (Lindzen–Hou)','ısınma maksimumu 6° K','yükselme kolunun enlemi',f(sl.y1/DEG,1)+'°','6°\'den çok daha kuzeyde']);
 cb&&cb(rows.slice());await new Promise(r=>setTimeout(r,0));
 // inertial oscillations
 for(const lat of[45,57]){const fco=2*OM_E*Math.sin(lat*DEG),I=inertial(lat,0.1,OM_E,3*86400),per=(I.cross[2]-I.cross[1]);
  rows.push(['Eylemsizlik salınımı',lat+'° K, U = 0,1 m/s','periyot (saat): sayısal / 2π/f',f(per/3600,3)+' / '+f(TAU/fco/3600,3),lat===57?'Baltık 1933: ~14 sa':'eşit']);}
 {const lat=45,U=10,fco=2*OM_E*Math.sin(lat*DEG),I=inertial(lat,U,OM_E,40*3600);let mn=1e9,mx=-1e9;for(const q of I.path){mn=Math.min(mn,q[1]);mx=Math.max(mx,q[1]);}
  const sp=Math.hypot(I.final[2],I.final[3]);rows.push(['Eylemsizlik çemberi','45° K, U = 10 m/s','yarıçap (km): sayısal / U/f',f((mx-mn)/2*A_E/1000,1)+' / '+f(U/fco/1000,1),'%2 içinde (f enlemle değişir)']);
  rows.push(['Enerji korunumu','40 saat, sürtünmesiz','hız sapması',Math.abs(sp-U).toExponential(1)+' m/s','0']);}
 {const Om=0.5,T=6,tr=puckRot(1,0,-0.5,0.3-Om*1,Om,T,1e-3);let e=0;for(let i=0;i<tr.length;i+=500){const t=i*1e-3,X=1-0.5*t,Y=0.3*t,c=Math.cos(-Om*t),s=Math.sin(-Om*t);e=Math.max(e,Math.hypot(tr[i][0]-(X*c-Y*s),tr[i][1]-(X*s+Y*c)));}
  rows.push(['Döner tabla','sürtünmesiz disk','dönen çerçevede hesap − dönüştürülmüş düz çizgi',e.toExponential(1),'0']);}
 cb&&cb(rows.slice());return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={hhAnalytic,lindzenHou,thE,thM,uM,psi,rhinesDeg,cellBands,inertial,puckRot,runTests,OM_E,DEG};
