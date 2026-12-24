// The one-second glass: every grain, played back from the full simulation (26,200 grains, turned over once and drained).
import{T,U,mat,world,GLASS_FS,glassUp,glassDn}from'./view.js';import{COMMON}from'./glsl.js';
const HD=100.4;let N=0,F=0,TURN=0,off,fr,xyz,ptr,pts,attr,ready=false,cur=-1;export const S={live:false,get ready(){return ready},get run(){return F-1-TURN},up:1};
export async function load(url){const r=await fetch(url);if(!r.ok)throw new Error('run '+r.status);const b=new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),h=new Int32Array(b.buffer,0,4);N=h[0];F=h[1];TURN=h[2];const K=h[3];let o=16;const R=b.subarray(o,o+N);o+=N;const cnt=b.subarray(o,o+N);o+=N;
 off=new Int32Array(N+1);for(let i=0;i<N;i++)off[i+1]=off[i]+cnt[i];const ch=[];for(let c=0;c<4;c++){const v=new Uint16Array(K);for(let i=0;i<N;i++){let p=0;for(let k=off[i];k<off[i+1];k++){p=(p+b[o+k]+(b[o+K+k]<<8))&65535;v[k]=p}}o+=2*K;ch.push(v)}
 fr=ch[0];xyz=new Float32Array(K*3);for(let c=0;c<3;c++)for(let k=0;k<K;k++)xyz[k*3+c]=((ch[c+1][k]<<16)>>16)/160/HD;ptr=Int32Array.from(off.subarray(0,N));
 const g=new T.BufferGeometry();attr=new T.BufferAttribute(new Float32Array(N*4),4);attr.setUsage(T.DynamicDrawUsage);for(let i=0;i<N;i++)attr.array[i*4+3]=R[i]/200/HD;g.setAttribute('aG',attr);g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*3),3));g.setDrawRange(0,N);
 const a=GLASS_FS.indexOf(' vec3 toL('),e=GLASS_FS.indexOf('return max(t,0.);}',a)+18,FN=GLASS_FS.slice(a,e);
 pts=new T.Points(g,mat(COMMON+`in vec4 aG;out vec3 vL,vC;out float vR,vSeed;uniform float uPxH;
 vec3 toW(vec3 v){return vec3(uFlip.x*v.x-uFlip.y*v.y,uFlip.y*v.x+uFlip.x*v.y,v.z);}
 void main(){vL=aG.xyz;vR=aG.w;vec3 w=toW(aG.xyz)+uCen;vec4 q=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*q;gl_PointSize=2.16*aG.w*projectionMatrix[1][1]*uPxH*.5/max(-q.z,.01);float s=float(gl_VertexID);vSeed=fract(sin(s*12.9898)*43758.5453);float t=fract(sin(s*78.233+3.)*24634.6345);
  vC=mix(vec3(.52,.27,.085),vec3(.88,.60,.27),t);vC=mix(vC,vec3(.93,.83,.66),step(.90,fract(vSeed*7.3)));vC=mix(vC,vec3(.32,.12,.05),step(.94,fract(vSeed*13.7)));}`,
 COMMON+FN+`in vec3 vL,vC;in float vR,vSeed;uniform vec4 uPile;
 void main(){vec2 d=(gl_PointCoord*2.-1.)*vec2(1.,-1.);float an=atan(d.y,d.x);float sh=1.-.10*sin(an*3.+vSeed*40.)-.07*sin(an*5.+vSeed*90.);float r2=dot(d,d)/(sh*sh);if(r2>1.)discard;float z=sqrt(1.-r2);
  vec3 vn=normalize(vec3(d,z)+.22*vec3(sin(d.y*5.+vSeed*60.),sin(d.x*6.+vSeed*30.),0.));vec3 n=normalize((vec4(vn,0.)*viewMatrix).xyz);
  vec3 Ls=toL(uSun);vec2 S=vL.y>=0.?uSand.xy:uSand.zw;float dz=max(S.x+S.y*length(vL.xz)-dot(vL,uSn),0.);float inn=step(.004,dz);
  float tL=wallT(vL,Ls),tS=dz/max(dot(Ls,uSn),.03);float th=mix(0.,min(tL,tS),inn);float lit=exp(-th/.030),gl=exp(-th/.075);
  vec3 sunC=uSunE*sunT(max(uKm*(vL.y+.5),0.),uSun.y);float nl=dot(n,uSun);
  float ao=mix(1.,.66,inn)*mix(.6,1.,z);vec3 L=vC*(sunC*(max(nl,0.)*lit/PI*1.45+vec3(1.,.56,.20)*gl*.115)+skyLight(n)*vec3(1.16,.92,.70)*ao*1.25);
  vec3 rd=normalize((uCen-cameraPosition));vec3 hv=normalize(uSun-rd);L+=sunC*pow(max(dot(n,hv),0.),60.)*lit*.16;O=vec4(L,length(vL-cameraPosition));}`,{u:{uPxH:{value:800},uPile:{value:new T.Vector4()}}}));
 pts.frustumCulled=false;pts.visible=false;pts.layers.set(2);world.add(pts);ready=true}
/* f: frame in the whole run. turning: the first part, in the frame of the turning glass */
function pose(f,turning){f=Math.max(0,Math.min(F-1.001,f));const A=attr.array;if(f<cur-.5)for(let i=0;i<N;i++)ptr[i]=off[i];cur=f;let up=0;const sx=turning?-1:1,sy=turning?1:-1;for(let i=0;i<N;i++){let k=ptr[i];const e=off[i+1]-1;while(k<e-1&&fr[k+1]<=f)k++;ptr[i]=k;const a=fr[k],b=k<e?fr[k+1]:a+1,w=k<e?(f-a)/(b-a):0,p=k*3,q=k<e?p+3:p,j=i*4;A[j]=sx*(xyz[p]+(xyz[q]-xyz[p])*w);A[j+1]=sy*(xyz[p+1]+(xyz[q+1]-xyz[p+1])*w);A[j+2]=xyz[p+2]+(xyz[q+2]-xyz[p+2])*w;if(A[j+1]>0)up++}S.up=up/N;attr.needsUpdate=true}
/* on: show real grains. fl: how far through a turn (0 none). tau: how far through the run */
export function show(on,fl,tau,pxH){const v=on&&ready;glassUp.material.uniforms.uSandOn.value=glassDn.material.uniforms.uSandOn.value=v?0:1;if(!pts)return false;pts.visible=v;if(!v)return false;pts.material.uniforms.uPxH.value=pxH;U.uStream.value.x=0;fl>0?pose(fl*TURN,true):pose(TURN+tau*(F-1-TURN),false);return true}
