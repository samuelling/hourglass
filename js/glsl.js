// Shared shader code: atmosphere, noise, dunes, light and the shadow of the hourglass itself.
export const COMMON=/*glsl*/`
uniform float uH,uKm,uCamAlt,uDust,uTime,uPix,uAir,uNeck,uEarthK;
uniform vec3 uSun,uSunE,uCamUp,uMs,uSh0,uSh1x,uSh1y,uSh1z,uCen,uFill;
uniform vec2 uFlip;            // cos, sin of the turn about the view axis
uniform vec3 uSn;              // up, in the frame of the glass
uniform vec4 uSand;            // L+ , m+ , L- , m-   (free surface of the sand in each bulb)
uniform sampler2D uProf;       // glass profile r0, slope
uniform float uGhost;          // 0: solid hourglass shadow, 1: none
const float PI=3.14159265;
float sq(float x){return x*x;}
float sat(float x){return clamp(x,0.,1.);}
vec3 rad3(float k){return vec3(k);}
/* ---- integer hash noise: identical on the CPU ---- */
uint hu(ivec2 p,uint s){uint h=(uint(p.x)*0x8da6b343u)^(uint(p.y)*0xd8163841u)^(s*0xcb1ab31fu);h^=h>>13;h*=0x5bd1e995u;h^=h>>15;return h;}
float h1(ivec2 p,uint s){return float(hu(p,s)&0xffffffu)/16777216.;}
vec2 h2(ivec2 p,uint s){uint h=hu(p,s);return vec2(float(h&0xffffu),float(h>>16))/65536.;}
vec3 noised(vec2 x,uint s){vec2 fl=floor(x);ivec2 i=ivec2(fl);vec2 f=x-fl,u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);
 float a=h1(i,s),b=h1(i+ivec2(1,0),s),c=h1(i+ivec2(0,1),s),d=h1(i+ivec2(1,1),s),k1=b-a,k2=c-a,k4=a-b-c+d;
 return vec3(-1.+2.*(a+k1*u.x+k2*u.y+k4*u.x*u.y),2.*du*vec2(k1+k4*u.y,k2+k4*u.x));}
float n2(vec2 x,uint s){return noised(x,s).x;}
float fbm(vec2 p,uint s){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n2(p,s+uint(i));p=mat2(.8,-.6,.6,.8)*p*2.03;a*=.5;}return v;}
vec3 h33(vec3 c){uvec3 u=uvec3(ivec3(c));uint h=(u.x*0x8da6b343u)^(u.y*0xd8163841u)^(u.z*0xcb1ab31fu);h^=h>>13;h*=0x5bd1e995u;h^=h>>15;uint g=h*0x27d4eb2du;g^=g>>15;return vec3(float(h&0xffffu),float(h>>16),float(g&0xffffu))/65536.;}
float vn3(vec3 p){vec3 f=floor(p),u=p-f;u=u*u*(3.-2.*u);float s=0.;for(int i=0;i<8;i++){vec3 o=vec3(i&1,(i>>1)&1,(i>>2)&1);vec3 w=mix(1.-u,u,o);s+=w.x*w.y*w.z*h33(f+o).x;}return s;}
float fb3(vec3 p){return vn3(p)*.5+vn3(p*2.03+7.)*.27+vn3(p*4.1+3.)*.15+vn3(p*8.3+1.)*.08;}
/* ---- atmosphere (lengths in km) ---- */
const float RE=6371.;
const vec3 bR=vec3(5.802e-3,13.558e-3,33.1e-3);const float bMs=3.996e-3,bMe=4.44e-3;
float chap(float X,float h,float c){float q=sqrt(X+h);if(c>=0.)return q/(q*c+1.)*exp(-h);
 float x0=sqrt(max(1.-c*c,0.))*(X+h),c0=sqrt(x0);return max(2.*c0*exp(min(X-x0,60.))-q/(1.-q*c)*exp(-h),0.);}
vec3 sunT(float h,float mu){h=max(h,0.);float oR=8.*chap(RE/8.,h/8.,mu),oM=1.2*chap(RE/1.2,h/1.2,mu);
 vec3 od=bR*oR+vec3(1.,1.08,1.25)*uDust*bMe*oM+vec3(.0195,.0564,.0026)*exp(-max(h-30.,0.)/8.)/(max(mu,-.05)+.13);return exp(-min(od,vec3(80.)));}
vec3 scatter(vec3 d,float tmax,int N,out vec3 Tr){
 Tr=vec3(1.);if(uAir<=0.)return vec3(0.);
 float r0=RE+uCamAlt,mu=dot(d,uCamUp),nu=dot(d,uSun),mus=dot(uCamUp,uSun),b=r0*mu,D=b*b-(r0-RE-100.)*(r0+RE+100.);
 if(D<0.)return vec3(0.);float s=sqrt(D),t0=max(-b-s,0.),t1=min(-b+s,tmax);if(t1<=t0)return vec3(0.);
 float pR=.0596831*(1.+nu*nu),g=.78,g2=g*g,pM=.119366*(1.-g2)*(1.+nu*nu)/((2.+g2)*pow(max(1.+g2-2.*g*nu,1e-4),1.5));
 pM=mix(pM,.0796,.25);
 vec3 L=vec3(0.);float oR=0.,oM=0.,inside=t0>0.?0.:1.,fN=float(N),prev=t0;
 for(int i=0;i<N;i++){float u=(float(i)+1.)/fN;u=mix(u,u*u,inside*.85);float t2=mix(t0,t1,u),dt=t2-prev,t=prev+.5*dt;prev=t2;
  float r2=r0*r0+2.*t*b+t*t,h=max((uCamAlt*(2.*RE+uCamAlt)+2.*t*b+t*t)/(sqrt(max(r2,1.))+RE),0.),mS=(r0*mus+t*nu)/(RE+h);
  float eR=exp(-h/8.)*dt,eM=exp(-h/1.2)*dt*uDust;vec3 T=exp(-(bR*(oR+.5*eR)+bMe*(oM+.5*eM)));
  oR+=eR;oM+=eM;vec3 S=sunT(h,mS);
  L+=T*(S*(bR*eR*pR+bMs*eM*pM)+uMs*smoothstep(-.12,.25,mS)*(bR*eR+bMs*eM));}
 Tr=exp(-(bR*oR+bMe*oM));return L*uSunE*uAir;}
/* ---- glass profile ---- */
vec2 prof(float y){vec2 q=texture(uProf,vec2((abs(y)/.465)*(511./512.)+.5/512.,.5)).xy;float r=sqrt(uNeck*uNeck+q.x*q.x);return vec2(r,sign(y)*q.x*q.y/r);}
/* ---- what the hourglass lets through toward the sun ---- */
vec3 hgShadow(vec3 P){if(uGhost>.99)return vec3(1.);
 vec3 q0=P-uCen;vec2 cs=uFlip;vec3 o=vec3(cs.x*q0.x+cs.y*q0.y,-cs.y*q0.x+cs.x*q0.y,q0.z),d=vec3(cs.x*uSun.x+cs.y*uSun.y,-cs.y*uSun.x+cs.x*uSun.y,uSun.z);
 float hl=length(d.xz);vec2 dh=d.xz/hl;float ta=-dot(o.xz,dh)/hl;float side=o.x*dh.y-o.z*dh.x,as=abs(side);
 if(as>.3)return vec3(1.);
 float y=o.y+d.y*ta;if(ta<0.||y>.53||y<-.53)return vec3(1.);
 float w=.0035+ta*.0065;                                   // penumbra from the sun's half-degree disc
 float ay=abs(y);float cap=smoothstep(.465-w,.465+w,ay)*(1.-smoothstep(.5-w,.5+w,ay-abs(d.y/hl)*.2))*(1.-smoothstep(.236-w,.236+w,as));
 float r=prof(y).x;float in_=1.-smoothstep(r-w,r+w,as);in_*=1.-smoothstep(.465-w,.465+w,ay);
 float u=min(as/max(r,1e-4),1.6);
 // sand silhouette (upright case is exact, tilted case follows the plane)
 float dn=dot(vec3(dh.y*side,y,-dh.x*side),uSn);vec2 S=y>0.?uSand.xy:uSand.zw;float f=dn-S.x-(S.y>0.?S.y*r:S.y*as);
 float sand=(1.-smoothstep(-w,w,f))*in_;
 float caust=exp(-sq((u-.60)/(.05+w)))*.55+exp(-sq(u/(.10+w)))*.35;
 float edge=smoothstep(.70,.97,u);
 vec3 glass=vec3(.90,.94,.92)*(1.-.62*edge)+vec3(1.,.93,.78)*caust*(1.-edge);
 vec3 T=mix(vec3(1.),glass,in_);
 vec3 sandT=vec3(.55,.30,.10)*exp(-(1.-u)*9.)*.5;
 T=mix(T,sandT,sand);
 T*=1.-cap*.97;
 for(int i=0;i<2;i++){vec2 pp=vec2(i==0?.2235:-.2235,0.);float s2=pp.x*dh.y-pp.y*dh.x;T*=1.-.9*(1.-smoothstep(.006-w*.6,.006+w,abs(side-s2)))*(1.-smoothstep(.46,.47,ay));}
 return mix(T,vec3(1.),uGhost);}
/* ---- sky light on a surface ---- */
vec3 skyLight(vec3 n){return max(uSh0+uSh1x*n.x+uSh1y*n.y+uSh1z*n.z,vec3(0.))+uFill;}
`;
export const SHADOWMAP=/*glsl*/`
uniform highp sampler2DShadow uShadow;uniform mat4 uShM;uniform float uShOn;
float propShadow(vec3 P,float ndl){if(uShOn<.5)return 1.;vec4 q=uShM*vec4(P,1.);vec3 c=q.xyz*.5+.5;if(any(lessThan(c,vec3(0.)))||any(greaterThan(c,vec3(1.))))return 1.;
 float s=0.;float b=.0012+.002*(1.-ndl);float px=1.3/2048.;
 for(int i=0;i<9;i++){vec2 o=vec2(float(i%3)-1.,float(i/3)-1.)*px;s+=texture(uShadow,vec3(c.xy+o,c.z-b));}
 vec2 e=smoothstep(vec2(0.),vec2(.04),c.xy)*smoothstep(vec2(0.),vec2(.04),1.-c.xy);return mix(1.,s/9.,e.x*e.y);}
`;
// Wind-shaped sand at every wavelength, from ripples to sand seas. h in metres, gradient dimensionless.
export const DUNES=/*glsl*/`
vec3 dune(vec2 p,float l,float A,vec2 w,uint s,float foot){vec2 q=p/l;vec3 a=noised(q*.43+3.7,s),b=noised(q*.16-8.1,s+7u),c=noised(q*.29+vec2(5.3,-2.2),s+13u);
 float ph=dot(q,w)+.75*a.x+1.5*b.x,f=fract(ph),e=clamp(foot/l*1.6,.012,.16);vec2 g=(w+.75*.43*a.yz+1.5*.16*b.yz)/l;const float k=.72;float v,dv;
 {float u=min(f/k,1.),q=max(f-k,0.)/(1.-k),va=u*u*(1.55-.55*u),da=(3.1*u-1.65*u*u)/k,vb=(1.-q)*(1.-q),db=-2.*(1.-q)/(1.-k),t=smoothstep(k-e,k+e,f);v=(f<k?va:vb)-e*.9*exp(-sq((f-k)/e)*2.);dv=mix(da,db,t);}
 float m=.30+.70*smoothstep(-.75,.75,c.x),t=sat((c.x+.75)/1.5);vec2 dm=.70*6.*t*(1.-t)/1.5*c.yz*.29/l;
 return vec3(A*m*v,A*(m*dv*g+v*dm));}
uniform vec4 uBand[7];   // wavelength, height, seed, weight at this scale
uniform vec2 uWind;
float flat_(float r,float l){return smoothstep(.34,.95+.30*l,r);}
vec3 terrain(vec2 pu,float foot,int kmax){ // pu in units, foot = metres per pixel
 vec3 s=vec3(0.);float r=length(pu);vec2 p=pu*uH,rr=r>1e-5?pu/r:vec2(0.);
 for(int k=0;k<kmax;k++){vec4 b=uBand[k];if(b.w<=0.)continue;float fade=b.w*(1.-smoothstep(.16,.45,foot/b.x));if(fade<=.001)continue;
  float cw=float(k)*.37;vec2 w=mat2(cos(cw),-sin(cw),sin(cw),cos(cw))*uWind;
  vec3 d=dune(p,b.x,b.y*fade,w,uint(b.z),foot);float l=b.x/uH,F=flat_(r,l),e=.01*(r+.1),dF=(flat_(r+e,l)-F)/(e*uH);s+=vec3(d.x*F,d.yz*F+d.x*dF*rr);}
 return s;}
`;
export const VERT_FS=/*glsl*/`out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`;
