import type { Point } from './games';
import { Blind, Rope, Stairs } from './gear';
import { Pane } from './pane';

// What his stunts leave on the screen: the thread he swings on, the glass he falls against (pane.ts), and what he climbs back up with: his ladder, and the rope, stairs and blind (gear.ts). Plain elements over the page that never take clicks.
const NS='http://www.w3.org/2000/svg',f=(n:number)=>n.toFixed(1),at=(p:Point)=>`${f(p.x)} ${f(p.y)}`;
const add=(name:string,cls:string,to:Element)=>{const e=document.createElementNS(NS,name) as SVGElement;if(cls)e.setAttribute('class',cls);to.appendChild(e);return e;};
/* A straight thread, or one that still trembles: wave is how far, in pixels. */
const line=(a:Point,b:Point,wave:number,t:number)=>{
 if(wave<.5)return `M${at(a)}L${at(b)}`;
 const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,n=22;let d=`M${at(a)}`;
 for(let i=1;i<=n;i++){const k=i/n,w=Math.sin(k*Math.PI*6-t*38)*wave*Math.sin(k*Math.PI);d+=`L${at({x:a.x+dx*k-dy/l*w,y:a.y+dy*k+dx/l*w})}`;}
 return d;
};
/* A second strand wound around a thread. */
const twist=(a:Point,b:Point)=>{
 const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,n=Math.max(4,Math.round(l/13));let d=`M${at(a)}`;
 for(let i=1;i<=n;i++){const k=i/n,w=i===n?0:i%2?4.6:-4.6;d+=`L${at({x:a.x+dx*k-dy/l*w,y:a.y+dy*k+dx/l*w})}`;}
 return d;
};
export class Effects{
 private back=document.createElement('div');private front=document.createElement('div');
 private main:SVGElement[];private old:SVGElement[];private patch:SVGElement[];private glare=document.createElement('i');private steps=document.createElement('i');
 private loose:{a:Point;b:Point;age:number}|null=null;private holds=false;private shake=0;private away=true;
 /* The glass he falls against. */
 readonly pane=new Pane();
 readonly rope=new Rope();readonly stairs=new Stairs();readonly blind=new Blind();
 constructor(){
  this.back.className='mb-back';this.front.className='mb-front';this.glare.className='mb-glare';this.pane.el.className='mb-pane';this.steps.className='mb-ladder';
  const s=add('svg','',this.back),pair=(to:Element)=>[add('path','mb-under',to),add('path','mb-thread',to)];
  this.patch=pair(s);this.old=pair(s);this.main=pair(s);
  for(const e of [this.steps,this.blind.el,this.stairs.el,this.rope.el])this.back.appendChild(e);this.front.appendChild(this.glare);this.front.appendChild(this.pane.el);document.body.appendChild(this.back);document.body.appendChild(this.front);
 }
 private draw(to:SVGElement[],d:string){for(const e of to)if(e.getAttribute('d')!==d)e.setAttribute('d',d);}
 /* web: the one he swings on, twisted from two strands. hot: the pointer is on it. */
 thread(a:Point|null,b?:Point,wave=0,t=0,web=false,hot=false){this.holds=!!a;this.draw(this.main,a&&b?line(a,b,wave,t)+(web?twist(a,b):''):'');for(const e of this.main)e.classList.toggle('hot',hot&&!!a);}
 /* The little web where the thread sticks to the top of the screen. */
 stick(p:Point){
  const tips=Array.from({length:8},(_,i)=>{const a=Math.PI*(.02+.96*i/7)+(Math.random()-.5)*.16,l=16+Math.random()*20;return {x:p.x+Math.cos(a)*l,y:p.y+Math.sin(a)*l};}),ring=(k:number)=>'M'+tips.map(q=>at({x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k})).join('L');
  this.draw(this.patch,tips.map(q=>`M${at(p)}L${at(q)}`).join('')+ring(.42)+ring(.76));
 }
 /* He let go, or it snapped: the end springs back up to where it is stuck. */
 release(a:Point,b:Point){this.loose={a:{...a},b:{...b},age:0};}
 step(dt:number,t:number){
  const l=this.loose;
  if(l){l.age+=dt;const e=1-l.age/.6;if(e<=0){this.loose=null;this.draw(this.old,'');}else this.draw(this.old,line(l.a,{x:l.a.x+(l.b.x-l.a.x)*e+Math.sin(l.age*21)*26*e,y:l.a.y+(l.b.y-l.a.y)*e*e},13*e,t));}
  if(!this.loose&&!this.holds)this.draw(this.patch,'');
  if(this.shake>.01){this.shake*=Math.exp(-5.5*dt);const k=Math.sin(t*62)*this.shake;this.glare.style.transform=`translate(${f(k*22)}px,${f(k*7)}px) skewX(${f(k*1.6)}deg)`;}
 }
 /* He comes close to the glass: everything behind him goes out of focus. */
 near(on:boolean){this.back.classList.toggle('far',on);}
 /* The glass gives a little and trembles, but holds. */
 jolt(k:number){this.shake=Math.max(this.shake,k);this.front.classList.add('hit');}
 clean(){this.near(false);this.front.classList.remove('hit');this.away=true;this.pane.touch(null);}
 /* k: how far it has come up from the bottom of the screen. */
 ladder(x:number,top:number,bottom:number,k:number,w:number){const s=this.steps.style;if(k<=0){s.visibility='hidden';return;}s.visibility='visible';s.width=`${f(w)}px`;s.height=`${f(Math.max(0,bottom-top))}px`;s.setProperty('--r',`${f(w*.52)}px`);s.transform=`translate(${f(x-w/2)}px,${f(top+(1-k)*(bottom-top+60))}px)`;}
 /* Once he is drawn: the breath and the smudges of this frame. They fade when he has gone, and until then can be wiped off. */
 surface(dt:number){this.pane.draw(dt,this.away);}
 press(w:number,h:number){this.away=false;this.pane.open(w,h);}
 clear(){this.loose=null;this.thread(null);this.draw(this.old,'');this.draw(this.patch,'');this.clean();this.ladder(0,0,0,0,0);this.rope.hide();this.stairs.hide();this.blind.hide();}
 dispose(){this.pane.shut();this.back.remove();this.front.remove();}
}
