import { BufferAttribute, BufferGeometry, CanvasTexture, CylinderGeometry, DoubleSide, Group, Mesh, MeshStandardMaterial, SphereGeometry, SRGBColorSpace, TorusGeometry } from 'three';

// His umbrella: eight cloth panels that really fold and open on their ribs, a wooden shaft and a crook handle. The origin is the point he grips.
const PANELS=8,ACROSS=6,ALONG=9,RIB=.64,TOP=.74;
const ORANGE='#f05a28',CREAM='#fff1dd';

function cloth(orange:boolean,icon?:HTMLImageElement){
 const c=document.createElement('canvas');c.width=256;c.height=256;const g=c.getContext('2d')!;
 g.fillStyle=orange?ORANGE:CREAM;g.fillRect(0,0,256,256);
 // Hem band and stitching (the hem is the bottom of the canvas), and a soft shade towards the crown.
 g.fillStyle=orange?CREAM:ORANGE;g.fillRect(0,228,256,28);g.strokeStyle=orange?'#fff1dd88':'#f05a2866';g.lineWidth=3;g.setLineDash([9,8]);g.beginPath();g.moveTo(0,216);g.lineTo(256,216);g.stroke();
 const s=g.createLinearGradient(0,0,0,150);s.addColorStop(0,'#5a1d0855');s.addColorStop(1,'#5a1d0800');g.fillStyle=s;g.fillRect(0,0,256,150);
 if(icon)g.drawImage(icon,0,0,930,896,30,96,196,106);
 const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.anisotropy=4;return t;
}

export class Umbrella{
 group=new Group();open=0;
 private speed=0;private panels:BufferGeometry[]=[];private tips:Mesh[]=[];private canopy=new Group();
 constructor(){
  const orange=new MeshStandardMaterial({map:cloth(true),roughness:.72,side:DoubleSide}),cream=new MeshStandardMaterial({map:cloth(false),roughness:.78,side:DoubleSide}),brass=new MeshStandardMaterial({color:'#e8b26a',metalness:.35,roughness:.35}),wood=new MeshStandardMaterial({color:'#7a4424',roughness:.5});
  const icon=new Image();icon.onload=()=>{orange.map?.dispose();orange.map=cloth(true,icon);orange.needsUpdate=true;};icon.src='/assets/heseos-logo-white.png';
  for(let p=0;p<PANELS;p++){
   const g=new BufferGeometry(),n=(ACROSS+1)*(ALONG+1),uv=new Float32Array(n*2),idx:number[]=[];
   for(let j=0;j<=ALONG;j++)for(let i=0;i<=ACROSS;i++){const k=j*(ACROSS+1)+i;uv[k*2]=1-i/ACROSS;uv[k*2+1]=1-j/ALONG;if(i<ACROSS&&j<ALONG)idx.push(k,k+ACROSS+1,k+1,k+1,k+ACROSS+1,k+ACROSS+2);}
   g.setAttribute('position',new BufferAttribute(new Float32Array(n*3),3));g.setAttribute('uv',new BufferAttribute(uv,2));g.setIndex(idx);
   const m=new Mesh(g,p%2?cream:orange);m.frustumCulled=false;this.panels.push(g);this.canopy.add(m);
   const tip=new Mesh(new SphereGeometry(.014,8,6),brass);this.tips.push(tip);this.canopy.add(tip);
  }
  this.canopy.position.y=TOP;
  const shaft=new Mesh(new CylinderGeometry(.011,.011,TOP+.12,8),wood);shaft.position.y=(TOP-.12)/2;
  const ferrule=new Mesh(new CylinderGeometry(.004,.014,.1,8),brass);ferrule.position.y=TOP+.045;
  const crook=new Mesh(new TorusGeometry(.045,.015,8,16,Math.PI),wood);crook.position.set(.045,-.12,0);crook.rotation.z=Math.PI;
  this.group.add(this.canopy,shaft,ferrule,crook);this.group.visible=false;this.shape(0);
 }
 /* Springs towards open (1) or closed (0); opening overshoots a little, like the snap of a real one. */
 step(to:number,dt:number,t:number,wind:number){
  this.speed+=((to-this.open)*(to?210:120)-this.speed*(to?14:20))*dt;this.open=Math.max(0,Math.min(1.14,this.open+this.speed*dt));this.shape(t,wind);
 }
 private shape(t:number,wind=0){
  const o=this.open,start=(1-o)*1.44+.02,bend=.12+1.02*o,step=Math.PI*2/PANELS;
  for(let p=0;p<PANELS;p++){
   const pos=this.panels[p].getAttribute('position') as BufferAttribute,first=Math.PI/2+(p-.5)*step;
   for(let j=0;j<=ALONG;j++)for(let i=0;i<=ACROSS;i++){
    const g=i/ACROSS,mid=Math.sin(Math.PI*g),u=j/ALONG*(1-.075*mid*o),a=first+g*step;
    let r=RIB/bend*(Math.sin(start+bend*u)-Math.sin(start)),y=RIB/bend*(Math.cos(start+bend*u)-Math.cos(start));
    // Cloth hangs in a little between the ribs, puffs into pleats when folded, and flutters at the hem.
    r=r*(1-.07*mid*u*o)+mid*u*.03*(1-Math.min(1,o));y+=Math.sin(t*10+a*3+u*4)*(.004+wind*.012)*u*u*o;
    pos.setXYZ(j*(ACROSS+1)+i,Math.cos(a)*r,y,Math.sin(a)*r);
   }
   pos.needsUpdate=true;this.panels[p].computeVertexNormals();const e=ALONG*(ACROSS+1);this.tips[p].position.set(pos.getX(e),pos.getY(e),pos.getZ(e));
  }
 }
}
