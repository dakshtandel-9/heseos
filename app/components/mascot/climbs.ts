import { Vector3 } from 'three';
import type { Effects } from './effects';
import { crouch, type Look, type Point } from './games';
import { gesture, target, type Pose } from './rig';
import type { Stage } from './stunts';

// How he gets back up to his card after a throw: a different way each time.
// rope: he throws a hook up and climbs; halfway his arms give up and the visitor can push him. stairs: steps slide out and light up under his feet, like motion sensor lights.
// blind: the visitor taps the switch and a smart blind winds him up. door: a short cut. ladder: the one in stunts.ts.
export type Way='rope'|'stairs'|'blind'|'door'|'ladder';
/* on: still busy. up: he stands on his card. lost: the card has gone, so he falls. away: he leaves through his door. */
export type Climbed='on'|'up'|'lost'|'away';
type Spot=[number,number,number];
const WAYS:Way[]=['rope','stairs','blind','door','ladder'],NEEDS:Record<Way,number>={rope:2.2,stairs:1.3,blind:2,door:0,ladder:0}; // how high the card has to be, in body heights
const ALL={spine:1,armL:1,armR:1,legs:1},PI=Math.PI,LIMIT=24; // seconds after which he gives up, whatever happens
const REACH=.93,SIDE=.2; // on the rope: how high he reaches above his feet, and how far his middle is from it
const BAR=.92;  // height of the blind's bar above his feet while he hangs from it
const RUN=.73;   // length of the recorded run, two footfalls, in seconds
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(k:number)=>k*k*(3-2*k),mix=(a:number,b:number,k:number)=>a+(b-a)*k,any=<T,>(l:T[])=>l[Math.floor(Math.random()*l.length)];
/* From 0 to 1 and back while c goes from a to a + d. */
const hump=(c:number,a:number,d:number)=>Math.sin(PI*clamp((c-a)/d));

export function makeClimbs(b:Stage,fx:Effects){
 const at={x:0,y:0,ang:0,pin:0},near=new Vector3(),far=new Vector3(),aim=new Vector3(),from={x:0,y:0,ang:0},held={near:false,far:false};
 let queue=[...WAYS],way:Way='ladder',step='',c=0,age=0,tick=0,dir=1,hx=0,speed=0,phi=0,w=0;
 // The rope: its ring, how many pulls he has done and how far each one takes him. sag: how far his arms have given way. slid: how far he slipped down. push: help from the visitor, fading.
 const ring:Point={x:0,y:0},thrown:Point={x:0,y:0},tail:{x:number;y:number;px:number;py:number}[]=[];let g=0,pull=.25,pulls=-1,sag=0,slid=0,push=0,tireAt=99,ropes=0;
 let xs:number[]=[],q=0;
 const go=(s:string)=>{step=s;c=0;},passed=(k:number)=>c>=k&&c-tick<k;
 const keep=()=>{from.x=at.x;from.y=at.y;from.ang=at.ang;};
 const float=(l:Look,p:Partial<Pose>)=>{l.floating=true;l.limbs={...ALL};l.pose={...target('air',b.t,b.drag),...p};};
 /* Standing, with his arms and back posed by hand. */
 const stand=(l:Look,p:Partial<Pose>={})=>{l.clips={idle:1};l.limbs={...ALL,legs:0};l.pose={...target('stand',b.t,b.drag),...p};};
 /* Puts the hand on our side and the one behind him on two points, in body heights from where he is held. quick: how fast they get there; at once when left out. */
 const hold=(l:Look,n:Spot|null,f:Spot|null,quick=0)=>{
  const k=quick?1-Math.exp(-quick*tick):1;
  if(n){near.lerp(aim.set(...n),held.near?k:1);if(dir>0)l.right=near;else l.left=near;}if(f){far.lerp(aim.set(...f),held.far?k:1);if(dir>0)l.left=far;else l.right=far;}
  held.near=!!n;held.far=!!f;
 };
 /* The button beside him. It stays where it is while he swings. */
 const ask=(text:string,hint:string,x:number,rise:number)=>{const was=b.at.x;b.at.x=x;b.ask(text,hint,rise);b.at.x=was;};
 /* Runs along the bottom of the screen. True once he is there. */
 const jog=(l:Look,to:number)=>{
  const H=b.H,d=to-at.x;speed+=(Math.sign(d)*Math.min(clamp(H*3.4,220,420),Math.max(14,Math.abs(d)*4.4))-speed)*(1-Math.exp(-9*tick));if(Math.abs(d)<5){speed=0;at.x=to;}else at.x+=speed*tick;
  const v=Math.abs(speed)/H,gait=clamp(v/.12),fast=clamp((v-.85)/.8);l.clips={idle:1-gait,walk:gait*(1-fast),run:gait*fast};b.rig.rate('walk',clamp(v/b.rig.pace.walk,.55,2.3));b.rig.rate('run',clamp(v/b.rig.pace.run,.7,1.8));l.turn=gait>.1?Math.sign(speed)*1.3:0;return !speed;
 };

 /* ---- The rope ---- */
 const thick=()=>Math.max(4,b.H*.058),size=()=>b.H*.23;
 const line=(y:number)=>ring.x+Math.tan(phi)*(y-ring.y);
 /* On the rope, hand over hand: in every pull one hand goes up first, then the rest of him follows. */
 const cling=(l:Look)=>{
  const H=b.H,k=Math.floor(g),r=g-k,y=b.floor-((k+ease(clamp((r-.28)/.72)))*pull-slid-sag)*H,tuck=r<.28?ease(r/.28):1-ease((r-.28)/.72);
  at.y=y;at.x=line(y-H*.55)-dir*H*SIDE;at.ang=phi*.8;
  const hand=(j:0|1,z:number):Spot=>{const moving=k%2===j,Y=b.floor-((moving?k-2+2*ease(clamp(r/.36)):k-1)*pull+REACH-slid)*H;return [(line(Y)-at.x)/H,(at.y-Y)/H,z+(moving?hump(r,0,.36)*.07*Math.sign(z):0)];};
  float(l,{lt:mix(-.75,-1.85,tuck),rt:mix(-.6,-1.7,tuck),lk:mix(.85,2.3,tuck),rk:mix(.8,2.2,tuck),lo:-.12,ro:-.12,lf:.35,rf:.35,sx:mix(-.06,.16,tuck),sz:.05*Math.sin(g*PI)});
  l.turn=dir*1.12;l.swift=10;l.look={x:-dir*.1,y:-.24};l.long=.24;hold(l,hand(0,.05),hand(1,-.05));
 };
 const rope=(l:Look,h:Point):Climbed=>{
  const H=b.H,tall=(b.floor-h.y)/H;ring.x+=(h.x-ring.x)*(1-Math.exp(-14*tick));ring.y=h.y+size()*.93-H*.07;
  // He never swings further than half his height to the side, however long the rope is.
  const most=Math.asin(clamp(H*.45/Math.max(H,at.y-ring.y),0,.3)),sway=most/.3;w+=(-phi*9-w*1.6)*tick;phi=clamp(phi+w*tick,-most,most);
  switch(step){
   case 'find':{
    // A hop back to make room, and out comes the rope from behind his back.
    const k=clamp(c/.42);at.x=mix(from.x,h.x-dir*H*(SIDE+.04),ease(k));at.y=b.floor-H*.1*Math.sin(PI*k);stand(l,{sx:.05});if(k<1)float(l,{lt:-.5,rt:-.2,lk:.8,rk:.5,la:-.1,ra:-.1});
    l.turn=dir*.8;l.look={x:0,y:-.26};hold(l,c<.3?[-dir*.2,.42,-.1]:[dir*.26,.62,.14],[dir*.16,.44,.02],16);if(passed(.3))b.puff(4);
    if(c>.55)go('whirl');break;
   }
   case 'whirl':{
    const a=spin();stand(l,{sx:-.05+.04*Math.sin(a),sz:.05*Math.cos(a)});l.turn=dir*.95;l.look={x:0,y:-.3};l.long=.3;hold(l,[dir*(.36+.03*Math.cos(a)),.86+.04*Math.sin(a),.14],[dir*.2,.46,0],18);
    if(c>.95){thrown.x=at.x+dir*H*.8;thrown.y=at.y-H*.84;go('cast');b.bump(1.4);b.say(any(['Hup!','Up you go!']),0,.8);}break;
   }
   case 'cast':{
    const k=clamp(c/.52);stand(l,{sx:mix(-.16,-.04,k)});l.turn=dir*.95;l.look={x:0,y:-.36};l.long=.3;l.wow=k<.7;hold(l,[dir*mix(.34,.2,k),mix(1.12,.62,ease(clamp((k-.45)/.55))),.09],[dir*.21,mix(.5,.85,ease(k)),-.03],20);
    if(k===1){tail.length=0;phi=0;w=0;b.pop(ring.x,h.y);go('bite');}break;
   }
   case 'bite':{
    // Two tugs: does it hold?
    const t=hump(c,.2,.22)+hump(c,.48,.24);stand(l);crouch(l,b.want,.12+.4*t);l.limbs.armL=l.limbs.armR=1;at.ang=dir*.13*t;l.turn=dir*1.05;l.look={x:0,y:-.3};l.long=.12;l.effort=t*.8;
    hold(l,[(ring.x-at.x)/H,.62-.12*t,.05],[(ring.x-at.x)/H,.86-.12*t,-.05],24);if(passed(.26)||passed(.55))b.bump(-1);if(passed(.6))b.say(any(['It holds!','Nice and strong!']),0,1.1);
    if(c>.8){at.ang=0;g=0;pulls=-1;slid=sag=push=0;pull=clamp(.25+(tall-4.5)*.02,.25,.32);const n=Math.floor((tall-.95)/pull);tireAt=n>5&&(!ropes||Math.random()<.5)?Math.round(n*mix(.42,.6,Math.random())):999;ropes++;go('climb');}return 'on';
   }
   case 'climb':{
    push=Math.max(0,push-tick*.45);sag*=Math.exp(-10*tick);if(sag<.05)g+=clamp((tall-.95)/pull/4.1,2.7,6)*(1+1.4*push)*tick;
    if(Math.floor(g)!==pulls){pulls=Math.floor(g);w+=(pulls%2?1:-1)*.24*sway;if(pulls>=tireAt){g=tireAt;tireAt=999;from.y=slid;b.say(any(['Phew… my arms!','Oh no… slipping!']),0,1);go('tired');}}
    cling(l);l.glad=push>.2;if(at.y<=h.y+H*.9){keep();go('over');}break;
   }
   case 'tired':{
    // His arms give way. He hangs there and kicks until the visitor gives him a push, or he gets his breath back.
    const s=clamp(c/.22);sag=.3*s*s+.05*Math.exp(-6*c)*Math.sin(c*22);slid=from.y+.18*ease(clamp((c-.12)/.5));w+=Math.cos(b.t*3.6)*1.7*sway*tick;cling(l);
    const kick=Math.sin(b.t*8.5);Object.assign(l.pose,{lt:-.45+.5*kick,rt:-.45-.5*kick,lk:.75-.35*kick,rk:.75+.35*kick,sx:.04});l.turn=dir*.62;l.look={x:-dir*.3,y:-.02+.05*Math.sin(b.t*3)};l.effort=.7;l.wow=c<.7;
    if(c>.95)ask('Push me up!','Tap to help',ring.x-dir*H*SIDE,.75);if(c>4.4){b.say('Okay… I can do it!',0,1.5);go('climb');}break;
   }
   case 'over':{
    // Hands on the edge, a knee up, and he is there.
    const k=clamp(c/.6),t=hump(k,.08,.86);at.y=mix(from.y,h.y,ease(clamp(k/.86)))-H*.05*hump(k,.7,.3);at.x=mix(from.x,h.x,ease(clamp((k-.3)/.6)));at.ang=mix(from.ang,0,k);
    float(l,{lt:-.3-1.6*t,lk:.3+1.9*t,rt:-.2-.8*t,rk:.3+1.3*t,sx:.45*t,la:-.1,ra:-.1});l.turn=k<.7?dir*1.05:0;l.swift=11;l.look={x:0,y:-.1};l.long=.12;const r=(at.y-h.y)/H;if(k<.66)hold(l,[(h.x-at.x)/H-dir*.07,r+.01,.09],[(h.x-at.x)/H+dir*.1,r+.01,-.04],22);else hold(l,null,null);
    if(k===1){at.ang=0;b.bump(-1.2);b.puff(4);go('haul');}break;
   }
   case 'haul':{
    const a=Math.sin(c*22)*.12;at.x=h.x;at.y=h.y;at.ang=0;stand(l,{sx:.16});l.turn=dir*.35;l.look={x:0,y:.2};hold(l,[dir*.12,.52+a,.2],[dir*.16,.52-a,.14],22);
    if(passed(.42))fx.rope.hide();if(c>.6){b.say(any(['Rope climbing! Again?','Easy! Throw me again!']),.1,2.4);return 'up';}break;
   }
  }
  b.want.set(0,at.pin,0);return 'on';
 };
 /* How far the hook has gone round, faster and faster, and let go on its way up. */
 const spin=()=>{const k=clamp(c/.95);return -PI/2+PI*4.5*(k*.4+k*k*.6);};
 /* The hook's way up, over the edge and down onto it. */
 const flight=(k:number):Point=>{const y=ring.y-size()*.93,d=thrown.y-y;return {x:mix(thrown.x,ring.x,ease(k)),y:mix(thrown.y,y,k)-d*2*k*(1-k)};};
 /* The loose end below him. */
 const trail=(p:Point,long:number,dt:number)=>{
  const N=14,floor=b.floor+2,rest=long/(N-1);
  if(!tail.length)for(let i=0;i<N;i++){const y=p.y+rest*i,over=Math.max(0,y-floor);tail.push({x:p.x+dir*over*(i%2?.5:.35),y:y-over,px:p.x+dir*over*.4,py:y-over});}
  const n=dt?Math.max(1,Math.round(dt/.008)):0,s=dt/(n||1);
  for(let j=0;j<n;j++){
   for(const o of tail){const vx=(o.x-o.px)*.988,vy=(o.y-o.py)*.988;o.px=o.x;o.py=o.y;o.x+=vx;o.y+=vy+2200*s*s;if(o.y>floor){o.y=floor;o.px=o.x-(o.x-o.px)*.4;}}
   for(let m=0;m<12;m++){tail[0].x=p.x;tail[0].y=p.y;for(let i=1;i<N;i++){const a=tail[i-1],o=tail[i],dx=o.x-a.x,dy=o.y-a.y,d=Math.hypot(dx,dy)||1,e=(d-rest)/d*(i===1?1:.5);o.x-=dx*e;o.y-=dy*e;if(i>1){a.x+=dx*e;a.y+=dy*e;}if(o.y>floor)o.y=floor;}}
  }
  tail[0].x=p.x;tail[0].y=p.y;return tail.map(o=>({x:o.x,y:o.y}));
 };
 /* What is left of the rope, in loops on the ground. */
 const loops=(long:number):Point[]=>{const H=b.H,n=clamp(long/(H*1.2),0,4),x=from.x+dir*H*.42;return n<.1?[]:Array.from({length:Math.ceil(n*16)+1},(_,i)=>{const k=i/16,a=k*PI*2;return {x:x+Math.cos(a)*H*.2*(1-.05*k),y:b.floor-2-k*thick()*.62+Math.sin(a)*H*.05};});};
 const drawRope=(side:(s:'l'|'r')=>Point,dt:number)=>{
  const H=b.H,wide=thick(),s=size(),n=side(dir>0?'r':'l'),f=side(dir>0?'l':'r'),long=b.floor-ring.y+H*.3,rest={x:ring.x,y:ring.y-s*.93,turn:0,size:s},bow=(a:Point,z:Point,d:number)=>[a,{x:(a.x+z.x)/2,y:(a.y+z.y)/2+d},z];
  if(step==='find'){if(c>.3){const k=clamp((c-.3)/.2),o=loops(long*k),e=o[o.length-1];fx.rope.draw([o,...(e?[bow(e,f,H*.03),bow(f,n,H*.1)]:[])],wide,{x:n.x,y:n.y+s*.9,turn:PI,size:s});}return;}
  if(step==='whirl'||step==='cast'){
   const k=step==='cast'?clamp(c/.52):0,o=loops(long*(.85-.85*k)),e=o[o.length-1]??{x:from.x+dir*H*.4,y:b.floor};
   if(step==='whirl'){const a=spin(),r=H*.5,d={x:dir*Math.cos(a),y:-Math.sin(a)},hook={x:n.x+d.x*r,y:n.y+d.y*r,turn:Math.atan2(d.x,-d.y),size:s};fx.rope.draw([o,bow(e,f,H*.03),bow(f,n,H*.08),[n,{x:n.x+d.x*(r-s*.93),y:n.y+d.y*(r-s*.93)}]],wide,hook,false,c>.2?{x:n.x,y:n.y,r,a:Math.atan2(d.y,d.x),way:dir}:undefined);return;}
   const p=flight(k),v=flight(Math.max(0,k-.04)),turn=Math.atan2(p.x-v.x,Math.abs(p.y-v.y)+.01)*(1-k),end={x:p.x-Math.sin(turn)*s*.93,y:p.y+Math.cos(turn)*s*.93};
   const path=Array.from({length:13},(_,i)=>{const u=i/12,a=flight(k*u);return {x:mix(mix(n.x,end.x,u),a.x+(n.x-thrown.x)*(1-u),.6)+Math.sin(u*9-c*26)*wide*1.1*Math.sin(PI*u),y:mix(mix(n.y,end.y,u),a.y+(n.y-thrown.y)*(1-u),.6)+Math.sin(PI*u)*H*.12};});path[0]=n;path[12]=end;
   fx.rope.draw([o,bow(e,f,H*.03),bow(f,n,H*.05),path],wide,{...p,turn,size:s});return;
  }
  if(step==='bite'){
   // It falls straight and pulls tight.
   const m=Math.exp(-8*c)*Math.cos(c*15),t=(hump(c,.2,.22)+hump(c,.48,.24))*wide*.5*Math.sin(c*90),up=Array.from({length:13},(_,i)=>{const u=i/12,a=flight(1-u);return {x:mix(ring.x,f.x,u)+(a.x-mix(ring.x,thrown.x,u))*m*Math.sin(PI*u)+t*Math.sin(PI*u*3),y:mix(ring.y,f.y,u)};});
   fx.rope.draw([[...up,n,...trail({x:n.x,y:n.y+H*.06},H*1.05,dt)]],wide,rest,true);return;
  }
  if(step==='climb'||step==='tired'){
   const [top,low]=n.y<f.y?[n,f]:[f,n],y=at.y-H*.07,foot={x:line(y)-dir*H*.015,y};foot.y=Math.max(foot.y,low.y+H*.12);
   fx.rope.draw([[ring,{x:mix(ring.x,top.x,.5),y:mix(ring.y,top.y,.5)},top,low,{x:mix(low.x,foot.x,.5)-dir*H*.02,y:mix(low.y,foot.y,.5)},...trail(foot,Math.max(H*.3,long-(foot.y-ring.y)),dt)]],wide,rest,true);return;
  }
  if(step==='over'){const p={x:ring.x,y:ring.y+H*.5};fx.rope.draw([[ring,...trail(p,long-H*.5,dt)]],wide,rest,true);return;}
  if(step==='haul'){const k=ease(clamp(c/.4)),l=long*(1-k);if(c<.42)fx.rope.draw([Array.from({length:14},(_,i)=>{const u=i/13;return {x:ring.x+Math.sin(u*7+c*24)*wide*1.6*u,y:ring.y+l*u};})],wide,rest,true);}
 };

 /* ---- The stairs ---- */
 const lay=(h:Point)=>{
  // Laid from the top down, in flights of five that turn back on themselves.
  const H=b.H,tall=b.floor-h.y,n=Math.max(3,Math.round(tall/H/clamp(tall/H/13,.3,.42))),run=H*.46,m=H*.45;let s=h.x>b.vw/2?1:-1,left=5;xs=[h.x];
  for(let i=0;i<n;i++){let x=xs[0]-s*run;if(!left||x<m||x>b.vw-m){s=-s;left=5;x=xs[0]-s*run;}left--;xs.unshift(x);}
  q=0;fx.stairs.open(n,H*.6);
 };
 const stairs=(l:Look,h:Point):Climbed=>{
  const H=b.H,n=xs.length-1,Y=(i:number)=>b.floor-(b.floor-h.y)*i/n,rise=(b.floor-h.y)/n/H;if(rise<.1||rise>.62)return 'lost';
  const off=step==='top'?c/.5*n:-1;for(let i=1;i<n;i++)fx.stairs.set(i,xs[i],Y(i),i<off||i-q>3.2||step==='foot'&&c<i*.12?'':q<i-.3?'out':q-i<1.9&&off<0?'out lit':'out dim');
  if(step==='foot'){at.y=b.floor;if(jog(l,xs[0])&&c>.45)go('steps');}
  else if(step==='steps'){
   q=Math.min(n,q+clamp(n/3.5,3.4,5)*tick);const k=Math.min(n-1,Math.floor(q)),r=q-k,s=Math.sign(xs[k+1]-xs[k])||1;at.x=mix(xs[k],xs[k+1],r);at.y=mix(Y(k),Y(k+1),ease(clamp(r/.72)))-H*.04*Math.sin(PI*r);
   l.clips={run:1};b.rig.scrub('run',((q/2+.12)%1)*RUN);l.turn=s*1.15;l.swift=11;l.quick=20;l.look={x:0,y:-.12};l.glad=true;if(q>2.4&&q-clamp(n/3.5,3.4,5)*tick<=2.4)b.say(any(['The lights follow me!','Lights on, lights off!']),0,2);
   if(q>=n){at.x=h.x;at.y=h.y;b.bump(-1);go('top');}
  }else{at.x=h.x;at.y=h.y;l.clips={hop:1};l.glad=true;if(!c||passed(.01))b.rig.start('hop',.3,1.3);if(c>.75){b.say(any(['Motion sensors! Throw me again!','They switch off by themselves!']),.1,2.4);return 'up';}}
  b.want.set(0,at.pin,0);return 'on';
 };

 /* ---- The blind ---- */
 const blind=(l:Look,h:Point):Climbed=>{
  const H=b.H,low=b.floor-H*(BAR+.04),wide=H*1.45,top=h.y-H*.05;
  if(step==='call'){
   // He calls, and it comes down to him.
   stand(l,{sx:-.06});at.y=b.floor;l.turn=dir*.32;l.look={x:0,y:-.26};l.wow=c>.12&&c<.95;l.glad=c>1;if(c<1)hold(l,[dir*.15,.65,.27],[-dir*.03,.65,.27],16);else hold(l,null,null);
   const k=ease(clamp((c-.42)/.85));if(c>.3)fx.blind.set(h.x,top,mix(top+H*.16,low,k),wide,0,k>0&&k<1);if(c>1.35){keep();go('grab');}
  }else if(step==='grab'){
   const k=clamp(c/.36),d=hump(k,0,.5);at.x=h.x;at.y=b.floor-H*.04*ease(clamp((k-.4)/.6));stand(l);if(k<.55){crouch(l,b.want,.55*d);l.limbs.armL=l.limbs.armR=1;}else float(l,{lt:-.1,rt:-.1,lk:.2,rk:.2});l.turn=0;l.look={x:0,y:-.2};l.long=.5;grab(l,(at.y-low)/H,k<.35?0:1);fx.blind.set(h.x,top,low,wide,0,false);
   if(k===1){at.pin=BAR;at.y=low;phi=0;w=.5;go('wait');}else if(k<.55)return 'on';
  }else if(step==='wait'||step==='lift'){
   w+=(-phi*17-w*1.5)*tick;phi=clamp(phi+w*tick,-.4,.4);at.x=h.x;at.ang=phi;const kick=Math.sin(b.t*(step==='wait'?6:3.2)),k=clamp((from.y-at.y)/Math.max(1,from.y-h.y)),wave=step==='lift'&&k>.22&&k<.72;
   float(l,{lt:-.18+.3*kick-phi*.5,rt:-.18-.3*kick-phi*.5,lk:.35-.2*kick,rk:.35+.2*kick,lo:.04,ro:.04,sx:0});l.turn=.22*Math.sin(b.t*1.3);l.long=.5;l.talk=-.5;l.look={x:0,y:step==='wait'?-.02:-.1};
   if(wave){l.pose=gesture(l.pose,'wave',c);l.right=far.set(-.2,0,.06);}else grab(l,0,1);
   if(step==='wait'){at.y=low;from.y=low;speed=0;if(c>.35)ask('Blinds up','Tap the switch',h.x-H*.3,.12);if(c>3.4){b.say('Blinds up, please!',0,1.7);lift();}}
   else{l.glad=true;speed+=(clamp((low-h.y)/2.3,H*1.1,H*2.6)-speed)*(1-Math.exp(-4*tick));if(c>.2)at.y-=speed*tick;}
   fx.blind.set(h.x,top,at.y,wide,phi*9,step==='lift');
   if(step==='lift'&&at.y<=h.y+H*.14){at.y+=BAR*H*Math.cos(phi);at.pin=0;keep();go('vault');}
  }else{
   // Up and over the case, and the blind folds away behind him.
   const k=clamp(c/.52),t=hump(k,0,.95);at.y=mix(from.y,h.y,ease(clamp(k*1.1)))-H*.5*k*(1-k);at.x=h.x;at.ang=mix(from.ang,0,k);float(l,{lt:-.2-1.5*t,rt:-.2-1.3*t,lk:.2+1.9*t,rk:.2+1.7*t,sx:.25*t});l.turn=0;l.glad=true;l.long=.4;const r=(at.y-top)/H;if(k<.5&&r>.2)grab(l,r,1);
   fx.blind.set(h.x,top,top+H*.12,wide,0,false);if(k===1){at.ang=0;if(passed(.52)){b.bump(-1.6);b.puff(5);}stand(l);l.clips={land:1};if(c>.8){b.say(any(['Best lift ever! Again?','Smart blinds! Throw me again!']),.1,2.4);return 'up';}}
  }
  b.want.set(0,at.pin,0);return 'on';
 };
 /* Both hands on the bar. */
 const grab=(l:Look,y:number,on:number)=>{if(on){l.left=near.set(.21,y,.06);l.right=far.set(-.21,y,.06);}};
 const lift=()=>{w+=1.6;b.bump(1.6);go('lift');};

 return {
  at,
  /* Picks the next way up to card h and starts it. The ladder is left to stunts.ts. */
  start(x:number,h:Point):Way{
   const tall=(b.floor-h.y)/b.H,last=way,fits=(w:Way)=>tall>=NEEDS[w]&&w!==last;way=queue.find(fits)??any(WAYS.filter(fits));queue=queue.filter(w=>w!==way);if(!queue.length)queue=WAYS.filter(w=>w!==way).sort(()=>Math.random()-.5);
   at.x=x;at.y=b.floor;at.ang=at.pin=0;hx=h.x;age=0;speed=phi=w=0;held.near=held.far=false;keep();
   // Near the side of the screen he keeps to the inside.
   dir=Math.abs(h.x-b.vw/2)>b.vw*.3?Math.sign(h.x-b.vw/2):h.x<b.vw/2?1:-1;
   if(way==='rope'){ring.x=h.x;fx.rope.open(h.x,b.H*1.5,b.vh);b.say(any(['I’ve got a rope!','Time for my rope!']),.05,1.3);go('find');}
   else if(way==='stairs'){lay(h);b.say(any(['Stairs, please!','I’ll take the stairs!']),0,1.3);go('foot');}
   else if(way==='blind'){b.say('Blinds down, please!',.1,1.6);go('call');}
   else if(way==='door'){b.say('I know a short cut!',0,1.4);go('idea');}
   return way;
  },
  frame(l:Look,dt:number):Climbed{
   c+=dt;age+=dt;tick=dt;const h=b.home(hx);if(!h||Math.abs(h.x-hx)>b.H*1.5||age>LIMIT||way!=='door'&&b.floor-h.y<b.H*1.15&&at.y>h.y+b.H*.5)return 'lost';hx=h.x;
   if(way==='rope')return rope(l,h);if(way==='stairs')return stairs(l,h);if(way==='blind')return blind(l,h);
   stand(l);l.pose=gesture(l.pose,'point',c);l.turn=.2;l.glad=true;b.want.set(0,0,0);return c>1?'away':'on';
  },
  /* Once his hands are where they belong this frame. */
  after(side:(s:'l'|'r')=>Point,dt:number){if(way==='rope')drawRope(side,dt);},
  /* The visitor helps. */
  tap(){
   if(way==='rope'&&(step==='tired'&&c>.3||step==='climb')){const saved=step==='tired';push=saved?1:Math.min(1,push+.45);b.bump(2.4);b.pop(at.x,at.y-b.H*.2);if(saved){w*=.3;b.say(any(['Woo-hoo! Thank you!','Wheee! You’re strong!']),0,1.8);go('climb');}}
   else if(way==='blind'&&step==='wait')lift();
   else if(way==='blind'&&step==='lift'){w+=2.4;b.say('Hee hee!',0,.9);}
  },
 };
}
