// TD self-play trainer for tavla (classic=0) and hapis=1
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <stdint.h>
typedef struct { signed char m[2][25]; signed char p[2][24]; signed char off[2]; } Pos; // m[side][rank], 24=bar; side 0 = on roll ; p = pinned
static int V=0, NI, NH=96; 
static uint64_t S[2]={88172645463325252ull,1234567ull};
static inline uint64_t rn(){uint64_t a=S[0],b=S[1];S[0]=b;a^=a<<23;S[1]=a^b^(a>>17)^(b>>26);return S[1]+b;}
static inline double ru(){return (rn()>>11)*(1.0/9007199254740992.0);}
static void start(Pos*s){memset(s,0,sizeof*s);for(int k=0;k<2;k++){if(V){s->m[k][23]=15;}else{s->m[k][23]=2;s->m[k][12]=5;s->m[k][7]=3;s->m[k][5]=5;}}}
static void flip(const Pos*a,Pos*b){memcpy(b->m[0],a->m[1],25);memcpy(b->m[1],a->m[0],25);memcpy(b->p[0],a->p[1],24);memcpy(b->p[1],a->p[0],24);b->off[0]=a->off[1];b->off[1]=a->off[0];}
static inline int maxr(const Pos*s){ if(s->m[0][24])return 24; for(int r=23;r>=0;r--) if(s->m[0][r]||s->p[0][r]) return r; return -1;}
// apply single; returns 0 illegal
static int mv(const Pos*s,int r,int d,Pos*o){
  if(!s->m[0][r])return 0; if(r!=24&&s->m[0][24])return 0; int t=r-d;
  if(t>=0){ int q=23-t, oc=s->m[1][q]; if(oc>=2||(oc>=1&&s->p[0][t]))return 0; }
  else { int M=maxr(s); if(M>5)return 0; if(t<-1&&M>r)return 0; }
  *o=*s; o->m[0][r]--; if(V&&r<24&&!o->m[0][r]&&o->p[1][23-r]){o->p[1][23-r]=0;o->m[1][23-r]++;}
  if(t<0)o->off[0]++; else { o->m[0][t]++; int q=23-t; if(o->m[1][q]==1){ o->m[1][q]=0; if(V)o->p[1][q]=1; else o->m[1][24]++; } }
  return 1; }
#define MX 4000
typedef struct { Pos a[MX]; int n; } List;
static int bestd; static int keyeq(const Pos*a,const Pos*b){return !memcmp(a,b,sizeof*a);}
static void add(List*L,const Pos*s){for(int i=0;i<L->n;i++)if(keyeq(&L->a[i],s))return; if(L->n<MX)L->a[L->n++]=*s;}
static void rec(const Pos*s,const int*d,int nd,int used,int same,int lastr,List*L){
  int any=0; Pos o; if(nd){ for(int r=(same?lastr:24);r>=0;r--) if(mv(s,r,d[0],&o)){any=1;rec(&o,d+1,nd-1,used+1,same,r,L);} }
  if(!any){ if(used>bestd){bestd=used;L->n=0;} if(used==bestd)add(L,s);} }
static void gen(const Pos*s,int a,int b,List*L){ L->n=0;bestd=0; 
  if(a==b){int d[4]={a,a,a,a};rec(s,d,4,0,1,24,L);} 
  else { int hi=a>b?a:b,lo=a>b?b:a; int d1[2]={hi,lo},d2[2]={lo,hi}; rec(s,d1,2,0,0,24,L); 
    if(bestd==1){ // d1 path may contain hi-only results; check lo-first gives 2
      List*T=malloc(sizeof(List));T->n=0;int sv=bestd;bestd=0;rec(s,d2,2,0,0,24,T); if(bestd==2)*L=*T; else {bestd=sv; /* hi playable? */ Pos o;int h=0;for(int r=24;r>=0;r--)if(mv(s,r,hi,&o))h=1; if(!h)*L=*T; } free(T);} 
    else if(bestd==2){ List*T=malloc(sizeof(List));T->n=0;bestd=2; int k=L->n; rec(s,d2,2,0,0,24,T); for(int i=0;i<T->n;i++)add(L,&T->a[i]); (void)k; free(T);} 
    else { rec(s,d2,2,0,0,24,L);} } }
/* terminal: 0 none; for side just moved (side0): 1 win,2 mars ; hapis: 3 draw, -2 lose */
static int term(const Pos*s){ if(s->off[0]==15)return s->off[1]?1:2; if(V){ int my=s->p[0][23],op=s->p[1][23]; if(my&&op)return 3; if(op&&!s->m[0][23])return 2; if(my&&!s->m[1][23])return -2; } return 0; }
// ---- net
static float *W1,*B1; static float W2[3][256],B2[3];
static int feat(const Pos*s,int*ix,float*vx){int n=0,k=0;
#define F(v) {float _v=(v); if(_v!=0){ix[n]=k;vx[n++]=_v;} k++;}
 for(int q=0;q<2;q++)for(int r=0;r<24;r++){int c=s->m[q][r];F(c>=1);F(c>=2);F(c>=3);F(c>3?(c-3)*.5f:0);F(c==1);if(V)F(s->p[q][r]);}
 for(int q=0;q<2;q++){int pp=0;for(int r=0;r<25;r++)pp+=s->m[q][r]*(r+1);if(V)for(int r=0;r<24;r++)pp+=s->p[q][r]*(r+1);F(s->m[q][24]*.5f);F(s->off[q]/15.f);F(pp/(V?360.f:167.f));F(s->m[q][24]>0);}
 {int a=maxr(s);int b=24;for(;b>=0;b--)if(s->m[1][b]||(b<24&&s->p[1][b]))break;F(a+b<23?1:0);F(s->off[0]==0);F(s->off[1]==0);}
 NI=k;return n;}
static float h[256];
static void fwd(const Pos*s,float*o,int*ix,float*vx,int*nn){int n=feat(s,ix,vx);*nn=n;memcpy(h,B1,NH*4);for(int i=0;i<n;i++){float v=vx[i],*w=W1+ix[i]*NH;for(int j=0;j<NH;j++)h[j]+=v*w[j];}
 for(int j=0;j<NH;j++)h[j]=1.f/(1.f+expf(-h[j])); for(int k=0;k<3;k++){float t=B2[k];for(int j=0;j<NH;j++)t+=W2[k][j]*h[j];o[k]=1.f/(1.f+expf(-t));}}
static void train(const Pos*s,const float*tg,float lr){int ix[512];float vx[512];int n;float o[3];fwd(s,o,ix,vx,&n);float gh[256]={0};
 for(int k=0;k<3;k++){float g=(tg[k]-o[k]);if(k)g*=1.f; /* CE gradient */ for(int j=0;j<NH;j++){gh[j]+=g*W2[k][j];} float gg=lr*g;for(int j=0;j<NH;j++)W2[k][j]+=gg*h[j];B2[k]+=gg;}
 for(int j=0;j<NH;j++)gh[j]*=h[j]*(1-h[j])*lr; for(int j=0;j<NH;j++)B1[j]+=gh[j]; for(int i=0;i<n;i++){float v=vx[i],*w=W1+ix[i]*NH;for(int j=0;j<NH;j++)w[j]+=v*gh[j];}}
static float eqAfter(const Pos*a,float*to){ // a: after my move (side0 = mover). returns equity for mover; to= target outputs for mover
 int t=term(a); float o[3]; if(t){ if(t==3){to[0]=.5;to[1]=to[2]=0;} else if(t>0){to[0]=1;to[1]=t==2;to[2]=0;} else {to[0]=0;to[1]=0;to[2]=1;} } else { Pos f;flip(a,&f);int ix[512];float vx[512];int n;fwd(&f,o,ix,vx,&n);to[0]=1-o[0];to[1]=o[2];to[2]=o[1];}
 return 2*to[0]-1+to[1]-to[2]; }
static void save(const char*fn){FILE*f=fopen(fn,"wb");int hd[3]={V,NI,NH};fwrite(hd,4,3,f);fwrite(W1,4,NI*NH,f);fwrite(B1,4,NH,f);for(int k=0;k<3;k++)fwrite(W2[k],4,NH,f);fwrite(B2,4,3,f);fclose(f);}
static int load(const char*fn){FILE*f=fopen(fn,"rb");if(!f)return 0;int hd[3];fread(hd,4,3,f);NH=hd[2];fread(W1,4,hd[1]*NH,f);fread(B1,4,NH,f);for(int k=0;k<3;k++)fread(W2[k],4,NH,f);fread(B2,4,3,f);fclose(f);return 1;}
static List L;
static int pick(const Pos*s,int a,int b,float*to,Pos*out){gen(s,a,b,&L);float be=-9;int bi=0;float t[3];for(int i=0;i<L.n;i++){float e=eqAfter(&L.a[i],t);if(e>be){be=e;bi=i;memcpy(to,t,12);}}*out=L.a[bi];return bi;}
// simple heuristic opponent
static float heur(const Pos*a){int t=term(a);if(t)return t>0&&t<3?1e6:-1e6;float e=0;int pm=0,po=0;for(int r=0;r<25;r++){pm+=a->m[0][r]*(r+1);po+=a->m[1][r]*(r+1);}e=(po-pm)*.02f;for(int r=0;r<24;r++){int c=a->m[0][r];if(c>=2)e+=r<7?.35f:.15f;if(c==1){int thr=0;for(int d=1;d<=11;d++){int x=23-r;if(x+d<=24&&a->m[1][x+d])thr+=d<=6?11-d/2:2;}e-=thr*.012f*(1+(23-r)/12.f);}if(V&&a->p[1][r])e+=.5+.05*r;if(V&&a->p[0][r])e-=.8;}e+=a->m[1][24]*.4f+a->off[0]*.1f;return e;}
int main0(int c,char**v){ V=atoi(v[1]);long N=atol(v[2]);const char*fn=v[3];if(c>4)NH=atoi(v[4]);float lr0=c>5?atof(v[5]):.1;float lr1=c>6?atof(v[6]):.01; if(c>7)S[0]^=atol(v[7])*7919; W1=calloc(512*256,4);B1=calloc(256,4);Pos s;start(&s);int ix[512];float vx[512];feat(&s,ix,vx);
 if(!load(fn)){for(int i=0;i<NI*NH;i++)W1[i]=(ru()-.5)*.2;for(int k=0;k<3;k++)for(int j=0;j<NH;j++)W2[k][j]=(ru()-.5)*.2;B2[1]=B2[2]=-1;}
 fprintf(stderr,"NI=%d NH=%d\n",NI,NH);
 long tot=0;double t=0; for(long g=0;g<N;g++){ float lr=lr0*pow(lr1/lr0,(double)g/N); start(&s); int turns=0;
  // random opening variety: some games begin with random plies
  int rp=(ru()<.15)?(int)(ru()*10):0;
  while(turns<600){int a=1+rn()%6,b=1+rn()%6;if(!turns&&!V)while(a==b)b=1+rn()%6;float to[3];Pos o; if(turns<rp){gen(&s,a,b,&L);o=L.a[rn()%L.n];} else {pick(&s,a,b,to,&o);train(&s,to,lr);} turns++; if(term(&o))break; flip(&o,&s);} tot+=turns;
  if((g+1)%(N/10)==0){ save(fn); // bench vs heuristic
   double pts=0;int G=2000,w=0;for(int i=0;i<G;i++){start(&s);int side=i&1;int k=0;while(k++<600){int a=1+rn()%6,b=1+rn()%6;Pos o;float to[3];if(side==0)pick(&s,a,b,to,&o);else{gen(&s,a,b,&L);float be=-1e9;int bi=0;for(int j=0;j<L.n;j++){float e=heur(&L.a[j]);if(e>be){be=e;bi=j;}}o=L.a[bi];}int q=term(&o);if(q){if(q!=3){double p=q;pts+=side==0?p:-p;w+=(side==0)==(q>0);}break;}flip(&o,&s);side^=1;}}
   start(&s);float o[3];int n;fwd(&s,o,ix,vx,&n);fprintf(stderr,"%ld games avgturn %.1f | vs heur ppg %.3f win %.3f | start w %.3f wg %.3f lg %.3f\n",g+1,tot/(double)(g+1),pts/G,w/(double)G,o[0],o[1],o[2]);}
 } save(fn);
 // openings
 if(!V){int R[][2]={{3,1},{4,2},{6,1},{5,3},{6,5},{2,1},{6,4},{4,3}};for(int i=0;i<8;i++){start(&s);Pos o;float to[3];pick(&s,R[i][0],R[i][1],to,&o);printf("%d%d:",R[i][0],R[i][1]);for(int r=23;r>=0;r--){int d=o.m[0][r]-s.m[0][r];if(d)printf(" %d%+d",r+1,d);}printf("  eq %.3f\n",2*to[0]-1+to[1]-to[2]);}}
}
int main(int c,char**v){V=atoi(v[1]);W1=calloc(512*256,4);B1=calloc(256,4);load(v[2]);int x;Pos s;while(1){memset(&s,0,sizeof s);for(int q=0;q<2;q++)for(int r=0;r<25;r++){if(scanf("%d",&x)!=1)return 0;s.m[q][r]=x;}for(int q=0;q<2;q++)for(int r=0;r<24;r++){scanf("%d",&x);s.p[q][r]=x;}for(int q=0;q<2;q++){scanf("%d",&x);s.off[q]=x;}int a,b;scanf("%d%d",&a,&b);Pos o;float to[3];pick(&s,a,b,to,&o);int ix[512];float vx[512];int n;float oo[3];fwd(&s,oo,ix,vx,&n);printf("%d %.5f %.5f %.5f %.5f\n",L.n,oo[0],oo[1],oo[2],2*to[0]-1+to[1]-to[2]);}}
