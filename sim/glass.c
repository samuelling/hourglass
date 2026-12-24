#define MAXN 34000
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "dem.h"
static unsigned long long S=88172645463325252ULL;static double rnd(void){S^=S<<13;S^=S>>7;S^=S<<17;return (S>>11)*(1.0/9007199254740992.0);}
static double pr[2048];
static double prof(double y,double H,double aa){double t=fabs(y)/(.465*H)*2047;if(t>2046.99)t=2046.99;int i=(int)t;double r=(pr[i]+(pr[i+1]-pr[i])*(t-i))*H;return sqrt(aa*aa+r*r);}
static void angle(const char*tag,double H){ // free-surface slope: highest grain in rings about the axis, for both bulbs
  for(int bulb=0;bulb<2;bulb++){double top[40];int n=0;double lo=bulb?.02*H:-.47*H,hi=bulb?.47*H:-.02*H;for(int k=0;k<40;k++)top[k]=-1e9;
    // average height of surface grains: per (ring,sector) take the highest
    double sum[40]={0};int cn[40]={0};static double cell[40][48];for(int k=0;k<40;k++)for(int q=0;q<48;q++)cell[k][q]=-1e9;
    for(int i=0;i<N;i++){double y=X[3*i+1];if(y<lo||y>hi)continue;double ro=hypot(X[3*i],X[3*i+2]);int k=(int)(ro/1.0);if(k>39)continue;int nsec=k<1?1:(int)(6.28*(k+.5)/1.2);if(nsec>48)nsec=48;int q=(int)((atan2(X[3*i+2],X[3*i])/6.28319+.5)*nsec*.99999);
      if(hypot(V[3*i],hypot(V[3*i+1],V[3*i+2]))>2.5)continue;if(y>cell[k][q])cell[k][q]=y;}
    double sx=0,sy=0,sxx=0,sxy=0;int m=0;double R0=0;printf("%s bulb %d:",tag,bulb);
    for(int k=0;k<40;k++){int nsec=k<1?1:(int)(6.28*(k+.5)/1.2);if(nsec>48)nsec=48;for(int q=0;q<nsec;q++)if(cell[k][q]>-1e8){sum[k]+=cell[k][q];cn[k]++;}if(cn[k]>=nsec*.7&&cn[k]>0){double yy=sum[k]/cn[k],xx=k+.5;printf(" %.1f",yy);if(k>=2&&k<14){sx+=xx;sy+=yy;sxx+=xx*xx;sxy+=xx*yy;m++;}}}
    if(m>3){double s=(m*sxy-sx*sy)/(m*sxx-sx*sx);printf(" | slope %.3f = %.1f deg",s,atan(s)*57.2958);}printf("\n");}
}
int main(int c,char**a){
  int want=atoi(a[1]);double H=atof(a[2]),aa=3.818;mur=atof(a[3]);mu=atof(a[4]);const char*out=c>5?a[5]:0;double fr=c>6?atof(a[6]):1.0;
  FILE*f=fopen("prof.txt","r");for(int i=0;i<2048;i++)if(fscanf(f,"%lf",pr+i)!=1)return 1;fclose(f);
  double h=.465*H;wy0=-h-2;wdy=(2*h+4)/(NT-1);for(int i=0;i<NT;i++)wr[i]=prof(wy0+i*wdy,H,aa);
  setk(.02);yfloor=0;yceil=h; // plugged at the neck
  double y=2;for(int round=0;round<14;round++){
    while(N<want&&y<h-1){double r=prof(y,H,aa),st=1.20;for(double u=-r;u<=r&&N<want;u+=st)for(double w=-r;w<=r&&N<want;w+=st)if(u*u+w*w<(r-.8)*(r-.8)){int i=N++;Rr[i]=.5*(1+.3*(rnd()-.5));Ms[i]=pow(Rr[i]*2,3);X[3*i]=u+.1*(rnd()-.5);X[3*i+1]=y+.1*(rnd()-.5);X[3*i+2]=w+.1*(rnd()-.5);V[3*i]=V[3*i+1]=V[3*i+2]=0;}y+=1.19;}
    build();for(int s=0;s<(N<want?14000:26000);s++){step();if(N<want||s<14000)for(int i=0;i<3*N;i++)V[i]*=.9996;}
    double yt=0;for(int i=0;i<N;i++)if(X[3*i+1]>yt)yt=X[3*i+1];printf("round %d N=%d of %d, sand top %.1f of %.1f\n",round,N,want,yt,h);fflush(stdout);if(N>=want)break;y=yt+1.3;}
  double yt=0;for(int i=0;i<N;i++)if(X[3*i+1]>yt)yt=X[3*i+1];printf("settled, sand top %.1f\n",yt);fflush(stdout);
  FILE*o=out?fopen(out,"wb"):0;if(o){fwrite(&N,4,1,o);float r;for(int i=0;i<N;i++){r=Rr[i];fwrite(&r,4,1,o);}}
  int cyc=out?2:1;
  for(int q=0;q<cyc;q++){
    if(q==0){yfloor=-h;}
    else{ // turn the glass over: gravity swings half a turn in the frame of the glass
      double tf=100,t1=tnow;angle("full",H);double nf=0;while(tnow-t1<tf){double u=(tnow-t1)/tf;u=u*u*(3-2*u);double th=3.14159265*u;gx=sin(th);gy=-cos(th);step();if(tnow-t1>=nf){float g[2]={(float)gx,(float)gy};fwrite(g,4,2,o);for(int i=0;i<3*N;i++){float v=X[i];fwrite(&v,4,1,o);}nf+=fr;}}
      gx=0;gy=1;printf("turned\n");fflush(stdout);}
    double t0=tnow,nxt_=0,half=0;int left=N,done=0;double sg=q?1:-1; // sand flows toward sg*y
    double marks=.25;long k=0;double tl=0;
    while(tnow-t0<900){step();k++;
      if(o&&q==1&&tnow-t0>=nxt_){float g[2]={(float)gx,(float)gy};fwrite(g,4,2,o);for(int i=0;i<3*N;i++){float v=X[i];fwrite(&v,4,1,o);}nxt_+=fr;}
      if(k%500==0){left=0;for(int i=0;i<N;i++)if(X[3*i+1]*sg<0)left++;double p=1-(double)left/N;
        if(p>=marks){printf("cycle %d passed %.0f%% at t=%.1f\n",q,p*100,tnow-t0);if(marks==.5&&q==0)angle("half",H);marks+=.25;fflush(stdout);}
        if(left<=N*.0005&&!done){done=1;tl=tnow;printf("cycle %d empty at t=%.1f units = %.4f s (d=0.11 mm)\n",q,tnow-t0,(tnow-t0)*sqrt(1.1e-4/9.81));fflush(stdout);}
        if(done&&tnow-tl>25)break;}}
    if(q==0)angle("end",H);
  }
  if(o)fclose(o);
}
