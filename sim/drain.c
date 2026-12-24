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
int main(int c,char**a){ // drain H aa-file: start from the last frame of the turn in traj.bin
  double H=atof(a[1]),aa=3.818;mur=.15;mu=.5;double fr=1.0;int turn=atoi(a[2]);
  FILE*f=fopen("prof.txt","r");for(int i=0;i<2048;i++)if(fscanf(f,"%lf",pr+i)!=1)return 1;fclose(f);
  double h=.465*H;wy0=-h-2;wdy=(2*h+4)/(NT-1);for(int i=0;i<NT;i++)wr[i]=prof(wy0+i*wdy,H,aa);
  f=fopen("traj.bin","rb");if(fread(&N,4,1,f)!=1)return 1;float r;for(int i=0;i<N;i++){if(fread(&r,4,1,f)!=1)return 1;Rr[i]=r;Ms[i]=pow(Rr[i]*2,3);}
  fseek(f,4L+4L*N+(8L+12L*N)*(turn-1)+8,SEEK_SET);for(int i=0;i<3*N;i++){if(fread(&r,4,1,f)!=1)return 1;X[i]=r;V[i]=W[i]=0;}fclose(f);
  setk(.034);yfloor=-h;yceil=h;gx=0;gy=1;build();
  FILE*o=fopen(a[3],"wb");fwrite(&N,4,1,o);for(int i=0;i<N;i++){r=Rr[i];fwrite(&r,4,1,o);}
  double t0=tnow,nxt_=0;int done=0;long k=0;double tl=0,marks=.1;
  while(tnow-t0<600){step();k++;
    if(tnow-t0>=nxt_){float g[2]={(float)gx,(float)gy};fwrite(g,4,2,o);for(int i=0;i<3*N;i++){float v=X[i];fwrite(&v,4,1,o);}fflush(o);nxt_+=fr;}
    if(k%400==0){int left=0;for(int i=0;i<N;i++)if(X[3*i+1]<0)left++;double p=1-(double)left/N;if(p>=marks){printf("passed %.0f%% at t=%.1f\n",p*100,tnow-t0);marks+=.1;fflush(stdout);}
      if(left<=N*.0005&&!done){done=1;tl=tnow;printf("empty at t=%.1f = %.4f s\n",tnow-t0,(tnow-t0)*sqrt(1.1e-4/9.81));fflush(stdout);}if(done&&tnow-tl>22)break;}}
  fclose(o);}
