'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Pause } from 'lucide-react';
import ScrollScenes from './ScrollScenes';
import { cdn } from '../../../lib/media';
import './curtain-range.css';

// The Curtain Automation range page, told the way the motor feels at home: the hero opens on a lowered roller blind that
// rolls up as you scroll, and a remote lets visitors open, close or stop the curtains or the blind anywhere in between. Both films are generated and illustrative (see public/media/browse/curtain-automation/SOURCES.md).
const MEDIA='/media/browse/curtain-automation/';
type Dir='idle'|'opening'|'closing';
type FilmKey='curtains'|'blind';
const FILMS:Record<FilmKey,{label:string;motor:string;film:string;open:string;close:string}>={
 curtains:{label:'Curtains',motor:'Curtain motor',film:'curtains',open:'Open',close:'Close'},
 blind:{label:'Roller blind',motor:'Roller blind motor',film:'blind',open:'Raise',close:'Lower'},
};
// Examples of what a schedule might do; visitors set their own in the HESEOS app.
const SCENES=[{time:'6:30 AM',name:'Wake up',to:1},{time:'1:00 PM',name:'Midday sun',to:.35},{time:'10:00 PM',name:'Good night',to:0}];

// Drives a film like a motor drives a curtain: position 0 (closed) to 1 (open) maps to the film's time, with a soft start,
// a steady speed and a soft stop, and it can stop anywhere. Films are encoded with a keyframe every two frames so seeking stays smooth.
class Motor{
 pos=0;target=0;v=0;raf=0;last=0;dir:Dir='idle';
 constructor(private video:HTMLVideoElement,private onMove:(m:Motor)=>void,private onDir:(d:Dir,m:Motor)=>void,private vmax=.3,private acc=.9){
  // vmax: top speed in positions per second; acc: how quickly it ramps up and down.
  video.addEventListener('loadeddata',this.seek);video.addEventListener('seeked',this.seek);
 }
 go(to:number){this.target=Math.min(1,Math.max(0,to));if(!this.raf){this.last=performance.now();this.raf=requestAnimationFrame(this.step);}}
 stop(){this.target=this.pos;this.v=0;}
 dispose(){cancelAnimationFrame(this.raf);this.raf=0;this.video.removeEventListener('loadeddata',this.seek);this.video.removeEventListener('seeked',this.seek);}
 // Shows the frame for the current position; while the browser is still seeking, the 'seeked' event catches up.
 private seek=()=>{const v=this.video;if(v.readyState<1||v.seeking||!v.duration)return;const t=this.pos*Math.max(0,v.duration-.05);if(Math.abs(v.currentTime-t)>.004)v.currentTime=t;};
 private setDir(d:Dir){if(d!==this.dir){this.dir=d;this.onDir(d,this);}}
 private step=(now:number)=>{
  const dt=Math.min(.05,(now-this.last)/1000),d=this.target-this.pos,dist=Math.abs(d);this.last=now;
  if(dist<.002){this.pos=this.target;this.v=0;}
  else{this.v=Math.min(this.v+this.acc*dt,this.vmax,Math.sqrt(2*this.acc*dist)+.02);this.pos+=Math.sign(d)*Math.min(dist,this.v*dt);}
  this.seek();this.onMove(this);
  const moving=this.pos!==this.target;
  this.setDir(moving?(d>0?'opening':'closing'):'idle');
  this.raf=moving?requestAnimationFrame(this.step):0;
 };
}

function Film({film,poster,className,videoRef}:{film:string;poster:string;className?:string;videoRef:React.RefObject<HTMLVideoElement|null>}){
 return <video ref={videoRef} className={className} muted playsInline preload="auto" poster={poster} disablePictureInPicture tabIndex={-1} aria-hidden="true">
  <source src={cdn(`${MEDIA}${film}-720.mp4`)} type="video/mp4" media="(max-width: 860px)"/>
  <source src={cdn(`${MEDIA}${film}.mp4`)} type="video/mp4"/>
 </video>;
}
// iOS only decodes frames for seeking once a video has played.
const prime=(v:HTMLVideoElement)=>{v.play().then(()=>v.pause()).catch(()=>{});};

// The hero is a pinned scroll scene: scrolling raises the blind (the film follows the scene's --p, eased by ScrollScenes) and it stops
// short of the top, so the blind itself stays in view with the sun just under it. END is that frame as a fraction of the film; OPEN is
// roughly how open the blind is there. With reduced motion ScrollScenes doesn't run and CSS shows the raised still instead.
const START=.03,SPAN=.8,END=.65,OPEN=80;
export function BlindHero({children}:{children:ReactNode}){
 const scene=useRef<HTMLElement>(null),video=useRef<HTMLVideoElement>(null),pct=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const el=scene.current,v=video.current;if(!el||!v)return;
  prime(v);
  let frame=0,last=-1;
  const tick=()=>{
   const p=parseFloat(el.style.getPropertyValue('--p'))||0,k=Math.min(1,Math.max(0,(p-START)/SPAN)),t=k*END;
   if(Math.abs(t-last)>.0005&&v.readyState>=1&&!v.seeking&&v.duration){v.currentTime=t*Math.max(0,v.duration-.05);last=t;}
   if(pct.current)pct.current.textContent=String(Math.round(k*OPEN));
   frame=requestAnimationFrame(tick);
  };
  const io=new IntersectionObserver(([e])=>{cancelAnimationFrame(frame);frame=e.isIntersecting?requestAnimationFrame(tick):0;});
  io.observe(el);
  return()=>{io.disconnect();cancelAnimationFrame(frame);};
 },[]);
 return <section ref={scene} className="rg-hero ct-hero" data-scroll="pin" aria-labelledby="rg-title">
  <ScrollScenes/>
  <div className="ct-hero-stage">
   <Film film="blind" poster={MEDIA+'blind-closed.webp'} className="rg-hero-image ct-hero-film" videoRef={video}/>
   <img className="rg-hero-image ct-hero-still" src={MEDIA+'blind-raised.webp'} alt="" loading="lazy"/>
   <span className="ct-sr">Illustrative film: as you scroll, a roller blind rolls most of the way up in a living room over the sea, and sunrise light fills the room.</span>
   {children}
   <div className="ct-hero-meter" aria-hidden="true">
    <p className="ct-hero-hint"><ArrowDown size={14}/>Scroll to raise the blind</p>
    <p className="ct-hero-chip"><span>Roller blind</span><b><span ref={pct}>0</span>% open</b></p>
   </div>
  </div>
 </section>;
}

// The remote: pick curtains or a roller blind, then open, stop or close it, drag to any position, or run an example schedule.
export function CurtainRemote(){
 const [key,setKey]=useState<FilmKey>('blind'),[dir,setDir]=useState<Dir>('idle'),[touched,setTouched]=useState(false);
 const [rest,setRest]=useState<Record<FilmKey,number>>({curtains:0,blind:0});
 const curtainsRef=useRef<HTMLVideoElement>(null),blindRef=useRef<HTMLVideoElement>(null);
 const motors=useRef<Partial<Record<FilmKey,Motor>>>({});
 const pct=useRef<HTMLSpanElement>(null),slider=useRef<HTMLInputElement>(null),meter=useRef<HTMLDivElement>(null),dragging=useRef(false),active=useRef<FilmKey>('blind');
 const show=(m:Motor)=>{
  const p=Math.round(m.pos*100);
  if(pct.current)pct.current.textContent=String(p);
  if(slider.current&&!dragging.current)slider.current.value=String(p);
  meter.current?.style.setProperty('--pos',m.pos.toFixed(3));
 };
 useEffect(()=>{
  const refs={curtains:curtainsRef.current,blind:blindRef.current};
  for(const k of ['curtains','blind'] as const){
   const v=refs[k];if(!v)continue;prime(v);
   motors.current[k]=new Motor(v,m=>{if(active.current===k)show(m);},(d,m)=>{
    if(d==='idle')setRest(r=>({...r,[k]:Math.round(m.pos*100)}));
    if(active.current===k)setDir(d);
   });
  }
  const all=motors.current;
  return()=>Object.values(all).forEach(m=>m?.dispose());
 },[]);
 const pick=(k:FilmKey)=>{active.current=k;setKey(k);const m=motors.current[k];if(m){show(m);setDir(m.dir);}};
 const go=(to:number)=>{setTouched(true);motors.current[key]?.go(to);};
 const f=FILMS[key],p=rest[key];
 const status=dir==='opening'?`${f.open==='Raise'?'Raising':'Opening'}…`:dir==='closing'?`${f.close==='Lower'?'Lowering':'Closing'}…`:p>=100?'Open':p<=0?'Closed':'Stopped';
 return <section className="ct-try" id="try" aria-labelledby="ct-try-title">
  <div className="rg-wrap">
   <div className="rg-head" data-reveal>
    <div><p className="rg-eyebrow rg-eyebrow-light">Try it</p><h2 id="ct-try-title">Take the remote.</h2></div>
    <p className="rg-head-note">Open, close, or stop anywhere in between. Soft start, steady glide, soft stop, just like at home.</p>
   </div>
   <div className="ct-stage" data-reveal>
    <div className="ct-screen">
     {(['blind'] as const).map(k=><div key={k} className="ct-film-wrap" data-on={key===k||undefined}>
      <Film film={FILMS[k].film} poster={`${MEDIA}${FILMS[k].film}-closed.webp`} className="ct-film" videoRef={blindRef}/>
     </div>)}
     <span className="ct-screen-tag">{f.motor}</span>
     <span className="ct-screen-note">Illustrative</span>
    </div>
    <div className="ct-remote" role="group" aria-label={`${f.label} remote`}>
     <div className="ct-readout">
      <p className="ct-status" aria-live="polite">{status}</p>
      <p className="ct-pct"><span ref={pct}>0</span><small>% open</small></p>
     </div>
     <div className="ct-meter" ref={meter} aria-hidden="true"><i/></div>
     <input ref={slider} className="ct-slider" type="range" min={0} max={100} defaultValue={0} aria-label={`${f.label} position, percent open`}
      onPointerDown={()=>{dragging.current=true;}} onPointerUp={()=>{dragging.current=false;}} onBlur={()=>{dragging.current=false;}}
      onInput={e=>go(Number(e.currentTarget.value)/100)}/>
     <div className="ct-keys">
      <button type="button" className="ct-key" data-hint={!touched||undefined} onClick={()=>go(1)}><ArrowUp size={18} aria-hidden="true"/>{f.open}</button>
      <button type="button" className="ct-key ct-key-stop" onClick={()=>{setTouched(true);motors.current[key]?.stop();}}><Pause size={18} aria-hidden="true"/>Stop</button>
      <button type="button" className="ct-key" onClick={()=>go(0)}><ArrowDown size={18} aria-hidden="true"/>{f.close}</button>
     </div>
     <p className="ct-label">On a schedule <small>(examples)</small></p>
     <div className="ct-scenes">{SCENES.map(s=><button key={s.name} type="button" onClick={()=>go(s.to)}><small>{s.time}</small>{s.name}</button>)}</div>
    </div>
   </div>
  </div>
 </section>;
}
