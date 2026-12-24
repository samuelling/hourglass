// The same single-scattering sky on the CPU, used to light surfaces with the sky they stand under.
const RE=6371,bR=[5.802e-3,13.558e-3,33.1e-3],bMs=3.996e-3,bMe=4.44e-3,MW=[1,1.08,1.25],OZ=[.0195,.0564,.0026];
const chap=(X,h,c)=>{const q=Math.sqrt(X+h);if(c>=0)return q/(q*c+1)*Math.exp(-h);const x0=Math.sqrt(Math.max(1-c*c,0))*(X+h),c0=Math.sqrt(x0);return Math.max(2*c0*Math.exp(Math.min(X-x0,60))-q/(1-q*c)*Math.exp(-h),0)};
export function sunT(h,mu,dust){h=Math.max(h,0);const oR=8*chap(RE/8,h/8,mu),oM=1.2*chap(RE/1.2,h/1.2,mu),oz=Math.exp(-Math.max(h-30,0)/8)/(Math.max(mu,-.05)+.13);return[0,1,2].map(i=>Math.exp(-Math.min(bR[i]*oR+MW[i]*dust*bMe*oM+OZ[i]*oz,80)))}
export function sky(alt,up,d,sun,dust,ms){const mu=d[0]*up[0]+d[1]*up[1]+d[2]*up[2],nu=d[0]*sun[0]+d[1]*sun[1]+d[2]*sun[2],mus=up[0]*sun[0]+up[1]*sun[1]+up[2]*sun[2],r0=RE+alt,b=r0*mu,D=b*b-(r0-RE-100)*(r0+RE+100),L=[0,0,0];
 if(D<0)return L;const s=Math.sqrt(D);let t0=Math.max(-b-s,0),t1=-b+s;const Dg=b*b-(r0-RE)*(r0+RE);if(mu<0&&Dg>0){const tg=-b-Math.sqrt(Dg);if(tg>0)t1=Math.min(t1,tg)}if(t1<=t0)return L;
 const pR=.0596831*(1+nu*nu),g=.78,g2=g*g;let pM=.119366*(1-g2)*(1+nu*nu)/((2+g2)*Math.pow(Math.max(1+g2-2*g*nu,1e-4),1.5));pM=pM*.75+.0796*.25;
 let oR=0,oM=0,prev=t0;const N=14,ins=t0>0?0:1;for(let i=0;i<N;i++){let u=(i+1)/N;u=u+(u*u-u)*ins*.85;const t2=t0+(t1-t0)*u,dt=t2-prev,t=prev+.5*dt;prev=t2;const r2=r0*r0+2*t*b+t*t,h=Math.max(Math.sqrt(r2)-RE,0),mS=(r0*mus+t*nu)/(RE+h),eR=Math.exp(-h/8)*dt,eM=Math.exp(-h/1.2)*dt*dust,S=sunT(h,mS,dust);let q=Math.min(Math.max((mS+.12)/.37,0),1);q=q*q*(3-2*q);
  for(let k=0;k<3;k++){const T=Math.exp(-(bR[k]*(oR+.5*eR)+bMe*(oM+.5*eM)));L[k]+=T*(S[k]*(bR[k]*eR*pR+bMs*eM*pM)+ms[k]*q*(bR[k]*eR+bMs*eM))}oR+=eR;oM+=eM}
 return L}
const DIRS=[];for(let i=0;i<40;i++){const y=1-2*(i+.5)/40,r=Math.sqrt(1-y*y),a=i*2.399963;DIRS.push([r*Math.cos(a),y,r*Math.sin(a)])}
// irradiance/pi as a constant plus a linear term, ground bounce included
export function skySH(alt,up,sun,E,dust,ms,ground,sunOnGround){const c=[0,0,0],l=[[0,0,0],[0,0,0],[0,0,0]];
 for(const d of DIRS){const dn=d[1]<0;let v;if(dn&&ground){v=[0,1,2].map(k=>ground[k]*sunOnGround[k])}else v=sky(alt,up,d,sun,dust,ms).map((x,k)=>x*E[k]);for(let k=0;k<3;k++){c[k]+=v[k];for(let a=0;a<3;a++)l[a][k]+=v[k]*d[a]}}
 const n=DIRS.length;return{c:c.map(x=>x/n),l:l.map(q=>q.map(x=>2*x/n))}}
