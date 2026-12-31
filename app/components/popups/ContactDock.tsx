'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { CalendarDays, MessageCircle, Phone, X } from 'lucide-react';
import { CONTACT } from '../../../lib/site';
import SiteLink from '../site/SiteLink';
import { openPopup } from './open';

// Bottom right on every page: the calendar opens the virtual demo booking page, Call opens the free-call form, WhatsApp opens a chat. The full-screen simulations keep their own controls there.
// On phones the three fold into one button, so they don't cover the page: a tap opens them with their names, and a scroll, a tap elsewhere or Escape folds them again.
const HIDDEN = ['/experience', '/simulation'];

export default function ContactDock() {
 const pathname = usePathname(), home = pathname === '/';
 // On phones the home hero's room buttons fill the foot of the screen, so the dock waits until the visitor scrolls past them.
 const [past, setPast] = useState(false);
 const [open, setOpen] = useState(false), dock = useRef<HTMLDivElement>(null);
 useEffect(() => {
  if (!home) return;
  const on = () => setPast(window.scrollY > window.innerHeight * .6);
  on();
  window.addEventListener('scroll', on, { passive: true });
  return () => window.removeEventListener('scroll', on);
 }, [home]);
 useEffect(() => {
  if (!open) return;
  const from = window.scrollY, close = () => setOpen(false);
  const away = (e: PointerEvent) => { if (!dock.current?.contains(e.target as Node)) close(); };
  const scrolled = () => { if (Math.abs(window.scrollY - from) > 24) close(); };
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { close(); dock.current?.querySelector<HTMLElement>('.cd-more')?.focus(); } };
  document.addEventListener('pointerdown', away); window.addEventListener('scroll', scrolled, { passive: true }); document.addEventListener('keydown', key);
  return () => { document.removeEventListener('pointerdown', away); window.removeEventListener('scroll', scrolled); document.removeEventListener('keydown', key); };
 }, [open]);
 if (HIDDEN.includes(pathname)) return null;
 return <div ref={dock} className={'cd' + (home && !past ? ' waits' : '') + (open ? ' open' : '')} role="group" aria-label="Contact Heseos" onClick={(e) => { if ((e.target as HTMLElement).closest('.cd-btn:not(.cd-more)')) setOpen(false); }}>
  <button type="button" className="cd-btn cd-more" aria-expanded={open} aria-label={open ? 'Close contact options' : 'Contact us'} onClick={() => setOpen(!open)}>{open ? <X size={24} aria-hidden="true"/> : <MessageCircle size={24} aria-hidden="true"/>}</button>
  {pathname !== '/virtual-demo' && <SiteLink className="cd-btn cd-cal" href="/virtual-demo" aria-label="Free virtual demo"><CalendarDays size={22} aria-hidden="true"/><span aria-hidden="true">Free virtual demo</span></SiteLink>}
  <button type="button" className="cd-btn cd-call" aria-label="Free consultation" onClick={() => openPopup('call')}><Phone size={22} aria-hidden="true"/><span aria-hidden="true">Free consultation</span></button>
  <a className="cd-btn cd-wa" href={CONTACT.whatsapp} target="_blank" rel="noreferrer" aria-label="Free quotation on WhatsApp">
   <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.69.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26C2.16 6.45 6.6 2 12.06 2c2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.9-9.89 9.9zM20.5 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.9 0-3.18-1.24-6.17-3.44-8.41z"/></svg><span aria-hidden="true">Free quotation</span></a>
 </div>;
}
