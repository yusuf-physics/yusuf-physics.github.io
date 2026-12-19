/*CORE-START*/
// ---------- Bilim Lab 24 · DNA'dan proteine: çekirdek ----------
// Diziler NCBI RefSeq / GenBank kayıtlarından alındı (CDS, 5′→3′ kodlayan zincir).
// HBB: NM_000518.5 (c.1–444) · INS: NM_000207.3 (c.1–333) · GFP: M62653.1 (Aequorea victoria, c.1–717) · CFTR: NM_000492.4 c.1471–1560 (kodon 491–520)
const SEQ={
 HBB:'ATGGTGCATCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCCCTGTGGGGCAAGGTGAACGTGGATGAAGTTGGTGGTGAGGCCCTGGGCAGGCTGCTGGTGGTCTACCCTTGGACCCAGAGGTTCTTTGAGTCCTTTGGGGATCTGTCCACTCCTGATGCTGTTATGGGCAACCCTAAGGTGAAGGCTCATGGCAAGAAAGTGCTCGGTGCCTTTAGTGATGGCCTGGCTCACCTGGACAACCTCAAGGGCACCTTTGCCACACTGAGTGAGCTGCACTGTGACAAGCTGCACGTGGATCCTGAGAACTTCAGGCTCCTGGGCAACGTGCTGGTCTGTGTGCTGGCCCATCACTTTGGCAAAGAATTCACCCCACCAGTGCAGGCTGCCTATCAGAAAGTGGTGGCTGGTGTGGCTAATGCCCTGGCCCACAAGTATCACTAA',
 INS:'ATGGCCCTGTGGATGCGCCTCCTGCCCCTGCTGGCGCTGCTGGCCCTCTGGGGACCTGACCCAGCCGCAGCCTTTGTGAACCAACACCTGTGCGGCTCACACCTGGTGGAAGCTCTCTACCTAGTGTGCGGGGAACGAGGCTTCTTCTACACACCCAAGACCCGCCGGGAGGCAGAGGACCTGCAGGTGGGGCAGGTGGAGCTGGGCGGGGGCCCTGGTGCAGGCAGCCTGCAGCCCTTGGCCCTGGAGGGGTCCCTGCAGAAGCGTGGCATTGTGGAACAATGCTGTACCAGCATCTGCTCCCTCTACCAGCTGGAGAACTACTGCAACTAG',
 GFP:'ATGAGTAAAGGAGAAGAACTTTTCACTGGAGTTGTCCCAATTCTTGTTGAATTAGATGGTGATGTTAATGGGCACAAATTTTCTGTCAGTGGAGAGGGTGAAGGTGATGCAACATACGGAAAACTTACCCTTAAATTTATTTGCACTACTGGAAAACTACCTGTTCCATGGCCAACACTTGTCACTACTTTCTCTTATGGTGTTCAATGCTTTTCAAGATACCCAGATCATATGAAACAGCATGACTTTTTCAAGAGTGCCATGCCCGAAGGTTATGTACAGGAAAGAACTATATTTTTCAAAGATGACGGGAACTACAAGACACGTGCTGAAGTCAAGTTTGAAGGTGATACCCTTGTTAATAGAATCGAGTTAAAAGGTATTGATTTTAAAGAAGATGGAAACATTCTTGGACACAAATTGGAATACAACTATAACTCACACAATGTATACATCATGGCAGACAAACAAAAGAATGGAATCAAAGTTAACTTCAAAATTAGACACAACATTGAAGATGGAAGCGTTCAACTAGCAGACCATTATCAACAAAATACTCCAATTGGCGATGGCCCTGTCCTTTTACCAGACAACCATTACCTGTCCACACAATCTGCCCTTTCGAAAGATCCCAACGAAAAGAGAGACCACATGGTCCTTCTTGAGTTTGTAACAGCTGCTGGGATTACACATGGCATGGATGAACTATACAAATAA',
 CFTR:'TGTTCTCAGTTTTCCTGGATTATGCCTGGCACCATTAAAGAAAATATCATCTTTGGTGTTTCCTATGATGAATATAGATACAGAAGCGTC'};
// NCBI'nin kendi çevirileri (karşılaştırma için): NP_000509.1, NP_000198.1, AAA27721.1 (= UniProt P42212), NP_000483.3 491–520
const NCBI_PROT={HBB:'MVHLTPEEKSAVTALWGKVNVDEVGGEALGRLLVVYPWTQRFFESFGDLSTPDAVMGNPKVKAHGKKVLGAFSDGLAHLDNLKGTFATLSELHCDKLHVDPENFRLLGNVLVCVLAHHFGKEFTPPVQAAYQKVVAGVANALAHKYH',INS:'MALWMRLLPLLALLALWGPDPAAAFVNQHLCGSHLVEALYLVCGERGFFYTPKTRREAEDLQVGQVELGGGPGAGSLQPLALEGSLQKRGIVEQCCTSICSLYQLENYCN',GFP:'MSKGEELFTGVVPILVELDGDVNGHKFSVSGEGEGDATYGKLTLKFICTTGKLPVPWPTLVTTFSYGVQCFSRYPDHMKQHDFFKSAMPEGYVQERTIFFKDDGNYKTRAEVKFEGDTLVNRIELKGIDFKEDGNILGHKLEYNYNSHNVYIMADKQKNGIKVNFKIRHNIEDGSVQLADHYQQNTPIGDGPVLLPDNHYLSTQSALSKDPNEKRDHMVLLEFVTAAGITHGMDELYK',CFTR:'CSQFSWIMPGTIKENIIFGVSYDEYRYRSV'};
// NCBI genetik kod tablosu 1 (standart kod), baz sırası T C A G
const AAS='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG',BS='TCAG';
const CODE={};for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<4;k++)CODE[BS[i]+BS[j]+BS[k]]=AAS[16*i+4*j+k];
// amino asitler: üç harf, Türkçe ad, sınıf (ap: apolar, po: polar yüksüz, pz: pozitif, ng: negatif), ortalama kalıntı kütlesi (Da)
const AA={G:['Gly','Glisin','ap',57.0519],A:['Ala','Alanin','ap',71.0788],V:['Val','Valin','ap',99.1326],L:['Leu','Lösin','ap',113.1594],I:['Ile','İzolösin','ap',113.1594],
 M:['Met','Metiyonin','ap',131.1926],P:['Pro','Prolin','ap',97.1167],F:['Phe','Fenilalanin','ap',147.1766],W:['Trp','Triptofan','ap',186.2132],
 S:['Ser','Serin','po',87.0782],T:['Thr','Treonin','po',101.1051],C:['Cys','Sistein','po',103.1388],N:['Asn','Asparajin','po',114.1038],Q:['Gln','Glutamin','po',128.1307],Y:['Tyr','Tirozin','po',163.1760],
 K:['Lys','Lizin','pz',128.1741],R:['Arg','Arjinin','pz',156.1875],H:['His','Histidin','pz',137.1411],D:['Asp','Aspartik asit','ng',115.0886],E:['Glu','Glutamik asit','ng',129.1155],'*':['Ter','Durdurma','st',0]};
const WATER=18.01528;
const COMP={A:'T',T:'A',G:'C',C:'G',N:'N'};
const clean=s=>String(s).toUpperCase().replace(/U/g,'T').replace(/[^ACGT]/g,'');
const revcomp=s=>{let o='';for(let i=s.length-1;i>=0;i--)o+=COMP[s[i]]||'N';return o;};
const compl=s=>s.replace(/[ACGT]/g,c=>COMP[c]);
const toRNA=s=>s.replace(/T/g,'U');
const aaOf=c=>CODE[c]||'?';
const three=a=>(AA[a]||['?'])[0];
const supE=v=>{const e=Math.round(Math.log10(v));return tr0(v/10**e)+' × 10'+String(e).replace('-','⁻').replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);};const tr0=v=>v.toFixed(2).replace(/\.?0+$/,'').replace('.',',');
function gc(s){if(!s.length)return 0;let n=0;for(const c of s)if(c==='G'||c==='C')n++;return n/s.length;}
function mass(p){if(!p.length)return 0;let m=WATER;for(const a of p)m+=AA[a]?AA[a][3]:0;return m;}
// başlangıç: 'atg' = dizideki ilk ATG (tarama modeli, basitleştirilmiş), 'bas' = seçilen çerçevenin başı
function findStart(s,mode,frame){if(mode==='atg'){const i=s.indexOf('ATG');return i;}return frame||0;}
// st'den itibaren durdurma kodonuna kadar oku
function readORF(s,st){const cod=[];let stop=-1,prot='';if(st<0)return{st,cod,stop,prot};
 for(let i=st;i+3<=s.length;i+=3){const c=s.substr(i,3),a=aaOf(c);cod.push({i,c,a});if(a==='*'){stop=i;break;}prot+=a;}return{st,cod,stop,prot};}
function frameAA(s,f){let o='';for(let i=f;i+3<=s.length;i+=3)o+=aaOf(s.substr(i,3));return o;}
function allORFs(s,minAA){minAA=minAA||1;const out=[];for(let f=0;f<3;f++){let i=f;while(i+3<=s.length){if(s.substr(i,3)==='ATG'){const o=readORF(s,i);if(o.prot.length>=minAA)out.push({f,st:i,len:o.prot.length,stop:o.stop});i=o.stop>=0?o.stop+3:s.length;}else i+=3;}}return out;}
// ---------- mutasyon sınıflaması (HGVS benzeri gösterim) ----------
function diffSeq(a,b){let p=0;const m=Math.min(a.length,b.length);while(p<m&&a[p]===b[p])p++;let q=0;while(q<m-p&&a[a.length-1-q]===b[b.length-1-q])q++;return{p,ra:a.slice(p,a.length-q),mb:b.slice(p,b.length-q)};}
function cnum(i,st,c0){let v=i-st+c0;return v<=0?String(v-1):String(v);}
function hgvsC(d,st,c0){if(!d.ra.length&&!d.mb.length)return'c.=';const a=cnum(d.p,st,c0),b=cnum(d.p+d.ra.length-1,st,c0);
 if(d.ra.length===1&&d.mb.length===1)return'c.'+a+d.ra+'>'+d.mb;
 if(!d.mb.length)return'c.'+(d.ra.length===1?a:a+'_'+b)+'del';
 if(!d.ra.length)return'c.'+cnum(d.p-1,st,c0)+'_'+a+'ins'+d.mb;
 return'c.'+(d.ra.length===1?a:a+'_'+b)+'delins'+d.mb;}
function hgvsP(Pr,Pm,a0,kind,mStopFound){if(Pr===Pm)return'p.(=)';let k=0;while(k<Pr.length&&k<Pm.length&&Pr[k]===Pm[k])k++;const n=i=>i+a0;
 if(kind==='kayma'){if(k>=Pm.length)return'p.'+three(Pr[k])+n(k)+'Ter';const N=mStopFound?Pm.length-k+1:'?';return'p.'+three(Pr[k])+n(k)+three(Pm[k])+'fsTer'+N;}
 if(kind==='durkayip'){return'p.Ter'+n(Pr.length)+three(Pm[Pr.length])+'extTer'+(mStopFound?Pm.length-Pr.length:'?');}
 if(k>=Pm.length&&Pm.length<Pr.length&&kind!=='cerceveici')return'p.'+three(Pr[k])+n(k)+'Ter';
 let s=0;while(s<Pr.length-k&&s<Pm.length-k&&Pr[Pr.length-1-s]===Pm[Pm.length-1-s])s++;
 const dr=Pr.slice(k,Pr.length-s),im=Pm.slice(k,Pm.length-s);
 if(dr.length===1&&im.length===1)return'p.'+three(dr)+n(k)+three(im);
 if(dr.length===im.length&&kind==='yanlis'){const L=[];for(let i=0;i<dr.length;i++)if(dr[i]!==im[i])L.push(three(dr[i])+n(k+i)+three(im[i]));return'p.['+L.join(';')+']';}
 const rng=dr.length===1?three(dr)+n(k):three(dr[0])+n(k)+'_'+three(dr[dr.length-1])+n(k+dr.length-1);
 if(!im.length)return'p.'+rng+'del';
 if(!dr.length)return'p.'+three(Pr[k-1])+n(k-1)+'_'+three(Pr[k])+n(k)+'ins'+[...im].map(three).join('');
 return'p.'+rng+'delins'+[...im].map(three).join('');}
const KIND={yok:'Değişiklik yok',sessiz:'Sessiz (eşanlamlı)',yanlis:'Yanlış anlamlı (missense)',anlamsiz:'Anlamsız (nonsense)',kayma:'Çerçeve kayması',cerceveici:'Çerçeve içi indel',baskayip:'Başlangıç kodonu kaybı',durkayip:'Durdurma kodonu kaybı',kodlamayan:'Kodlamayan bölgede'};
function classify(ref,mut,st,c0,a0){c0=c0||1;a0=a0||1;const d=diffSeq(ref,mut),R=readORF(ref,st),Pr=R.prot;
 const out={d,c:hgvsC(d,st,c0),Pr,Pm:Pr,kind:'yok',p:'p.(=)',dl:d.mb.length-d.ra.length,stM:st};if(ref===mut)return out;
 const cdsEnd=R.stop>=0?R.stop+3:ref.length,e=d.p+d.ra.length;
 if(e<=st&&d.p<st){out.stM=st+out.dl;const M=readORF(mut,out.stM);out.Pm=M.prot;out.kind=M.prot===Pr?'kodlamayan':'yanlis';out.p=M.prot===Pr?'p.(=)':hgvsP(Pr,M.prot,a0,'yanlis',M.stop>=0);return out;}
 if(d.p>=cdsEnd){out.kind='kodlamayan';return out;}
 if(d.p<st+3&&e>st&&mut.substr(st,3)!=='ATG'&&ref.substr(st,3)==='ATG'){out.kind='baskayip';out.Pm='';out.p='p.Met'+a0+'?';return out;}
 const M=readORF(mut,st);out.Pm=M.prot;const Pm=M.prot;
 if(out.dl%3!==0)out.kind='kayma';
 else if(Pm===Pr)out.kind='sessiz';
 else if(out.dl===0){if(Pm.length<Pr.length&&Pr.startsWith(Pm.slice(0,Pm.length)))out.kind='anlamsiz';else if(Pm.length>Pr.length&&Pm.startsWith(Pr))out.kind='durkayip';else if(Pm.length<Pr.length)out.kind='anlamsiz';else out.kind='yanlis';}
 else out.kind='cerceveici';
 out.p=hgvsP(Pr,Pm,a0,out.kind,M.stop>=0);out.mStop=M.stop;return out;}
// ---------- genetik kodun istatistiği ----------
function subStats(){const pos=[[0,0,0],[0,0,0],[0,0,0]],tt={ts:[0,0,0],tv:[0,0,0]};const ts=(x,y)=>('AG'.includes(x)&&'AG'.includes(y))||('CT'.includes(x)&&'CT'.includes(y));
 for(const c in CODE){const a=CODE[c];if(a==='*')continue;for(let p=0;p<3;p++)for(const b of BS){if(b===c[p])continue;const x=CODE[c.slice(0,p)+b+c.slice(p+1)],k=x===a?0:x==='*'?2:1;pos[p][k]++;(ts(c[p],b)?tt.ts:tt.tv)[k]++;}}
 const tot=[0,1,2].map(k=>pos[0][k]+pos[1][k]+pos[2][k]);return{pos,tot,n:tot[0]+tot[1]+tot[2],tt};}
function neighbors(c){const a=CODE[c],o=[];for(let p=0;p<3;p++)for(const b of BS){if(b===c[p])continue;const d=c.slice(0,p)+b+c.slice(p+1),x=CODE[d];o.push({p,c:d,a:x,k:a==='*'?(x==='*'?0:3):x===a?0:x==='*'?2:1});}return o;}
function degeneracy(){const n={};for(const c in CODE){const a=CODE[c];n[a]=(n[a]||0)+1;}return n;}
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
// bir genin kodlayan bölgesinde rastgele tek baz değişimleri: [sessiz, yanlış anlamlı, anlamsız]
function randomSubs(s,st,n,rng){const R=readORF(s,st),L=R.cod.filter(q=>q.a!=='*'),cnt=[0,0,0];if(!L.length)return cnt;
 for(let j=0;j<n;j++){const q=L[Math.floor(rng()*L.length)],p=Math.floor(rng()*3);let b;do b=BS[Math.floor(rng()*4)];while(b===q.c[p]);const x=CODE[q.c.slice(0,p)+b+q.c.slice(p+1)];cnt[x===q.a?0:x==='*'?2:1]++;}return cnt;}
// ---------- hızlar (BioNumbers; bkz. sayfa) ----------
const ORG={eco:{n:'E. coli (37 °C)',rep:1000,tx:50,tl:20,okz:'1000–2000'},hum:{n:'İnsan hücresi',rep:40,tx:60,tl:6,okz:'100–200'}};
const ECOLI_BP=4641652,CHR1_BP=248956422;
const repMinutes=(bp,rate,forks)=>bp/(forks*rate)/60;
// ---------- süreç motoru: animasyon ve testler aynı kodu kullanır ----------
// mode: 'rep' replikasyon, 'tx' transkripsiyon, 'tl' translasyon. Zaman t gerçek biyolojik saniye.
function Proc(mode,seq,o){o=o||{};this.mode=mode;this.seq=seq;this.N=seq.length;this.rate=o.rate||50;this.t=0;this.done=false;this.hist=[[0,0]];
 if(mode==='tl'){const R=readORF(seq,o.st??seq.indexOf('ATG'));this.orf=R;this.nAA=R.prot.length;this.chain='';this.cycle=-1;this.phase=0;this.released=false;this.hasStop=R.stop>=0;if(this.nAA>0){this.chain=R.prot[0];}else this.done=true;}
 if(mode==='rep'){this.Lf=o.Lf||12;this.D=o.D||0;this.nF=Math.ceil(this.N/this.Lf);this.err=o.err||0;this.proof=o.proof!==false;this.mmr=o.mmr!==false;const r=mulberry(o.seed||11);
  this.u=Array.from({length:this.N*2},()=>[r(),r(),r(),Math.floor(r()*3)]);this.ev={made:0,proof:0,mmr:0};this.mis=new Map();this.prim=new Set();}}
Proc.prototype.len=function(){if(this.mode==='tl')return this.chain.length;if(this.mode==='tx')return Math.min(this.N,Math.floor(this.rate*this.t));return Math.min(this.N,Math.floor(this.rate*this.t));};
Proc.prototype.fork=function(){return Math.min(this.N,this.rate*this.t);};
// öncü zincir: çatalla birlikte sürekli; geri kalan zincir: j. Okazaki parçası çatal (j+1)Lf'ye ulaşınca başlar, sola doğru uzar
Proc.prototype.frag=function(j){const a=j*this.Lf,b=Math.min(this.N,(j+1)*this.Lf),t0=(b+this.D)/this.rate;const s=Math.max(0,Math.min(b-a,this.rate*(this.t-t0)));return{a,b,s,done:s>=b-a-1e-9};};
Proc.prototype.step=function(dt){if(this.done)return;this.t+=dt;const r=this.rate;
 if(this.mode==='tx'){if(r*this.t>=this.N){this.t=this.N/r;this.done=true;}}
 else if(this.mode==='tl'){const tEnd=(this.nAA-1+(this.hasStop?1:0))/r;const c=Math.floor(r*this.t+1e-9);this.phase=r*this.t-c;
  while(this.chain.length<Math.min(this.nAA,1+c))this.chain+=this.orf.prot[this.chain.length];this.cycle=c;
  if(this.t>=tEnd){this.t=tEnd;this.chain=this.orf.prot;this.released=this.hasStop;this.done=true;this.phase=1;}}
 else if(this.mode==='rep'){const F=this.fork();
  // hata modeli (görselleştirme): her yeni bazda olasılık err ile yanlış eşleşme; düzeltme okuması 100'de 99'unu, eşleşmeme onarımı kalanların 1000'de 999'unu düzeltir
  const upto=Math.floor(F);for(let i=this.done_i||0;i<upto;i++){this.mk(i,0);}this.done_i=Math.max(this.done_i||0,upto);
  for(let j=0;j<this.nF;j++){const f=this.frag(j);const n=Math.floor(f.s);for(let q=(this.fd||[])[j]||0;q<n;q++)this.mk(this.N+f.b-1-q,1);(this.fd||(this.fd=[]))[j]=Math.max((this.fd[j]||0),n);}
  if(this.mmr)for(const[k,m]of this.mis){if(!m.fixed&&m.stage===1&&this.t-m.t>this.Lf*1.5/r&&!m.keep){m.fixed=true;m.how='mmr';this.ev.mmr++;}}
  let all=F>=this.N;for(let j=0;j<this.nF&&all;j++)if(!this.frag(j).done)all=false;if(all){this.done=true;if(this.mmr)for(const[k,m]of this.mis)if(!m.fixed&&!m.keep){m.fixed=true;m.how='mmr';this.ev.mmr++;}}}
 const L=this.mode==='rep'?Math.floor(this.fork()):this.len(),h=this.hist[this.hist.length-1];if(L!==h[1]||this.done)this.hist.push([this.t,L]);};
// k < N: öncü zincir bazı k; k ≥ N: geri kalan zincir bazı k − N
Proc.prototype.mk=function(k,lag){const u=this.u[k];if(u[0]>=this.err)return;this.ev.made++;const m={t:this.t,stage:1,fixed:false,lag,alt:u[3]};
 if(this.proof&&u[1]>=0.01){m.fixed=true;m.how='proof';this.ev.proof++;}else if(!this.mmr||u[2]<0.001)m.keep=true;this.mis.set(k,m);};
Proc.prototype.remaining=function(){let n=0;for(const[,m]of this.mis)if(!m.fixed)n++;return n;};
Proc.prototype.ligated=function(j){if(j>=this.nF-1)return false;return this.frag(j).done&&this.frag(j+1).done;};
// ===== testler =====
async function runTests(cb){const rows=[];const push=r=>{rows.push(r);cb&&cb(rows.slice());};const f=(v,d)=>v.toFixed(d).replace('.',',').replace('-','−');const tick=()=>new Promise(r=>setTimeout(r,0));
 const cs=Object.keys(CODE),sense=cs.filter(c=>CODE[c]!=='*'),aas=new Set(sense.map(c=>CODE[c]));
 push(['Genetik kod','NCBI tablo 1','kodon / anlamlı / durdurma / amino asit',cs.length+' / '+sense.length+' / '+(cs.length-sense.length)+' / '+aas.size,'64 / 61 / 3 / 20']);
 {const D=degeneracy(),g={};for(const a in D)if(a!=='*')(g[D[a]]=g[D[a]]||[]).push(a);const s=[6,4,3,2,1].map(k=>k+': '+(g[k]||[]).sort().join('')).join(' · ');
  push(['Kodon sayıları (dejenerelik)','amino asit başına kodon','kodon sayısı: amino asitler',s,'6: LRS · 4: AGPTV · 3: I · 2: CDEFHKNQY · 1: MW']);}
 for(const[k,acc]of[['HBB','NM_000518.5 → NP_000509.1'],['INS','NM_000207.3 → NP_000198.1'],['GFP','M62653.1 → AAA27721.1 (= UniProt P42212)'],['CFTR','NM_000492.4 c.1471–1560 → NP_000483.3 491–520']]){
  const s=SEQ[k],st=k==='CFTR'?0:findStart(s,'atg'),P=readORF(s,st).prot,Q=NCBI_PROT[k];let m=0;for(let i=0;i<Math.max(P.length,Q.length);i++)if(P[i]===Q[i])m++;
  push(['Çeviri: '+k,acc,'eşleşen kalıntı',m+' / '+Q.length+(P===Q?' (aynı)':' (FARKLI)'),Q.length+' / '+Q.length]);}
 {const r=mulberry(5);let ok=0,ok2=0;for(let n=0;n<10000;n++){const L=1+Math.floor(r()*60);let s='';for(let i=0;i<L;i++)s+=BS[Math.floor(r()*4)];if(revcomp(revcomp(s))===s)ok++;const tmpl=revcomp(s);if(toRNA(revcomp(tmpl))===toRNA(s)&&compl(compl(s))===s)ok2++;}
  push(['Ters tümleyen','10 000 rastgele dizi','rc(rc(s)) = s · kalıptan mRNA = kodlayan (T→U)',ok+' · '+ok2,'10000 · 10000']);}
 push(['Kalıntı kütlesi','ortalama izotop kütleleri','HBB / INS / GFP (Da)',[mass(NCBI_PROT.HBB),mass(NCBI_PROT.INS),mass(NCBI_PROT.GFP)].map(v=>f(v,0).replace(/\B(?=(\d{3})+$)/g,'.')).join(' / '),'15.998 / 11.981 / 26.886 (UniProt P68871, P01308, P42212)']);
 {const S=subStats(),p=k=>f(100*S.tot[k]/S.n,1);push(['Tek baz değişimlerinin etkisi','61 anlamlı kodon × 9 değişim','sessiz / yanlış anlamlı / anlamsız',S.tot.join(' / ')+' (%'+p(0)+' / %'+p(1)+' / %'+p(2)+')','549 değişim: 134 / 392 / 23']);
  push(['Kodon konumuna göre sessiz oran','1., 2., 3. konum','sessiz değişim',S.pos.map(q=>'%'+f(100*q[0]/183,1)).join(' / '),'2. konumda hiç yok; 3. konumda çoğunluk (yalpalama)']);
  const r=mulberry(3);const cnt=[0,0,0];const N=200000;for(let n=0;n<N;n++){const c=sense[Math.floor(r()*61)],p=Math.floor(r()*3);let b;do b=BS[Math.floor(r()*4)];while(b===c[p]);const x=CODE[c.slice(0,p)+b+c.slice(p+1)];cnt[x===CODE[c]?0:x==='*'?2:1]++;}
  push(['Monte Carlo','200 000 rastgele değişim','sessiz / yanlış anlamlı / anlamsız','%'+cnt.map(v=>f(100*v/N,2)).join(' / %'),'%'+S.tot.map(v=>f(100*v/S.n,2)).join(' / %')+' (kesin)']);}
 await tick();
 const sub=(s,i,b)=>s.slice(0,i)+b+s.slice(i+1),del=(s,a,b)=>s.slice(0,a)+s.slice(b);const H=SEQ.HBB;
 for(const[nm,mut,exp]of[['Orak hücre (HbS)',sub(H,19,'T'),'c.20A>T · p.Glu7Val (ClinVar 15333)'],['HbC',sub(H,18,'A'),'c.19G>A · p.Glu7Lys (ClinVar 15126)'],['β-talasemi kodon 39',sub(H,117,'T'),'c.118C>T · p.Gln40Ter (ClinVar 15402)'],['β-talasemi kodon 8 (−AA)',del(H,24,26),'c.25_26del · p.Lys9fs (ClinVar 15413)']]){
  const C=classify(H,mut,0,1,1);push(['Mutasyon: '+nm,'HBB',KIND[C.kind],C.c+' · '+C.p,exp]);}
 {const s=SEQ.CFTR,m=s.slice(0,50)+s.slice(53);const C=classify(s,m,0,1471,491);push(['Mutasyon: ΔF508','CFTR c.1521_1523delCTT',KIND[C.kind],C.c+' · '+C.p,'c.1521_1523del · p.Phe508del (ClinVar 7105)']);}
 await tick();
 push(['E. coli genom replikasyonu','4 641 652 bp, 2 çatal, 1000 nt/s','süre (dakika)',f(repMinutes(ECOLI_BP,1000,2),1),'C ≈ 40 dk (Cooper ve Helmstetter 1968)']);
 push(['İnsan 1. kromozomu tek orijinle','248 956 422 bp, 2 çatal, 40 nt/s','süre (gün)',f(repMinutes(CHR1_BP,40,2)/1440,1),'≥ 20 gün → binlerce orijin gerekir (Méchali 2010)']);
 {const err=[1e-5,1e-2,1e-3],tot=err[0]*err[1]*err[2];push(['Replikasyon doğruluğu','seçicilik × düzeltme okuması × eşleşmeme onarımı','hata / baz · hata / E. coli genomu',supE(tot)+' · '+f(tot*ECOLI_BP,4),'≈ 10⁻¹⁰ / bp (BioNumbers 111229)']);}
 {// süreç motoru: rastgele adımlarla translasyon
  const r=mulberry(9),Pt=new Proc('tl',H,{rate:20,st:0});let steps=0;const mid=[];while(!Pt.done&&steps<1e6){Pt.step(0.002+0.02*r());steps++;if(Pt.t<3&&Pt.t>2.9)mid.push(Pt.chain.length-Math.min(147,1+Math.floor(20*Pt.t+1e-9)));}
  push(['Translasyon motoru','HBB, 20 aa/s, rastgele zaman adımları','protein · süre (s) · ara sapma',(Pt.chain===NCBI_PROT.HBB?'147 aa, NCBI ile aynı':'FARKLI')+' · '+f(Pt.t,3)+' · '+Math.max(0,...mid.map(Math.abs)),'147 aa · 147/20 = 7,350 · 0']);
  const Pr=new Proc('rep',H,{rate:1000,Lf:12,err:0});let n=0;while(!Pr.done&&n<1e6){Pr.step(1e-4+1e-3*r());n++;}let lag=0,lig=0;for(let j=0;j<Pr.nF;j++){lag+=Pr.frag(j).s;if(Pr.ligated(j))lig++;}
  push(['Replikasyon motoru','HBB 444 bp, 12 nt Okazaki parçaları','öncü / geri kalan zincir (nt) · birleşen uç',f(Pr.fork(),0)+' / '+f(lag,0)+' · '+lig+' / '+(Pr.nF-1),'444 / 444 · '+(Pr.nF-1)+' / '+(Pr.nF-1)]);
  const Pe=new Proc('rep',SEQ.GFP,{rate:1000,Lf:12,err:0.2,seed:4});while(!Pe.done)Pe.step(5e-4);
  push(['Hata düzeltme (abartılı)','GFP 717 bp × 2 zincir, hata olasılığı 0,2','yapılan / düzeltme okuması / onarım / kalan',Pe.ev.made+' / '+Pe.ev.proof+' / '+Pe.ev.mmr+' / '+Pe.remaining(),'kalan ≈ yapılan × 10⁻⁵ ≈ 0']);}
 return rows;}
if(typeof module!=='undefined')module.exports={SEQ,NCBI_PROT,CODE,AA,BS,clean,revcomp,compl,toRNA,gc,mass,findStart,readORF,frameAA,allORFs,diffSeq,classify,KIND,subStats,neighbors,degeneracy,randomSubs,mulberry,ORG,Proc,repMinutes,runTests};
/*CORE-END*/
