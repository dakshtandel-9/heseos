'use client';
import { useState } from 'react';
import Image from 'next/image';
import { ArrowDown, Pause, Play } from 'lucide-react';

// Three real rooms take turns. Each starts dark, then its ceiling light comes on, then the whole room.
const ROOMS = ['living', 'kitchen', 'bedroom'];

export default function DemoHero() {
 const [paused, setPaused] = useState(false);
 return <section className={'vh' + (paused ? ' paused' : '')} aria-labelledby="vh-title">
  <div className="vh-rooms" aria-hidden="true">
   {ROOMS.map((room, i) => <div key={room} className="vh-room">
    <Image className="vh-dark" src={`/media/experience/${room}-dark.webp`} alt="" fill sizes="100vw" priority={i === 0} />
    <Image className="vh-ceiling" src={`/media/experience/${room}-lit.webp`} alt="" fill sizes="100vw" priority={i === 0} />
    <Image className="vh-lit" src={`/media/experience/${room}-lit.webp`} alt="" fill sizes="100vw" priority={i === 0} />
   </div>)}
  </div>
  <div className="vh-copy">
   <h1 id="vh-title"><span>See Heseos live,</span> <span>from your home.</span></h1>
   <p>Our team shows you the switches, locks, curtains and lights on a video call, and answers your questions as you go.</p>
   <a className="vb-go" href="#calendar">Pick a date and time <ArrowDown size={18} aria-hidden="true" /></a>
  </div>
  <button type="button" className="vh-pause" aria-label={paused ? 'Play background animation' : 'Pause background animation'} onClick={() => setPaused(p => !p)}>{paused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}</button>
 </section>;
}
