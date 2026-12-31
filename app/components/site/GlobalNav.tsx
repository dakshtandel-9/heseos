'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ChevronDown, ChevronRight, Menu, Search, X } from 'lucide-react';
import type { NavItem } from '../../../lib/site';
import SiteLink from './SiteLink';
import { openPopup } from '../popups/open';
import HeaderBag from '../shop/HeaderBag';
import { CATEGORY_ICONS, CardsMenu, ProductsMenu, hasMenu } from './MegaMenu';
// The site header: transparent over the homepage hero, solid everywhere else, and back as a slim bar when scrolling up. Flyouts open on hover or focus; below 1000px the links move into a sheet.
export default function GlobalNav({nav}:{nav:NavItem[]}){
 const pathname=usePathname(),[open,setOpen]=useState(false),[shownPath,setShownPath]=useState(pathname);
 if(shownPath!==pathname){setShownPath(pathname);setOpen(false);}
 // A click inside a flyout closes it: drop focus and keep it hidden until the pointer leaves that item, so hover can't hold it open.
 const [hushed,setHushed]=useState<string|null>(null);
 const closeFlyout=(href:string)=>(e:React.MouseEvent)=>{if(!(e.target as HTMLElement).closest('a'))return;setHushed(href);(document.activeElement as HTMLElement|null)?.blur();};
 const [primed,setPrimed]=useState(false);
 // Every new page starts at the top. Back/forward keeps the browser's restored position; links to a #section keep their anchor.
 const popped=useRef(false);
 useEffect(()=>{const on=()=>{popped.current=true;};window.addEventListener('popstate',on);return()=>window.removeEventListener('popstate',on);},[]);
 useEffect(()=>{if(popped.current){popped.current=false;return;}if(!window.location.hash)window.scrollTo({top:0,left:0,behavior:'instant'});},[pathname]);
 useEffect(()=>{if(!open)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpen(false);};document.body.style.overflow='hidden';window.addEventListener('keydown',close);return()=>{document.body.style.overflow='';window.removeEventListener('keydown',close);};},[open]);
 // On the homepage the header stays fixed and clear over the hero (marked data-nav-clear), and turns solid once the hero has scrolled away.
 const home=pathname==='/',[scrolled,setScrolled]=useState(false);
 useEffect(()=>{if(!home)return;const on=()=>{const hero=document.querySelector('[data-nav-clear]');setScrolled(hero?hero.getBoundingClientRect().bottom<80:window.scrollY>24);};on();window.addEventListener('scroll',on,{passive:true});return()=>window.removeEventListener('scroll',on);},[home]);
 // Once the page scrolls, the pinned header shrinks to a slim bar. It tucks away on the way down and returns as soon as the page moves back up.
 const [slim,setSlim]=useState(false),[tucked,setTucked]=useState(false);
 useEffect(()=>{let last=window.scrollY;const on=()=>{const y=window.scrollY;setSlim(y>16);if(y<80)setTucked(false);else if(Math.abs(y-last)>6)setTucked(y>last);else return;last=y;};on();window.addEventListener('scroll',on,{passive:true});return()=>window.removeEventListener('scroll',on);},[]);
 const current=(href:string)=>pathname===href||(href!=='/'&&pathname.startsWith(href+'/'))?'page' as const:undefined;
 // Book a Demo opens the pop-up form; it stays a link to /demo for new tabs, and on the demo page itself.
 const demo=(e:React.MouseEvent)=>{setOpen(false);if(pathname==='/demo'||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();openPopup('demo');};
 // One press-and-spring with a single burst of light, each time the header button is clicked.
 const burst=(el:HTMLElement)=>{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  el.animate({scale:['.94','1.09','.99','1']},{duration:480,easing:'ease-out'});
  el.animate({boxShadow:['0 0 0 0 #ff754bcc','0 0 26px 16px #ff754b00']},{duration:600,easing:'ease-out'});};
 return <header className={'hdr'+(home?' over':'')+(home&&scrolled?' scrolled':'')+(slim?' slim':'')+(tucked&&!open?' tucked':'')+(open?' open':'')} onFocus={e=>{if(e.target.matches(':focus-visible'))setTucked(false);}}>
  <nav className="hdr-inner" aria-label="Global">
   <SiteLink href="/" className="hdr-logo" aria-label="Heseos home"><img src="/assets/heseos-logo-white.png" alt="" width="2588" height="896"/></SiteLink>
   <ul className="hdr-links" onPointerEnter={()=>setPrimed(true)} onFocus={()=>setPrimed(true)}>{nav.map(item=>{const menu=hasMenu(item);return <li key={item.href} className={'hdr-item'+(menu?' has-menu':'')+(hushed===item.href?' hushed':'')} onClick={closeFlyout(item.href)} onMouseLeave={()=>setHushed(h=>h===item.href?null:h)}
     onKeyDown={e=>{if(e.key==='Escape'&&menu){setHushed(item.href);e.currentTarget.querySelector<HTMLElement>('.hdr-link')?.focus();}}} onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))setHushed(h=>h===item.href?null:h);}}>
    <SiteLink href={item.href} className="hdr-link" aria-current={current(item.href)}>{item.label}{menu&&<ChevronDown size={13} strokeWidth={2} aria-hidden="true"/>}</SiteLink>
    {menu&&<div className={'hdr-flyout'+(item.categories?' is-mega':'')}><div className="hdr-pane">{item.categories?<ProductsMenu categories={item.categories} load={primed}/>:<CardsMenu cards={item.cards!} load={primed}/>}</div></div>}
   </li>;})}</ul>
   <div className="hdr-actions">
    <SiteLink href="/products#search" className="hdr-icon" aria-label="Search products"><Search size={18} strokeWidth={1.8}/></SiteLink>
    <HeaderBag />
    <SiteLink href="/demo" className="btn small hdr-cta" aria-label="Book a Demo" onClick={e=>{burst(e.currentTarget);demo(e);}}><span className="hdr-cta-long">Book a Demo</span><span className="hdr-cta-short">Demo</span></SiteLink>
    <button className="hdr-icon hdr-menu" aria-label={open?'Close menu':'Open menu'} aria-expanded={open} aria-controls="hdr-sheet" onClick={()=>setOpen(o=>!o)}>{open?<X size={20} strokeWidth={1.8}/>:<Menu size={20} strokeWidth={1.8}/>}</button>
   </div>
  </nav>
  <div id="hdr-sheet" className="hdr-sheet" inert={!open}>
   {nav.filter(i=>i.categories).map(item=><div key={item.href}><p className="hdr-sheet-title">{item.label}<SiteLink href={item.href} onClick={()=>setOpen(false)}>View all</SiteLink></p>
    <ul className="hdr-tiles">{item.categories!.map(c=>{const Icon=CATEGORY_ICONS[c.icon];return <li key={c.href}><SiteLink href={c.href} onClick={()=>setOpen(false)}><i><Icon size={18} strokeWidth={1.7}/></i>{c.title}</SiteLink></li>;})}</ul></div>)}
   <ul className="hdr-rows">{nav.filter(i=>!i.categories).map(item=><li key={item.href}><SiteLink href={item.href} aria-current={current(item.href)} onClick={()=>setOpen(false)}>{item.label}<ChevronRight size={18} strokeWidth={1.7} aria-hidden="true"/></SiteLink></li>)}</ul>
   <SiteLink href="/demo" className="btn" onClick={demo}>Book a Demo</SiteLink>
  </div>
 </header>;
}
