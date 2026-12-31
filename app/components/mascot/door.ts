import { BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, PlaneGeometry, Plane, SRGBColorSpace, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// How he gets about: a small smart door that comes up out of a card's edge, unlocks, lets him through and sinks away again. In body heights, origin at the middle of the threshold.
export const DOOR_Z=-.3,DOOR_YAW=-.32;
/* Seconds at which he may walk through and is done, and at which the door is gone. */
export const DOOR={in:{walk:.6,done:1.18,end:1.75},out:{walk:.46,done:.98,end:1.4}};
const clamp=(v:number)=>Math.min(1,Math.max(0,v)),ease=(k:number)=>k*k*(3-2*k),back=(k:number)=>1+2.7*(k-1)**3+1.7*(k-1)**2;
export class Door{
 group=new Group();private panel=new Group();private led=new MeshBasicMaterial({color:'#ff4a3d'});
 /* Hides the part of him that is still behind the door. */
 cut=new Plane(new Vector3(0,0,1),99);
 constructor(){
  const cream=new MeshStandardMaterial({color:'#f6e7cf',roughness:.7}),wood=new MeshStandardMaterial({color:'#f05a28',roughness:.5}),dark=new MeshStandardMaterial({color:'#c2431a',roughness:.6}),black=new MeshStandardMaterial({color:'#17130f',roughness:.35});
  const add=(to:Group,g:BoxGeometry,m:MeshStandardMaterial|MeshBasicMaterial,x:number,y:number,z:number)=>{const o=new Mesh(g,m);o.position.set(x,y,z);to.add(o);};
  for(const x of [-.36,.36])add(this.group,new RoundedBoxGeometry(.07,1.27,.13,2,.015),cream,x,.635,0);
  add(this.group,new RoundedBoxGeometry(.86,.08,.16,2,.02),cream,0,1.29,0);add(this.group,new BoxGeometry(.7,.025,.16),cream,0,.0125,0);
  const c=document.createElement('canvas');c.width=64;c.height=128;const g=c.getContext('2d')!,r=g.createRadialGradient(32,70,4,32,70,80);r.addColorStop(0,'#fffaf0');r.addColorStop(.5,'#ffe0a6');r.addColorStop(1,'#ffb35c');g.fillStyle=r;g.fillRect(0,0,64,128);
  const map=new CanvasTexture(c);map.colorSpace=SRGBColorSpace;const glow=new Mesh(new PlaneGeometry(.66,1.24),new MeshBasicMaterial({map,toneMapped:false}));glow.position.set(0,.63,-.02);this.group.add(glow);
  // The panel turns on its left edge; it has two sunk fields and a smart lock.
  this.panel.position.set(-.325,.02,.03);this.group.add(this.panel);
  add(this.panel,new RoundedBoxGeometry(.65,1.22,.045,2,.012),wood,.325,.61,0);
  for(const [y,h] of [[.86,.5],[.29,.36]])add(this.panel,new BoxGeometry(.4,h,.01),dark,.27,y,.022);
  add(this.panel,new RoundedBoxGeometry(.075,.24,.035,2,.012),black,.575,.6,.035);add(this.panel,new BoxGeometry(.12,.024,.03),black,.53,.56,.06);
  add(this.panel,new BoxGeometry(.04,.04,.012),this.led,.575,.675,.056);
 }
 /* c: seconds since it started to come up. Returns false once it has sunk away. */
 play(c:number,out:boolean){
  const [up,green,open,shut,sink]=out?[.24,.18,.22,.98,1.18]:[.34,.36,.4,1.26,1.5],end=(out?DOOR.out:DOOR.in).end;
  const swing=ease(clamp((c-open)/.28))-ease(clamp((c-shut)/.22));
  this.group.scale.set(1,Math.max(.001,back(clamp(c/up))*(1-ease(clamp((c-sink)/(end-sink))))),1);this.group.rotation.y=DOOR_YAW;this.panel.rotation.y=-swing*1.85;
  this.led.color.set(c>green&&c<shut+.18?'#4dff8a':'#ff4a3d');return this.group.visible=c<end;
 }
 /* How far behind the threshold he stands: 0 is out in the open. */
 static depth(c:number,out:boolean){const d=out?DOOR.out:DOOR.in,k=ease(clamp((c-d.walk)/(d.done-d.walk)));return -(out?k:1-k)*.95;}
}
