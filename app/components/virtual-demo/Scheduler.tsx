'use client';
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Globe, Video } from 'lucide-react';

// A stand-in for the Calendly widget: pick a day, a time, then enter details. Nothing is sent or saved.
// Set CALENDLY_URL in lib/site.ts and the page shows the real Calendly in its place.
const DAY = 86_400_000, WINDOW_DAYS = 60;
const SLOTS = [
 { label: 'Morning', hours: [10, 10.5, 11, 11.5] },
 { label: 'Afternoon', hours: [12, 12.5, 14, 14.5, 15, 15.5] },
 { label: 'Evening', hours: [16, 16.5, 17, 17.5] },
];
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const INTERESTS = ['Touch switches', 'Door locks', 'Curtains', 'Lighting', 'Video door phone', 'Whole home'];
const clock = (h: number) => `${Math.floor(h) > 12 ? Math.floor(h) - 12 : Math.floor(h)}:${h % 1 ? '30' : '00'} ${h < 12 ? 'AM' : 'PM'}`;

// Days are UTC midnights that stand for calendar dates in India, so the visitor's own time zone never shifts them.
const todayInIndia = () => Math.floor((Date.now() + 5.5 * 3_600_000) / DAY) * DAY;
const format = (day: number, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { timeZone: 'UTC', ...options }).format(day);
const longDate = (day: number) => format(day, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const weekday = (day: number) => new Date(day).getUTCDay();

const monthOf = (day: number, add = 0) => { const d = new Date(day); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + add, 1); };

const never = () => () => {};

export default function Scheduler({ embed }: { embed: string }) {
 // The calendar depends on today's date, so it renders in the browser only.
 const ready = useSyncExternalStore(never, () => true, () => false);
 return <section className="vb" id="calendar" aria-labelledby="vb-title">
  <h2 id="vb-title">Pick a date and time</h2>
  {embed ? <iframe className="vb-embed" src={embed} title="Choose a time for your virtual demo" />
   : ready ? <Booking /> : <div className="vb-card vb-loading" aria-busy="true" />}
 </section>;
}

function Booking() {
 const [today] = useState(todayInIndia);
 const last = today + WINDOW_DAYS * DAY;
 const isOpen = (d: number) => d > today && d <= last && weekday(d) !== 0;
 const [day, setDay] = useState(() => [1, 2].map(n => today + n * DAY).find(isOpen)!);
 const [month, setMonth] = useState(() => monthOf(day));
 const [hour, setHour] = useState<number | null>(null);
 const [step, setStep] = useState<'time' | 'details' | 'done'>('time');
 const [guest, setGuest] = useState({ name: '', email: '' });
 const heading = useRef<HTMLHeadingElement>(null), moved = useRef(false);

 // Move focus to the new step's heading, but not on first load.
 useEffect(() => { if (moved.current) heading.current?.focus({ preventScroll: true }); }, [step]);
 const go = (next: typeof step) => { moved.current = true; setStep(next); };

 const submit = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  const f = new FormData(e.currentTarget);
  setGuest({ name: String(f.get('name')).trim(), email: String(f.get('email')).trim() });
  go('done');
 };
 // Whole weeks, so the days either side of the month show too.
 const first = month - weekday(month) * DAY, cells = Math.ceil((monthOf(month, 1) - first) / DAY / 7) * 7;

 return <div className={'vb-card ' + step}>
  <aside className="vb-info">
   {step === 'details' && <button type="button" className="vb-back" aria-label="Back to times" onClick={() => go('time')}><ArrowLeft size={18} aria-hidden="true" /></button>}
   <h3>Virtual product demo</h3>
   <ul>
    <li><Clock size={18} aria-hidden="true" />30 min</li>
    <li><Video size={18} aria-hidden="true" />Google Meet video call</li>
    <li><Globe size={18} aria-hidden="true" />India Standard Time</li>
   </ul>
   <div className="vb-picked" key={`${day}-${hour}`}><CalendarDays size={18} aria-hidden="true" /><p>{hour !== null && <strong>{clock(hour)}</strong>}{format(day, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>
   <p className="vb-note"><strong>Preview.</strong> Online booking isn’t live yet, so this calendar doesn’t book a meeting.</p>
  </aside>

  {step === 'time' && <div className="vb-pick vb-step">
   <div className="vb-cal">
    <h3 className="sr-only" ref={heading} tabIndex={-1}>Select a date and time</h3>
    <div className="vb-month">
     <span aria-live="polite">{format(month, { month: 'long', year: 'numeric' })}</span>
     <button type="button" aria-label="Previous month" disabled={month <= monthOf(today)} onClick={() => setMonth(monthOf(month, -1))}><ChevronLeft size={20} aria-hidden="true" /></button>
     <button type="button" aria-label="Next month" disabled={month >= monthOf(last)} onClick={() => setMonth(monthOf(month, 1))}><ChevronRight size={20} aria-hidden="true" /></button>
    </div>
    <div className="vb-week" aria-hidden="true">{WEEK.map(w => <span key={w}>{w}</span>)}</div>
    <div className="vb-days">
     {Array.from({ length: cells }, (_, i) => {
      const d = first + i * DAY, n = new Date(d).getUTCDate();
      return <button key={d} type="button" className={monthOf(d) === month ? undefined : 'other'} disabled={!isOpen(d)} aria-pressed={d === day} aria-label={longDate(d) + (d === today ? ', today' : '')} onClick={() => { setDay(d); setMonth(monthOf(d)); }}>
       {n}{(n === 1 || d === today) && <small aria-hidden="true">{d === today ? 'Today' : format(d, { month: 'short' })}</small>}
      </button>;
     })}
    </div>
   </div>
   <div className="vb-times">
    {SLOTS.map(s => <div key={s.label} role="group" aria-label={`${s.label} times on ${longDate(day)}`}>
     <h4>{s.label}</h4>
     {s.hours.map(h => <button key={h} type="button" aria-pressed={h === hour} onClick={() => setHour(h)}>{clock(h)}</button>)}
    </div>)}
    <button type="button" className="vb-go" disabled={hour === null} onClick={() => go('details')}>{hour === null ? 'Choose a time' : <>Continue <ArrowRight size={18} aria-hidden="true" /></>}</button>
   </div>
  </div>}

  {step === 'details' && <form className="vb-form vb-step" onSubmit={submit}>
   <h3 ref={heading} tabIndex={-1}>Who’s joining?</h3>
   <div className="vb-row">
    <label>Name<input name="name" required maxLength={100} autoComplete="name" /></label>
    <label>Phone<input name="phone" type="tel" required maxLength={20} pattern="[0-9+\-\(\) ]{8,20}" title="Enter a valid phone number" autoComplete="tel" /></label>
   </div>
   <label>Email<input name="email" type="email" required maxLength={200} autoComplete="email" /></label>
   <fieldset><legend>What would you like to see?</legend><div>{INTERESTS.map(o => <label key={o}><input type="checkbox" name="interest" value={o} /><span>{o}</span></label>)}</div></fieldset>
   <label>Anything we should prepare? (optional)<textarea name="notes" rows={2} maxLength={1000} /></label>
   <button type="submit" className="vb-go">Schedule demo</button>
  </form>}

  {step === 'done' && hour !== null && <div className="vb-done vb-step">
   <i aria-hidden="true"><Check size={30} strokeWidth={2.5} /></i>
   <h3 ref={heading} tabIndex={-1}>This is where your booking is confirmed</h3>
   <p>Once online booking is live, a calendar invitation with the video link will go to {guest.email}.</p>
   <dl>
    <div><dt>Name</dt><dd>{guest.name}</dd></div>
    <div><dt>When</dt><dd>{clock(hour)}, {longDate(day)}</dd></div>
    <div><dt>Where</dt><dd>Google Meet</dd></div>
   </dl>
   <p className="vb-warn">Preview only: no meeting was booked and your details weren’t sent.</p>
   <button type="button" className="vb-again" onClick={() => go('time')}>Pick another time</button>
  </div>}
 </div>;
}
