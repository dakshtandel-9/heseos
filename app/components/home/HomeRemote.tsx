'use client';

import type { CSSProperties } from 'react';
import { AppWindow, Blinds, DoorOpen, House, Lamp, Lightbulb, MoonStar, Tv, Warehouse, type LucideIcon } from 'lucide-react';

export type Device='inside'|'outside'|'curtains'|'windows'|'tv'|'garage';
export type HomeState=Record<Device,boolean>&{level:number};

/* true = on / open */
const DEVICES:{id:Device;name:string;short:string;on:string;off:string;icon:LucideIcon}[]=[
 {id:'inside',name:'Indoor lights',short:'Inside',on:'On',off:'Off',icon:Lightbulb},
 {id:'outside',name:'Porch lights',short:'Outside',on:'On',off:'Off',icon:Lamp},
 {id:'curtains',name:'Curtains',short:'Curtains',on:'Open',off:'Closed',icon:Blinds},
 {id:'windows',name:'Windows',short:'Windows',on:'Open',off:'Closed',icon:AppWindow},
 {id:'tv',name:'Living TV',short:'TV',on:'On',off:'Off',icon:Tv},
 {id:'garage',name:'Car shutter',short:'Shutter',on:'Open',off:'Closed',icon:Warehouse},
];

export default function HomeRemote({home,onToggle,onLevel,onScene}:{home:HomeState;onToggle:(id:Device)=>void;onLevel:(level:number)=>void;onScene:(scene:'home'|'away')=>void}){
 return <div className="hr" role="group" aria-label="Home remote: control the house in the picture">
  <div className="hr-head"><House size={15} strokeWidth={2}/><b>My Home</b></div>
  <div className="hr-grid">
   {DEVICES.map(({id,name,short,on,off,icon:Icon})=><button key={id} type="button" className="hr-tile" aria-pressed={home[id]} aria-label={`${name}: ${home[id]?on:off}`} onClick={()=>onToggle(id)}>
    <Icon size={18} strokeWidth={1.8}/>
    <span className="hr-name"><span className="hr-long">{name}</span><span className="hr-short">{short}</span></span>
    <span className="hr-state">{home[id]?on:off}</span>
   </button>)}
  </div>
  <label className="hr-dim"><span>Brightness<b>{home.inside?home.level:0}%</b></span>
   <input type="range" min={10} max={100} step={5} value={home.level} disabled={!home.inside} aria-label="Inside light brightness" style={{'--v':`${(home.level-10)/.9}%`} as CSSProperties} onChange={e=>onLevel(Number(e.target.value))}/>
  </label>
  <div className="hr-scenes">
   <button type="button" onClick={()=>onScene('home')}><DoorOpen size={15}/>I’m home</button>
   <button type="button" onClick={()=>onScene('away')}><MoonStar size={15}/>Good night</button>
  </div>
 </div>;
}
