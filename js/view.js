import * as T from '../vendor/three.module.min.js';
import{COMMON,SHADOWMAP,DUNES,VERT_FS}from'./glsl.js';
import{HB,RB,PLATE,TAB,NP,r0}from'./glass.js';
import{sunT,skySH}from'./atmo.js';
export{T};
const V=(x,y,z)=>new T.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const U={};const u=(k,v)=>U[k]={value:v};
u('uH',3);u('uKm',.003);u('uCamAlt',.002);u('uDust',2.4);u('uTime',0);u('uPix',.001);u('uAir',1);u('uNeck',.004);u('uEarthK',0);
u('uSun',V(.86,.17,-.50).normalize());u('uSunE',V(20,20,20));u('uCamUp',V(0,1,0));u('uMs',V(.012,.020,.036));
u('uSh0',V(0,0,0));u('uSh1x',V(0,0,0));u('uSh1y',V(0,0,0));u('uSh1z',V(0,0,0));u('uFill',V(0,0,0));
u('uCen',V(0,.5,0));u('uFlip',new T.Vector2(1,0));u('uSn',V(0,1,0));u('uSand',new T.Vector4(.2,.6,-.3,-.6));u('uGhost',0);
u('uShadow',null);u('uShM',new T.Matrix4());u('uShOn',0);u('uWind',new T.Vector2(.94,.34));
u('uBand',Array.from({length:7},()=>new T.Vector4()));u('uBg',null);u('uEnv',null);u('uRes',new T.Vector2(1,1));u('uGrain',.001);u('uStream',new T.Vector4(0,0,0,0));
{const h=new Uint16Array(NP*4);for(let i=0;i<NP;i++){h[i*4]=T.DataUtils.toHalfFloat(TAB[i*2]);h[i*4+1]=T.DataUtils.toHalfFloat(TAB[i*2+1]);h[i*4+3]=15360}
 const t=new T.DataTexture(h,NP,1,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;u('uProf',t)}
export const mat=(vs,fs,o={})=>new T.ShaderMaterial({glslVersion:T.GLSL3,uniforms:Object.assign({},U,o.u||{}),vertexShader:vs,fragmentShader:'precision highp float;precision highp int;layout(location=0)out vec4 O;\n'+fs,...(o.m||{})});
/* wavelength and height of real desert bedforms, in metres */
const BANDS=[[.11,.0042,11],[1.9,.045,23],[31,1.5,37],[240,17,41],[1900,105,53],[13000,210,67],[70000,900,71]];
export let ren,scene,cam,rtMain,rtBg,env;
export const world=new T.Group(),hg=new T.Group();
let post={},sizeW=1,sizeH=1,dpr=1;
export const S={fov:28};
export function init(canvas){
 ren=new T.WebGLRenderer({canvas,antialias:false,alpha:false,powerPreference:'high-performance',stencil:false});ren.autoClear=false;ren.toneMapping=T.NoToneMapping;ren.outputColorSpace=T.LinearSRGBColorSpace;ren.info.autoReset=false;
 scene=new T.Scene();cam=new T.PerspectiveCamera(S.fov,1,.06,4e4);scene.add(world,hg);
 env=new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});U.uEnv.value=env.texture;
 buildShadow();buildSky();buildTerrain();buildGlass();buildPost();
}
/* ---------------- sky ---------------- */
export let sky,terrain;
const layer=(m,n)=>{m.layers.set(n);return m};
function buildSky(){
 const g=new T.PlaneGeometry(2,2);
 sky=new T.Mesh(g,mat(VERT_FS,COMMON+`in vec2 vUv;uniform mat4 uInv;uniform vec3 uCam;uniform float uDisc,uMW,uFloor;uniform vec3 uPole,uGC,uFloorC;uniform vec3 uVoid;
 void main(){vec4 p=uInv*vec4(vUv*2.-1.,1.,1.);vec3 d=normalize(p.xyz/p.w-uCam);vec3 Tr;
  // stop at the ground if the terrain mesh does not cover it
  float r0=RE+uCamAlt,b=r0*dot(d,uCamUp),D=b*b-uCamAlt*(2.*RE+uCamAlt),tm=1e9;if(b<0.&&D>0.)tm=max(-b-sqrt(D),0.);
  vec3 L=scatter(d,tm,18,Tr);
  float c=dot(d,uSun);vec3 disc=smoothstep(.99996,.999975,c)*vec3(1.)*Tr*uSunE*60.*step(1e8,tm);
  L+=disc*uAir*uDisc;vec3 vd=uVoid;
  if(uMW>0.){float b=dot(d,uPole),l=dot(d,uGC),ce=smoothstep(.2,1.,l),wd=.085+.10*ce;float bn=exp(-sq(b/wd))+.35*exp(-abs(b)/.22);float nz=fb3(d*7.+11.),fi=vn3(d*46.)*.6+vn3(d*97.)*.4;float dk=smoothstep(.47,.60,fb3(d*vec3(8.,8.,8.)+3.))*exp(-sq((b-.012)/.060))*smoothstep(-.3,.3,l);
    vec3 cc=mix(vec3(.50,.62,1.),vec3(1.,.80,.60),ce*exp(-sq(b/.12)));vd+=uMW*cc*bn*(.30+1.05*ce)*(.15+1.5*nz*nz)*(.55+.9*fi*fi)*(1.-.90*dk)*.115;}
  if(uFloor>0.){float e=max(d.y,0.);vd+=uFloor*uFloorC*(exp(-e*9.)*.55+exp(-e*2.6)*.10);}
  L+=vd*(1.-uAir*(1.-smoothstep(60.,400.,uCamAlt)))*mix(vec3(1.),Tr,uAir)*step(1e8,tm);O=vec4(L,1e4);}`,{u:{uDisc:{value:1},uMW:{value:0},uFloor:{value:0},uPole:{value:V(.80,.60,0)},uGC:{value:V(.24,-.32,-.9165)},uFloorC:{value:V(.2,.25,.8)},uInv:{value:new T.Matrix4()},uCam:{value:V(0,0,0)},uVoid:{value:V(0,0,0)}},m:{depthTest:false,depthWrite:false}}));
 sky.frustumCulled=false;sky.renderOrder=-100;sky.onBeforeRender=(r,s,c)=>{const q=sky.material.uniforms;q.uInv.value.multiplyMatrices(c.matrixWorld,c.projectionMatrixInverse);q.uCam.value.setFromMatrixPosition(c.matrixWorld);sky.material.uniformsNeedUpdate=true};
 world.add(sky);
}
/* ---------------- ground: one polar mesh from the foot of the glass to the far side of the planet ---------------- */
function buildTerrain(){
 const NR=300,NA=300,pos=new Float32Array((NR+1)*(NA+1)*3),idx=[];let k=0;for(let i=0;i<=NR;i++)for(let j=0;j<=NA;j++){pos[k++]=i/NR;pos[k++]=j/NA;pos[k++]=0}
 for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;idx.push(a,a+1,b,b,a+1,b+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setIndex(idx);
 terrain=new T.Mesh(g,mat(COMMON+DUNES+`out vec3 vP;out vec2 vS;uniform float uRmax;
 void main(){float a=position.y*2.*PI,s=position.x<=0.?0.:.02*pow(uRmax/.02,position.x);vec2 d=vec2(cos(a),sin(a));float Rs=RE/uKm;
  float th=min(s/Rs,PI*.999);vec3 h=vec3(0.);if(th<.2)h=terrain(d*s,s*uH*.012,7);
  float q=h.x/uH;vec3 n=vec3(d.x*sin(th),cos(th),d.y*sin(th));float drop=-2.*Rs*sq(sin(th*.5));float sr=Rs*sin(th);
  vec3 P=(th<.02?vec3(d.x*s*(1.-th*th/6.),-s*s/(2.*Rs)*(1.-th*th/12.),d.y*s*(1.-th*th/6.)):vec3(d.x*sr,drop,d.y*sr))+n*q;
  vP=P;vS=d*s;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 COMMON+SHADOWMAP+DUNES+`in vec3 vP;in vec2 vS;uniform sampler2D uDay,uNight,uAux;uniform float uTexOn,uGround,uLit,uDim;uniform vec3 uSandA,uSandB;
 vec4 grains(vec2 p,float foot,float sz,uint seed){ // packed grains seen from above: normal.xz, tone, height
  vec2 q=p/sz;vec2 f=floor(q);float w=1.-smoothstep(.28,.7,foot/sz);if(w<=0.)return vec4(0.);float best=1e9;vec2 bd=vec2(0.);float tone=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(f)+ivec2(x,y);vec2 o=h2(c,seed);float rr=.62+.25*h1(c,seed+3u);vec2 d=q-(vec2(c)+.15+.7*o);float e=dot(d,d)/(rr*rr)-h1(c,seed+5u)*.55;if(e<best){best=e;bd=d/rr;tone=h1(c,seed+9u);}}
  float z=1.-min(dot(bd,bd),1.);return vec4(bd*w,(tone-.5)*w,z*w);}
 void main(){
  vec3 C=cameraPosition,dv=vP-C;float dist=length(dv);vec3 d=dv/dist;float Rs=RE/uKm;vec3 up=normalize(vP+vec3(0.,Rs,0.));float s=length(vS);
  float cosv=max(-dot(d,up),.02),foot=dist*uPix*uH/sqrt(cosv);
  vec3 h=terrain(vS,foot,7);
  vec3 n=normalize(up-vec3(h.y,0.,h.z));
  float dl=max(dot(n,uSun),0.);
  // colour: iron-stained sand, paler on crests, coarse drifts in the troughs
  vec2 pm=vS*uH;float v1=fbm(pm/900.,91u),v2=fbm(pm/22.,97u)*(1.-smoothstep(2.,14.,foot)),v3=n2(pm/.6,99u)*(1.-smoothstep(.05,.4,foot));
  vec3 alb=mix(uSandA,uSandB,sat(.45+.40*v1+.18*v2+.10*v3));
  float ao=1.;
  float sz=3.2e-4;vec4 g=grains(pm,foot,sz,5u);
  if(g.w>0.||foot<sz*.7){float w=1.-smoothstep(.28,.7,foot/sz);vec3 gn=vec3(g.x,.55,g.y);n=normalize(mix(n,normalize(n+vec3(g.x,0.,g.y)*1.5),w));dl=max(dot(n,uSun),0.);ao=mix(1.,.35+.65*g.w/max(w,.01),w);
   vec3 tint=mix(vec3(.62,.40,.24),vec3(1.10,.98,.80),smoothstep(-.4,.45,g.z));alb*=mix(vec3(1.),tint*1.12,w);}
  // glitter from facets that happen to face the sun
  float gl=0.;{float cell=max(foot*2.2,sz*1.4);float lv=exp2(ceil(log2(cell/sz)))*sz;vec2 q=pm/lv;ivec2 c=ivec2(floor(q));vec2 o=h2(c,77u);vec2 r2=h2(c,79u);float th=6.2832*r2.x,sl=sqrt(r2.y)*1.1;vec3 fn=normalize(n+vec3(cos(th),0.,sin(th))*sl);
   float sp=dot(fn,normalize(uSun-d));gl=smoothstep(.9975,.9998,sp)*smoothstep(1.5,.4,length(q-vec2(c)-.5+.3*(o-.5))*lv/max(foot,sz*.35))*(1.-smoothstep(3.,40.,dist))*(1.-smoothstep(.02,.2,foot));}
  float hKm=max((vP.y<0.&&s>.2*Rs?0.:h.x/1000.),0.);
  vec3 sT=sunT(hKm,dot(up,uSun));
  vec3 ow=vec3(0.);float cloud=0.,rough=1.;vec3 night=vec3(0.);
  if(uTexOn>0.){ // the real planet, turned so the glass stands on the Sahara
   vec3 q=normalize(vP+vec3(0.,Rs,0.));const float la=.4363,lo=.1920; // 25 N, 11 E
   vec3 N0=vec3(cos(la)*cos(lo),sin(la),-cos(la)*sin(lo)),E0=vec3(-sin(lo),0.,-cos(lo)),Nn=cross(N0,E0);
   vec3 w=N0*q.y+E0*q.x+Nn*(-q.z);float lat=asin(clamp(w.y,-1.,1.)),lon=atan(-w.z,w.x);vec2 uv=vec2(lon/(2.*PI)+.5,lat/PI+.5);
   vec2 gx=dFdx(uv),gy=dFdy(uv);gx.x-=round(gx.x);gy.x-=round(gy.x);
   vec3 day=textureGrad(uDay,uv,gx,gy).rgb;day*=day;vec3 aux=textureGrad(uAux,uv,gx,gy).rgb;vec3 ni=textureGrad(uNight,uv,gx,gy).rgb;
   float k=uTexOn*smoothstep(250.,9000.,foot);float detail=1.+.25*fbm(pm/60000.,31u)+.18*fbm(pm/9000.,33u);
   alb=mix(alb,day*1.15*mix(detail,1.,smoothstep(3e3,3e4,foot)),k);
   cloud=smoothstep(.12,.85,aux.b)*k;rough=mix(1.,mix(.25,1.,aux.g),k);
   float water=k*(1.-smoothstep(.2,.45,aux.g))*step(aux.r,.25);
   n=normalize(mix(n,up,k*.9));dl=max(dot(n,uSun),0.);
   vec3 hv=normalize(uSun-d);float sp=pow(max(dot(up,hv),0.),160.)*water;ow=vec3(1.,.95,.85)*sp*.6;
   night=pow(ni,vec3(1.6))*vec3(1.,.72,.42)*k*(1.-smoothstep(-.12,.06,dot(up,uSun)));
  }
  vec3 sh=hgShadow(vP)*propShadow(vP,dl);
  // contact darkening under the glass and the light it throws on the sand
  float ct=1.-.55*exp(-sq(max(s-.225,0.)/.05))*(1.-uGhost)*sat(1.-abs(uCen.y-.5)*7.);
  vec3 E=uSunE*sT*sh;vec3 amb=skyLight(n)*ao*ct;
  vec3 L=alb*(E*dl/PI+amb)+E*gl*.55*(1.-uTexOn*smoothstep(1.,50.,foot));
  L+=ow*E;
  vec3 cl=vec3(.92)*(uSunE*sT*max(dot(up,uSun)*.9+.1,0.)/PI*sh+skyLight(up));L=mix(L,cl,cloud);
  L+=night*uAir*2.2;
  if(uLit>0.){ // a desert whose every grain is a universe, each lit from inside
   float w=1.-smoothstep(.28,.7,foot/sz),tn=g.z/max(w,.02)+.5;vec3 e=mix(vec3(.10,.20,1.),vec3(.42,.16,.95),smoothstep(.2,.55,tn));e=mix(e,vec3(1.,.45,.16),smoothstep(.70,.95,tn));float z=g.w/max(w,.02);
   vec3 near=e*(.10+1.25*z*z*z*(.35+1.3*tn*tn))*.55;
   vec2 av=normalize(vP.xz-C.xz),ac=vec2(-av.y,av.x);float fa=foot*cosv,cell=max(fa*5.,sz);float lv=exp2(ceil(log2(cell/sz)))*sz;vec2 q=vec2(dot(pm,vec2(1.,0.)),dot(pm,vec2(0.,1.)))/lv;ivec2 c=ivec2(floor(q));vec2 r2=h2(c,41u);float tw=pow(r2.x,60.)*(.55+.45*sin(uTime*(.6+2.*r2.y)+r2.y*40.));
   vec2 dq=(q-vec2(c)-.5-.4*(h2(c,43u)-.5))*lv/fa;float sr=length(vec2(dot(dq,av)*cosv,dot(dq,ac)));vec3 sp=mix(vec3(.45,.62,1.),vec3(1.,.62,.32),step(.72,r2.y))*tw*exp(-sr*sr*.55)*(1.-w)*9.*exp(-dist*.05);
   L=mix(L,mix(L*.95,L*.35+near,w)+sp,uLit);}
  vec3 Tr;vec3 fog=scatter(d,dist*uKm,8,Tr);
  O=vec4((L*Tr+fog)*uDim,dist);}`,{u:{uRmax:{value:4000},uDay:{value:null},uNight:{value:null},uAux:{value:null},uTexOn:{value:0},uGround:{value:1},uLit:{value:0},uDim:{value:1},uSandA:{value:V(.62,.36,.17)},uSandB:{value:V(.80,.55,.32)}}}));
 terrain.frustumCulled=false;world.add(terrain);
}
/* ---------------- the glass and the sand in it ---------------- */
export let glassUp,glassDn,frame;
export const GLASS_FS=`in vec3 vP;in vec3 vN;in vec3 vL;uniform samplerCube uEnv;uniform sampler2D uBg;uniform vec2 uRes;uniform float uGrain,uSandOn,uGlow;uniform vec4 uStream;uniform mat4 uVP;uniform vec3 uSandC;
 vec3 toL(vec3 v){return vec3(uFlip.x*v.x+uFlip.y*v.y,-uFlip.y*v.x+uFlip.x*v.y,v.z);}
 vec3 toW(vec3 v){return vec3(uFlip.x*v.x-uFlip.y*v.y,uFlip.y*v.x+uFlip.x*v.y,v.z);}
 float fres(float c){return .04+.96*pow(1.-c,5.);}
 float surf(vec3 p,vec2 S){return dot(p,uSn)-S.x-S.y*length(p.xz);}
 // distance along d (from o, inside a bulb) to its wall
 float wallT(vec3 o,vec3 d){float a=max(dot(d.xz,d.xz),1e-5),b=dot(o.xz,d.xz),c=dot(o.xz,o.xz),t=0.;float r=prof(o.y).x;for(int i=0;i<5;i++){float D=b*b-a*(c-r*r);t=D>0.?(-b+sqrt(D))/a:max(-b/a,0.);r=prof(clamp(o.y+d.y*t,-.465,.465)).x;}
  if(d.y>1e-4)t=min(t,(.465-o.y)/d.y);if(d.y<-1e-4)t=min(t,(-.465-o.y)/d.y);return max(t,0.);}
 vec4 cell(vec2 q,uint seed){vec2 f=floor(q);float best=1e9;vec2 bd=vec2(0.);float tone=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec2 c=ivec2(f)+ivec2(x,y);vec2 o=h2(c,seed);float rr=.66+.2*h1(c,seed+3u);vec2 d=q-(vec2(c)+.15+.7*o);float e=dot(d,d)/(rr*rr)-h1(c,seed+5u)*.5;if(e<best){best=e;bd=d/rr;tone=h1(c,seed+9u);}}return vec4(bd,tone,1.-min(dot(bd,bd),1.));}
 vec3 h3(ivec3 c,uint s){uint h=hu(c.xy,s+uint(c.z)*0x9e3779b9u);uint g=h*0x27d4eb2du;g^=g>>15;return vec3(float(h&0xffffu),float(h>>16),float(g&0xffffu))/65536.;}
 vec4 cell3(vec3 q,vec3 n,out float tone){vec3 f=floor(q);float best=1e9;vec3 bd=vec3(0.);tone=0.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ivec3 c=ivec3(f)+ivec3(x,y,z);vec3 o=h3(c,3u);vec3 d=q-(vec3(c)+.12+.76*o);float e=length(d)-.12*o.x+max(-dot(d,n),0.)*.35;if(e<best){best=e;bd=d;tone=fract(o.x*7.+o.y*13.);}}float rr=length(bd);return vec4(bd-n*dot(bd,n),1.-smoothstep(.25,.72,rr));}
 vec3 sandLit(bool wall,vec3 p,vec3 n,vec2 g,vec3 t1,vec3 t2,vec3 rd,vec3 Ls,vec3 sunC,float open,vec2 S){
  float dist=length(vP-cameraPosition),foot=dist*uPix/max(abs(dot(n,rd)),.25);
  float w=1.-smoothstep(.30,.75,foot/uGrain);vec3 alb=uSandC;float ao=1.;
  if(w>0.){float tn;vec4 c=cell3(p/uGrain,n,tn);n=normalize(n+c.xyz*1.7*w);ao=mix(1.,.38+.62*c.w,w);alb*=mix(vec3(1.),mix(vec3(.70,.52,.36),vec3(1.12,1.05,.92),tn),w);}
  float fine=n2(g*420.,7u)*.5+n2(g*180.,8u)*.5;alb*=1.+.07*fine*(1.-w);
  float ndl=dot(n,Ls),dif=max(ndl,0.)*open;
  // light leaking through the thin edges of the pile
  float tL=wallT(p,Ls),dz=max(-surf(p,S),0.),tS=dz/max(dot(Ls,uSn)-S.y*dot(Ls.xz,p.xz/max(length(p.xz),1e-4)),1e-3);float thick=wall?min(tL,max(tS,0.)):1e3;float sk=clamp(.0032/uH,.0035,.035);
  vec3 glow=vec3(1.,.50,.15)*exp(-thick/sk)*.60+vec3(1.,.36,.08)*exp(-thick/(sk*3.))*.18;
  vec3 wn=toW(n);vec3 L=alb*(sunC*(dif/PI+glow*.55*smoothstep(.30,-.12,ndl))+skyLight(wn)*vec3(1.14,.90,.70)*ao*.95);
  // glitter
  {float cz=max(foot*2.,uGrain);float lv=exp2(ceil(log2(cz/uGrain)))*uGrain;vec2 q=g/lv;ivec2 c=ivec2(floor(q));vec2 r2=h2(c,79u);float th=6.2832*r2.x,sl=sqrt(r2.y)*1.2;vec3 fn=normalize(n+(t1*cos(th)+t2*sin(th))*sl);
   float sp=dot(fn,normalize(Ls-rd));L+=sunC*open*smoothstep(.9965,.9997,sp)*smoothstep(1.4,.4,length(q-vec2(c)-.5)*lv/max(foot,uGrain*.4))*.45*smoothstep(0.,.1,ndl+.05);}
  return L;}
 void main(){
  vec3 rw=normalize(vP-cameraPosition),N=normalize(vN),rd=toL(rw),o=vL,Ln=normalize(toL(N)),Ls=toL(uSun);
  float nv=clamp(-dot(N,rw),0.,1.);vec2 S=o.y>=0.?uSand.xy:uSand.zw;
  vec3 sunC=uSunE*sunT(max(vP.y*uKm,0.),uSun.y);
  o-=Ln*.0045;                                        // through the wall
  // where the ray leaves the bulb
  float tX=wallT(o,rd);vec3 X=o+rd*tX;
  // free surface of the sand: cone or tilted plane
  float A=dot(o,uSn)-S.x,B=dot(rd,uSn),m=S.y,hit=-1.;float inside=surf(o,S);
  float a=dot(rd.xz,rd.xz),b=dot(o.xz,rd.xz),c=dot(o.xz,o.xz);
  if(uSandOn>.5){if(inside<0.)hit=0.;else{
   if(abs(m)<1e-3){float t=-A/B;if(t>0.&&t<tX)hit=t;}
   else{float q2=B*B-m*m*a,q1=A*B-m*m*b,q0=A*A-m*m*c,D=q1*q1-q2*q0;if(D>0.){float sD=sqrt(D),ta=(-q1-sD)/q2,tb=(-q1+sD)/q2;if(ta>tb){float z=ta;ta=tb;tb=z;}
     if(ta>1e-4&&ta<tX&&(A+B*ta)*m>=-1e-5)hit=ta;else if(tb>1e-4&&tb<tX&&(A+B*tb)*m>=-1e-5)hit=tb;}}}}
  // background seen through two thin curved walls
  vec2 uv=gl_FragCoord.xy/uRes;vec3 vn=(viewMatrix*vec4(N,0.)).xyz;float k=1.-nv;vec2 off=-vn.xy*(.004+.11*k*k*k)*vec2(uRes.y/uRes.x,1.);
  vec3 bg;bg.r=texture(uBg,uv+off*1.05).r;bg.g=texture(uBg,uv+off).g;bg.b=texture(uBg,uv+off*.95).b;
  float path=.010/max(nv,.12);vec3 tint=exp(-vec3(5.2,2.1,2.9)*path);
  vec3 bent=normalize(rw-N*(.55*k*k));vec3 rim=textureLod(uEnv,bent,1.).rgb*vec3(.80,.90,.88);
  bg=mix(bg,rim,smoothstep(.55,1.,k)*.85)*tint;
  vec3 col=bg;
  // inside of the far wall
  {vec2 pr=prof(X.y);vec3 Nb=normalize(vec3(X.xz/max(length(X.xz),1e-4),-pr.y)).xzy;float cb=clamp(dot(Nb,rd),0.,1.);vec3 Rb=toW(reflect(rd,-Nb));float f=fres(cb)*1.7;
   vec3 e=textureLod(uEnv,Rb,1.).rgb;float hs=pow(max(dot(normalize(Ls-rd),-Nb),0.),900.)*70.;col=mix(col,e,min(f,.9)*.75)+sunC*hs*.05*step(hit,-.5);}
  // the falling stream
  float neck=uStream.x;if(neck>0.){float ta=-b/max(a,1e-6);vec3 q=o+rd*ta;float gy=dot(q,uSn);float ds=length(q.xz);
   float yTop=uStream.z,yBot=uStream.w;float fall=max(yTop-gy,0.);float R=neck*pow(1.+fall*uStream.y,-.25);float px=length(vP-cameraPosition)*uPix;float Rv=max(R,px*.75);
   float cov=smoothstep(Rv+px*.7,Rv-px*.7,ds)*smoothstep(yBot-.004,yBot+.004,gy)*smoothstep(yTop+.01,yTop-.002,gy);
   if(cov>0.&&(hit<0.||ta<hit)){float sp=sqrt(1.+fall*uStream.y);float n1=n2(vec2(q.x/max(uGrain,px)*.7,gy/max(uGrain*2.,px*3.)+uTime*22./sp),21u),dens=mix(.92,.62,sat(fall*3.));
     vec3 sc=uSandC*(sunC*(.16+.10*n1)+skyLight(vec3(0.,.3,1.)))*1.15;col=mix(col,sc,cov*dens*(.86+.14*n1));}}
  if(hit>=0.){vec3 p=o+rd*hit,n,t1,t2;vec2 g;float open=1.;
   if(hit<=0.){n=Ln;t2=normalize(vec3(-n.x*n.y,1.-n.y*n.y,-n.z*n.y)+1e-6);t1=cross(t2,n);float an=atan(o.z,o.x);g=vec2(an*max(length(o.xz),.02),o.y*1.06);open=.75;}
   else{vec3 rh=vec3(p.x,0.,p.z)/max(length(p.xz),1e-4);n=normalize(uSn-m*rh);t1=normalize(cross(n,vec3(0.,0.,1.)));t2=cross(n,t1);g=p.xz;
    // the crater rim shades the inside
    if(m>0.){float tw=wallT(p,Ls);float f=surf(p+Ls*tw*.97,S);open=smoothstep(-.012,.02,f+.02);}}
   col=sandLit(hit<=0.,p,n,g,t1,t2,rd,Ls,sunC,open,S)*exp(-vec3(5.2,2.1,2.9)*.006);
   col=mix(col,rim*tint,smoothstep(.80,.99,k)*.9*step(hit,0.));}
  // front of the glass
  float F=fres(nv);F=2.*F/(1.+F);vec3 R=reflect(rw,N);vec3 e=textureLod(uEnv,R,.5).rgb;col=mix(col,e,min(F,.96));
  vec3 hv=normalize(uSun-rw);float nh=max(dot(N,hv),0.);col+=sunC*(pow(nh,2600.)*26.+pow(nh,240.)*.55)*hgSpec();
  O=vec4(col,length(vP-cameraPosition));}`.replace('hgSpec()','.5');
function buildGlass(){
 const NA=112,NY=150,mk=s=>{const pos=[],aux=[],idx=[];for(let i=0;i<=NY;i++){const t=i/NY,yy=HB*(t<.5?2*t*t:1-2*(1-t)*(1-t)),[r,sl]=r0(yy);for(let j=0;j<=NA;j++){const a=j/NA*2*Math.PI;pos.push(Math.cos(a),s*yy,Math.sin(a));aux.push(r,s*sl)}}
  for(let i=0;i<NY;i++)for(let j=0;j<NA;j++){const a=i*(NA+1)+j,b=a+NA+1;s>0?idx.push(a,b,a+1,b,b+1,a+1):idx.push(a,a+1,b,b,a+1,b+1)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('aux',new T.Float32BufferAttribute(aux,2));g.setIndex(idx);
  const m=new T.Mesh(g,GM);m.frustumCulled=false;return m};
 const GM=mat(COMMON+`in vec2 aux;out vec3 vP,vN,vL;uniform mat4 uVP;
 void main(){float r=sqrt(uNeck*uNeck+aux.x*aux.x),s=aux.x*aux.y/r;vec3 n=normalize(vec3(position.x,-s,position.z));vec3 p=vec3(position.x*r,position.y,position.z*r)+n*.005;p.y=clamp(p.y,-.4655,.4655);vL=p;
  vec2 f=uFlip;vec3 w=vec3(f.x*p.x-f.y*p.y,f.y*p.x+f.x*p.y,p.z)+uCen;vN=vec3(f.x*n.x-f.y*n.y,f.y*n.x+f.x*n.y,n.z);vP=w;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,COMMON+GLASS_FS,{u:{uSandOn:{value:1},uGlow:{value:0},uVP:{value:new T.Matrix4()},uSandC:{value:V(.86,.52,.19)}}});
 glassUp=mk(1);glassDn=mk(-1);glassUp.renderOrder=51;glassDn.renderOrder=50;layer(glassUp,1);layer(glassDn,1);hg.add(glassUp,glassDn);
 // frame: two bevelled plates and three rods, brass
 const L=[[0,0],[.226,0],[.2335,.0025],[.236,.007],[.236,.012],[.2325,.0155],[.2325,.0195],[.236,.023],[.236,.028],[.2335,.0325],[.226,.035],[.115,.035],[.108,.031],[0,.031]].map(q=>new T.Vector2(q[0],q[1]));
 const G=[];const pl=new T.LatheGeometry(L,128);const top=pl.clone();top.rotateX(Math.PI);top.translate(0,.5,0);const bot=pl.clone();bot.translate(0,-.5,0);G.push(top,bot);
 for(let i=0;i<2;i++){const a=i*Math.PI,rod=new T.LatheGeometry([[0,0],[.0062,0],[.0062,.93],[0,.93]].map(q=>new T.Vector2(q[0],q[1])),20);rod.translate(Math.cos(a)*.2235,-.465,Math.sin(a)*.2235);G.push(rod);
  for(const s of[-1,1]){const b=new T.LatheGeometry([[0,0],[.0125,0],[.0135,.002],[.0135,.008],[.0115,.011],[.0085,.0125],[.0062,.013]].map(q=>new T.Vector2(q[0],q[1])),24);if(s>0)b.rotateX(Math.PI);b.translate(Math.cos(a)*.2235,s*.465,Math.sin(a)*.2235);G.push(b)}}
 const pos=[],nor=[],ix=[];let off=0;for(const q of G){const n=q.toNonIndexed?q:q;pos.push(...n.attributes.position.array);nor.push(...n.attributes.normal.array);ix.push(...Array.from(n.index.array,x=>x+off));off+=n.attributes.position.count}
 const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(pos,3));fg.setAttribute('normal',new T.Float32BufferAttribute(nor,3));fg.setIndex(ix);
 frame=new T.Mesh(fg,mat(COMMON+`out vec3 vP,vN,vL;void main(){vec3 p=position,n=normal;vec2 f=uFlip;vL=p;vP=vec3(f.x*p.x-f.y*p.y,f.y*p.x+f.x*p.y,p.z)+uCen;vN=vec3(f.x*n.x-f.y*n.y,f.y*n.x+f.x*n.y,n.z);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
 COMMON+`in vec3 vP,vN,vL;uniform samplerCube uEnv;uniform vec3 uMetal;
 void main(){vec3 rd=normalize(vP-cameraPosition),n=normalize(vN);if(dot(n,rd)>0.)n=-n;
  float br=n2(vec2(atan(vL.z,vL.x)*3.,length(vL.xz)*900.),3u)*step(.030,abs(abs(vL.y)-.5)+.001)+n2(vec2(atan(vL.z,vL.x)*160.,vL.y*30.),4u)*.35;n=normalize(n+vec3(br*.018,0.,br*.012));
  vec3 F0=uMetal,h=normalize(uSun-rd),R=reflect(rd,n);float nv=max(-dot(n,rd),.02),nl=max(dot(n,uSun),0.),nh=max(dot(n,h),0.),hv=max(dot(h,-rd),0.);
  float a=.26*.26,D=a*a/(PI*sq(nh*nh*(a*a-1.)+1.)),k=.12,G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);vec3 F=F0+(1.-F0)*pow(1.-hv,5.);
  vec3 sunC=uSunE*sunT(max(vP.y*uKm,0.),uSun.y);
  float r=length(vL.xz),ao=1.;if(abs(vL.y)<.47)ao=mix(.55,1.,smoothstep(0.,.05,.465-abs(vL.y)));if(r<.215&&abs(vL.y)>.46)ao*=.55;
  float low=sat((vP.y)/.05);ao*=mix(.55,1.,low);
  vec3 sh=vec3(1.);{float s=vP.x*uSun.z-vP.z*uSun.x;} 
  vec3 L=sunC*F*D*min(G/(4.*nl*nv+1e-3),6.)*nl;vec3 Fe=F0+(1.-F0)*pow(1.-nv,5.);
  L+=textureLod(uEnv,R,2.3).rgb*Fe*ao;L+=uMetal*(sunC*nl*.05+skyLight(n)*.06);O=vec4(L,length(vP-cameraPosition));}`,{u:{uMetal:{value:V(.83,.55,.26)}},m:{side:T.DoubleSide}}));
 frame.frustumCulled=false;hg.add(frame);
}
/* ---------------- sun shadows of the reference objects ---------------- */
export const casters=new T.Group();let shRT,shCam;
function buildShadow(){const n=2048,dt=new T.DepthTexture(n,n,T.UnsignedIntType);dt.compareFunction=T.LessEqualCompare;dt.minFilter=dt.magFilter=T.LinearFilter;shRT=new T.WebGLRenderTarget(n,n,{depthTexture:dt,generateMipmaps:false});U.uShadow.value=dt;shCam=new T.OrthographicCamera(-1,1,1,-1,.1,60);world.add(casters)}
const depthMat=()=>depthMat.m||(depthMat.m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'precision mediump float;out vec4 O;void main(){O=vec4(1.);}',side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:2}));
export function renderShadow(center,rad){const far=casters.children.filter(c=>c.visible&&c.userData.size>2000);far.forEach(c=>c.visible=false);try{shadowPass(center,rad)}finally{far.forEach(c=>c.visible=true)}}
function shadowPass(center,rad){const on=casters.children.some(c=>c.visible);U.uShOn.value=on?1:0;
 const s=U.uSun.value;shCam.left=-rad;shCam.right=rad;shCam.top=rad;shCam.bottom=-rad;shCam.near=.1;shCam.far=rad*6+20;shCam.position.copy(center).addScaledVector(s,rad*3+8);shCam.up.set(0,1,0);shCam.lookAt(center);shCam.updateProjectionMatrix();shCam.updateMatrixWorld(true);U.uShM.value.multiplyMatrices(shCam.projectionMatrix,shCam.matrixWorldInverse);
 ren.setRenderTarget(shRT);ren.clear();if(!on)return;const ov=scene.overrideMaterial,vis=world.children.map(c=>c.visible);world.children.forEach(c=>c.visible=c===casters);const h=hg.visible;hg.visible=false;scene.overrideMaterial=depthMat();ren.render(scene,shCam);scene.overrideMaterial=ov;world.children.forEach((c,i)=>c.visible=vis[i]);hg.visible=h}
/* ---------------- lens: bloom, depth of field, film curve ---------------- */
function rt(w,h,o={}){return new T.WebGLRenderTarget(Math.max(1,w|0),Math.max(1,h|0),{type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false,...o})}
const quad=new T.Mesh(new T.PlaneGeometry(2,2)),qs=new T.Scene(),qc=new T.Camera();quad.frustumCulled=false;qs.add(quad);
export function pass(m,target){quad.material=m;ren.setRenderTarget(target||null);ren.render(qs,qc)}
export const G={expo:1,bloom:.06,dof:0,focus:3,sat:1,vig:.28,fade:1};
function buildPost(){
 post.down=mat(VERT_FS,`in vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float first;void main(){vec4 s=vec4(0.);float w=0.;
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec4 c=texture(t,vUv+vec2(x,y)*px*1.5);c.rgb=min(c.rgb,vec3(400.));float k=(x==0?2.:1.)*(y==0?2.:1.);if(first>.5)k/=1.+.25*max(c.r,max(c.g,c.b));s+=c*k;w+=k;}O=s/w;}`,{u:{t:{value:null},px:{value:new T.Vector2()},first:{value:0}},m:{depthTest:false,depthWrite:false}});
 post.up=mat(VERT_FS,`in vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float k;void main(){vec4 s=vec4(0.);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)s+=texture(t,vUv+vec2(x,y)*px)*(x==0?2.:1.)*(y==0?2.:1.);O=mix(texture(b,vUv),s/16.,k);}`,{u:{t:{value:null},b:{value:null},px:{value:new T.Vector2()},k:{value:.62}},m:{depthTest:false,depthWrite:false}});
 post.out=mat(VERT_FS,`in vec2 vUv;uniform sampler2D t,b,d1,d2,d3;uniform float expo,bloom,dof,focus,satu,vig,fade,time;uniform vec2 res;
  vec3 aces(vec3 v){v=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*v;vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;v=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*v,0.,1.);}
  void main(){vec4 c=texture(t,vUv);vec3 L=min(c.rgb,vec3(4000.));
   if(dof>0.){float z=c.a;float coc=dof*abs(1./focus-1./max(z,.05))*focus;coc=clamp(coc,0.,1.);vec3 a=texture(d1,vUv).rgb,e=texture(d2,vUv).rgb,f=texture(d3,vUv).rgb;float q=coc*3.;L=q<1.?mix(L,a,q):q<2.?mix(a,e,q-1.):mix(e,f,q-2.);}
   L=mix(L,texture(b,vUv).rgb,bloom);vec2 p=vUv-.5;L*=1.-vig*smoothstep(.25,.95,length(p*vec2(1.,1.1))*1.25);
   float l=dot(L,vec3(.2126,.7152,.0722));L=max(mix(vec3(l),L,satu),0.);
   vec3 o=aces(L*expo*1.6)*fade;o=mix(o*12.92,1.055*pow(max(o,vec3(1e-6)),vec3(1./2.4))-.055,step(.0031308,o));
   float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+fract(time)*61.,vec2(.06711056,.00583715))));O=vec4(o+(n-.5)/200.,1.);}`,{u:{t:{value:null},b:{value:null},d1:{value:null},d2:{value:null},d3:{value:null},expo:{value:1},bloom:{value:.06},dof:{value:0},focus:{value:3},satu:{value:1},vig:{value:.3},fade:{value:1},time:{value:0},res:{value:new T.Vector2()}},m:{depthTest:false,depthWrite:false}});
}
let bgK=.5;export function setBg(k){if(k==bgK)return;bgK=k;const W=rtMain.width,H=rtMain.height;rtBg.dispose();rtBg=rt(Math.round(W*k),Math.round(H*k),{depthBuffer:true});U.uBg.value=rtBg.texture}
export function resize(w,h,pr){sizeW=w;sizeH=h;dpr=pr;ren.setPixelRatio(pr);ren.setSize(w,h,false);const W=Math.round(w*pr),H=Math.round(h*pr);
 [rtMain,rtBg,...(post.m||[]),...(post.n||[])].forEach(r=>r&&r.dispose());rtMain=rt(W,H,{depthBuffer:true,samples:4});rtBg=rt(Math.round(W*bgK),Math.round(H*bgK),{depthBuffer:true});post.m=[];post.n=[];let a=W,b=H;for(let i=0;i<6;i++){a=Math.max(2,a>>1);b=Math.max(2,b>>1);post.m.push(rt(a,b));post.n.push(rt(a,b))}
 U.uBg.value=rtBg.texture;U.uRes.value.set(W,H);cam.aspect=w/h}
/* one face of the reflection cube per call */
let face=0;const cubeCam=new T.CubeCamera(.3,2e4,null);let cc=null;
export function updateEnv(all){if(!cc){cc=new T.CubeCamera(.3,2e4,env);cc.position.set(0,.45,0);cc.coordinateSystem=ren.coordinateSystem;cc.updateCoordinateSystem();cc.updateMatrixWorld(true)}
 const v=hg.visible;hg.visible=false;sky.material.uniforms.uDisc.value=0;const gh=U.uGhost.value;U.uGhost.value=0;const pp=U.uPix.value;U.uPix.value=.016;U.uEnv.value=null;const n=all?6:1;
 for(let i=0;i<n;i++){env.texture.generateMipmaps=(i==n-1);ren.setRenderTarget(env,face);ren.clear();ren.render(scene,cc.children[face]);face=(face+1)%6}
 hg.visible=v;sky.material.uniforms.uDisc.value=1;U.uGhost.value=gh;U.uPix.value=pp;U.uEnv.value=env.texture;ren.setRenderTarget(null)}
export function debugEnv(){const m=mat(VERT_FS,`in vec2 vUv;uniform samplerCube uEnv;void main(){float a=(vUv.x-.5)*6.28318,e=(vUv.y-.5)*3.14159;vec3 c=textureLod(uEnv,vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e)),0.).rgb;if(any(isnan(c)))c=vec3(1.,0.,1.);else if(max(c.r,max(c.g,c.b))>12.)c=vec3(0.,1.,0.);else c=c/(1.+c);O=vec4(pow(c,vec3(1./2.2)),1.);}`,{m:{depthTest:false,depthWrite:false}});pass(m,null)}
export function render(time){
 post.up.uniforms.t.value=post.up.uniforms.b.value=post.down.uniforms.t.value=null;
 U.uPix.value=2*Math.tan(cam.fov*Math.PI/360)/(sizeH*dpr);
 cam.layers.set(0);cam.layers.enable(2);ren.setRenderTarget(rtBg);ren.clear();ren.render(scene,cam);
 cam.layers.enable(1);ren.setRenderTarget(rtMain);ren.clear();ren.render(scene,cam);cam.layers.set(0);
 let src=rtMain;for(let i=0;i<6;i++){const m=post.down;m.uniforms.t.value=src.texture;m.uniforms.px.value.set(1/src.width,1/src.height);m.uniforms.first.value=i==0?1:0;pass(m,post.m[i]);src=post.m[i]}
 let up=post.m[5];for(let i=4;i>=0;i--){const m=post.up;m.uniforms.t.value=up.texture;m.uniforms.b.value=post.m[i].texture;m.uniforms.px.value.set(1/up.width,1/up.height);pass(m,post.n[i]);up=post.n[i]}
 const o=post.out.uniforms;o.t.value=rtMain.texture;o.b.value=up.texture;o.d1.value=post.n[0].texture;o.d2.value=post.n[1].texture;o.d3.value=post.n[2].texture;o.expo.value=G.expo;o.bloom.value=G.bloom;o.dof.value=G.dof;o.focus.value=G.focus;o.satu.value=G.sat;o.vig.value=G.vig;o.fade.value=G.fade;o.time.value=time;pass(post.out,null)}
/* physical state that follows the scale */
export function setScale(H,camPos){
 U.uH.value=Math.min(H,1e30);U.uKm.value=Math.min(H,1e30)/1000;const R=6371/U.uKm.value,air=H<2e10?1:0;U.uAir.value=air;
 const ux=camPos.x,uy=camPos.y+R,uz=camPos.z,l=Math.hypot(ux,uy,uz);U.uCamUp.value.set(ux/l,uy/l,uz/l);
 let alt=l<1e7?(camPos.y*(2*R+camPos.y)+ux*ux+uz*uz)/(l+R):camPos.y+(ux*ux+uz*uz)/(2*l);alt=Math.max(alt*U.uKm.value,.0016);U.uCamAlt.value=alt;
 for(let k=0;k<7;k++){const[b,h,s]=BANDS[k],q=b/H,w=ss(.012,.05,q)*(1-ss(150,700,q));U.uBand.value[k].set(b,h,s,w)}
 terrain.material.uniforms.uRmax.value=Math.min(Math.PI*R*.999,Math.max(60,Math.sqrt(2*6371*Math.max(alt,.002)+alt*alt)*1.6/U.uKm.value+30));
 const s=U.uSun.value,E=U.uSunE.value,d=U.uDust.value,ms=U.uMs.value,up=[ux/l,uy/l,uz/l],su=[s.x,s.y,s.z],e=[E.x,E.y,E.z];
 const g0=[.70,.46,.25],t=sunT(0,s.y,d),q=skySH(Math.min(alt,60),up,su,e,d,[ms.x,ms.y,ms.z],g0,t.map((x,i)=>x*s.y/Math.PI*e[i]*.8));
 U.uSh0.value.set(...q.c).multiplyScalar(air);['x','y','z'].forEach((a,i)=>U['uSh1'+a].value.set(...q.l[i]).multiplyScalar(air));
}
