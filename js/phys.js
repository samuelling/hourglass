// How big an hourglass has to be, and what stops it working. SI units.
import{r0,VBULB,HB,RB,levels}from'./glass.js';
export const YR=3.15576e7,G=6.674e-11,ME=5.972e24,REm=6.371e6,g0=9.81;
/* measured in the grain simulation (dem/): grains through the neck per unit of sqrt(d/g), packing of the sand above it */
export const DEM={rate:88.6,mass:90.3,phi:.5215,C:.846,k:1.15,D0:.84e-3,d0:.11e-3,rhoG:2650};
export const P={d:.11e-3,D:.84e-3,g:1,hum:5,same:true,fill:.77};
const KV=()=>VBULB*P.fill;                                   // sand volume / H^3
export const cohesion=(d,hum)=>{ // grip of one contact in grain weights: rough van der Waals contact plus condensed water, as in the grain lab
 const R=d/2,W=4/3*Math.PI*R**3*DEM.rhoG*g0,Rs=R/2,RH=Math.min(hum,99.9)/100,gam=.0726,rK=RH>.005?gam*1.805e-5/(8.314*293.15*-Math.log(RH)):0,c=2*Math.cos(Math.PI/6),t=rK*c,H0=1.5e-8*Math.SQRT2;
 const vdw=.5*6.5e-20/6*(1e-7/9e-20),asp=t>4e-10?3*2*Math.PI*1e-7*gam*c*(1-4e-10/t):0,e=Math.max(0,t-H0),V=e>0?Math.PI*Rs*(2*H0*e+e*e):0;let br=0;if(V>0){const D=H0*Math.sqrt(2*Rs/V);br=2*Math.PI*Rs*gam*c/(1+1.05*D+2.5*D*D)}
 return(vdw+asp+br)/W};
/* flow against stickiness, from the same simulation: [grip in grain weights at the local gravity, share of the dry flow] */
export let STICK=[[0,1],[1,.92],[2,.80],[3,.77],[4,0]];export const setStick=a=>STICK=a;
export const stick=b=>{for(let i=1;i<STICK.length;i++)if(b<=STICK[i][0]){const[a,p]=STICK[i-1],[c,q]=STICK[i];return p+(q-p)*(b-a)/(c-a)}return 0};
// volume of settled sand through the neck each second
export const flow=(D,d,g)=>{const n=D/d;if(n<=DEM.k)return 0;return DEM.C*Math.sqrt(g)*Math.pow(D-DEM.k*d,2.5)};
export const neckFor=()=>{const b=cohesion(P.d,P.hum)/P.g;const ok=stick(b*(DEM.D0/DEM.d0)/(P.D/P.d))>.02;return{bo:b,ok}};
/* pull of the sand itself on the neck: up from the bulb above, down from the pile below, in units of G rho H */
const M=300,Y=[],R=[];for(let i=0;i<=M;i++){Y.push(Math.max(HB*i/M,1e-6));R.push(r0(HB*i/M)[0])}
const trap=f=>{let s=0;for(let i=0;i<=M;i++)s+=f(Y[i],R[i])*(i==0||i==M?.5:1);return s*HB/M};
export const NPG=33;let PULL=null;
function pull(){const V=KV(),m=.6,a=[];for(let i=0;i<NPG;i++){const p=i/(NPG-1),[Lt,Lh]=levels((1-p)*V,p*V,m*Math.min(1,p*12),m*Math.min(1,p*12)),mt=Math.max(m*Math.min(1,p*12),1e-3),mh=mt;
  const up=p>=1?0:trap((y,r)=>{const ri=Math.max((y-Lt)/mt,0);return ri>=r?0:2*Math.PI*(y/Math.hypot(y,ri)-y/Math.hypot(y,r))}),dn=p<=0?0:trap((y,r)=>{const c=Math.min(r,Math.max((Lh-(HB-y))/mh,0));return 2*Math.PI*(1-y/Math.hypot(y,c))});a.push(up-dn)}return a}
export const rhoB=()=>DEM.phi*DEM.rhoG;
export function gNeck(H,i){if(!PULL)PULL=pull();const ge=P.g*G*ME/(REm+H/2)**2;return ge-G*rhoB()*H*PULL[i]}
/* run time of a glass of height H, with the clock t(p) */
export function runTime(H){const V=KV()*H**3,bo=cohesion(P.d,P.hum);let t=0;const tt=[0];let prev=null;for(let i=0;i<NPG;i++){const g=gNeck(H,i);if(g<=0)return{T:Infinity,tt};const q=flow(P.D,P.d,g)*stick(bo*g0/g*(DEM.D0/DEM.d0)/(P.D/P.d));if(q<=0)return{T:Infinity,tt};const s=1/Math.sqrt(q);if(prev){/* q is close to linear in p: integrate 1/q through 1/sqrt */t+=V/(NPG-1)*prev*s;tt.push(t)}prev=s}return{T:t,tt:tt.map(x=>x/t)}}
let lim=null;export function limit(){if(lim&&lim.key==key())return lim;let a=1e6,b=1e8;for(let i=0;i<60;i++){const q=Math.sqrt(a*b);isFinite(runTime(q).T)?a=q:b=q}lim={H:a,T:runTime(a*.9999).T,key:key()};return lim}
const key=()=>[P.d,P.D,P.g,P.hum,P.fill].join();
export const mass=H=>KV()*H**3*rhoB();
/* height for a run of T seconds. beyond: the thought experiment, neck held at 1 g and the sand's own pull switched off */
export function height(T){if(!P.same){const b=.03,q=DEM.C*Math.sqrt(P.g*g0)*Math.pow(b,2.5);return{H:(T*q/KV())**2,real:false,neck:b*(T*q/KV())**2}}
 const q0=flow(P.D,P.d,P.g*g0)*stick(cohesion(P.d,P.hum)/P.g*(DEM.D0/DEM.d0)/(P.D/P.d)),ideal=Math.cbrt((q0||flow(P.D,P.d,P.g*g0))*T/KV()),L=limit();
 if(T<1e10*YR)return{H:ideal,real:true};if(T>=L.T)return{H:ideal,real:false};
 let a=ideal*.3,b=Math.min(ideal*1.3,L.H);for(let i=0;i<48;i++){const m=Math.sqrt(a*b);runTime(m).T<T?a=m:b=m}return{H:Math.sqrt(a*b),real:true}}
/* sand pressure in the upper bulb: slices held up by wall friction (Janssen), per metre of glass height */
let JP=null;export function wall(){if(JP)return JP;const mu=.4,K=.5,V=KV(),L=levels(V,0,1e-3,1e-3)[0],n=3000,dz=(L-1e-3)/n;let s=0,mx=0,at=0;for(let i=0;i<n;i++){const y=L-i*dz,r=Math.max(r0(y)[0],1e-4);s=Math.max(s+(rhoB()*g0-2*mu*K*s/r)*dz,0);if(s>mx){mx=s;at=y}}JP={v:mx,h:mx*K,at,hyd:rhoB()*g0*L};return JP}
export const LIM={glass:1e7,wallRatio:.04,crush:3e7,crust:2.5e8};
/* the four ways it can fail, each as load / limit */
export function strain(H){const w=wall(),g=P.g*G*ME/(REm+H/4)**2/g0,p=w.h*H*g,mxR=RB*H,hoop=p/LIM.wallRatio,V=KV(),A=Math.PI*.22**2;const base=mass(H)*1.25*g0*P.g/(1+H/REm)**2/(A*H*H);
 return{glass:hoop/LIM.glass,grain:w.v*H*g/LIM.crush,ground:base/LIM.crust,pull:G*rhoB()*H*(PULL||(PULL=pull()))[0]/(P.g*G*ME/(REm+H/2)**2),pressure:p,wallNeeded:p>=LIM.glass?Infinity:p/LIM.glass*mxR}}
export const fallSpeed=H=>{const a=REm+H/2,b=REm+H*.16;return Math.sqrt(2*G*ME*P.g*(1/b-1/a))};
