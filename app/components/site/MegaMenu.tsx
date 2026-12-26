'use client';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, ChevronRight, Fan, House, LifeBuoy, Lightbulb, LockKeyhole, PanelTop, Plug, ScrollText, ShieldCheck, Video, Wrench } from 'lucide-react';
import type { NavCard, NavCategory, NavItem } from '../../../lib/site';
import SiteLink from './SiteLink';
import WhatsAppIcon from './WhatsAppIcon';
// The panels under the header links. `load` holds the pictures back until the pointer or focus first reaches the header, so they cost nothing on page load.
export const CATEGORY_ICONS={panels:PanelTop,lock:LockKeyhole,video:Video,lighting:Lightbulb,fan:Fan,security:ShieldCheck,plug:Plug,home:House};
const CARD_ICONS={answers:LifeBuoy,ticket:Wrench,whatsapp:WhatsAppIcon,policy:ScrollText};
const Photo=({src,sizes,load}:{src:string;sizes:string;load:boolean})=>load?<Image src={src} alt="" fill sizes={sizes}/>:null;

/* Products: categories on the left, the chosen one's ranges or products in the middle, its room photo on the right. */
export function ProductsMenu({categories,load}:{categories:NavCategory[];load:boolean}){
 const [on,setOn]=useState(0),wait=useRef(0);
 useEffect(()=>()=>window.clearTimeout(wait.current),[]);
 // A short pause before switching, so moving diagonally towards the cards doesn't open the categories passed on the way.
 const aim=(i:number)=>{window.clearTimeout(wait.current);wait.current=window.setTimeout(()=>setOn(i),90);},stay=()=>window.clearTimeout(wait.current);
 return <div className="mm">
  <ul className="mm-rail">{categories.map((c,i)=>{const Icon=CATEGORY_ICONS[c.icon];return <li key={c.href} className={i===on?'is-on':''}>
   <SiteLink href={c.href} className="mm-cat" onMouseEnter={()=>aim(i)} onMouseLeave={stay} onFocus={()=>setOn(i)}><i><Icon size={17} strokeWidth={1.7}/></i><span>{c.title}</span><ChevronRight size={15} aria-hidden="true"/></SiteLink>
   {/* Straight after its category, so the Tab key goes from a category into its own cards. */}
   <div className="mm-panel" inert={i!==on}>
    <div className="mm-main">
     <p className="mm-title">{c.title}</p><p className="mm-intro">{c.intro}</p>
     <ul className={'mm-cards'+(c.cards.length<4?' is-few':'')+(c.cards.length<2?' is-pair':'')}>{c.cards.map(card=><li key={card.href+card.label}><SiteLink href={card.href} className="mm-card"><span className={'mm-shot'+(card.note?'':' is-studio')}><Photo src={card.image} sizes="250px" load={load}/></span><b>{card.label}</b>{card.note&&<small>{card.note}</small>}</SiteLink></li>)}
      {c.cards.length<6&&<li><SiteLink href={c.href} className="mm-card mm-more"><span className="mm-shot"><ArrowRight size={22} strokeWidth={1.6}/></span><b>See the full range</b><small>{c.count} {c.count===1?'product':'products'}</small></SiteLink></li>}</ul>
    </div>
    <SiteLink href={c.href} className="mm-feature"><Photo src={c.image} sizes="760px" load={load}/><span><b>Explore {c.title}</b><ArrowUpRight size={17} aria-hidden="true"/></span></SiteLink>
   </div>
  </li>;})}</ul>
  <div className="mm-foot"><SiteLink href="/products">All products <ArrowRight size={14} aria-hidden="true"/></SiteLink><SiteLink href="/shop">Shop online <ArrowRight size={14} aria-hidden="true"/></SiteLink><span>Not sure where to start? <SiteLink href="/experience">Try the simulation <ArrowRight size={14} aria-hidden="true"/></SiteLink></span></div>
 </div>;
}

/* The smaller panels: picture cards, or icon cards where there is no picture. */
export function CardsMenu({cards,load}:{cards:NavCard[];load:boolean}){
 return <ul className={'mc mc-'+cards.length}>{cards.map(c=>{const Icon=c.icon&&CARD_ICONS[c.icon];return <li key={c.href}><SiteLink href={c.href} className={'mc-card'+(Icon?' has-icon':'')}>
  {Icon?<i className={'is-'+c.icon}><Icon size={c.icon==='whatsapp'?23:19} strokeWidth={1.7}/></i>:c.image&&<span className="mc-shot"><Photo src={c.image} sizes={cards.length===1?'420px':'300px'} load={load}/></span>}
  <span className="mc-text"><b>{c.label}<ArrowUpRight size={15} aria-hidden="true"/></b>{c.note&&<small>{c.note}</small>}</span></SiteLink></li>;})}</ul>;
}
export const hasMenu=(item:NavItem)=>!!(item.categories||item.cards);
