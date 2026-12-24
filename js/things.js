// Reference objects at true size. Each keeps its size in metres; the scene shrinks around the glass.
import{T,U,mat,casters,world}from'./view.js';
import{COMMON,SHADOWMAP}from'./glsl.js';
export const things={};
const FS=COMMON+SHADOWMAP+`in vec3 vP,vN,vO;in vec4 vC;in vec2 vM;flat in int vI;uniform samplerCube uEnv;uniform float uUnit;
 float vor(vec3 p,out float id){vec3 f=floor(p);float a=9.,b=9.;id=0.;for(int z=-1;z<=1;z++)for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec3 c=f+vec3(x,y,z),o=h33(c+64.);float d=length(p-c-.1-.8*o);if(d<a){b=a;a=d;id=o.x;}else if(d<b)b=d;}return b-a;}
 void main(){vec3 rd=normalize(vP-cameraPosition),n=normalize(vN);if(dot(n,rd)>.35)n=-n;vec3 alb=vC.rgb;float ao=vC.a,ro=vM.x,me=vM.y,dist=length(vP-cameraPosition),foot=dist*uPix*uH/max(uUnit,1e-9);vec3 o=vO;float sss=0.;vec3 em=vec3(0.);
  if(vI==4&&alb.r>.45&&o.y>1.0){float id;vec3 q=o*vec3(3.2,2.7,2.6)*mix(1.,1.75,smoothstep(3.2,4.8,o.y));q+=.35*vec3(vn3(o*5.),vn3(o*5.+9.),vn3(o*5.+4.));float e=vor(q,id);float w=.085+foot*2.;alb=mix(alb,mix(vec3(.40,.17,.055),vec3(.55,.27,.10),id),smoothstep(w,w+.07+foot*2.,e));}
  if(vI==2){alb*=.75+.7*vn3(o*vec3(260.,70.,260.));vec3 q=vec3(o.x,o.y,abs(o.z))-vec3(.1175,.3845,.0245);float ey=length(q*vec3(.55,1.,.80))/.0098;float k=smoothstep(1.,.86,ey);vec3 ir=mix(vec3(.75,.80,.10),vec3(.30,.48,.06),smoothstep(.2,1.,ey));ir*=smoothstep(.10,.24,abs(q.z)/.0098+.02);alb=mix(alb,ir,k);ro=mix(ro,.06,k);
   float rim=pow(1.-max(-dot(n,rd),0.),3.);em+=rim*(1.-k)*vec3(.05,.045,.045)*skyLight(n);}
  if(vI==3){float t=vn3(o*vec3(9.,2.,9.));alb*=.72+.5*t;float th=sin(o.y*620.)*sin(atan(o.z,o.x)*180.);alb*=1.+.06*th*(1.-smoothstep(.0008,.003,foot));}
  if(vI==5){float t=fb3(o*vec3(3.,3.,3.)*1.6);alb*=.65+.7*t;n=normalize(n+(vec3(vn3(o*11.),vn3(o*11.+5.),vn3(o*11.+9.))-.5)*.35*(1.-smoothstep(.02,.08,foot)));}
  if(vI==6){float t=fb3(o*1.9);alb*=.70+.62*t;}
  if(vI==8){float br=vn3(vec3(o.xy*90.,1.));ro+=.06*br;}
  if(vI==11){float t=fb3(o*vec3(.7,1.8,.7));alb*=.80+.36*t;}
  if(vI==12){float y=o.y/1.45,row=floor(y);float a=abs(n.x)>abs(n.z)?o.z:o.x;float col=floor(a/2.4+.5*mod(row,2.));vec3 r=h33(vec3(row,col,1.)+300.);float k=1.-smoothstep(.35,1.3,foot);alb*=mix(1.,.72+.5*r.x,k)*(.78+.42*fb3(o*.045));float j=smoothstep(.0,.16,fract(y))*smoothstep(1.,.88,fract(y));ao*=mix(1.,.55+.45*j,k);n=normalize(n+vec3(0.,.55*(fract(y)-.5),0.)*k);}
  if(vI==14){float fl=o.y/3.6;float k=1.-smoothstep(.8,2.4,foot);float l=smoothstep(.0,.22,fract(fl))*smoothstep(1.,.80,fract(fl));alb*=mix(.86,.62+.42*l,k);ro+=.10*(1.-l)*k;float bnd=smoothstep(.5,.0,abs(fract(o.y/92.)-.5)*92.-2.5);alb*=1.-.35*bnd;}
  float snow=0.;
  if(vI==15){vec3 q=o*1e-3;float a=atan(q.z,q.x),r=length(q.xz);float t=fb3(vec3(a*9.,q.y*1.2,r*.4))*1.0+.55*vn3(vec3(a*30.,q.y*1.4,3.));snow=smoothstep(-.16,.22,q.y-2.62+(t-.72)*1.75);float ro2=fb3(q*vec3(3.,6.,3.));alb*=.65+.7*ro2;n=normalize(n+(vec3(vn3(q*7.),.5,vn3(q*7.+9.))-.5)*.5*(1.-snow*.5));}
  if(vI==16){vec3 q=o*1e-3;float st=n.y;float t=fb3(q*vec3(2.2,3.,2.2));float t2=fb3(q*8.);vec3 dn=(vec3(fb3(q*5.),fb3(q*5.+11.),fb3(q*5.+23.))-.48);n=normalize(n+dn*1.1);float ly=vn3(vec3(q.y*7.+t*1.4,1.,2.));alb=mix(vec3(.105,.088,.080),vec3(.27,.215,.165),ly*.6+t2*.45);float yb=smoothstep(.16,.05,abs(q.y-8.37+.10*(t-.5)));alb=mix(alb,vec3(.44,.31,.17),yb*.55);snow=smoothstep(.50,.72,st+(t-.5)*.85+(t2-.5)*.42)*smoothstep(4.4,5.7,q.y+(t-.5)*1.7);float low=1.-smoothstep(2.2,4.9,q.y+(t-.5)*1.5);alb=mix(alb,vec3(.40,.28,.18),low);}
  if(snow>0.){alb=mix(alb,vec3(.80,.85,.92),snow);ro=mix(ro,.55,snow);sss=snow*.12;}
  float ndl=dot(n,uSun);vec3 sunC=uSunE*sunT(max(vP.y*uKm,0.),dot(uSun,vec3(0.,1.,0.)));float sh=propShadow(vP+n*.006,max(ndl,0.));vec3 hs=hgShadow(vP);
  vec3 E=sunC*sh*hs;float dif=max(ndl,0.);dif=mix(dif,sat((ndl+sss*2.)/(1.+sss*2.)),step(.001,sss));
  vec3 F0=mix(vec3(.04),alb,me),h=normalize(uSun-rd);float nv=max(-dot(n,rd),.03),nl=max(ndl,0.),nh=max(dot(n,h),0.),hv=max(dot(h,-rd),0.),a=max(ro*ro,.004),a2=a*a,D=a2/(PI*sq(nh*nh*(a2-1.)+1.)),k=a*.5,G=1./((nl*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=F0+(1.-F0)*pow(1.-hv,5.);
  vec3 dc=alb*(1.-me);float gr=sat(.5-.5*n.y);
  vec3 L=dc*(E*dif/PI+skyLight(n)*ao)+E*F*min(D*G,40.)*nl;
  L+=dc*gr*ao*uSunE*sunT(0.,uSun.y)*uSun.y*vec3(.24,.15,.08)*.30*uAir;
  vec3 Fe=F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.);L+=textureLod(uEnv,reflect(rd,n),1.+ro*5.).rgb*Fe*mix(ao,1.,.2)*(1.-ro*ro*.7);
  if(vI==6){float w=smoothstep(.1,1.,pow(1.-nv,3.));L+=w*skyLight(n)*.05;}
  L+=em;vec3 Tr;vec3 fog=scatter(rd,dist*uKm,6,Tr);O=vec4(L*Tr+fog,dist);}`;
const VS=`in vec4 aN,aC;in vec2 aM;in float aI;out vec3 vP,vN,vO;out vec4 vC;out vec2 vM;flat out int vI;uniform float uSwim;
 void main(){vec3 p=position,n=aN.xyz;vO=p;if(uSwim>0.){float t=uSwim,x=p.x,k=.30,am=.020*(12.-x)+.0016*(x-12.)*(x-12.)*step(x,12.);am=max(am,0.)*.62;float w=k*x+t;p.y+=am*sin(w);float dy=am*k*cos(w);n=normalize(vec3(n.x-dy*n.y,n.y+dy*n.x,n.z));}
  vec4 w=modelMatrix*vec4(p,1.);if(aI>14.5){float r=length(w.xz);w.y=mix(-.14-.05*max(w.z,0.),w.y,smoothstep(.55,2.5,r)*smoothstep(.35,-.7,w.z));} // wide mountains dip below the sand around the glass
  vP=w.xyz;vN=mat3(modelMatrix)*n;vC=vec4(pow(aC.rgb,vec3(2.2)),aC.a);vM=aM;vI=int(aI+.5);gl_Position=projectionMatrix*viewMatrix*w;}`;
export async function load(url){
 const r=await fetch(url);if(!r.ok)throw new Error('models '+r.status);let b;if(typeof DecompressionStream==='function')b=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();else throw new Error('This browser is too old to unpack the models');
 const n=new DataView(b).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
 for(const k in meta){const m=meta[k],N=m.n,P=new Uint16Array(b,o+m.p,N*4),Nr=new Int8Array(b,o+m.nr,N*4),C=new Uint8Array(b,o+m.c,N*4),I=m.w==4?new Uint32Array(b,o+m.i,m.ni):new Uint16Array(b,o+m.i,m.ni),M=new Uint8Array(b,o+m.mat,N);
  const pos=new Float32Array(N*3),col=new Uint8Array(N*4),am=new Uint8Array(N*2);for(let i=0;i<N;i++){for(let a=0;a<3;a++)pos[i*3+a]=(m.lo[a]+(m.hi[a]-m.lo[a])*P[i*4+a]/65535)/m.unit;col[i*4]=C[i*4];col[i*4+1]=C[i*4+1];col[i*4+2]=C[i*4+2];col[i*4+3]=P[i*4+3]>>8;am[i*2]=C[i*4+3];am[i*2+1]=Math.max(Nr[i*4+3],0)*2}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('aN',new T.BufferAttribute(new Int8Array(Nr),4,true));g.setAttribute('aC',new T.BufferAttribute(col,4,true));g.setAttribute('aM',new T.BufferAttribute(am,2,true));g.setAttribute('aI',new T.BufferAttribute(new Uint8Array(M),1,false));g.setIndex(new T.BufferAttribute(I.slice(),1));
  const me=new T.Mesh(g,mat(VS,FS,{u:{uUnit:{value:m.unit},uSwim:{value:0}},m:{side:T.DoubleSide}}));me.frustumCulled=false;me.visible=false;me.userData={size:m.size,unit:m.unit,lo:m.lo,hi:m.hi};casters.add(me);things[k]=me}
}
