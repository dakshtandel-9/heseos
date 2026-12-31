'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import { openPopup } from '../popups/open';
import { allLit, here, now, seek, subscribe, type GameId } from './progress';

// The little house in the bottom left corner: one window for every game the visitor has helped the mascot with (progress.ts).
// Pressing it goes to the next dark window. When all are lit there is a small party and the free demo.
const start=now(),server=()=>start;
export default function House(){
 const {lit,on,from}=useSyncExternalStore(subscribe,now,server),home=useRef<HTMLSpanElement>(null),sky=useRef<HTMLDivElement>(null),seen=useRef(lit.length);
 // Windows light when the spark arrives, a moment after the game is won.
 const [glow,setGlow]=useState<readonly GameId[]>(lit),[party,setParty]=useState(false),[wide,setWide]=useState(true),[tuck,setTuck]=useState(false);
 // On phones the controls of the first screen are in this corner: the house waits until the visitor scrolls on.
 useEffect(()=>{if(!on)return;const f=()=>setTuck(innerWidth<834&&scrollY<innerHeight*.5);f();addEventListener('scroll',f,{passive:true});addEventListener('resize',f);return()=>{removeEventListener('scroll',f);removeEventListener('resize',f);};},[on]);
 // Opens up with a line of text when it appears and when a window lights, then folds to a small tab that covers nothing.
 useEffect(()=>{if(!on||tuck)return;const open=window.setTimeout(()=>setWide(innerWidth>=834||glow.length<2),0),fold=window.setTimeout(()=>setWide(false),4200);return()=>{clearTimeout(open);clearTimeout(fold);};},[on,tuck,glow]);
 useEffect(()=>{
  if(lit.length===seen.current)return;seen.current=lit.length;
  const box=sky.current,r=home.current?.getBoundingClientRect(),spark=box&&document.createElement('i'),timers:number[]=[];
  if(spark&&r&&from){
   const x=r.left+r.width/2,y=r.top+r.height/2;spark.className='mb-spark';box.appendChild(spark);
   spark.animate([{transform:`translate(${from.x}px,${from.y}px) scale(.3)`},{transform:`translate(${from.x}px,${from.y-46}px) scale(1.5)`,offset:.25},{transform:`translate(${x}px,${y}px) scale(.7)`}],{duration:950,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).finished.then(()=>spark.remove(),()=>{});
  }
  timers.push(window.setTimeout(()=>{setGlow(lit);home.current?.animate([{scale:1},{scale:1.25},{scale:.95},{scale:1}],{duration:520,easing:'ease-out'});},900));
  if(allLit())timers.push(window.setTimeout(()=>{setParty(true);if(box)confetti(box);},2300));
 },[lit,from]);
 if(!on)return null;
 const games=here(),left=games.filter(g=>!lit.includes(g.id)),next=left[0],count=games.filter(g=>glow.includes(g.id)).length;
 const go=()=>{
  if(!next){setParty(true);return;}
  // On from where the visitor is, then back round to the ones above.
  const spots=left.map(g=>({g,y:g.at?(document.querySelector(g.at)?.getBoundingClientRect().top??-1e6)+scrollY:0})),to=spots.find(s=>s.y>scrollY+innerHeight*.35)??spots[0];
  seek(to.g.id);scrollTo({top:to.g.at?to.y-innerHeight*.48:0,behavior:'smooth'});
 };
 return <>
  <button type="button" className={`mb-house${wide?' wide':''}${tuck?' tuck':''}${process.env.NODE_ENV==='development'?' dev':''}`} onClick={go} aria-label={next?`Light up the home: ${count} of ${games.length} windows lit. Go to the next game.`:'The whole home is on'}>
   <span ref={home} className={games.length>9?'mb-home broad':'mb-home'} aria-hidden="true">{games.map(g=><i key={g.id} className={glow.includes(g.id)?'on':undefined}/>)}</span>
   <span className="mb-count" aria-hidden="true"><b>{count}/{games.length}</b><span>{!next?'The whole home is on!':count?'Play the next one':'Help him light up the home'}</span></span>
  </button>
  {party&&<div className="mb-party" role="status">
   <button type="button" className="mb-x" aria-label="Close" onClick={()=>setParty(false)}><X size={18}/></button>
   <b>The whole home is on!</b><span>You helped him light every window. Now see it in your own home.</span>
   <button type="button" className="btn hb" onClick={()=>{setParty(false);openPopup('demo');}}>Book my free demo</button>
  </div>}
  <div ref={sky} className="mb-sky" aria-hidden="true"/>
 </>;
}
function confetti(box:HTMLElement){
 for(let i=0;i<54;i++){
  const el=document.createElement('i'),x=innerWidth*(.1+Math.random()*.8),size=6+Math.random()*7,far=(Math.random()-.5)*260;el.className='mb-bit';el.style.cssText=`width:${size}px;height:${size*.55}px;background:${['#f05a28','#faa43d','#ffe2b0','#fffaf0'][i%4]}`;box.appendChild(el);
  el.animate([{transform:`translate(${x}px,-20px)`,opacity:1},{transform:`translate(${x+far*.6}px,${innerHeight*.6}px) rotate(${far*3}deg) rotateX(400deg)`,opacity:1,offset:.7},{transform:`translate(${x+far}px,${innerHeight+20}px) rotate(${far*5}deg) rotateX(800deg)`,opacity:.6}],{duration:2600+Math.random()*1700,delay:Math.random()*700,easing:'cubic-bezier(.3,.2,.6,1)',fill:'backwards'}).finished.then(()=>el.remove(),()=>{});
 }
}
