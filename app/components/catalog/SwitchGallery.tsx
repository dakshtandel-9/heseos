'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

// The switch ranges hung as exhibits on one dark gallery wall. The stage pins and the wall slides sideways with the scroll;
// each exhibit waits in the dark and its spotlight comes on as it reaches the middle. Along the bottom, one wall switch per
// exhibit shows which is lit and takes you to it. Placards are rendered by the server (CategoryStory) and passed in.
export type Exhibit={key:string;name:string;image:string;alt:string;placard:ReactNode};

const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));

export default function SwitchGallery({eyebrow,title,exhibits,children}:{eyebrow:string;title:string;exhibits:Exhibit[];children?:ReactNode}){
 const root=useRef<HTMLElement>(null),track=useRef<HTMLDivElement>(null);
 const [lit,setLit]=useState(0);
 const n=exhibits.length;

 useEffect(()=>{
  const el=root.current,tr=track.current;if(!el||!tr)return;
  const bays=[...tr.querySelectorAll<HTMLElement>('.sg-bay')];
  let raf=0;
  const update=()=>{
   raf=0;
   const r=el.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);
   // The run holds a little at each end, so the first exhibit is lit as the stage arrives and the last before it leaves.
   const at=clamp((p-.06)/.88,0,1)*(n-1);
   const bay=bays[0]?.offsetWidth??1,first=(tr.parentElement!.clientWidth-bay)/2;
   tr.style.transform=`translate3d(${(first-at*bay).toFixed(1)}px,0,0)`;
   bays.forEach((b,i)=>{const d=Math.abs(i-at);b.style.setProperty('--on',clamp(1-(d-.18)/.5,0,1).toFixed(3));});
   el.style.setProperty('--run',p.toFixed(4));
   setLit(Math.round(at));
  };
  const queue=()=>{if(!raf)raf=requestAnimationFrame(update);};
  update();
  addEventListener('scroll',queue,{passive:true});
  const resize=new ResizeObserver(queue);resize.observe(el);
  return()=>{cancelAnimationFrame(raf);removeEventListener('scroll',queue);resize.disconnect();};
 },[n]);

 const goTo=(i:number)=>{
  const el=root.current;if(!el)return;
  const p=.06+.88*i/Math.max(1,n-1),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  scrollTo({top:el.getBoundingClientRect().top+scrollY+p*(el.offsetHeight-innerHeight),behavior:reduced?'auto':'smooth'});
 };

 return <section ref={root} className="sg" id="sw-ranges" aria-labelledby="sg-title" style={{'--n':n} as CSSProperties}>
  <div className="sg-stage">
   <header className="sg-head">
    <p className="sw-eyebrow">{eyebrow}</p>
    <h2 id="sg-title">{title}</h2>
   </header>

   <div className="sg-wall">
    <div ref={track} className="sg-track">
     {exhibits.map((x,i)=><article key={x.key} className={'sg-bay'+(i===lit?' is-lit':'')} aria-label={`${String(i+1).padStart(2,'0')} ${x.name}`}>
      <figure className="sg-art">
       <img src={x.image} alt={x.alt} loading={i<2?'eager':'lazy'}/>
       <span className="sg-beam" aria-hidden="true"/>      </figure>
      <div className="sg-placard">
       <span className="sg-no" aria-hidden="true">{String(i+1).padStart(2,'0')}</span>
       {x.placard}
      </div>
     </article>)}
    </div>
   </div>

   <nav className="sg-switches" aria-label="Exhibits">
    <ol>{exhibits.map((x,i)=><li key={x.key}>
     <button type="button" role="switch" aria-checked={i===lit} onClick={()=>goTo(i)}>
      <span className="sg-toggle" aria-hidden="true"><i/></span>
      <span className="sg-switch-label"><b>{String(i+1).padStart(2,'0')}</b>{x.name}</span>
     </button>
    </li>)}</ol>
   </nav>
   {children}
  </div>
 </section>;
}
