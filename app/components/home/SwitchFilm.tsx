'use client';
import { useEffect, useRef, useState } from 'react';
import PlayToggle from '../media/PlayToggle';
import { useReducedMotion } from '../media/usePlatform';
import { cdn } from '../../../lib/media';
type Step={at:number;title:string;body:string};
// Silent loop of an old switchboard being swapped for a Heseos panel. The caption follows the film; it plays only while on screen.
export default function SwitchFilm({src,start,poster,alt,steps}:{src:string;start:string;poster:string;alt:string;steps:readonly Step[]}){
 const video=useRef<HTMLVideoElement>(null),reduced=useReducedMotion(),last=steps.length-1;
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false),[userPaused,setUserPaused]=useState(false);
 useEffect(()=>{
  const v=video.current;if(!v||reduced||userPaused)return;
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting)v.play().catch(()=>{});else v.pause();},{threshold:.3});
  io.observe(v);return()=>io.disconnect();
 },[reduced,userPaused]);
 const sync=()=>{const t=video.current?.currentTime??0;let i=last;while(i>0&&t<steps[i].at)i--;setStep(i);};
 const shown=reduced?last:step;
 return <figure className="why-photo">
  <img src={poster} alt={alt} loading="lazy"/>
  {!reduced&&<>
   <video ref={video} src={cdn(src)} poster={start} muted loop playsInline preload="metadata" onTimeUpdate={sync} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} aria-hidden="true"/>
   <PlayToggle playing={playing} label="the switchboard film" onToggle={()=>{const v=video.current;if(!v)return;if(v.paused){setUserPaused(false);void v.play();}else{setUserPaused(true);v.pause();}}}/>
  </>}
  <figcaption>
   {steps.map((s,i)=><span key={s.title} className="why-step" data-on={i===shown||undefined} aria-hidden={i!==last}><b>{s.title}</b>{s.body}</span>)}
   {!reduced&&<i className="why-dots" aria-hidden="true">{steps.map((s,i)=><i key={s.title} data-on={i<=shown||undefined}/>)}</i>}
  </figcaption>
 </figure>;
}
