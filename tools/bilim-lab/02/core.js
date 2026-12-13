/*CORE-START*/
const DEG=Math.PI/180,KMM=6371e6*DEG/1e6,RE=6371;
const xyz=(lon,lat)=>[Math.cos(lat*DEG)*Math.cos(lon*DEG),Math.cos(lat*DEG)*Math.sin(lon*DEG),Math.sin(lat*DEG)];
const ll=v=>[Math.atan2(v[1],v[0])/DEG,Math.asin(Math.max(-1,Math.min(1,v[2])))/DEG];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const nrm=a=>Math.hypot(a[0],a[1],a[2]);
function rotV(v,w,t){const m=nrm(w);if(m<1e-12||t===0)return v;const k=[w[0]/m,w[1]/m,w[2]/m],a=m*t*DEG,c=Math.cos(a),s=Math.sin(a),kv=cross(k,v),d=dot(k,v)*(1-c);
 return[v[0]*c+kv[0]*s+k[0]*d,v[1]*c+kv[1]*s+k[1]*d,v[2]*c+kv[2]*s+k[2]*d];}
function makeModel(data){const M={plates:data.plates,idx:{},grid:new Uint8Array(360*180)};data.plates.forEach((p,i)=>M.idx[p.c]=i);
 let o=0;for(let i=0;i<data.grid.length;i+=2){M.grid.fill(data.grid[i],o,o+data.grid[i+1]);o+=data.grid[i+1];}
 M.at=(lon,lat)=>{let i=Math.floor(((lon+180)%360+360)%360),j=Math.min(179,Math.max(0,Math.floor(lat+90)));const k=M.grid[j*360+i];return k===255?-1:k;};
 M.w=(k,ref)=>{const w=M.plates[k].w;if(ref==null||ref<0)return w;return sub(w,M.plates[ref].w);};
 M.vel=(lon,lat,k,ref)=>{const r=xyz(lon,lat),v=cross(M.w(k,ref),r).map(x=>x*KMM);const e=[-Math.sin(lon*DEG),Math.cos(lon*DEG),0],n=cross(r,e);const ve=dot(v,e),vn=dot(v,n);
  return{ve,vn,s:Math.hypot(ve,vn),az:((Math.atan2(ve,vn)/DEG)+360)%360};};
 M.move=(lon,lat,k,t,ref)=>ll(rotV(xyz(lon,lat),M.w(k,ref),t));
 M.netRot=()=>{const Q=[0,0,0];let A=0;for(let j=0;j<180;j++){const la=j-89.5,cw=Math.cos(la*DEG)*DEG*DEG;for(let i=0;i<360;i++){const k=M.grid[j*360+i];if(k===255)continue;const r=xyz(i-179.5,la),w=M.plates[k].w,d=dot(w,r);for(let c=0;c<3;c++)Q[c]+=(w[c]-d*r[c])*cw;A+=cw;}}return Q.map(x=>x/(8*Math.PI/3));};
 return M;}
function gdist(a,b){return RE*Math.acos(Math.max(-1,Math.min(1,dot(xyz(a[0],a[1]),xyz(b[0],b[1])))));}
const CITIES=[['New York',-74.0,40.71,'NA'],['Lizbon',-9.14,38.72,'EU'],['Recife',-34.88,-8.05,'SA'],['Lagos',3.38,6.52,'AF'],['Mumbai',72.88,19.08,'IN'],['Pekin',116.4,39.9,'EU'],['Los Angeles',-118.24,34.05,'PA'],['San Francisco',-122.42,37.77,'NA'],['Ankara',32.86,39.93,'AT'],['Berlin',13.4,52.52,'EU'],['Sidney',151.21,-33.87,'AU'],['Cakarta',106.85,-6.2,'SU'],['İstanbul',28.98,41.01,'EU'],['İzmir',27.14,38.42,'AS'],['Reykjavik',-21.94,64.15,'NA'],['Honolulu',-157.86,21.31,'PA'],['Tokyo',139.69,35.69,'OK'],['Lima',-77.04,-12.05,'SA']];
const PAIRS=[[0,1,'Atlantik (New York–Lizbon)'],[2,3,'Güney Atlantik (Recife–Lagos)'],[4,5,'Hindistan–Asya (Mumbai–Pekin)'],[6,7,'San Andreas (Los Angeles–San Francisco)'],[8,9,'Anadolu (Ankara–Berlin)'],[10,11,'Avustralya–Asya (Sidney–Cakarta)']];
function pairSeries(M,ref,t0,t1,dt){const out=[];for(const[a,b]of PAIRS){const A=CITIES[a],B=CITIES[b],ka=M.idx[A[3]],kb=M.idx[B[3]],d0=gdist([A[1],A[2]],[B[1],B[2]]);const s=[];
 for(let t=t0;t<=t1+1e-9;t+=dt){s.push([t,gdist(M.move(A[1],A[2],ka,t,ref),M.move(B[1],B[2],kb,t,ref))-d0]);}out.push(s);}return out;}
function checks(M,B){const rows=[];const nr=M.netRot();rows.push(['Net dönme yok (NNR) koşulu','Tüm levhalar, 1°×1° ızgara','|Ω| (°/My)',nrm(nr).toExponential(1),'≈ 0']);
 const EU=M.idx.EU,AF=M.idx.AF,NA=M.idx.NA,PA=M.idx.PA,IN=M.idx.IN;
 let v=M.vel(32.86,39.93,M.idx.AT,EU);rows.push(['Anadolu (Ankara) – Avrasya\'ya göre','GPS: ~20–25 mm/yıl batıya (Reilinger vd. 2006)','hız, yön',v.s.toFixed(1)+' mm/yıl, '+v.az.toFixed(0)+'°','≈ 20–25, ~250–290°']);
 v=M.vel(-42,30,NA,AF);rows.push(['Orta Atlantik sırtı, 30°K','K. Amerika – Afrika açılma hızı','tam açılma hızı',v.s.toFixed(1)+' mm/yıl','≈ 22–25']);
 v=M.vel(-120.5,36,PA,NA);rows.push(['San Andreas fayı','Pasifik – K. Amerika','göreli hız',v.s.toFixed(1)+' mm/yıl','≈ 45–50']);
 v=M.vel(85,28,IN,EU);rows.push(['Himalaya cephesi','Hindistan – Avrasya','yaklaşma hızı',v.s.toFixed(1)+' mm/yıl','≈ 35–50']);
 v=M.vel(151.2,-33.9,M.idx.AU,-1);v=M.vel(27.14,38.42,M.idx.AS,EU);rows.push(['Ege (İzmir) – Avrasya\'ya göre','GPS: ~25–35 mm/yıl güneybatıya','hız, yön',v.s.toFixed(1)+' mm/yıl, '+v.az.toFixed(0)+'°','≈ 25–35, ~200–240°']);
 v=M.vel(151.2,-33.9,M.idx.AU,-1);rows.push(['Sidney (NNR)','Avustralya levhası mutlak hızı','hız, yön',v.s.toFixed(1)+' mm/yıl, '+v.az.toFixed(0)+'°','≈ 55–60, KKD']);
 if(B)rows.push(['Wegener yapbozu','G. Amerika kıyısını Afrika\'ya en iyi oturtan dönme','kutup, açı',B.pole[0].toFixed(1)+'°K '+Math.abs(B.pole[1]).toFixed(1)+'°B, '+B.pole[2].toFixed(1)+'°','44,0°K 30,6°B, 57° (Bullard 1965)']);
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={makeModel,checks,pairSeries,PAIRS,CITIES,gdist,xyz,ll,rotV};
