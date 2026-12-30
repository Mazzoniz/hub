// Desenha formas suaves (ossos grossos, ovos, placas, aros) vistas de um lado. gcc -O3 -ffast-math -fopenmp -shared -fPIC forma.c -o forma.so -lm
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V; typedef struct{int t;float v[16];}Pr; typedef struct{int id,sim,i0,n,c0,cn;float k,kf,kc,bx,by,bz,br,tom;}Pa; typedef struct{int id,sim,i0,n;float tom;}Ti;
static inline V v3(float a,float b,float c){V r={a,b,c};return r;} static inline V S(V a,V b){return v3(a.x-b.x,a.y-b.y,a.z-b.z);} static inline V A(V a,V b){return v3(a.x+b.x,a.y+b.y,a.z+b.z);} static inline V M(V a,float k){return v3(a.x*k,a.y*k,a.z*k);}
static inline float D(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static inline V X(V a,V b){return v3(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);} static inline float L(V a){return sqrtf(D(a,a));} static inline float cl(float x){return x<0?0:x>1?1:x;} static inline float sg(float x){return x>0?1:x<0?-1:0;}
static inline float smin(float a,float b,float k){if(k<=0)return a<b?a:b;float h=k-fabsf(a-b);if(h<0)h=0;h/=k;return (a<b?a:b)-h*h*k*.25f;}
static float prim(const Pr*q,V p){const float*v=q->v;
 if(q->t==0){V a=v3(v[0],v[1],v[2]),b=v3(v[3],v[4],v[5]);float r1=v[6],r2=v[7];V ba=S(b,a);float l2=D(ba,ba),rr=r1-r2,a2=l2-rr*rr;if(a2<=1e-6f){float d1=L(S(p,a))-r1,d2=L(S(p,b))-r2;return d1<d2?d1:d2;}float il=1/l2;V pa=S(p,a);float y=D(pa,ba),z=y-l2;V w=S(M(pa,l2),M(ba,y));float x2=D(w,w),y2=y*y*l2,z2=z*z*l2,k=sg(rr)*rr*rr*x2;if(sg(z)*a2*z2>k)return sqrtf(x2+z2)*il-r2;if(sg(y)*a2*y2<k)return sqrtf(x2+y2)*il-r1;return(sqrtf(x2*a2*il)+y*rr)*il-r1;}
 if(q->t==1){V d=S(p,v3(v[0],v[1],v[2]));V l=v3(D(d,v3(v[6],v[7],v[8])),D(d,v3(v[9],v[10],v[11])),D(d,v3(v[12],v[13],v[14])));V a=v3(l.x/v[3],l.y/v[4],l.z/v[5]),b=v3(a.x/v[3],a.y/v[4],a.z/v[5]);float k0=L(a),k1=L(b);float m=v[3]<v[4]?v[3]:v[4];m=m<v[5]?m:v[5];if(k1<1e-6f)return -m;return k0*(k0-1)/k1;}
 if(q->t==2){V a=v3(v[0],v[1],v[2]),b=v3(v[3],v[4],v[5]),c=v3(v[6],v[7],v[8]);V ba=S(b,a),pa=S(p,a),cb=S(c,b),pb=S(p,b),ac=S(a,c),pc=S(p,c),n=X(ba,ac);float d;
  if(sg(D(X(ba,n),pa))+sg(D(X(cb,n),pb))+sg(D(X(ac,n),pc))<2){V e=S(M(ba,cl(D(ba,pa)/D(ba,ba))),pa),f=S(M(cb,cl(D(cb,pb)/D(cb,cb))),pb),g=S(M(ac,cl(D(ac,pc)/D(ac,ac))),pc);d=fminf(D(e,e),fminf(D(f,f),D(g,g)));}else{float h=D(n,pa);d=h*h/D(n,n);}V m=M(A(a,b),.5f),e=S(c,m);float w=cl(D(S(p,m),e)/(D(e,e)+1e-6f));return sqrtf(d)-(v[9]+(v[10]-v[9])*w);}
 if(q->t==4){V a=v3(v[0],v[1],v[2]),b=v3(v[3],v[4],v[5]);float R=v[7],r=v[6]-R;V ba=S(b,a),pa=S(p,a);float bb=D(ba,ba),h=sqrtf(bb),y=D(pa,ba)/bb;float x=L(S(pa,M(ba,y)))-r,w=fabsf(y-.5f)*h-h*.5f+R;float in=fminf(fmaxf(x,w),0);x=fmaxf(x,0);w=fmaxf(w,0);return in+sqrtf(x*x+w*w)-R;}
 if(q->t==5){V d=S(p,v3(v[0],v[1],v[2]));float R=.16f*fminf(v[3],fminf(v[4],v[5]));V l=v3(fabsf(D(d,v3(v[6],v[7],v[8])))-v[3]+R,fabsf(D(d,v3(v[9],v[10],v[11])))-v[4]+R,fabsf(D(d,v3(v[12],v[13],v[14])))-v[5]+R);float in=fminf(fmaxf(l.x,fmaxf(l.y,l.z)),0);l=v3(fmaxf(l.x,0),fmaxf(l.y,0),fmaxf(l.z,0));return in+L(l)-R;}
 {V d=S(p,v3(v[0],v[1],v[2])),n=v3(v[3],v[4],v[5]);float h=D(d,n);float r=L(S(d,M(n,h)))-v[6];return sqrtf(r*r+h*h)-v[7];}}
static const Pr*G;static const Pa*P;static const Ti*T;static int NP,NT;
static float mapa(V p,int*id,float*tom){float d=1e9f;int m=-1;V q=v3(fabsf(p.x),p.y,p.z);for(int i=0;i<NP;i++){const Pa*a=P+i;V u=a->sim?q:p;float lb=L(S(u,v3(a->bx,a->by,a->bz)))-a->br;if(lb>d+a->kf&&lb>.5f)continue;float e=1e9f;for(int j=0;j<a->n;j++)e=smin(e,prim(G+a->i0+j,u),a->k);
  if(a->cn){float c=1e9f;for(int j=0;j<a->cn;j++)c=smin(c,prim(G+a->c0+j,u),a->k*.5f);e=-smin(-e,c,a->kc);} if(e<d)m=i;d=smin(d,e,a->kf);}
 if(id){*id=P[m].id;*tom=P[m].tom;} return d;}
// saida: 7 por ponto: fundura, id, nx, ny, nz, tom, sombra de canto
void desenha(const Pr*g,const Pa*p,int np,const Ti*t,int nt,const float*cam,int W,int H,float x0,float y0,float esc,float*o){G=g;P=p;NP=np;T=t;NT=nt;V R=v3(cam[0],cam[1],cam[2]),U=v3(cam[3],cam[4],cam[5]),F=v3(cam[6],cam[7],cam[8]);
#pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){float*s=o+7*(y*W+x);memset(s,0,28);s[0]=-99;V b=A(A(M(R,x0+x*esc),M(U,y0-y*esc)),M(F,-20));float z=0;int ok=0;for(int i=0;i<220&&z<40;i++){float d=mapa(A(b,M(F,z)),0,0);if(d<.004f){ok=1;break;}z+=d*.85f;}if(!ok)continue;V h=A(b,M(F,z));int id;float tom;mapa(h,&id,&tom);
  V n=v3(0,0,0);const float e=.012f;static const float K[4][3]={{1,-1,-1},{-1,-1,1},{-1,1,-1},{1,1,1}};for(int i=0;i<4;i++){V k=v3(K[i][0],K[i][1],K[i][2]);n=A(n,M(k,mapa(A(h,M(k,e)),0,0)));}n=M(n,1/(L(n)+1e-9f));
  for(int i=0;i<nt;i++){if(t[i].id>=1000&&0)continue;V u=t[i].sim?v3(fabsf(h.x),h.y,h.z):h;int so=(int)g[t[i].i0].v[15];if(so>0&&so!=id&&so<1000)continue;for(int j=0;j<t[i].n;j++)if(prim(g+t[i].i0+j,u)<0){id=t[i].id;tom=t[i].tom;break;}}
  float ao=0;for(int i=1;i<=4;i++){float r=i*.22f;ao+=fmaxf(0,r-mapa(A(h,M(n,r)),0,0))/r;}
  s[0]=20-z;s[1]=id;s[2]=D(n,R);s[3]=D(n,U);s[4]=-D(n,F);s[5]=tom;s[6]=ao/4;}}
