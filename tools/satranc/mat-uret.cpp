// Mat problemi üretici: tek anahtarlı "N hamlede mat" konumları. Tam arama; sonuç kesindir (motor tahmini değil).
//   g++ -O3 -march=native mat-uret.cpp -o mat-uret && ./mat-uret <tohum> <saniye> <enAzN> <enÇokN>
#include <bits/stdc++.h>
using namespace std;
typedef unsigned long long U;
static U sd; static U rn(){sd^=sd<<13;sd^=sd>>7;sd^=sd<<17;return sd;} static int R(int n){return (rn()>>11)%n;}
enum{B0,P,N,B,RK,Q,K}; // + beyaz, - siyah
struct M{unsigned char f,t,pr,ep;};
struct Poz{signed char b[128];int ks[2];int ep;}; // ks[0]=beyaz
static const int DN[8]={33,31,18,14,-33,-31,-18,-14},DB[4]={17,15,-17,-15},DR[4]={16,-16,1,-1};
static bool tehdit(const Poz&p,int s,int r){ // r: saldıran taraf +1/-1
  int pd=r>0?-16:16; for(int d:{pd-1,pd+1}){int x=s+d; if(!(x&0x88)&&p.b[x]==r*P)return true;}
  for(int d:DN){int x=s+d;if(!(x&0x88)&&p.b[x]==r*N)return true;}
  for(int d:DB){int x=s+d;if(!(x&0x88)&&p.b[x]==r*K)return true;while(!(x&0x88)){int v=p.b[x]*r;if(v){if(p.b[x]*r>0&&(v==B||v==Q))return true;break;}x+=d;}}
  for(int d:DR){int x=s+d;if(!(x&0x88)&&p.b[x]==r*K)return true;while(!(x&0x88)){int v=p.b[x]*r;if(v){if(v==RK||v==Q)return true;break;}x+=d;}}
  return false;}
static void yap(Poz&p,const M&m){int v=p.b[m.f],r=v>0?1:-1;p.b[m.f]=0;if(m.ep)p.b[m.t-16*r]=0;p.b[m.t]=m.pr?r*m.pr:v;if(v==r*K)p.ks[r<0]=m.t;p.ep=-1;if(v==r*P&&abs(m.t-m.f)==32)p.ep=(m.t+m.f)/2;}
// yasal hamleler; dizi 256'lık
static int uret(const Poz&p,int r,M*o){int n=0;auto ekle=[&](int f,int t,int pr,int ep){M m{(unsigned char)f,(unsigned char)t,(unsigned char)pr,(unsigned char)ep};Poz q=p;yap(q,m);if(!tehdit(q,q.ks[r<0],-r))o[n++]=m;};
  for(int s=0;s<128;s++){if(s&0x88){s+=7;continue;}int v=p.b[s]*r;if(v<=0)continue;
    if(v==P){int f=16*r,t=s+f;int son=r>0?7:0;auto pk=[&](int t,int ep){if((t>>4)==son)for(int q:{Q,N,RK,B})ekle(s,t,q,0);else ekle(s,t,0,ep);};
      if(!(t&0x88)&&!p.b[t]){pk(t,0);if((s>>4)==(r>0?1:6)&&!p.b[t+f])ekle(s,t+f,0,0);}
      for(int d:{f-1,f+1}){int x=s+d;if(x&0x88)continue;if(p.b[x]*r<0)pk(x,0);else if(x==p.ep)pk(x,1);}
    }else if(v==N){for(int d:DN){int x=s+d;if(!(x&0x88)&&p.b[x]*r<=0)ekle(s,x,0,0);}}
    else{auto kay=[&](const int*D){for(int i=0;i<4;i++){int x=s+D[i];while(!(x&0x88)){int w=p.b[x]*r;if(w>0)break;ekle(s,x,0,0);if(w<0||v==K)break;x+=D[i];}}};
      if(v!=RK)kay(DB);if(v!=B)kay(DR);}
  }return n;}
static U dugum,LIM;static M oldur[12];
static bool beyazMat(const Poz&p,int n);
// siyah oynar: bütün hamlelerden sonra beyaz n hamlede mat ediyor mu?
static bool siyahKayip(const Poz&p,int n){M h[256];int c=uret(p,-1,h);dugum++;if(!c)return tehdit(p,p.ks[1],1);if(n==0||dugum>LIM)return false;
  M&k=oldur[n];for(int i=1;i<c;i++)if(h[i].f==k.f&&h[i].t==k.t){swap(h[0],h[i]);break;}
  for(int i=0;i<c;i++){Poz q=p;yap(q,h[i]);if(!beyazMat(q,n)){k=h[i];return false;}}return true;}
static bool beyazMat(const Poz&p,int n){M h[256];int c=uret(p,1,h);
  if(n==1){for(int i=0;i<c;i++){Poz q=p;yap(q,h[i]);if(!tehdit(q,q.ks[1],1))continue;M g[256];if(!uret(q,-1,g))return true;dugum++;}return false;}
  // önce şahlar
  for(int tur=0;tur<2;tur++)for(int i=0;i<c;i++){Poz q=p;yap(q,h[i]);if(tehdit(q,q.ks[1],1)!=(tur==0))continue;if(dugum>LIM)return false;if(siyahKayip(q,n-1))return true;}
  return false;}
static string uci(const M&m){string s;s+=char('a'+(m.f&7));s+=char('1'+(m.f>>4));s+=char('a'+(m.t&7));s+=char('1'+(m.t>>4));if(m.pr)s+=" pnbrqk"[m.pr];return s;}
static string fen(const Poz&p){string s;for(int y=7;y>=0;y--){int b=0;for(int x=0;x<8;x++){int v=p.b[y*16+x];if(!v)b++;else{if(b)s+=char('0'+b);b=0;s+=v>0?" PNBRQK"[v]:" pnbrqk"[-v];}}if(b)s+=char('0'+b);if(y)s+='/';}return s+" w - - 0 1";}
static int enKisa(const Poz&p,int ust){for(int n=1;n<=ust;n++)if(beyazMat(p,n))return n;return 99;}
int main(int c,char**v){sd=strtoull(v[1],0,10)*0x9E3779B97F4A7C15ull|1;double sn=atof(v[2]);int n0=atoi(v[3]),n1=atoi(v[4]);auto t0=chrono::steady_clock::now();
  while(chrono::duration<double>(chrono::steady_clock::now()-t0).count()<sn){
    Poz p;memset(&p,0,sizeof p);p.ep=-1;int kx=R(8),ky=R(8);if(R(3))(R(2)?kx:ky)=R(2)*7;int bk=ky*16+kx;p.b[bk]=-K;p.ks[1]=bk;
    auto bos=[&](bool yak){for(;;){int s;if(yak){int dx=R(7)-3,dy=R(7)-3;s=bk+dy*16+dx;}else s=R(8)*16+R(8);if(s<0||(s&0x88)||p.b[s])continue;return s;}};
    int wk;do wk=bos(R(2));while(abs((wk>>4)-ky)<=1&&abs((wk&7)-kx)<=1);p.b[wk]=K;p.ks[0]=wk;
    int say=2+R(4),bs=1+R(6);int mal=0,qs=0;
    for(int i=0;i<say;i++){int t="\5\4\4\3\3\2\2\2\1\1\1"[R(11)];if(t==Q&&qs++)t=N;int s=bos(R(3)>0);if(t==P&&((s>>4)==0||(s>>4)>5))t=N;p.b[s]=t;mal+=t==P?1:t==Q?9:t==RK?5:3;}
    if(mal<5)continue;
    for(int i=0;i<bs;i++){int t="\1\1\1\1\1\2\3\4\1\2\3\4\5"[R(13)];int s=bos(R(3)>0);if(t==P&&((s>>4)==0||(s>>4)==7))continue;p.b[s]=-t;}
    if(tehdit(p,bk,1)||tehdit(p,wk,-1))continue;
    LIM=300000;dugum=0;bool er=false;for(int n=1;n<n0&&!er;n++)er=beyazMat(p,n);if(er||dugum>LIM)continue;
    int N0=0;for(int n=n0;n<=n1;n++){LIM=n==3?3000000:20000000;dugum=0;if(beyazMat(p,n)&&dugum<=LIM){N0=n;break;}if(dugum>LIM)break;}
    if(!N0)continue;
    LIM=~0ull>>1;M h[256];int hc=uret(p,1,h),an=-1,k=0;for(int i=0;i<hc&&k<2;i++){Poz q=p;yap(q,h[i]);if(siyahKayip(q,N0-1)){an=i;k++;}}
    if(k!=1)continue;Poz q=p;yap(q,h[an]);bool sah=tehdit(q,q.ks[1],1),al=p.b[h[an].t]!=0;if(al||h[an].pr)continue;if(sah&&N0<4)continue;
    // anahtardan sonra siyahın en az iki seçeneği olsun; çözüm hattında en uzun savunma, eşitlikte beyazın tek devamlı olanı
    M g[256];int gc=uret(q,-1,g);if(gc<2)continue;
    string coz=uci(h[an]);Poz w=q;int kal=N0-1,tek=1;
    while(kal>0){M d[256];int dc=uret(w,-1,d);int sec=-1,puan=-1;for(int i=0;i<dc;i++){Poz z=w;yap(z,d[i]);if(kal>1&&beyazMat(z,kal-1))continue;M e[256];int ec=uret(z,1,e),kz=0;for(int j=0;j<ec&&kz<3;j++){Poz y=z;yap(y,e[j]);if(siyahKayip(y,kal-1))kz++;}int pu=kz==1?10:kz==2?5:1;pu=pu*4+R(4);if(pu>puan){puan=pu;sec=i;}}
      if(sec<0)break;coz+=" "+uci(d[sec]);yap(w,d[sec]);M e[256];int ec=uret(w,1,e);int kz=0,ilk=-1;for(int j=0;j<ec;j++){Poz y=w;yap(y,e[j]);if(siyahKayip(y,kal-1)){kz++;if(ilk<0)ilk=j;}}if(kz>1)tek=0;coz+=" "+uci(e[ilk]);yap(w,e[ilk]);kal--;}
    if(kal)continue;
    // çeldirici sayısı: ilk hamlede şah çeken seçenekler ve siyahın yanıt sayısı zorluğu artırır
    int sc=0;for(int i=0;i<hc;i++){Poz y=p;yap(y,h[i]);sc+=tehdit(y,y.ks[1],1);}
    int as=0;for(int i=0;i<128;i++)if(!(i&0x88)&&p.b[i])as++;
    printf("{\"fen\":\"%s\",\"coz\":\"%s\",\"n\":%d,\"sah\":%d,\"sec\":%d,\"yanit\":%d,\"hamle\":%d,\"tek\":%d,\"tas\":%d}\n",fen(p).c_str(),coz.c_str(),N0,(int)sah,sc,gc,hc,tek,as);fflush(stdout);
  }}
