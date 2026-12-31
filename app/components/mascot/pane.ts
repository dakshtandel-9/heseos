import type { Point } from './games';

// The inside of the screen while he is behind it: his breath, which the visitor can wipe off, and the smudges his skin leaves. One canvas in front of him.
type Drop={x:number;y:number;to:number;speed:number;wait:number};
const canvas=(w=1,h=1)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
export class Pane{
 el=canvas();private out=this.el.getContext('2d')!;
 // The breath is worked out on a coarse grid; stretched over the screen it turns soft by itself.
 private fog=new Float32Array(0);private grain=new Float32Array(0);private cell=4;private gw=0;private gh=0;private mist=canvas();private pixels:ImageData|null=null;
 private marks=canvas();private grease=0;private held=canvas();private at:{x:number;y:number;w:number;h:number}|null=null;private drops:Drop[]=[];
 live=false;
 open(w:number,h:number){
  this.cell=Math.max(3,Math.sqrt(w*h/130000));this.gw=Math.ceil(w/this.cell);this.gh=Math.ceil(h/this.cell);const n=this.gw*this.gh;
  this.fog=new Float32Array(n);this.grain=Float32Array.from({length:n},()=>.91+Math.random()*.18);this.el.width=this.marks.width=w;this.el.height=this.marks.height=h;this.mist.width=this.gw;this.mist.height=this.gh;
  this.pixels=new ImageData(this.gw,this.gh);for(let i=0;i<n;i++)this.pixels.data.set([232,239,242],i*4);this.grease=1;this.drops=[];this.at=null;this.live=true;
 }
 private near(x0:number,y0:number,x1:number,y1:number,m:number,f:(i:number,x:number,y:number)=>void){
  const c=this.cell,a=Math.max(0,Math.floor((Math.min(x0,x1)-m)/c)),b=Math.min(this.gw-1,Math.ceil((Math.max(x0,x1)+m)/c)),d=Math.max(0,Math.floor((Math.min(y0,y1)-m)/c)),e=Math.min(this.gh-1,Math.ceil((Math.max(y0,y1)+m)/c));
  for(let j=d;j<=e;j++)for(let i=a;i<=b;i++)f(j*this.gw+i,(i+.5)*c,(j+.5)*c);
 }
 breathe(p:Point,r:number,k:number){if(this.live)this.near(p.x,p.y,p.x,p.y,r*1.8,(i,x,y)=>{const d=((x-p.x)**2+((y-p.y)*1.15)**2)/r/r;this.fog[i]=Math.min(1,this.fog[i]+k*Math.exp(-d*1.5)*(1-this.fog[i]*.8));});}
 /* A finger, or a drop of water, from a to b. */
 wipe(a:Point,b:Point,r:number,skin=true){
  if(!this.live)return;const dx=b.x-a.x,dy=b.y-a.y,l=dx*dx+dy*dy||1;
  this.near(a.x,a.y,b.x,b.y,r+this.cell*2,(i,x,y)=>{
   const k=Math.min(1,Math.max(0,((x-a.x)*dx+(y-a.y)*dy)/l)),d=Math.hypot(x-a.x-dx*k,y-a.y-dy*k)-r;
   // The water he pushes aside gathers along the edge.
   if(d<0)this.fog[i]*=Math.max(0,1+d/this.cell);else if(d<this.cell*1.6&&this.fog[i]>.12)this.fog[i]=Math.min(1,this.fog[i]*1.05);
  });
  if(skin){const m=this.marks.getContext('2d')!;m.globalCompositeOperation='destination-out';m.globalAlpha=.6;m.lineWidth=r*2;m.lineCap='round';m.beginPath();m.moveTo(a.x,a.y);m.lineTo(b.x,b.y);m.stroke();m.globalCompositeOperation='source-over';}
 }
 drip(p:Point,far:number,wait:number){this.drops.push({x:p.x,y:p.y,to:p.y+far,speed:14+Math.random()*16,wait});}
 /* What touches the glass in this frame, drawn white; null when nothing does. */
 touch(c:HTMLCanvasElement|null,x=0,y=0,w=0,h=0){if(!c||!this.live){this.at=null;return;}const m=this.held,W=Math.round(w),h1=Math.round(h);if(m.width!==W||m.height!==h1){m.width=W;m.height=h1;}const g=m.getContext('2d')!;g.clearRect(0,0,W,h1);g.drawImage(c,0,0,W,h1);this.at={x,y,w:W,h:h1};}
 /* What he leaves behind on it: k is how much. */
 smudge(c:HTMLCanvasElement,x:number,y:number,w:number,h:number,k:number){if(!this.live)return;const m=this.marks.getContext('2d')!;m.globalAlpha=Math.min(1,k);m.drawImage(c,x,y,w,h);}
 draw(dt:number,gone:boolean){
  if(!this.live||!this.pixels)return;
  for(const d of this.drops){d.wait-=dt;if(d.wait>0||d.y>=d.to)continue;const y=Math.min(d.to,d.y+d.speed*(.4+1.2*Math.abs(Math.sin(d.y*.09+d.x)))*dt);this.wipe(d,{x:d.x,y},this.cell*.75,false);d.y=y;}
  const {fog,grain}=this,p=this.pixels.data,dry=(gone?.17:.075)*dt;let left=0;
  for(let i=0;i<fog.length;i++){let v=fog[i];if(v>0){v=fog[i]=Math.max(0,v-dry);if(v>left)left=v;}p[i*4+3]=v>0?Math.min(1,v*grain[i]*1.1)*205:0;}
  this.mist.getContext('2d')!.putImageData(this.pixels,0,0);if(gone)this.grease=Math.max(0,this.grease-dt*.28);
  const g=this.out,w=this.el.width,h=this.el.height;g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);g.globalAlpha=this.grease*.6;g.drawImage(this.marks,0,0);g.globalAlpha=1;g.drawImage(this.mist,0,0,w,h);
  // Where he is pressed against it there is no breath in between.
  if(this.at){g.globalCompositeOperation='destination-out';g.drawImage(this.held,this.at.x,this.at.y);}
  if(gone&&left<=0&&this.grease<=0)this.shut();
 }
 shut(){if(!this.live)return;this.live=false;this.at=null;this.fog=new Float32Array(0);this.pixels=null;for(const c of [this.el,this.marks,this.held,this.mist])c.width=c.height=1;}
}
