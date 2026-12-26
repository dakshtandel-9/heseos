import { AmbientLight, Box3, CylinderGeometry, DirectionalLight, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, Scene, SphereGeometry, Vector3, WebGLRenderer, type Material } from 'three';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { FACE, liveFace } from './face';
import { Rig, gesture, target, type Act, type Clip, type Move } from './rig';
import { COPY, DEMO_LINKS, STATIONS, type Station } from './stations';
import { Umbrella } from './umbrella';

type Point={x:number;y:number};
type Edge={ax:number;ay:number;bx:number;by:number;el:HTMLElement};
type Mode='gone'|'air'|'glide'|'hold'|'swing'|'sit'|'walk'|'belt';
const WIDE=3,UP=2,DOWN=1.5; // canvas size around the anchor point, in body heights
const SEAT=.375;  // height of his seat above his feet, in body heights
const ROPE=.8;    // swing rope length
const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));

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
 section?.querySelectorAll<HTMLElement>(COPY).forEach(t=>{const g=document.createRange();g.selectNodeContents(t);for(const r of g.getClientRects())if(r.bottom>y-height*1.45&&r.top<y)blocked.push([r.left-half,r.right+half]);});
 let best:[number,number]=[min,min],at=min+half;
 for(const [a,b] of [...blocked.sort((p,q)=>p[0]-q[0]),[max-half,Infinity] as [number,number]]){if(a-at>best[1]-best[0])best=[at,a];at=Math.max(at,b);}
 return best[1]-best[0]>height*.2?best:[min+half,max-half];
}

export async function startMascot(root:HTMLElement){
 const canvas=root.querySelector('canvas')!,say=root.querySelector<HTMLElement>('.mb-say')!;
 const draco=new DRACOLoader();draco.setDecoderPath({js:'/media/draco/draco_wasm_wrapper.js',wasm:'/media/draco/draco_decoder.wasm'});
 const gltf=await new GLTFLoader().setDRACOLoader(draco).loadAsync('/media/mascot/heseos-boy-v2.glb');draco.dispose();
 const renderer=new WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 const scene=new Scene(),camera=new OrthographicCamera(-WIDE/2,WIDE/2,UP,-DOWN,-5,5);camera.position.z=2;
 scene.add(new AmbientLight('#fff',.7),new HemisphereLight('#fffaf2','#b9a48f',1.9));
 const key=new DirectionalLight('#fff',1.7);key.position.set(-1,2,3);const rim=new DirectionalLight('#ffb56b',1.6);rim.position.set(2,1,-2);scene.add(key,rim);

 const boy=gltf.scene;boy.updateMatrixWorld(true);
 const box=new Box3().setFromObject(boy),tall=box.max.y-box.min.y;if(Math.abs(tall-1)>.2)boy.scale.multiplyScalar(1/tall);
 boy.traverse(o=>{o.frustumCulled=false;const m=(o as Mesh).material as MeshStandardMaterial|undefined;if(m){m.metalness=0;m.roughness=.75;liveFace(m);}});
 const rig=new Rig(boy,gltf.animations);
 // pivot sits on the anchor point and swings; turn faces him left or right about whatever point of him is attached there.
 const pivot=new Group(),turn=new Group();turn.add(boy);pivot.add(turn);scene.add(pivot);
 const swing=new Group(),rope=new MeshStandardMaterial({color:'#f4dcc0',roughness:.9}),wood=new MeshStandardMaterial({color:'#f05a28',roughness:.5});
 for(const x of [-.19,.19]){const m=new Mesh(new CylinderGeometry(.008,.008,ROPE,6),rope);m.position.set(x,-ROPE/2,.02);swing.add(m);}
 const plank=new Mesh(new RoundedBoxGeometry(.46,.035,.2,2,.012),wood);plank.position.set(0,-ROPE-.02,.03);swing.add(plank);pivot.add(swing);
 const umbrella=new Umbrella();umbrella.group.rotation.order='ZXY';scene.add(umbrella.group);
 // Little puffs of dust under his shoes when he lands.
 const dust=Array.from({length:7},(_,i)=>{const m=new Mesh(new SphereGeometry(.05,8,6),new MeshBasicMaterial({color:'#e9dfd2',transparent:true,opacity:0,depthWrite:false}));m.visible=false;scene.add(m);return {m,a:(i-3)/3,born:-9};});

 let H=100,vw=0,vh=0;
 const resize=()=>{vw=document.documentElement.clientWidth;vh=innerHeight;H=vw<834?62:clamp(vw*.078,94,122);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(Math.round(H*WIDE),Math.round(H*(UP+DOWN)));run=null;};

 // t counts seconds; `at` is his feet while he stands, jumps or glides, and the point he is attached to while he sits, swings or holds the cursor.
 let mode:Mode='gone',station:Station|null=null,seat:HTMLElement|null=null,t=0,since=0,dir=1,walkX=0,speed=0,run:[number,number]|null=null,pause=0;
 let yaw=0,squash=0,squashV=0,tilt=0,tiltV=0,lean=0,leanV=0,ropes=0,vx=0,vy=0,lastX=0,lastV=0;
 let heading:1|-1=1,scrollV=0,still=0,first=true,cool=0,check=0,sayUntil=0,sayAt=0,nextIdle=0,landed=-9,greet=0;
 let goal:{el:HTMLElement;done:boolean}|null=null,act:{kind:Act;from:number;until:number}|null=null,parasol:'none'|'up'|'close'='none',parasolAt=0,parasolSize=0;
 let blinkAt=2,blinks=0,sitX:number|null=null,beltX=0,beltV=0;
 const greeted=new Set<string>(),at:Point={x:0,y:-200},align=new Vector3(),want=new Vector3(),palm=new Vector3(),drag={side:0,front:0},dragV={side:0,front:0},hair={x:0,y:0,vx:0,vy:0,px:0,py:0};
 let hop:{from:Point;to:()=>Point|null;time:number;dur:number;rise:number;flip:number;ready:number;land:()=>void}|null=null;
 const mouse={x:-999,y:-999,seen:false};let hover:HTMLElement|null=null,hoverUntil=0,lastScroll=scrollY,heldAt=scrollY;
 const onFeet=()=>mode==='walk'||mode==='belt'||mode==='air'||mode==='glide';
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
 /* Where his feet touch down at a station. */
 const feetSpot=(s:Station)=>{const p=spot(s);return p&&{x:p.x,y:p.y+(s.act==='swing'?(SEAT+ROPE)*H:0)};};
 const usable=(s:Station,p:Point)=>s.act==='swing'?p.y>0&&p.y<vh-H*1.15:p.y>H*(s.act==='sit'?.7:1)+(s.top?0:72)&&p.y<vh-24;
 const choose=():Station|null=>{
  if(hover&&(t<hoverUntil||hover.matches(':hover'))){
   if(seat===hover&&station?.act==='swing')return station;
   const r=hover.getBoundingClientRect(),inHeader=!!hover.closest('.hdr'),s:Station=station?.id==='demo'&&seat===hover?station:{id:'demo',act:r.bottom+H*1.15<vh?'swing':'sit',sel:DEMO_LINKS,x:.88};
   if(r.width&&(inHeader||usable(s,{x:r.left,y:s.act==='swing'?r.bottom:r.top})))return s;
  }
  let best:Station|null=null,score=Infinity;
  for(const s of STATIONS){
   if(s.media&&!matchMedia(s.media).matches)continue;if(s.top&&scrollY>(heading>0?20:vh*.07))continue;
   const p=spot(s);if(!p||!usable(s,p))continue;
   const d=s.top?0:Math.abs(p.y-vh*.55)-(s===station?90:0);if(d<score){score=d;best=s;}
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
 const detach=()=>{dip(null);hush();run=null;goal=null;act=null;speed=0;};
 const arrive=(s:Station)=>{mode=s.act;run=null;since=t;speed=0;pause=t+.5;nextIdle=t+3.5;squashV-=2.2;if(s.act==='swing')tiltV+=1.8;if(s.act==='walk')dip(ground(edges(s),walkX)?.el??null,150);talk(s);};

 /* Changes what `at` means without moving him on the screen: his feet from here on. */
 const toFeet=()=>{if(onFeet()||mode==='gone')return;const c=Math.cos(yaw),n=Math.sin(yaw);at.x-=(align.x*c+align.z*n)*H;at.y+=align.y*H;};
 /* An arc from where he is: between cards, and up to a place above him when the page is scrolled up. He bends his knees first. */
 const jump=(to:()=>Point|null,land:()=>void,o:{rise?:number;flip?:number;dur?:number;ready?:number}={})=>{
  const end=to();if(!end)return;toFeet();const from=mode==='gone'?{x:end.x+(end.x<vw/2?H:-H),y:vh+H*.6}:{x:at.x,y:clamp(at.y,-H,vh+H*.6)},d=Math.hypot(end.x-from.x,end.y-from.y);
  hop={from,to,time:0,dur:o.dur??clamp(d/720,.62,1.1),rise:o.rise??clamp(d*.2,54,130),flip:o.flip??0,ready:o.ready??(settled()&&mode!=='swing'&&mode!=='sit'?.16:0),land};
  mode='air';since=t;dip(null);hush();act=null;
 };
 /* Kicks off upwards and puts his umbrella up. Works from any pose. */
 const takeOff=()=>{
  if(mode==='glide')return;
  if(mode==='gone'){const p=station&&feetSpot(station);at.x=p?clamp(p.x+(p.x<vw/2?1:-1)*H*1.4,H,vw-H):vw-H;at.y=-H*.4;vy=150;vx=0;umbrella.open=1;parasolSize=1;parasolAt=t-1;align.set(0,.5,0);}
  else{const flung=mode==='hold'?clamp(lastV*.25,-240,240):0;toFeet();vy=-400;vx=flung;umbrella.open=0;parasolSize=0;parasolAt=t;}
  parasol='up';leanV+=1.5;mode='glide';since=t;root.classList.remove('held');detach();
 };
 const go=(s:Station)=>{
  const old=station;seat=s.id==='demo'?hover:document.querySelector<HTMLElement>(s.sel);station=s;run=null;goal=null;sitX=seatShare(s);
  if(s.act==='walk'){const list=edges(s);run=clearRun(list,H);dir=at.x<(run[0]+run[1])/2?1:-1;walkX=s.angle?run[0]+H*.5:clamp(mode==='gone'?run[0]+(run[1]-run[0])*.4:at.x,run[0]+4,run[1]-4);}
  if(first&&s.act==='swing'){first=false;mode='swing';ropes=0;const p=spot(s)!;at.x=p.x;at.y=p.y;align.set(0,SEAT+ROPE*.2,0);arrive(s);return;}
  first=false;if(mode==='glide')return;
  const to=feetSpot(s),feet=mode==='gone'?-1e4:at.y+(onFeet()?0:align.y*H);
  // Down the page, or let go above a landing place: umbrella. Up the page: a plain jump.
  if(to&&s.id!=='demo'&&(mode==='hold'?to.y>feet+H*.5:heading>0)&&!(old&&old.id==='demo'&&s.top)){takeOff();return;}
  root.classList.remove('held');goal=null;act=null;jump(()=>spot(s),()=>{ropes=1;arrive(s);touchDown(false);});
 };
 const touchDown=(glided:boolean)=>{
  landed=t;puff(glided?7:5);squashV-=glided?1.5:2;if(mode==='walk'||mode==='belt'){rig.start('land',1.5,1.25);pause=t+(glided?1.15:.75);}
  if(glided){parasol='close';parasolAt=t;if(mode==='walk'){greet=t+1.2;}}
 };

 /* Drifting down under the umbrella: steered to the landing place in a slow S, slowed by the cloth, set down gently. */
 const glide=(dt:number,moved:number)=>{
  const s=station,p=s&&feetSpot(s),age=t-since;
  if(s&&!p){station=null;return;}
  let wantX:number,wantY:number;const breathe=1+.28*Math.sin(t*1.9);
  if(p){
   const dx=p.x-at.x,dy=p.y-at.y,hurry=1+Math.max(0,age-3)*.5,near=clamp(dy/(H*1.6),0,1);
   wantX=clamp((dx+Math.sin(t*1.35)*H*.75*near)*1.9*hurry,-430,430);
   wantY=dy>0?clamp(dy*1.15*hurry*breathe,64,dy>vh*.5?620:300):clamp(dy*3,-900,0);
   if(Math.abs(dx)>H*.4&&dy>0&&dy<H)wantY=16;
   if(age>.6&&Math.abs(dx)<8&&Math.abs(dy)<7){
    const e=spot(s!)!,feet=s!.act==='walk'||s!.act==='belt';
    at.x=e.x;at.y=e.y;if(s!.act==='swing')align.set(0,SEAT+ROPE,0);else if(!feet)align.set(0,0,0);ropes=1;tiltV*=.3;arrive(s!);touchDown(true);return;
   }
  }else{
   // Nothing to land on yet: he drifts beside the content. On narrow screens, where there is no free edge, he sails off below instead.
   const out=vw<1180&&still>1.4;wantX=clamp((vw-(vw-Math.min(vw,1260))/4-H*.5+Math.sin(t*1.1)*H*.2-at.x)*1.6,-320,320);wantY=out?230:clamp((vh*.5+Math.sin(t*1.7)*H*.18-at.y)*1.6,-280,280);
   if(out&&at.y>vh+H*2){mode='gone';since=t;parasol='none';return;}
  }
  const k=1-Math.exp(-(age<.4?1.6:3.6)*dt);vx+=(wantX-vx)*k;vy+=(wantY-vy)*(p&&p.y<at.y?1-Math.exp(-9*dt):k);at.x+=vx*dt;at.y+=vy*dt-(p?0:clamp(moved*.3,-24,24));
  if(!p&&still<1.4)at.y=clamp(at.y,H*2,vh-H*.2);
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
  else if(goal){const r=goal.el.getBoundingClientRect();to=clamp(r.left+r.width/2,lo,hi);top=H*2.7;if(Math.abs(to-walkX)<5&&Math.abs(speed)<30){if(!goal.done){goal.done=true;react('cheer');}else if(!act){goal=null;pause=t+.3;}to=null;}}
  else if(!act&&t>pause){const out=walkX<run[0]-H*.3||walkX>run[1]+H*.3;if(out)top=H*2;to=walkX<run[0]?run[0]+4:walkX>run[1]?run[1]-4:dir>0?run[1]:run[0];if(Math.abs(to-walkX)<6){dir=-dir;pause=t+1.6;to=null;}}
  const wish=to===null?0:Math.sign(to-walkX)*Math.min(top,Math.max(12,Math.abs(to-walkX)*3.4));
  speed+=(wish-speed)*(1-Math.exp(-(wish===0?11:goal?7:4.5)*dt));if(Math.abs(speed)<1.5&&!wish)speed=0;
  const next=walkX+speed*dt;if(speed===0||ground(list,next)){walkX=next;return;}
  // A gap between two cards: hop over it, keeping his pace.
  const way=speed>0?1:-1;for(let k=next,n=0;n<14&&k>lo&&k<hi;k+=way*4,n++)if(ground(list,k+way*9)){const x=k+way*9,keep=goal,was=speed;jump(()=>{walkX=x;return spot(s);},()=>{mode='walk';goal=keep;speed=was*.7;squashV-=1.2;puff(3);dip(ground(edges(s),x)?.el??null,80);},{rise:keep?H*.3:H*.22,dur:keep?.36:.46,ready:keep?0:.1});return;}
  dir=-dir;speed=0;pause=t+1;
 };

 const middle=():Point=>({x:at.x,y:at.y+(mode==='swing'?.68:mode==='sit'?-.18:-.5)*H});
 const near=(x:number,y:number)=>{const c=middle();return Math.abs(x-c.x)<H*.26&&Math.abs(y-c.y)<H*.42;};
 const drop=()=>{if(mode!=='hold')return;cool=t+2.4;const s=choose();if(s)go(s);else takeOff();};

 const onMove=(e:PointerEvent)=>{
  if(e.pointerType!=='mouse')return;mouse.x=e.clientX;mouse.y=e.clientY;mouse.seen=true;
  if((settled()||(mode==='glide'&&t-since>.8))&&t>cool&&near(mouse.x,mouse.y)&&!document.querySelector('dialog[open],[aria-modal="true"]')){toFeet();if(mode==='glide'){parasol='close';parasolAt=t-.3;}mode='hold';since=t;heldAt=scrollY;station=null;detach();root.classList.add('held');}
  else if(mode==='hold'&&(e.target as Element|null)?.closest?.('input,textarea,select,iframe,dialog,[aria-modal="true"]'))drop();
 };
 const onOver=(e:PointerEvent)=>{
  if(e.pointerType!=='mouse')return;const over=e.target as Element|null,el=over?.closest?.<HTMLElement>(DEMO_LINKS);
  if(el){hover=el;hoverUntil=t+2.5;if(mode==='hold')drop();}else if(hover&&hoverUntil<t)hoverUntil=t+1.6;
  if(station?.act==='walk'){const card=over?.closest?.<HTMLElement>(station.hover??station.sel)??null;if(card){if(goal?.el!==card){goal={el:card,done:false};act=null;}}else if(goal){goal=null;run=null;pause=t+.8;}}
 };
 /* The section's own controls: he answers the ones listed for where he is. The label is read after the page has updated it. */
 const onClick=(e:MouseEvent)=>{const s=station,on=e.target as Element|null;if(!s?.on||!settled())return;for(const r of s.on){const el=on?.closest?.<HTMLElement>(r.sel);if(!el)continue;setTimeout(()=>{if(station!==s||!settled())return;react(r.act);run=null;const text=r.say?.(el);if(text)speak(text);},60);return;}};
 const onDown=(e:PointerEvent)=>{
  if(mode==='hold'){drop();return;}
  if(e.pointerType!=='mouse'&&settled()&&near(e.clientX,e.clientY)){const s=station!,x=walkX;jump(()=>{walkX=x;return spot(s);},()=>{ropes=1;arrive(s);touchDown(false);},{rise:H*.9,flip:1,dur:.85});}
 };
 const onScroll=()=>{if(mode==='hold'&&Math.abs(scrollY-heldAt)>40){heading=scrollY>heldAt?1:-1;const s=choose();cool=t+1.2;if(s)go(s);else takeOff();}};
 const onLeave=()=>{mouse.seen=false;drop();};

 const face=(dt:number,looks:boolean,c:Point)=>{
  if(t>blinkAt){const k=(t-blinkAt)/.17;FACE.blink.value=k<1?Math.sin(Math.PI*k):0;if(k>=1){blinks=blinks?0:Math.random()<.22?1:0;blinkAt=t+(blinks?.07:1.8+Math.random()*3.4);}}
  const g=FACE.gaze.value,e=1-Math.exp(-16*dt),ahead=mode==='glide'?clamp(vx/260,-.8,.8):0;
  g.x+=((looks?clamp((mouse.x-c.x)/240,-1,1)-clamp(yaw,-.6,.6):ahead+Math.sin(t*.7)*.25)-g.x)*e;g.y+=((looks?clamp((c.y-H*.3-mouse.y)/240,-1,1):mode==='glide'?-.7:0)-g.y)*e;
  const glad=act&&act.kind!=='point'?1:mode==='glide'&&t-since>1?.35:0;FACE.smile.value+=(glad-FACE.smile.value)*(1-Math.exp(-9*dt));
  const wow=(mode==='glide'&&t-since<.9)||mode==='air'||Math.abs(scrollV)>900?1:0;FACE.wide.value+=(wow-FACE.wide.value)*(1-Math.exp(-12*dt));
 };

 let raf=0,last=performance.now();
 const frame=(now:number)=>{
  raf=requestAnimationFrame(frame);const dt=clamp((now-last)/1000,.001,.034);last=now;t+=dt;
  const moved=scrollY-lastScroll;lastScroll=scrollY;if(Math.abs(moved)>.5){heading=moved>0?1:-1;still=0;}else still+=dt;scrollV+=(moved/dt-scrollV)*(1-Math.exp(-10*dt));
  if(t>check&&(settled()||mode==='gone'||mode==='glide')){
   check=t+.1;const s=choose();
   if(s!==station){
    if(s)go(s);
    else if(mode==='glide')station=null;
    else if(mode!=='gone'){if(heading>0){station=null;takeOff();}else if(at.y-H*1.2>vh){mode='gone';since=t;station=null;detach();}}
    else if(heading>0&&still<.3){station=null;takeOff();}
   }
   // Scrolled back up while gliding: fold the umbrella and jump up instead.
   if(mode==='glide'&&heading<0&&still<.2&&t-since>.3){parasol='close';parasolAt=t-.3;if(station)jump(()=>station&&spot(station),()=>{ropes=1;if(station){arrive(station);touchDown(false);}},{ready:0});else{mode='gone';since=t;}}
  }

  let move:Move='stand',turnTo=0,flip=0,clips:Partial<Record<Clip,number>>={idle:1},floating=false,quick=9;const limbs={spine:0,armL:0,armR:0,legs:0};
  if(mode==='air'&&hop){
   floating=true;quick=18;
   if(hop.ready>0){hop.ready-=dt;const p=hop.to();if(!p){hop=null;station=null;takeOff();}clips={jump:1};rig.scrub('jump',.62-clamp(hop?.ready??0,0,.2)*1.6);floating=false;}
   else{
    hop.time+=dt;const k=Math.min(1,hop.time/hop.dur),e=k*k*(3-2*k)*.45+k*.55,end=hop.to();
    if(!end){hop=null;station=null;takeOff();}
    else{
     at.x=hop.from.x+(end.x-hop.from.x)*e;at.y=hop.from.y+(end.y-hop.from.y)*e-4*hop.rise*k*(1-k);turnTo=clamp((end.x-hop.from.x)/60,-1,1)*1.05;flip=hop.flip*Math.PI*2*k*k*(3-2*k);
     clips={jump:1};rig.scrub('jump',.66+k*.5);if(hop.flip){move='air';limbs.legs=.8;}
     if(k===1){const land=hop.land;hop=null;land();}
    }
   }
  }
  if(mode==='glide'){glide(dt,moved);}
  if(mode==='glide'){move='glide';floating=true;turnTo=clamp(vx/520,-.5,.5);limbs.armR=limbs.armL=limbs.legs=1;limbs.spine=.8;}
  else if(mode==='hold'){at.x=mouse.x+8;at.y=mouse.y+19;move='hold';floating=true;limbs.armR=limbs.armL=limbs.legs=1;limbs.spine=.8;turnTo=clamp(lastV*.0007,-.45,.45);}
  else if(mode==='walk'||mode==='belt'){
   let v=0;
   if(mode==='walk'){walk(dt);v=speed;}
   else{
    // The logo row slides under him, so he walks against it to stay where he is.
    const p=spot(station!),row=seat?.firstElementChild?.getBoundingClientRect().left??0,slide=(row-beltX)/dt;beltX=row;if(p){at.x=p.x;at.y=p.y;}
    if(Math.abs(slide)<900)beltV+=(slide-beltV)*(1-Math.exp(-5*dt));v=t-landed<.6||act?0:-beltV;if(Math.abs(beltV)<5&&!act&&t-landed>1)react('wave');
   }
   const a=Math.abs(v)/H,go=clamp(a/.12,0,1),fast=clamp((a-.85)/.8,0,1);
   if(mode==='walk'||mode==='belt'){
    if(t-landed<.72)clips={land:1};
    else if(act&&(act.kind==='wave'||act.kind==='cheer'||act.kind==='dance')&&a<.3)clips={[act.kind==='cheer'?'hop':act.kind]:1};
    else clips={idle:1-go,walk:go*(1-fast),run:go*fast};
    rig.rate('walk',clamp(a/rig.pace.walk,.55,2.3));rig.rate('run',clamp(a/rig.pace.run,.7,1.5));
    turnTo=go>.15?Math.sign(v)*(1.12+fast*.18):0;if(t-landed<.3)quick=26;
    if(act&&(act.kind==='clap'||act.kind==='point')){limbs.spine=1;limbs.armR=1;limbs.armL=1;}
    if(Math.abs(scrollV)>520&&!act&&t-landed>.8){move='balance';limbs.armL=limbs.armR=1;limbs.spine=.7;}
   }
  }
  else if(mode==='swing'||mode==='sit'){const p=spot(station!);if(p){at.x=p.x;at.y=p.y;}move=mode;floating=true;turnTo=mode==='sit'?-.28+Math.sin(t*.45)*.16:Math.sin(t*.6)*.1;ropes=Math.min(1,ropes+dt*1.5);limbs.legs=limbs.armL=limbs.armR=1;limbs.spine=act?1:.35;}
  if(act&&(t>act.until||!settled()))act=null;
  if(greet&&t>greet){greet=0;if(mode==='walk'&&!goal&&!act)react(Math.random()<.5?'wave':'cheer');}
  if(settled()&&!goal&&!act&&!greet&&t>nextIdle&&t>pause&&station?.idle)react(station.idle[Math.floor(Math.random()*station.idle.length)]);
  // The umbrella hand stays up until it is folded away.
  if(parasol==='close'&&t-parasolAt<.75&&mode!=='hold'&&mode!=='air'){limbs.armR=1;if(move==='stand'||move==='balance'||move==='sit'||move==='swing')move=move==='sit'||move==='swing'?move:'glide';if(move==='glide')limbs.legs=limbs.spine=limbs.armL=0;}

  // Which point of him is fixed to the anchor: feet, seat, hand, the swing's hook, or his middle while he tumbles.
  rig.palm(palm);
  if(mode==='hold'||mode==='glide')want.copy(palm);else if(mode==='swing')want.set(0,SEAT+ROPE*(.2+.8*ropes),0);else if(mode==='sit')want.set(0,SEAT,.02);else if(mode==='air')want.set(0,.45,0);else want.set(0,0,0);
  align.lerp(want,1-Math.exp(-(mode==='hold'?24:mode==='glide'?9:mode==='sit'?9:18)*dt));
  yaw+=(turnTo-yaw)*(1-Math.exp(-(mode==='walk'?8:5)*dt));

  // Hanging and swinging are a pendulum: his weight lags behind the point he hangs from, overshoots and settles.
  const hang=mode==='hold'?mouse.x:at.x,v=clamp((hang-lastX)/dt,-4000,4000);lastX=hang;const smooth=lastV+(v-lastV)*(1-Math.exp(-14*dt)),push=clamp((smooth-lastV)/dt,-16000,16000);lastV=smooth;
  const flare=mode==='glide'&&station?clamp(((feetSpot(station)?.y??1e4)-at.y)/(H*.9),0,1):1;
  if(mode==='hold')tiltV+=((-.26-tilt)*38-push*.0052-tiltV*2.6)*dt;
  else if(mode==='glide')tiltV+=((-.2*flare+Math.sin(t*1.7)*.07*flare-clamp(vx*.0005,-.22,.22)*flare-tilt)*26-push*.004*flare-tiltV*3.4)*dt;
  else if(mode==='swing')tiltV+=((Math.sin(t*1.75)*(.1+.05*Math.sin(t*.31))+clamp(scrollV*.0002,-.3,.3)-tilt)*24-tiltV*1.5)*dt;
  else tiltV+=(-tilt*90-tiltV*13)*dt;
  tilt=clamp(tilt+tiltV*dt,-1.25,1.25);
  // Legs trail behind the body on their own springs.
  dragV.side+=((-tilt*.7-tiltV*.16-drag.side)*60-dragV.side*5.5)*dt;drag.side=clamp(drag.side+dragV.side*dt,-.9,.9);
  const lift=mode==='swing'?tiltV*.35:mode==='glide'?clamp(-vy*.0011,-.4,.3)*flare:0;dragV.front+=((lift-drag.front)*50-dragV.front*7)*dt;drag.front+=dragV.front*dt;
  squashV+=(-squash*240-squashV*16)*dt;squash=clamp(squash+squashV*dt,-.16,.12);
  settle(dt);

  const c=mode==='hold'?{x:9999,y:9999}:middle(),looks=mouse.seen&&settled();
  face(dt,looks,c);
  const look={x:looks?clamp((mouse.x-c.x)/420,-.6,.6)-clamp(yaw,-.4,.4)*.5:mode==='glide'?clamp(vx/600,-.3,.3):0,y:looks?clamp((mouse.y-c.y+H*.3)/560,-.22,.24):mode==='glide'?.2*flare:mode==='hold'?-.12:0,z:mode==='swing'||mode==='glide'||mode==='hold'?-tilt*.45:mode==='sit'?Math.sin(t*.9)*.05:0};
  if(act)look.x*=.4;
  let pose=target(move,t,drag);if(act&&(limbs.armL||limbs.armR))pose=gesture(pose,act.kind,t-act.from);
  rig.blend(clips);rig.update(dt,pose,limbs,look,floating,quick);

  if(mode==='gone'){root.classList.remove('on');return;}
  root.classList.add('on');
  const cy=Math.cos(yaw),sy=Math.sin(yaw),ox=align.x*cy+align.z*sy;
  turn.rotation.y=yaw;turn.position.set(-ox,-align.y,0);
  pivot.scale.set(1-squash*.6,1+squash,1);pivot.rotation.z=tilt+flip;
  swing.visible=mode==='swing';swing.scale.y=.2+.8*ropes;
  const px=at.x+(onFeet()?ox*H:0),py=at.y-(onFeet()?align.y*H:0);

  // Umbrella: pulled out, snapped open, carried by the hand with a lag of its own; folded and put away after landing.
  if(parasol!=='none'){
   const age=t-parasolAt,up=parasol==='up';parasolSize+=((up||age<.55?1:0)-parasolSize)*(1-Math.exp(-(up?16:13)*dt));
   umbrella.step(up&&age>.24?1:0,dt,t,clamp(Math.abs(vx)/300+Math.abs(vy)/500,0,1));
   leanV+=((clamp(-vx*.0008,-.32,.32)*(up?1:.3)+Math.sin(t*2.2)*.035-lean)*46-leanV*5.5)*dt;lean+=leanV*dt;
   pivot.updateMatrixWorld(true);rig.palm(palm,true);umbrella.group.position.set(palm.x,palm.y,palm.z+.02);umbrella.group.rotation.set(.1,Math.sin(t*.8)*.25+(up?0:age*5),lean+(up?0:clamp((age-.25)/.5,0,1)*1.05));umbrella.group.scale.setScalar(Math.max(.001,parasolSize));
   if(!up&&parasolSize<.03)parasol='none';
  }
  umbrella.group.visible=parasol!=='none';

  // Hair follows his head a moment late.
  const hx=px+Math.sin(-tilt)*H*(1-align.y),hy=py,ax=clamp((hx-hair.px)/H,-.3,.3),ay=clamp((hy-hair.py-(settled()?-moved:0))/H,-.3,.3);hair.px=hx;hair.py=hy;
  hair.vx+=(-hair.x*240-hair.vx*9)*dt-ax*1.5;hair.vy+=(-hair.y*260-hair.vy*10)*dt+ay*1.3+squashV*.02;hair.x=clamp(hair.x+hair.vx*dt,-.07,.07);hair.y=clamp(hair.y+hair.vy*dt,-.06,.06);FACE.hair.value.set(hair.x*cy,hair.y,hair.x*sy);

  for(const d of dust){const k=(t-d.born)/.55,on=k>=0&&k<1;d.m.visible=on;if(on){d.m.position.set(d.a*(.12+.34*Math.sqrt(k)),.02+.09*k*(1-Math.abs(d.a)*.5)-align.y,.25);d.m.scale.setScalar(.5+k*1.1);(d.m.material as MeshBasicMaterial).opacity=.5*(1-k)*(1-k);}}

  root.style.transform=`translate3d(${(px-H*WIDE/2).toFixed(1)}px,${(py-H*UP).toFixed(1)}px,0)`;
  const talking=t>sayAt&&t<sayUntil&&settled();say.classList.toggle('on',talking);
  if(talking){say.classList.toggle('flip',at.x<vw*.4);say.style.top=`${H*(UP+(mode==='swing'?.22:mode==='sit'?-.6:-.95))}px`;}
  renderer.render(scene,camera);
 };
 const onVisible=()=>{cancelAnimationFrame(raf);if(!document.hidden){last=performance.now();raf=requestAnimationFrame(frame);}};

 resize();addEventListener('resize',resize);addEventListener('pointermove',onMove,{passive:true});addEventListener('pointerover',onOver,{passive:true});addEventListener('pointerdown',onDown,{passive:true});addEventListener('scroll',onScroll,{passive:true});addEventListener('click',onClick);
 document.documentElement.addEventListener('mouseleave',onLeave);document.addEventListener('visibilitychange',onVisible);
 raf=requestAnimationFrame(frame);
 return()=>{
  cancelAnimationFrame(raf);removeEventListener('resize',resize);removeEventListener('pointermove',onMove);removeEventListener('pointerover',onOver);removeEventListener('pointerdown',onDown);removeEventListener('scroll',onScroll);removeEventListener('click',onClick);
  document.documentElement.removeEventListener('mouseleave',onLeave);document.removeEventListener('visibilitychange',onVisible);
  for(const el of dips.keys())el.style.removeProperty('translate');root.classList.remove('on','held');
  scene.traverse(o=>{const m=o as Mesh;if(!m.isMesh)return;m.geometry.dispose();for(const x of [m.material].flat() as Material[]){(x as MeshStandardMaterial).map?.dispose();x.dispose();}});renderer.dispose();
 };
}
