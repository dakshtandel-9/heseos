'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Moon, Sun } from 'lucide-react';
import HomeRemote, { type Device, type HomeState } from './HomeRemote';
import './HomeRemote.css';

/* The day and night photos are pixel-aligned (1672 × 941), so every layer below is placed in photo pixels. */
const CONTROL='/media/home/control';
const box=(x:number,y:number,x2:number,y2:number):CSSProperties=>({left:`${x/16.72}%`,top:`${y/9.41}%`,width:`${(x2-x)/16.72}%`,height:`${(y2-y)/9.41}%`});
const CURTAINS=[box(341,337,650,483),box(326,530,664,692),box(1140,359,1343,490)];
const SASHES=[box(420,337,571,483),box(409,530,573,692),box(1183,359,1284,490)];
/* Lights are kept per time of day: each photo holds its own state, so switching day/night is one plain cross-fade. */
const LIGHTS={night:{inside:true,outside:true},day:{inside:false,outside:false}};
const REST={curtains:true,windows:false,tv:false,garage:false,level:100};

export default function HeroScene({dayImage,nightImage,children}:{dayImage:string;nightImage:string;children:ReactNode}){
 const [mode,setMode]=useState<'day'|'night'>('night');
 const [lights,setLights]=useState(LIGHTS);
 const [rest,setRest]=useState(REST);
 const home:HomeState={...rest,...lights[mode]};
 const [focus,setFocus]=useState<Device|null>(null);

 /* Decode every layer up front, or the first switch stalls and then jumps. */
 const stage=useRef<HTMLDivElement>(null);
 useEffect(()=>{stage.current?.querySelectorAll('img').forEach(img=>{img.decode().catch(()=>{})})},[]);

 const setLight=(next:Partial<typeof LIGHTS.night>)=>setLights(l=>({...l,[mode]:{...l[mode],...next}}));
 const toggle=(id:Device)=>{
  setFocus(id);
  if(id==='inside'||id==='outside')setLight({[id]:!home[id]});
  else setRest(r=>({...r,[id]:!r[id]}));
 };
 const scene=(name:'home'|'away')=>{
  const here=name==='home';
  setLight({inside:here,outside:here&&mode==='night'});
  setRest(r=>here?{...r,curtains:true,tv:true,garage:true,level:100}:{...r,curtains:false,windows:false,tv:false,garage:false});
 };

 const state=(['inside','outside','curtains','windows','tv','garage'] as const).filter(id=>home[id]).map(id=>`is-${id}`).join(' ')
  +(lights.night.inside?' n-in':'')+(lights.night.outside?' n-out':'')+(lights.day.inside?' d-in':'')+(lights.day.outside?' d-out':'');
 return <section className={`hx hx-${mode} ${state}`} data-focus={focus??undefined} style={{'--level':home.level/100} as CSSProperties} aria-labelledby="hero-title">
  <div className="hx-media" aria-hidden="true"><div className="hx-view"><div className="hx-stage" ref={stage}>
   <img className="hx-day-image" src={dayImage} alt="" fetchPriority="high"/>
   <img className="hs-in-on" src={`${CONTROL}/inside-on.webp`} alt=""/>
   <div className="hs-glow"/>
   <div className="hs-night">
    <img src={nightImage} alt=""/>
    <img className="hs-out-off" src={`${CONTROL}/outside-off.webp`} alt=""/>
    <img className="hs-in-off" src={`${CONTROL}/inside-off.webp`} alt=""/>
   </div>
   <div className="hs-behind">
    <img className="hs-aired" src={`${CONTROL}/inside-on.webp`} alt=""/>
    <div className="hs-tv" style={box(524,605,593,641)}><i/></div>
    {CURTAINS.map((style,i)=><div key={i} className="hs-curtain" style={style}><i/><i/></div>)}
    <div className="hs-tvglow" style={box(430,540,664,692)}/>
    {SASHES.map((style,i)=><div key={i} className="hs-sash" style={style}/>)}
    <div className="hs-garage" style={box(1100,555,1449,708)}>
     <img src={`${CONTROL}/garage-day.webp`} alt=""/><img className="n" src={`${CONTROL}/garage.webp`} alt=""/>
     <div className="hs-door"><img src={`${CONTROL}/door-day.webp`} alt=""/><img className="n" src={`${CONTROL}/door-night.webp`} alt=""/><img className="o" src={`${CONTROL}/door-off.webp`} alt=""/></div>
    </div>
   </div>
   <div className="hs-spill" style={box(1040,706,1510,850)}/>
  </div></div></div>
  <div className="hw hx-inner"><div className="hx-copy">{children}</div></div>
  <HomeRemote home={home} onToggle={toggle} onScene={scene} onLevel={level=>setRest(r=>({...r,level}))}/>
  <div className="hw hx-dock">
   <div className="hx-mode" role="group" aria-label="View the home by time of day">
    <button type="button" aria-pressed={mode==='day'} onClick={()=>setMode('day')}><Sun size={18} strokeWidth={1.8}/><span>Day mode</span></button>
    <button type="button" aria-pressed={mode==='night'} onClick={()=>setMode('night')}><Moon size={18} strokeWidth={1.8}/><span>Night mode</span></button>
   </div>
   <span className="hx-caption">A home that thinks about energy, around the clock.</span>
  </div>
 </section>;
}
