// The times on the ruler, how each is described, and how numbers are written.
import*as F from'./phys.js';
const Y=F.YR,now=new Date().getFullYear();
const sup=n=>String(n).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);export const p10=n=>'10'+sup(n);
const big=n=>p10(n)+' years';
/* k: ruler label, n: title, t: seconds, c: caption */
export const STOPS=[
 {id:'1s',k:'1 sec',n:'1 second',t:1,c:'26,200 grains, and every one of them is simulated.'},
 {id:'1min',k:'1 min',n:'1 minute',t:60,c:'The same grains and the same neck, with 60 times more sand on top.'},
 {id:'1h',k:'1 hour',n:'1 hour',t:3600,c:'A little shorter than a pencil. A year needs one only 21 times taller.'},
 {id:'1d',k:'1 day',n:'1 day',t:86400,c:'Knee-high, with about as much sand as a cat weighs.'},
 {id:'1y',k:'1 year',n:'1 year',t:Y,c:'A real one runs in Nima, Japan. It is 5.2 m tall and holds about a tonne of sand.'},
 {id:'10y',k:'10 years',n:'10 years',t:10*Y,c:'Ten times the wait takes ten times the sand, but only 2.2 times the height.'},
 {id:'100y',k:'100 years',n:'100 years',t:100*Y,c:'Long enough for a whole human life.'},
 {id:'1ky',k:'1,000',n:'1,000 years',t:1e3*Y,c:`Started in ${now-1000}, it would be running out now.`},
 {id:'10ky',k:'10,000',n:'10,000 years',t:1e4*Y,c:'Started when farming was new, it would be running out now.'},
 {id:'100ky',k:'100,000',n:'100,000 years',t:1e5*Y,c:'Taller than the Great Pyramid.'},
 {id:'1my',k:'1 million',n:'1 million years',t:1e6*Y,c:'Taller than the Eiffel Tower. Around this size, ordinary glass walls would burst.'},
 {id:'10my',k:'10 million',n:'10 million years',t:1e7*Y,c:'Nearly as tall as the tallest building in the world.'},
 {id:'66my',k:'66 million',n:'66 million years',t:66e6*Y,c:'Started when the dinosaurs died out, it would be running out now.'},
 {id:'1gy',k:'1 billion',n:'1 billion years',t:1e9*Y,c:'Nearly as tall as Mount Fuji.'},
 {id:'4gy',k:'4.5 billion',n:'4.5 billion years',t:4.54e9*Y,c:'Started when the Earth formed, it would be running out now.'},
 {id:'13gy',k:'13.8 billion',n:'13.8 billion years',t:13.8e9*Y,c:'Started at the Big Bang, it would be running out now. It stands almost as tall as Everest.'},
 {id:'1ty',k:'1 trillion',n:'1 trillion years',t:1e12*Y,c:'Airliners would pass a third of the way up.'},
 {id:'100ty',k:'100 trillion',n:'100 trillion years',t:1e14*Y,c:'Its top is in space. By the time it empties, the last ordinary stars are burning out.'},
 {id:'e16',k:p10(16),n:big(16),t:1e16*Y,c:'The space station would have to steer around it.'},
 {id:'e18',k:p10(18),n:big(18),t:1e18*Y,c:'Nearly as tall as the Moon is wide.'},
 {id:'e20',k:p10(20),n:big(20),t:1e20*Y,c:'About as tall as the Earth is wide. The sand itself now has real gravity.'},
 {id:'limit',k:'The limit',n:'',t:0,limit:true,c:'The largest hourglass that could run on Earth. Gravity is weak that high up, and the sand overhead pulls back. Any bigger, and grains weigh so little that they stick and jam.'},
 {id:'e23',k:p10(23),n:big(23),t:1e23*Y,c:'Taller than Jupiter is wide.'},
 {id:'e26',k:p10(26),n:big(26),t:1e26*Y,c:'Taller than the Sun is wide.'},
 {id:'e31',k:p10(31),n:big(31),t:1e31*Y,c:'Half the distance from the Earth to the Sun.'},
 {id:'e34',k:p10(34),n:big(34),t:1e34*Y,c:'Protons, the cores of atoms, last at least this long. Nobody has ever seen one fall apart.'},
 {id:'e37',k:p10(37),n:big(37),t:1e37*Y,c:'Nearly as tall as the whole solar system, out to Neptune, is wide.'},
 {id:'e48',k:p10(48),n:big(48),t:1e48*Y,c:'It would reach most of the way to the nearest star.'},
 {id:'e51',k:p10(51),n:big(51),t:1e51*Y,c:'Taller than the Orion Nebula, a cloud where stars are born.'},
 {id:'e54',k:p10(54),n:big(54),t:1e54*Y,c:'Taller than a cluster of a hundred thousand stars.'},
 {id:'e61',k:p10(61),n:big(61),t:1e61*Y,c:'Nearly as tall as the Milky Way is wide.'},
 {id:'e65',k:p10(65),n:big(65),t:1e65*Y,c:'Two thirds of the way to the Andromeda galaxy.'},
 {id:'e73',k:p10(73),n:big(73),t:1e73*Y,c:'Galaxies hang together in threads. Here they are smaller than dust.'},
 {id:'e79',k:p10(79),n:big(79),t:1e79*Y,c:'Nearly as tall as everything we can see is wide.'},
 {id:'e84',k:p10(84),n:big(84),t:1e84*Y,c:'The observable universe is now a pebble at the foot of the glass. The others are drawn to show the scale.'},
 {id:'e87',k:p10(87),n:'2 × '+big(87),t:1.7e87*Y,c:'By now the giant black hole at the centre of the Milky Way has evaporated. Each grain on the ground is as wide as the observable universe.'},
 {id:'e100',k:p10(100),n:big(100),t:1e100*Y,c:'About when the last black holes are gone. After this, almost nothing happens.'},
 {id:'inf',k:'Forever',n:'Forever',t:Infinity,inf:true,c:'Lay it on its side. The sand stops, and it never runs out.'}];
export function solve(){for(const s of STOPS){if(s.limit){const l=F.limit();s.t=l.T;s.H=l.H*.9999;s.real=true;const e=Math.floor(Math.log10(s.t/Y)),m=s.t/Y/10**e;s.n=(m<1.05?'':m.toFixed(0)+' × ')+p10(e)+' years';continue}if(s.inf){s.H=3e35;s.real=false;continue}const h=F.height(s.t);s.H=h.H;s.real=h.real}return STOPS}
/* ---- numbers in words ---- */
const nf=(x,d=0)=>x.toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:0});
export const sig=(x,n=2)=>{if(!isFinite(x)||x==0)return'0';const e=Math.floor(Math.log10(Math.abs(x))),d=Math.max(0,n-1-e),r=Math.round(x/10**(e-n+1))*10**(e-n+1);return nf(r,d)};
const pow=(x,u)=>{let e=Math.floor(Math.log10(x)),m=x/10**e;if(m>=9.5){m=1;e++}return(m<1.05?'':m.toFixed(0)+' × ')+p10(e)+' '+u};
export function time(s){if(s==Infinity)return'forever';const Yr=s/Y;if(s<1)return sig(s,2)+' s';if(s<59.5)return sig(s,2)+(Math.round(s)==1?' second':' seconds');if(s<3570)return sig(s/60)+(Math.round(s/60)==1?' minute':' minutes');if(s<86000)return sig(s/3600)+(Math.round(s/3600)==1?' hour':' hours');if(Yr<.97)return sig(s/86400,s<8.64e6?2:3)+(Math.round(s/86400)==1?' day':' days');
 if(Yr<9.5e5)return sig(Yr,Yr<100?2:2)+(Yr<1.05?' year':' years');if(Yr<9.5e8)return sig(Yr/1e6)+' million years';if(Yr<9.5e11)return sig(Yr/1e9)+' billion years';if(Yr<9.5e14)return sig(Yr/1e12)+' trillion years';return pow(Yr,'years')}
export function len(m){if(m<.01)return sig(m*1000,2)+' mm';if(m<.995)return sig(m*100,2)+' cm';if(m<9.95)return sig(m,2)+' m';if(m<995)return sig(m,3)+' m';if(m<9.95e3)return sig(m/1e3,2)+' km';if(m<9.95e8)return sig(m/1e3,3)+' km';if(m<9e11)return sig(m/1e9,3)+' million km';if(m<4e15)return sig(m/1e12,2)+' billion km';const l=m/9.4607e15;if(l<.95e6)return sig(l,2)+(l<1.5?' light-year':' light-years');if(l<.95e9)return sig(l/1e6,2)+' million light-years';if(l<.95e12)return sig(l/1e9,2)+' billion light-years';return pow(l,'light-years')}
export function mass(k){if(k<1e-3)return sig(k*1e6)+' mg';if(k<.95)return sig(k*1e3)+' g';if(k<950)return sig(k)+' kg';const t=k/1e3;if(t<9.5e5)return sig(t)+(t<1.05?' tonne':' tonnes');if(t<9.5e8)return sig(t/1e6)+' million tonnes';if(t<9.5e11)return sig(t/1e9)+' billion tonnes';if(t<3e16)return sig(t/1e12)+' trillion tonnes';
 if(k<6.9e22)return sig(k/7.342e20)+'% of the Moon';if(k<5e23)return sig(k/7.342e22)+' Moons';if(k<2e29)return sig(k/5.972e24)+' Earths';if(k<1.4e42)return(k/1.989e30<1e6?sig(k/1.989e30):pow(k/1.989e30,'').trim())+' Suns';if(k<1.5e53)return pow(k/3e42,'Milky Ways');return'more than all the matter in sight'}
export const press=p=>p<1e3?sig(p)+' Pa':p<1e6?sig(p/1e3)+' kPa':p<1e9?sig(p/1e6)+' MPa':sig(p/1e9)+' GPa';
