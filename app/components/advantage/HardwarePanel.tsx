'use client';
import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Move3d, Pointer } from 'lucide-react';
import { useReducedMotion, useWebGLSupport } from '../media/usePlatform';
import type { Target } from '../home/PanelScene';

// The same three.js Touch Panel as the home page's featured section, loaded only near the screen and never on the server.
const PanelScene=dynamic(()=>import('../home/PanelScene'),{ssr:false});
const FACE='/media/products/touch-4m-face-icons.webp',POSTER='/media/advantage/hardware-panel-icons.webp';
const PI=Math.PI,TAU=PI*2;
// PanelScene reads `follow` every frame; `target` is only its required fallback.
const START:Target={cx:0,cy:0,pw:1,yaw:0,pitch:0};

// Scroll keyframes through the pinned Hardware section (p 0–1): it comes forward, settles, turns right around to show the
// back housing, comes back to the front and eases aside. Pose: centre (x, y) as a share of the stage, size as a share of
// min(width, 1.25 × height), turn in radians. [p, wide screens, tall screens]
type Pose={x:number;y:number;s:number;yaw:number;pitch:number};
const FRONT_W={x:.52,y:.55,s:.6,yaw:-.32,pitch:.12},FRONT_T={x:.5,y:.42,s:.82,yaw:-.25,pitch:.1};
const KEYFRAMES:[number,Pose,Pose][]=[
 [0,{x:.56,y:.62,s:.42,yaw:-1.05,pitch:.42},{x:.5,y:.5,s:.6,yaw:-1,pitch:.4}],
 [.12,FRONT_W,FRONT_T],
 [.3,{x:.52,y:.55,s:.66,yaw:.18,pitch:.06},{x:.5,y:.42,s:.9,yaw:.15,pitch:.06}],
 [.46,{x:.52,y:.55,s:.6,yaw:PI,pitch:.2},{x:.5,y:.42,s:.84,yaw:PI,pitch:.2}],
 [.62,{x:.52,y:.55,s:.62,yaw:TAU-.22,pitch:.08},{x:.5,y:.42,s:.86,yaw:TAU-.2,pitch:.08}],
 [.82,{x:.5,y:.55,s:.6,yaw:TAU+.42,pitch:.18},{x:.5,y:.42,s:.84,yaw:TAU+.36,pitch:.16}],
 [1,{x:.52,y:.55,s:.58,yaw:TAU-.3,pitch:.1},{x:.5,y:.42,s:.82,yaw:TAU-.25,pitch:.1}],
];
// Finish sweep: the frame repaints through every finish (and back to rose gold) late in the section.
const PAINT_FROM=.66,PAINT_TO=.92,FINISHES=5;

const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
const ease=(f:number)=>f*f*(3-2*f);
function poseAt(p:number,tall:boolean,reduced:boolean):Pose{
 if(reduced)return tall?FRONT_T:FRONT_W;
 let k=0;while(k<KEYFRAMES.length-2&&p>KEYFRAMES[k+1][0])k++;
 const [p0,aw,at]=KEYFRAMES[k],[p1,bw,bt]=KEYFRAMES[k+1],e=ease(clamp((p-p0)/(p1-p0),0,1)),a=tall?at:aw,b=tall?bt:bw;
 return {x:a.x+(b.x-a.x)*e,y:a.y+(b.y-a.y)*e,s:a.s+(b.s-a.s)*e,yaw:a.yaw+(b.yaw-a.yaw)*e,pitch:a.pitch+(b.pitch-a.pitch)*e};
}

// Hardware Advantage: the 4M Touch Panel in 3D. Scrolling turns it; drag to turn it yourself; tap an icon to light it.
export default function HardwarePanel(){
 const host=useRef<HTMLDivElement>(null),follow=useRef<Target>({cx:0,cy:0,pw:1,yaw:0,pitch:0,paint:0});
 const reduced=useReducedMotion(),webgl=useWebGLSupport();
 const [near,setNear]=useState(false),[ready,setReady]=useState(false),[failed,setFailed]=useState(false);
 const [lights,setLights]=useState([false,false,false,false]),[touched,setTouched]=useState(false);
 const live3d=webgl&&!failed;
 useEffect(()=>{
  const el=host.current,section=el?.closest('section');if(!el||!section)return;
  const update=()=>{
   const W=el.clientWidth,H=el.clientHeight,r=section.getBoundingClientRect();
   const p=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1),pose=poseAt(p,W/H<1,reduced);
   const paint=reduced?0:clamp((p-PAINT_FROM)/(PAINT_TO-PAINT_FROM),0,1)*FINISHES;
   follow.current={cx:pose.x*W,cy:pose.y*H,pw:pose.s*Math.min(W,H*1.25),yaw:pose.yaw,pitch:pose.pitch,paint};
  };
  update();
  addEventListener('scroll',update,{passive:true});
  const resize=new ResizeObserver(update);resize.observe(el);
  const soon=new IntersectionObserver(([e])=>{if(e.isIntersecting){setNear(true);soon.disconnect();}},{rootMargin:'900px 0px'});soon.observe(el);
  return()=>{removeEventListener('scroll',update);resize.disconnect();soon.disconnect();};
 },[reduced]);
 const toggle=(i:number)=>{setTouched(true);setLights(l=>l.map((on,j)=>j===i?!on:on));};
 return <div ref={host} className="adv-hw-3d">
  {live3d&&near&&<div className={'adv-hw-canvas'+(ready?' is-ready':'')}>
   <PanelScene face={FACE} target={START} follow={follow} back tapRings mode="rotate" lights={lights} finish="rose-gold" revealed reduced={reduced} hint={false} resetKey={0}
    label="Heseos 4 module Touch Panel in black glass with a rose gold frame. Drag or use the arrow keys to turn it; tap an icon to switch it on."
    onToggle={toggle} onReady={()=>setReady(true)} onFail={()=>setFailed(true)}/>
  </div>}
  {/* eslint-disable-next-line @next/next/no-img-element -- poster shown only until the 3D model is ready */}
  <div className={'adv-hw-prod'+(live3d&&ready?' is-hidden':'')}><img src={POSTER} alt="" width={1470} height={1095}/></div>
  {live3d&&<p className={'adv-hw-hint'+(touched?' is-done':'')}><Move3d size={15} aria-hidden="true"/>Drag to turn<span aria-hidden="true">·</span><Pointer size={15} aria-hidden="true"/>Tap an icon</p>}
 </div>;
}
