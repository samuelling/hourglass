// Shape of the glass and the free surface of the sand inside it. Lengths in units of the total height.
export const HB=.465,RB=.205,PLATE=.035;
const ty=[0,.1,.2,.35,.5,.62,.71,.80,.89,.95,.985,1],tr=[0,.17,.352,.628,.853,.962,1,.985,.905,.775,.63,.50];
function pchip(x,y){const n=x.length,h=[],d=[],m=[];for(let i=0;i<n-1;i++){h.push(x[i+1]-x[i]);d.push((y[i+1]-y[i])/h[i])}
 for(let i=1;i<n-1;i++){if(d[i-1]*d[i]<=0)m[i]=0;else{const a=2*h[i]+h[i-1],b=h[i]+2*h[i-1];m[i]=(a+b)/(a/d[i-1]+b/d[i])}}
 const end=(h0,h1,d0,d1)=>{let v=((2*h0+h1)*d0-h0*d1)/(h0+h1);if(v*d0<=0)v=0;else if(d0*d1<=0&&Math.abs(v)>3*Math.abs(d0))v=3*d0;return v};
 m[0]=end(h[0],h[1],d[0],d[1]);m[n-1]=end(h[n-2],h[n-3],d[n-2],d[n-3]);
 return q=>{let i=0;while(i<n-2&&q>x[i+1])i++;const t=(q-x[i])/h[i],t2=t*t,t3=t2*t;return[(2*t3-3*t2+1)*y[i]+(t3-2*t2+t)*h[i]*m[i]+(-2*t3+3*t2)*y[i+1]+(t3-t2)*h[i]*m[i+1],((6*t2-6*t)*(y[i]-y[i+1])/h[i])+(3*t2-4*t+1)*m[i]+(3*t2-2*t)*m[i+1]]}}
const P=pchip(ty,tr);
export const r0=y=>{const[a,b]=P(Math.min(Math.abs(y)/HB,1));return[Math.max(a,0)*RB,b*RB/HB]};
export const NP=512;export const TAB=new Float32Array(NP*2);for(let i=0;i<NP;i++){const q=r0(HB*i/(NP-1));TAB[i*2]=q[0];TAB[i*2+1]=q[1]}
const M=400,ys=[],rs=[];for(let i=0;i<=M;i++){ys.push(HB*i/M);rs.push(r0(HB*i/M)[0])}
const trap=f=>{let s=0;for(let i=0;i<=M;i++)s+=f(ys[i],rs[i])*(i==0||i==M?.5:1);return s*HB/M};
export const VBULB=trap((y,r)=>Math.PI*r*r);
const bis=(f,v,a,b)=>{for(let i=0;i<34;i++){const q=(a+b)/2;f(q)<v?a=q:b=q}return(a+b)/2};
// volume of sand below a surface at height L on the axis rising outward with slope m (upper bulb, y up from the neck)
const vTop=(L,m)=>trap((y,r)=>{if(y<=L)return Math.PI*r*r;if(m<=1e-4)return 0;const c=(y-L)/m;return c>=r?0:Math.PI*(r*r-c*c)});
const vHeap=(L,m)=>trap((y,r)=>{const z=HB-y;if(z>=L)return 0;if(m<=1e-4)return Math.PI*r*r;const c=Math.min(r,(L-z)/m);return Math.PI*c*c});
export function levels(vt,vb,mt,mb){return[bis(L=>vTop(L,mt),vt,-RB*mt-.02,HB),bis(L=>vHeap(L,mb),vb,0,HB+RB*mb+.02)]}
// tilted flat surface: up vector n makes angle a with the axis; returns L with dot(p,n)<L full of sand
const seg=(r,x)=>{if(x<=-r)return 0;if(x>=r)return Math.PI*r*r;return r*r*(Math.PI-Math.acos(x/r))+x*Math.sqrt(r*r-x*x)};
export function tilted(v,sign,ca,sa){sa=Math.max(Math.abs(sa),1e-3);return bis(L=>trap((y,r)=>seg(r,(L-sign*y*ca)/sa)),v,-.6,.6)}
