import { BufferAttribute, CircleGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, OctahedronGeometry, PlaneGeometry, Vector3 } from 'three';

// His hero kit: a cape that hangs from his shoulders and follows every move (the mask is painted on in face.ts), and the stars he sees after a hard landing. In body heights.
const COLS=6,ROWS=9,LONG=.46;
export class Cape{
 group=new Group();private cloth:Mesh<PlaneGeometry,MeshStandardMaterial>;private wind=new Vector3();private size=0;
 private a=new Vector3();private d=new Vector3();private p=new Vector3();private mid=new Vector3();private across=new Vector3();
 constructor(){
  this.cloth=new Mesh(new PlaneGeometry(1,1,COLS,ROWS),new MeshStandardMaterial({color:'#f05a28',roughness:.62,side:DoubleSide}));
  const clasp=new MeshStandardMaterial({color:'#ffe2b0',roughness:.4});for(const s of [0,1]){const m=new Mesh(new CircleGeometry(.018,14),clasp);m.name=`c${s}`;this.group.add(m);}
  this.group.add(this.cloth);this.group.visible=false;
 }
 /* left, right: his shoulders. down: where the ground is. wind: against his speed. ground: it can lie at his feet. All as seen from his own body. */
 step(on:boolean,dt:number,t:number,left:Vector3,right:Vector3,down:Vector3,wind:Vector3,ground:boolean){
  this.size+=((on?1:0)-this.size)*(1-Math.exp(-(on?14:9)*dt));this.group.visible=this.size>.03;if(!this.group.visible)return;
  this.wind.lerp(this.p.copy(wind).multiplyScalar(1/(1+wind.length()*.3)),1-Math.exp(-6*dt));const {mid,across,a,d,p}=this,gust=Math.min(1,this.wind.length()/2.4),pos=this.cloth.geometry.getAttribute('position') as BufferAttribute,seg=LONG*this.size/ROWS;
  mid.copy(left).add(right).multiplyScalar(.5);across.copy(left).sub(right).multiplyScalar(.5);
  for(let i=0;i<=COLS;i++){
   const u=i/COLS*2-1;a.copy(mid).addScaledVector(across,u*.92);a.y+=.03+.012*u*u;a.z=mid.z-.075-.02*(1-u*u);
   for(let j=0;j<=ROWS;j++){
    pos.setXYZ(j*(COLS+1)+i,a.x,a.y,a.z);const k=j/ROWS,flap=Math.sin(t*(7+gust*8)-j*1.05+u*1.3)*(.1+.62*gust)*(.25+.75*k);
    d.copy(down).addScaledVector(this.wind,.3+.5*k);d.x+=u*.28+flap*.45;d.y+=flap*.4;d.z+=-.16+flap+Math.cos(u*4.7)*.14;if(ground&&a.y<.05)d.set(u*.4,(.016-a.y)*8,-1);d.normalize();
    a.addScaledVector(d,seg);if(ground)a.y=Math.max(a.y,.014);
    // It lies on his back, never inside him.
    if(Math.abs(a.x)<.2&&a.y>.08&&a.y<1)a.z=Math.min(a.z,mid.z-.085-.03*k);
   }
  }
  pos.needsUpdate=true;this.cloth.geometry.computeVertexNormals();
  for(const s of [0,1]){const c=this.group.getObjectByName(`c${s}`)!;p.copy(s?left:right);c.position.set(p.x*.62+mid.x*.38,p.y+.012,p.z+.085);c.scale.setScalar(this.size);}
 }
}
export class Stars{
 group=new Group();private size=0;
 constructor(){const m=new MeshStandardMaterial({color:'#ffc93f',emissive:'#a86a00',roughness:.4});for(let i=0;i<4;i++)this.group.add(new Mesh(new OctahedronGeometry(.034),m));this.group.visible=false;}
 step(on:boolean,dt:number,t:number,head:Vector3){
  this.size+=((on?1:0)-this.size)*(1-Math.exp(-9*dt));this.group.visible=this.size>.03;if(!this.group.visible)return;
  this.group.position.copy(head);this.group.children.forEach((s,i)=>{const a=t*4.6+i*Math.PI/2;s.position.set(Math.cos(a)*.25,.24+Math.sin(a)*.05,Math.sin(a)*.25);s.rotation.set(t*3,t*4,0);s.scale.setScalar(this.size);});
 }
}
