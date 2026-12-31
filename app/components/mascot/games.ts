import type { Vector3 } from 'three';
import { gesture, target, type Act, type Clip, type Drag, type Pose, type Rig } from './rig';
import type { GameId } from './progress';
import { strain, type Tackle } from './tug';

// The small games he plays on the sections of the home page. He starts something he can't quite finish and the visitor helps with a tap; each one does something real on the page.
// Nobody can lose, and left alone he gives up or manages by himself after a while. Catch me is part of his walking, in engine.ts.
export type Point={x:number;y:number};
export type Edge={ax:number;ay:number;bx:number;by:number;el:HTMLElement};
/* How he should look this frame. cut hides whatever is past an edge through the anchor point; right puts his right palm on a point; left does the same for the other; grip puts both on the cord's handle. shift moves the cut down, in pixels. */
export type Look={pose:Pose;clips:Partial<Record<Clip,number>>;limbs:{spine:number;armL:number;armR:number;legs:number};floating:boolean;turn:number;flip:number;look:Point&{z?:number};effort:number;quick:number;snap?:boolean;cut?:{side:'below'|'above';slope:number;shift?:number};right?:Vector3;left?:Vector3;grip?:boolean;glad?:boolean;wow?:boolean;/* For his stunts: how fast he turns, how close he comes, his hero kit, his speed in pixels, face against the glass, one eye shut, stars. talk and gap place his words. */swift?:number;zoom?:number;hero?:boolean;wind?:Point;smush?:number;wink?:number;/* How much longer his arms get. */long?:number;/* Pressed against the glass of the screen: how much, how deep, and how far his skin is left behind. */pane?:{on:number;deep:number;lag:Point};/* Lays his open hands on it, fingers this far out. */flat?:[number,number];/* Where his eyes go. */eye?:Point;/* His feet are on something his cape can lie on. */ground?:boolean;stars?:boolean;talk?:number;gap?:number};
/* What a game may use of him. */
export type Body={
 at:Point;want:Vector3;grab:Vector3;tied:Vector3;palm:Vector3;rig:Rig;tackle:Tackle;drag:Drag;
 readonly t:number;readonly H:number;readonly vw:number;readonly yaw:number;readonly belt:number;
 look(o?:Partial<Look>):Look;
 /* Where his station holds him. */
 spot():Point|null;
 edge(el:HTMLElement,deg:number):Edge;
 /* The button beside him. Asked for again every frame it should show; rise is its height in body heights. */
 ask(text:string,hint:string,rise?:number,to?:Point,flip?:boolean):void;
 say(text:string,wait?:number,time?:number):void;
 nudge(sel:string,x:number,y:number):void;puff(n?:number):void;pop(x:number,y:number):void;bump(v:number):void;lean(a:number,now?:boolean):void;
 /* The visitor helped: a window lights up. */
 win():void;
 /* Back to his own doings. */
 end(act?:Act):void;
};
export type Game={frame(dt:number):Look;tap():void;stop?():void;catches?(el:Element):boolean;/* How far around him a tap counts, in body heights. */wide?:number};
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(k:number)=>k*k*(3-2*k),all={spine:1,armL:1,armR:1,legs:1};
const list=<T extends HTMLElement>(sel:string)=>[...document.querySelectorAll<T>(sel)];

/* Bends his knees without lifting his shoes off the ground. */
export function crouch(o:Look,want:Vector3,a:number,b=a){o.floating=true;o.limbs.legs=1;o.limbs.spine=.8;Object.assign(o.pose,{lt:-a,lk:a*2,lf:-a,rt:-b,rk:b*2,rf:-b,lo:.05,ro:.05});want.y=.36*(1-Math.cos(Math.min(a,b)));}

/* Hauls a cord out of the card he stands on until it gives. */
function tug(b:Body,o:{side:1|-1;text:string;alone:number;give?(k:number):void;done():void}):Game{
 let c=0,step:'grip'|'tug'|'heave'|'free'='grip',helped=false;const x0=b.at.x,s=o.side;
 return {
  tap(){if(step==='grip'||step==='tug'){helped=true;step='heave';c=0;}},
  stop(){o.give?.(0);b.lean(0);},
  frame(dt){
   c+=dt;const p=b.spot();if(p)b.at.y=p.y;
   if(step==='free'){
    b.at.x=x0-s*b.H*.35*(1-Math.exp(-c*6));b.lean(c<.35?.2*s:0);b.tackle.set(0,null,b.grab,0);if(c>=.45&&c-dt<.45)b.rig.start('hop',.38,1.15);if(c>2.1)b.end();
    return b.look({turn:c<.4?.9*s:.2*s,clips:c>.45?{hop:1}:{idle:1},quick:22,glad:true});
   }
   const k=step==='tug'?strain(c):step==='heave'?1+clamp(c/.45)*.9+Math.sin(b.t*50)*.05:0,l=b.look({turn:1.2*s,effort:k,grip:true});
   crouch(l,b.want,s>0?.34+k*.2:.1+k*.25,s>0?.1+k*.25:.34+k*.2);l.pose.sx=-.04;b.lean((.12+.24*k)*s);b.at.x=x0-s*k*5;o.give?.(k);
   b.grab.set(s*(.3-.13*k),.56-.03*k,.1);b.tied.set(s*1.05+(x0-b.at.x)/b.H,.0,.1);b.tackle.set(0,b.tied,b.grab,b.yaw);
   if(step==='grip'&&c>.5){step='tug';c=0;}
   if(step==='tug'){if(c>.4)b.ask(o.text,'Tap to pull');if(c>o.alone){step='heave';c=0;}}
   if(step==='heave'&&c>.65){o.give?.(0);step='free';c=0;b.puff(4);o.done();if(helped)b.win();}
   return l;
  },
 };
}

/* Hide and seek behind the fan of cards. */
function hide(b:Body):Game{
 const LINES=['Find me!','Over here!','Psst…','Peekaboo!','This way!','Behind you!','Last chance!'],cards=()=>list('.nc-slot:not(.out)>.nc-card').filter(e=>e.offsetWidth);
 let i=1,c=0,n=0,step:'look'|'away'|'found'='away',up=1.2,done=false;
 const next=()=>{const m=cards().length||1;i=n?(i+1+Math.floor(Math.random()*(m-1)))%m:Math.min(1,m-1);step='look';c=0;};
 return {
  wide:1.2,
  tap(){if(step==='look'&&!done){done=true;step='found';c=0;b.bump(1.6);b.say('You found me!',.35,2);b.win();}},
  // The card he is behind counts as well: it opens again as usual after that.
  catches:el=>step==='look'&&!!cards()[i]?.contains(el),
  stop(){b.lean(0,true);},
  frame(dt){
   c+=dt;const el=cards()[i],l=b.look({snap:true});if(!el)return l;
   const deg=parseFloat(getComputedStyle(el.parentElement!).getPropertyValue('--r'))||0,e=b.edge(el,deg),slope=(e.by-e.ay)/(e.bx-e.ax||1);b.at.x=(e.ax+e.bx)/2;b.at.y=(e.ay+e.by)/2;l.cut={side:'below',slope};
   if(step==='away'){up=1.2;if(c>.5){if(n>=LINES.length){step='found';c=.001;b.say('I win this one!',.35,2);}else{next();b.lean(-deg*Math.PI/180,true);}}}
   else if(step==='look'){
    const hold=n?2.1:3.2,k=c<.28?ease(c/.28):1-ease(clamp((c-hold)/.2));up=1.2-.64*k;l.look={x:Math.sin(c*3.4)*.5,y:0};l.glad=c>.6;
    if(n%2&&c>.5&&c<hold){l.limbs.armL=1;l.pose=gesture(l.pose,'wave',c);}
    if(c>.25&&c<hold)b.ask(LINES[n],'Tap me',.62);if(c>hold+.25){n++;step='away';c=0;}
   }else{
    // Up over the edge, then he stands on the card.
    up=c<.24?up+(-.22-up)*clamp(c/.24):-.22*(1-ease(clamp((c-.24)/.2)));if(c>=.24){delete l.cut;b.lean(0);}l.glad=true;if(c<.5){l.pose=target('air',b.t,b.drag);l.limbs={...all};l.floating=true;}
    if(c>=.44&&c-dt<.44){b.puff(5);b.bump(-2);b.rig.start('hop',.38,1.15);}if(c>.5)l.clips={hop:1};if(c>2)b.end();
   }
   b.want.y=up;return l;
  },
 };
}

/* He claps the living room dark by accident, and can't get the lights back on alone. */
function lights(b:Body):Game{
 const img=document.querySelector<HTMLElement>('.ls-media>img');let c=0,taps=0,clap=9,over=0,alone=false;
 const glow=(v:string)=>{if(img){img.style.transition='filter .55s';img.style.filter=v;}};
 const hit=()=>{taps++;clap=0;b.pop(b.at.x,b.at.y-b.H*.62);if(taps===1)glow('brightness(.6) saturate(.85)');else{glow('brightness(1.16) saturate(1.08)');over=.001;b.say('Lights on!',.2,2.2);if(!alone)b.win();}};
 return {
  tap(){if(c>1.3&&taps<2)hit();},
  stop(){if(!img)return;img.style.filter='none';setTimeout(()=>{img.style.removeProperty('filter');img.style.removeProperty('transition');},600);},
  frame(dt){
   c+=dt;clap+=dt;const p=b.spot();if(p){b.at.x=p.x;b.at.y=p.y;}const l=b.look();
   if(c>=.45&&c-dt<.45)clap=0;if(c>=.8&&c-dt<.8){glow('brightness(.24) saturate(.6)');b.say('Oops!',.1,1);}
   if(clap<.62){l.pose=gesture(l.pose,'clap',clap);l.limbs={...all,legs:0};}
   else if(c>1&&!over){l.look={x:Math.sin(c*2.6)*.5,y:-.1};l.wow=true;}
   if(c>1.6&&taps<2)b.ask(taps?'Once more!':'Lights on!',taps?'Clap again':'Clap with me: tap twice');
   if(taps<2&&c>10&&clap>.9){alone=true;hit();}
   if(over){over+=dt;l.glad=true;if(over>.9)b.end('dance');}
   return l;
  },
 };
}

/* Up high, down low, too slow. */
function five(b:Body):Game{
 let c=0,step:'high'|'low'|'end'='high',slap=9;const hand=b.palm.clone(),page=()=>({x:b.at.x-.2*b.H,y:b.at.y-.98*b.H});
 return {
  wide:.9,
  tap(){
   if(step==='high'&&c>.4){const p=page();b.pop(p.x,p.y);b.bump(-2.4);slap=0;step='low';c=-.5;b.say('Nice one!',0,1);}
   else if(step==='low'&&c>.35){step='end';c=0;b.bump(1.5);b.say('Too slow! Ha ha!',.1,2.2);b.win();}
  },
  stop(){b.lean(0);},
  frame(dt){
   c+=dt;slap+=dt;const p=b.spot();if(p){b.at.x=p.x;b.at.y=p.y;}const l=b.look({turn:-.12});
   if(step==='end'){l.glad=true;if(c>=.35&&c-dt<.35)b.rig.start('hop',.38,1.15);if(c>.35)l.clips={hop:1};if(c>2)b.end('clap');return l;}
   if(step==='high'){hand.set(-.34,1.06+Math.sin(b.t*5)*.02,.24);l.right=hand;if(c>.4)b.ask('High five!','Up high',.62);}
   else if(c>0){hand.set(-.42,.44+Math.sin(b.t*5)*.02,.26);l.right=hand;l.look={x:-.3,y:.18};if(c>.35)b.ask('Down low!','Tap my hand',.62);}
   else{l.right=hand;b.lean(-.1*Math.exp(-slap*8));}
   if(c>11)b.end('wave');
   return l;
  },
 };
}

/* The logo row speeds up under him, and old switches ride along on it. */
function jump(b:Body):Game{
 const row=document.querySelector<HTMLElement>('.marquee ul')?.getAnimations()[0],GOAL=3;
 let c=0,on=false,h=0,v=0,air=false,made=0,gap=.9,over=0,pace=1;const boxes:{el:HTMLElement;x:number;hit:boolean;past:boolean}[]=[];
 const drop=(x:number)=>{const el=document.createElement('i');el.className='mb-old';el.style.setProperty('--s',`${b.H*.3}px`);document.body.appendChild(el);boxes.push({el,x,hit:false,past:false});};
 return {
  wide:2.4,
  tap(){if(!on){on=true;b.say('Go!',0,.9);return;}if(!air&&!over){air=true;v=4.3;b.bump(1.4);b.puff(3);}},
  stop(){boxes.forEach(x=>x.el.remove());if(row)row.playbackRate=1;b.want.y=0;},
  frame(dt){
   c+=dt;const p=b.spot();if(p){b.at.y=p.y;b.at.x+=(b.vw*(b.vw<834?.3:.57)-b.at.x)*(1-Math.exp(-2*dt));}
   const rate=on&&!over?clamp(b.H*2.7/44,3,8):1;pace+=(rate-pace)*(1-Math.exp(-2.4*dt));if(row)row.playbackRate=pace;
   const run=Math.abs(b.belt)/b.H,l=b.look({turn:run>.12?1.25:0,snap:true}),go=clamp(run/.12),fast=clamp((run-.85)/.8);l.clips={idle:1-go,walk:go*(1-fast),run:go*fast};
   b.rig.rate('walk',clamp(run/b.rig.pace.walk,.55,2.3));b.rig.rate('run',clamp(run/b.rig.pace.run,.7,1.6));
   if(air){v-=13*dt;h=Math.max(0,h+v*dt);l.clips={jump:1};b.rig.scrub('jump',.7+clamp((4.3-v)/8.6)*.42);l.wow=true;if(!h&&v<0){air=false;v=0;b.bump(-1.6);b.puff(3);}}
   b.want.y=-h;
   if(!on){b.ask('Race me!','Tap to play');if(c>14)b.end('wave');return l;}
   if(over){over+=dt;l.glad=true;if(over>=.6&&over-dt<.6)b.rig.start('hop',.38,1.15);if(over>.6)l.clips={hop:1};if(over>2.4)b.end();return l;}
   if(pace>rate*.75)gap-=dt;
   if(gap<0&&made+boxes.filter(x=>!x.past).length<GOAL+1){drop(b.vw+b.H*.4);gap=1.75+Math.random()*.7;}
   for(const x of boxes){
    if(!x.hit){x.x+=b.belt*dt;x.el.style.transform=`translate(${x.x-b.H*.12}px,${b.at.y-b.H*.3}px)`;}
    const d=(x.x-b.at.x)/b.H;
    if(!x.hit&&!x.past&&Math.abs(d)<.17&&h<.24){x.hit=x.past=true;b.bump(-2.6);b.say('Oof! Again!',0,1.1);x.el.animate([{opacity:1},{opacity:0,transform:`translate(${x.x-b.H*1.1}px,${b.at.y+b.H*.9}px) rotate(-240deg)`}],{duration:620,easing:'ease-in',fill:'forwards'});}
    else if(!x.past&&d<-.22){x.past=true;if(++made>=GOAL){over=.001;b.say('We did it!',.2,2);b.win();boxes.forEach(o=>o.el.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}));}else b.say(['','One!','Two!'][made],0,.8);}
   }
   for(let i=boxes.length-1;i>=0;i--)if(boxes[i].x<-b.H||boxes[i].hit&&boxes[i].el.getAnimations().every(a=>a.playState==='finished')){boxes[i].el.remove();boxes.splice(i,1);}
   if(!over)b.ask('Jump!',`${made} of ${GOAL}`,1.7);if(c>60)b.end();
   return l;
  },
 };
}

/* Phones: the first window is a simple hello. */
function hello(b:Body):Game{
 let c=0;return {
  tap(){b.say('Hi! Let’s light up the home.',.1,3);b.win();b.end('wave');},
  frame(dt){c+=dt;const p=b.spot();if(p){b.at.x=p.x;b.at.y=p.y;}b.want.set(0,.375,.02);const l=b.look({pose:target('sit',b.t,b.drag),limbs:{...all,spine:.35},floating:true,turn:-.28,glad:true});if(c%2.4<1.4)l.pose=gesture(l.pose,'wave',c);b.ask('Hello!','Tap me',.42);return l;},
 };
}

export const PLAY:Partial<Record<GameId,(b:Body)=>Game>>={
 hello,hide,lights,five,jump,
 finish:b=>tug(b,{side:1,text:'Help me!',alone:9,done(){
  list('.ps-tabs button').find(x=>/finish/i.test(x.textContent??''))?.click();
  setTimeout(()=>{const s=list('.ps-swatches button').filter(x=>x.getAttribute('aria-checked')!=='true'),pick=s[Math.floor(Math.random()*s.length)];pick?.click();b.say(pick?.title?`${pick.title}! Surprise!`:'Surprise!',.1,2.4);},160);
 }}),
 row:b=>tug(b,{side:1,text:'So heavy!',alone:9,give:k=>b.nudge('.rail',-k*7,0),done(){
  const rail=document.querySelector<HTMLElement>('.rail');if(rail&&rail.scrollLeft+rail.clientWidth>rail.scrollWidth-8)rail.scrollTo({left:0,behavior:'smooth'});else list('.rail-nav button')[1]?.click();
  b.say('Fresh ones for you!',.2,2.2);
 }}),
};
