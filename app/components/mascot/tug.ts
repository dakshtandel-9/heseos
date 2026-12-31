import { CylinderGeometry, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Everything for the opening act on the home page: he stands on a plank under Book a Demo and tugs a stuck cord, tumbles to the bottom left corner,
// runs to the phone button and tugs that one too. The act itself is played by engine.ts; this file holds its timing, props and page elements.
export type Step='raise'|'door'|'bye'|'rise'|'tug'|'heave'|'fall'|'down'|'up'|'run'|'grip'|'tug2'|'heave2'|'free';
/* Seconds of struggling before he manages on his own. */
export const ALONE={demo:5,phone:10};
export const CTA='.hdr-cta',PHONE='.cd-call',STAND=1.24,WIDE='(min-width: 834px)';

const ease=(k:number)=>k*k*(3-2*k);
/* One tug after another: pull, hold on trembling, let go. 0–1. */
export function strain(t:number){const p=(t%1.2)/1.2;return p<.28?ease(p/.28):p<.7?1+Math.sin(t*46)*.05:1-ease((p-.7)/.3);}

const UP=new Vector3(0,1,0);
/* The plank he stands on, the cord and its handle. Placed in body heights from his feet. */
export class Tackle{
 group=new Group();private frame=new Group();private cord:Mesh;private bar:Mesh;private v=new Vector3();
 constructor(){
  const rope=new MeshStandardMaterial({color:'#f4dcc0',roughness:.9}),wood=new MeshStandardMaterial({color:'#f05a28',roughness:.5});
  for(const x of [-.38,.38]){const m=new Mesh(new CylinderGeometry(.008,.008,1,6),rope);m.position.set(x,.5,-.06);this.frame.add(m);}
  const plank=new Mesh(new RoundedBoxGeometry(.84,.035,.26,2,.012),wood);plank.name='plank';
  this.cord=new Mesh(new CylinderGeometry(.011,.011,1,6),new MeshStandardMaterial({color:'#ffd9a0',roughness:.8}));
  this.bar=new Mesh(new CylinderGeometry(.021,.021,.25,12),wood);this.bar.rotation.order='YXZ';
  this.group.add(this.frame,plank,this.cord,this.bar);plank.position.set(0,-.02,-.02);
 }
 /* height of the plank's ropes (0 hides the plank), where the cord is tied, and where he holds it. */
 set(height:number,tied:Vector3|null,grip:Vector3,yaw:number){
  this.frame.visible=height>0;this.frame.scale.y=height||1;this.group.getObjectByName('plank')!.visible=height>0;
  this.cord.visible=this.bar.visible=!!tied;if(!tied)return;
  this.v.copy(tied).sub(grip);this.cord.position.copy(grip).addScaledVector(this.v,.5);this.cord.scale.y=this.v.length();this.cord.quaternion.setFromUnitVectors(UP,this.v.normalize());
  this.bar.position.copy(grip);this.bar.rotation.set(0,yaw,Math.PI/2);
 }
}
