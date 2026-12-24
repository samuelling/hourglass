#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "dem.h"
static unsigned long long S=88172645463325252ULL;static double rnd(void){S^=S<<13;S^=S>>7;S^=S<<17;return (S>>11)*(1.0/9007199254740992.0);}
// funnel test: glass neck of width D (hyperbola opening at half-angle 36.87 deg) into a tube of radius Rc, grains recycled to the top
int main(int c,char**a){
  double D=atof(a[1]),height=atof(a[2]),Bo=atof(a[3]),load=atof(a[4]),dur=atof(a[5]);mur=c>6?atof(a[6]):.15;mu=c>7?atof(a[7]):.5;double Rc=c>8?atof(a[8]):10;if(c>9)S^=atoll(a[9])*7919;
  muw=.4;if(mu<.4)muw=mu;double aa=D/2;
  wy0=-20;wdy=(height*2.2+60)/(NT-1);for(int i=0;i<NT;i++){double y=wy0+i*wdy,r=sqrt(aa*aa+y*y*.5625);if(y>0){double q=8;r=pow(pow(r,-q)+pow(Rc,-q),-1/q);}wr[i]=r;}
  yfloor=-1e9;yceil=1e9;setk(.02);
  // fill with neck plugged
  double plug=-.2;yfloor=plug;
  // volume needed
  double vol=0;for(double y=0;y<height;y+=.05){double r,s;wall(y,&r,&s);vol+=3.14159*r*r*.05;}
  int want=vol*.6/(.5236*1.01);if(want>MAXN)want=MAXN;
  double y=1;while(N<want){double r,s;wall(y,&r,&s);double st=1.25;for(double u=-r;u<=r&&N<want;u+=st)for(double w=-r;w<=r&&N<want;w+=st)if(u*u+w*w<(r-.75)*(r-.75)){int i=N++;Rr[i]=.5*(1+.3*(rnd()-.5));Ms[i]=pow(Rr[i]*2,3);X[3*i]=u+.1*(rnd()-.5);X[3*i+1]=y+.1*(rnd()-.5);X[3*i+2]=w+.1*(rnd()-.5);V[3*i+1]=0;}y+=1.2;}
  coh=0;for(int s=0;s<16000;s++){step();if(s<9000)for(int i=0;i<3*N;i++)V[i]*=.9995;}
  coh=Bo;for(int s=0;s<3000;s++)step();
  // packing fraction in the upper funnel
  double ytop=0;for(int i=0;i<N;i++)if(X[3*i+1]>ytop)ytop=X[3*i+1];
  double y1=ytop*.35,y2=ytop*.75,vv=0,vb=0;for(int i=0;i<N;i++){double q=X[3*i+1];if(q>y1&&q<y2)vv+=4.18879*pow(Rr[i],3);}for(double q=y1;q<y2;q+=.02){double r,s;wall(q,&r,&s);vb+=3.14159*r*r*.02;}
  double phi0=vv/vb;yfloor=-1e9;double t0=tnow,cnt=0,mass=0,tm=0,last=0;double bins[64]={0};int nb_=0;double wl=0,wn=0;long steps=dur/dt_;double warm=.25*dur;double stall=0;
  double tot=0;for(int i=0;i<N;i++)tot+=Ms[i];
  for(long s=0;s<steps;s++){
    if(load>0){ // dead weight spread over the free surface
      double top=0;for(int i=0;i<N;i++)if(X[3*i+1]>top&&fabs(V[3*i+1])<3)top=X[3*i+1];}
    step();
    if(s%200==0){wl+=fwall;wn++;}
    double yt=-1e9;int any=0;for(int i=0;i<N;i++)if(X[3*i+1]<-7){any=1;break;}
    if(any){for(int i=0;i<N;i++)if(X[3*i+1]>yt)yt=X[3*i+1];
      for(int i=0;i<N;i++)if(X[3*i+1]<-7){double r,th;double rr=Rc-1.;r=rr*sqrt(rnd());th=6.2832*rnd();
        // drop just above the local surface
        double loc=0;double px=r*cos(th),pz=r*sin(th);for(int j=0;j<N;j++)if(j!=i){double q=(X[3*j]-px)*(X[3*j]-px)+(X[3*j+2]-pz)*(X[3*j+2]-pz);if(q<1.3&&X[3*j+1]>loc)loc=X[3*j+1];}
        X[3*i]=px;X[3*i+2]=pz;X[3*i+1]=loc+1.3;V[3*i]=V[3*i+2]=0;V[3*i+1]=-.5;W[3*i]=W[3*i+1]=W[3*i+2]=0;nn[i]=0;memset(wh[i],0,sizeof wh[i]);
        for(int j=0;j<N;j++)for(int k=0;k<nn[j];k++)if(nb[j][k]==i)memset(hs[j][k],0,24);
        if(tnow-t0>warm){cnt++;mass+=Ms[i];}last=tnow;}
      build();}
    if(tnow-last>25&&tnow-t0>30){stall=1;break;}
  }
  double span=tnow-t0-warm;if(stall)span=1e9;
  // stress carried by the walls
  printf("D=%.3f h=%.1f Bo=%.2f load=%.1f mur=%.2f mu=%.2f N=%d phi=%.4f rate=%.2f grains/unit mass=%.2f vol=%.3f wallfrac=%.3f stall=%d t=%.0f builds=%d ovf=%d\n",D,ytop,Bo,load,mur,mu,N,phi0,cnt/span,mass/span,mass/span*.5236/phi0,wl/wn/tot,(int)stall,tnow-t0,nbuild,overflow_);
}
