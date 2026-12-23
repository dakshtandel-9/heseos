'use client';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { usePathname } from 'next/navigation';
import { ArrowRight, Check, Phone, X } from 'lucide-react';
import { POPUP_EVENT, type PopupKind as Kind } from './open';
import './lead-popups.css';

type Seen = Partial<Record<Kind, number>> & { sent?: boolean };

// The demo pop-up opens 5 seconds after a visitor arrives; the call pop-up follows 45 seconds after they close it.
// A closed pop-up stays away for a week, and sending either form turns both off. Add ?popup=demo or ?popup=call to any link to open one straight away.
const DEMO_DELAY = 5_000, CALL_DELAY = 45_000, REST = 7 * 24 * 60 * 60 * 1000, KEY = 'heseos-popups';
// Pages with their own form, a full-screen simulation or legal text are left alone.
const QUIET = ['/demo', '/experience', '/simulation', '/privacy-policies', '/terms-condition', '/return-refund-cancellation-policies', '/service-policy'];

const COPY = {
 demo: { type: 'demo', image: '/media/demo/hero-premium.webp', eyebrow: 'Free home demo', title: ['See your home', 'respond to you.'], body: 'Try Heseos panels and scenes with our team, then get a setup planned for your space.', button: 'Get a free demo', choice: 'City', options: ['Bangalore', 'Delhi / Delhi NCR', 'Kolkata', 'Mumbai', 'Pune', 'Other'], thanks: 'We’ll call you to fix a time for your demo.' },
 call: { type: 'callback', image: '/media/demo/step-call.webp', eyebrow: 'Free expert call', title: ['Questions?', 'We’ll call you.'], body: 'Talk through your rooms, wiring and budget with a Heseos expert. No cost, no obligation.', button: 'Get a free call', choice: 'Best time to call', options: ['Any time', 'Morning', 'Afternoon', 'Evening'], thanks: 'A Heseos expert will call you on the number you gave us.' },
} as const;

const read = (): Seen => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Seen; } catch { return {}; } };
const save = (next: Seen) => { try { localStorage.setItem(KEY, JSON.stringify({ ...read(), ...next })); } catch { /* storage blocked: the pop-ups simply aren't remembered */ } };
const due = (kind: Kind) => { const seen = read(); return !seen.sent && Date.now() - (seen[kind] ?? 0) > REST; };
// Never interrupt someone who is typing or has the menu, bag or another dialog open.
const busy = () => document.hidden || !!document.activeElement?.matches('input,textarea,select') || document.body.style.overflow === 'hidden' || !!document.querySelector('.hdr.open,dialog[open]');

export default function LeadPopups() {
 const pathname = usePathname(), quiet = QUIET.includes(pathname);
 const [open, setOpen] = useState<Kind | null>(null);
 // Pop-ups the visitor opened with a button are never followed by the automatic one.
 const [asked, setAsked] = useState(false);
 const [next, setNext] = useState<{ kind: Kind; wait: number } | null>({ kind: 'demo', wait: DEMO_DELAY });

 useEffect(() => {
  const on = (e: Event) => { setNext(null); setAsked(true); setOpen((e as CustomEvent<Kind>).detail); };
  window.addEventListener(POPUP_EVENT, on);
  return () => window.removeEventListener(POPUP_EVENT, on);
 }, []);

 useEffect(() => {
  const link = new URLSearchParams(location.search).get('popup');
  if (link !== 'demo' && link !== 'call') return;
  const t = setTimeout(() => { setNext(null); setOpen(link); }, 300);
  return () => clearTimeout(t);
 }, []);

 useEffect(() => {
  if (!next || open || quiet) return;
  let t: ReturnType<typeof setTimeout>;
  const attempt = () => {
   if (!due(next.kind)) setNext(next.kind === 'demo' ? { kind: 'call', wait: CALL_DELAY } : null);
   else if (busy()) t = setTimeout(attempt, 3_000);
   else { setNext(null); setOpen(next.kind); }
  };
  t = setTimeout(attempt, next.wait);
  return () => clearTimeout(t);
 }, [next, open, quiet]);

 if (!open) return null;
 return <Popup key={open} kind={open} onClose={() => {
  save({ [open]: Date.now() });
  setOpen(null);
  if (open === 'demo' && !asked && !read().sent) setNext({ kind: 'call', wait: CALL_DELAY });
 }}/>;
}

function Popup({ kind, onClose }: { kind: Kind; onClose: () => void }) {
 const copy = COPY[kind], dialog = useRef<HTMLDialogElement>(null);
 const [sending, setSending] = useState(false), [error, setError] = useState(''), [sent, setSent] = useState(false);
 useEffect(() => {
  const el = dialog.current;
  if (el && !el.open) el.showModal();
  const before = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  return () => { document.body.style.overflow = before; };
 }, []);

 async function submit(e: FormEvent<HTMLFormElement>) {
  e.preventDefault();
  setSending(true); setError('');
  const f = Object.fromEntries(new FormData(e.currentTarget));
  try {
   const response = await fetch('/api/submissions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: copy.type, name: f.name, phone: f.phone, website: f.website, details: `${copy.choice}: ${f.choice}\nFrom: ${copy.eyebrow} pop-up on ${location.pathname}` }) });
   const result = await response.json().catch(() => ({})) as { error?: string };
   if (!response.ok) throw Error(result.error || 'We could not send your request. Please try again.');
   save({ sent: true });
   setSent(true);
  } catch (err) { setError((err as Error).message || 'Please check your connection and try again.'); }
  finally { setSending(false); }
 }

 return <dialog ref={dialog} className="lp" aria-labelledby="lp-title" onClose={onClose} onClick={(e) => { if (e.target === e.currentTarget) dialog.current?.close(); }}>
  <div className="lp-card">
   <button type="button" className="lp-close" aria-label="Close" onClick={() => dialog.current?.close()}><X size={20} aria-hidden="true"/></button>
   {/* eslint-disable-next-line @next/next/no-img-element -- decorative, loaded only when the pop-up opens */}
   <div className="lp-photo"><img src={copy.image} alt=""/></div>
   <div className="lp-body">
    {sent ? <div className="lp-thanks" role="status"><i aria-hidden="true"><Check size={26}/></i><h2 id="lp-title">Thank you. We’ve got it.</h2><p>{copy.thanks}</p><button type="button" className="btn" onClick={() => dialog.current?.close()}>Keep browsing</button></div> : <>
     <span className="lp-eyebrow">{copy.eyebrow}</span>
     <h2 id="lp-title">{copy.title[0]} <span>{copy.title[1]}</span></h2>
     <p>{copy.body}</p>
     <form onSubmit={submit}>
      <label className="lp-honey" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off"/></label>
      <label>Name<input name="name" required maxLength={150} autoComplete="name"/></label>
      <label>Phone<input name="phone" type="tel" required maxLength={30} autoComplete="tel"/></label>
      <label>{copy.choice}<select name="choice" required defaultValue={kind === 'call' ? copy.options[0] : ''}>{kind === 'demo' && <option value="" disabled>Choose…</option>}{copy.options.map((o) => <option key={o}>{o}</option>)}</select></label>
      {error && <p className="lp-error" role="alert">{error}</p>}
      <button className="btn" disabled={sending}>{sending ? 'Sending…' : copy.button}{kind === 'call' ? <Phone size={16} aria-hidden="true"/> : <ArrowRight size={16} aria-hidden="true"/>}</button>
      <small>By submitting, you agree that Heseos may contact you about this request.</small>
     </form>
    </>}
   </div>
  </div>
 </dialog>;
}
