'use client';
import { useEffect, useRef } from 'react';
import { openPopup } from '../popups/open';
import House from './House';
import './mascot.css';

// The Heseos boy. He turns up in each section through his own smart door, from behind a card or on a swing, and starts a small game there (games.ts).
// He can be picked up and thrown at any time (stunts.ts). Every game the visitor helps him with lights a window of the house in the corner (House.tsx).
// On wide screens he first plays an act: he tugs a cord under Book a Demo, tumbles down, then tugs the phone button open. The engine shows and places the two buttons below: the one beside him, used by every game, and the sign that drops out of Book a Demo.
// Otherwise decorative: loaded once the page is idle, and left out for reduced motion and data saver.
export default function Mascot(){
 const root=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=root.current,net=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection;
  if(!el||net?.saveData||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  // Holds back the automatic pop-up while he loads, so it doesn't cover his act: until the visitor scrolls, or for 15 seconds at most.
  const flag=document.documentElement.dataset,release=()=>{if(flag.mascotAct==='wait')delete flag.mascotAct;},scrolled=()=>{if(scrollY>20)release();};
  if(scrollY<=20&&matchMedia('(min-width: 834px)').matches)flag.mascotAct='wait';
  const limit=window.setTimeout(release,15_000);window.addEventListener('scroll',scrolled,{passive:true});
  let gone=false,stop:(()=>void)|undefined,timer=0;
  const start=()=>{timer=window.setTimeout(()=>{import('./engine').then(m=>m.startMascot(el)).then(s=>{if(gone)s();else stop=s;}).catch(e=>{release();console.warn('Mascot not loaded',e);});},900);};
  if(document.readyState==='complete')start();else window.addEventListener('load',start,{once:true});
  return()=>{gone=true;clearTimeout(timer);clearTimeout(limit);release();window.removeEventListener('scroll',scrolled);window.removeEventListener('load',start);stop?.();};
 },[]);
 return <>
  <div ref={root} className="mb" aria-hidden="true"><canvas/><div className="mb-hit"/><span className="mb-say"/></div>
  <button type="button" className="mb-help"><b>Help me!</b><span>Tap to pull</span></button>
  <button type="button" className="mb-sign" onClick={()=>openPopup('demo')}><b>Free home demo</b><span>Book yours</span></button>
  <House/>
 </>;
}
