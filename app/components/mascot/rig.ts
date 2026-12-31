import { Matrix4, AnimationMixer, LoopOnce, Quaternion, Vector3, type AnimationAction, type AnimationClip, type Bone, type KeyframeTrack, type Object3D } from 'three';

// His body has two layers. Recorded motion (walk, run, idle, wave, hop, dance, jump, land) drives the whole skeleton; hand-set poses take over single limbs
// where he touches something: a ledge, the swing's ropes or a cord. Both layers ease in and out, so anything can follow anything.
const REST={sx:0,sz:0,sy:0,nx:0,ny:0,nz:0,la:-.62,lx:0,le:.25,ra:-.62,rx:0,re:.25,lt:0,lo:-.06,lk:.04,rt:0,ro:-.06,rk:.04,lf:0,rf:0};
export type Pose=typeof REST;
export type Act='wave'|'cheer'|'clap'|'dance'|'point';
export type Move='stand'|'sit'|'swing'|'air'|'balance';
export type Clip='idle'|'walk'|'run'|'wave'|'hop'|'dance'|'jump'|'land'|'fall'|'getup';
type Limb='spine'|'armL'|'armR'|'legs';
/* What the physics hands to the pose: how far his legs trail behind his body, sideways and to the front. */
export type Drag={side:number;front:number};
const X=new Vector3(1,0,0),Y=new Vector3(0,1,0),Z=new Vector3(0,0,1),LE=new Vector3(-.74,-.67,0).normalize(),RE=new Vector3(-.74,.67,0).normalize();
const s=Math.sin;

export function target(move:Move,t:number,d:Drag):Pose{
 const p:Pose={...REST};
 if(move==='sit'||move==='swing'){
  const calm=.16+.14*(1+s(t*.37)),k=s(t*2.3)*calm,legs={lt:-1.42,rt:-1.42,lo:.03,ro:.03,lk:1.2+k+d.front,rk:1.2-k*.8+d.front,lf:.22+k*.3,rf:.22-k*.3};
  return move==='sit'?{...p,...legs,la:-.4,ra:-.4,lx:.44,rx:.44,le:.05,re:.05,sx:-.05}:{...p,...legs,la:.7,ra:.7,lx:-1.3,rx:-1.3,le:1.6,re:1.6,sx:-.07};
 }
 if(move==='air')return {...p,la:.95+s(t*9)*.1,ra:.95-s(t*9)*.1,le:.45,re:.45,lt:-.95,rt:-.35,lk:1.2,rk:.95,lo:.08,ro:.08,lf:.3,rf:.4};
 if(move==='balance'){const k=s(t*11)*.26;return {...p,la:.72+k,ra:.72-k,le:.15,re:.15,sz:k*.45};}
 return p;
}

/* Gestures for the upper body, also used while he sits. */
export function gesture(p:Pose,act:Act,t:number):Pose{
 if(act==='wave')return {...p,la:1.55+s(t*10)*.28,lx:0,le:.55+s(t*10-.7)*.25,sz:-.06};
 if(act==='point')return {...p,ra:-.22,rx:-1+s(t*5)*.1,re:.08,sx:.09,la:-.45,lx:.2};
 if(act==='clap'){const k=s(t*15)*.3;return {...p,la:-.5,ra:-.5,lx:-1.05,rx:-1.05,le:.95+k,re:.95+k,sx:.03+Math.abs(k)*.08};}
 if(act==='dance'){const b=s(t*6.5);return {...p,sz:.14*b,sy:.24*b,la:.5+.6*b,ra:.5-.6*b,lx:-.2,rx:-.2,le:.9,re:.9};}
 return {...p,la:1.6+s(t*12)*.2,ra:1.6-s(t*12)*.2,lx:0,rx:0,le:.2,re:.2,sx:-.05};
}

const BONES={low:'Spine02',up:'Spine',head:'Head',la:'LeftArm',le:'LeftForeArm',lh:'LeftHand',ra:'RightArm',re:'RightForeArm',rh:'RightHand',lt:'LeftUpLeg',lk:'LeftLeg',lf:'LeftFoot',rt:'RightUpLeg',rk:'RightLeg',rf:'RightFoot'} as const;
type Name=keyof typeof BONES;
const FILES:Record<Clip,string>={idle:'Idle_3',walk:'Casual_Walk',run:'Run_02',wave:'Big_Wave_Hello',hop:'Hop_with_Arms_Raised',dance:'Joyful_Dance_with_Hand_Sway',jump:'Regular_Jump',land:'Jumping_Down',fall:'falling_down',getup:'Stand_Up4'};
const ONCE:Clip[]=['wave','hop','jump','land','fall','getup'];

export class Rig{
 pose:Pose={...REST};
 /* Ground covered per second at normal playback, in body heights, so his feet never slide. */
 pace={walk:.5,run:1.6};
 private bones={} as Record<Name,{bone:Bone;local:Quaternion;parent:Quaternion;back:Quaternion}>;
 private mixer:AnimationMixer;private act={} as Record<Clip,AnimationAction>;private weight={} as Record<Clip,number>;private aim={} as Record<Clip,number>;
 private limb:Record<Limb,number>={spine:0,armL:0,armR:0,legs:0};private hips:Bone;private hipRest=new Vector3();private float=0;
 private look=new Quaternion();private flat=new Vector3();private q=new Quaternion();private r=new Quaternion();
 constructor(private root:Object3D,clips:AnimationClip[]){
  root.updateMatrixWorld(true);
  for(const key of Object.keys(BONES) as Name[]){
   const bone=root.getObjectByName(BONES[key]) as Bone|undefined;if(!bone)throw new Error(`Mascot bone missing: ${BONES[key]}`);
   const parent=bone.parent!.getWorldQuaternion(new Quaternion());this.bones[key]={bone,local:bone.quaternion.clone(),parent,back:parent.clone().invert()};
  }
  this.hips=root.getObjectByName('Hips') as Bone;this.hipRest.copy(this.hips.position);this.mixer=new AnimationMixer(root);
  for(const key of Object.keys(FILES) as Clip[]){
   const clip=clips.find(c=>c.name===FILES[key]);if(!clip)throw new Error(`Mascot clip missing: ${FILES[key]}`);
   // Keep him over his spot: each clip ends with his hips where they are at rest. Height stays as recorded.
   const track=clip.tracks.find((k:KeyframeTrack)=>k.name==='Hips.position');
   if(track){const v=track.values,n=v.length;let ox=v[n-3]-this.hipRest.x,oz=v[n-1]-this.hipRest.z;
    // The fall ends where getting up begins.
    if(key==='fall'){const up=clips.find(c=>c.name===FILES.getup)?.tracks.find(k=>k.name==='Hips.position')?.values;if(up){ox+=up[up.length-3]-up[0];oz+=up[up.length-1]-up[2];}}
    for(let i=0;i<n;i+=3){v[i]-=ox;v[i+2]-=oz;}}
   const a=this.mixer.clipAction(clip);if(ONCE.includes(key)){a.setLoop(LoopOnce,1);a.clampWhenFinished=true;}
   a.play();a.setEffectiveWeight(key==='idle'?1:0);this.act[key]=a;this.weight[key]=this.aim[key]=key==='idle'?1:0;
  }
  this.pace.walk=this.measure('walk',3);this.pace.run=this.measure('run',1);
  this.mixer.setTime(0);
 }
 private measure(key:Clip,cycles:number){
  const a=this.act[key],foot=this.bones.lf.bone,v=new Vector3();for(const k in this.act)this.act[k as Clip].setEffectiveWeight(k===key?1:0);
  let lo=9,hi=-9;const d=a.getClip().duration/cycles;for(let i=0;i<24;i++){this.mixer.setTime(d*i/24);this.root.updateMatrixWorld(true);foot.getWorldPosition(v);lo=Math.min(lo,v.z);hi=Math.max(hi,v.z);}
  return (hi-lo)*(key==='run'?2.5:1.9)/d;
 }
 /* Sets which recorded motions play, and how strongly. */
 blend(to:Partial<Record<Clip,number>>){for(const k in this.aim)this.aim[k as Clip]=to[k as Clip]??0;}
 start(key:Clip,from=0,rate=1){const a=this.act[key];a.reset().play();a.time=from;a.setEffectiveTimeScale(rate);if(this.weight[key]<.02)this.weight[key]=.02;}
 rate(key:Clip,r:number){this.act[key].setEffectiveTimeScale(r);}
 scrub(key:Clip,time:number){const a=this.act[key];a.enabled=true;a.paused=false;a.setEffectiveTimeScale(0);a.time=time;}
 update(dt:number,to:Pose,limbs:Partial<Record<Limb,number>>,look:{x:number;y:number;z:number},floating:boolean,quick=10){
  let sum=0;for(const k in this.aim){const c=k as Clip;this.weight[c]+=(this.aim[c]-this.weight[c])*(1-Math.exp(-quick*dt));sum+=this.weight[c];}
  for(const k in this.act){const c=k as Clip,w=this.weight[c]/(sum||1);this.act[c].enabled=true;this.act[c].setEffectiveWeight(w<.002?0:w);}
  this.mixer.update(dt);
  const e=1-Math.exp(-11*dt);for(const n of Object.keys(to) as (keyof Pose)[])this.pose[n]+=(to[n]-this.pose[n])*e;
  for(const k in this.limb){const l=k as Limb;this.limb[l]+=((limbs[l]??0)-this.limb[l])*(1-Math.exp(-10*dt));}
  this.float+=((floating?1:0)-this.float)*(1-Math.exp(-14*dt));this.hips.position.y+=(this.hipRest.y-this.hips.position.y)*this.float;
  const p=this.pose,L=this.limb;
  this.turn('low',L.spine,[Y,p.sy],[X,p.sx]);this.turn('up',L.spine,[Z,p.sz],[X,p.sx]);
  this.turn('la',L.armL,[X,p.lx],[Z,p.la]);this.turn('le',L.armL,[LE,p.le]);this.turn('lh',L.armL);this.turn('ra',L.armR,[X,p.rx],[Z,-p.ra]);this.turn('re',L.armR,[RE,p.re]);this.turn('rh',L.armR);
  this.turn('lt',L.legs,[X,p.lt],[Z,p.lo]);this.turn('lk',L.legs,[X,p.lk]);this.turn('lf',L.legs,[X,p.lf]);this.turn('rt',L.legs,[X,p.rt],[Z,-p.ro]);this.turn('rk',L.legs,[X,p.rk]);this.turn('rf',L.legs,[X,p.rf]);
  // The head looks around on top of whatever the body is doing.
  const h=this.bones.head;this.look.identity();for(const [axis,a] of [[Y,look.x],[X,look.y],[Z,look.z]] as const)this.look.multiply(this.q.setFromAxisAngle(axis,a));
  h.bone.quaternion.premultiply(this.r.copy(h.back).multiply(this.look).multiply(h.parent));
 }
 private turn(name:Name,w:number,...parts:[Vector3,number][]){
  if(w<.004)return;const b=this.bones[name];this.r.identity();for(const [axis,a] of parts)this.r.multiply(this.q.setFromAxisAngle(axis,a));
  b.bone.quaternion.slerp(this.q.copy(b.back).multiply(this.r).multiply(b.parent).multiply(b.local),w);
 }
 /* Puts a palm on a point in the scene by bending the shoulder and elbow. Call it last, once he is placed for this frame. */
 reach(side:'l'|'r',to:Vector3,w:number){
  if(w<.004)return;const A=this.bones[side==='l'?'la':'ra'].bone,B=this.bones[side==='l'?'le':'re'].bone,C=this.bones[side==='l'?'lh':'rh'].bone;
  const a=new Vector3(),b=new Vector3(),c=new Vector3(),u=new Vector3(),n=new Vector3(side==='l'?.35:-.35,-1,0),q=new Quaternion(),p=new Quaternion();
  const spots=()=>{this.root.updateWorldMatrix(true,true);A.getWorldPosition(a);B.getWorldPosition(b);C.getWorldPosition(c);c.lerp(b,-.35);};
  const swing=(bone:Bone,from:Vector3,want:Vector3)=>{q.identity().slerp(new Quaternion().setFromUnitVectors(from.normalize(),want.normalize()),w);bone.parent!.getWorldQuaternion(p);bone.quaternion.premultiply(p.clone().invert().multiply(q).multiply(p));};
  spots();const l1=a.distanceTo(b),l2=b.distanceTo(c);u.copy(to).sub(a);const d=Math.min(Math.max(u.length(),Math.abs(l1-l2)*1.05),(l1+l2)*.985);u.normalize();
  const cos=Math.min(1,Math.max(-1,(l1*l1+d*d-l2*l2)/(2*l1*d)));n.addScaledVector(u,-n.dot(u)).normalize();
  const elbow=u.clone().multiplyScalar(l1*cos).addScaledVector(n,l1*Math.sqrt(1-cos*cos)),end=a.clone().addScaledVector(u,d);
  swing(A,b.clone().sub(a),elbow);spots();swing(B,c.clone().sub(b),end.sub(b));
 }
 /* Lays an open hand flat against something in front of him, fingers up and a little out. Call it after reach. */
 flatten(side:'l'|'r',w:number,out=.3){
  if(w<.004)return;const b=this.bones[side==='l'?'lh':'rh'],s=side==='l'?1:-1,q=new Quaternion(),f=new Vector3(s*Math.sin(out),Math.cos(out),0),n=new Vector3(0,0,1);
  // At rest his fingers point sideways and his palms down.
  const to=new Matrix4().makeBasis(f,n,new Vector3().crossVectors(f,n)),from=new Matrix4().makeBasis(new Vector3(s,0,0),new Vector3(0,-1,0),new Vector3(0,0,-s));
  this.r.setFromRotationMatrix(to.multiply(from.transpose())).multiply(b.parent).multiply(b.local);b.bone.parent!.getWorldQuaternion(q);b.bone.quaternion.slerp(q.invert().multiply(this.r),w);
 }
 /* Where a joint is in the scene. */
 where(name:Name,out:Vector3){return this.bones[name].bone.getWorldPosition(out);}
 /* Lengthens an arm like rubber, so his hand clears his big head: k is how much longer. The hand keeps its size. */
 stretch(side:'l'|'r',k:number){const A=this.bones[side==='l'?'la':'ra'].bone,B=this.bones[side==='l'?'le':'re'].bone,C=this.bones[side==='l'?'lh':'rh'].bone,v=this.flat.copy(B.position).normalize();v.set(v.x*v.x,v.y*v.y,v.z*v.z).multiplyScalar(k);A.scale.set(1+v.x,1+v.y,1+v.z);C.scale.set(1/(1+v.x),1/(1+v.y),1/(1+v.z));}
 /* Middle of a palm: in the model's own space, or in the scene. */
 palm(out:Vector3,scene=false,side:'l'|'r'='r'){const a=new Vector3();this.root.updateWorldMatrix(true,true);this.bones[side==='l'?'le':'re'].bone.getWorldPosition(a);this.bones[side==='l'?'lh':'rh'].bone.getWorldPosition(out);out.lerp(a,-.4);return scene?out:this.root.worldToLocal(out);}
}
