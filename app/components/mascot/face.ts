import { Color, Vector2, Vector3, type MeshStandardMaterial } from 'three';

// Live eyes and springy hair, added to the body's own material. The eyes are drawn over the painted ones, at their place on the head in the bind pose.
export const FACE={gaze:{value:new Vector2()},blink:{value:0},smile:{value:0},wide:{value:0},hair:{value:new Vector3()}};
export function liveFace(m:MeshStandardMaterial){
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uGaze:FACE.gaze,uBlink:FACE.blink,uSmile:FACE.smile,uWide:FACE.wide,uHair:FACE.hair,uSkin:{value:new Color('#eda26a')}});
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBind;uniform vec3 uHair;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
vBind=position;float top=smoothstep(.86,1.,position.y)+smoothstep(.12,.18,abs(position.x))*smoothstep(.74,.8,position.y)*.7;transformed+=uHair*top;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vBind;uniform vec2 uGaze;uniform float uBlink,uSmile,uWide;uniform vec3 uSkin;
float disc(vec2 p,vec2 c,float r,float w){return (1.-smoothstep(r-w,r+w,length(p-c)))*min(1.,r*r*1.6/(w*w));}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
float px=min(.03,max(length(dFdx(vBind.xy)),length(dFdy(vBind.xy))))*.75+1e-5; // one pixel, measured outside the branch: inside it the edges would show as a seam
if(vBind.z>.02&&abs(vBind.y-.7555)<.05){
 float side=sign(vBind.x);vec2 p=vBind.xy,c=vec2(side*.0587,.7555),r=vec2(.0322,.0288);float e=length((p-c)/r),w=px/.03,inside=1.-smoothstep(1.-w,1.+w,e);
 vec2 iris=c+vec2(-side*.0088,-.003)+uGaze*vec2(.0105,.0075);float size=.0228*(1.-.12*uWide);
 vec3 col=mix(vec3(.80,.74,.70),vec3(.93,.90,.87),smoothstep(.026,.008,p.y-c.y));
 col=mix(col,mix(vec3(.055,.018,.007),vec3(.24,.085,.025),smoothstep(.012,-.016,p.y-iris.y)),disc(p,iris,size,px));
 col=mix(col,vec3(.006,.003,.002),disc(p,iris,size*.58,px));
 col=mix(col,vec3(1.),disc(p,iris+vec2(.0085,.0105)-uGaze*.0015,.0047,px));col=mix(col,vec3(.75),disc(p,iris+vec2(-.008,-.009),.0022,px));
 float lid=c.y+r.y*(1.02-2.*uBlink)-abs(p.x-c.x)*abs(p.x-c.x)*7.*(1.-uBlink),low=c.y-r.y*(1.02-.85*uSmile)-(p.x-c.x)*(p.x-c.x)*14.*uSmile,q=px;
 float shut=smoothstep(lid-q,lid+q,p.y),up=1.-smoothstep(low-q,low+q,p.y);
 col=mix(col,uSkin*.97,max(shut*step(.02,uBlink),up*step(.02,uSmile)));
 float lash=(1.-smoothstep(.0016,.0016+q*2.,abs(p.y-lid)))*step(.02,uBlink)+(1.-smoothstep(.0008,.0008+q*2.,abs(p.y-low)))*step(.02,uSmile)*.6;col=mix(col,vec3(.03,.012,.006),clamp(lash,0.,1.));
 diffuseColor.rgb=mix(diffuseColor.rgb,col,inside);
}`);
 };
 m.needsUpdate=true;
}
