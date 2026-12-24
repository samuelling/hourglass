// "Would it hold?": the checks behind each size, in words, with the numbers this size gives.
import*as F from'./phys.js';import{len,mass,press,sig,p10}from'./stops.js';
const c2=8.98755e16;
export function verdict(s){if(s.inf)return{tone:'ok',label:'Nothing moves'};if(!s.real)return{tone:'think',label:'Thought experiment'};const g=F.strain(s.H);
 if(s.limit)return{tone:'bad',label:'Could run, could never be built'};
 if(g.ground>1)return{tone:'bad',label:'Would sink into the ground'};if(g.grain>1)return{tone:'bad',label:'Would crush its own sand'};if(g.glass>1)return{tone:'bad',label:'The glass would burst'};if(g.glass>.25)return{tone:'warn',label:'Close to bursting'};return{tone:'ok',label:'Would hold'}}
const bar=(x,name,txt,tone)=>({x,name,txt,tone});
export function sheet(s){const H=s.H,out=[];const M=F.mass(H);
 if(s.inf)return{head:'An hourglass on its side is a figure eight on its side, which is the sign for infinity.',rows:[]};
 if(!s.real){const E=M/5.972e24,Sn=M/1.989e30,rs=2*F.G*M/c2;let w;
  if(M>1.5e53)w='There is not enough matter. All the ordinary matter in the observable universe comes to about '+p10(53)+' kg, and this needs more sand than that.';
  else if(rs>.2*H)w='A heap of sand this size is a black hole before anything squeezes it. Its horizon would lie outside the glass.';
  else if(Sn>3)w=`The sand weighs as much as ${sig(Sn)} Suns. It would collapse into a black hole.`;
  else if(Sn>.02)w=`The sand weighs ${sig(E)} times as much as the Earth. It would crush itself into a hot ball smaller than Jupiter.`;
  else w=`The sand weighs ${sig(E)} times as much as the Earth. It would pull itself into a ball and become a planet.`;
  return{head:'No planet could hold this one up. To keep going, its size assumes normal gravity at the neck and sand that does not attract itself.',rows:[bar(null,'What would really happen',w,'think')]}}
 const g=F.strain(H),gn=F.gNeck(H,0),ge=F.G*F.ME/(F.REm+H/2)**2,small=H<1e5;
 const R=.205*H;
 out.push(bar(g.glass,'The glass',g.glass<=1?`The sand pushes out on the wall with ${press(g.pressure)}. Glass ${len(Math.max(g.wallNeeded,1e-6))} thick is enough.`:g.pressure<F.LIM.glass?`The sand pushes out on the wall with ${press(g.pressure)}. Ordinary walls would burst. It would take glass ${len(g.wallNeeded)} thick.`:`The sand pushes out with ${press(g.pressure)}. No thickness of glass holds that.`));
 out.push(bar(g.grain,'The sand',g.grain<=1?`The deepest grains feel ${press(g.grain*F.LIM.crush)}. They start to crush at about ${press(F.LIM.crush)}.`:`The deepest grains feel ${press(g.grain*F.LIM.crush)}, ${sig(g.grain)} times what crushes them. They would turn to powder, and powder clogs.`));
 out.push(bar(g.ground,'The ground',g.ground<=1?`The base presses down with ${press(g.ground*F.LIM.crust)}. Solid rock takes about ${press(F.LIM.crust)}.`:`The base presses down with ${press(g.ground*F.LIM.crust)}, ${sig(g.ground)} times what rock can take. It would sink into the Earth.`));
 out.push(bar(Math.max(g.pull,1-gn/F.g0>.02?1-gn/F.g0:0)*.98/.92,'Gravity',g.pull<.0002?'The neck is close enough to the ground for normal gravity, and the pull of the sand itself is too small to matter.':`At the neck the Earth pulls with ${sig(100*ge/F.g0)}% of normal gravity, and the sand overhead pulls back up. What is left when it starts is ${sig(100*gn/F.g0)}%.${gn<.6*F.g0?' It starts slowly and speeds up as the top empties.':''}`));
 const v=F.fallSpeed(H);out.push(bar(null,'The flow',H<1e4?`The extra weight does not push the sand through faster. The walls carry it. In the simulation the flow was the same within 2% with 22 or 76 grains stacked above the neck.`:`The weight still does not push the sand through faster, because the walls carry it. Grains would land at ${v<1e3?sig(v)+' m/s':sig(v/1e3)+' km/s'}${v>1.5e3?', the speed of small meteors':''}.`));
 return{head:null,rows:out}}
