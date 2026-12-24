#define MAXN 1600
typedef unsigned long size_t_;
void*memcpy(void*d,const void*s,unsigned long n){__builtin_memcpy(d,s,0);char*a=d;const char*b=s;while(n--)*a++=*b++;return d;}
void*memset(void*d,int c,unsigned long n){char*a=d;while(n--)*a++=(char)c;return d;}
#include "dem.h"
static double Qn[4*MAXN];static float out[8*MAXN];static double Rc=9.0,aa=3.818,ytopf=0;static unsigned long long S=88172645463325252ULL;
static double rnd(void){S^=S<<13;S^=S>>7;S^=S<<17;return (S>>11)*(1.0/9007199254740992.0);}
static double p8(double x){x*=x;x*=x;return x*x;}
static double root8(double x){return __builtin_sqrt(__builtin_sqrt(__builtin_sqrt(x)));}
static int warm;static double passed;static double clogT;
static double sinn(double x){double k=(double)(long)(x/6.283185307179586+(x<0?-.5:.5));x-=k*6.283185307179586;double x2=x*x;return x*(1-x2/6*(1-x2/20*(1-x2/42*(1-x2/72*(1-x2/110*(1-x2/156))))));}
__attribute__((export_name("ptr"))) float*ptr(void){return out;}
__attribute__((export_name("count"))) int count(void){return N;}
__attribute__((export_name("setup"))) void setup(int want,double seed){
  S^=(unsigned long long)(seed*1e6);mu=.5;muw=.4;mur=.15;wy0=-16;wdy=46./(NT-1);for(int i=0;i<NT;i++){double y=wy0+i*wdy,r=__builtin_sqrt(aa*aa+y*y*.5625);if(y>0)r=1/root8(1/p8(r)+1/p8(Rc));wr[i]=r;}
  yfloor=-1e9;yceil=1e9;setk(.034);N=0;coh=0;gx=0;gy=-1;yfloor=-.3;double y=1;
  while(N<want&&y<27){double r,s;wall(y,&r,&s);for(double u=-r;u<=r&&N<want;u+=1.22)for(double w=-r;w<=r&&N<want;w+=1.22)if(u*u+w*w<(r-.75)*(r-.75)){int i=N++;Rr[i]=.5*(1+.3*(rnd()-.5));double d=Rr[i]*2;Ms[i]=d*d*d;X[3*i]=u+.1*(rnd()-.5);X[3*i+1]=y+.1*(rnd()-.5);X[3*i+2]=w+.1*(rnd()-.5);V[3*i]=V[3*i+1]=V[3*i+2]=0;double q[4],l=0;for(int k=0;k<4;k++){q[k]=rnd()-.5;l+=q[k]*q[k];}l=1/__builtin_sqrt(l);for(int k=0;k<4;k++)Qn[4*i+k]=q[k]*l;}y+=1.18;}
  warm=0;nbuild=0;}
__attribute__((export_name("settle"))) void settle(int n){for(int s=0;s<n;s++){step();for(int i=0;i<3*N;i++)V[i]*=.9994;}}
__attribute__((export_name("open"))) void open_(void){yfloor=-1e9;}
__attribute__((export_name("env"))) void env(double g,double c,double r){gy=-g;coh=c;rng_=r;}
__attribute__((export_name("run"))) double run(int n){double cnt=0;
  for(int s=0;s<n;s++){step();
    for(int i=0;i<N;i++){double*q=Qn+4*i,h=dt_*.5,wx=W[3*i],wy=W[3*i+1],wz=W[3*i+2],a=q[0],b=q[1],c=q[2],d=q[3];q[0]+=h*(wx*d+wy*c-wz*b);q[1]+=h*(wy*d+wz*a-wx*c);q[2]+=h*(wz*d+wx*b-wy*a);q[3]-=h*(wx*a+wy*b+wz*c);}}
  int moved=0;for(int i=0;i<N;i++)if(X[3*i+1]<-13.5||X[3*i+1]>30){ // back to the top of the column
      double px=0,pz=0,loc=1e9; // set down, just touching, at the lowest of a few spots on the surface
      for(int t=0;t<9;t++){double th=6.283185*rnd(),r=(Rc-1.1)*__builtin_sqrt(rnd()),ax=r*sinn(th+1.5707963),az=r*sinn(th),h=.5,wq,ws;
        for(int j=0;j<N;j++)if(j!=i&&X[3*j+1]>0){double q=sq(X[3*j]-ax)+sq(X[3*j+2]-az),s=Rr[i]+Rr[j]+.004;if(q<s*s){double y=X[3*j+1]+__builtin_sqrt(s*s-q);if(y>h)h=y;}}
        double rr=__builtin_sqrt(ax*ax+az*az);for(int k=0;k<90;k++){wall(h,&wq,&ws);if((wq-rr)/__builtin_sqrt(1+ws*ws)>Rr[i]+.01)break;h+=.2;}
        for(int k=0;k<4;k++){int m=0;for(int j=0;j<N;j++)if(j!=i){double d=sq(X[3*j]-ax)+sq(X[3*j+1]-h)+sq(X[3*j+2]-az),s=Rr[i]+Rr[j];if(d<s*s){h=X[3*j+1]+1.16;m=1;}}if(!m)break;}
        if(h<loc){loc=h;px=ax;pz=az;}}
      X[3*i]=px;X[3*i+2]=pz;X[3*i+1]=loc;V[3*i]=V[3*i+1]=V[3*i+2]=0;W[3*i]=W[3*i+1]=W[3*i+2]=0;nn[i]=0;memset(wh[i],0,sizeof wh[i]);for(int j=0;j<N;j++)for(int k=0;k<nn[j];k++)if(nb[j][k]==i)memset(hs[j][k],0,24);cnt++;moved=1;}
  if(moved)build();
  for(int i=0;i<N;i++){double*q=Qn+4*i,l=1/__builtin_sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3]);for(int k=0;k<4;k++){q[k]*=l;out[8*i+4+k]=q[k];}out[8*i]=X[3*i];out[8*i+1]=X[3*i+1];out[8*i+2]=X[3*i+2];out[8*i+3]=Rr[i];}
  return cnt;}
__attribute__((export_name("jolt"))) void jolt(double v){for(int i=0;i<N;i++){V[3*i]+=v*(rnd()-.5);V[3*i+1]+=v*(rnd()-.2);V[3*i+2]+=v*(rnd()-.5);}}
__attribute__((export_name("dt"))) double getdt(void){return dt_;}
