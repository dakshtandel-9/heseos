'use client';
import { useEffect, useRef, useState } from 'react';

const LINKS = [['how', 'How it works', ''], ['customer', 'Heseos', 'customer'], ['partner', 'Partner', 'partner'], ['installer', 'Installer', 'installer'], ['compare', 'Compare', '']] as const;

// Sticky switcher between the three app chapters; marks the chapter in view.
export default function AppsNav() {
 const [on, setOn] = useState(''), row = useRef<HTMLDivElement>(null);
 // Keep the current chapter's pill in view where the row scrolls sideways.
 useEffect(() => {
  const box = row.current, pill = box?.querySelector<HTMLElement>('[aria-current]');
  if (box && pill) box.scrollTo({ left: pill.offsetLeft - box.offsetLeft - (box.clientWidth - pill.offsetWidth) / 2, behavior: 'smooth' });
 }, [on]);
 useEffect(() => {
  const io = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: '-45% 0px -50% 0px' });
  LINKS.forEach(([id]) => { const el = document.getElementById(id); if (el) io.observe(el); });
  return () => io.disconnect();
 }, []);
 return <nav className="wa-nav" aria-label="Heseos apps">
  <div ref={row}>{LINKS.map(([id, label, icon]) => <a key={id} href={`#${id}`} aria-current={on === id ? 'true' : undefined}>{icon && <img src={`/media/app/icons/${icon}.png`} alt="" width={20} height={20}/>}{label}</a>)}</div>
 </nav>;
}
