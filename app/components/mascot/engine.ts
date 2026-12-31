import { AmbientLight, Box3, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, Quaternion, Scene, SphereGeometry, Vector3, WebGLRenderer, type Material } from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { DOOR, DOOR_YAW, DOOR_Z, Door } from './door';
import { FACE, liveFace } from './face';
import { Cape, Stars } from './hero';
import { PLAY, crouch, type Edge, type Game, type Look, type Point } from './games';
import { allLit, isLit, light, now, reveal, seek, type GameId } from './progress';
import { Rig, gesture, target, type Act, type Clip } from './rig';
import { COPY, STATIONS, type Station } from './stations';
import { makeStunts, type Stage } from './stunts';
import { cdn } from '../../../lib/media';
import { ALONE, CTA, PHONE, STAND, Tackle, WIDE as ACT_WIDE, strain, type Step } from './tug';
import { due, openPopup } from '../popups/open';

// gone: off the page. enter, leave: coming and going, through his door, from behind an edge or on the swing. air: a short hop. show: the opening act. play: one of the small games. stunt: picked up or thrown.
type Mode='gone'|'enter'|'leave'|'air'|'swing'|'sit'|'walk'|'belt'|'show'|'play'|'stunt';
type Way='door'|'peek'|'swing'|'poof';
const WIDE=3,UP=2,DOWN=1.5; // canvas size around the anchor point, in body heights
const FRONT=.13,LEAN=-.1; // how far his face comes forward, in body heights, and how the glass leans over him: his belly and knees come further
const SEAT=.375;  // height of his seat above his feet, in body heights
const ROPE=.8;    // swing rope length
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=(k:number)=>k*k*(3-2*k),ALL={spine:1,armL:1,armR:1,legs:1};

/* Top edge of an element in screen pixels, also when it is turned. */
function topEdge(el:HTMLElement,deg=0):Edge{
 const r=el.getBoundingClientRect();if(!deg)return {ax:r.left,ay:r.top,bx:r.right,by:r.top,el};
 const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a),w=el.offsetWidth/2,h=el.offsetHeight/2,x=r.left+r.width/2,y=r.top+r.height/2;
 return {ax:x-w*c+h*s,ay:y-w*s-h*c,bx:x+w*c+h*s,by:y+w*s-h*c,el};
}
const shown=(el:HTMLElement)=>el.offsetWidth>0&&el.offsetHeight>0;
function edges(s:Station):Edge[]{
 const all=[...document.querySelectorAll<HTMLElement>(s.sel)].filter(shown).map(el=>topEdge(el,s.angle?.(el)));
 if(s.angle||!all.length)return all;
 const first=Math.min(...all.map(e=>e.ay));return all.filter(e=>e.ay<first+14);
}
/* The highest edge under x. */
function ground(list:Edge[],x:number){
 let best:{y:number;slope:number;el:HTMLElement}|null=null;
 for(const e of list)if(x>=e.ax&&x<=e.bx){const slope=(e.by-e.ay)/(e.bx-e.ax||1),y=e.ay+(x-e.ax)*slope;if(!best||y<best.y)best={y,slope,el:e.el};}
 return best;
}
/* The widest stretch he can walk without covering the section's heading or intro text. */
function clearRun(list:Edge[],height:number):[number,number]{
 const min=Math.max(8,Math.min(...list.map(e=>e.ax))),max=Math.min(document.documentElement.clientWidth-8,Math.max(...list.map(e=>e.bx))),y=Math.min(...list.map(e=>Math.min(e.ay,e.by))),half=height*.36;
 const blocked:[number,number][]=[],section=list[0].el.closest('section');
 section?.querySelectorAll<HTMLElement>(COPY).forEach(t=>{const g=document.createRange();g.selectNodeContents(t);for(const r of g.getClientRects())if(r.bottom>y-height*1.36&&r.top<y)blocked.push([r.left-half,r.right+half]);});
 let best:[number,number]=[min,min],at=min+half;
 for(const [a,b] of [...blocked.sort((p,q)=>p[0]-q[0]),[max-half,Infinity] as [number,number]]){if(a-at>best[1]-best[0])best=[at,a];at=Math.max(at,b);}
 return best[1]-best[0]>height*.2?best:[min+half,max-half];
}
/* Keeps x at least m inside the card nearest to it. */
const onCard=(list:Edge[],x:number,m:number)=>{let best=x,far=Infinity;for(const e of list){const at=clamp(x,Math.min(e.ax+m,(e.ax+e.bx)/2),Math.max(e.bx-m,(e.ax+e.bx)/2));if(Math.abs(at-x)<far){far=Math.abs(at-x);best=at;}}return best;};

export async function startMascot(root:HTMLElement){
 const canvas=root.querySelector('canvas')!,say=root.querySelector<HTMLElement>('.mb-say')!,hit=root.querySelector<HTMLElement>('.mb-hit')!,help=root.parentElement!.querySelector<HTMLElement>('.mb-help')!,sign=root.parentElement!.querySelector<HTMLElement>('.mb-sign')!;
 const draco=new DRACOLoader();draco.setDecoderPath({js:'/media/draco/draco_wasm_wrapper.js',wasm:'/media/draco/draco_decoder.wasm'});
 const gltf=await new GLTFLoader().setDRACOLoader(draco).loadAsync(cdn('/media/mascot/heseos-boy-v3.glb'));draco.dispose();
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene3d=new Scene(),camera=new OrthographicCamera(-WIDE/2,WIDE/2,UP,-DOWN,-5,5);camera.position.z=2;renderer.localClippingEnabled=true;
 scene3d.add(new AmbientLight('#fff',.7),new HemisphereLight('#fffaf2','#b9a48f',1.9));
 const key=new DirectionalLight('#fff',1.7);key.position.set(-1,2,3);const rim=new DirectionalLight('#ffb56b',1.6);rim.position.set(2,1,-2);scene3d.add(key,rim);

 const boy=gltf.scene;boy.updateMatrixWorld(true);
 const box=new Box3().setFromObject(boy),tall=box.max.y-box.min.y;if(Math.abs(tall-1)>.2)boy.scale.multiplyScalar(1/tall);
 const door=new Door();
 boy.traverse(o=>{o.frustumCulled=false;const m=(o as Mesh).material as MeshStandardMaterial|undefined;if(m){m.metalness=0;m.roughness=.75;m.clippingPlanes=[door.cut];liveFace(m);}});
 const rig=new Rig(boy,gltf.animations);
 // pivot sits on the anchor point and swings; turn faces him left or right about whatever point of him is attached there.
 const pivot=new Group(),turn=new Group();turn.add(boy);pivot.add(turn);scene3d.add(pivot);
 const swing=new Group(),rope=new MeshStandardMaterial({color:'#f4dcc0',roughness:.9}),wood=new MeshStandardMaterial({color:'#f05a28',roughness:.5});
 for(const x of [-.19,.19]){const m=new Mesh(new CylinderGeometry(.008,.008,ROPE,6),rope);m.position.set(x,-ROPE/2,.02);swing.add(m);}
 const plank=new Mesh(new RoundedBoxGeometry(.46,.035,.2,2,.012),wood);plank.position.set(0,-ROPE-.02,.03);swing.add(plank);pivot.add(swing);
 const tackle=new Tackle();tackle.group.visible=false;scene3d.add(tackle.group);door.group.visible=false;scene3d.add(door.group);
 const cape=new Cape(),stars=new Stars();turn.add(cape.group);scene3d.add(stars.group);
 // Little puffs of dust under his shoes when he lands.
 const dust=Array.from({length:7},(_,i)=>{const m=new Mesh(new SphereGeometry(.05,8,6),new MeshBasicMaterial({color:'#e9dfd2',transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene3d.add(m);return {m,a:(i-3)/3,born:-9};});

 // room: how much larger than usual the canvas is.
 let H=100,vw=0,vh=0,room=1;
 const fit=(k=room)=>{room=k;camera.left=-WIDE/2*k;camera.right=WIDE/2*k;camera.top=UP*k;camera.bottom=-DOWN*k;camera.updateProjectionMatrix();renderer.setSize(Math.round(H*WIDE*k),Math.round(H*(UP+DOWN)*k));};
 const resize=()=>{vw=document.documentElement.clientWidth;vh=innerHeight;H=vw<834?62:clamp(vw*.078,94,122);renderer.setPixelRatio(Math.min(devicePixelRatio,2));fit();run=null;};

 // t counts seconds; `at` is his feet while he walks or hops, and the point he is attached to otherwise.
 let mode:Mode='gone',station:Station|null=null,seat:HTMLElement|null=null,t=0,since=0,dir=1,walkX=0,speed=0,run:[number,number]|null=null,pause=0;
 let yaw=0,squash=0,squashV=0,tilt=0,tiltV=0,lastX=0,lastV=0,leanTo=0;
 let scrollV=0,still=0,check=0,sayUntil=0,sayAt=0,nextIdle=0,landed=-9,gameAt=0,tricks=0,partyAt=0;
 let goal:{el:HTMLElement;done:boolean}|null=null,act:{kind:Act;from:number;until:number}|null=null;
 let blinkAt=2,blinks=0,sitX:number|null=null,rowX=0,beltV=0;
 const greeted=new Set<string>(),at:Point={x:0,y:-200},align=new Vector3(),want=new Vector3(),palm=new Vector3(),drag={side:0,front:0},dragV={side:0,front:0},hair={x:0,y:0,vx:0,vy:0,px:0,py:0};
 let hop:{from:Point;to:()=>Point|null;time:number;dur:number;rise:number;flip:number;ready:number;land:()=>void}|null=null;
 const mouse={x:-999,y:-999,seen:false};let touch=false,lastScroll=scrollY;
 let trip:{way:Way;out:boolean;clock:number;/* From the bottom of the screen, not from a card. */free?:boolean}|null=null,sill:{x:number;clock:number;out:boolean}|null=null,shrink=1,behind=0;
 let game:{id:GameId;play:Game}|null=null,tag:{n:number;from:number;ready:number;to:number|null}|null=null;const tried=new Map<GameId,number>();
 let dare:{runs:number;to:number|null;ready:number;until:number}|null=null,dareAt=9,press:{x:number;y:number;id:number;held:boolean}|null=null,originX=0,originY=0,leftW=0,rubber=0;
 // The opening act. `clock` only runs while nothing covers the page, so he never carries on behind a pop-up.
 let show:{step:Step;clock:number;tall:number;from:Point;slip:number;done:boolean}|null=null,stage:'demo'|'phone'|'done'=isLit('phone')?'done':isLit('demo')?'phone':'demo',grip=0,rightW=0,helped=false;
 const askAt:Point={x:-99,y:-99},grab=new Vector3(),hand=new Vector3(),tied=new Vector3(),right=new Vector3(),left=new Vector3(),va=new Vector3(),vb=new Vector3(),vc=new Vector3(),vd=new Vector3(),spinBack=new Quaternion();
 const onFeet=()=>mode==='walk'||mode==='belt'||mode==='air';
 const settled=()=>mode==='swing'||mode==='sit'||mode==='walk'||mode==='belt';

 /* Cards give a little under his feet and spring back. */
 const dips=new Map<HTMLElement,{v:number;s:number;on:boolean}>();
 const dip=(el:HTMLElement|null,hit=0)=>{for(const d of dips.values())d.on=false;if(!el)return;const d=dips.get(el)??{v:0,s:0,on:true};d.on=true;d.s+=hit;dips.set(el,d);};
 const settle=(dt:number)=>{for(const [el,d] of dips){d.s+=((d.on?4:0)-d.v)*220*dt-d.s*13*dt;d.v+=d.s*dt;if(!d.on&&Math.abs(d.v)<.1&&Math.abs(d.s)<1){el.style.removeProperty('translate');dips.delete(el);}else el.style.translate=`0 ${d.v.toFixed(2)}px`;}};
 const puff=(n=7)=>{dust.forEach((d,i)=>{if(i<n)d.born=t+Math.abs(d.a)*.03;});};

 /* On a wide photo he sits where he won't cover the section's text. Kept as a share of the width, so it survives a resize. */
 const seatShare=(s:Station)=>{const el=document.querySelector<HTMLElement>(s.sel);if(s.act!=='sit'||s.id==='demo'||!el||el.offsetWidth<H*4)return null;const e=topEdge(el),[a,b]=clearRun([e],H);return (clamp(e.ax+(e.bx-e.ax)*(s.x??.5),a,b)-e.ax)/(e.bx-e.ax||1);};
 const seatOf=(s:Station)=>s===station&&seat?.isConnected?seat:document.querySelector<HTMLElement>(s.sel);
 /* Where a station holds him right now, or null if it isn't on the page. */
 const spot=(s:Station):Point|null=>{
  if(s.act==='walk'){const list=edges(s);if(!list.length)return null;if(s!==station)return {x:(list[0].ax+list[list.length-1].bx)/2,y:Math.min(...list.map(e=>Math.min(e.ay,e.by)))};const g=ground(list,walkX);return g?{x:walkX,y:g.y}:null;}
  const el=seatOf(s);if(!el||!shown(el))return null;const r=el.getBoundingClientRect();if(s.act==='belt')return {x:vw*(s.x??.5),y:r.top};
  return s.act==='swing'?{x:r.left+r.width/2,y:r.bottom+1}:{x:clamp(r.left+r.width*(s===station&&sitX!==null?sitX:s.x??.5),H*.3,vw-H*.3),y:r.top};
 };
 const usable=(s:Station,p:Point)=>{const ease=s===station?.25*H:0;return s.act==='swing'?p.y>0&&p.y<vh-H*1.15:p.y>H*(s.act==='sit'?.7:1)+(s.top?0:72)-ease&&p.y<vh-24+ease;};
 /* He stays where he is for as long as he can be seen well there. The game asked for on the house goes first. */
 const choose=():Station|null=>{
  let best:Station|null=null,score=Infinity;const wish=now().want;
  for(const s of STATIONS){
   if(s.media&&!matchMedia(s.media).matches)continue;if(s.top&&scrollY>20)continue;
   const p=spot(s);if(!p||!usable(s,p))continue;
   const d=wish&&s.game===wish?-2:s===station?-1:s.top?0:Math.abs(p.y-vh*.55);if(d<score){score=d;best=s;}
  }
  return best;
 };

 const speak=(text:string,wait=0,time=2.6)=>{say.textContent=text;sayAt=t+wait;sayUntil=t+wait+time;};
 const talk=(s:Station)=>{const text=matchMedia('(hover: hover)').matches?s.say:s.sayTouch;if(!text||greeted.has(s.id))return;greeted.add(s.id);speak(text,.9,5);};
 const hush=()=>{sayUntil=0;};
 /* Standing, he plays the recorded gesture; seated or on the move, only his arms and chest join in. */
 const react=(kind:Act)=>{
  const up=mode==='walk'||mode==='belt',time=!up?1.8:kind==='wave'?3.3:kind==='cheer'?1.75:kind==='dance'?3.8:1.7;act={kind,from:t,until:t+time};nextIdle=t+time+4+Math.random()*3;
  if(up){if(kind==='wave')rig.start('wave',.35,1.15);if(kind==='cheer'){rig.start('hop',.38,1.15);}if(kind==='dance')rig.start('dance',.5,1.1);}
 };
 const detach=()=>{dip(null);hush();run=null;goal=null;act=null;speed=0;tag=null;dare=null;};
 const pending=(id?:GameId)=>!!id&&!isLit(id)&&(now().want===id||t-(tried.get(id)??-99)>60);
 const arrive=(s:Station)=>{mode=s.act;trip=null;run=null;since=t;speed=0;pause=t+1;nextIdle=t+4;gameAt=t+1.1;dareAt=Math.max(dareAt,t+7);squashV-=1.6;if(s.act==='swing')tiltV+=1.2;if(!pending(s.game))talk(s);};

 /* Changes what `at` means without moving him on the screen: his feet from here on. */
 const toFeet=()=>{if(onFeet()||mode==='gone')return;const c=Math.cos(yaw),n=Math.sin(yaw);at.x-=(align.x*c+align.z*n)*H;at.y+=align.y*H;};
 /* A short hop: over the gap between two cards, or on the spot. He bends his knees first. */
 const jump=(to:()=>Point|null,land:()=>void,o:{rise:number;dur:number;flip?:number;ready?:number})=>{
  if(!to())return;toFeet();hop={from:{x:at.x,y:at.y},to,time:0,dur:o.dur,rise:o.rise,flip:o.flip??0,ready:o.ready??(mode==='walk'||mode==='belt'?.16:0),land};
  mode='air';since=t;dip(null);hush();act=null;
 };
 const touchDown=()=>{landed=t;puff(5);squashV-=2;if(mode==='walk'||mode==='belt'){rig.start('land',1.5,1.25);pause=t+.75;}};

 const look=(o:Partial<Look>={}):Look=>({pose:target('stand',t,drag),clips:{idle:1},limbs:{spine:0,armL:0,armR:0,legs:0},floating:false,turn:0,flip:0,look:{x:0,y:0},effort:0,quick:11,...o});
 const wayOf=(s:Station):Way=>s.act==='swing'?'swing':s.act==='sit'||s.angle?'peek':'door';
 const openDoor=(x:number,out:boolean)=>{sill={x,clock:0,out};};
 const vanish=()=>{trip=null;hop=null;mode='gone';station=null;since=t;shrink=1;behind=0;leanTo=0;detach();};
 const enter=(s:Station)=>{
  station=s;seat=document.querySelector<HTMLElement>(s.sel);detach();sitX=seatShare(s);hop=null;shrink=1;tilt=tiltV=squash=squashV=leanTo=0;
  // He turns up near the visitor's cursor, but not on top of it.
  if(s.act==='walk'){const list=edges(s);run=clearRun(list,H);const mid=(run[0]+run[1])/2,x=mouse.seen?mouse.x+(mouse.x>mid?-1.8:1.8)*H:run[0]+(run[1]-run[0])*(.3+Math.random()*.4);walkX=onCard(list,clamp(x,run[0],Math.max(run[0],run[1])),H*.44);dir=walkX<mid?1:-1;}
  if(s.game==='hide'&&pending(s.game)&&!s.top){align.set(0,1.2,0);const p=spot(s);if(p){at.x=p.x;at.y=p.y;}play(s.game);return;}
  const way=wayOf(s);trip={way,out:false,clock:0};mode='enter';since=t;yaw=way==='door'?DOOR_YAW:0;align.set(0,way==='peek'?1.2:way==='swing'?-.12:0,0);
  const p=spot(s);if(p&&way==='door')openDoor(p.x,false);
 };
 /* Off to somewhere else. When there is no time for a proper exit he goes in a puff of dust. */
 const leave=(quick=false)=>{
  const way=quick||!station?'poof':wayOf(station);
  stop();detach();trip={way,out:true,clock:0};mode='leave';since=t;if(way==='poof')puff(7);if(way==='door')openDoor(at.x,true);
 };
 /* On the swing, let down from under the button or wound back up. k: how much of the rope is out. */
 const winch=(o:Look,k:number)=>{o.pose=target('swing',t,drag);o.floating=true;o.limbs={...ALL,spine:.4};o.snap=true;o.cut={side:'above',slope:0};want.set(0,-.12+(SEAT+ROPE+.12)*k,0);};
 /* Through the door. */
 const pass=(o:Look,c:number,out:boolean)=>{
  const d=out?DOOR.out:DOOR.in,moving=c>d.walk&&c<d.done;behind=Door.depth(c,out);want.set(0,0,0);o.snap=true;o.turn=DOOR_YAW;o.glad=true;o.quick=16;
  if(moving){o.clips={walk:1};rig.rate('walk',out?-1.5:1.5);}if(out&&c<d.done){o.pose=gesture(o.pose,'wave',c);o.limbs.armL=1;}
 };
 const travel=(dt:number):Look=>{
  const w=trip!,o=look(),p=w.free?{x:at.x,y:floor()}:station&&spot(station);w.clock+=dt;const c=w.clock,rest=station?.act==='sit'?SEAT:0;
  if(w.way==='poof'){want.copy(align);o.snap=true;o.wow=true;shrink=1-ease(clamp(c/.2));if(c>.55)vanish();return o;}
  if(!p||w.out&&(at.y<-H*.2||at.y-H*1.1>vh)){vanish();return o;}
  if(w.way!=='door'||!w.out||station?.act!=='belt')at.x=p.x;at.y=p.y;
  if(w.way==='swing'){winch(o,w.out?1-ease(clamp(c/.45)):1-Math.exp(-c*5.5)*Math.cos(c*7));if(w.out?c>.45:c>1){if(w.out)vanish();else{align.copy(want);arrive(station!);}}}
  else if(w.way==='door'){pass(o,c,w.out);if(w.out?c>DOOR.out.end:c>DOOR.in.done){behind=0;if(w.out)vanish();else arrive(station!);}}
  else{
   // Peekaboo: up from behind the edge, a look around, then over it. The other way round when he goes.
   const slope=station!.act==='walk'?ground(edges(station!),walkX)?.slope??0:0,cut={side:'below' as const,slope};o.snap=true;let y=rest;
   if(w.out){y=c<.15?rest+(-.16-rest)*ease(c/.15):-.16+1.36*clamp((c-.15)/.24)**2;if(c>.15)o.cut=cut;if(c>.42){vanish();return o;}}
   else if(c<1){y=1.2-.62*ease(clamp(c/.3));o.cut=cut;o.look={x:c>.3?Math.sin((c-.3)*8)*.55:0,y:0};}
   else if(c<1.2){y=.58-.76*ease((c-1)/.2);o.cut=cut;}
   else{y=-.18+(rest+.18)*ease(clamp((c-1.2)/.22));if(c>1.42){align.set(0,rest,0);arrive(station!);touchDown();return o;}}
   if(w.out||c>1){o.pose=target(c>1.25&&rest?'sit':'air',t,drag);o.limbs={...ALL};o.floating=true;}o.glad=true;want.set(0,y,0);
  }
  return o;
 };

 const walk=(dt:number)=>{
  const s=station!,list=edges(s);if(!list.length)return;
  if(!run){run=clearRun(list,H);if(walkX<run[0])dir=1;else if(walkX>run[1])dir=-1;}
  const lo=Math.max(H*.3,Math.min(...list.map(e=>e.ax))+4),hi=Math.min(vw-H*.3,Math.max(...list.map(e=>e.bx))-4);walkX=clamp(walkX,lo,hi);
  const g=ground(list,walkX);if(g){at.x=walkX;at.y=g.y;dip(g.el);}else at.y=Math.min(...list.map(e=>e.ay));
  // He speeds up and slows down instead of starting and stopping dead.
  let to:number|null=null,top=H*rig.pace.walk*1.05;
  if(goal&&!goal.el.isConnected)goal=null;
  if(t-landed<.55)to=null;
  else if(tag||dare){const d=(tag??dare)!;if(d.to!==null){to=clamp(d.to,lo,hi);top=H*4.3;if(Math.abs(to-walkX)<7){d.to=null;d.ready=t+(tag?.35:.12);to=null;speed*=.4;}}}
  else if(goal){const r=goal.el.getBoundingClientRect();to=clamp(r.left+r.width/2,lo,hi);top=H*2.7;if(Math.abs(to-walkX)<5&&Math.abs(speed)<30){if(!goal.done){goal.done=true;react('cheer');}else if(!act){goal=null;pause=t+.3;}to=null;}}
  else if(!act&&t>pause){const out=walkX<run[0]-H*.3||walkX>run[1]+H*.3;if(out)top=H*2;to=walkX<run[0]?run[0]+4:walkX>run[1]?run[1]-4:dir>0?run[1]:run[0];if(Math.abs(to-walkX)<6){dir=-dir;pause=t+1.6;to=null;}}
  const wish=to===null?0:Math.sign(to-walkX)*Math.min(top,Math.max(12,Math.abs(to-walkX)*3.4));
  speed+=(wish-speed)*(1-Math.exp(-(wish===0?11:goal||tag||dare?8:4.5)*dt));if(Math.abs(speed)<1.5&&!wish)speed=0;
  const next=walkX+speed*dt;if(speed===0||ground(list,next)){walkX=next;return;}
  // A gap between two cards: hop over it, keeping his pace.
  const way=speed>0?1:-1;for(let k=next,n=0;n<14&&k>lo&&k<hi;k+=way*4,n++)if(ground(list,k+way*9)){const x=k+way*9,keep=goal,was=speed,on=tag,fast=!!keep||!!tag||!!dare;jump(()=>{walkX=x;return spot(s);},()=>{mode='walk';goal=keep;tag=on;speed=was*.7;squashV-=1.2;puff(3);dip(ground(edges(s),x)?.el??null,80);},{rise:fast?H*.3:H*.22,dur:fast?.32:.46,ready:fast?0:.1});return;}
  dir=-dir;speed=0;pause=t+1;
 };

 const covered=()=>document.body.style.overflow==='hidden'||!!document.querySelector('dialog[open],.hdr.open');
 /* The button beside him, for as long as it is asked for every frame. */
 let asked=false;const ask=(text:string,hint:string,rise=1.28,to?:Point,flip?:boolean)=>{
  if(covered())return;asked=true;const [b,s]=help.children as unknown as HTMLElement[];if(b.textContent!==text)b.textContent=text;if(s.textContent!==hint)s.textContent=hint;
  if(to){place(flip?to.x:to.x-help.offsetWidth,to.y,flip,flip===undefined?3:.5);return;}
  const w=help.offsetWidth,left=at.x-.42*H-w>10,x=left?at.x-.42*H-w:at.x+.42*H,y=clamp(at.y-rise*H-help.offsetHeight*.5,station?.top?8:76,vh-help.offsetHeight-8);place(x,y,!left);
 };
 const place=(x:number,y:number,flip=false,least=3)=>{if(Math.hypot(x-askAt.x,y-askAt.y)<=least)return;askAt.x=x;askAt.y=y;help.classList.toggle('flip',flip);help.style.transform=`translate(${Math.round(clamp(x,8,vw-help.offsetWidth-8))}px,${Math.round(y)}px)`;};
 const nudge=(sel:string,x:number,y:number)=>{const el=document.querySelector<HTMLElement>(sel);if(el){if(x||y)el.style.translate=`${x.toFixed(1)}px ${y.toFixed(1)}px`;else el.style.removeProperty('translate');}};
 const pop=(x:number,y:number)=>{const el=document.createElement('i');el.className='mb-pop';el.style.left=`${x}px`;el.style.top=`${y}px`;document.body.appendChild(el);setTimeout(()=>el.remove(),520);};
 const won=(id:GameId)=>{light(id,{x:clamp(at.x,20,vw-20),y:clamp(at.y-H*.6,20,vh-20)});if(allLit())partyAt=t+2.6;};

 /* The nearest place to x on the cards of the section he belongs to, if it can be seen. */
 const home=(x:number):Point|null=>{
  let p=station&&spot(station);if(!station||!p||!usable(station,p)){const s=choose();if(s!==station){station=s;seat=s?document.querySelector<HTMLElement>(s.sel):null;sitX=s?seatShare(s):null;run=null;p=s&&spot(s);}}
  const s=station;if(!s||!p||s.act==='swing')return null;
  if(s.act==='walk'){const list=edges(s),hx=onCard(list,clamp(x,H*.35,vw-H*.35),H*.3),g=ground(list,hx);return g&&hx>H*.2&&hx<vw-H*.2?{x:hx,y:g.y}:null;}
  const r=seatOf(s)!.getBoundingClientRect(),m=Math.min(H*.35,r.width/2);return {x:clamp(x,Math.max(r.left+m,H*.3),Math.min(r.right-m,vw-H*.3)),y:r.top};
 };
 const body:Stage={
  at,want,grab,tied,palm,rig,tackle,drag,get t(){return t;},get H(){return H;},get vw(){return vw;},get yaw(){return yaw;},get belt(){return beltV;},
  look,spot:()=>station&&spot(station),edge:topEdge,ask,say:(x,w,l)=>speak(x,w,l),nudge:(q,x,y)=>nudge(q,x,y),puff,pop,bump:v=>{squashV+=v;},lean:(a,go)=>{leanTo=a;if(go){tilt=a;tiltV=0;}},
  win:()=>{if(game)won(game.id);},end:a=>stop(a),
  get vh(){return vh;},get mouse(){return mouse.seen&&!touch?mouse:null;},get top(){return Math.max(0,document.querySelector('.hdr')?.getBoundingClientRect().bottom??0);},get floor(){return floor();},home,room:k=>{if(k!==room)fit(k);},
  settle:x=>{const s=station!;free();at.x=walkX=x;if(s.act==='sit'){const r=seatOf(s)!.getBoundingClientRect();sitX=(x-r.left)/(r.width||1);}align.set(0,0,0);arrive(s);gameAt=t+2.6;dareAt=t+18;},
  exit:()=>{free();station=null;trip={way:'door',out:true,clock:0,free:true};mode='leave';since=t;openDoor(at.x,true);},
  thrown:()=>won('throw'),
 };
 const stunts=makeStunts(body),free=()=>{root.classList.remove('stunt');delete document.documentElement.dataset.mascotAct;};
 /* Picks him up by whatever point is under the pointer. */
 const lift=(x:number,y:number)=>{
  if(tag)won('tag');const a=tilt,sx=(x-originX)/H,sy=(originY-y)/H;align.set(mode==='stunt'?0:align.x+sx*Math.cos(a)+sy*Math.sin(a),clamp(align.y-sx*Math.sin(a)+sy*Math.cos(a),0,1),0);
  detach();hop=null;mode='stunt';since=t;at.x=x;at.y=y;tilt=tiltV=leanTo=0;root.classList.add('stunt');document.documentElement.dataset.mascotAct='';reveal();return a;
 };
 const launch=()=>{const c=middle();lift(c.x,c.y);stunts.launch(c.x,c.y);};
 /* "Throw me!": he runs up and down with energy to spare, then waits to be picked up. */
 const beg=()=>{
  if(!dare)return;
  if(mode==='walk'&&dare.to===null&&dare.runs>0&&t>dare.ready){const list=edges(station!),lo=Math.max(H*.4,Math.min(...list.map(e=>e.ax))+H*.3),hi=Math.min(vw-H*.4,Math.max(...list.map(e=>e.bx))-H*.3),far=Math.min(hi-lo,H*6);dare.runs--;dare.to=clamp(walkX+(walkX-lo>hi-walkX?-far:far),lo,hi);}
  else if(settled()&&!act&&(!dare.runs||mode!=='walk')&&dare.to===null&&t>dare.ready+.7){dare.ready=t+2.4;react('cheer');}
  ask('Throw me!','Drag me and let go',mode==='swing'?-.6:mode==='sit'?.35:1.28);
  if(t>dare.until){dare=null;dareAt=t+35;}
 };
 const playable=(id:GameId)=>id==='tag'||id==='throw'||!!PLAY[id];
 const play=(id:GameId)=>{
  detach();tried.set(id,t);if(now().want===id)seek(null);reveal();
  if(id==='tag'){tag={n:0,from:t,ready:t+.6,to:null};return;}
  if(id==='throw'){dare={runs:3,to:null,ready:t,until:t+20};return;}
  mode='play';since=t;document.documentElement.dataset.mascotAct='';game={id,play:PLAY[id]!(body)};
 };
 /* Ends the game he is in, if any, and goes back to what he does at this station. */
 const stop=(a?:Act)=>{
  tag=null;if(!game)return;const g=game;game=null;g.play.stop?.();tackle.group.visible=false;leanTo=0;delete document.documentElement.dataset.mascotAct;
  if(!station)return;mode=station.act;since=t;run=null;speed=0;pause=t+1.4;nextIdle=t+6;gameAt=t+9;if(station.act==='walk')walkX=at.x;if(a)react(a);
 };

 /* Catch me: he darts off whenever the cursor comes close, or at the first two taps. After three times he is out of breath. */
 const dodge=()=>{if(!tag)return;const list=edges(station!),lo=Math.min(...list.map(e=>e.ax))+H*.3,hi=Math.min(vw-H*.3,Math.max(...list.map(e=>e.bx))-H*.3),way=mouse.seen&&mouse.x!==walkX?Math.sign(walkX-mouse.x):Math.random()<.5?-1:1;tag.n++;let x=walkX+way*H*(2.6+Math.random()*1.6);if(x<lo||x>hi)x=walkX-way*H*(3.2+Math.random()*1.6);tag.to=clamp(x,lo,hi);goal=null;act=null;puff(4);};
 const caught=()=>{const quick=tag!.n<3;tag=null;won('tag');react('cheer');speak(quick?'Wow, you are fast!':'You got me!',.1,2.4);pause=t+2.2;gameAt=t+9;};
 const chase=()=>{
  if(!tag||mode!=='walk')return;const c=middle(),tired=tag.n>=3&&tag.to===null;
  if(tag.to===null&&t-tag.from>.5)ask(tired?'Phew… you win!':tag.n?['','Missed me!','Too slow!'][tag.n]:'Catch me!',tired?'Tap to catch me':'Tap me if you can');
  if(!tired&&tag.to===null&&mouse.seen&&!touch&&t>tag.ready&&Math.abs(mouse.x-c.x)<H*1.05&&Math.abs(mouse.y-c.y)<H*.95)dodge();
  if(t-tag.from>45)tag=null;
 };
 /* A tap on him, or on the button beside him. */
 const poke=()=>{
  if(covered())return;
  if(mode==='show')assist();else if(game)game.play.tap();else if(mode==='stunt')stunts.tap();else if(dare)launch();else if(tag){if(touch&&tag.n<2&&tag.to===null)dodge();else caught();}
  else if(settled()){
   const s=station!;if(s.game&&!isLit(s.game)&&playable(s.game)){play(s.game);return;}
   const n=tricks++%3;if(s.act==='swing'){tiltV+=n%2?-5:5;speak(['Higher!','Wheee!','Again!'][n]);}
   else if(n===0){const x=walkX;jump(()=>{walkX=x;return spot(s);},()=>{arrive(s);if(s.act==='sit')align.set(0,0,0);touchDown();},{rise:H*.9,flip:1,dur:.85});speak('Wheee!');}
   else{react(n===1?'dance':'cheer');speak(n===1?'My best move!':'That tickles!');}
  }
 };
 const step=(to:Step)=>{if(show){show.step=to;show.clock=0;}};
 const floor=()=>vh-10;
 /* Where he stands to pull the phone button, or null when it isn't there. */
 const phoneSpot=()=>{const r=document.querySelector<HTMLElement>(PHONE)?.getBoundingClientRect();return r?.width?{x:r.left-H*.95,tieX:r.left+3,tieY:r.top+r.height/2}:null;};
 const mayPlay=()=>stage!=='done'&&scrollY<=20&&matchMedia(ACT_WIDE).matches&&vh>H*4.5&&!!phoneSpot();
 const begin=()=>{
  detach();greeted.delete('hero');document.documentElement.dataset.mascotAct='';const p=spot(station!)!;seek(null);
  mode='show';show={step:'raise',clock:0,tall:ROPE,from:{...at},slip:0,done:false};
  if(stage==='demo'){at.x=p.x;at.y=p.y+ROPE*H;align.set(0,SEAT,0);show.step='rise';}
 };
 /* Puts the page back as it was. */
 const tidy=()=>{show=null;grip=0;leanTo=0;tackle.group.visible=false;sign.classList.remove('on');nudge(CTA,0,0);nudge(PHONE,0,0);document.querySelector(PHONE)?.classList.remove('tugged');delete document.documentElement.dataset.mascotAct;};
 const assist=()=>{if(show?.step==='tug'){show.done=true;step('heave');}else if(show?.step==='tug2'){show.done=true;step('heave2');}};
 /* One frame of the act: moves him and says how he should look. */
 const perform=(dt:number):Look=>{
  const o=look(),s=show!;
  if(!covered())s.clock+=dt;const c=s.clock,cta=document.querySelector<HTMLElement>(CTA)?.getBoundingClientRect();
  leanTo=0;want.set(0,0,0);let hold=0;
  if(s.step==='down'||s.step==='free')o.quick=22;
  if(s.step==='rise'||s.step==='tug'||s.step==='heave'){
   const k=s.step==='tug'?strain(c):s.step==='heave'?1+clamp(c/.45,0,1)*.8+Math.sin(t*50)*.05:0;
   s.tall+=(STAND-s.tall)*(1-Math.exp(-6*dt));
   if(cta?.width){const base=cta.bottom-s.slip;s.slip=k*5;nudge(CTA,Math.sin(t*46)*k*.5,s.slip);at.x=cta.left+cta.width/2;at.y=base+1+s.tall*H;}
   crouch(o,want,.1+k*.42);o.pose.sx=-.05-.07*k;o.turn=-.95;o.look.y=-.24;o.effort=k;hold=c>.35||s.step!=='rise'?1:0;
   grab.set(-.29,.86-.2*k,.1);tied.set(-.29,s.tall-s.slip/H,.1);tackle.set(s.tall,tied,grab,yaw);
   if(s.step==='rise'&&c>1)step('tug');
   if(s.step==='tug'&&c>ALONE.demo)step('heave');
   if(s.step==='heave'&&c>.7){
    stage='phone';nudge(CTA,0,0);if(cta){sign.style.left=`${cta.left+cta.width/2}px`;sign.style.top=`${cta.bottom-s.slip-3}px`;}sign.classList.add('on');
    s.slip=0;at.y-=(.45-align.y)*H;align.set(0,.45,0);s.from={...at};step('fall');
   }
  }else if(s.step==='fall'){
   const k=Math.min(1,c/1.35),x1=H*1.15,y1=floor()-H*.4,up=vh*.28;
   at.x=s.from.x+(x1-s.from.x)*k;at.y=s.from.y-up*k+(y1-s.from.y+up)*k*k;want.set(0,.45,0);
   o.wow=true;o.pose=target('air',t,drag);o.floating=true;o.limbs={spine:1,armL:1,armR:1,legs:1};o.flip=Math.PI*2*k;o.turn=-.8;hold=1;
   // The cord comes away with him: he clutches the handle to his chest and the loose end streams out behind.
   {const a=o.flip+tilt,fx=Math.sin(yaw)*.27,fy=.13,vx=x1-s.from.x,vy=-up+2*(y1-s.from.y+up)*k,l=Math.hypot(vx,vy)||1,w=Math.sin(t*22)*.12;grab.set(fx*Math.cos(a)-fy*Math.sin(a),fx*Math.sin(a)+fy*Math.cos(a),Math.cos(yaw)*.27);tied.set(grab.x-(vx/l)*.85-(vy/l)*w,grab.y+(vy/l)*.85-(vx/l)*w,.1);tackle.set(0,tied,grab,yaw);}
   if(k===1){at.x=x1;at.y=floor();align.set(0,.4,0);rig.start('fall',.7,1.25);puff(7);squashV-=2.2;landed=t;step('down');speak('Oof!',.15,1.4);}
  }else if(s.step==='down'){
   o.clips={fall:1};
   // Helped by the visitor, he has pulled the free demo open for them. He waits on the ground until the form is closed.
   if(c>.8&&c-dt<=.8&&s.done){s.done=false;helped=true;openPopup('demo');}
   if(c>1.5){rig.start('getup',0,1.15);step('up');}
  }else if(s.step==='up'){
   o.clips={getup:1};tackle.set(0,null,grab,0);if(c>1.35){speed=0;step('run');reveal();if(helped){helped=false;won('demo');}}
  }else if(s.step==='raise'){
   // Back at the top after the first pull: up on the swing, then out of a door near the phone.
   if(cta?.width){at.x=cta.left+cta.width/2;at.y=cta.bottom+1;}winch(o,1-ease(clamp(c/.45)));if(c>.45){const p=phoneSpot();at.x=(p?.x??vw)-H*2.4;at.y=floor();align.set(0,0,0);tilt=tiltV=0;yaw=DOOR_YAW;behind=-.95;openDoor(at.x,false);step('door');}
  }else if(s.step==='door'){
   at.y=floor();pass(o,c,false);if(c>DOOR.in.done){behind=0;speed=0;step('run');}
  }else if(s.step==='bye'){
   at.y=floor();pass(o,c,true);if(c>DOOR.out.end){tidy();vanish();return o;}
  }else if(s.step==='run'){
   const p=phoneSpot();if(p){const d=p.x-at.x,top=clamp(H*3.6,280,460);speed+=(Math.sign(d)*Math.min(top,Math.max(14,Math.abs(d)*3.6))-speed)*(1-Math.exp(-6*dt));at.x+=speed*dt;if(Math.abs(d)<4){at.x=p.x;speed=0;step('grip');}}
   at.y=floor();const a=Math.abs(speed)/H,go=clamp(a/.12,0,1),fast=clamp((a-.85)/.8,0,1);o.clips={idle:1-go,walk:go*(1-fast),run:go*fast};rig.rate('walk',clamp(a/rig.pace.walk,.55,2.3));rig.rate('run',clamp(a/rig.pace.run,.7,1.7));o.turn=go>.1?Math.sign(speed)*1.3:0;
  }else{
   const p=phoneSpot(),k=s.step==='tug2'?strain(c):s.step==='heave2'?1+clamp(c/.45,0,1)*.9+Math.sin(t*50)*.05:0;
   if(s.step==='free'){
    // It gives way: he stumbles back a few steps and stays on his feet.
    if(p)at.x=p.x-H*.5*(1-Math.exp(-c*6));leanTo=c<.35?.2:0;o.clips=c>.45?{hop:1}:{idle:1};if(c>.45&&c-dt<=.45)rig.start('hop',.38,1.15);o.glad=true;o.turn=c<.4?.9:.3;tackle.set(0,null,grab,0);
    // Asked for by the visitor it always opens; on its own only for someone who hasn't closed it or sent a form lately.
    if(c>.9&&c-dt<=.9){if(s.done)won('phone');if(s.done||due('call'))openPopup('call');else document.querySelector(PHONE)?.classList.add('tugged');}
    if(c>3){stage='done';document.querySelector(PHONE)?.classList.remove('tugged');openDoor(at.x,true);tackle.group.visible=false;step('bye');}
   }else{
    if(p){at.x=p.x-k*5;at.y=floor();nudge(PHONE,-k*5,Math.sin(t*46)*k*.6);tied.set((p.tieX-at.x)/H,(at.y-p.tieY)/H,.1);}
    crouch(o,want,.34+k*.2,.1+k*.25);o.pose.sx=-.04;o.turn=1.2;o.effort=k;leanTo=.12+.24*k;hold=1;
    grab.set(.3-.13*k,.56-.03*k,.1);tackle.set(0,tied,grab,yaw);
    if(s.step==='grip'&&c>.5)step('tug2');
    if(s.step==='tug2'&&c>ALONE.phone)step('heave2');
    if(s.step==='heave2'&&c>.65){nudge(PHONE,0,0);document.querySelector<HTMLElement>(PHONE)?.animate([{scale:1},{scale:1.3},{scale:.92},{scale:1.08},{scale:1}],{duration:650,easing:'ease-out'});puff(4);step('free');}
   }
  }
  tackle.group.visible=!!show&&['rise','tug','heave','fall','down','up','grip','tug2','heave2','free'].includes(s.step);o.grip=hold>0;
  // The call for help stands beside him, clear of the cord.
  if((s.step==='tug'||s.step==='tug2')&&s.clock>.5&&!covered()){const first=s.step==='tug';ask('Help me!','Tap to pull',0,first?{x:at.x-.62*H,y:at.y-.98*H}:{x:(phoneSpot()?.x??at.x)-.42*H,y:at.y-1.28*H-help.offsetHeight*.5});}
  return o;
 };

 const middle=():Point=>({x:at.x,y:at.y+(mode==='swing'?.68:mode==='sit'||game?.id==='hello'?-.18:game?.id==='hide'?-.3:-.5)*H});
 const near=(x:number,y:number,far=1)=>{const c=middle();return Math.abs(x-c.x)<H*.3*far&&Math.abs(y-c.y)<H*.5*Math.max(1,far*.6);};
 const PANEL='.mb-hit,.mb-help,.mb-sign,.mb-house,.mb-party,.cd,dialog,[aria-modal="true"]';

 const onMove=(e:PointerEvent)=>{stunts.rub(e.clientX,e.clientY,e.pointerType==='mouse'?13:19);if(e.pointerType!=='mouse')return;touch=false;mouse.x=e.clientX;mouse.y=e.clientY;mouse.seen=true;document.documentElement.classList.toggle('mb-near',(!!game||mode==='show')&&!covered()&&near(mouse.x,mouse.y));};
 const onOver=(e:PointerEvent)=>{
  if(e.pointerType!=='mouse'||tag||dare||station?.act!=='walk'||mode!=='walk')return;const card=(e.target as Element|null)?.closest?.<HTMLElement>(station.hover??station.sel)??null;
  if(card){if(goal?.el!==card){goal={el:card,done:false};act=null;}}else if(goal){goal=null;run=null;pause=t+.8;}
 };
 const onClick=(e:MouseEvent)=>{
  const s=station,on=e.target as Element|null;
  // A click on his web cuts it, and does nothing to the page under it.
  if(onWeb){onWeb=false;e.preventDefault();e.stopPropagation();if(touch)stunts.snip();return;}
  if(mode==='stunt'&&!on?.closest(PANEL)&&!on?.closest('a,button,input,select,textarea,label'))stunts.miss();
  // A click meant for him, on the card he hides behind, doesn't open the card as well.
  if(on&&!on.closest(PANEL)&&game?.play.catches?.(on)&&!covered()){e.preventDefault();e.stopPropagation();game.play.tap();return;}
  // The section's own controls: he answers the ones listed for where he is. The label is read after the page has updated it.
  if(!s?.on||!settled()||tag)return;for(const r of s.on){const el=on?.closest?.<HTMLElement>(r.sel);if(!el)continue;setTimeout(()=>{if(station!==s||!settled())return;react(r.act);run=null;const text=r.say?.(el);if(text)speak(text);},60);return;}
 };
 let onWeb=false;
 const onDown=(e:PointerEvent)=>{touch=e.pointerType!=='mouse';onWeb=false;const on=e.target as Element|null;if(on?.closest?.(PANEL)||on&&game?.play.catches?.(on))return;
  // A finger may be about to scroll, so its cut waits for the click.
  if(mode==='stunt'){if(!e.button&&!covered()&&stunts.aim(e.clientX,e.clientY,touch?44:34)){onWeb=true;if(!touch)stunts.snip();}return;}
  if(near(e.clientX,e.clientY,game?.play.wide??1))poke();};
 const onLeave=()=>{mouse.seen=false;};
 /* Drag him and let go to throw him; a press without moving is a tap. */
 const onPress=(e:PointerEvent)=>{if(e.button||covered())return;touch=e.pointerType!=='mouse';press={x:e.clientX,y:e.clientY,id:e.pointerId,held:false};hit.setPointerCapture(e.pointerId);e.preventDefault();};
 const onDrag=(e:PointerEvent)=>{
  if(!press||e.pointerId!==press.id)return;
  if(!press.held&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>6&&(settled()||mode==='stunt'&&!stunts.behind)){press.held=true;hit.classList.add('held');stunts.grab(e.clientX,e.clientY,lift(e.clientX,e.clientY),e.timeStamp);}
  if(press.held)stunts.move(e.clientX,e.clientY,e.timeStamp);
 };
 const onLift=(e:PointerEvent)=>{const p=press;if(!p||e.pointerId!==p.id)return;press=null;hit.classList.remove('held');if(p.held)stunts.release(e.type!=='pointerup',e.timeStamp);else if(e.type==='pointerup')poke();};

 const face=(dt:number,looks:boolean,c:Point,scene:Look|null)=>{
  if(t>blinkAt){const k=(t-blinkAt)/.17;FACE.blink.value=k<1?Math.sin(Math.PI*k):0;if(k>=1){blinks=blinks?0:Math.random()<.22?1:0;blinkAt=t+(blinks?.07:1.8+Math.random()*3.4);}}
  const g=FACE.gaze.value,e=1-Math.exp(-16*dt);if(scene?.eye){g.x+=(scene.eye.x-g.x)*e;g.y+=(scene.eye.y-g.y)*e;}else{
  g.x+=((looks?clamp((mouse.x-c.x)/240,-1,1)-clamp(yaw,-.6,.6):scene?clamp(scene.look.x*2,-1,1):Math.sin(t*.7)*.25)-g.x)*e;g.y+=((looks?clamp((c.y-H*.3-mouse.y)/240,-1,1):0)-g.y)*e;}
  FACE.smile.value+=((scene?.glad||act&&act.kind!=='point'?1:0)-FACE.smile.value)*(1-Math.exp(-9*dt));
  FACE.wide.value+=((scene?.wow||mode==='air'||Math.abs(scrollV)>900?1:0)-FACE.wide.value)*(1-Math.exp(-12*dt));
 };
 /* Cuts the canvas along an edge through the anchor point, so he can be behind a card or under a button. */
 let trimmed='';const trim=(c?:Look['cut'])=>{const W=H*WIDE,y=H*UP,s=c?.shift??0,d=(c?.slope??0)*W/2,v=!c?'':c.side==='below'?`polygon(0 0,${W}px 0,${W}px ${y+d}px,0 ${y-d}px)`:`polygon(0 ${y+s}px,${W}px ${y+s}px,${W}px ${H*(UP+DOWN)}px,0 ${H*(UP+DOWN)}px)`;if(v!==trimmed){trimmed=v;canvas.style.clipPath=v;}};

 let raf=0,last=performance.now();
 const frame=(ms:number)=>{
  raf=requestAnimationFrame(frame);const dt=clamp((ms-last)/1000,.001,.034);last=ms;t+=dt;asked=false;stunts.surface(dt);
  const moved=scrollY-lastScroll;lastScroll=scrollY;if(Math.abs(moved)>.5)still=0;else still+=dt;scrollV+=(moved/dt-scrollV)*(1-Math.exp(-10*dt));
  // He travels only once the page has come to rest, so he never gets in the way of scrolling.
  if(t>check&&(settled()||mode==='gone'||mode==='play')){
   check=t+.1;const s=choose();
   if(mode==='gone'){if(s&&still>.22&&!covered())enter(s);}
   else if(s!==station){if(at.y<-H*.2||at.y-H*1.1>vh||game?.id==='hide'){stop();vanish();}else if(still>.18||station?.top)leave();}
   else if(settled()&&station&&t>gameAt&&still>.3&&!act&&!tag&&!goal&&!covered()&&station.game&&pending(station.game)){const id=station.game;if(playable(id))play(id);}
   else if(settled()&&station&&!dare&&t>dareAt&&t>gameAt&&still>.5&&!act&&!tag&&!goal&&!covered()&&!(station.id==='hero'&&mayPlay()))dare={runs:3,to:null,ready:t,until:t+11};
  }

  // The act starts once he has settled on his swing at the top of the page, and stops as soon as the visitor scrolls on. The house can ask for it again.
  if(mode==='swing'&&station?.id==='hero'&&t-since>.9&&!covered()){const wish=now().want;if(wish==='demo'||wish==='phone'){stage=wish;sign.classList.remove('on');}if(mayPlay())begin();}
  if(mode==='show'&&(scrollY>20||!matchMedia(ACT_WIDE).matches)){tidy();station=null;if(trip||behind)vanish();else leave(true);}
  if(partyAt&&t>partyAt&&settled()&&!act){react('dance');if(t>partyAt+9)partyAt=0;}
  if(mode==='belt'||game?.id==='jump'){const row=document.querySelector('.marquee ul')?.getBoundingClientRect().left??0,slide=(row-rowX)/dt;rowX=row;if(Math.abs(slide)<1400)beltV+=(slide-beltV)*(1-Math.exp(-7*dt));}
  const scene=mode==='show'?perform(dt):mode==='enter'||mode==='leave'?travel(dt):mode==='play'&&game?game.play.frame(covered()?0:dt):mode==='stunt'?stunts.frame(covered()?0:dt):null,trimTo=scene?.cut;
  chase();beg();

  let turnTo=0,flip=0,clips:Partial<Record<Clip,number>>={idle:1},floating=false,quick=9,pose=target('stand',t,drag);const limbs={spine:0,armL:0,armR:0,legs:0};
  if(mode==='air'&&hop){
   floating=true;quick=18;const end=hop.to();
   if(!end){vanish();}
   else if(hop.ready>0){hop.ready-=dt;clips={jump:1};rig.scrub('jump',.62-clamp(hop.ready,0,.2)*1.6);floating=false;}
   else{
    hop.time+=dt;const k=Math.min(1,hop.time/hop.dur),e=k*k*(3-2*k)*.45+k*.55;
    at.x=hop.from.x+(end.x-hop.from.x)*e;at.y=hop.from.y+(end.y-hop.from.y)*e-4*hop.rise*k*(1-k);turnTo=clamp((end.x-hop.from.x)/60,-1,1)*1.05;flip=hop.flip*Math.PI*2*k*k*(3-2*k);
    clips={jump:1};rig.scrub('jump',.66+k*.5);if(hop.flip){pose=target('air',t,drag);limbs.legs=.8;}
    if(k===1){const land=hop.land;hop=null;land();}
   }
  }
  else if(mode==='walk'||mode==='belt'){
   let v=0;
   if(mode==='walk'){walk(dt);v=speed;}
   else{
    // The logo row slides under him, so he walks against it to stay where he is.
    const p=spot(station!);if(p){at.x+=(p.x-at.x)*(1-Math.exp(-2*dt));at.y=p.y;}
    v=t-landed<.6||act?0:-beltV;if(Math.abs(beltV)<5&&!act&&t-landed>1&&t-since>1)react('wave');
   }
   const a=Math.abs(v)/H,go=clamp(a/.12),fast=clamp((a-.85)/.8);
   if(mode==='walk'||mode==='belt'){
    if(t-landed<.72)clips={land:1};
    else if(act&&(act.kind==='wave'||act.kind==='cheer'||act.kind==='dance')&&a<.3)clips={[act.kind==='cheer'?'hop':act.kind]:1};
    else clips={idle:1-go,walk:go*(1-fast),run:go*fast};
    rig.rate('walk',clamp(a/rig.pace.walk,.55,2.3));rig.rate('run',clamp(a/rig.pace.run,.7,1.8));
    turnTo=go>.15?Math.sign(v)*(1.12+fast*.18):0;if(t-landed<.3)quick=26;
    if(act&&(act.kind==='clap'||act.kind==='point'))Object.assign(limbs,{spine:1,armR:1,armL:1});
    if(tag&&tag.n>=3&&tag.to===null&&!act){pose={...pose,sx:.34+Math.sin(t*8)*.05,la:-.5,ra:-.5,lx:-.55,rx:-.55,le:.5,re:.5};Object.assign(limbs,{spine:1,armL:1,armR:1});}
    if(Math.abs(scrollV)>520&&!act&&t-landed>.8){pose=target('balance',t,drag);limbs.armL=limbs.armR=1;limbs.spine=.7;}
   }
  }
  else if(mode==='swing'||mode==='sit'){const p=spot(station!);if(p){at.x=p.x;at.y=p.y;}pose=target(mode,t,drag);floating=true;turnTo=mode==='sit'?-.28+Math.sin(t*.45)*.16:Math.sin(t*.6)*.1;limbs.legs=limbs.armL=limbs.armR=1;limbs.spine=act?1:.35;}
  if(act&&(t>act.until||!settled()))act=null;
  if(settled()&&!goal&&!act&&!tag&&t>nextIdle&&t>pause&&station?.idle)react(station.idle[Math.floor(Math.random()*station.idle.length)]);
  if(scene){pose=scene.pose;clips=scene.clips;Object.assign(limbs,scene.limbs);floating=scene.floating;turnTo=scene.turn;flip=scene.flip;quick=scene.quick;}

  // Which point of him is fixed to the anchor: feet, seat, the swing's hook, or his middle while he tumbles.
  if(!scene){if(mode==='swing')want.set(0,SEAT+ROPE,0);else if(mode==='sit')want.set(0,SEAT,.02);else if(mode==='air')want.set(0,.45,0);else want.set(0,0,0);}
  if(scene?.snap)align.copy(want);else align.lerp(want,1-Math.exp(-(mode==='sit'?9:18)*dt));
  yaw+=(turnTo-yaw)*(1-Math.exp(-(scene?.swift??(tag||dare?14:mode==='walk'?8:5))*dt));

  // Swinging is a pendulum: his weight lags behind the point he hangs from, overshoots and settles.
  const v=clamp((at.x-lastX)/dt,-4000,4000);lastX=at.x;lastV+=(v-lastV)*(1-Math.exp(-14*dt));
  if(mode==='swing')tiltV+=((Math.sin(t*1.75)*(.1+.05*Math.sin(t*.31))+clamp(scrollV*.0002,-.3,.3)-tilt)*24-tiltV*1.5)*dt;
  else tiltV+=(((mode==='show'||mode==='play'?leanTo:0)-tilt)*90-tiltV*13)*dt;
  tilt=clamp(tilt+tiltV*dt,-1.25,1.25);if(mode==='stunt')tilt=tiltV=0;
  // Legs trail behind the body on their own springs.
  dragV.side+=((-tilt*.7-tiltV*.16-drag.side)*60-dragV.side*5.5)*dt;drag.side=clamp(drag.side+dragV.side*dt,-.9,.9);
  dragV.front+=(((mode==='swing'?tiltV*.35:0)-drag.front)*50-dragV.front*7)*dt;drag.front+=dragV.front*dt;
  squashV+=(-squash*240-squashV*16)*dt;squash=clamp(squash+squashV*dt,-.16,.12);
  settle(dt);

  const c=middle(),looks=mouse.seen&&!touch&&settled();face(dt,looks,c,scene);
  const turnHead={x:looks?clamp((mouse.x-c.x)/420,-.6,.6)-clamp(yaw,-.4,.4)*.5:0,y:looks?clamp((mouse.y-c.y+H*.3)/560,-.22,.24):0,z:mode==='swing'?-tilt*.45:mode==='sit'?Math.sin(t*.9)*.05:0};
  if(act)turnHead.x*=.4;
  if(scene){turnHead.x=scene.look.x;turnHead.y=scene.look.y;turnHead.z=scene.look.z??0;FACE.blink.value=Math.max(FACE.blink.value,clamp(scene.effort,0,1.6)*.3);}
  if(act&&(limbs.armL||limbs.armR))pose=gesture(pose,act.kind,t-act.from);
  rig.blend(clips);rig.update(dt,pose,limbs,turnHead,floating,quick);

  rubber+=((scene?.long??0)-rubber)*(1-Math.exp(-14*dt));rig.stretch('l',rubber);rig.stretch('r',rubber);help.classList.toggle('on',asked);
  if(mode==='gone'){root.classList.remove('on');trim();return;}
  root.classList.add('on');trim(trimTo);
  const cy=Math.cos(yaw),sy=Math.sin(yaw),ox=align.x*cy+align.z*sy;
  turn.rotation.y=yaw;turn.position.set(-ox+behind*Math.sin(DOOR_YAW),-align.y,behind*Math.cos(DOOR_YAW));
  const near=scene?.zoom??1;pivot.scale.set((1-squash*.6)*Math.max(.001,shrink)*near,(1+squash)*Math.max(.001,shrink)*near,near);pivot.rotation.z=tilt+flip;
  const winding=mode==='swing'||trip?.way==='swing'||show?.step==='raise';swing.visible=winding&&align.y>SEAT;swing.scale.y=Math.max(.01,(align.y-SEAT)/ROPE);
  const px=at.x+(onFeet()?ox*H:0),py=at.y-(onFeet()?align.y*H:0);originX=px;originY=py;

  // His door stays where it came up while he walks on.
  if(sill){
   sill.clock+=dt;if(!door.play(sill.clock,sill.out))sill=null;
   else{const e=station?.act==='walk'?ground(edges(station),sill.x)?.y:undefined;door.group.position.set((sill.x-px)/H,-((e??(mode==='air'&&hop?hop.from.y:at.y))-py)/H,DOOR_Z);}
  }else door.group.visible=false;
  if(behind){door.cut.normal.set(Math.sin(DOOR_YAW),0,Math.cos(DOOR_YAW));door.cut.constant=-(door.group.position.x*door.cut.normal.x+DOOR_Z*door.cut.normal.z);}else door.cut.constant=99;

  // Hair follows his head a moment late.
  const hx=px+Math.sin(-tilt)*H*(1-align.y),hy=py,ax=clamp((hx-hair.px)/H,-.3,.3),ay=clamp((hy-hair.py-(settled()?-moved:0))/H,-.3,.3);hair.px=hx;hair.py=hy;
  {const over=tilt+flip;hair.vx+=((-Math.sin(over)*.03-hair.x)*240-hair.vx*9)*dt-ax*1.5;hair.vy+=(((1-Math.cos(over))*.028-hair.y)*260-hair.vy*10)*dt+ay*1.3+squashV*.02;}hair.x=clamp(hair.x+hair.vx*dt,-.07,.07);hair.y=clamp(hair.y+hair.vy*dt,-.06,.06);FACE.hair.value.set(hair.x*cy,hair.y,hair.x*sy);

  for(const d of dust){const k=(t-d.born)/.55,on=k>=0&&k<1;d.m.visible=on;if(on){d.m.position.set(d.a*(.12+.34*Math.sqrt(k)),.02+.09*k*(1-Math.abs(d.a)*.5)-align.y,.25);d.m.scale.setScalar(.5+k*1.1);(d.m.material as MeshBasicMaterial).opacity=.5*(1-k)*(1-k);}}

  root.style.transform=`translate3d(${(px-H*WIDE/2*room).toFixed(1)}px,${(py-H*UP*room).toFixed(1)}px,0)`;
  const talking=t>sayAt&&t<sayUntil&&!asked&&mode!=='enter'&&mode!=='leave';say.classList.toggle('on',talking);
  if(talking){say.classList.toggle('flip',at.x<vw*.4);say.style.setProperty('--gap',scene?.gap?`${scene.gap.toFixed(0)}px`:null);say.style.top=`${H*(UP*room+(scene?.talk??(mode==='swing'?.22:mode==='sit'?-.6:mode==='show'?-.62:-1.4)))}px`;}
  // Sitting on the ground he still has the handle in one hand, the cord lying beside him.
  if(show?.step==='down'){pivot.updateMatrixWorld(true);rig.palm(grab,true);grab.z+=.05;tackle.set(0,tied.set(grab.x+.62,.02,.2),grab,.4);}
  if(mode==='play')tackle.group.visible=!!scene?.grip;
  grip=scene?.grip?grip+(1-grip)*(1-Math.exp(-12*dt)):0;rightW+=((scene?.right?1:0)-rightW)*(1-Math.exp(-14*dt));if(scene?.right)right.copy(scene.right);leftW+=((scene?.left?1:0)-leftW)*(1-Math.exp(-14*dt));if(scene?.left)left.copy(scene.left);
  if(grip>.01){pivot.updateMatrixWorld(true);const c=Math.cos(yaw)*.07,n=-Math.sin(yaw)*.07;rig.reach('l',hand.set(grab.x+c,grab.y,grab.z+n),grip);rig.reach('r',hand.set(grab.x-c,grab.y,grab.z-n),grip);}
  else if(rightW>.01||leftW>.01){pivot.updateMatrixWorld(true);rig.reach('r',right,rightW);rig.reach('l',left,leftW);if(scene?.flat){pivot.updateMatrixWorld(true);rig.flatten('l',leftW,scene.flat[0]);rig.flatten('r',rightW,scene.flat[1]);}}
  // His hero kit, the stars after a hard landing, and the thread in his hand.
  {const on=!!scene?.hero,e=1-Math.exp(-12*dt),v=scene?.wind;FACE.mask.value+=((on?1:0)-FACE.mask.value)*e;FACE.press.value+=((scene?.smush??0)-FACE.press.value)*(1-Math.exp(-22*dt));FACE.wink.value+=((scene?.wink??0)-FACE.wink.value)*e;
   pivot.updateMatrixWorld(true);turn.getWorldQuaternion(spinBack).invert();
   cape.step(on,dt,t,turn.worldToLocal(rig.where('la',va)),turn.worldToLocal(rig.where('ra',vb)),vc.set(0,-1,0).applyQuaternion(spinBack),vd.set(v?-v.x/H:0,v?v.y/H:0,0).applyQuaternion(spinBack),!!scene?.ground);
   stars.step(!!scene?.stars,dt,t,rig.where('head',va));}
  if(mode==='stunt')stunts.after(side=>{rig.palm(va,true,side);return {x:px+va.x*H,y:py-va.y*H};},covered()?0:dt);
  // The glass in front of him. What touches it is drawn once by itself: no breath gets in between, and it leaves the smudges.
  const pane=scene?.pane;FACE.glass.value.set((FRONT-(pane?.deep??0)-LEAN*(.7-align.y))*near,0,LEAN,pane?.on??0);FACE.soft.value=.012*near;FACE.skin.value.set((pane?.lag.x??0)*near,(pane?.lag.y??0)*near);root.classList.toggle('glass',mode==='stunt'&&stunts.behind);document.documentElement.classList.toggle('mb-snip',mode==='stunt'&&stunts.hot);
  if(pane&&pane.on>.02){
   const kit=cape.group.visible,x=px-H*WIDE/2*room,y=py-H*UP*room,w=H*WIDE*room,h=H*(UP+DOWN)*room;cape.group.visible=false;
   if(stunts.smudge>0){FACE.print.value=2;renderer.render(scene3d,camera);stunts.smear(canvas,x,y,w,h);}
   FACE.print.value=1;renderer.render(scene3d,camera);stunts.touch(canvas,x,y,w,h);FACE.print.value=0;cape.group.visible=kit;
  }else stunts.touch(null);
  // What he can be picked up by.
  {const on=!!press||(settled()||mode==='stunt')&&!covered();hit.classList.toggle('on',on);if(on){const m=mode==='stunt'?stunts.middle:{...middle(),size:1},w=H*.66*m.size,h=H*1.04*m.size;hit.style.width=`${w.toFixed(0)}px`;hit.style.height=`${h.toFixed(0)}px`;hit.style.transform=`translate(${(m.x-px+H*WIDE/2*room-w/2).toFixed(1)}px,${(m.y-py+H*UP*room-h/2).toFixed(1)}px)`;}}
  renderer.render(scene3d,camera);
 };
 const onVisible=()=>{cancelAnimationFrame(raf);if(!document.hidden){last=performance.now();raf=requestAnimationFrame(frame);}};

 help.addEventListener('click',poke);hit.addEventListener('pointerdown',onPress);hit.addEventListener('pointermove',onDrag);hit.addEventListener('pointerup',onLift);hit.addEventListener('pointercancel',onLift);hit.addEventListener('lostpointercapture',onLift);
 resize();addEventListener('resize',resize);addEventListener('pointermove',onMove,{passive:true});addEventListener('pointerover',onOver,{passive:true});addEventListener('pointerdown',onDown,{passive:true});addEventListener('click',onClick,true);
 document.documentElement.addEventListener('mouseleave',onLeave);document.addEventListener('visibilitychange',onVisible);
 raf=requestAnimationFrame(frame);
 return()=>{
  cancelAnimationFrame(raf);stop();tidy();stunts.stop();stunts.dispose();free();hit.classList.remove('on','held');hit.removeEventListener('pointerdown',onPress);hit.removeEventListener('pointermove',onDrag);hit.removeEventListener('pointerup',onLift);hit.removeEventListener('lostpointercapture',onLift);hit.removeEventListener('pointercancel',onLift);help.classList.remove('on');help.removeEventListener('click',poke);removeEventListener('resize',resize);removeEventListener('pointermove',onMove);removeEventListener('pointerover',onOver);removeEventListener('pointerdown',onDown);removeEventListener('click',onClick,true);
  document.documentElement.removeEventListener('mouseleave',onLeave);document.removeEventListener('visibilitychange',onVisible);document.documentElement.classList.remove('mb-near','mb-snip');
  for(const el of dips.keys())el.style.removeProperty('translate');root.classList.remove('on');trim();
  scene3d.traverse(o=>{const m=o as Mesh;if(!m.isMesh)return;m.geometry.dispose();for(const x of [m.material].flat() as Material[]){(x as MeshStandardMaterial).map?.dispose();x.dispose();}});renderer.dispose();
 };
}
