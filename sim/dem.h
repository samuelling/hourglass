// Sand grains in a glass of revolution. Units: mean grain diameter d=1, mean grain mass=1, g(Earth)=1.
// Spheres with spring-dashpot contacts, Coulomb friction with memory, elastic-plastic rolling resistance
// (stands in for angular grains) and a contact adhesion measured in grain weights (the granular Bond number).
#ifndef MAXN
#define MAXN 24000
#endif
#define MAXNB 30
#define NT 4096
static double X[3*MAXN],V[3*MAXN],W[3*MAXN],F[3*MAXN],T[3*MAXN],X0[3*MAXN],Rr[MAXN],Ms[MAXN];
static int N,nn[MAXN],on_[MAXN]; static int nb[MAXN][MAXNB]; static float hs[MAXN][MAXNB][6]; static float wh[MAXN][3][6];
static int nn2[MAXN],nb2[MAXN][MAXNB]; static float hs2[MAXN][MAXNB][6];
static double wr[NT],wy0,wdy,yfloor,yceil; // wall radius table
static double kn,en=.55,mu=.5,muw=.4,mur=.15,dt_,gx,gy=-1,coh,rng_=.005,tnow,skin=.35;
static int nbuild,overflow_;
static double fwall; // vertical wall load
static inline double sq(double a){return a*a;}
static double lnE(double e){ // ln via series on (e-1)/(e+1); enough for damping
  double z=(e-1)/(e+1),z2=z*z,s=0,t=z;for(int i=1;i<60;i+=2){s+=t/i;t*=z2;}return 2*s;}
static double cdamp; // damping ratio factor
static void setk(double tc){kn=.5*sq(3.14159265358979/tc);dt_=tc/22;double l=lnE(en);cdamp=-2*l/__builtin_sqrt(9.8696044+l*l);}
static inline void wall(double y,double*r,double*s){double u=(y-wy0)/wdy;if(u<0)u=0;if(u>NT-1.001)u=NT-1.001;int i=(int)u;double f=u-i;*r=wr[i]+(wr[i+1]-wr[i])*f;*s=(wr[i+1]-wr[i])/wdy;}
#define GC (1<<16)
static int head[GC],nxt[MAXN];
static void build(void){
  double lo[3]={1e9,1e9,1e9},hi[3]={-1e9,-1e9,-1e9};
  for(int i=0;i<N;i++)for(int k=0;k<3;k++){double a=X[3*i+k];if(a<lo[k])lo[k]=a;if(a>hi[k])hi[k]=a;X0[3*i+k]=a;}
  double cs=1.2+skin;int nx,ny,nz;for(;;){nx=(int)((hi[0]-lo[0])/cs)+1;ny=(int)((hi[1]-lo[1])/cs)+1;nz=(int)((hi[2]-lo[2])/cs)+1;if((long)nx*ny*nz<GC)break;cs*=1.2;}
  for(int c=0;c<nx*ny*nz;c++)head[c]=-1;
  memcpy(nn2,nn,sizeof(int)*N);memcpy(nb2,nb,sizeof(int)*MAXNB*N);memcpy(hs2,hs,sizeof(float)*6*MAXNB*N);
  for(int i=0;i<N;i++)nn[i]=0;
  for(int i=0;i<N;i++){
    int cx=(int)((X[3*i]-lo[0])/cs),cy=(int)((X[3*i+1]-lo[1])/cs),cz=(int)((X[3*i+2]-lo[2])/cs);
    for(int a=cx>0?cx-1:0;a<=cx+1&&a<nx;a++)for(int b=cy>0?cy-1:0;b<=cy+1&&b<ny;b++)for(int c=cz>0?cz-1:0;c<=cz+1&&c<nz;c++)
      for(int j=head[(a*ny+b)*nz+c];j>=0;j=nxt[j]){
        double dx=X[3*i]-X[3*j],dy=X[3*i+1]-X[3*j+1],dz=X[3*i+2]-X[3*j+2],s=Rr[i]+Rr[j]+skin;
        if(dx*dx+dy*dy+dz*dz<s*s){ // stored at i, j<i
          int k=nn[i];if(k>=MAXNB){overflow_++;continue;}nb[i][k]=j;int f=0;for(int q=0;q<nn2[i];q++)if(nb2[i][q]==j){memcpy(hs[i][k],hs2[i][q],24);f=1;break;}
          if(!f)memset(hs[i][k],0,24);nn[i]=k+1;}}
    int c=(cx*ny+cy)*nz+cz;nxt[i]=head[c];head[c]=i;}
  nbuild++;
}
// one contact. n points from the other body to i. gap<0 overlap. Returns through F,T.
static inline void contact(int i,int j,double nx,double ny,double nz,double gap,float*h,double fr){
  double ri=Rr[i],rj=j>=0?Rr[j]:0,mi=Ms[i],me=j>=0?mi*Ms[j]/(mi+Ms[j]):mi,Re=j>=0?ri*rj/(ri+rj):ri;
  double co=coh*(j>=0?4*Re:4*Re*.5); // equal grains: Re=.25 -> coh; wall: glass is taken as gripping like another grain
  if(gap>0){ // stretched bridge
    if(h[5]!=0&&gap<rng_&&coh>0){double f=-co*(1-gap/rng_);double fx=f*nx,fy=f*ny,fz=f*nz;F[3*i]+=fx;F[3*i+1]+=fy;F[3*i+2]+=fz;if(j>=0){F[3*j]-=fx;F[3*j+1]-=fy;F[3*j+2]-=fz;}else fwall+=fy;h[0]=h[1]=h[2]=h[3]=h[4]=0;h[5]=1e-20f;}
    else memset(h,0,24);return;}
  double wx=ri*W[3*i],wy=ri*W[3*i+1],wz=ri*W[3*i+2],ux=V[3*i],uy=V[3*i+1],uz=V[3*i+2];
  if(j>=0){wx+=rj*W[3*j];wy+=rj*W[3*j+1];wz+=rj*W[3*j+2];ux-=V[3*j];uy-=V[3*j+1];uz-=V[3*j+2];}
  ux-=wy*nz-wz*ny;uy-=wz*nx-wx*nz;uz-=wx*ny-wy*nx;
  double un=ux*nx+uy*ny+uz*nz,sqkm=__builtin_sqrt(kn*me),Nn=-kn*gap-cdamp*sqkm*un;if(Nn<0)Nn=0;
  double tx=ux-un*nx,ty=uy-un*ny,tz=uz-un*nz,kt=.5*kn,ct=.35*cdamp*sqkm;
  // tangential spring kept in the contact plane; h[0..2] slide, h[3..5] packed roll (two tangents rebuilt) 
  double a=h[0]+tx*dt_,b=h[1]+ty*dt_,c=h[2]+tz*dt_,an=a*nx+b*ny+c*nz;a-=an*nx;b-=an*ny;c-=an*nz;
  double qx=-kt*a-ct*tx,qy=-kt*b-ct*ty,qz=-kt*c-ct*tz,q2=qx*qx+qy*qy+qz*qz,mx=fr*Nn;
  if(q2>mx*mx){double s=mx/__builtin_sqrt(q2);qx*=s;qy*=s;qz*=s;a=-qx/kt;b=-qy/kt;c=-qz/kt;}
  h[0]=a;h[1]=b;h[2]=c;
  double f=Nn-co,fx=f*nx+qx,fy=f*ny+qy,fz=f*nz+qz;
  F[3*i]+=fx;F[3*i+1]+=fy;F[3*i+2]+=fz;
  double mxx=-(ny*qz-nz*qy),myy=-(nz*qx-nx*qz),mzz=-(nx*qy-ny*qx);
  T[3*i]+=ri*mxx;T[3*i+1]+=ri*myy;T[3*i+2]+=ri*mzz;
  if(j>=0){F[3*j]-=fx;F[3*j+1]-=fy;F[3*j+2]-=fz;T[3*j]+=rj*mxx;T[3*j+1]+=rj*myy;T[3*j+2]+=rj*mzz;}else fwall+=fy;
  // rolling resistance, elastic-plastic, on two in-plane axes
  double ox=W[3*i],oy=W[3*i+1],oz=W[3*i+2];if(j>=0){ox-=W[3*j];oy-=W[3*j+1];oz-=W[3*j+2];}
  double on=ox*nx+oy*ny+oz*nz;ox-=on*nx;oy-=on*ny;oz-=on*nz;
  double e1x,e1y,e1z;if(nx*nx<.8){double l=1/__builtin_sqrt(1-nx*nx);e1x=0;e1y=nz*l;e1z=-ny*l;}else{double l=1/__builtin_sqrt(1-ny*ny);e1x=-nz*l;e1y=0;e1z=nx*l;}
  double e2x=ny*e1z-nz*e1y,e2y=nz*e1x-nx*e1z,e2z=nx*e1y-ny*e1x;
  double w1=ox*e1x+oy*e1y+oz*e1z,w2=ox*e2x+oy*e2y+oz*e2z,kr=kt*Re*Re*.8,cr=.25*cdamp*sqkm*Re*Re;
  double th1=h[3]+w1*dt_,th2=h[4]+w2*dt_,m1=-kr*th1-cr*w1,m2=-kr*th2-cr*w2,mm=m1*m1+m2*m2,mM=mur*2*Re*Nn;
  if(mm>mM*mM){double s=mM/__builtin_sqrt(mm);m1*=s;m2*=s;th1=-m1/kr;th2=-m2/kr;}
  h[3]=th1;h[4]=th2;h[5]=1e-20f;
  double Mx=m1*e1x+m2*e2x,My=m1*e1y+m2*e2y,Mz=m1*e1z+m2*e2z;
  T[3*i]+=Mx;T[3*i+1]+=My;T[3*i+2]+=Mz;if(j>=0){T[3*j]-=Mx;T[3*j+1]-=My;T[3*j+2]-=Mz;}
}
static double(*body)(double)=0; // optional g(y)
static void step(void){
  double md=0;for(int i=0;i<N;i++){double d=sq(X[3*i]-X0[3*i])+sq(X[3*i+1]-X0[3*i+1])+sq(X[3*i+2]-X0[3*i+2]);if(d>md)md=d;}
  if(!nbuild||md>sq(skin*.5-.01))build();
  for(int i=0;i<N;i++){F[3*i]=Ms[i]*gx;F[3*i+1]=Ms[i]*gy;F[3*i+2]=0;T[3*i]=T[3*i+1]=T[3*i+2]=0;}
  fwall=0;double rg=coh>0?rng_:0;
  for(int i=0;i<N;i++){
    double xi=X[3*i],yi=X[3*i+1],zi=X[3*i+2],ri=Rr[i];
    for(int k=0;k<nn[i];k++){int j=nb[i][k];double dx=xi-X[3*j],dy=yi-X[3*j+1],dz=zi-X[3*j+2],s=ri+Rr[j],d2=dx*dx+dy*dy+dz*dz;float*h=hs[i][k];
      if(d2>sq(s+rg)){if(h[5]!=0)memset(h,0,24);continue;}
      double d=__builtin_sqrt(d2),q=1/d;contact(i,j,dx*q,dy*q,dz*q,d-s,h,mu);}
    // glass wall of revolution
    double ro=__builtin_sqrt(xi*xi+zi*zi),r0,s0;wall(yi,&r0,&s0);
    if(r0-ro<ri*2.2+.4){double ys=yi;for(int it=0;it<3;it++){double f=(ro-r0)*s0+(yi-ys);ys+=f/(1+s0*s0);wall(ys,&r0,&s0);}
      double l=1/__builtin_sqrt(1+s0*s0),sd=((r0-ro)+(yi-ys)*s0)*l,gap=sd-ri;
      if(gap<rg){double q=ro>1e-9?1/ro:0;contact(i,-1,-l*xi*q,s0*l,-l*zi*q,gap,wh[i][0],muw);}else if(wh[i][0][5]!=0)memset(wh[i][0],0,24);}
    else if(wh[i][0][5]!=0)memset(wh[i][0],0,24);
    double g=yi-yfloor-ri;if(g<rg)contact(i,-1,0,1,0,g,wh[i][1],muw);else if(wh[i][1][5]!=0)memset(wh[i][1],0,24);
    g=yceil-yi-ri;if(g<rg)contact(i,-1,0,-1,0,g,wh[i][2],muw);else if(wh[i][2][5]!=0)memset(wh[i][2],0,24);
  }
  for(int i=0;i<N;i++){double a=dt_/Ms[i],b=dt_/(.4*Ms[i]*Rr[i]*Rr[i]);for(int k=0;k<3;k++){V[3*i+k]+=F[3*i+k]*a;W[3*i+k]+=T[3*i+k]*b;X[3*i+k]+=V[3*i+k]*dt_;}}
  tnow+=dt_;
}
