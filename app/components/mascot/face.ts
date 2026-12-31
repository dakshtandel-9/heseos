import { Color, Vector2, Vector3, Vector4, type MeshStandardMaterial } from 'three';

// Live eyes, springy hair, his hero mask and a face pressed against glass, added to the body's own material. The eyes are drawn over the painted ones, at their place on the head in the bind pose.
export const FACE={gaze:{value:new Vector2()},blink:{value:0},smile:{value:0},wide:{value:0},hair:{value:new Vector3()},mask:{value:0},wink:{value:0},press:{value:0},
 /* The glass he is pressed against: its depth is x + y·X + z·Y in the scene, w how much of it is there. soft: how gently he gives way. skin: how far the skin of his face is left behind when he moves. print: 1 draws only what touches the glass, 2 the smudge it leaves there. */
 glass:{value:new Vector4()},soft:{value:.012},skin:{value:new Vector2()},print:{value:0}};
export function liveFace(m:MeshStandardMaterial){
 m.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{uGaze:FACE.gaze,uBlink:FACE.blink,uSmile:FACE.smile,uWide:FACE.wide,uHair:FACE.hair,uMask:FACE.mask,uWink:FACE.wink,uPress:FACE.press,uGlass:FACE.glass,uSoft:FACE.soft,uLag:FACE.skin,uPrint:FACE.print,uSkin:{value:new Color('#eda26a')}});
  s.vertexShader=s.vertexShader.replace('#include <common>',`#include <common>
varying vec3 vBind;varying float vOver;uniform vec3 uHair;uniform float uPress,uSoft;uniform vec4 uGlass;uniform vec2 uLag;`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
vBind=position;float top=smoothstep(.86,1.,position.y)+smoothstep(.12,.18,abs(position.x))*smoothstep(.74,.8,position.y)*.7;transformed+=uHair*top;
// The cheek pushes his mouth together: squashed lips.
vec2 lips=position.xy-vec2(.004,.677);float o=step(.03,position.z)*exp(-lips.x*lips.x*230.-lips.y*lips.y*900.)*uPress;transformed.xy+=lips*vec2(-.5,.7)*o+vec2(-.012,-.004)*o;`)
   .replace('#include <project_vertex>',`#include <project_vertex>
vOver=-99.;
if(uGlass.w>.001){
 // Whatever would go through the glass is pressed flat against it and gives way to the sides. The camera is 2 in front of the scene.
 float over=(mvPosition.z+2.-dot(uGlass.xyz,vec3(1.,mvPosition.xy)))/uSoft,give=uSoft*uGlass.w*(over>12.?over:log(1.+exp(over)));
 mvPosition.z-=give*.96;mvPosition.xy+=vNormal.xy*give*.5+uLag*smoothstep(0.,3.,over)*smoothstep(.58,.64,position.y)*uGlass.w;
 vNormal=normalize(mix(vNormal,vec3(0.,0.,1.),smoothstep(-.5,2.,over)*uGlass.w*.8));vOver=over-8.*(1.-uGlass.w);
 gl_Position=projectionMatrix*mvPosition;
}`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vBind;varying float vOver;uniform vec2 uGaze;uniform float uBlink,uSmile,uWide,uMask,uWink,uPress,uPrint;uniform vec3 uSkin;
float disc(vec2 p,vec2 c,float r,float w){return (1.-smoothstep(r-w,r+w,length(p-c)))*min(1.,r*r*1.6/(w*w));}`)
   .replace('#include <map_fragment>',`#include <map_fragment>
float px=min(.03,max(length(dFdx(vBind.xy)),length(dFdy(vBind.xy))))*.75+1e-5; // one pixel, measured outside the branch: inside it the edges would show as a seam
float held=smoothstep(.2,.9,vOver);
if(uMask>.01&&vBind.z>-.05){
 // Only where there is skin: it goes round under his hair.
 float ax=abs(vBind.x),h=.05-.026*exp(-ax*ax*1500.)-.036*smoothstep(.1,.18,ax),m=(1.-smoothstep(h-px,h+px,abs(vBind.y-.757-.1*max(0.,ax-.06))))*step(ax,.22*uMask);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.011,.012,.013),m*max(smoothstep(.16,.3,dot(diffuseColor.rgb,vec3(.4,.4,.2))),1.-smoothstep(1.3,1.5,length((vec2(ax,vBind.y)-vec2(.0587,.7555))/vec2(.0322,.0288))))); // also over the painted lashes
}
if(vBind.z>.02&&abs(vBind.y-.7555)<.05){
 float shutBy=max(uBlink,uWink*step(0.,vBind.x));
 float side=sign(vBind.x);vec2 p=vBind.xy,c=vec2(side*.0587,.7555),r=vec2(.0322,.0288);float e=length((p-c)/r),w=px/.03,inside=1.-smoothstep(1.-w,1.+w,e);
 vec2 iris=c+vec2(-side*.0088,-.003)+uGaze*vec2(.0105,.0075);float size=.0228*(1.-.12*uWide);
 vec3 col=mix(vec3(.80,.74,.70),vec3(.93,.90,.87),smoothstep(.026,.008,p.y-c.y));
 col=mix(col,mix(vec3(.055,.018,.007),vec3(.24,.085,.025),smoothstep(.012,-.016,p.y-iris.y)),disc(p,iris,size,px));
 col=mix(col,vec3(.006,.003,.002),disc(p,iris,size*.58,px));
 col=mix(col,vec3(1.),disc(p,iris+vec2(.0085,.0105)-uGaze*.0015,.0047,px));col=mix(col,vec3(.75),disc(p,iris+vec2(-.008,-.009),.0022,px));
 float lid=c.y+r.y*(1.02-2.*shutBy)-abs(p.x-c.x)*abs(p.x-c.x)*7.*(1.-shutBy),low=c.y-r.y*(1.02-.85*uSmile)-(p.x-c.x)*(p.x-c.x)*14.*uSmile,q=px;
 float shut=smoothstep(lid-q,lid+q,p.y),up=1.-smoothstep(low-q,low+q,p.y);
 col=mix(col,uSkin*.97,max(shut*step(.02,shutBy),up*step(.02,uSmile)));
 float lash=(1.-smoothstep(.0016,.0016+q*2.,abs(p.y-lid)))*step(.02,shutBy)+(1.-smoothstep(.0008,.0008+q*2.,abs(p.y-low)))*step(.02,uSmile)*.6;float tight=smoothstep(.75,.95,uWink)*uPress*step(0.,side);col=mix(col,vec3(.03,.012,.006),clamp(lash*(1.-tight),0.,1.));
 // Squeezed shut: <
 float wedge=abs(abs(p.y-c.y+.001)-max(0.,p.x-c.x+.017)*.5)*.9;col=mix(col,vec3(.05,.02,.01),(1.-smoothstep(.002,.002+q*2.,wedge))*smoothstep(-.021,-.018,p.x-c.x)*(1.-smoothstep(.018,.021,p.x-c.x))*tight);
 diffuseColor.rgb=mix(diffuseColor.rgb,col,inside);
}
// Skin turns pale where it touches the glass, and is darker right around it.
vec3 now=diffuseColor.rgb;float skin=smoothstep(.24,.36,now.g/(now.r+.001))*smoothstep(.2,.4,now.r)*smoothstep(.06,.2,now.r-now.b);
diffuseColor.rgb=mix(now,vec3(1.,.6,.4),held*skin*(.42+.2*smoothstep(1.,5.,vOver)))*(1.-.34*smoothstep(-3.,.3,vOver)*(1.-held));`)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.42,held);`)
   .replace('#include <dithering_fragment>',`#include <dithering_fragment>
if(uPrint>.5){vec2 q=vViewPosition.xy*42.;float a=uPrint<1.5?held:held*skin*(.56+.44*sin(q.x*1.7+sin(q.x*.61)*2.3)*sin(q.x*.43+1.3))*(.8+.2*sin(q.x*2.1+q.y*1.3)*sin(q.y*2.7-q.x*.8));gl_FragColor=vec4(vec3(a),a);} // smudges are white and streaky`);
 };
 m.needsUpdate=true;
}
