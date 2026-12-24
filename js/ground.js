// CPU twin of the dune shader, so objects stand on the sand and the camera never sinks into it.
const F=Math.fround,imul=Math.imul;
const hu=(x,y,s)=>{let h=(imul(x,0x8da6b343)^imul(y,0xd8163841)^imul(s,0xcb1ab31f))>>>0;h^=h>>>13;h=imul(h,0x5bd1e995)>>>0;h^=h>>>15;return h>>>0};
const h1=(x,y,s)=>(hu(x,y,s)&0xffffff)/16777216;
function noise(x,y,s){const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*f*(f*(f*6-15)+10),v=g*g*g*(g*(g*6-15)+10),a=h1(i,j,s),b=h1(i+1,j,s),c=h1(i,j+1,s),d=h1(i+1,j+1,s);return-1+2*(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)}
const ss=(a,b,x)=>{x=Math.min(Math.max((x-a)/(b-a),0),1);return x*x*(3-2*x)};
function dune(px,py,l,A,wx,wy,s,foot){const x=px/l,y=py/l,a=noise(x*.43+3.7,y*.43+3.7,s),b=noise(x*.16-8.1,y*.16-8.1,s+7),c=noise(x*.29+5.3,y*.29-2.2,s+13),ph=x*wx+y*wy+.75*a+1.5*b,f=ph-Math.floor(ph),k=.72,e=Math.min(Math.max(foot/l*1.6,.012),.16),u=Math.min(f/k,1),q=Math.max(f-k,0)/(1-k),v=(f<k?u*u*(1.55-.55*u):(1-q)*(1-q))-e*.9*Math.exp(-2*((f-k)/e)**2);return A*(.30+.70*ss(-.75,.75,c))*v}
export const flat=(r,l)=>ss(.34,.95+.30*l,r);
/* height in units at (x,z) units, for bands [{x:length,y:height,z:seed,w:weight}] */
export function height(x,z,H,bands,wind,skip=0){const r=Math.hypot(x,z),foot=r*H*.012;let h=0;for(let k=0;k<bands.length;k++){const b=bands[k];if(b.w<=0||b.x<skip)continue;const fade=b.w*(1-ss(.16,.45,foot/b.x));if(fade<=.001)continue;const c=k*.37,co=Math.cos(c),si=Math.sin(c),wx=co*wind.x+si*wind.y,wy=-si*wind.x+co*wind.y;h+=dune(x*H,z*H,b.x,b.y*fade,wx,wy,b.z,foot)*flat(r,b.x/H)}
 const R=6371000/H;return h/H-r*r/(2*R)}
