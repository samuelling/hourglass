// Puts the glass, the ground, the things beside it and the sky in place for any height H, in metres.
import*as V from'./view.js';import{height}from'./ground.js';import{things}from'./things.js';import*as S from'./space.js';import{r0,levels,tilted,VBULB,RB}from'./glass.js';import{P as PH}from'./phys.js';
const{T,U,G}=V,cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const v3=(x,y,z)=>new T.Vector3(x,y,z),{obj,LY,AU}=S;
/* side: which side of the glass. turn: which way it faces. A few stand behind the glass because they are far wider than they are tall. */
export const LINE=[
 ['ant','Ant',-1,0],['rice','Grain of rice',1,.3],['coin','Quarter',-1,.35],['match','Match',1,0],['mug','Mug',-1,2.6],['pencil','Pencil',1,0],['bottle','Wine bottle',-1,0],['cat','Cat',1,4.2],
 ['person','Person',-1,-.25],['giraffe','Giraffe',1,3.5],['brachio','Brachiosaurus',-1,-.35],['whale','Blue whale',1,2.6],['pisa','Tower of Pisa',-1,.4],['saturn','Saturn V rocket',1,0],['pyramid','Great Pyramid',-1,.62],['eiffel','Eiffel Tower',1,.78],['burj','Burj Khalifa',-1,.3],['fuji','Mount Fuji',1,0],['everest','Mount Everest',-1,.5]];
const SIZE={ant:'5 mm long',rice:'7 mm',coin:'24 mm',match:'4.5 cm',mug:'9.5 cm',pencil:'19 cm',bottle:'30 cm',cat:'46 cm',person:'1.73 m',giraffe:'5.5 m',brachio:'13 m',whale:'29 m long',pisa:'56 m',saturn:'111 m',pyramid:'139 m',eiffel:'330 m',burj:'828 m',fuji:'3,776 m',everest:'8,849 m'};
/* bodies shown beside the glass at the same scale: name, label, size text, side, tilt */
const BODIES=[['moon','The Moon','3,475 km',1],['jupiter','Jupiter','140,000 km',-1],['saturnp','Saturn','116,000 km',1],['sun','The Sun','1.39 million km',1],['rigel','Rigel','110 million km',-1],['betel','Betelgeuse','about 1 billion km',1]];
export const st={H:3.5,az:0,el:0,zoom:1,vt:1,vb:0,since:0,th:0,run:false,streamTop:0,streamOn:0,top:0,bot:0,forever:0,sway:0};
export const labels=[];                                                   // {id,name,size,x,y,z,a}
let pr=1;export const setDpr=d=>{pr=d};
const PER=V.casters,tmp=v3(),K={};
export const KU=3.64e-31;                                                  // one drawn grain (0.32 mm) stands for the observable universe
export function camera(aspect,offY=0){const L=Math.log10(st.H),kP=ss(5.75,6.85,L)*(1-ss(7.5,8.25,L)),orb=ss(10.5,11.1,L)*(1-ss(13.6,14.6,L)),gal=ss(19.2,20.4,L)*(1-ss(21.7,22.6,L)),des=ss(27.6,28.6,L);
 const cam=V.cam,hh=Math.max(.80,st.fit||0,(aspect<.8?.60:.70)/aspect),d0=hh/Math.tan(cam.fov*Math.PI/360),d=d0*st.zoom*(1+(aspect<.8?.50:.74)*kP+.22*orb+.12*gal);
 let el=cl(.012+st.el+.15*kP+.40*orb+.36*gal+.02*des,-.35,1.35);const ty=.5-.34*kP-.10*orb-.12*gal-.14*st.forever,az=st.az;
 cam.position.set(Math.sin(az)*Math.cos(el)*d,ty+Math.sin(el)*d,Math.cos(az)*Math.cos(el)*d);K.d=d;K.ty=ty;K.asp=aspect;K.offY=offY;return{d,ty}}
const HD=()=>st.H>1e27?st.H*KU:st.H;
const gh=(x,z)=>height(x,z,HD(),U.uBand.value,U.uWind.value);
function sand(){const Vs=VBULB*PH.fill,m=.6,H=st.H;const neck=Math.max(PH.D*.5/H,.0021);U.uNeck.value=neck;
 U.uCen.value.y=.5+(st.lift||0)-.262*st.forever;const c=Math.cos(st.th),s=Math.sin(st.th);U.uFlip.value.set(c,s);U.uSn.value.set(s,c,0);
 const vt=st.vt*Vs,vb=st.vb*Vs;
 if(Math.abs(s)>1e-3||c<0){const a=tilted(vt,1,c,s),b=tilted(vb,-1,c,s);U.uSand.value.set(a,0,b,0);st.top=st.bot=0;U.uStream.value.set(0,1,0,0)}
 else{const k=m*Math.min(1,st.since*14),mt=k,mb=k,[a,b]=levels(vt,vb,mt,mb);U.uSand.value.set(vt<1e-7?-.05:a,mt,-.465+(vb<1e-7?-.05:b),-mb);st.top=a;st.bot=-.465+b;
  const on=st.streamOn;U.uStream.value.set(on>0?neck*.8:0,400*Math.min(1,H/.3),st.streamTop,Math.max(-.465+b,st.streamTop-st.streamLen))}}
const showOnly=(o,v)=>{if(o)o.visible=v};
const body=(id,s,x,y,z,f)=>{const o=obj[id];if(!o)return;o.visible=f>.004;o.position.set(x,y,z);o.scale.setScalar(s);o.material.uniforms.uF.value=f};
const glow=(id,x,y,z,r,f,core,min=0)=>{const o=obj[id];if(!o)return;const u=o.material.uniforms;o.visible=f>.004;o.position.set(x,y,z);u.uR.value=r;u.uF.value=f;if(core!=null)u.uCore.value=core;u.uMin.value=min;u.uView.value.set(K.asp,Math.tan(V.cam.fov*Math.PI/360))};
/* smooth place beside and behind the glass for something s units wide */
const beside=(s,side)=>K.asp>.8?[side*(.30+.5*s+.25*Math.max(s-1.6,0)),.5-(side<0?.10:.02)*Math.min(s,1),-.10-.16*Math.min(s,1)-.75*Math.max(s-1.2,0)]:[side*(.20+.30*Math.min(s,1.2)+.62*Math.max(s-1.2,0)),.5+.10*Math.min(s,1)*side*-.3,-(.62+.60*s)];
const lab=(id,name,size,x,y,z,a)=>{if(a>.02)labels.push({id,name,size,x,y,z,a})};
export function place(time){labels.length=0;const H=st.H,L=Math.log10(H),cam=V.cam;
 const kS=ss(4.9,5.9,L),deep=ss(13.8,15.2,L),des=ss(27.5,28.4,L),air=H<2e10;
 /* line of things on the ground */
 const cur={'-1':.262,'1':.262};
 for(const[k,name,side,turn]of LINE){const m=things[k];if(!m)continue;const s=m.userData.size/H,vis=s>.012&&s<2.6&&H<1e6;m.visible=vis;if(!vis)continue;const q=m.userData.unit/H;let g=ss(.012,.03,s)*(st.pop==null?1:st.pop);if(g<=0){m.visible=false;continue}m.scale.setScalar(q*g);
  const lo=m.userData.lo,hi=m.userData.hi,cT=Math.abs(Math.cos(turn)),sT=Math.abs(Math.sin(turn));let hw=(Math.max(-lo[0],hi[0])*cT+Math.max(-lo[2],hi[2])*sT)/H;let x,z,y=0,ry=turn;
  const nar=K.asp<.8,Wv=z=>Math.tan(cam.fov*Math.PI/360)*K.asp*(K.d-z),out=3.4*ss(1.6,2.5,s);
  if(k=='fuji'||k=='everest'){x=side*(.16+.50*s);z=-(.75+2.1*s);x+=side*out*3}
  else if(k=='whale'){const q=ss(.10,.30,s);g*=ss(.13,.19,s);m.scale.setScalar(m.userData.unit/H*Math.max(g,1e-4));z=nar?-.30-.7*Math.max(s-.8,0):-.35;x=nar?mix(.40,.03,q):.62+.25*s;y=nar?mix(.42,1.24+.05*s,q):.62;x+=out;}
  else{const big=k=='pyramid'?1.7:nar?1.75:1.6;z=.10-.12*Math.min(s,1)-Math.max(s-1,0)*big;if(k=='pyramid')z-=.55*s;
   let c=cur[side]+.018+hw;if(nar)c=Math.min(c,Math.max(Wv(z)-hw*.93,.14));{const ov=k=='pyramid'?0:ss(0,.07,.255-(c-hw)),u=ss(.42,.52,s);z+=ov*mix(.26,-.62,u);c+=ov*1.3*u*(1-u)}x=side*(c+out);cur[side]+=(2*hw+.018)*(1-ss(.9,1.5,s))}
  m.position.set(x,y,z);m.rotation.set(0,ry,0);if(k=='whale'){m.material.uniforms.uSwim.value=time;m.rotation.set(0,Math.PI-.38,.05*Math.sin(time*.35)+.07);}else if(k!='fuji'&&k!='everest')m.position.y+=gh(x,z)-.0015;else m.position.y=-(x*x+z*z)/(2*6.371e6/H)-.004*s;
  const top=(k=='whale'?.09:hi[1]/H*g)+m.position.y;lab(k,name,SIZE[k],x+(k=='giraffe'?-.10*s:0),top,z,ss(.085,.15,s)*(k=='whale'?ss(.15,.2,s):1)*(1-ss(1.7,2.2,s)))}
 /* altitude lines */
 for(const[id,km,name,size]of[['air11',11,'Airliners','11 km up'],['air100',100,'Edge of space','100 km up'],['iss',408,'Space station','408 km up']]){const y=km*1000/H,o=obj[id];const a=ss(.07,.16,y)*(1-ss(.92,1.05,y));if(o){o.visible=a>.01;if(a>.01){const q=o.material.uniforms;q.uC.value.set(0,y,0);q.uF.value=a;q.uW.value=.8*pr;q.uRes.value.copy(U.uRes.value)}}lab(id,name,size,(K.asp>.8?.5:.40),y,.0,a)}
 /* the planet and sky */
 const alt=U.uCamAlt.value,sk=V.sky.material.uniforms,starF=ss(25,110,alt)*(1-ss(17.6,19.2,L))*(1-des);if(obj.stars){obj.stars.visible=starF>.01;obj.stars.material.uniforms.uF.value=starF*(1+.5*deep);obj.stars.material.uniforms.uDpr.value=pr}
 sk.uMW.value=ss(60,400,alt)*(1-ss(19.0,20.2,L));sk.uFloor.value=des;{const a=ss(20,22,L)*(1-des),b=ss(25,25.6,L)*(1-ss(26.0,26.6,L));sk.uVoid.value.set(.0012*a+.012*b,.0016*a+.006*b,.0040*a+.034*b)}
 V.terrain.visible=H<1.2e9||des>.01;V.terrain.material.uniforms.uTexOn.value=air?ss(1e5,6e5,H):0;
 if(H>=1.2e9&&H<3e10)glow('earthdot',0,-.004,0,.02,1-ss(1.5e10,3e10,H),null,.0045);else showOnly(obj.earthdot,false);
 lab('earth','Earth','12,742 km',.0,-2*6.371e6/H,.0,ss(7.02,7.2,L)*(1-ss(9.0,9.3,L)));
 /* worlds and suns beside the glass */
 const put=(id,key,name,txt,side,smax)=>{const s=obj[id]?obj[id].userData.size/H:0;const f=ss(.03,.07,s)*(1-ss(smax*.62,smax,s));if(f<=.003){showOnly(obj[id],false);return null}let[x,y,z]=beside(s,side);if(id=='saturn'&&K.asp>.8)x+=.44*s;if(id=='rigel'&&K.asp>.8)y-=.16*Math.min(s,1.4);body(id,s,x,y,z,(1-ss(smax*.62,smax,s))*ss(.03,.05,s));lab(key,name,txt,x,K.asp>.8&&side<0&&s>1?y+.12:y+s*.5,z,f*(1-ss(1.5,2.2,s)));return[s,x,y,z,f]};
 let r=put('moon','moon','The Moon','3,475 km',1,4.2);
 r=put('jupiter','jupiter','Jupiter','140,000 km',-1,5);if(obj.jupiter)obj.jupiter.material.uniforms.uSpin.value=time*.002;
 r=put('saturn','saturnp','Saturn','116,000 km',1,3.2);if(obj.rings){obj.rings.visible=!!r;if(r){const ax=tmp.set(.30,.86,.42).normalize();obj.rings.position.set(r[1],r[2],r[3]);obj.rings.scale.setScalar(r[0]);obj.rings.quaternion.setFromUnitVectors(v3(0,0,1),ax);const u=obj.rings.material.uniforms;u.uC.value.set(r[1],r[2],r[3]);u.uAxis.value.copy(ax);u.uR.value=r[0]*.5;u.uF.value=r[4];obj.saturn.quaternion.setFromUnitVectors(v3(0,1,0),ax);obj.saturn.material.uniforms.uAxis.value.copy(ax);obj.saturn.material.uniforms.uSpin.value=time*.002}}
 r=put('sun','sun','The Sun','1.39 million km',1,4.5);if(r)glow('corona',r[1],r[2],r[3],r[0]*1.52,r[4]*.9,.33);else showOnly(obj.corona,false);K.sunBody=r;
 r=put('rigel','rigel','Rigel','110 million km',-1,3.6);if(r)glow('corona3',r[1],r[2],r[3],r[0]*1.5,r[4]*.5,.33);else showOnly(obj.corona3,false);
 r=put('betel','betel','Betelgeuse','about 1 billion km',1,3.4);if(r)glow('corona2',r[1],r[2],r[3],r[0]*1.5,r[4]*.7,.33);else showOnly(obj.corona2,false);
 /* the solar system laid out around the foot of the glass */
 const oF=ss(10.75,11.15,L)*(1-ss(14.0,14.9,L));if(obj.orbits){const au=AU/H,dx=.52,dz=-.854,cx=dx*au,cz=dz*au;for(const o of obj.orbits){const a=o.userData.a/H,u=o.material.uniforms,f=oF*ss(.03,.10,a)*(1-ss(7,14,a));o.visible=f>.004;const d=o.userData.dot;if(!o.visible){d.visible=false;continue}u.uC.value.set(cx,-.003,cz);u.uE1.value.set(-dx,0,-dz);u.uE2.value.set(-dz,0,dx);u.uA.value=a;u.uF.value=f;u.uW.value=1.15*pr;u.uRes.value.copy(U.uRes.value);const ph=u.uPh.value,px=cx+a*(Math.cos(ph)*-dx+Math.sin(ph)*-dz),pz=cz+a*(Math.cos(ph)*-dz+Math.sin(ph)*dx);glow(d.name||'pl_'+o.userData.name,px,-.003,pz,.03,f,null,.012);lab('p_'+o.userData.name,o.userData.name,o.userData.name=='Neptune'?'4.5 billion km out':'',px,.0,pz,f*ss(.12,.24,a)*(1-ss(2.6,4,a)))}
  glow('sunstar',cx,-.003,cz,Math.max(.5*au,.05),oF*1.0,null,.05);lab('sunp','The Sun','',cx,.03,cz,oF*ss(.30,.5,au)*(1-ss(3,5,au)))}
 /* neighbours, nebula, cluster, galaxies, web */
 if(obj.field){const f1=ss(15.5,16.2,L)*(1-ss(18.7,19.6,L)),f2=ss(20.3,21.3,L)*(1-ss(26.1,26.6,L))*mix(.55,1,ss(25,25.6,L)),f=Math.max(f1,f2),u=obj.field.material.uniforms;obj.field.visible=f>.004;u.uLog.value=Math.log2(H/1e15);u.uF.value=f;u.uDpr.value=pr;u.uGal.value=f2>f1?1:0;
  for(const k in S.NEAR){const[a,b,c,d]=S.NEAR[k],r=d*LY/H,q=f1*ss(.05,.2,r)*(1-ss(6,9,r));glow('n_'+k,a*r,b*r+.0,c*r,.05,q,null,k=='Sirius'||k=='Vega'?.030:.018);const nm={Proxima:'Proxima Centauri',Barnard:"Barnard's Star"}[k]||k;if(k!='Capella'&&k!='Altair')lab('n_'+k,nm,(d<10?d.toFixed(1):Math.round(d))+' light-years',a*r,b*r+.02,c*r,q*ss(.28,.5,r)*(1-ss(2.2,3,r)))}
  glow('home',-.0,-.012,.0,.04,ss(14.6,15.4,L)*(1-ss(18.4,19.2,L)),null,.020)}
 const put2=(id,name,txt,side,smax,after)=>{const o=obj[id];if(!o)return;const s=o.userData.size/H,f=ss(.03,.12,s)*(1-ss(smax*.55,smax,s));o.visible=f>.004;if(!o.visible){after&&after(null);return}const[x,y,z]=beside(s,side);o.position.set(x,y,z);o.scale.setScalar(s);if(o.material)o.material.uniforms.uF.value=f;after&&after([s,x,y,z,f]);lab(id,name,txt,x,y+s*.42,z,f*(1-ss(1.6,2.3,s)))};
 put2('nebula','Orion Nebula','24 light-years',-1,5.5,r=>{const o=obj.nebula,q=obj.nebStars;if(q)q.visible=!!r;if(!r)return;o.updateMatrixWorld(true);o.material.uniforms.uIM.value.copy(o.matrixWorld).invert();q.position.copy(o.position);q.scale.copy(o.scale);q.material.uniforms.uF.value=r[4];q.material.uniforms.uDpr.value=pr});
 put2('cluster','Star cluster','150 light-years',1,5,r=>{if(r)obj.cluster.material.uniforms.uDpr.value=pr});
 const gal=(id,x,y,z,tilt,f)=>{const o=obj[id];if(!o)return;o.visible=f>.004;if(!o.visible)return;const s=o.userData.size/H;o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(tilt[0],tilt[1],tilt[2]);for(const m of o.userData.mats){m.uniforms.uF.value=f;if(m.uniforms.uDpr)m.uniforms.uDpr.value=pr;if(m.uniforms.uDet)m.uniforms.uDet.value=ss(.5,2.5,s)}};
 {const R=26000*LY/H,s=1.12e5*LY/H,f=ss(19.0,20.0,L)*ss(.012,.03,s);const sm=ss(.6,.12,s),mx=mix(-.20*R,-.33,sm),mz=mix(-.98*R,.16,sm);gal('milky',mx,-.006,mz,[0,.6,0],f);lab('milky','Milky Way','100,000 light-years',mx-.10*s,.02,mz+.1*s,ss(20.2,20.6,L)*ss(.03,.06,s)*(1-ss(1.8,2.8,s)));
  const D=2.5e6*LY/H,sa=1.7e5*LY/H,fa=ss(21.2,21.9,L)*ss(.012,.03,sa);gal('andro',.37*D,.36*D+.1,-.85*D,[.95,.3,-.5],fa);lab('andro','Andromeda','2.5 million light-years away',.37*D,.36*D+.1+sa*.4,-.85*D,fa*ss(.3,.5,D)*(1-ss(2.4,3.2,D)))}
 if(obj.fog){const f=ss(23.9,24.6,L)*(1-ss(25.1,25.6,L)),o=obj.fog,u=o.material.uniforms;o.visible=f>.004;u.uB.value=S.BOX/H;u.uF.value=f;u.uCamD.value=K.d}
 if(obj.web){const f=ss(23.6,24.5,L)*(1-ss(25.25,25.75,L)),u=obj.web.material.uniforms,B=S.BOX/H,far=K.d+4.4;obj.web.visible=f>.004;if(obj.web.visible){u.uB.value=B;u.uF.value=f;u.uDpr.value=pr;u.uFar.value=3.4;u.uCamD.value=K.d;S.webBoxes(B,V.cam,far)}lab('web','Threads of galaxies','hundreds of millions of light-years long',-.02,1.12,-.1,f*ss(24.0,24.5,L)*(1-ss(25.2,25.5,L)))}
 {const o=obj.cosmos;if(o){const s=o.userData.size/H,f=(1-ss(3.4,5.4,s))*ss(.0012,.004,s);o.visible=f>.004;if(o.visible){let[x,y,z]=beside(s,1);const dn=ss(.30,.02,s);y=mix(y,s*.5,dn);z=mix(z,.12,dn);x=mix(x,.33,dn);o.position.set(x,y,z);o.scale.setScalar(s);o.material.uniforms.uF.value=f*(1+.6*dn);lab('cosmos','Observable universe','93 billion light-years',x,y+s*.5,z,Math.min(1,f)*ss(.010,.022,s)*(1-ss(1.6,2.3,s)))}}}
 K.des=des;K.deep=deep;K.kS=kS;K.L=L}
/* light, exposure, look */
export function look(){const L=Math.log10(st.H),kS=ss(4.9,6.0,L),deep=ss(13.2,14.8,L),des=K.des||0;
 const s=U.uSun.value;s.set(.86,mix(mix(.17,.42,ss(4.4,5.4,L)),.36,ss(6.2,7,L)),mix(mix(-.50,-.12,ss(4.6,6.2,L)),.42,ss(6.2,7.2,L)));if(K.sunBody){const f=K.sunBody[4]*ss(8.6,9.1,L)*(1-ss(9.7,10.3,L));s.lerp(tmp.set(.86,.20,.16).normalize(),f)}
 const oF=ss(10.7,11.1,L)*(1-ss(12.6,13.4,L));if(oF>0)s.lerp(tmp.set(.52,.22,-.854).normalize(),oF);
 if(deep>0)s.lerp(tmp.set(.72,.52,.10).normalize(),deep);s.normalize();
 const e=mix(20,13,deep)*(1-.35*des);U.uSunE.value.set(e*mix(1,.92,deep),e*mix(1,.96,deep),e*mix(1,1.08,deep));
 const f=ss(9.2,10.6,L);U.uFill.value.set(.10,.12,.20).multiplyScalar(f*(1+.9*des));
 G.expo=mix(mix(.85,.40,ss(4.1,5.5,L)),mix(.46,.62,des),deep);G.bloom=mix(.06,.085,Math.max(deep,ss(8.5,9.2,L)));G.sat=1.1;G.vig=mix(.28,.34,kS);
 const m=ss(-1.55,-2.1,L);G.dof=.9*m*0;U.uGhost.value=ss(8.4,9.2,L)*(1-des);
 U.uDust.value=mix(mix(2.4,1.25,ss(2.4,3.4,L)),.30,ss(4.2,5.1,L))}
/* everything a frame needs, in order */
export function update(time,aspect,offY){camera(aspect,offY);const cam=V.cam;cam.aspect=aspect;if(offY)cam.setViewOffset(1000,1000/aspect,0,offY*1000/aspect,1000,1000/aspect);else cam.clearViewOffset();cam.updateProjectionMatrix();
 const p=cam.position,H=st.H,hd=HD();look();cam.lookAt(0,K.ty,0);cam.updateMatrixWorld(true);V.setScale(hd,p);if(H>1e27){U.uAir.value=0}
 if((H<1e7||H>1e27)&&V.terrain){const g=gh(p.x,p.z),min=g+.055+.02*Math.min(1,.2);if(p.y<min){p.y=min;cam.lookAt(0,K.ty,0);cam.updateMatrixWorld(true);V.setScale(hd,p);if(H>1e27)U.uAir.value=0}}
 U.uTime.value=time;U.uGrain.value=PH.d/H;sand();place(time);
 V.hg.position.set(0,0,0)}
const T0=[[.62,.36,.17],[.80,.55,.32]],T1=[[.020,.030,.11],[.05,.065,.20]];
export function tint(){const far=st.H>1e27,d=far?1:0,t=V.terrain.material.uniforms;t.uDim.value=far?ss(27.45,28.4,Math.log10(st.H)):1;for(const[u,i]of[['uSandA',0],['uSandB',1]])t[u].value.set(...[0,1,2].map(k=>mix(T0[i][k],T1[i][k],d)));t.uLit.value=d}
const pv=v3();export function screen(l,w,h){pv.set(l.x,l.y,l.z).project(V.cam);return[(pv.x*.5+.5)*w,(-pv.y*.5+.5)*h,pv.z<1&&pv.z>-1]}
