/*CORE-START*/
// ---- Kuarklar (PDG 2024; hafif kuarklar MS-bar 2 GeV, c,b MS-bar kendi kütlelerinde, t doğrudan ölçüm) ----
const QK={
 u:{ad:'u',isim:'yukarı',q:2/3,m:2.16,I3:.5,S:0,C:0,Bt:0,T:0,yil:1968,gen:1},
 d:{ad:'d',isim:'aşağı',q:-1/3,m:4.70,I3:-.5,S:0,C:0,Bt:0,T:0,yil:1968,gen:1},
 s:{ad:'s',isim:'tuhaf',q:-1/3,m:93.5,I3:0,S:-1,C:0,Bt:0,T:0,yil:1968,gen:2},
 c:{ad:'c',isim:'tılsımlı',q:2/3,m:1273,I3:0,S:0,C:1,Bt:0,T:0,yil:1974,gen:2},
 b:{ad:'b',isim:'alt (güzel)',q:-1/3,m:4183,I3:0,S:0,C:0,Bt:-1,T:0,yil:1977,gen:3},
 t:{ad:'t',isim:'üst (gerçek)',q:2/3,m:172570,I3:0,S:0,C:0,Bt:0,T:1,yil:1995,gen:3}};
const HBAR=6.582119569e-22; // MeV s
const HBARC=197.3269804;    // MeV fm
// ---- Kuark içeriği: küçük harf kuark, büyük harf antikuark; '|' karışım ----
function qnum(content){
 const t=content.split('|')[0];const r={nq:0,na:0,Q:0,I3:0,S:0,C:0,Bt:0,T:0};
 for(const ch of t){const lo=ch.toLowerCase(),k=QK[lo];if(!k)continue;const sg=ch===lo?1:-1;
  if(sg>0)r.nq++;else r.na++;r.Q+=sg*k.q;r.I3+=sg*k.I3;r.S+=sg*k.S;r.C+=sg*k.C;r.Bt+=sg*k.Bt;r.T+=sg*k.T;}
 r.B=(r.nq-r.na)/3;r.Y=r.B+r.S+r.C+r.Bt+r.T;r.Ysu3=r.B+r.S;
 for(const k of['Q','I3','B','Y','Ysu3'])r[k]=Math.round(r[k]*1e6)/1e6;return r;}
const SUPm={'-1':'⁻','1':'⁺','0':'⁰'};
function qhtml(content){return content.split('|').map(t=>[...t].map(ch=>ch===ch.toLowerCase()?ch:'<span class="ab">'+ch.toLowerCase()+'</span>').join('')).join(' − ');}
function qtext(content){return content.split('|').map(t=>[...t].map(ch=>ch===ch.toLowerCase()?ch:ch.toLowerCase()+'\u0304').join('')).join('−');}
// ---- Hadron kataloğu ----
// k: grup; m: MeV; tau: s (zayıf/EM) ya da G: genişlik MeV; J,P; I izospin; dec: başlıca bozunma; yil: keşif
// Kaynak: PDG 2024 özet tabloları (Navas vd., Phys. Rev. D 110, 030001); çoğu Wikipedia baryon/mezon listeleriyle karşılaştırıldı.
const H=[
 // 0- mezonlar
 {id:'pi+',ad:'π⁺',q:'uD',k:'M0',J:0,P:-1,I:1,m:139.570,tau:2.6033e-8,dec:'μ⁺ν_μ (%99,99)',yil:1947,yer:'Bristol, kozmik ışın (Powell vd.)'},
 {id:'pi0',ad:'π⁰',q:'uU|dD',k:'M0',J:0,P:-1,I:1,m:134.977,tau:8.43e-17,dec:'γγ (%98,8)',yil:1950,yer:'Berkeley'},
 {id:'pi-',ad:'π⁻',q:'dU',k:'M0',J:0,P:-1,I:1,m:139.570,tau:2.6033e-8,dec:'μ⁻ν̄_μ',yil:1947,yer:'Bristol'},
 {id:'K+',ad:'K⁺',q:'uS',k:'M0',J:0,P:-1,I:.5,m:493.677,tau:1.2380e-8,dec:'μ⁺ν_μ (%63,6), π⁺π⁰ (%20,7)',yil:1947,yer:'Manchester, kozmik ışın (Rochester ve Butler)'},
 {id:'K0',ad:'K⁰',q:'dS',k:'M0',J:0,P:-1,I:.5,m:497.611,tau:8.954e-11,dec:'K_S: π⁺π⁻, π⁰π⁰',yil:1947,yer:'Manchester'},
 {id:'K0b',ad:'K̄⁰',q:'sD',k:'M0',J:0,P:-1,I:.5,m:497.611,tau:8.954e-11,dec:'K_S: π⁺π⁻',yil:1947,yer:'Manchester'},
 {id:'K-',ad:'K⁻',q:'sU',k:'M0',J:0,P:-1,I:.5,m:493.677,tau:1.2380e-8,dec:'μ⁻ν̄_μ',yil:1947,yer:'Manchester'},
 {id:'eta',ad:'η',q:'uU|dD|sS',k:'M0',J:0,P:-1,I:0,m:547.862,G:1.31e-3,dec:'γγ (%39), 3π⁰ (%33)',yil:1961,yer:'Berkeley (Pevsner vd.)'},
 {id:'etap',ad:'η′',q:'sS|uU|dD',k:'M0',J:0,P:-1,I:0,m:957.78,G:0.188,dec:'π⁺π⁻η (%42)',yil:1964,yer:'Brookhaven, Berkeley'},
 // 1- mezonlar
 {id:'rho+',ad:'ρ⁺',q:'uD',k:'M1',J:1,P:-1,I:1,m:775.11,G:149.1,dec:'π⁺π⁰ (~%100)',yil:1961,yer:'Brookhaven (Erwin vd.)'},
 {id:'rho0',ad:'ρ⁰',q:'uU|dD',k:'M1',J:1,P:-1,I:1,m:775.26,G:149.1,dec:'π⁺π⁻ (~%100)',yil:1961,yer:'Brookhaven'},
 {id:'rho-',ad:'ρ⁻',q:'dU',k:'M1',J:1,P:-1,I:1,m:775.11,G:149.1,dec:'π⁻π⁰',yil:1961,yer:'Brookhaven'},
 {id:'Ks+',ad:'K*⁺',q:'uS',k:'M1',J:1,P:-1,I:.5,m:891.67,G:51.4,dec:'Kπ (~%100)',yil:1961,yer:'Berkeley (Alston vd.)'},
 {id:'Ks0',ad:'K*⁰',q:'dS',k:'M1',J:1,P:-1,I:.5,m:895.55,G:47.3,dec:'Kπ',yil:1961,yer:'Berkeley'},
 {id:'Ks0b',ad:'K̄*⁰',q:'sD',k:'M1',J:1,P:-1,I:.5,m:895.55,G:47.3,dec:'K̄π',yil:1961,yer:'Berkeley'},
 {id:'Ks-',ad:'K*⁻',q:'sU',k:'M1',J:1,P:-1,I:.5,m:891.67,G:51.4,dec:'K̄π',yil:1961,yer:'Berkeley'},
 {id:'omega',ad:'ω',q:'uU|dD',k:'M1',J:1,P:-1,I:0,m:782.66,G:8.68,dec:'π⁺π⁻π⁰ (%89)',yil:1961,yer:'Berkeley (Maglić vd.)'},
 {id:'phi',ad:'φ',q:'sS',k:'M1',J:1,P:-1,I:0,m:1019.461,G:4.249,dec:'K⁺K⁻ (%49), K_LK_S (%34)',yil:1962,yer:'Brookhaven'},
 // 1/2+ baryonlar
 {id:'p',ad:'p',q:'uud',k:'B8',J:.5,P:1,I:.5,m:938.272,tau:Infinity,dec:'kararlı (ömür > 10³⁴ yıl)',yil:1919,yer:'Manchester (Rutherford)',mu:2.7928},
 {id:'n',ad:'n',q:'udd',k:'B8',J:.5,P:1,I:.5,m:939.565,tau:878.4,dec:'p e⁻ ν̄_e (%100)',yil:1932,yer:'Cambridge (Chadwick)',mu:-1.9130},
 {id:'Lam',ad:'Λ',q:'uds',k:'B8',J:.5,P:1,I:0,m:1115.683,tau:2.617e-10,dec:'pπ⁻ (%64), nπ⁰ (%36)',yil:1950,yer:'Melbourne, kozmik ışın (Hopper ve Biswas)',mu:-0.613},
 {id:'Sig+',ad:'Σ⁺',q:'uus',k:'B8',J:.5,P:1,I:1,m:1189.37,tau:8.018e-11,dec:'pπ⁰ (%52), nπ⁺ (%48)',yil:1953,yer:'kozmik ışın (Bonetti vd.)',mu:2.458},
 {id:'Sig0',ad:'Σ⁰',q:'uds',k:'B8',J:.5,P:1,I:1,m:1192.642,tau:7.4e-20,dec:'Λγ (%100)',yil:1956,yer:'Brookhaven',mu:null},
 {id:'Sig-',ad:'Σ⁻',q:'dds',k:'B8',J:.5,P:1,I:1,m:1197.449,tau:1.479e-10,dec:'nπ⁻ (%99,8)',yil:1953,yer:'kozmik ışın',mu:-1.160},
 {id:'Xi0',ad:'Ξ⁰',q:'uss',k:'B8',J:.5,P:1,I:.5,m:1314.86,tau:2.90e-10,dec:'Λπ⁰ (%99,5)',yil:1959,yer:'Berkeley (Alvarez vd.)',mu:-1.250},
 {id:'Xi-',ad:'Ξ⁻',q:'dss',k:'B8',J:.5,P:1,I:.5,m:1321.71,tau:1.639e-10,dec:'Λπ⁻ (%99,9)',yil:1952,yer:'Manchester, kozmik ışın',mu:-0.6507},
 // 3/2+ baryonlar
 {id:'D++',ad:'Δ⁺⁺',q:'uuu',k:'B10',J:1.5,P:1,I:1.5,m:1232,G:117,dec:'pπ⁺ (%99,4)',yil:1952,yer:'Chicago (Fermi vd.)'},
 {id:'D+',ad:'Δ⁺',q:'uud',k:'B10',J:1.5,P:1,I:1.5,m:1232,G:117,dec:'Nπ',yil:1952,yer:'Chicago'},
 {id:'D0',ad:'Δ⁰',q:'udd',k:'B10',J:1.5,P:1,I:1.5,m:1232,G:117,dec:'Nπ',yil:1952,yer:'Chicago'},
 {id:'D-',ad:'Δ⁻',q:'ddd',k:'B10',J:1.5,P:1,I:1.5,m:1232,G:117,dec:'nπ⁻',yil:1952,yer:'Chicago'},
 {id:'Ss+',ad:'Σ*⁺',q:'uus',k:'B10',J:1.5,P:1,I:1,m:1382.80,G:36.0,dec:'Λπ (%87)',yil:1960,yer:'Berkeley (Alston vd.)'},
 {id:'Ss0',ad:'Σ*⁰',q:'uds',k:'B10',J:1.5,P:1,I:1,m:1383.7,G:36,dec:'Λπ',yil:1960,yer:'Berkeley'},
 {id:'Ss-',ad:'Σ*⁻',q:'dds',k:'B10',J:1.5,P:1,I:1,m:1387.2,G:39.4,dec:'Λπ',yil:1960,yer:'Berkeley'},
 {id:'Xs0',ad:'Ξ*⁰',q:'uss',k:'B10',J:1.5,P:1,I:.5,m:1531.80,G:9.1,dec:'Ξπ (%100)',yil:1962,yer:'Brookhaven, Berkeley'},
 {id:'Xs-',ad:'Ξ*⁻',q:'dss',k:'B10',J:1.5,P:1,I:.5,m:1535.0,G:9.9,dec:'Ξπ',yil:1962,yer:'Brookhaven, Berkeley'},
 {id:'Om',ad:'Ω⁻',q:'sss',k:'B10',J:1.5,P:1,I:0,m:1672.45,tau:8.21e-11,dec:'ΛK⁻ (%67,8), Ξ⁰π⁻ (%23,6)',yil:1964,yer:'Brookhaven (Barnes vd.)',mu:-2.02},
 // tılsımlı ve alt mezonlar
 {id:'D0m',ad:'D⁰',q:'cU',k:'C0',J:0,P:-1,I:.5,m:1864.84,tau:4.10e-13,dec:'K⁻ + …',yil:1976,yer:'SLAC (Goldhaber vd.)'},
 {id:'Dp',ad:'D⁺',q:'cD',k:'C0',J:0,P:-1,I:.5,m:1869.66,tau:1.033e-12,dec:'K⁻ + …',yil:1976,yer:'SLAC'},
 {id:'D0b',ad:'D̄⁰',q:'uC',k:'C0',J:0,P:-1,I:.5,m:1864.84,tau:4.10e-13,dec:'K⁺ + …',yil:1976,yer:'SLAC'},
 {id:'Dm',ad:'D⁻',q:'dC',k:'C0',J:0,P:-1,I:.5,m:1869.66,tau:1.033e-12,dec:'K⁺ + …',yil:1976,yer:'SLAC'},
 {id:'Dsp',ad:'D_s⁺',q:'cS',k:'C0',J:0,P:-1,I:0,m:1968.35,tau:5.04e-13,dec:'K⁺K⁻π⁺, φπ⁺ …',yil:1983,yer:'CLEO'},
 {id:'Dsm',ad:'D_s⁻',q:'sC',k:'C0',J:0,P:-1,I:0,m:1968.35,tau:5.04e-13,dec:'K⁺K⁻π⁻ …',yil:1983,yer:'CLEO'},
 {id:'etac',ad:'η_c',q:'cC',k:'C0',J:0,P:-1,I:0,m:2983.9,G:32.0,dec:'hadronlar',yil:1980,yer:'SLAC (Crystal Ball)'},
 {id:'Dst0',ad:'D*⁰',q:'cU',k:'C1',J:1,P:-1,I:.5,m:2006.85,G:0.055,dec:'D⁰π⁰ (%65), D⁰γ (%35)',yil:1977,yer:'SLAC'},
 {id:'Dstp',ad:'D*⁺',q:'cD',k:'C1',J:1,P:-1,I:.5,m:2010.26,G:0.0834,dec:'D⁰π⁺ (%68)',yil:1977,yer:'SLAC'},
 {id:'Dssp',ad:'D_s*⁺',q:'cS',k:'C1',J:1,P:-1,I:0,m:2112.2,G:null,dec:'D_s⁺γ (%94)',yil:1984,yer:'SLAC'},
 {id:'Dst0b',ad:'D̄*⁰',q:'uC',k:'C1',J:1,P:-1,I:.5,m:2006.85,G:0.055,dec:'D̄⁰π⁰, D̄⁰γ',yil:1977,yer:'SLAC'},
 {id:'Dstm',ad:'D*⁻',q:'dC',k:'C1',J:1,P:-1,I:.5,m:2010.26,G:0.0834,dec:'D̄⁰π⁻',yil:1977,yer:'SLAC'},
 {id:'Dssm',ad:'D_s*⁻',q:'sC',k:'C1',J:1,P:-1,I:0,m:2112.2,G:null,dec:'D_s⁻γ',yil:1984,yer:'SLAC'},
 {id:'Jpsi',ad:'J/ψ',q:'cC',k:'C1',J:1,P:-1,I:0,m:3096.900,G:0.0926,dec:'hadronlar (%88), e⁺e⁻ (%6), μ⁺μ⁻ (%6)',yil:1974,yer:'SLAC (Richter) ve Brookhaven (Ting)'},
 {id:'psi2S',ad:'ψ(2S)',q:'cC',k:'C1',J:1,P:-1,I:0,m:3686.10,G:0.294,dec:'J/ψ ππ (%52)',yil:1974,yer:'SLAC'},
 {id:'chic1',ad:'χ_c1(1P)',q:'cC',k:'C1',J:1,P:1,I:0,m:3510.67,G:0.84,dec:'J/ψ γ (%34)',yil:1975,yer:'DESY, SLAC'},
 {id:'Bp',ad:'B⁺',q:'uB',k:'B0',J:0,P:-1,I:.5,m:5279.34,tau:1.638e-12,dec:'D̄⁰ + …',yil:1983,yer:'CLEO (Cornell)'},
 {id:'B0',ad:'B⁰',q:'dB',k:'B0',J:0,P:-1,I:.5,m:5279.66,tau:1.517e-12,dec:'D⁻ + …',yil:1983,yer:'CLEO'},
 {id:'Bs',ad:'B_s⁰',q:'sB',k:'B0',J:0,P:-1,I:0,m:5366.92,tau:1.520e-12,dec:'D_s⁻ + …',yil:1992,yer:'LEP'},
 {id:'Bc',ad:'B_c⁺',q:'cB',k:'B0',J:0,P:-1,I:0,m:6274.47,tau:5.10e-13,dec:'J/ψ + …',yil:1998,yer:'Fermilab (CDF)'},
 {id:'Bst',ad:'B*',q:'uB',k:'B1',J:1,P:-1,I:.5,m:5324.71,G:null,dec:'Bγ (%100)',yil:1985,yer:'CUSB (Cornell)'},
 {id:'etab',ad:'η_b',q:'bB',k:'B0',J:0,P:-1,I:0,m:9398.7,G:10,dec:'hadronlar',yil:2008,yer:'SLAC (BaBar)'},
 {id:'Ups1',ad:'Υ(1S)',q:'bB',k:'B1',J:1,P:-1,I:0,m:9460.40,G:0.054,dec:'hadronlar, ℓ⁺ℓ⁻ (%2,5 her biri)',yil:1977,yer:'Fermilab (Lederman vd.)'},
 {id:'Ups2',ad:'Υ(2S)',q:'bB',k:'B1',J:1,P:-1,I:0,m:10023.4,G:0.032,dec:'Υ(1S)ππ (%27)',yil:1977,yer:'Fermilab'},
 {id:'Ups3',ad:'Υ(3S)',q:'bB',k:'B1',J:1,P:-1,I:0,m:10355.1,G:0.020,dec:'Υ(2S)X …',yil:1977,yer:'Fermilab'},
 // tılsımlı / alt baryonlar (bulunanlar ve bulunmayanlar)
 {id:'Lc',ad:'Λ_c⁺',q:'udc',k:'CB',J:.5,P:1,I:0,m:2286.46,tau:2.026e-13,dec:'pK⁻π⁺ (%6,3) …',yil:1975,yer:'Brookhaven (Cazzoli vd.)'},
 {id:'Sc++',ad:'Σ_c⁺⁺',q:'uuc',k:'CB',J:.5,P:1,I:1,m:2453.97,G:1.89,dec:'Λ_c⁺π⁺ (~%100)',yil:1975,yer:'Brookhaven'},
 {id:'Sc+',ad:'Σ_c⁺',q:'udc',k:'CB',J:.5,P:1,I:1,m:2452.65,G:2.3,dec:'Λ_c⁺π⁰',yil:1980,yer:'Fermilab',mix:'Sig'},
 {id:'Sc0',ad:'Σ_c⁰',q:'ddc',k:'CB',J:.5,P:1,I:1,m:2453.75,G:1.83,dec:'Λ_c⁺π⁻',yil:1980,yer:'Fermilab'},
 {id:'Xc+',ad:'Ξ_c⁺',q:'usc',k:'CB',J:.5,P:1,I:.5,m:2467.71,tau:4.53e-13,dec:'Ξ⁻π⁺π⁺ …',yil:1983,yer:'Fermilab'},
 {id:'Xc0',ad:'Ξ_c⁰',q:'dsc',k:'CB',J:.5,P:1,I:.5,m:2470.44,tau:1.51e-13,dec:'Ξ⁻π⁺ …',yil:1989,yer:'CLEO'},
 {id:'Xcp+',ad:'Ξ_c′⁺',q:'usc',k:'CB',J:.5,P:1,I:.5,m:2578.2,G:null,dec:'Ξ_c⁺γ',yil:1999,yer:'CLEO',mix:'Sig'},
 {id:'Xcp0',ad:'Ξ_c′⁰',q:'dsc',k:'CB',J:.5,P:1,I:.5,m:2578.7,G:null,dec:'Ξ_c⁰γ',yil:1999,yer:'CLEO',mix:'Sig'},
 {id:'Omc',ad:'Ω_c⁰',q:'ssc',k:'CB',J:.5,P:1,I:0,m:2695.2,tau:2.68e-13,dec:'Ω⁻π⁺ …',yil:1994,yer:'CERN (WA89), Fermilab'},
 {id:'Xcc++',ad:'Ξ_cc⁺⁺',q:'ucc',k:'CB',J:.5,P:1,I:.5,m:3621.6,tau:2.56e-13,dec:'Λ_c⁺K⁻π⁺π⁺',yil:2017,yer:'CERN (LHCb)'},
 {id:'Xcc+',ad:'Ξ_cc⁺',q:'dcc',k:'CB',J:.5,P:1,I:.5,m:null,dec:'henüz kesin gözlenmedi',yil:null,yer:'—'},
 {id:'Omcc',ad:'Ω_cc⁺',q:'scc',k:'CB',J:.5,P:1,I:0,m:null,dec:'henüz gözlenmedi',yil:null,yer:'—'},
 {id:'Scs++',ad:'Σ_c*⁺⁺',q:'uuc',k:'CB',J:1.5,P:1,I:1,m:2518.41,G:14.8,dec:'Λ_c⁺π⁺',yil:1997,yer:'CLEO'},
 {id:'Scs+',ad:'Σ_c*⁺',q:'udc',k:'CB',J:1.5,P:1,I:1,m:2517.4,G:17,dec:'Λ_c⁺π⁰',yil:2005,yer:'Belle'},
 {id:'Scs0',ad:'Σ_c*⁰',q:'ddc',k:'CB',J:1.5,P:1,I:1,m:2518.48,G:15.3,dec:'Λ_c⁺π⁻',yil:1997,yer:'CLEO'},
 {id:'Xcs+',ad:'Ξ_c*⁺',q:'usc',k:'CB',J:1.5,P:1,I:.5,m:2645.10,G:2.1,dec:'Ξ_cπ',yil:1996,yer:'CLEO'},
 {id:'Xcs0',ad:'Ξ_c*⁰',q:'dsc',k:'CB',J:1.5,P:1,I:.5,m:2646.16,G:2.4,dec:'Ξ_cπ',yil:1995,yer:'CLEO'},
 {id:'Omcs',ad:'Ω_c*⁰',q:'ssc',k:'CB',J:1.5,P:1,I:0,m:2765.9,G:null,dec:'Ω_c⁰γ',yil:2006,yer:'SLAC (BaBar)'},
 {id:'Xccs++',ad:'Ξ_cc*⁺⁺',q:'ucc',k:'CB',J:1.5,P:1,I:.5,m:null,dec:'henüz gözlenmedi',yil:null,yer:'—'},
 {id:'Xccs+',ad:'Ξ_cc*⁺',q:'dcc',k:'CB',J:1.5,P:1,I:.5,m:null,dec:'henüz gözlenmedi',yil:null,yer:'—'},
 {id:'Omccs',ad:'Ω_cc*⁺',q:'scc',k:'CB',J:1.5,P:1,I:0,m:null,dec:'henüz gözlenmedi',yil:null,yer:'—'},
 {id:'Omccc',ad:'Ω_ccc⁺⁺',q:'ccc',k:'CB',J:1.5,P:1,I:0,m:null,dec:'henüz gözlenmedi',yil:null,yer:'—'},
 {id:'Lb',ad:'Λ_b⁰',q:'udb',k:'BB',J:.5,P:1,I:0,m:5619.60,tau:1.471e-12,dec:'Λ_c⁺ + …',yil:1991,yer:'CERN (UA1)'},
 {id:'Xb-',ad:'Ξ_b⁻',q:'dsb',k:'BB',J:.5,P:1,I:.5,m:5797.0,tau:1.57e-12,dec:'J/ψ Ξ⁻ …',yil:2007,yer:'Fermilab (D0, CDF)'},
 {id:'Omb',ad:'Ω_b⁻',q:'ssb',k:'BB',J:.5,P:1,I:0,m:6045.2,tau:1.64e-12,dec:'J/ψ Ω⁻',yil:2008,yer:'Fermilab'},
 // Regge dizisindeki üst durumlar
 {id:'a2',ad:'a₂(1320)',q:'uD',k:'R',J:2,P:1,I:1,m:1318.2,G:107,dec:'ρπ (%70)',yil:1964,yer:'—'},
 {id:'rho3',ad:'ρ₃(1690)',q:'uD',k:'R',J:3,P:-1,I:1,m:1688.8,G:161,dec:'4π …',yil:1967,yer:'—'},
 {id:'a4',ad:'a₄(1970)',q:'uD',k:'R',J:4,P:1,I:1,m:1967,G:324,dec:'KK̄, π⁰η …',yil:1977,yer:'—'},
 {id:'N1680',ad:'N(1680)',q:'uud',k:'R',J:2.5,P:1,I:.5,m:1685,G:120,dec:'Nπ (%65)',yil:1967,yer:'—'},
 {id:'N2220',ad:'N(2220)',q:'uud',k:'R',J:4.5,P:1,I:.5,m:2250,G:400,dec:'Nπ',yil:1970,yer:'—'},
 {id:'D1950',ad:'Δ(1950)',q:'uuu',k:'R',J:3.5,P:1,I:1.5,m:1930,G:285,dec:'Nπ (%40)',yil:1967,yer:'—'},
 {id:'D2420',ad:'Δ(2420)',q:'uuu',k:'R',J:5.5,P:1,I:1.5,m:2420,G:450,dec:'Nπ',yil:1970,yer:'—'},
 // egzotikler
 {id:'X3872',ad:'χ_c1(3872)',q:'cCuU',k:'X',J:1,P:1,I:0,m:3871.64,G:1.19,dec:'D⁰D̄*⁰, J/ψ ρ, J/ψ ω',yil:2003,yer:'KEK (Belle)',esik:['D0m','Dst0b'],not:'X(3872): kütlesi D⁰D̄*⁰ eşiğinin yalnız ~0,05 MeV altında; fark ölçüm belirsizliği kadar. Molekül mü, sıkı tetrakuark mı, karışım mı hâlâ tartışılıyor.'},
 {id:'Zc3900',ad:'Z_c(3900)⁺',q:'cCuD',k:'X',J:1,P:1,I:1,m:3887.1,G:28.4,dec:'J/ψ π⁺',yil:2013,yer:'Pekin (BESIII), KEK (Belle)',esik:['Dp','Dst0b'],not:'Yüklü olduğu için c c̄ olamaz: en az dört kuark gerekir.'},
 {id:'Z4430',ad:'Z_c(4430)⁺',q:'cCuD',k:'X',J:1,P:1,I:1,m:4478,G:181,dec:'ψ(2S) π⁺',yil:2007,yer:'KEK (Belle); 2014 CERN (LHCb) doğruladı',esik:null,not:'İlk yüklü tılsımonyum benzeri durum; LHCb 2014’te genliğin rezonans gibi döndüğünü gösterdi.'},
 {id:'Tcc',ad:'T_cc⁺(3875)',q:'ccUD',k:'X',J:1,P:1,I:0,m:3874.83,G:0.41,dec:'D⁰D⁰π⁺',yil:2021,yer:'CERN (LHCb)',esik:['D0m','Dstp'],not:'İki tılsım kuarkı, iki hafif antikuark: “gizli” değil “açık” çift tılsım. D*⁺D⁰ eşiğinin yalnız ~0,27 MeV altında.'},
 {id:'X6900',ad:'X(6900)',q:'ccCC',k:'X',J:null,P:null,I:0,m:6900,G:100,dec:'J/ψ J/ψ',yil:2020,yer:'CERN (LHCb)',esik:['Jpsi','Jpsi'],not:'Dört ağır kuark: hafif kuark bulutu yok, “sıkı” tetrakuark için en temiz aday.'},
 {id:'Pc4312',ad:'P_cc̄(4312)⁺',q:'uudcC',k:'X',J:null,P:null,I:.5,m:4311.9,G:9.8,dec:'J/ψ p',yil:2019,yer:'CERN (LHCb)',esik:['Sc+','D0b'],not:'Σ_c⁺D̄⁰ eşiğinin ~6 MeV altında: bir baryon–mezon molekülü gibi.'},
 {id:'Pc4440',ad:'P_cc̄(4440)⁺',q:'uudcC',k:'X',J:null,P:null,I:.5,m:4440.3,G:20.6,dec:'J/ψ p',yil:2019,yer:'CERN (LHCb)',esik:['Sc+','Dst0b'],not:'2015’teki P_c(4450) yapısı 2019 verisinde ikiye ayrıldı.'},
 {id:'Pc4457',ad:'P_cc̄(4457)⁺',q:'uudcC',k:'X',J:null,P:null,I:.5,m:4457.3,G:6.4,dec:'J/ψ p',yil:2019,yer:'CERN (LHCb)',esik:['Sc+','Dst0b'],not:'Σ_c⁺D̄*⁰ eşiğinin ~2 MeV altında.'},
 {id:'Theta',ad:'Θ⁺(1540)',q:'uuddS',k:'Y',J:null,P:null,I:0,m:1540,G:null,dec:'(K⁺n iddiası)',yil:2003,yer:'SPring-8 (LEPS) iddiası; doğrulanmadı',not:'2003’te birçok deney “gördü”, daha büyük veriyle hepsi kayboldu. Bilimde tekrarlanabilirliğin ders kitabı örneği.'}
];
const HI=Object.fromEntries(H.map(h=>[h.id,h]));
// leptonlar ve foton (bozunma denetleyicisi için)
const LP={
 'e-':{ad:'e⁻',m:0.51099895,Q:-1,Le:1},'e+':{ad:'e⁺',m:0.51099895,Q:1,Le:-1},
 'mu-':{ad:'μ⁻',m:105.6583755,Q:-1,Lm:1},'mu+':{ad:'μ⁺',m:105.6583755,Q:1,Lm:-1},
 'tau-':{ad:'τ⁻',m:1776.86,Q:-1,Lt:1},'tau+':{ad:'τ⁺',m:1776.86,Q:1,Lt:-1},
 've':{ad:'ν_e',m:0,Q:0,Le:1},'veb':{ad:'ν̄_e',m:0,Q:0,Le:-1},'vm':{ad:'ν_μ',m:0,Q:0,Lm:1},'vmb':{ad:'ν̄_μ',m:0,Q:0,Lm:-1},
 'g':{ad:'γ',m:0,Q:0}};
function pinfo(id){
 if(LP[id]){const l=LP[id];return{ad:l.ad,m:l.m,Q:l.Q,B:0,S:0,C:0,Bt:0,Le:l.Le||0,Lm:l.Lm||0,Lt:l.Lt||0,lep:id!=='g',gam:id==='g',nu:/^v/.test(id)};}
 const h=HI[id];const n=qnum(h.q);return{ad:h.ad,m:h.m,Q:n.Q,B:n.B,S:n.S,C:n.C,Bt:n.Bt,Le:0,Lm:0,Lt:0,lep:false,gam:false,nu:false,h};}
// ---- Bozunma denetleyicisi ----
function checkDecay(parent,daughters){
 const P=pinfo(parent),D=daughters.map(pinfo);const sum=k=>D.reduce((s,x)=>s+x[k],0);
 const r={laws:[],ok:true};
 const law=(ad,a,b,hard)=>{const ok=Math.abs(a-b)<1e-6;r.laws.push({ad,a,b,ok,hard});if(!ok&&hard)r.ok=false;return ok;};
 law('Elektrik yükü Q',P.Q,sum('Q'),true);law('Baryon sayısı B',P.B,sum('B'),true);
 law('Elektron lepton sayısı L_e',P.Le,sum('Le'),true);law('Müon lepton sayısı L_μ',P.Lm,sum('Lm'),true);law('Tau lepton sayısı L_τ',P.Lt,sum('Lt'),true);
 const md=sum('m');r.Qval=P.m-md;r.laws.push({ad:'Enerji: M > Σm',a:P.m,b:md,ok:r.Qval>0,hard:true});if(!(r.Qval>0))r.ok=false;
 const dS=sum('S')-P.S,dC=sum('C')-P.C,dB=sum('Bt')-P.Bt;
 r.laws.push({ad:'Tuhaflık S',a:P.S,b:sum('S'),ok:dS===0,hard:false});r.laws.push({ad:'Tılsım C',a:P.C,b:sum('C'),ok:dC===0,hard:false});r.laws.push({ad:'Altlık B′',a:P.Bt,b:sum('Bt'),ok:dB===0,hard:false});
 const nu=D.some(x=>x.nu),lep=D.some(x=>x.lep),gam=D.some(x=>x.gam),flav=dS!==0||dC!==0||dB!==0;
 if(!r.ok){r.tip='yasak';}
 else if(Math.abs(dS)>1||Math.abs(dC)>1||Math.abs(dB)>1){r.tip='yasak';r.not='Zayıf etkileşim bir adımda tuhaflığı (ya da tılsımı, altlığı) en çok 1 değiştirir; bu bozunma ancak iki ayrı adımda olabilir.';}
 else if(nu||flav)r.tip='zayıf';else if(gam||lep)r.tip='EM';else r.tip='güçlü';
 // iki cisim momentumu
 if(D.length===2&&r.Qval>0){const M=P.m,a=D[0].m,b=D[1].m;r.p=Math.sqrt((M*M-(a+b)**2)*(M*M-(a-b)**2))/(2*M);}
 return r;}
// ---- Renk ----
const COL=['r','g','b'];
function colourWhite(list){ // list: [{f:'u'|'U',c:0..2}]
 const n=[0,0,0];for(const x of list){const anti=x.f!==x.f.toLowerCase();n[x.c]+=anti?-1:1;}
 return n[0]===n[1]&&n[1]===n[2];}
function bestColours(content){ // renksiz atama bul
 const fl=[...content];const nq=fl.filter(c=>c===c.toLowerCase()).length,na=fl.length-nq;
 const res=[];let iq=0,ia=0;
 // baryon tipi gruplar: üçlüler r,g,b; çiftler renk-antirenk
 const pairs=Math.min(nq,na);const q3=(nq-pairs)/3,a3=(na-pairs)/3;
 const qc=[],ac=[];for(let i=0;i<pairs;i++){qc.push(i%3);ac.push(i%3);}
 for(let i=0;i<q3*3;i++)qc.push(i%3);for(let i=0;i<a3*3;i++)ac.push(i%3);
 for(const f of fl){if(f===f.toLowerCase())res.push({f,c:qc[iq++]??0});else res.push({f,c:ac[ia++]??0});}
 return res;}
function hadronType(content){
 const n=qnum(content),N=n.nq+n.na;
 if(N===0)return{tip:'boş',izin:false};
 if((n.nq-n.na)%3!==0)return{tip:'renksiz yapılamaz',izin:false,neden:'Kuark sayısı ile antikuark sayısının farkı 3’ün katı olmalı; yoksa toplam renk sıfırlanamaz ve böyle bir parçacık serbest hâlde bulunamaz.'};
 const ad={'1,1':'mezon','3,0':'baryon','0,3':'antibaryon','2,2':'tetrakuark','4,1':'pentakuark','1,4':'antipentakuark','3,3':'heksakuark (dibaryon / baryonyum)','6,0':'dibaryon','0,6':'antidibaryon'}[n.nq+','+n.na]||(N+' kuarklı egzotik');
 return{tip:ad,izin:true,N};}
function spinsJ(N){const out=[];for(let j=N%2/2;j<=N/2+1e-9;j++)out.push(j);return out;}
function parityL0(content){const n=qnum(content);return n.na%2?-1:1;}
const sortQ=c=>[...c].sort().join('');
function matches(content){const k=sortQ(content);return H.filter(h=>h.q.split('|').some(t=>sortQ(t)===k));}
// ---- Kütle modeli (De Rújula–Georgi–Glashow 1975 tipi aşırı ince yapı) ----
const MESFIT=[['uD',0,138.04],['uD',1,775.3],['uS',0,495.6],['uS',1,893.6],['sS',1,1019.46],['cU',0,1867.2],['cU',1,2008.6],['cS',0,1968.35],['cS',1,2112.2],['cC',1,3096.9],['cC',0,2983.9],['bU',0,5279.5],['bU',1,5324.7],['bS',0,5366.9],['bB',1,9460.4],['bB',0,9398.7]];
const BARFIT=[['uud',1,.5,938.92,'N'],['uuu',1,1.5,1232,'Δ'],['uds',0,.5,1115.68,'Λ'],['uds',1,.5,1193.15,'Σ'],['uds',1,1.5,1384.6,'Σ*'],['uss',1,.5,1318.29,'Ξ'],['uss',1,1.5,1533.4,'Ξ*'],['sss',1,1.5,1672.45,'Ω⁻'],['udc',0,.5,2286.46,'Λ_c'],['udc',1,.5,2453.5,'Σ_c'],['usc',0,.5,2469.1,'Ξ_c'],['ssc',1,.5,2695.2,'Ω_c'],['udb',0,.5,5619.6,'Λ_b']];
const MP0={u:363,s:538,c:1710,b:5050,A:2.6e7,um:310,sm:483,cm:1600,bm:4900,Am:6e7};
const mq=(p,f,mes)=>{const l=f.toLowerCase();const k=(l==='d'?'u':l)+(mes?'m':'');return p[k];};
function mesMass(p,f,J){const a=mq(p,f[0],1),b=mq(p,f[1],1);return a+b+p.Am*(J?0.25:-0.75)/(a*b);}
function barMass(p,f,S12,J){const a=mq(p,f[0]),b=mq(p,f[1]),c=mq(p,f[2]);const s12=(S12*(S12+1)-1.5)/2,h=(J*(J+1)-S12*(S12+1)-0.75)/4;return a+b+c+p.A*(s12/(a*b)+h*(1/(a*c)+1/(b*c)));}
function fitModel(which,p0){
 const keys=which==='B'?['u','s','c','b','A']:['um','sm','cm','bm','Am'];
 const data=which==='B'?BARFIT:MESFIT.filter(d=>!(d[0]==='uD'&&d[1]===0));
 const f=which==='B'?(p,d)=>barMass(p,d[0],d[1],d[2]):(p,d)=>mesMass(p,d[0],d[1]);
 const err=p=>data.reduce((s,d)=>s+((f(p,d)-d[d.length-(which==='B'?2:1)])/d[d.length-(which==='B'?2:1)])**2,0);
 let p={...MP0,...(p0||{})},e=err(p);const st=Object.fromEntries(keys.map(k=>[k,p[k]*0.1]));
 for(let it=0;it<40000;it++){let imp=false;for(const k of keys)for(const s of[1,-1]){const q={...p,[k]:p[k]+s*st[k]};const eq=err(q);if(eq<e){p=q;e=eq;imp=true;}}
  if(!imp){for(const k of keys)st[k]*=0.5;if(keys.every(k=>st[k]/p[k]<1e-10))break;}}
 return{p,rms:Math.sqrt(e/data.length)};}
// genel: kuark tezgâhı için kütle tahmini
function predictMass(content,J,p){ // seçenek listesi döndürür [{ad,m}]
 const n=qnum(content);const fl=[...content.split('|')[0]];const ord='udscbt';
 if(n.nq===1&&n.na===1){return J>=1?[{ad:'J = 1 (vektör)',m:mesMass(p,fl.join(''),1)}]:[{ad:'J = 0 (sözde skaler)',m:mesMass(p,fl.join(''),0)},{ad:'J = 1 (vektör)',m:mesMass(p,fl.join(''),1)}];}
 if((n.nq===3&&n.na===0)||(n.nq===0&&n.na===3)){
  const f=fl.map(c=>c.toLowerCase()).map(c=>c==='d'?'u':c);const raw=fl.map(c=>c.toLowerCase());
  // aynı (u≡d kütlece) iki kuark varsa onları çift yap
  let pair=null,odd=null;for(let i=0;i<3&&!pair;i++)for(let j=i+1;j<3;j++)if(f[i]===f[j]){pair=[raw[i],raw[j]];odd=raw[3-i-j];break;}
  const out=[];
  if(f[0]===f[1]&&f[1]===f[2]){out.push({ad:'J = 3/2 (yalnız bu: Pauli + renk)',m:barMass(p,raw,1,1.5)});if(raw.some((c,i)=>c!==raw[0]))out.unshift({ad:'J = 1/2 (N tipi)',m:barMass(p,raw,1,.5)});return out;}
  if(pair){const tr=[...pair,odd];const ud=pair[0]!==pair[1];
   if(ud&&raw.filter(c=>c==='u'||c==='d').length===2){out.push({ad:'J = 1/2, ud çifti spin 0 (Λ tipi)',m:barMass(p,tr,0,.5)});}
   out.push({ad:'J = 1/2'+(ud?', ud çifti spin 1 (Σ tipi)':''),m:barMass(p,tr,1,.5)});out.push({ad:'J = 3/2',m:barMass(p,tr,1,1.5)});return out;}
  const s3=[...raw].sort((x,y)=>ord.indexOf(x)-ord.indexOf(y));
  out.push({ad:'J = 1/2, hafif çift spin 0',m:barMass(p,s3,0,.5)},{ad:'J = 1/2, hafif çift spin 1',m:barMass(p,s3,1,.5)},{ad:'J = 3/2',m:barMass(p,s3,1,1.5)});return out;}
 return[{ad:'kaba tahmin: kuark kütleleri toplamı',m:fl.reduce((s,c)=>s+mq(p,c),0)}];}
// ---- Manyetik moment (yalın kuark modeli) ----
const MUN_MP=938.272;
function muQ(f,ms){return QK[f].q*MUN_MP/ms[f==='d'?'u':f];}
function muBaryon(content,ms){ // sekizli için standart formüller
 const c=sortQ(content);const u=muQ('u',ms),d=muQ('d',ms),s=muQ('s',ms);
 const T={'duu':(4*u-d)/3,'ddu':(4*d-u)/3,'suu':(4*u-s)/3,'dds':(4*d-s)/3,'sss':3*s,'ssu':(4*s-u)/3,'dss':(4*s-d)/3};
 if(c==='dsu')return s; // Λ
 return T[c]??null;}
// ---- Gell-Mann–Okubo ----
function gmo(m){ // m: {N,L,S,X, D,Ss,Xs,O, pi,K,eta}
 const oct={lhs:2*(m.N+m.X),rhs:3*m.L+m.S};oct.dev=(oct.lhs-oct.rhs)/oct.rhs;
 oct.predL=(2*(m.N+m.X)-m.S)/3;oct.predX=(3*m.L+m.S)/2-m.N;
 const d1=m.Ss-m.D,d2=m.Xs-m.Ss;const predO=m.Xs+(d1+d2)/2,predO2=2*m.Xs-m.Ss;
 const eta8=Math.sqrt((4*m.K*m.K-m.pi*m.pi)/3);
 return{oct,d1,d2,d3:m.O-m.Xs,predO,predO2,eta8};}
function mixAngle(m){ // kuadratik GMO ile η–η′ karışım açısı (derece)
 const m8=(4*m.K*m.K-m.pi*m.pi)/3;const t=Math.sqrt((m8-m.eta*m.eta)/(m.etap*m.etap-m8));return -Math.atan(t)*180/Math.PI;}
// ---- Regge ----
const REGGE={rho:['rho0','a2','rho3','a4'],N:['p','N1680','N2220'],D:['D++','D1950','D2420']};
function linfit(xs,ys){const n=xs.length,mx=xs.reduce((a,b)=>a+b)/n,my=ys.reduce((a,b)=>a+b)/n;let sxy=0,sxx=0;for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2;}const b=sxy/sxx;return{a:my-b*mx,b};}
function regge(name){const ids=REGGE[name];const xs=ids.map(i=>(HI[i].m/1000)**2),ys=ids.map(i=>HI[i].J);const f=linfit(xs,ys);return{ids,xs,ys,alpha0:f.a,slope:f.b,sigma:1/(2*Math.PI*f.b)};}
// ---- Kuarkonyum: Cornell potansiyeli, Numerov (GeV birimleri) ----
function quarkonium(o){ // o:{m,kappa,sig,L,nmax,rmax,N, V0}
 const mu=o.m/2,L=o.L||0,N=o.N||3000,rmax=o.rmax||25,h=rmax/N;
 const V=r=>-o.kappa/r+o.sig*r+(o.V0||0);
 const shoot=E=>{let u0=0,u1=Math.pow(h,L+1),nodes=0;const k=r=>2*mu*(E-V(r))-L*(L+1)/(r*r);
  let k0=0,k1=k(h);for(let i=1;i<N;i++){const r2=(i+1)*h,k2=k(r2);const u2=(2*u1*(1-5*h*h*k1/12)-u0*(1+h*h*k0/12))/(1+h*h*k2/12);
   if(u2*u1<0)nodes++;u0=u1;u1=u2;k0=k1;k1=k2;if(Math.abs(u1)>1e30){u0/=1e30;u1/=1e30;}}return{u:u1,nodes};};
 const out=[];let Emin=-3,Emax=6;
 for(let n=0;n<(o.nmax||3);n++){let lo=Emin,hi=Emax;for(let it=0;it<80;it++){const mid=(lo+hi)/2;const s=shoot(mid);if(s.nodes>n)hi=mid;else lo=mid;}
  out.push((lo+hi)/2);}
 return out;}
function wavefn(o,E){const mu=o.m/2,L=o.L||0,N=o.N||3000,rmax=o.rmax||25,h=rmax/N;const V=r=>-o.kappa/r+o.sig*r+(o.V0||0);
 const k=r=>2*mu*(E-V(r))-L*(L+1)/(r*r);const u=[0,Math.pow(h,L+1)];let k0=0,k1=k(h);
 for(let i=1;i<N;i++){const k2=k((i+1)*h);u.push((2*u[i]*(1-5*h*h*k1/12)-u[i-1]*(1+h*h*k0/12))/(1+h*h*k2/12));k0=k1;k1=k2;}
 // sondaki ıraksamayı kes: son en küçük |u| noktasından sonra sıfırla
 let cut=N;let best=Infinity;for(let i=Math.floor(N*0.3);i<N;i++){const a=Math.abs(u[i]);if(a<best){best=a;cut=i;}}
 for(let i=cut;i<=N;i++)u[i]=0;const nr=Math.sqrt(u.reduce((s,x)=>s+x*x,0)*h);return u.map(x=>x/nr);}
const QQ={c:{m:1.84,kappa:0.52,sig:1/(2.34*2.34)},b:{m:5.17,kappa:0.52,sig:1/(2.34*2.34)}};
// spin ortalamalı ölçülen seviyeler (MeV): 1S=(3·J/ψ+η_c)/4 vb. χ, h, η(2S) değerleri PDG’den hatırlandı (kaynaktan kontrol edilmedi)
const QQEXP={c:{'1S':3068.6,'2S':3674.0,'1P':3525.3,'3S':4039,'2P':null},b:{'1S':9445.0,'2S':10017.3,'1P':9899.9,'3S':10355.1,'2P':10260.2}};
function qqLevels(fl,o){const p={...QQ[fl],...(o||{})};const S=quarkonium({...p,L:0,nmax:3}),P=quarkonium({...p,L:1,nmax:2});
 const shift=QQEXP[fl]['1S']-(2*p.m+S[0])*1000;const M=e=>(2*p.m+e)*1000+shift;
 return{p,shift,lv:[{ad:'1S',L:0,n:0,E:S[0],M:M(S[0])},{ad:'2S',L:0,n:1,E:S[1],M:M(S[1])},{ad:'3S',L:0,n:2,E:S[2],M:M(S[2])},{ad:'1P',L:1,n:0,E:P[0],M:M(P[0])},{ad:'2P',L:1,n:1,E:P[1],M:M(P[1])}]};}
// ---- SU(3) çokluları: ağırlık sayımı ----
function su3Count(){const f=['u','d','s'];let all=0,sym=new Set();for(const a of f)for(const b of f)for(const c of f){all++;sym.add([a,b,c].sort().join(''));}return{all,sym:sym.size};}
function gn(id){return qnum(HI[id].q);}
// ---- Testler ----
async function runTests(){
 const R=[],f=(x,d=3)=>(+x).toFixed(d);const add=(a,b,c,ok)=>R.push([a,b,c,ok?'geçti':'KALDI']);
 // 1 Gell-Mann–Nishijima
 let okc=0,tot=0;for(const h of H){const n=qnum(h.q);tot++;const qex=n.I3+(n.B+n.S+n.C+n.Bt+n.T)/2;if(Math.abs(qex-n.Q)<1e-9)okc++;}
 add('Gell-Mann–Nishijima: Q = I₃ + Y/2 (tüm katalog)',tot+' / '+tot,okc+' / '+tot,okc===tot);
 // 2 SU(3) sayımı
 const sc=su3Count();add('3⊗3⊗3 = 27 durum; tam simetrik (onlu) = 10','27 ve 10',sc.all+' ve '+sc.sym,sc.all===27&&sc.sym===10);
 // 3 GMO sekizli
 const M={N:(938.272+939.565)/2,L:1115.683,S:(1189.37+1192.642+1197.449)/3,X:(1314.86+1321.71)/2,D:1232,Ss:(1382.80+1383.7+1387.2)/3,Xs:(1531.80+1535.0)/2,O:1672.45,pi:(2*139.570+134.977)/3,K:(493.677+497.611)/2,eta:547.862,etap:957.78};
 const g=gmo(M);add('Gell-Mann–Okubo sekizli: 2(N+Ξ) ile 3Λ+Σ farkı','< %1 (deneysel)','%'+f(100*g.oct.dev,2),Math.abs(g.oct.dev)<0.01);
 add('Eşit aralık kuralı: Ω⁻ tahmini (2Ξ* − Σ*)','1672,45 MeV (ölçülen)',f(g.predO2,1)+' MeV (fark %'+f(100*(g.predO2-1672.45)/1672.45,2)+')',Math.abs(g.predO2-1672.45)/1672.45<0.01);
 add('Kuadratik GMO: η₈ = √((4m_K² − m_π²)/3)','η ile η′ arası; η’ya yakın',f(g.eta8,1)+' MeV (η: 547,9)',g.eta8>547&&g.eta8<600);
 const th=mixAngle(M);add('η–η′ karışım açısı (kuadratik)','yaklaşık −10° ile −11° (PDG incelemesi)',f(th,1)+'°',th<-9&&th>-12.5);
 // kütle modeli
 const fb=fitModel('B'),fm=fitModel('M');
 add('Baryon kütle modeli: 13 baryon, 5 parametre, KOH','< %1,5',' %'+f(100*fb.rms,2),fb.rms<0.015);
 const dN=barMass(fb.p,'uuu',1,1.5)-barMass(fb.p,'uud',1,.5);add('Δ − N yarılması (model)','293 MeV (ölçülen)',f(dN,0)+' MeV',Math.abs(dN-293)<25);
 const dSL=barMass(fb.p,'uds',1,.5)-barMass(fb.p,'uds',0,.5);add('Σ − Λ yarılması (model, aynı kuarklar)','77,5 MeV (ölçülen)',f(dSL,0)+' MeV',Math.abs(dSL-77.5)<25);
 add('Mezon kütle modeli (π hariç 15 mezon), KOH','< %4',' %'+f(100*fm.rms,2),fm.rms<0.04);
 const mpi=mesMass(fm.p,'uD',0);add('Pion: model ağır tahmin eder (Goldstone bozonu)','138 MeV ölçülen; model çok daha ağır',f(mpi,0)+' MeV',mpi>200);
 // manyetik moment
 const ms={u:336,s:510};const mp=muBaryon('uud',ms),mn=muBaryon('udd',ms),mL=muBaryon('uds',ms);
 add('μ_p/μ_n = −3/2 (SU(6) öngörüsü)','−1,460 (ölçülen)',f(mp/mn,3),Math.abs(mp/mn+1.5)<1e-9);
 add('μ_p (m_u = 336 MeV)','2,793 μ_N',f(mp,3)+' μ_N',Math.abs(mp-2.7928)<0.05);
 add('μ_Λ = μ_s (m_s = 510 MeV)','−0,613 μ_N',f(mL,3)+' μ_N',Math.abs(mL+0.613)<0.02);
 // Regge
 const rg=regge('rho');add('ρ Regge yörüngesi eğimi α′','≈ 0,9 GeV⁻²',f(rg.slope,3)+' GeV⁻²',rg.slope>0.8&&rg.slope<1.0);
 add('Sicim gerilimi σ = 1/(2πα′)','≈ 0,18 GeV² ≈ 0,9 GeV/fm',f(rg.sigma,3)+' GeV² = '+f(rg.sigma*1e6/HBARC/1000,2)+' GeV/fm',rg.sigma>0.15&&rg.sigma<0.2);
 // Numerov doğrulama
 const coul=quarkonium({m:1,kappa:0.5,sig:0,nmax:2,rmax:120,N:12000});const ex=-0.5*0.25/2; // mu=0.5, E=-mu k^2/2n^2
 add('Numerov, saf Coulomb 1S: E = −μκ²/2','−0,062500',f(coul[0],6),Math.abs(coul[0]-ex)<2e-4);
 const lin=quarkonium({m:1,kappa:0,sig:1,nmax:1,rmax:12,N:6000});const exl=Math.pow(1/(2*0.5),1/3)*2.338107;
 add('Numerov, saf doğrusal 1S: E = (σ²/2μ)^{1/3}·2,3381 (Airy sıfırı)',f(exl,5),f(lin[0],5),Math.abs(lin[0]-exl)<1e-3);
 const ec=quarkonium({...QQ.c,nmax:2}),eb=quarkonium({...QQ.b,nmax:3});
 const dc=(ec[1]-ec[0])*1000,db=(eb[1]-eb[0])*1000;
 add('Tılsımonyum 2S − 1S (Cornell; Eichten vd. 1980)','589 MeV (ψ(2S) − J/ψ)',f(dc,0)+' MeV',Math.abs(dc-589)<60);
 add('Altonyum 2S − 1S (aynı potansiyel)','563 MeV (Υ(2S) − Υ(1S))',f(db,0)+' MeV',Math.abs(db-563)<60);
 // bozunmalar
 const t=(p,d)=>checkDecay(p,d);
 const c1=t('Lam',['p','pi-']),c2=t('D++',['p','pi+']),c3=t('Sig0',['Lam','g']),c4=t('p',['e+','pi0']),c5=t('n',['p','e-','veb']),c6=t('Om',['Lam','K-']);
 add('Sınıflama: Λ→pπ⁻, Δ⁺⁺→pπ⁺, Σ⁰→Λγ, p→e⁺π⁰','zayıf, güçlü, EM, yasak',[c1.tip,c2.tip,c3.tip,c4.tip].join(', '),c1.tip==='zayıf'&&c2.tip==='güçlü'&&c3.tip==='EM'&&c4.tip==='yasak');
 add('n → p e⁻ ν̄ : açığa çıkan enerji','0,782 MeV',f(c5.Qval,3)+' MeV',Math.abs(c5.Qval-0.782)<0.002);
 add('Λ → pπ⁻ : iki cisim momentumu p*','101 MeV/c (PDG)',f(c1.p,1)+' MeV/c',Math.abs(c1.p-101)<1);
 add('Ω⁻ → ΛK⁻ : Q değeri','63,1 MeV',f(c6.Qval,1)+' MeV',Math.abs(c6.Qval-63.1)<0.2);
 add('Genişlik–ömür: Δ(1232), τ = ħ/Γ','5,6 × 10⁻²⁴ s',(HBAR/117).toExponential(2)+' s',Math.abs(HBAR/117-5.63e-24)<0.1e-24);
 // renk
 const w1=colourWhite(bestColours('uud')),w2=colourWhite(bestColours('cCuD')),w3=colourWhite(bestColours('uudcC')),w4=hadronType('ud').izin;
 add('Renk: uud, cc̄ud̄, uudcc̄ beyaz yapılabilir; ud yapılamaz','evet, evet, evet, hayır',[w1,w2,w3,w4].map(x=>x?'evet':'hayır').join(', '),w1&&w2&&w3&&!w4);
 return R;}
/*CORE-END*/
if(typeof module!=='undefined')module.exports={QK,H,HI,LP,qnum,qhtml,qtext,pinfo,checkDecay,colourWhite,bestColours,hadronType,spinsJ,parityL0,matches,MESFIT,BARFIT,MP0,mesMass,barMass,fitModel,predictMass,muBaryon,gmo,mixAngle,REGGE,regge,linfit,quarkonium,wavefn,QQ,QQEXP,qqLevels,su3Count,runTests};
