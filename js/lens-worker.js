// Runs the grain model at the neck. Units: grain diameter, grain weight, sqrt(d/g).
let live=false,e,mem,N=0,timer=0,steps=40,busy=false,env={g:1,c:.33,r:.005},jam=0,wait=16;
onmessage=async m=>{const q=m.data;try{
 if(q.t=='init'){const r=await fetch(q.url),b=await r.arrayBuffer(),{instance}=await WebAssembly.instantiate(b,{});e=instance.exports;e.setup(q.n||1150,q.seed||.37);let k=0;const go=()=>{e.settle(300);k+=300;if(k<2700)setTimeout(go,0);else{N=e.count();e.open();apply();let j=0;const pour=()=>{for(let i=0;i<20;i++)e.run(40);j+=20;send(0,0);if(j<260)setTimeout(pour,0);else{live=true;postMessage({t:'ready',n:N,dt:e.dt()})}};pour()}};go()}
 else if(q.t=='env'){env=q.env;apply()}
 else if(q.t=='step'){if(!live)return;const a=performance.now();let c=0;const k=Math.max(1,Math.round(q.steps/40));for(let i=0;i<k;i++)c+=e.run(40);send(c,performance.now()-a,k*40)}
 else if(q.t=='jolt')e&&e.jolt(q.v||3)}catch(x){postMessage({t:'fail',m:String(x)})}};
function apply(){if(e)e.env(env.g,env.c,env.r)}
function send(c,ms,s){const f=new Float32Array(e.memory.buffer,e.ptr(),N*8).slice();postMessage({t:'f',f,c,ms,s:s||0},[f.buffer])}
