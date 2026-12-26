'use client';
import { useEffect, useRef } from 'react';
import './mascot.css';

// The Heseos boy. He sits on a swing under Book a Demo, jumps to the next section's cards as the page scrolls, and holds the cursor when caught.
// Decorative only: loaded once the page is idle, and left out for reduced motion and data saver.
export default function Mascot(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=root.current,net=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection;
  if(!el||net?.saveData||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  let gone=false,stop:(()=>void)|undefined,timer=0;
  const start=()=>{timer=window.setTimeout(()=>{import('./engine').then(m=>m.startMascot(el)).then(s=>{if(gone)s();else stop=s;}).catch(e=>console.warn('Mascot not loaded',e));},900);};
  if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
  return()=>{gone=true;clearTimeout(timer);window.removeEventListener('load',start);stop?.();};
 },[]);
 return <div ref={root} className="mb" aria-hidden="true"><canvas/><span className="mb-say"/></div>;
}
