'use client';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { DashScreen } from './DashScreens';
import { cdn } from '../../../lib/media';

export type Deck = { key: string; eyebrow: string; title: string; body: string; points: string[]; label: string };

// The first fifth of the pinned run opens the laptop (a scrubbed film); the rest splits evenly between the dashboards.
const OPEN = .2;

// The three web dashboards (DashScreens.tsx) on a photographed laptop. On wide screens with motion the section pins:
// scrolling opens the lid, the screen powers on, then each dashboard takes its turn; the tabs jump to a dashboard's stretch.
// Narrow screens and reduced motion start with the laptop open and use the tabs as a plain switcher.
export default function DashboardDeck({ items, children }: { items: Deck[]; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const pinned = () => { const el = ref.current; return !!el && el.offsetHeight > innerHeight * 1.5 && !matchMedia('(prefers-reduced-motion: reduce)').matches; };
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const on = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!pinned()) { setOpen(true); return; }
        const r = el.getBoundingClientRect();
        const p = Math.min(.999, Math.max(0, -r.top / (r.height - innerHeight)));
        const v = film.current;
        if (v && v.duration) {
          const t = Math.min(1, p / OPEN) * (v.duration - .04);
          if (Math.abs(v.currentTime - t) > .02) v.currentTime = t;
        }
        setOpen(p >= OPEN);
        setActive(p < OPEN ? 0 : Math.min(items.length - 1, Math.floor((p - OPEN) / (1 - OPEN) * items.length)));
      });
    };
    on();
    const v = film.current;
    v?.addEventListener('loadedmetadata', on);
    addEventListener('scroll', on, { passive: true });
    addEventListener('resize', on);
    return () => { cancelAnimationFrame(frame); v?.removeEventListener('loadedmetadata', on); removeEventListener('scroll', on); removeEventListener('resize', on); };
  }, [items.length]);
  const go = (i: number) => {
    setActive(i);
    const el = ref.current;
    if (!el || !pinned()) return;
    const top = el.getBoundingClientRect().top + scrollY, span = el.offsetHeight - innerHeight;
    scrollTo({ top: top + span * (OPEN + (1 - OPEN) * (i + .5) / items.length), behavior: 'smooth' });
  };
  return <section ref={ref} className={`adv-dash${open ? ' open' : ''}`} id="dashboards" data-active={active} style={{ '--n': items.length } as CSSProperties} aria-labelledby="adv-dash-title">
    <div className="adv-dash-stage">
      <div className="adv-dash-copy">
        {children}
        <div className="adv-dash-tabs" role="group" aria-label="Choose a dashboard">
          {items.map((it, i) => <button key={it.key} type="button" aria-pressed={active === i} onClick={() => go(i)}><span>0{i + 1}</span>{it.eyebrow}</button>)}
        </div>
        <div className="adv-dash-texts">
          {items.map((it, i) => <article key={it.key} className={active === i ? 'on' : undefined} aria-hidden={active !== i} inert={active !== i}>
            <h3>{it.title}</h3><p>{it.body}</p>
            <ul>{it.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
          </article>)}
        </div>
      </div>
      <div className="adv-lap" role="img" aria-label={items[active].label}>
        <video ref={film} className="adv-lap-film" src={cdn('/media/advantage/laptop-open.mp4')} poster="/media/advantage/laptop-closed.webp" muted playsInline preload="auto" disablePictureInPicture tabIndex={-1} aria-hidden="true" />
        <div className="adv-lap-still" aria-hidden="true">
          <div className="adv-lap-screen">
            {items.map((it, i) => <div key={it.key} className={`adv-lap-dash${active === i ? ' on' : ''}`}><DashScreen kind={it.key} /></div>)}
            <span className="adv-lap-glare" />
          </div>
          <img className="adv-lap-frame" src="/media/advantage/laptop-frame.webp" alt="" width={1800} height={1086} />
        </div>
      </div>
      <ol className="adv-dash-dots" aria-hidden="true">{items.map((it, i) => <li key={it.key} className={active === i ? 'on' : undefined} />)}</ol>
    </div>
  </section>;
}
