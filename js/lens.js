// The magnifier: a live view of the grains at the neck, from the same contact model that sets every size.
import*as T from'../vendor/three.module.min.js';
const VS=`in vec4 aQ;in vec4 aP;out vec3 vN,vW,vC;out float vA;float hs(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){float id=float(gl_InstanceID);vec3 p=position,n=normal;vec3 s=vec3(hs(id+1.),hs(id+2.),hs(id+3.));vec3 st=mix(vec3(.86),vec3(1.12),s);p*=st;n=normalize(n/st);p=rot(aQ,p)*aP.w*1.03+aP.xyz;n=rot(aQ,n);vN=n;vW=p;float t=hs(id+5.);vC=mix(vec3(.40,.155,.035),vec3(.74,.40,.125),t);vC=mix(vC,vec3(.80,.62,.40),step(.93,hs(id+8.)));vC=mix(vC,vec3(.24,.065,.025),step(.92,hs(id+11.)));vA=0.;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const FS=`precision highp float;in vec3 vN,vW,vC;layout(location=0)out vec4 O;uniform float uWet;
void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vW),l=normalize(vec3(.72,.38,.42)),b=normalize(vec3(-.55,.30,-.80));float nl=max(dot(n,l),0.),r=length(vW.xz);
 float dep=smoothstep(1.5,9.,r)*step(0.,vW.y);float ao=mix(.75,.42,smoothstep(0.,9.,vW.y))*mix(1.,.8,dep);
 vec3 c=vC*mix(1.,.62,uWet);vec3 L=c*(vec3(1.,.86,.66)*nl*1.75+mix(vec3(.30,.20,.13),vec3(.36,.46,.62),n.y*.5+.5)*ao);
 L+=c*vec3(1.,.55,.20)*pow(max(dot(-v,b)*.0+dot(n,b),0.),1.5)*1.1;
 vec3 h=normalize(l+v);float sp=pow(max(dot(n,h),0.),mix(90.,220.,uWet));L+=vec3(1.,.93,.82)*sp*mix(.9,2.2,uWet);L+=c*c*vec3(2.6,1.5,.7)*pow(max(dot(n,-l),0.)*.6+.4*(1.-abs(dot(n,v))),2.)*.55;
 L+=vec3(.5,.6,.75)*pow(1.-max(dot(n,v),0.),4.)*mix(.25,.6,uWet);
 L*=smoothstep(-13.,-7.,vW.y);L=(L*(2.51*L+.03))/(L*(2.43*L+.59)+.14);O=vec4(pow(L,vec3(1./2.2)),1.);}`;
export class Lens{
 constructor(canvas,url){this.c=canvas;this.url=url;this.on=false;this.wet=0;this.rate=0;this.clock=0;this.passed=0;this.steps=40;this.state='load'}
 start(){if(this.r){this.on=true;return}
  const r=this.r=new T.WebGLRenderer({canvas:this.c,antialias:true,alpha:true,powerPreference:'low-power'});r.outputColorSpace=T.LinearSRGBColorSpace;r.setClearColor(0,0);
  this.s=new T.Scene();this.cam=new T.PerspectiveCamera(24,1,1,120);this.cam.position.set(6,5.5,39);this.cam.lookAt(0,-.7,0);
  // a broken-quartz shape: a ball cut by random flat faces, corners slightly worn
  const g=new T.IcosahedronGeometry(1,3),p=g.attributes.position,v=new T.Vector3(),cuts=[];let sd=9;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;for(let i=0;i<13;i++){const u=2*R()-1,a=R()*6.283,q=Math.sqrt(1-u*u);cuts.push([q*Math.cos(a),u,q*Math.sin(a),.70+.20*R()])}
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let k=1.06;for(const c of cuts){const d=v.x*c[0]+v.y*c[1]+v.z*c[2];if(d>.05)k=Math.min(k,c[3]/d)}k*=1+.012*Math.sin(v.x*17+v.y*13)*Math.sin(v.z*15);p.setXYZ(i,v.x*k,v.y*k,v.z*k)}
  {const m=new Map(),n=new Float32Array(p.count*3),key=i=>`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`,A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();for(let i=0;i<p.count;i+=3){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1).sub(A);C.fromBufferAttribute(p,i+2).sub(A);B.cross(C);for(let j=0;j<3;j++){const k=key(i+j),q=m.get(k)||[0,0,0];q[0]+=B.x;q[1]+=B.y;q[2]+=B.z;m.set(k,q)}}for(let i=0;i<p.count;i++){const q=m.get(key(i)),l=Math.hypot(...q)||1;n[i*3]=q[0]/l;n[i*3+1]=q[1]/l;n[i*3+2]=q[2]/l}g.setAttribute('normal',new T.BufferAttribute(n,3))}
  const ig=this.ig=new T.InstancedBufferGeometry();if(g.index)ig.setIndex(g.index);ig.setAttribute('position',p);ig.setAttribute('normal',g.attributes.normal);this.M=1600;this.aP=new T.InstancedBufferAttribute(new Float32Array(this.M*4),4);this.aQ=new T.InstancedBufferAttribute(new Float32Array(this.M*4),4);this.aP.setUsage(T.DynamicDrawUsage);this.aQ.setUsage(T.DynamicDrawUsage);ig.setAttribute('aP',this.aP);ig.setAttribute('aQ',this.aQ);ig.instanceCount=0;
  this.m=new T.ShaderMaterial({glslVersion:T.GLSL3,vertexShader:VS,fragmentShader:FS,uniforms:{uWet:{value:0}}});const me=new T.Mesh(ig,this.m);me.frustumCulled=false;this.s.add(me);
  const pr=[];for(let i=0;i<=90;i++){const y=-14+i*.3,r0=Math.sqrt(3.818**2+y*y*.5625);pr.push(new T.Vector2(y>0?1/Math.pow(1/r0**8+1/9**8,1/8):r0,y))}
  const gm=new T.ShaderMaterial({glslVersion:T.GLSL3,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`out vec3 vN,vW;void main(){vN=normal;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,fragmentShader:`precision highp float;in vec3 vN,vW;layout(location=0)out vec4 O;void main(){vec3 v=normalize(cameraPosition-vW),n=normalize(vN);float f=pow(1.-abs(dot(n,v)),3.2);float s=pow(max(dot(normalize(vec3(.72,.38,.42)+v),dot(n,v)>0.?n:-n),0.),180.);float a=smoothstep(-13.5,-8.,vW.y)*smoothstep(13.,9.,vW.y);vec3 c=vec3(.75,.86,1.)*f*.75+vec3(1.,.95,.85)*s*.38;O=vec4(c*a,min(f*.55,1.)*a);}`});
  const gl=new T.Mesh(new T.LatheGeometry(pr,96),gm);gl.renderOrder=2;this.s.add(gl);
  this.w=new Worker(new URL('./lens-worker.js',import.meta.url));this.w.onmessage=e=>this.msg(e.data);this.w.onerror=()=>{this.state='fail'};this.w.postMessage({t:'init',url:new URL('../assets/grains.wasm',import.meta.url).href,seed:Math.random()});this.on=true;this.size()}
 stop(){this.on=false}
 size(){const b=this.c.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);if(b.width<2)return;this.r.setPixelRatio(d);this.r.setSize(b.width,b.height,false);this.cam.aspect=b.width/b.height;this.cam.updateProjectionMatrix()}
 env(g,c,r,wet){this.wet=wet;this.g=g;this.co=c;if(this.w)this.w.postMessage({t:'env',env:{g,c,r}});this.hist=[];this.quiet=0}
 jolt(){this.w&&this.w.postMessage({t:'jolt',v:4})}
 msg(q){if(q.t=='ready'){this.state='run';this.dt=q.dt;this.pend=0;this.hist=[];if(this.g)this.env(this.g,this.co,this.rr||.005,this.wet)}else if(q.t=='fail')this.state='fail';
  else if(q.t=='f'){if(q.s)this.pend=Math.max(0,(this.pend||0)-1);const f=q.f,n=f.length/8,P=this.aP.array,Q=this.aQ.array;for(let i=0;i<n;i++){const a=i*8,b=i*4;P[b]=f[a];P[b+1]=f[a+1];P[b+2]=f[a+2];P[b+3]=f[a+3];Q[b]=f[a+4];Q[b+1]=f[a+5];Q[b+2]=f[a+6];Q[b+3]=f[a+7]}this.aP.needsUpdate=this.aQ.needsUpdate=true;this.ig.instanceCount=n;
   if(q.s){const u=q.s*this.dt;this.units=(this.units||0)+u;this.passed+=q.c;(this.hist=this.hist||[]).push([u,q.c]);if(this.hist.length>420)this.hist.shift();let a=0,b=0;for(const h of this.hist){a+=h[0];b+=h[1]}this.rate=a>4?b/a:NaN;this.quiet=q.c?0:(this.quiet||0)+u;this.ms=(this.ms||q.ms)*.9+q.ms*.1;this.unit=u}}}
 frame(now){if(!this.on||!this.r)return;if(this.state=='run'){while((this.pend||0)<2){this.pend=(this.pend||0)+1;this.w.postMessage({t:'step',steps:40})}
   if(!this.t0||now-this.t1>900){this.t0=now;this.u0=this.units||0}else if(now-this.t0>1200){const u=(this.units||0)-this.u0;if(u>0)this.slowA=(now-this.t0)/1000/(u*3.3486e-3);this.t0=now;this.u0=this.units}this.t1=now}
  this.m.uniforms.uWet.value+=((this.wet||0)-this.m.uniforms.uWet.value)*.08;this.r.render(this.s,this.cam)}
}
