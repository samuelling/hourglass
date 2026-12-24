import*as V from'./view.js';import*as K from'./things.js';import*as S from'./space.js';import*as A from'./stage.js';import*as F from'./phys.js';import*as ST from'./stops.js';import{verdict,sheet}from'./hold.js';import{Lens}from'./lens.js';import*as GR from'./grains.js';
const su=t=>t.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'<sup>'+[...m].map(c=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('')+'</sup>'); // the fonts have no matching raised digits
const $=i=>document.getElementById(i),cl=(x,a,b)=>x<a?a:x>b?b:x,ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,STOPS=ST.solve(),N=STOPS.length,st=A.st,store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const canvas=$('c'),ruler=$('ruler'),SAVE='hourglass-run';
/* ---------------- start the renderer ---------------- */
let ok=true;try{V.init(canvas)}catch(e){ok=false;$('fail').hidden=false;$('fail').textContent='This page draws in 3D with WebGL, and this browser did not start it. Try another browser, or turn on hardware acceleration.'}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('fail').hidden=false;$('fail').textContent='The 3D view stopped. Reload the page to start it again.'});
/* ---------------- where we are on the ruler ---------------- */
let W=92,ut=4,u=4,idx=-1,H=3.5,T=F.YR,busyUntil=0,intro=null;const lH=STOPS.map(s=>Math.log(s.H)),lT=STOPS.map(s=>Math.log(s.inf?1e112*F.YR:s.t));
const at=(a,x)=>{const i=cl(Math.floor(x),0,N-2),f=cl(x-i,0,1);return a[i]+(a[i+1]-a[i])*f};
STOPS.forEach((s,i)=>{const d=document.createElement('div');d.innerHTML=su(s.k);if(!s.real)d.className='t';d.dataset.i=i;ruler.append(d)});const ticks=[...ruler.children];ruler.setAttribute('aria-valuemax',N);
const go=(i,smooth=true)=>{i=cl(Math.round(i),0,N-1);intro=null;ruler.scrollTo({left:i*W,behavior:smooth&&!calm?'smooth':'auto'})};
ruler.addEventListener('scroll',()=>{if(!intro){ut=cl(ruler.scrollLeft/W,0,N-1);busy(500)}},{passive:true});
const busy=ms=>busyUntil=Math.max(busyUntil,performance.now()+ms);
{let x0=0,s0=0,down=false,moved=0,tm=0;const free=()=>{ruler.style.scrollSnapType='none'},snap=()=>{const l=Math.round(ruler.scrollLeft/W)*W;ruler.scrollTo({left:l,behavior:calm?'auto':'smooth'});clearTimeout(tm);tm=setTimeout(()=>ruler.style.scrollSnapType='',420)};
 ruler.addEventListener('pointerdown',e=>{intro=null;moved=0;if(e.pointerType!='mouse')return;down=true;x0=e.clientX;s0=ruler.scrollLeft;free();clearTimeout(tm)});
 addEventListener('pointermove',e=>{if(!down)return;moved=Math.max(moved,Math.abs(e.clientX-x0));ruler.scrollLeft=s0-(e.clientX-x0)});
 addEventListener('pointerup',()=>{if(!down)return;down=false;if(moved>4)snap();else ruler.style.scrollSnapType=''});
 ruler.addEventListener('click',e=>{const d=e.target.closest('[data-i]');if(d&&moved<=4)go(+d.dataset.i)});
 const wheel=e=>{if(e.ctrlKey)return;e.preventDefault();intro=null;free();ruler.scrollLeft+=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode?18:.55);clearTimeout(tm);tm=setTimeout(snap,150)};
 ruler.addEventListener('wheel',wheel,{passive:false});canvas.addEventListener('wheel',wheel,{passive:false});
 addEventListener('keydown',e=>{if($('sheet').open||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;const k={ArrowRight:1,ArrowLeft:-1,PageUp:5,PageDown:-5}[e.key];if(k){e.preventDefault();go(Math.round(ut)+k)}else if(e.key=='Home'){e.preventDefault();go(0)}else if(e.key=='End'){e.preventDefault();go(N-1)}else if(e.key==' '&&!/BUTTON|A/.test(document.activeElement.tagName)){e.preventDefault();flip()}})}
/* ---------------- the run ---------------- */
const one=()=>u<.12&&GR.S.ready;let asked=false;
const run={tau:.16,mode:'lapse',on:!calm,fl:0,front:1,tail:0,since:.2,jam:false};
let tab=null,tabH=0;const table=()=>{if(tabH!=H){tabH=H;const r=H>5e4&&H<2.3e7?F.runTime(Math.min(H,F.limit().H*.9998)):null;tab=r&&isFinite(r.T)?r.tt:null}return tab};
const pOf=t=>{const a=table();if(!a)return t;let i=0,n=a.length-1;while(i<n-1&&a[i+1]<t)i++;return cl((i+(t-a[i])/Math.max(a[i+1]-a[i],1e-9))/n,0,1)},tOf=p=>{const a=table();if(!a)return p;const x=p*(a.length-1),i=Math.min(Math.floor(x),a.length-2);return a[i]+(a[i+1]-a[i])*(x-i)};
const dur=()=>run.mode=='real'?Math.max(T,1):T<2?14:T<70?26:42;
const wall=()=>run.mode=='real'&&T>30&&T<1e30,saved=()=>{const s=store.get(SAVE);return s&&STOPS[idx]&&s.id==STOPS[idx].id&&(Date.now()-s.start)/1000<STOPS[idx].t?s:null};
const keep=()=>{if(!wall())return;run.start=Date.now()-run.tau*T*1000;if(T>90)store.set(SAVE,{id:STOPS[idx].id,start:run.start})};
const settle=()=>{if(run.mode!='real')return;const s=saved();run.start=s?s.start:Date.now()-run.tau*T*1000;if(s)run.since=1};   // on arriving at another size
function flip(){if(run.fl>0||forever>.5)return;if(one()&&run.tau<1){run.rush=true;run.on=true;busy(900);$('flip').blur();return}run.fl=1e-6;busy(3200);$('flip').blur()}
function landed(){const p=pOf(run.tau);run.tau=tOf(1-p);run.since=0;run.front=0;run.tail=0;run.on=true;run.fl=0;keep()}
$('flip').onclick=flip;
$('speed').onclick=()=>{run.mode=run.mode=='real'?'lapse':'real';run.on=true;if(run.mode=='real'&&forever<.01&&run.fl==0){const s=saved();if(s){run.start=s.start;run.since=1;still(s)}else{if(run.tau<1)run.rush=true;else run.fl=1e-6;busy(3600)}}else run.rush=false;ui(true)};
const hy=n=>n.replace(/\s([a-z]+?)s?$/,'-$1');
const still=s=>{const k=STOPS.find(q=>q.id==s.id);put($('cap'),`Your ${hy(k.n)} glass is still running. You turned it over on ${new Date(s.start).toLocaleDateString([],{day:'numeric',month:'long',year:'numeric'})}.`);capHold=performance.now()+9000};let capHold=0;
/* ---------------- looking around ---------------- */
const view={az:0,el:0,vaz:0,vel:0,zoom:1,drag:false};
{const P=new Map();let pinch=0,z0=1;const two=()=>{const[a,b]=[...P.values()];return Math.hypot(a.x-b.x,a.y-b.y)};
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);P.set(e.pointerId,{x:e.clientX,y:e.clientY});view.drag=true;view.vaz=view.vel=0;if(P.size==2){pinch=two();z0=view.zoom}});
 canvas.addEventListener('pointermove',e=>{const p=P.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;busy(200);if(P.size==1){const k=3.2/Math.min(innerWidth,innerHeight);view.az-=dx*k;view.el+=dy*k*.6;view.vaz=-dx*k;view.vel=dy*k*.6}else if(P.size==2&&pinch>0)view.zoom=cl(z0*pinch/two(),.55,1.9)});
 const up=e=>{P.delete(e.pointerId);if(!P.size)view.drag=false};canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
 let last=0;canvas.addEventListener('pointerup',e=>{const n=performance.now();if(n-last<320&&Math.abs(view.vaz)<.004){view.back=1}last=n})}
/* ---------------- words ---------------- */
let forever=0,shown='';
const nb=t=>t.replace(/(\d|tenth|hundred|thousand|million|billion|trillion) (mm|cm|m|km|kg|g|tonnes?|years?|days?|grains|light-years?|Suns|Earths|Moons|MPa|GPa|kPa|Pa|times|in)(?![a-z])/g,'$1\u00a0$2');
const put=(el,t)=>{t=nb(t);if(el._t!==t){el._t=t;const h=su(t);if(h===t)el.textContent=t;else el.innerHTML=h}};
function ui(force){const i=Math.round(u),near=Math.abs(u-i)<.06,s=STOPS[i];
 if(i!=idx||force){const mv=idx!=i;idx=i;ticks.forEach((d,k)=>d.classList.toggle('on',k==i));if(mv||performance.now()>capHold)put($('cap'),s.c);if(mv){T=s.inf?1e112*F.YR:s.t;settle()}document.body.classList.toggle('t',!s.real&&!s.inf);const v=verdict(s);$('hold').dataset.t=v.tone;put($('hold').lastElementChild,v.label);$('hold').hidden=false;ruler.setAttribute('aria-valuenow',i+1);ruler.setAttribute('aria-valuetext',s.n);
  $('flip').disabled=!!s.inf;$('flip').style.opacity=s.inf?.45:1;layout()}
 const title=near?s.n:u>N-2+.5?'Forever':ST.time(T);put($('title'),title);{const n=Math.max(16,title.length),q=innerWidth<800?`min(${(12.5*16/n).toFixed(2)}vw,74px)`:'';if($('title').style.fontSize!=q)$('title').style.fontSize=q}
 put($('stats'),s.inf&&u>N-1.5?'It never runs out':ST.len(near?s.H:H)+' tall'+(F.mass(H)<1.5e53?(m=>m.includes('%')?', sand weighing '+m:', '+m+' of sand')(ST.mass(F.mass(near?s.H:H))):''));
 const real=run.mode=='real',b=$('speed');b.setAttribute('aria-pressed',real);put(b.lastElementChild,real?'Real time':T<2?'Slowed':'Sped up');
 const pr=$('prog');pr.style.visibility=forever>.5?'hidden':'visible';if(forever<=.5){const el=run.tau*T;put($('gone'),run.jam?'Jammed':run.rush?'Emptying':run.fl>0?'Turning':run.tau>=1?'Run out':(el<.95&&T>50?'Just started':ST.time(el)+' in'));$('track').firstChild.style.transform=`scaleX(${cl(run.tau,0,1).toFixed(4)})`;
  put($('left'),run.tau>=1?'':real?(T>90?'ends '+ending():ST.time(Math.max(T-el,0))+' left'):T<2?'14× slower':ST.sig(T/dur(),2).length<9?ST.sig(T/dur(),2)+'× faster':ST.p10(Math.round(Math.log10(T/dur())))+'× faster')}
}
function ending(){const left=(1-run.tau)*T;if(left<8.64e7*365*200/1000&&left<8.6e12){const d=new Date(Date.now()+left*1000);if(left<86400*1.5)return d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});if(d.getFullYear()<10000)return left<F.YR*3?d.toLocaleDateString([],{day:'numeric',month:'short',year:'numeric'}):'in '+d.getFullYear()}return'in '+ST.time(left)}
/* ---------------- sheets ---------------- */
const dlg=$('sheet');function open(title,html){$('sh').textContent=title;$('sb').innerHTML=html;dlg.showModal();dlg.scrollTop=0}
dlg.addEventListener('click',e=>{if(e.target==dlg||e.target.closest('.x'))dlg.close()});
$('about').onclick=()=>open('How this works',$('notes').innerHTML);
$('hold').onclick=()=>{const s=STOPS[idx],r=sheet(s);let h=r.head?`<p>${r.head}</p>`:'';for(const q of r.rows){let m='';if(q.x!=null){const x=Math.max(q.x,1e-9),w=cl((Math.log10(x)+4)/6,.02,1)*100,c=x>1?'var(--bad)':x>.25?'var(--warn)':'var(--ok)';const pc=x>=1?(x<10?ST.sig(x,2)+'× too much':ST.sig(x,2)+'× too much'):x<.0001?'far below its limit':ST.sig(x*100,2)+'% of its limit';m=`<em>${pc}</em>`;h+=`<div class="chk"><h3>${q.name}${m}</h3><div class="m"><i style="width:${w.toFixed(1)}%;background:${c}"></i></div><p>${q.txt}</p></div>`}else h+=`<div class="chk"><h3>${q.name}</h3><p>${q.txt}</p></div>`}h=su(nb(h));open(s.inf?'Forever':s.real?'Would it hold?':'Thought experiment',h)};
/* ---------------- the neck ---------------- */
let lens=null;const lbox=$('lens'),hum=$('hum');
function lensEnv(){if(!lens)return;const h=+hum.value,g=STOPS[idx].real?Math.max(F.gNeck(STOPS[idx].H,Math.round(pOf(cl(run.tau,0,1))*(F.NPG-1))),.05)/F.g0:1,c=F.cohesion(F.P.d,h);put($('humo'),h+'%');lens.env(g,c,c<1?.005:h>80?.03:.012,ss(35,95,h));lens.g0=g}
$('neck').onclick=()=>{const o=lbox.hidden;lbox.hidden=!o;$('neck').setAttribute('aria-expanded',o);if(o){if(!lens)lens=new Lens($('lc'),'');try{lens.start();lens.size()}catch(e){lens.state='fail'}lensEnv()}else shut()};
const shut=()=>{lbox.hidden=true;$('neck').setAttribute('aria-expanded',false);if(lens)lens.stop();hum.value=5;put($('humo'),'5%');run.jam=false};lbox.querySelector('.x').onclick=shut;hum.oninput=lensEnv;$('tap').onclick=()=>lens&&lens.jolt();
let lt=0;function lensWords(now){if(now-lt<260||!lens)return;lt=now;const m=$('lmsg');if(lens.state=='fail'){put(m,'The live view did not start in this browser.');return}if(lens.state!='run'){put(m,'Pouring the grains');return}put(m,'');const jam=lens.quiet>7;run.jam=jam&&+hum.value>5;const g=lens.g0,h=+hum.value;
 put($('lr'),jam?(h>5?'Damp grains stick to each other. The neck has jammed.':g<.6?'Gravity here is so weak that the grains stick and jam.':'A plug of grains has jammed the neck. Tap the glass.'):!(lens.rate>0)?'Counting the grains':`${ST.sig(lens.rate*298.6,2)} grains a second. Shown ${ST.sig(lens.slowA||80,1)} times slower${g<.97?`, in ${ST.sig(g*100,2)}% of normal gravity`:''}.`)}
/* ---------------- labels ---------------- */
const pool=new Map(),lw=$('labels');function drawLabels(w,h,dt){const seen=new Set(),rects=[],L=A.labels.slice().sort((a,b)=>b.a-a.a),top=hdr.b+4,bot=mainTop-6;for(const l of L){let d=pool.get(l.id);if(!d){const e=document.createElement('div');e.append(l.name);if(l.size){const q=document.createElement('span');q.textContent=l.size;e.append(q)}e.style.opacity=0;lw.append(e);d={e,a:0,w:e.offsetWidth,h:e.offsetHeight};pool.set(l.id,d)}seen.add(l.id);
  const[x,y,v]=A.screen(l,w,h);let tx=cl(x,d.w/2+8,w-d.w/2-8),ty=y-d.h-7;let a=v&&x>-20&&x<w+20&&l.a>.12?Math.min(1,l.a*1.6):0;if(ty<top){if(ty>top-70&&!hdr.side)ty=top;else if(!hdr.side||tx-d.w/2<hdr.r)a=0}if(ty+d.h>bot)a=0;const r=[tx-d.w/2-4,ty-2,tx+d.w/2+4,ty+d.h+2];if(a>0){if(rects.some(q=>q[0]<r[2]&&q[2]>r[0]&&q[1]<r[3]&&q[3]>r[1]))a=0;else rects.push(r)}
  d.a+=(a-d.a)*Math.min(1,dt*9);d.e.style.opacity=d.a.toFixed(3);d.e.style.transform=`translate(${(tx-d.w/2).toFixed(1)}px,${ty.toFixed(1)}px)`}
 for(const[k,d]of pool)if(!seen.has(k)){d.a*=Math.max(0,1-dt*9);d.e.style.opacity=d.a<.01?0:d.a.toFixed(3)}}
/* ---------------- size and quality ---------------- */
const phone=Math.min(screen.width,screen.height)<760||/Mobi|Android/.test(navigator.userAgent),dprMax=Math.min(devicePixelRatio||1,2);let pr=Math.min(dprMax,phone?1.35:1.5),w=0,h=0,hdr={b:170,side:false,r:0},mainTop=600,off=0,offT=0;S.budget.web=phone?4.2e5:1.1e6;
function layout(){const a=document.querySelector('header').getBoundingClientRect(),b=document.querySelector('main').getBoundingClientRect(),c=$('cap').getBoundingClientRect();hdr={b:a.bottom,side:innerWidth>=800||innerHeight<520,r:a.right+10};mainTop=c.height>4?c.bottom-$('cap').scrollHeight:b.top;mainTop=Math.min(mainTop,b.top+(c.height>4?30:0));const t0=hdr.side?18:hdr.b-14;offT=.5-((t0+b.top)/2)/innerHeight;st.fit=cl(.57*innerHeight/Math.max(b.top-t0,60),0,1.5)}
function size(){w=innerWidth;h=innerHeight;if(ok)V.resize(w,h,pr);A.setDpr(pr);W=ticks[0].getBoundingClientRect().width||92;ruler.scrollLeft=ut*W;layout();off=offT;if(lens&&!lbox.hidden)lens.size();busy(600)}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(size,80)});
const slow={a:16,n:0,t:0};function quality(d,now){if(d>120)return;slow.a=slow.a*.93+d*.07;if(++slow.n<40||now-slow.t<1500)return;let q=pr;if(slow.a>25)q=Math.max(pr*.8,phone?.7:.6);else if(slow.a<14.5&&pr<dprMax&&slow.n>120)q=Math.min(pr*1.18,dprMax);if(Math.abs(q-pr)>.04){pr=q;V.resize(w,h,pr);A.setDpr(pr);slow.t=now;slow.n=0;slow.a=18}}
/* ---------------- the loop ---------------- */
let popT=1e9,last=0,acc=0,oldH=0,envLeft=0,time=0,loaded=false,lastUi=0,frames=0;
function tick(now){requestAnimationFrame(tick);if(document.hidden){last=now;return}const act=now<busyUntil||run.fl>0||view.drag||intro||Math.abs(ut-u)>.002,d=now-last;if(lens&&!lbox.hidden){lens.frame(now);lensWords(now)}if(!act&&d<(lbox.hidden?30:62))return;last=now;const dt=Math.min(d/1000,.06);if(act&&d<200)quality(d,now);time+=dt;
 if(intro){intro.t+=dt;const q=cl(intro.t/intro.d,0,1),e=q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2;ut=u=mix(intro.a,intro.b,e);ruler.scrollLeft=ut*W;if(q>=1){intro=null;ruler.style.scrollSnapType=''}}
 u+=(ut-u)*(1-Math.exp(-dt*13));if(Math.abs(ut-u)<.0006)u=ut;H=Math.exp(at(lH,u));T=Math.exp(at(lT,u));forever=ss(N-1.75,N-1.02,u);
 /* sand */
 if(run.fl>0){run.fl=Math.min(1,run.fl+dt/(calm?.7:2.2));if(run.fl>=1)landed()}
 else if(run.rush){run.tau=Math.min(1,run.tau+dt/.5);if(run.tau>=1){run.rush=false;run.tail=2;run.fl=1e-6;busy(3000)}}
 else if(run.on&&run.tau<1&&forever<.02&&!run.jam){const a=pOf(run.tau);if(wall()&&run.start)run.tau=cl((Date.now()-run.start)/1000/T,0,1);else run.tau=Math.min(1,run.tau+dt/dur());run.since+=Math.max(pOf(run.tau)-a,0);run.front+=dt/.6;if(run.tau>=1)run.tail=1e-6}
 else if(run.tau>=1)run.tail+=dt/.5;
 const p=pOf(cl(run.tau,0,1)),e=run.fl,ez=one()?e*e*(3-2*e):e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;st.vt=1-p;st.vb=p;st.since=run.since+(calm?.2:0);st.th=ez*Math.PI*.99999+forever*Math.PI/2;if(forever>0){st.vt=mix(1-p,.5,forever);st.vb=1-st.vt}
 st.lift=run.fl>0?.44*Math.pow(Math.sin(Math.PI*ez),.8):0;if(one()&&GR.S.live){st.vt=cl(GR.S.up,0,1);st.vb=1-st.vt}st.streamLen=.95*Math.min(run.front,1.2)**2;st.streamTop=run.tau>=1?-.5*run.tail*run.tail:0;st.streamOn=(run.on||p>0)&&run.fl==0&&forever==0&&!run.jam&&run.tail<1.1&&(run.tau<1||run.tail>0)&&run.tau>0?1:0;st.forever=forever;
 /* camera */
 if(!view.drag){view.az+=view.vaz*dt*60*.9;view.el+=view.vel*dt*60*.9;const k=Math.exp(-dt*4.2);view.vaz*=k;view.vel*=k;if(view.back){view.az*=Math.exp(-dt*6);view.el*=Math.exp(-dt*6);view.zoom+=(1-view.zoom)*(1-Math.exp(-dt*6));if(Math.abs(view.az)+Math.abs(view.el)<.004)view.back=0}}else view.back=0;view.el=cl(view.el,-.02,1.25);view.az=((view.az+Math.PI*3)%(Math.PI*2))-Math.PI;off+=(offT-off)*(1-Math.exp(-dt*6));
 st.H=H;st.az=view.az+(calm?0:.045*Math.sin(time*.13));st.el=view.el+(calm?0:.008*Math.sin(time*.17));st.zoom=view.zoom;
 if(H>2e3)S.initEarth(V.terrain);if(H>3e3&&!S.ready.solar){S.initSolar();warm()}if(H>1e9&&!S.ready.deep){S.initDeep();warm()}
 if(u<1.6&&!asked&&!intro){asked=true;GR.load(new URL('../assets/run.bin',import.meta.url).href).then(()=>busy(800)).catch(e=>console.error(e))}
 st.pop=loaded?ss(0,.9,time-popT):0;if(loaded&&time-popT<1.1)oldH=0;
 if(ok){A.update(time,w/h,off);A.tint();const g1=GR.S.live=GR.show(one(),run.fl,cl(run.tau,0,1),h*pr);V.setBg(g1?1:.5);const ch=Math.abs(H/oldH-1)>1e-5||run.fl>0;if(ch||frames<4||loaded==1){envLeft=14;if(loaded==1){loaded=2;popT=time}}if(ch||frames<4||loaded==2||K.things.whale&&K.things.whale.visible){V.renderShadow(C0,3);if(loaded==2)loaded=3}
  if(frames<2)V.updateEnv(true);else if(envLeft>0){envLeft--;V.updateEnv(false)}oldH=H;V.render(time);frames++;if(frames==2)canvas.classList.add('on');drawLabels(w,h,dt)}
 if(now-lastUi>90||act){lastUi=now;ui()}}
const C0=new V.T.Vector3(0,.5,0);
const warm=()=>{if(V.ren.compileAsync)V.ren.compileAsync(V.scene,V.cam).catch(()=>{});busy(1500)};
/* ---------------- begin ---------------- */
{const id=decodeURIComponent(location.hash.slice(1)),k=STOPS.findIndex(s=>s.id==id),sv=store.get(SAVE),ks=sv?STOPS.findIndex(s=>s.id==sv.id):-1;let s0=4,msg=null;if(k>=0)s0=k;else if(ks>=0){s0=ks;const q=(Date.now()-sv.start)/1000/STOPS[ks].t;run.mode='real';run.on=true;run.since=1;run.tau=cl(q,0,1);msg=()=>{if(q<1)still(sv);else{store.set(SAVE,null);run.tail=2;const e=new Date(sv.start+STOPS[ks].t*1000);put($('cap'),`Your ${hy(STOPS[ks].n)} glass ran out on ${e.toLocaleDateString([],{day:'numeric',month:'long'})} at ${e.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}.`);capHold=performance.now()+20000}}}
 ut=u=s0;H=STOPS[s0].H;T=STOPS[s0].inf?1e112*F.YR:STOPS[s0].t;size();ui(true);
 if(msg)msg();
 if(k<0&&ks<0&&!calm){ruler.style.scrollSnapType='none';u=ut=1;ruler.scrollLeft=W;intro={t:-1.1,d:5.2,a:1,b:4}}
 document.fonts&&document.fonts.ready.then(()=>{layout();ui(true)});if(ok)requestAnimationFrame(tick);
 K.load(new URL('../assets/things.bin',import.meta.url).href).then(()=>{loaded=1;busy(1200);return S.initNear()}).then(()=>{const idle=window.requestIdleCallback||(f=>setTimeout(f,900));idle(()=>{S.initEarth(V.terrain)});setTimeout(()=>idle(()=>{if(!S.ready.solar&&!(navigator.connection&&navigator.connection.saveData)){S.initSolar();warm()}}),7000)}).catch(e=>{console.error(e)})}
window.__hg={GR,run,view,go,STOPS,get u(){return u},get pr(){return pr},V,A,S,lens:()=>lens};
