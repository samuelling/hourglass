// Reduce the full run to a few key positions per grain: straight lines between keys stay within a small error.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
int main(int c,char**a){FILE*f=fopen(a[1],"rb");int N;if(fread(&N,4,1,f)!=1)return 1;float*R=malloc(4*N);if(fread(R,4,N,f)!=(size_t)N)return 1;
 int cap=900,F=0;float*P=malloc(sizeof(float)*3L*N*cap),*G=malloc(8*cap);while(F<cap&&fread(G+2*F,4,2,f)==2&&fread(P+3L*N*F,4,3*N,f)==(size_t)3*N)F++;fclose(f);
 int turn=0;while(turn<F&&G[2*turn+1]<.99999f)turn++;int maxF=c>3?atoi(a[3]):F;if(F>maxF)F=maxF;fprintf(stderr,"N %d frames %d turn %d\n",N,F,turn);
 unsigned char*cnt=malloc(N);long K=0;unsigned short*kf=malloc(2L*N*256);short*kp=malloc(6L*N*256);
 for(int i=0;i<N;i++){int s=0,n=0;long k0=K;
  #define PT(t) (P+3L*(N*(long)(t)+i))
  #define PUT(t) {float*q=PT(t);kf[K]=t;for(int d=0;d<3;d++){float v=q[d]*600;kp[3*K+d]=(short)lrintf(v>32700?32700:v<-32700?-32700:v);}K++;n++;}
  PUT(0)
  while(s<F-1){int e=s+1,best=s+1;while(e<F){float*A=PT(s),*B=PT(e);int ok=1;for(int t=s+1;t<e&&ok;t++){float w=(float)(t-s)/(e-s),*q=PT(t),d2=0,v2=0;float*q1=PT(t-1);for(int d=0;d<3;d++){float x=A[d]+(B[d]-A[d])*w-q[d];d2+=x*x;float y=q[d]-q1[d];v2+=y*y;}float tol=.07f+.055f*sqrtf(v2);if(d2>tol*tol)ok=0;}
    if(ok){best=e;e+=(e-s>24?6:1);}else if(e-best>12||e-s<=25)break;else e++;}
   s=best;PUT(s)if(n>=255){fprintf(stderr,"cap %d\n",i);break;}}
  cnt[i]=n;}
 fprintf(stderr,"keys %ld, %.1f per grain\n",K,(double)K/N);
 FILE*o=fopen(a[2],"wb");int h[4]={N,F,turn,(int)K};fwrite(h,4,4,o);for(int i=0;i<N;i++){unsigned char r=(unsigned char)lrintf(R[i]*200);fwrite(&r,1,1,o);}fwrite(cnt,1,N,o);
 // delta code within each grain, low and high bytes apart
 unsigned char*b=malloc(K);
 for(int ch=0;ch<4;ch++){unsigned short*v=malloc(2*K);long k=0;for(int i=0;i<N;i++){unsigned short p=0;for(int j=0;j<cnt[i];j++,k++){unsigned short q=ch==0?kf[k]:(unsigned short)kp[3*k+ch-1];v[k]=q-p;p=q;}}
  for(int hb=0;hb<2;hb++){for(long q=0;q<K;q++)b[q]=hb?v[q]>>8:v[q]&255;fwrite(b,1,K,o);}free(v);}
 fclose(o);}
