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
 M.w=(k,ref)=>{const w=M.plates[k].w;if(ref===-2){const o=hsOffset(M);return[w[0]+o[0],w[1]+o[1],w[2]+o[2]];}if(ref==null||ref<0)return w;return sub(w,M.plates[ref].w);};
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
// ---- Sürüm 2: sıcak nokta çerçevesi, okyanus tabanı, manyetik şeritler, depremler ----
// Gripp ve Gordon (2002) HS3-NUVEL1A: Pasifik levhası sıcak noktalara göre 61,467°G 90,326°D çevresinde 1,0613°/My
const PA_HS=(()=>{const r=xyz(90.326,-61.467);return r.map(x=>x*1.0613);})();
function hsOffset(M){return sub(PA_HS,M.plates[M.idx.PA].w);}// NNR → sıcak nokta çerçevesi farkı
const HOTSPOTS=[['Hawaii',-155.3,19.4],['Yellowstone',-110.7,44.4],['İzlanda',-17.5,64.4],['Galápagos',-91.5,-0.4],['Réunion',55.7,-21.2],['Afar',41.5,11.5],['Tristan',-12.3,-37.1],['Kerguelen',69.0,-49.0],['Louisville',-138.0,-51.0],['Samoa',-169.0,-14.5],['Society (Tahiti)',-148.1,-18.0],['Azorlar',-28.0,38.5],['Kanarya',-18.0,28.0],['Paskalya',-109.3,-27.1],['Bouvet',3.4,-54.4],['Macdonald',-140.3,-29.0]];
// Hawaii–İmparator zinciri: [ad, boylam, enlem, yaş (My), kaynak notu]
const HAWAII=[['Kīlauea (Büyük Ada)',-155.29,19.41,0.0],['Maui (Haleakalā)',-156.25,20.71,1.1],['Molokaʻi',-157.0,21.13,1.8],['Oʻahu (Waiʻanae)',-158.15,21.45,3.4],['Kauaʻi',-159.5,22.07,5.1],['Nihoa',-161.92,23.06,7.2],['Necker',-164.7,23.58,10.3],['La Pérouse',-166.27,23.77,12.0],['Midway',-177.37,28.2,27.7],['Kōkō guyotu',171.6,35.2,48.1],['Suiko',170.3,44.6,61.0],['Detroit',167.7,51.2,76.0]];
function hawaiiPred(M){const off=hsOffset(M),w=M.plates[M.idx.PA].w.map((x,i)=>x+off[i]);const h=[HAWAII[0][1],HAWAII[0][2]];
 // yaş: bugün Kīlauea'nın üstünde olan noktadan geriye: nokta t My önce sıcak noktadaydı → bugünkü yeri move(hs,+t)
 return HAWAII.map(v=>{let best=0,bd=1e9;for(let t=0;t<=90;t+=0.1){const p=ll(rotV(xyz(h[0],h[1]),w,t));const d=gdist(p,[v[1],v[2]]);if(d<bd){bd=d;best=t;}}return{name:v[0],obs:v[3],pred:best,off:bd,dist:gdist(h,[v[1],v[2]])};});}
// Okyanus tabanı: yarı uzay soğuması ve GDH1 (Stein ve Stein 1992)
const depthHS=t=>2500+350*Math.sqrt(Math.max(0,t));                // Parsons ve Sclater (1977), m
const depthGDH=t=>t<20?2600+365*Math.sqrt(Math.max(0,t)):5651-2473*Math.exp(-0.0278*t);
const heatHS=t=>t<=0?Infinity:510/Math.sqrt(t);                     // mW/m²
const heatGDH=t=>t<=55?510/Math.sqrt(Math.max(1e-6,t)):48+96*Math.exp(-0.0278*t);
const lithoH=t=>2.32*Math.sqrt(1e-6*t*3.156e13)/1000;               // km, κ = 1e-6 m²/s
// Jeomanyetik kutup ters dönmeleri (GTS2012), 0–6,25 My: normal aralıklar
const GPTS=[[0,0.781,'Brunhes'],[0.988,1.072,'Jaramillo'],[1.778,1.945,'Olduvai'],[2.581,3.032,'Gauss'],[3.116,3.207,'Gauss'],[3.33,3.596,'Gauss'],[4.187,4.3,'Cochiti'],[4.493,4.631,'Nunivak'],[4.799,4.896,'Sidufjall'],[4.997,5.235,'Thvera'],[6.033,6.252,'C3An']];
const polarity=t=>{t=Math.abs(t);for(const[a,b]of GPTS)if(t>=a&&t<b)return 1;return-1;};
function anomaly(x,half,smooth){// x km, half: yarı açılma hızı mm/yıl (= km/My); basit ortalamalı (yükseklik etkisi) profil, nT
 const n=24;let s=0;for(let i=-n;i<=n;i++){const xx=x+smooth*i/n;s+=polarity(xx/half)*Math.exp(-3*(i/n)*(i/n));}let z=0;for(let i=-n;i<=n;i++)z+=Math.exp(-3*(i/n)*(i/n));return 300*s/z;}
// Deprem: moment ve büyüklük (Hanks ve Kanamori 1979)
const moment=(L,W,D,mu=3e10)=>mu*L*1e3*W*1e3*D;                    // N·m
const Mw=M0=>2/3*(Math.log10(M0)-9.1);
const energyJ=mw=>10**(1.5*mw+4.8);
function testsV2(M){const rows=[];const off=hsOffset(M);
 const wHS=M.plates[M.idx.PA].w.map((x,i)=>x+off[i]);const r=xyz(-155.3,19.4),v=cross(wHS,r).map(x=>x*KMM);const e=[-Math.sin(-155.3*DEG),Math.cos(-155.3*DEG),0],nn=cross(r,e);const s=Math.hypot(dot(v,e),dot(v,nn)),az=((Math.atan2(dot(v,e),dot(v,nn))/DEG)+360)%360;
 rows.push(['Hawaii üstünde Pasifik hızı','Sıcak nokta çerçevesi (HS3-NUVEL1A)','hız, yön',s.toFixed(0)+' mm/yıl, '+az.toFixed(0)+'°','≈ 100 mm/yıl, ~290–300° (Gripp ve Gordon 2002)']);
 const hp=hawaiiPred(M),ka=hp.find(h=>h.name.startsWith('Kauaʻi'));rows.push(['Hawaii zinciri','Kauaʻi\'nin model yaşı','yaş',ka.pred.toFixed(1).replace('.',',')+' My','5,1 My (K–Ar)']);
 rows.push(['Okyanus derinliği','Yarı uzay soğuması, 64 My','derinlik',(depthHS(64)/1000).toFixed(2).replace('.',',')+' km','5,30 km (Parsons ve Sclater 1977)']);
 rows.push(['Litosfer kalınlığı','100 My yaşlı okyanus, κ = 10⁻⁶ m²/s','2,32 √(κt)',lithoH(100).toFixed(0)+' km','≈ 130 km']);
 const m0=moment(145,20,3.5);rows.push(['Deprem büyüklüğü','1999 Gölcük: 145 km × 20 km, 3,5 m kayma','Mw',Mw(m0).toFixed(2).replace('.',','),'7,6 (USGS)']);
 rows.push(['Isı akısı','GDH1 levha modeli, 100 My yaşlı okyanus','q',heatGDH(100).toFixed(0)+' mW/m²','≈ 54 mW/m² (Stein ve Stein 1992)']);
 let asym=0;for(let x=-200;x<=200;x+=10)asym=Math.max(asym,Math.abs(anomaly(x,25,8)-anomaly(-x,25,8)));rows.push(['Manyetik şeritler','Sırtın iki yanı, 25 mm/yıl','en büyük asimetri',asym.toFixed(1).replace('.',',')+' nT','0 (Vine ve Matthews 1963)']);
 return rows;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={hawaiiPred,testsV2,hsOffset,HOTSPOTS,HAWAII,depthHS,depthGDH,heatHS,heatGDH,lithoH,GPTS,polarity,anomaly,moment,Mw,energyJ,makeModel,checks,pairSeries,PAIRS,CITIES,gdist,xyz,ll,rotV};
