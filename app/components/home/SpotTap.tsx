'use client';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import SiteLink from '../site/SiteLink';

type Tip={label:string;detail:string;href:string};

// The photo with product dots. A mouse shows each dot's card on hover and opens it with a click. Touch screens have no hover,
// so there a tap names the product under the photo, and that name (or a second tap on the dot) opens it.
export default function SpotTap({children}:{children:ReactNode}){
 const [tip,setTip]=useState<Tip|null>(null);
 const tap=(e:MouseEvent<HTMLElement>)=>{
  const spot=(e.target as HTMLElement).closest<HTMLAnchorElement>('.spot');
  if(!spot||spot.classList.contains('on')||!matchMedia('(hover:none)').matches)return;
  e.preventDefault();e.stopPropagation();
  e.currentTarget.querySelector('.spot.on')?.classList.remove('on');spot.classList.add('on');
  setTip({label:spot.querySelector('.spot-card b')?.textContent??'',detail:spot.querySelector('.spot-card span')?.textContent??'',href:spot.getAttribute('href')??'/products'});
 };
 return <figure className="ls-media" data-reveal onClickCapture={tap}>
  {children}
  <figcaption className="ls-tip" aria-live="polite">{tip?<SiteLink key={tip.label} href={tip.href}><span><b>{tip.label}</b>{tip.detail}</span><i><ArrowRight size={18} aria-hidden="true"/></i></SiteLink>:<span>Tap a dot to see what it controls.</span>}</figcaption>
 </figure>;
}
