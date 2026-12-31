import { Vector3 } from 'three';
import { makeClimbs } from './climbs';
import { Effects } from './effects';
import { crouch, type Body, type Look, type Point } from './games';
import { gesture, target, type Pose } from './rig';

// "Throw me!": the visitor drags him and lets go. Put down on his card or at the bottom of the screen he just lands, and finds a way back up: his ladder, or one of those in climbs.ts. Let go anywhere else, fast or not, he turns into a hero and swings on a web from the top of the screen.
// The visitor can cut that web anywhere with a click. Then he falls against the glass of the screen, which holds: he sticks to it, slides down and draws something in his breath. If nobody cuts it, it snaps by itself, or he swings on and lands, or comes back down upside down. Thrown hard at the side of the screen he first runs up it.
export type Stage=Body&{
 readonly vh:number;readonly mouse:Point|null;
 /* Where his threads stick, and where he stands at the bottom of the screen. */
 readonly top:number;readonly floor:number;
 /* The nearest place to x on the cards he belongs to right now. */
 home(x:number):Point|null;
 /* Back to his normal self there, or out through his door when there is no such place. */
 settle(x:number):void;exit():void;
 /* More canvas around him, for when he comes close. */
 room(k:number):void;
 thrown():void;
};
type Step='held'|'tumble'|'wall'|'shoot'|'swing'|'leap'|'snap'|'fall'|'glass'|'slide'|'stand'|'huff'|'draw'|'back'|'reel'|'hang'|'arc'|'tada'|'drop'|'squat'|'down'|'up'|'run'|'ladder'|'climb'|'over'|'way';
type Plan='swing'|'glass'|'hang';
/* STAY: how long he swings on his first web, so there is time to cut it. */
const G=2400,ALL={spine:1,armL:1,armR:1,legs:1},FIRST:Plan[]=['glass','swing','hang'],PI=Math.PI,STAY=5;
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=(k:number)=>k*k*(3-2*k),mix=(a:number,b:number,k:number)=>a+(b-a)*k,any=<T,>(l:T[])=>l[Math.floor(Math.random()*l.length)];
/* The full turn nearest to an angle. */
const level=(a:number)=>Math.round(a/PI/2)*PI*2;

/* What he draws in his breath: strokes in a box from -1 to 1. A smile, a heart, a little house. */
type Stroke=[number,number][];
const curve=(n:number,f:(k:number)=>[number,number]):Stroke=>Array.from({length:n+1},(_,i)=>f(i/n));
const DRAWN:Stroke[][]=[
 [[[-.38,-.52],[-.38,-.14]],[[.38,-.52],[.38,-.14]],curve(14,k=>[-Math.cos(PI*k)*.74,.2+Math.sin(PI*k)*.55])],
 [curve(28,k=>{const a=k*PI*2;return [.86*Math.sin(a)**3,-(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/18];})],
 [[[-.7,.75],[-.7,-.05],[0,-.75],[.7,-.05],[.7,.75],[-.7,.75]],[[-.16,.75],[-.16,.22],[.2,.22],[.2,.75]]],
];
const DRAW=1.35,LIFT=.13,OFF=.62;

export function makeStunts(b:Stage){
 const fx=new Effects(),climbs=makeClimbs(b,fx),pull:{x:number;y:number;t:number}[]=[],right=new Vector3(),left=new Vector3();
 // x, y: the point of him that is held, `pin` body heights above his feet. ang: how far he is turned over. c: seconds in this step.
 let step:Step='held',c=0,x=0,y=0,vx=0,vy=0,ang=0,spin=0,pin=.5,zoom=1,plan:Plan='swing',throws=0,dir=1,kit=false;
 let turned=0,lastV=0,goX=0,goY=0,walled=false,hops=0,apex=0,phi=0,w=0,len=0,big=3,rise=0,time=1,a0=0,a1=0,hx=0,speed=0,gait=0,again=0,swap=1,lag=0,smudge=0,side=1,shown=0,seen=0;
 const A:Point={x:0,y:0},from:Point={x:0,y:0},stub={x:0,y:0,px:0,py:0,len:0,on:false};
 // The web he hangs on: where its lower end was in the last moments, where it is about to be cut (0 at the top, 1 at his hand), and whether the pointer is on it.
 let trail:{x:number;y:number;t:number}[]=[],aimed=.6,misses=0,missed=-9,hot=false,slow=1;
 let strokes:Point[][]=[],nib:Point|null=null,rubbed:Point|null=null;const spot={x:0,y:0,r:0};
 const go=(s:Step)=>{step=s;c=0;};
 /* Holds him by another point without moving him. */
 const hold=(p:number)=>{x-=Math.sin(ang)*(p-pin)*b.H;y-=Math.cos(ang)*(p-pin)*b.H;pin=p;};
 const face=(p:Point,q:number):Point=>({x:p.x-Math.sin(ang)*(q-pin)*b.H*zoom,y:p.y-Math.cos(ang)*(q-pin)*b.H*zoom});
 const rope=()=>clamp(b.vh*.42,b.H*1.6,Math.max(b.H*1.7,b.vh-b.top-b.H*1.5)),wide=()=>Math.min(1.05,Math.asin(Math.min(1,Math.max(.2,(b.vw*.5-b.H*.35)/rope()))));
 /* He is on the other side of the glass, where nobody can grab him. */
 const behind=()=>['fall','glass','slide','stand','huff','draw','back'].includes(step);
 /* His eye follows the pointer, or wanders. */
 const watch=(p:Point):Point=>b.mouse?{x:clamp((b.mouse.x-p.x)/260,-1,1),y:clamp((p.y-b.mouse.y)/260,-1,1)}:{x:Math.sin(b.t*1.9)*.9,y:Math.sin(b.t*1.1)*.3};
 const slip=()=>{from.y=y;a0=ang;b.say('Squeeeak…',.1,1.4);go('slide');};
 /* Where his finger is c seconds into the drawing; null when it is off the glass or he is done. */
 const finger=(c:number):{p:Point;on:boolean}|null=>{
  const long=strokes.map(l=>l.reduce((n,p,i)=>i?n+Math.hypot(p.x-l[i-1].x,p.y-l[i-1].y):0,0)),all=long.reduce((n,l)=>n+l,0);
  for(const [i,l] of strokes.entries()){
   const d=long[i]/all*DRAW;if(c<=d){let q=c/d*long[i];for(let j=1;j<l.length;j++){const m=Math.hypot(l[j].x-l[j-1].x,l[j].y-l[j-1].y);if(q<=m||j===l.length-1){const k=clamp(q/(m||1));return {p:{x:mix(l[j-1].x,l[j].x,k),y:mix(l[j-1].y,l[j].y,k)},on:true};}q-=m;}}
   c-=d;const n=strokes[i+1];if(!n)return null;if(c<=LIFT){const e=l[l.length-1],k=ease(c/LIFT);return {p:{x:mix(e.x,n[0].x,k),y:mix(e.y,n[0].y,k)},on:false};}c-=LIFT;
  }
  return null;
 };
 /* His words over his head, clear of the glass around him. */
 const above=(l:Look)=>{l.gap=b.H*big*.03;l.talk=-.56*big-44/b.H;};
 const free=(l:Look,p:Partial<Pose>)=>{l.floating=true;l.limbs={...ALL};l.pose={...target('air',b.t,b.drag),...p};};
 /* One hand on the thread: the one on our side, so his face stays clear. */
 const reach=(l:Look,rx:number,ry:number,rz:number)=>{if(dir>0)l.right=right.set(rx,ry,rz);else l.left=left.set(rx,ry,rz);};
 const trace=(p:Point)=>{trail.push({...p,t:b.t});while(b.t-trail[0].t>.35)trail.shift();};
 /* Off the thread, with the speed he had on it. */
 const loose=()=>{hot=false;fx.release(A,{x,y});fx.thread(null);vx=w*len*Math.cos(phi);vy=-w*len*Math.sin(phi);hold(.5);};
 /* The web is within reach of a click. */
 const cuttable=()=>step==='swing'||step==='reel'&&y>b.top+b.H*.3||step==='hang'&&c>.15;
 /* How far a point is from the web, now or a moment ago: it moves, and a click is always a little late. */
 const off=(p:Point,late:number)=>{
  let d=1e9,k=.6;for(const q of trail){if(b.t-q.t>late)continue;const dx=q.x-A.x,dy=q.y-A.y,s=clamp(((p.x-A.x)*dx+(p.y-A.y)*dy)/(dx*dx+dy*dy||1)),e=Math.hypot(p.x-A.x-dx*s,p.y-A.y-dy*s);if(e<d){d=e;k=s;}}
  return {d,k};
 };
 /* The web breaks at k: the top springs back, he is left with the rest in his hand. */
 const cut=(k:number)=>{
  const q=trail[trail.length-1]??{x,y},p={x:mix(A.x,q.x,clamp(k,.06,.9)),y:mix(A.y,q.y,clamp(k,.06,.9))},upside=step==='hang';fx.release(A,p);fx.thread(null);b.pop(p.x,p.y);b.bump(1.2);
  stub.on=!upside;stub.x=stub.px=p.x;stub.y=stub.py=p.y;stub.len=clamp(Math.hypot(p.x-q.x,p.y-q.y),b.H*.4,b.H*1.5);hot=false;plan='glass';hold(.5);vx=upside?0:clamp(vx*.3,-260,260);vy=-90;b.say('Uh-oh…',.12,1.1);go('snap');
 };
 const shoot=()=>{
  trail=[];hot=false;slow=1;
  const l=rope(),m=Math.min(b.vw/2,l*Math.sin(wide())+b.H*1.15);A.x=clamp(x+dir*l*Math.sin(wide()*.85),m,b.vw-m);A.y=b.top;if(Math.abs(A.x-x)>20)dir=Math.sign(A.x-x);
  if(!kit){kit=true;b.pop(x,y);b.bump(2);}fx.stick(A);go('shoot');
 };
 const arc=(l=b.home(x+clamp(vx*.35,-b.H*3,b.H*3)))=>{
  hold(.5);if(!l){spin=(level(ang)-ang)*2;go('drop');return;}
  hx=l.x;from.x=x;from.y=y;time=clamp(Math.hypot(l.x-x,l.y-y)/900,.6,1);rise=G*.5*time*time/8;const s=Math.sign(l.x-x)||dir;a0=ang;a1=level(ang)-s*PI*2;dir=s;go('arc');
 };
 const toss=(sx:number,sy:number,gently=false)=>{
  hold(.5);vx=sx;vy=sy;let s=Math.hypot(vx,vy);walled=false;hops=apex=misses=0;dir=Math.sign(vx)||(x<b.vw/2?1:-1);
  if(s<330){
   // Put down on his card, or at the bottom of the screen. Anywhere else he saves himself with a web.
   const feet=y+b.H*.5,h=b.home(x);if(gently||b.floor-feet<b.H*.9||h&&Math.abs(h.x-x)<3&&h.y-feet>-3&&h.y-feet<b.H*1.1){vx=vy=0;spin=(level(ang)-ang)*3;plan='swing';go('drop');b.say('Whoops!',.1,1.5);return;}
   dir=x<b.vw/2?1:-1;vx=dir*300;vy=-430;s=524;
  }
  if(s>2300){vx*=2300/s;vy*=2300/s;}
  spin=clamp(-vx*.006,-9,9)||6;const last=plan;plan=FIRST[throws]??any((['swing','swing','glass','hang'] as Plan[]).filter(p=>p==='swing'||p!==last));throws++;go('tumble');b.say(any(['Wheee!','Woo-hoo!','Yaaay!']),0,1.3);b.thrown();
 };
 const land=(hx:number,hy:number,hard:boolean)=>{ang=0;pin=0;x=hx;y=hy;vx=vy=spin=0;b.puff(7);b.bump(hard?-2.6:-2);if(hard){b.rig.start('fall',.7,1.25);b.say(any(['Oof!','Ouch…']),.1,1.3);go('down');}else{b.rig.start('land',1.5,1.25);go('squat');}};

 return {
  get behind(){return behind();},
  grab(px:number,py:number,a:number,at=performance.now()){fx.clear();hot=false;b.room(1);zoom=1;kit=false;stub.on=false;x=goX=px;y=goY=py;ang=a;turned=0;lastV=0;vx=vy=0;pin=.7;pull.length=0;pull.push({x:px,y:py,t:at});go('held');b.say(throws?any(['Again! Again!','Higher!','Go on!']):'Now throw me!',.15,2.5);},
  move(px:number,py:number,at=performance.now()){goX=px;goY=py;pull.push({x:px,y:py,t:at});while(at-pull[0].t>1100)pull.shift();},
  /* Thrown as fast as the quickest part of the end of the drag. With a trackpad the finger often rests for a moment before it lets go, which only takes off some of the speed. */
  release(gently=false,now=performance.now()){
   if(step!=='held')return;let sx=0,sy=0,top=0;
   if(!gently)for(let j=pull.length-1;j>0;j--){
    const l=pull[j],age=now-l.t;if(age>800)break;let i=j-1;while(i>0&&l.t-pull[i].t<50)i--;const f=pull[i],d=(l.t-f.t)/1000;if(d<.012||d>.35)continue;
    const k=(age<90?1:Math.max(.5,1-(age-90)/1000))/d,u=(l.x-f.x)*k,v=(l.y-f.y)*k,s=Math.hypot(u,v);if(s>top){top=s;sx=u;sy=v;}
   }
   toss(sx,sy,gently);
  },
  /* Is this point on his web? Reach is how far off it may be, in pixels. */
  aim(px:number,py:number,reach:number){if(!cuttable())return false;const o=off({x:px,y:py},.3);if(o.d>reach+misses*30)return false;aimed=o.k;return true;},
  snip(){if(cuttable())cut(aimed);},
  miss(){if(step==='swing'){misses++;missed=b.t;}},
  get hot(){return hot;},
  /* He throws himself, for a tap on "Throw me!". */
  launch(px:number,py:number){this.grab(px,py,0);pin=.5;toss((px<b.vw/2?1:-1)*(700+Math.random()*300),-1000);},
  tap(){if(step==='way')climbs.tap();else if(step==='swing')cut(.72);else if(behind()){if(step!=='fall'&&step!=='back'){fx.jolt(.6);b.bump(-1.4);}if(step==='glass'&&c>.45)slip();}else if(step==='hang'&&c>.6){b.say('Hee hee, that tickles!',0,1.5);const d=Math.max(b.H,y-A.y);w=Math.sqrt(14)*Math.min(1,Math.max(b.H*.4,Math.min(A.x,b.vw-A.x)-b.H*.3)/d);}},
  frame(dt:number):Look{
   c+=dt;smudge=0;const H=b.H,l=b.look({snap:true,quick:16,swift:9});fx.step(dt,b.t);const flail=Math.sin(b.t*11),kick=Math.sin(b.t*10+1);
   switch(step){
    case 'held':{
     // He dangles from the collar: his weight lags behind the hand that moves him.
     const ox=x;x+=(goX-x)*(1-Math.exp(-32*dt));y+=(goY-y)*(1-Math.exp(-32*dt));if(!dt)break;const v=(x-ox)/dt,s=lastV+(v-lastV)*(1-Math.exp(-14*dt)),push=clamp((s-lastV)/dt,-16000,16000);lastV=s;vx=s;
     turned+=(-Math.sin(ang)*46-push*.0068*Math.cos(ang)-turned*2.6)*dt;ang=clamp(ang+turned*dt,-1.5,1.5);
     free(l,{la:.25+.4*flail,ra:.25-.4*flail,lt:-.5+.55*kick,rt:-.5-.55*kick,lk:.95-.4*kick,rk:.95+.4*kick});l.turn=clamp(s*.0007,-.6,.6);l.glad=true;l.snap=c>.25;l.talk=-.55;break;
    }
    case 'tumble':{
     vy+=G*.55*dt;x+=vx*dt;y+=vy*dt;ang+=spin*dt;free(l,{la:.9+flail*.2,ra:.9-flail*.2});l.wow=true;l.turn=clamp(vx*.001,-.7,.7);
     const m=H*.32;
     if(x<m||x>b.vw-m){
      const side=x<m?-1:1;if(!walled&&Math.abs(vx)>820&&y<b.floor-H*.5){walled=true;dir=side;speed=clamp(Math.abs(vx)*.55,H*4,H*9);pin=0;x=side<0?0:b.vw;b.bump(-2.2);b.say('Whoa, whoa!',0,1);go('wall');break;}
      x=clamp(x,m,b.vw-m);vx*=-.6;spin*=-1;b.bump(-1.6);
     }
     if(y<b.top+H*.35){y=b.top+H*.35;vy=Math.abs(vy)*.35;}
     if(y>b.floor-H*.4){y=b.floor-H*.4;vy=Math.min(-820,-Math.abs(vy)*.6);b.bump(-2.4);b.puff(6);b.say('Boing!',0,.9);}
     if(c>.32&&(vy>-320||c>.75)&&y<b.floor-H*.8){dir=Math.sign(vx)||dir;shoot();}
     break;
    }
    case 'wall':{
     // Up the side of the screen, feet on its edge, then a somersault back in.
     const to=dir*PI/2;ang+=(to+Math.round((ang-to)/PI/2)*PI*2-ang)*(1-Math.exp(-22*dt));speed*=1-1.1*dt;y-=speed*dt;x=dir<0?0:b.vw;vx=0;vy=-speed;
     l.clips={run:1};b.rig.rate('run',clamp(speed/H/b.rig.pace.run,.9,2));l.turn=dir*1.25;l.wow=true;l.swift=16;l.talk=-.4;
     if(c>.62||y<b.top+H*.7){vx=-dir*640;vy=-360;hold(.5);spin=dir*9;dir=-dir;go('tumble');c=.05;}
     break;
    }
    case 'shoot':{
     vy+=G*.3*dt;vx*=1-1.5*dt;x+=vx*dt;y+=vy*dt;ang+=(level(ang)-ang)*(1-Math.exp(-9*dt));x=clamp(x,H*.3,b.vw-H*.3);
     free(l,{la:-.2,ra:-.2,lx:.6,rx:.6,lt:-.7,rt:.1,lk:1.1,rk:1.2});l.turn=dir*.8;l.glad=true;const d=Math.hypot(A.x-x,A.y-y)||1;l.long=.4;reach(l,(A.x-x)/d*.9,(y-A.y)/d*.9,.15);
     if(c>.15){
      hold(1.1);len=Math.max(H*.8,Math.hypot(x-A.x,y-A.y));phi=clamp(Math.atan2(x-A.x,y-A.y),-1.35,1.35);
      const need=Math.sqrt(Math.max(0,2*G/len*(Math.cos(phi)-Math.cos(wide())))),has=(vx*Math.cos(phi)-vy*Math.sin(phi))/len;w=dir*clamp(Math.abs(has),need,Math.max(need,Math.sqrt(2*G/len*(1-Math.cos(wide())))));go('swing');
     }
     break;
    }
    case 'swing':{
     // With the pointer on his web he sees what is coming, and everything goes slower.
     hot=!!b.mouse&&off(b.mouse,.05).d<40;slow+=((hot?.4:1)-slow)*(1-Math.exp(-10*dt));dt*=slow;
     const l0=len;len+=(rope()-len)*(1-Math.exp(-3*dt));w*=l0/len;const was=phi,ww=w;w+=(-G/len*Math.sin(phi)-w*.12)*dt;
     // He works the swing with his legs, so he never runs out of speed and is left hanging.
     const full=1-Math.cos(wide()*.92),e=(w*w*len/G/2+1-Math.cos(phi))/full;if(e<1)w+=(Math.sign(w)||-Math.sign(phi)||dir)*6*dt*Math.min(1,(1-e)*3);
     phi+=w*dt;const cap=wide()*1.08;if(Math.abs(phi)>cap&&phi*w>0){phi=Math.sign(phi)*cap;w*=-.2;}
     const edge=Math.sin(cap)*rope()/len;if(Math.abs(Math.sin(phi))>edge)phi=Math.sign(phi)*Math.asin(Math.min(1,edge)); // stays on the screen while the thread gets longer
     if(ww*w<0)apex++;const crossed=was*phi<0;x=A.x+Math.sin(phi)*len;y=A.y+Math.cos(phi)*len;vx=w*len*Math.cos(phi);vy=-w*len*Math.sin(phi);
     const lag=phi-clamp(w*.09,-.3,.3);ang+=(lag+Math.round((ang-lag)/PI/2)*PI*2-ang)*(1-Math.exp(-13*dt));
     const s=Math.sign(w)||1,lead=clamp(phi*s/wide(),-1,1);if(Math.abs(w)>.5)dir=s;
     free(l,{la:-.15,ra:-.15,lx:.55+.35*lead,rx:.55+.35*lead,le:.5,re:.5,lt:-.45-.65*lead,rt:-.05-.45*lead,lk:1.05-.6*Math.max(0,lead),rk:1.3-.35*lead,sx:-.1*lead});l.turn=dir*.95;l.swift=6;l.glad=true;l.long=.4;reach(l,-Math.sin(phi)*.4,Math.cos(phi)*.4,.05);l.talk=.15;
     if(hot){l.eye=watch(face({x,y},.75));l.turn=dir*.45;l.glad=false;l.wow=true;}
     if(!dt)break;
     const stay=hops?0:STAY;
     if(!hops&&c>.3){const p={x:mix(A.x,x,.36),y:mix(A.y,y,.36)},flip=A.x<b.vw/2;b.ask(hot?'No, no, no!':b.t-missed<1.3?'Hee hee, missed!':'Don’t cut my web!',b.mouse?'Click the web to cut it':'Tap the web to cut it',0,{x:p.x+(flip?12:-12),y:p.y-44},flip);}
     if(c<stay){apex=0;break;}
     if(c>stay+7){loose();plan='swing';spin=0;go('drop');break;}
     const out=phi*w>0,far=Math.abs(phi)/wide();
     if(plan==='glass'&&crossed)cut(.62);
     else if(plan==='hang'&&crossed){hot=false;b.say('Up, up and away!',0,.9);go('reel');}
     else if(plan==='swing'){
      const nx=A.x+s*len*1.55;
      // On a wide screen he swings on from thread to thread.
      if(hops<2&&out&&far>.62&&nx>H*1.2&&nx<b.vw-H*1.2){hops++;loose();vy-=240;vx*=1.1;spin=-s*PI*2/.42;dir=s;go('leap');}
      else if((hops>1||apex>1)&&out&&far>.45){const h=b.home(x+s*H*2);if(!h||Math.sign(h.x-x)===s||apex>3){loose();arc(h??undefined);}}
     }
     break;
    }
    case 'leap':{vy+=G*.62*dt;x+=vx*dt;y+=vy*dt;ang+=spin*dt;free(l,{lt:-1.5,rt:-1.4,lk:1.9,rk:1.9,la:-.2,ra:-.2,lx:-.8,rx:-.8,le:1,re:1,sx:.25});l.turn=dir*.9;l.glad=true;if(c>.4)shoot();break;}
    case 'snap':{
     // The moment in mid-air when he notices.
     vx*=1-4*dt;vy*=1-3*dt;x+=vx*dt;y+=vy*dt;x+=(clamp(x,H*.4,b.vw-H*.4)-x)*(1-Math.exp(-9*dt));ang+=(level(ang)-ang)*(1-Math.exp(-8*dt));const run=Math.sin(b.t*24);
     free(l,{la:.2+flail*.35,lt:-.6+.7*run,rt:-.6-.7*run,lk:1.1-.5*run,rk:1.1+.5*run});l.long=.15;l.right=right.set(-.3,.34,.3);l.look=c<.42&&stub.on?{x:-.42,y:.05}:{x:0,y:0};l.wow=true;l.turn=0;l.swift=12;
     if(c>.95){stub.on=false;big=Math.min(b.vh*.64,b.vw*1.05)/H;b.room(Math.max(1,big*.4));fx.near(true);from.x=x;from.y=y;hx=clamp(x,b.vw*.36,b.vw*.64);a0=ang;go('fall');}
     break;
    }
    case 'fall':{
     // Towards the glass, faster and faster.
     const k=clamp(c/.4),q=k*k*k,feet=b.floor-H*big*.5;zoom=mix(1,big,q);x=mix(from.x,hx,ease(k));y=mix(from.y,feet-Math.min(b.vh*.2,H*big*.34),k*k);ang=mix(a0,a0+.13,k);
     free(l,{la:.5+flail*.25,ra:.5-flail*.25,lo:.5*k,ro:.5*k,lt:-.4,rt:-.4});l.wow=true;l.turn=0;l.look={x:-.42*q,y:.03,z:.14*q};
     if(k===1){
      const m=face({x,y},.67);fx.press(b.vw,b.vh);fx.jolt(1);fx.pane.breathe({x:m.x-H*big*.03,y:m.y},H*big*.2,.85);b.bump(-3.4);navigator.vibrate?.(30);b.say('Mmmf!',.3,1);lag=0;go('glass');
     }
     break;
    }
    case 'glass':case 'slide':{
     // Flat against the glass, wobbling until he sticks. Then he slides down it bit by bit: his skin and his hands hold on a moment longer than the rest of him, and leave smudges.
     const S=H*big,jig=step==='slide'?0:c<.07?1:Math.exp(-5.5*(c-.07))*Math.cos((c-.07)*36);let u=0,v=0;
     if(step==='slide'){
      u=clamp(c/1.6);const to=mix(from.y,b.floor-S*.5,u-Math.sin(PI*6*u)/PI/6*.95);v=dt?(to-y)/dt:0;y=to;ang=mix(a0,0,ease(u));smudge=v*dt/S*6;
     }else if(c>1.25)slip();
     x=hx+jig*H*.04;zoom=big*(1+.035*jig);lag+=(.042*clamp(v/S/.4)-lag)*(1-Math.exp(-18*dt));
     const q=ease(u),up=step==='slide'?Math.min((y-from.y)/S,.14):0;
     free(l,{la:.45,ra:.45,lx:-.2,rx:-.2,le:.6,re:.6,lt:mix(-.3,-.05,q),rt:mix(-.45,-.05,q),lk:mix(.75,.12,q),rk:mix(1,.12,q),lo:mix(.6,.12,q),ro:mix(.5,.12,q),lf:.3*(1-q),rf:.3*(1-q)});
     l.pane={on:1,deep:.046+.022*jig,lag:{x:0,y:lag}};l.smush=1;l.wow=true;l.wink=1;l.long=.12;l.look={x:-.42,y:.03,z:.14};l.eye=watch(face({x,y},.75));l.turn=0;l.flat=[.12,.45];
     if(step==='slide'||c>.04)l.left=left.set(.32*zoom,(.24+up)*zoom,.05*zoom);if(step==='slide'||c>.11)l.right=right.set(-.36*zoom,(.07+up)*zoom,.065*zoom);
     const m=face({x,y},.67);fx.pane.breathe({x:m.x-S*.03,y:m.y},S*.16,(step==='glass'?1.6:.7)*dt*Math.max(0,Math.sin((c-.35)*5.6)));above(l);
     if(u===1){fx.jolt(.25);b.bump(-1);go('stand');}
     break;
    }
    case 'stand':{
     // His feet are on the edge of the screen. He pushes himself off, but his cheek sticks until it comes loose. Then he knocks to see what stopped him.
     const S=H*big,k=ease(clamp(c/OFF)),p=c-OFF;x=hx;y=b.floor-S*.5;zoom=big;ang*=Math.exp(-9*dt);l.limbs={...ALL,legs:0};l.pose={...target('air',b.t,b.drag),la:-.2,ra:-.2,lx:.2,rx:.2,le:.5,re:.5};l.turn=0;above(l);l.eye=watch(face({x,y},.75));
     if(p<0){
      l.pane={on:1,deep:mix(.046,.034,k),lag:{x:-.085*k,y:.02*k}};l.smush=1;l.wink=1;l.wow=true;l.long=.1;l.look={x:mix(-.42,.06,k),y:mix(.03,-.09,k),z:.14*(1-k)};l.flat=[.1,.1];l.left=left.set(.25*zoom,.06*zoom,.09*zoom);l.right=right.set(-.25*zoom,.04*zoom,.09*zoom);
      smudge=p>-.05?dt*20:c>.12?dt*.7:0; // the print of his face, just before it comes off
     }else{
      if(p-dt<0){fx.jolt(.5);b.bump(2.2);const f=face({x,y},.7);b.pop(f.x+S*.05,f.y);b.say('Pop!',0,.6);}
      const spring=Math.exp(-5*p);l.look={x:.14*spring+.42*spring*Math.sin(p*21),y:-.1*spring,z:.16*spring*Math.sin(p*17)};l.wow=p<.5;l.glad=p>.75;
      if(p>.72&&p-dt<=.72)b.say('Phew… strong glass!',0,1.5);
      // Knock, knock.
      const n=clamp((p-.8)/.7),hit=Math.sin(n*PI*4);l.pane={on:p<.06?1-p/.06:p>.8?1:0,deep:p<.06?.014:-.02,lag:{x:0,y:0}};if(n>0&&n<1){l.right=right.set(-.2*zoom,.17*zoom,(hit>.55?.16:.05)*zoom);l.flat=[0,.15];if(hit>.55&&seen!==Math.floor(n*2)){seen=Math.floor(n*2);fx.jolt(.35);}}
      if(p>1.7){
       side=x>b.vw*.55?-1:1;spot.r=S*.105;spot.x=clamp(x+side*S*.35,spot.r*1.2,b.vw-spot.r*1.2);spot.y=b.floor-S*.67;strokes=(DRAWN[shown++%DRAWN.length]).map(l=>l.map(([u,v])=>({x:spot.x+u*spot.r,y:spot.y+v*spot.r})));nib=null;b.say('Haaah…',.1,.8);go('huff');
      }
     }
     break;
    }
    case 'huff':case 'draw':{
     // He breathes on the glass beside him, and draws in it with one finger.
     const S=H*big,q=step==='draw'?finger(c-.15):null,done_=step==='draw'&&c>.15&&!q;x=hx;y=b.floor-S*.5;zoom=big;ang*=Math.exp(-9*dt);l.limbs={...ALL,legs:0};l.pose={...target('air',b.t,b.drag),la:-.55,ra:-.55,lx:.1,rx:.1,le:.3,re:.3};l.turn=side*.12;above(l);
     const to=step==='huff'?ease(clamp(c/.22)):done_?0:1;l.look={x:side*mix(.1,.55,to),y:done_?-.02:.05,z:-side*.06*to};l.eye=done_?watch(face({x,y},.75)):{x:side,y:0};l.glad=step==='draw';
     if(step==='huff'){
      const k=clamp((c-.2)/.5),m=face({x,y},.67);if(k>0&&k<1)fx.pane.breathe({x:mix(m.x+side*S*.1,spot.x,Math.min(1,k*1.5)),y:mix(m.y,spot.y,Math.min(1,k*1.5))},spot.r*1.75,4.2*dt);if(c>.8)go('draw');break;
     }
     const h=q?.p??(c<.15?strokes[0][0]:null);
     if(h){const px_=(h.x-x)/H,py_=(y-h.y)/H-.075*zoom,to3=side>0?left:right;to3.set(px_,py_,.075*zoom);if(side>0)l.left=left;else l.right=right;l.flat=[0,0];l.pane={on:1,deep:-.02,lag:{x:0,y:0}};}
     if(q){if(q.on)fx.pane.wipe(nib??q.p,q.p,S*.015);nib=q.on?q.p:null;}
     if(done_&&!again){again=1;seen=c;b.say(any(['For you!','Hee hee!','Look!']),0,1.3);for(let i=0;i<3;i++){const l=strokes[i%strokes.length],low=l.reduce((a,p)=>p.y+Math.random()*spot.r*.3>a.y?p:a);fx.pane.drip({x:low.x+(Math.random()-.5)*3,y:low.y},spot.r*(.7+Math.random()*1.1),.15+Math.random()*.9);}}
     if(done_&&c>seen+1.15){fx.clean();seen=0;go('back');}
     break;
    }
    case 'back':{
     // A hop back into the page.
     const k=clamp(c/.5);zoom=mix(big,1,ease(k));y=b.floor-H*zoom*.5-H*big*.7*k*(1-k);free(l,{lt:-.8*Math.sin(PI*k),rt:-.6*Math.sin(PI*k),lk:1.3*Math.sin(PI*k),rk:1.2*Math.sin(PI*k),la:.3,ra:.3});l.glad=true;l.turn=0;
     if(k===1){zoom=1;b.room(1);again=0;land(x,b.floor,false);}
     break;
    }
    case 'reel':{len-=(260+c*2900)*dt;phi*=1-3*dt;x=A.x+Math.sin(phi)*len;y=A.y+Math.cos(phi)*len;vy=-(260+c*2900);ang+=(level(ang)-ang)*(1-Math.exp(-9*dt));free(l,{la:-.5,ra:-.5,lt:.1,rt:-.3,lk:.3,rk:.9});l.turn=dir*.4;l.look={x:0,y:-.3};l.long=.4;reach(l,0,.4,.05);l.cut={side:'above',slope:0,shift:b.top-y};
     if(len<-H*1.15){fx.thread(null);trail=[];x=clamp(b.mouse?b.mouse.x+(b.mouse.x>b.vw/2?-1:1)*H*1.2:x,H*.7,b.vw-H*.7);A.x=x;pin=.03;ang=PI;w=0;phi=0;again=1;step='hang';c=-.45;}break;}
    case 'hang':{
     const k=clamp(c/.6),to=Math.max(b.top+H*.5,b.vh*.24);if(c>=0&&c-dt<0)fx.stick(A);y=c<0?b.top-H*1.2:mix(b.top-H*1.2,to,1-Math.exp(-6*k)*Math.cos(k*7));vx=vy=0;
     w+=(-phi*14-w*1.1)*dt;phi+=w*dt;x=A.x+Math.sin(phi)*(y-A.y);ang=PI+phi+Math.sin(b.t*1.9)*.05;
     free(l,{lt:.05,rt:-.75,lk:.05,rk:1.7,lo:0,ro:.35,la:-.3,ra:-.3,le:.3,re:.3});l.pose=gesture(l.pose,'wave',c);l.glad=true;l.turn=Math.sin(b.t*.9)*.35;l.cut={side:'above',slope:0,shift:b.top-y};l.talk=.62;
     if(again&&c>.55){again=0;b.say(any(['Boo!','Peekaboo!','Hello down there!']),0,1.9);}
     if(c>2.9){fx.release(A,{x,y});fx.thread(null);vx=0;vy=0;arc();}
     break;
    }
    case 'arc':{
     const h=b.home(hx),k=clamp(c/time);if(!h){spin=(level(ang)-ang)*2;go('drop');break;}hx=h.x;const px=x,py=y;x=mix(from.x,h.x,k);y=mix(from.y,h.y-H*.5,k)-4*rise*k*(1-k);if(dt){vx=(x-px)/dt;vy=(y-py)/dt;}ang=mix(a0,a1,ease(clamp(k*1.12)));
     const tuck=Math.sin(PI*k);free(l,{lt:-.5-tuck,rt:-.3-1.1*tuck,lk:.8+1.1*tuck,rk:.8+1.1*tuck,la:.5-.9*tuck,ra:.5-.9*tuck,lx:-.6*tuck,rx:-.6*tuck});l.turn=dir*.7;l.glad=true;
     if(k===1){land(h.x,h.y,false);go('tada');}
     break;
    }
    case 'tada':{
     // One knee, one fist on the ground.
     const h=b.home(x);if(h)y=h.y;const k=1-ease(clamp((c-.62)/.3));crouch(l,b.want,1.15*k,.72*k);l.limbs={...ALL};Object.assign(l.pose,{sx:.42*k,la:mix(-.62,-.1,k),lx:.9*k,le:.2});if(k>.3)l.right=right.set(-.17,.1,.24);l.look={x:.1,y:-.25*k};l.turn=.35*k;l.glad=true;
     if(c>.92){fx.clear();b.settle(x);b.say(any(['Ta-da! Again!','Did you see that?','Again! Again!']),.1,2.4);return done(l);}
     b.at.x=x;b.at.y=y;return done(l);
    }
    case 'drop':{
     const feet=y+H*pin;vy+=G*dt;vx*=1-1.2*dt;x=clamp(x+vx*dt,H*.35,b.vw-H*.35);y+=vy*dt;ang+=spin*dt;if(Math.abs(ang-level(ang))<.06&&Math.abs(spin)<3)spin=0;
     free(l,{la:.9+flail*.35,ra:.9-flail*.35,lt:-.5+.4*kick,rt:-.5-.4*kick});l.wow=true;l.turn=0;
     const h=b.home(x);if(h&&Math.abs(h.x-x)<3&&feet<=h.y+3&&y+H*.5>=h.y){land(h.x,h.y,false);again=1;break;}
     if(y>b.floor-H*.42){again=0;land(x,b.floor,vy>1500);}
     break;
    }
    case 'squat':{l.clips={land:1};l.quick=26;l.glad=true;const h=again?b.home(x):null;if(h)y=h.y;if(c>.72){if(again){fx.clear();b.settle(x);return done(l);}go('run');speed=0;}break;}
    case 'down':{l.snap=false;l.clips={fall:1};l.quick=22;l.stars=true;if(c>1.75){b.rig.start('getup',0,1.15);go('up');}break;}
    case 'up':{l.clips={getup:1};l.stars=c<.5;if(c>1.35){b.say(any(['I’m okay!','That was fun!']),0,1.5);kit=false;speed=0;go('run');}break;}
    case 'run':{
     const h=b.home(x);kit=false;y=b.floor;if(!h){fx.clear();b.exit();return done(l);}
     const d=h.x-x,top=clamp(H*3.6,240,460);speed+=(Math.sign(d)*Math.min(top,Math.max(14,Math.abs(d)*3.6))-speed)*(1-Math.exp(-7*dt));if(Math.abs(d)<4)speed=0;else x+=speed*dt;
     const v=Math.abs(speed)/H,g=clamp(v/.12),q=clamp((v-.85)/.8);l.clips={idle:1-g,walk:g*(1-q),run:g*q};b.rig.rate('walk',clamp(v/b.rig.pace.walk,.55,2.3));b.rig.rate('run',clamp(v/b.rig.pace.run,.7,1.8));l.turn=g>.1?Math.sign(speed)*1.3:0;
     if(!speed&&c>.25){if(b.floor-h.y<H*.95){dir=1;arc(h);a1=a0;}else if(climbs.start(x,h)==='ladder'){b.say('I’ll climb back up.',0,1.5);go('ladder');}else go('way');}
     break;
    }
    case 'way':{
     // Another way up. It moves him itself.
     const how=climbs.frame(l,dt);({x,y,ang,pin}=climbs.at);
     if(how==='lost'){fx.clear();hold(.5);vx=vy=spin=0;plan='swing';go('drop');break;}
     if(how==='away'){fx.clear();b.exit();}else if(how==='up'){fx.clear();b.settle(x);}
     b.at.x=x;b.at.y=y;return done(l);
    }
    case 'ladder':{const h=b.home(x);y=b.floor;l.look={x:0,y:-.3};l.turn=0;l.pose=gesture(l.pose,'cheer',c);l.limbs={...ALL,legs:0};if(!h){fx.ladder(0,0,0,0,0);go('run');break;}const k=clamp(c/.5);fx.ladder(x,h.y-H*.3,b.floor+6,1+1.6*(k-1)**3+.6*(k-1)**2,H*.44);if(c>.62)go('climb');break;}
    case 'climb':{
     const h=b.home(x);if(!h||Math.abs(h.x-x)>H){fx.ladder(0,0,0,0,0);hold(.5);vx=vy=spin=0;plan='swing';go('drop');break;}
     const v=Math.max(1.5,(b.floor-h.y)/H/2.3)*clamp(c/.25,.2,1);y-=v*H*dt;vy=-v*H;gait+=dt*Math.min(2.4,v/.42);
     // A hand keeps its rung while he passes it, then goes up to the next.
     const grip=(u:number)=>{const q=((u%1)+1)%1;return q<.6?1-q/.6:ease((q-.6)/.4);},p=grip(gait),q=grip(gait+.5);
     l.long=.12;free(l,{lt:-.25-.75*q,lk:.5+1.1*q,rt:-.25-.75*p,rk:.5+1.1*p,la:.9,ra:.9,sz:.05*Math.sin(gait*PI*2)});l.turn=PI;l.swift=13;l.look={x:0,y:-.22};l.left=left.set(-.15,.78+.2*p,-.2);l.right=right.set(.15,.78+.2*q,-.2);
     fx.ladder(x,h.y-H*.3,b.floor+6,1,H*.44);if(y<=h.y){x=h.x;y=h.y;b.bump(1.2);go('over');}
     break;
    }
    case 'over':{const h=b.home(x);if(h)y=h.y;l.turn=0;l.swift=10;l.glad=true;fx.ladder(x,y-H*.3,b.floor+6,1-ease(clamp(c/.45))||.001,H*.44);if(c>.5){fx.clear();b.settle(x);b.say(any(['Back again! Throw me!','Phew! One more time?']),.1,2.4);return done(l);}break;}
   }
   b.at.x=x;b.at.y=y;b.want.set(0,pin,0);return done(l);
  },
  /* Once his hands are where they belong this frame. palm gives a hand's place on the screen. */
  after(side:(side:'l'|'r')=>Point,dt:number){
   if(step==='way')climbs.after(side,dt);
   swap+=((step==='snap'||dir>0?1:0)-swap)*(1-Math.exp(-12*dt));const a=side('l'),z=side('r'),palm=(s?:'l'|'r')=>s?(s==='l'?a:z):{x:mix(a.x,z.x,swap),y:mix(a.y,z.y,swap)};
   if(step==='shoot'){const p=palm(),k=clamp(c/.13);fx.thread(p,{x:mix(p.x,A.x,k),y:mix(p.y,A.y,k)},12*(1-k*.6),b.t);}
   else if(step==='swing'||step==='reel'){const p=palm();trace(p);fx.thread(A,p,step==='swing'&&c<.25?6*(1-c/.25):0,b.t,true,hot);}
   else if(step==='hang'){trace({x,y});fx.thread(c>0?A:null,{x,y},0,b.t,true);}
   else if(stub.on){
    // The loose end in his hand.
    const p=palm('r');if(dt){const nx=stub.x+(stub.x-stub.px)*.97,ny=stub.y+(stub.y-stub.py)*.97+G*dt*dt;stub.px=stub.x;stub.py=stub.y;stub.x=nx;stub.y=ny;}
    const d=Math.hypot(stub.x-p.x,stub.y-p.y),m=stub.len;if(d>m){stub.x=p.x+(stub.x-p.x)/d*m;stub.y=p.y+(stub.y-p.y)/d*m;}fx.thread(p,{x:stub.x,y:stub.y},3,b.t);
   }else fx.thread(null);
  },
  /* Where a tap finds him: his middle, and his size compared to normal. */
  get middle(){const p=face({x,y},.5);return {x:p.x,y:p.y,size:zoom};},
  /* What of him touches the glass in this frame, drawn by the engine. */
  touch(at:HTMLCanvasElement|null,x=0,y=0,w=0,h=0){fx.pane.touch(at,x,y,w,h);},
  get smudge(){return smudge;},
  smear(at:HTMLCanvasElement,x:number,y:number,w:number,h:number){fx.pane.smudge(at,x,y,w,h,smudge);},
  surface(dt:number){fx.surface(dt);},
  /* The visitor's pointer wipes the glass. */
  rub(px:number,py:number,r:number){if(!fx.pane.live){rubbed=null;return;}const p={x:px,y:py};fx.pane.wipe(rubbed??p,p,r);rubbed=p;},
  stop(){fx.clear();hot=false;b.room(1);zoom=1;kit=false;stub.on=false;},
  dispose(){fx.dispose();},
 };
 function done(l:Look){l.flip=ang;l.zoom=zoom;l.hero=kit;l.wind={x:vx,y:vy};l.ground=!pin;return l;}
}
