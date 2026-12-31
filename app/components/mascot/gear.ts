import type { Point } from './games';

// What he gets back up with (climbs.ts): a rope with a hook, stairs that light up, and a smart blind. All of it lies over the page behind him and never takes clicks.
const f=(n:number)=>n.toFixed(1),part=(cls:string,to:Element)=>{const e=document.createElement('i');e.className=cls;to.appendChild(e);return e;};

/* One turn of a twisted rope, drawn once and then repeated along its length. */
function twist(){
 const c=document.createElement('canvas'),w=c.width=36,p=c.height=38,g=c.getContext('2d')!,n=Math.hypot(w,p);
 for(let i=-3;i<2;i++){
  const y=i*p,mid=y+p*1.5,u=p/n*p*.36,v=w/n*p*.36,s=g.createLinearGradient(w/2-u,mid-v,w/2+u,mid+v);
  for(const [k,col] of [[0,'#6b4825'],[.2,'#b78a55'],[.46,'#f1d8aa'],[.74,'#cda36b'],[1,'#654321']] as const)s.addColorStop(k,col);
  g.fillStyle=s;g.beginPath();g.moveTo(0,y+p*1.5);g.bezierCurveTo(w*.35,y+p*1.5,w*.65,y+p*.5,w,y+p*.5);g.lineTo(w,y+p*1.5);g.bezierCurveTo(w*.65,y+p*1.5,w*.35,y+p*2.5,0,y+p*2.5);g.fill();
  // Loose fibres.
  for(let j=1;j<5;j++){const o=y+p*j/5;g.strokeStyle=j%2?'#5a3b1c40':'#fff2d64d';g.lineWidth=1.2;g.beginPath();g.moveTo(0,o+p*1.5);g.bezierCurveTo(w*.35,o+p*1.5,w*.65,o+p*.5,w,o+p*.5);g.stroke();}
 }
 const r=g.createLinearGradient(0,0,w,0);for(const [k,col] of [[0,'#2d18089e'],[.22,'#2d18081a'],[.42,'#fff6de47'],[.68,'#2d180814'],[1,'#2d1808a8']] as const)r.addColorStop(k,col);
 g.fillStyle=r;g.fillRect(0,0,w,p);return c;
}
/* Rounds the corners of a line. */
const smooth=(l:Point[])=>{
 if(l.length<3)return l;const o=[l[0]];
 for(let i=1;i<l.length-1;i++){const a=i===1?l[0]:{x:(l[i-1].x+l[i].x)/2,y:(l[i-1].y+l[i].y)/2},c=l[i],b=i===l.length-2?l[i+1]:{x:(c.x+l[i+1].x)/2,y:(c.y+l[i+1].y)/2};for(let j=1;j<5;j++){const k=j/4,q=1-k;o.push({x:q*q*a.x+2*q*k*c.x+k*k*b.x,y:q*q*a.y+2*q*k*c.y+k*k*b.y});}}
 return o;
};

export class Rope{
 readonly el=document.createElement('canvas');private g=this.el.getContext('2d')!;private turn:HTMLCanvasElement|null=null;private left=0;private k=1;private on=false;
 constructor(){this.el.className='mb-rope';}
 /* Room to draw in: a strip of the screen around x. */
 open(x:number,half:number,height:number){
  this.turn??=twist();this.k=Math.min(2,devicePixelRatio||1);this.left=Math.round(x-half);this.el.width=Math.round(half*2*this.k);this.el.height=Math.round(height*this.k);
  this.el.style.cssText=`left:${this.left}px;width:${Math.round(half*2)}px;height:${Math.round(height)}px`;this.on=true;this.el.classList.add('on');
 }
 private to(x:number,y:number,a=0,s=1){const c=Math.cos(a)*this.k*s,n=Math.sin(a)*this.k*s;this.g.setTransform(c,n,-n,c,(x-this.left)*this.k,y*this.k);}
 /* w: how thick. loose: the last line ends in a bound, frayed end. blur: the circle the hook is swung in, and how far round it is. */
 draw(lines:Point[][],w:number,hook:{x:number;y:number;turn:number;size:number}|null,loose=false,blur?:{x:number;y:number;r:number;a:number;way:number}){
  if(!this.on)return;const g=this.g;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,this.el.width,this.el.height);const all=lines.filter(l=>l.length>1).map(smooth);
  g.lineJoin=g.lineCap='round';
  for(const [wide,col] of [[2.1,'#00000014'],[1.2,'#0000002e']] as const){g.setTransform(this.k,0,0,this.k,(w*.8-this.left)*this.k,w*.9*this.k);g.strokeStyle=col;g.lineWidth=w*wide;for(const l of all){g.beginPath();l.forEach((q,i)=>i?g.lineTo(q.x,q.y):g.moveTo(q.x,q.y));g.stroke();}}
  if(blur){this.to(blur.x,blur.y);g.lineCap='butt';for(let i=0;i<9;i++){const a=blur.a+blur.way*i*.13;g.strokeStyle=`rgba(150,132,108,${(.34*(1-i/9)).toFixed(3)})`;g.lineWidth=w*(1.1-i*.09);g.beginPath();g.arc(0,0,blur.r,Math.min(a,a+blur.way*.14),Math.max(a,a+blur.way*.14));g.stroke();}g.lineCap='round';}
  if(hook)this.hook(hook.x,hook.y,hook.turn,hook.size);
  for(const l of all){
   const p=w*1.05;let past=0;
   for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],d=Math.hypot(b.x-a.x,b.y-a.y);if(d<.01)continue;const r=Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2;while(past<=d){const k=past/d;this.to(a.x+(b.x-a.x)*k,a.y+(b.y-a.y)*k,r);g.drawImage(this.turn!,-w/2,-p*.12,w,p*1.24);past+=p;}past-=d;}
  }
  // Where it is tied to the hook, and its loose end.
  if(hook){this.to(hook.x-Math.sin(hook.turn)*hook.size*1.02,hook.y+Math.cos(hook.turn)*hook.size*1.02,hook.turn,w);g.fillStyle='#b63c12';g.fillRect(-.62,-.1,1.24,1.25);g.fillStyle='#f05a28';for(let i=0;i<3;i++)g.fillRect(-.62,-.06+i*.41,1.24,.27);}
  const l=all[all.length-1];if(l&&loose){const b=l[l.length-1],a=l[Math.max(0,l.length-3)];this.end(b.x,b.y,Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2,w);}
 }
 private end(x:number,y:number,a:number,w:number){
  const g=this.g;this.to(x,y,a,w);g.lineCap='round';
  for(let i=-3;i<4;i++){g.strokeStyle=i%2?'#e9cd9c':'#a97c49';g.lineWidth=.17;g.beginPath();g.moveTo(i*.12,.2);g.quadraticCurveTo(i*.16,1,i*.3,1.75-Math.abs(i)*.12);g.stroke();}
  g.fillStyle='#b63c12';g.fillRect(-.6,-.75,1.2,1.15);g.fillStyle='#f05a28';for(let i=0;i<3;i++)g.fillRect(-.6,-.72+i*.38,1.2,.24);
 }
 /* A steel hook with its prongs down over an edge. x, y: the top of its bend. */
 private hook(x:number,y:number,a:number,size:number){
  const g=this.g;this.to(x,y,a,size);g.lineCap='round';
  for(const [w,col] of [[.25,'#101214'],[.17,'#5d646b'],[.06,'#dfe4e8']] as const){
   const o=w<.1?-.035:0;g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(o,-.02);g.lineTo(o,.78);
   for(const s of [-1,1]){g.moveTo(o,0);g.bezierCurveTo(s*.14+o,-.22,s*.52+o,-.2,s*.54+o,.24);}
   g.stroke();g.beginPath();g.arc(0,.93,.13,0,Math.PI*2);g.lineWidth=w*.62;g.stroke();
  }
  g.fillStyle='#3f454b';for(const s of [-1,1]){g.beginPath();g.moveTo(s*.4,.2);g.lineTo(s*.68,.2);g.lineTo(s*.5,.46);g.fill();}
 }
 hide(){if(this.on){this.on=false;this.el.classList.remove('on');}}
}

/* Wooden steps with a strip of light under each. They slide out ahead of him, light up under his feet and go dim behind him. */
export class Stairs{
 readonly el=document.createElement('div');private steps:HTMLElement[]=[];
 constructor(){this.el.className='mb-stairs';}
 open(count:number,wide:number){this.el.style.setProperty('--w',`${f(wide)}px`);while(this.steps.length<count)this.steps.push(part('mb-step',this.el));}
 set(i:number,x:number,y:number,state:''|'out'|'out lit'|'out dim'){const s=this.steps[i];if(!s)return;const at=`${f(x)}px ${f(y)}px`;if(s.style.translate!==at)s.style.translate=at;const c='mb-step '+state;if(s.className!==c)s.className=c;}
 hide(){for(const s of this.steps)if(s.className!=='mb-step')s.className='mb-step';}
}

/* A roller blind with a motor in its case. */
export class Blind{
 readonly el=document.createElement('div');private box=part('mb-case',this.el);private cloth=part('mb-cloth',this.el);private bar=part('mb-bar',this.el);private on=false;
 constructor(){this.el.className='mb-blind';}
 /* top: the edge it hangs from. y: its bottom bar. moving: the motor is running. */
 set(x:number,top:number,y:number,wide:number,lean:number,moving:boolean){
  const e=this.el.style;e.translate=`${f(x)}px ${f(top)}px`;e.setProperty('--w',`${f(wide)}px`);this.cloth.style.height=`${f(Math.max(0,y-top))}px`;this.bar.style.transform=`translateY(${f(Math.max(0,y-top))}px) rotate(${f(lean)}deg)`;
  this.box.classList.toggle('busy',moving);if(!this.on){this.on=true;this.el.classList.add('on');}
 }
 hide(){if(this.on){this.on=false;this.el.classList.remove('on');}}
}
