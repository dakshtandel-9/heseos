import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { pageMetadata } from '../../../lib/seo';
import Image from 'next/image';
import {
  ArrowRight, BadgeCheck, CalendarClock, Clapperboard, Fingerprint, Flame, Gem, Hand, KeyRound, Layers, Leaf, LockKeyhole, MapPinHouse, Mountain,
  MousePointerClick, Nfc, PersonStanding, Radar, RefreshCw, ServerCog, Share2, ShieldAlert, ShieldCheck, Siren, SlidersHorizontal, SunDim, Sunrise,
  Thermometer, TimerOff, ToggleRight, Tv, UserRoundCheck, Wifi, Workflow, Zap, CircuitBoard,
} from 'lucide-react';
import SiteLink from '../../components/site/SiteLink';
import LocalNav from '../../components/site/LocalNav';
import Reveal from '../../components/home/Reveal';
import ScrollScenes from '../../components/catalog/ScrollScenes';
import CountUp from '../../components/about/CountUp';
import DashboardDeck from '../../components/advantage/DashboardDeck';
import { MARK, Phone, SecurityScreen } from '../../components/advantage/Screens';
import './advantage.css';

export const metadata: Metadata = pageMetadata({title:'The Heseos Advantage | Hardware, App, Dashboards & Data Protection',absoluteTitle:true,description:'Why Heseos: surge-tested, Wi-Fi mesh hardware made in India, one app for every device, ticket, energy and advertising dashboards, 5-year warranty and data protection at every layer.',ogTitle:'The Heseos Advantage',ogDescription:'Hardware, software and service built in India to work as one. Home, office and hospitality automation.',path:'/advantage',keywords:['Heseos advantage','made in India smart home','smart home warranty']});

// Every figure and feature below is from the Heseos Advantage brochure (2025).
const css = (vars: Record<string, string | number>) => vars as CSSProperties;

const STATS = [
  { value: '13+', label: 'Years of industry experience' },
  { value: '9,000+', label: 'Happy customers' },
  { value: '100,000+', label: 'Devices installed' },
  { value: '6+', label: 'International projects' },
  { value: '10+', label: 'Dealers network in India' },
];

// True positions on map-dots-v2.svg: Natural Earth land in Mercator, 33°E–143°E, 42°N–27.5°S, in a 924 × 630 frame.
const HOME = { name: 'India', x: 386.4, y: 208.1 };
const PLACES = [
  { name: 'Dubai', x: 187.1, y: 170.6, side: 'l' },
  { name: 'Seychelles', x: 188.6, y: 428.3, side: 'l' },
  { name: 'Maldives', x: 340.3, y: 354.3, side: 'l' },
  { name: 'Sri Lanka', x: 400.7, y: 325.4, side: 'r' },
  { name: 'Vietnam', x: 631.7, y: 252.8, side: 'r' },
  { name: 'Philippines', x: 739, y: 265.5, side: 'r' },
];
// Each route bows away from the chord by a fifth of its length, always to the upper side, like a flight path.
const arc = (x: number, y: number) => {
  const dx = x - HOME.x, dy = y - HOME.y, d = Math.hypot(dx, dy);
  let nx = dy / d, ny = -dx / d;
  if (ny > 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny; }
  const k = d * .22, cx = (HOME.x + x) / 2 + nx * k, cy = (HOME.y + y) / 2 + ny * k;
  return `M${HOME.x} ${HOME.y}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}`;
};

const HARDWARE = [
  { icon: Zap, label: '4.5 kVA surge tested', big: '4.5', unit: 'kVA surge tested' },
  { icon: Wifi, label: 'Wi-Fi mesh (802.11be)', big: '802.11be', unit: 'Wi-Fi mesh' },
  { icon: Gem, label: 'Toughened glass', big: 'Toughened', unit: 'glass face' },
  { icon: Layers, label: 'Glass thickness of 3 mm', big: '3', unit: 'mm glass' },
  { icon: CircuitBoard, label: 'Relays: 2-channel 5 A, 6-channel 16 A', big: '16', unit: 'amp relays' },
  { icon: Flame, label: 'Melting point (HHG)', note: 'Softening temp > 600 °C · Melting temp > 1400 °C', big: '1400°C+', unit: 'melting point' },
  { icon: Thermometer, label: 'Operating temperature 75 °C', big: '75°C', unit: 'operating temperature' },
  { icon: Hand, label: 'Toggles: 60+ lakh times', big: '60 lakh+', unit: 'toggles (6 million+)' },
  { icon: BadgeCheck, label: 'CE Class A compliance', big: 'CE', unit: 'Class A compliance' },
  { icon: Leaf, label: 'RoHS compliance', big: 'RoHS', unit: 'compliance' },
];

const studio = (slug: string) => `/media/products/studio/${slug}.webp`;
const SERIES = [
  { name: 'Touch Series', image: '/media/catalog/touch-panel-series/touch-panel-series-range.webp', alt: 'Heseos Touch Series panels in four sizes on a dark stone ledge' },
  { name: 'Edge Series', image: '/media/catalog/edge-panel-angle.webp', alt: 'Heseos Edge Series panel with a rose-gold edge and four touch rings' },
  { name: 'Bezel Series', image: '/media/catalog/bezzel-panel-series/bezzel-panel-series-detail.webp', alt: 'Close-up of a Heseos Bezel Series panel corner with a chrome bezel' },
  { name: 'K Series', image: '/media/catalog/k-panel-series/k-panel-series-range.webp', alt: 'Heseos K Series panels in four sizes on a dark stone ledge' },
];
const ECO_LEFT = [
  { name: 'Door Locks', brand: true, detail: 'Smart door locks', image: studio('glass-door-lock') },
  { name: 'Smart Lights', brand: true, detail: 'DCT Light, DT Light', image: studio('deep-cob-downlight') },
  { name: 'Smart Plug', brand: true, detail: 'Appliance control', image: studio('wi-fi-smart-plug') },
  { name: 'Modular Touch', detail: '1, 2, 4 on/off & fan dimmer', image: studio('smart-modular-switch') },
  { name: 'Smart Motors', brand: true, detail: 'Curtain motor, roller blind', image: studio('smart-curtain-motor') },
];
const ECO_RIGHT = [
  { name: 'Smart Switch', brand: true, detail: 'Glass touch switches', image: studio('glass-touch-switches') },
  { name: 'Smart Energy Meter', brand: true, detail: 'Three phase, single phase', image: studio('three-phase-energy-meter') },
  { name: 'IR Blaster', brand: true, detail: 'Temperature control', image: studio('smart-ir-blaster') },
  { name: 'Retrofit', detail: '1, 2, 3, 4, 5, 6 channel', image: studio('smart-retrofit-module') },
  { name: 'Video Door Phone', brand: true, detail: 'See who is at the door', image: studio('ip-video-door-phone') },
];
const SENSORS = [
  { name: 'Motion', image: studio('pir-motion-sensor') },
  { name: 'Smoke', image: studio('smoke-detector') },
  { name: 'Gas Leak', image: studio('gas-leak-sensor') },
  { name: 'Presence', image: studio('human-presence-sensor') },
  { name: 'Intrusion', icon: ShieldAlert },
  { name: 'Sonic Alarm', icon: Siren },
];

const UNIQUE = ['Individual icon colour changing of switch light intensity', 'Switch health monitoring system', 'Individual icon dimming of switch light intensity', 'Security alarm notifications', 'Home-within-home access control', 'OTA updates', 'Multiple Wi-Fi shifting', 'Device lifecycle day cycle', 'Power monitoring system', 'Notifications compatible with Android and iOS watches'];
const SOFTWARE = ['Workflow', 'Scene', 'Routine', 'Schedule', 'Power analysis', 'NFC', 'Device management', 'In-app access management', 'Device history', 'Network swapping compatibility', 'Product network status management', 'Day/night control'];
const VOICE = ['Apple Siri Shortcuts', 'Bixby', 'Alexa', 'Google Home'];
const SERVICE = ['Ticket or complaint raising', 'SOP documentation', 'Training SOPs for end clients', 'Delivery SOPs for replacements'];
const DASHBOARD = ['Ticket raising dashboard', 'Clients get a ticket resolution email'];
const TECH = ['Servers: AWS & our own bare-metal machines', 'Technology backend: Wi-Fi mesh / proprietary standard tech, made in India', 'Products are CCT', 'We follow GDPR', 'We follow TRAI (notification regulation)'];

// The brochure's mind map: nine chains out of the centre, placed by hand on a 1600×900 board (the core sits at
// 800,450) so no two bubbles touch. Orange is life at home, grey is how Heseos runs it.
const CHAINS: { tone: 'or' | 'gr'; nodes: [string, number, number][] }[] = [
  { tone: 'or', nodes: [['Routine', 450, 290], ['Workflow', 190, 250]] },
  { tone: 'or', nodes: [['VDP control', 600, 160], ['Alexa, Siri, Google Home compatibility', 350, 95]] },
  { tone: 'or', nodes: [['NFC', 820, 160], ['Scheduling', 1020, 110], ['Individual on/off and dimming control', 1225, 90]] },
  { tone: 'or', nodes: [['Android / iOS app', 1090, 300], ['Security & intrusion alarm', 1340, 260]] },
  { tone: 'or', nodes: [['Scenes', 1110, 480], ['Smart door lock control', 1390, 480]] },
  { tone: 'gr', nodes: [['Complaints management', 1030, 670], ['Admin control mechanism', 1290, 700]] },
  { tone: 'gr', nodes: [['Preference setting', 800, 735], ['User management', 620, 815], ['Power consumption analytics', 395, 795]] },
  { tone: 'gr', nodes: [['Multi-layer data security', 560, 590], ['In-app announcements', 300, 640]] },
  { tone: 'gr', nodes: [['Ticket raising', 400, 470], ['Device management', 150, 470]] },
];
const MAP = CHAINS.map((c) => c.nodes.map(([name, x, y], k) => ({ name, tone: c.tone, k, x, y, a: Math.round((Math.atan2(y - 450, x - 800) * 180 / Math.PI + 450) % 360) })));

// The four touch rings on the 4M panel photo (touch-4m.webp), as % of the image: centre x, centre y.
const RINGS = [[39.97, 35.66], [61.5, 39.32], [38.53, 53.75], [60.03, 57.41]];

const DECK = [
  {
    key: 'tickets', eyebrow: 'Ticket raising', label: 'Heseos Ticket Raising Dashboard showing tickets past due, new and closed today, totals versus closed tickets, due times, sources and open tickets by priority',
    title: 'Ticket Raising Dashboard', body: 'A customer service dashboard with ticket resolution, so every complaint is tracked from the moment it is raised.',
    points: ['Tickets past due, new and closed today', 'Total versus closed tickets, last 30 days', 'Due times, sources and open tickets by priority', 'Clients get a ticket resolution email'],
  },
  {
    key: 'energy', eyebrow: 'SHEMS', label: 'Heseos SHEMS power consumption analytics showing power now, daily, monthly, yearly and total energy, a power curve, today\'s detail and grid consumption',
    title: 'SHEMS: Smart Home Energy Management System', body: 'Power consumption analytics for every place you manage: live power, energy by day, month and year, and what flows to and from the grid.',
    points: ['Power now, today, monthly, yearly and total energy', 'Bill, income, exported energy and grid consumption', 'Peak, off-peak and standard usage', 'Grid consumption, to grid and from grid'],
  },
  {
    key: 'ads', eyebrow: 'In-app advertising', label: 'Heseos In App Advertising Dashboard showing clicks, impressions, reach, page likes, post reactions and publisher platforms',
    title: 'In App Advertisement Dashboard', body: 'Run and measure advertising inside the Heseos app, with the metrics that matter in one view.',
    points: ['Clicks, impressions, reach, page likes and post reactions', 'Clicks by campaign and by publisher platform', 'Spend, CPC, CPM, CTR and cost per result', 'Dashboard, activity, tasks and goals'],
  },
];

const PROTECTION = [
  { icon: Fingerprint, title: 'Device level identity', sub: 'Every Heseos device is unique', points: ['Unique, hardware-embedded IDs', 'Authenticates against cloning', 'Secure identity management'] },
  { icon: ShieldCheck, title: 'TLS encryption', sub: 'Securing data in transit', points: ['Industry-standard protection', 'Comprehensive data shield', 'Verified server communication'] },
  { icon: KeyRound, title: 'AES-256 encryption', sub: 'Fortifying your data at rest', points: ['Gold-standard encryption', 'Secure stored data', 'Uncompromised privacy'] },
  { icon: RefreshCw, title: 'Secure OTA updates', sub: 'Safe, hassle-free upgrades', points: ['Rapid security patches', 'Verified firmware', 'Zero downtime'] },
  { icon: ServerCog, title: 'VPC & firewall isolation', sub: 'Segmented, hardware networks', points: ['Isolated cloud infrastructure', 'Controlled device access', 'Lateral movement prevention'] },
  { icon: Radar, title: 'Real-time threat monitor', sub: 'Multi-factor authentication', points: ['24/7 security monitoring', 'Automated anomaly detection', 'Multi-factor authentication'] },
];

const FUTURE_TOP = [{ icon: Mountain, label: 'Scenes' }, { icon: Tv, label: 'Remotes', hot: true }];
const FUTURE_LEFT = [
  { icon: Workflow, label: 'Workflows', hot: true }, { icon: UserRoundCheck, label: 'Seamless user experience' }, { icon: Zap, label: 'Power tracking tab', hot: true },
  { icon: CalendarClock, label: 'Set schedules & routines' }, { icon: SlidersHorizontal, label: 'Tunable', hot: true }, { icon: SunDim, label: 'Universal dimming' },
  { icon: PersonStanding, label: 'Human centric lighting', hot: true }, { icon: MousePointerClick, label: 'Action trigger' },
];
const FUTURE_RIGHT = [
  { icon: LockKeyhole, label: 'Lock room capability', hot: true }, { icon: Clapperboard, label: 'In-app entertainment guide' }, { icon: Share2, label: 'Option to share home access', hot: true },
  { icon: TimerOff, label: 'Create auto turn-off timers' }, { icon: Sunrise, label: 'Sunrise / sunset', hot: true }, { icon: Nfc, label: 'NFC' },
  { icon: MapPinHouse, label: 'Geo-fencing', hot: true }, { icon: ToggleRight, label: 'Scene widget' },
];

const Check = () => <svg className="adv-tick" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.4 5 8.8l4.6-5.4" /></svg>;

export default function AdvantagePage() {
  return <div className="adv-page">
    <Reveal />
    <ScrollScenes />
    <LocalNav title="Heseos Advantage" links={[{ label: 'Hardware', href: '#hardware' }, { label: 'Ecosystem', href: '#ecosystem' }, { label: 'Software', href: '#software' }, { label: 'Dashboards', href: '#dashboards' }, { label: 'Security', href: '#security' }]} buy={{ label: 'Book a demo', href: '/demo' }} />

    {/* Cover and "Heseos Advantage+": the app phone comes forward, turns and moves aside as you scroll. */}
    <section className="adv-hero" data-scroll="pin" aria-labelledby="adv-hero-title">
      <div className="adv-hero-stage">
        <div className="adv-hero-light" aria-hidden="true" />
        <div className="adv-hero-copy">
          <div className="adv-hero-brand"><img src="/media/advantage/heseos-lockup.webp" alt="Heseos, lighting ahead" width={800} height={633} /></div>
          <h1 id="adv-hero-title"><span>Heseos</span> <span>Advantage<i aria-hidden="true">+</i></span></h1>
          <p className="adv-hero-lead">Hardware, software and service, made in India to work as one.</p>
          <ul className="adv-hero-verticals"><li>Home automation</li><li>Office automation</li><li>Hospitality automation</li></ul>
        </div>
        <div className="adv-hero-device">
          <div className="adv-hero-phone"><div className="adv-hero-bob">
            <Phone src="/media/advantage/app-home.webp" label="The Heseos app home screen: today's power consumption of 3.51 units, 0 devices unreachable, 55 turned on and 11 turned off, with scene and switch shortcuts" />
          </div></div>
          <div className="adv-hero-floor" aria-hidden="true" />
        </div>
        <ul className="adv-hero-tags" aria-hidden="true">
          <li style={css({ '--i': 0 })}><Zap />3.51 units today</li>
          <li style={css({ '--i': 1 })}><b>55</b> on · <b>11</b> off</li>
          <li style={css({ '--i': 2 })}>Scenes &amp; shortcuts</li>
        </ul>
        <div className="adv-hero-outro"><p>One app.</p><p>Every device.</p><p className="adv-grad">Built to last.</p></div>
        <a className="adv-hero-cue" href="#footprint"><span>Scroll</span><i /></a>
      </div>
    </section>

    {/* Made in India, the numbers, and where Heseos is installed. */}
    <section className="adv-sec adv-light adv-foot" id="footprint" aria-labelledby="adv-foot-title">
      <div className="adv-wrap adv-foot-top">
        <div data-reveal>
          <p className="adv-eyebrow"><span />Made in India</p>
          <h2 id="adv-foot-title" className="adv-title">Made in India.<br />Proudly serving the world.</h2>
          <p className="adv-text">From our home in India to projects in Dubai, the Maldives, Sri Lanka, Seychelles, Vietnam and the Philippines.</p>
        </div>
        <dl className="adv-foot-stats">{STATS.map((s, i) => <div key={s.label} data-reveal style={css({ transitionDelay: `${i * 70}ms` })}><dt><CountUp value={s.value} /></dt><dd>{s.label}</dd></div>)}</dl>
      </div>
      <figure className="adv-map" data-reveal>
        <div className="adv-map-art">
          <div className="adv-map-dots" />
          <div className="adv-map-glow"><i /><i className="wave" /></div>
          <svg className="adv-map-lines" viewBox="0 0 924 630" aria-hidden="true">
            {PLACES.map((p, i) => <path key={p.name} className="adv-map-arc" pathLength={1} d={arc(p.x, p.y)} style={css({ '--i': i })} />)}
            {PLACES.map((p, i) => <path key={`c-${p.name}`} className="adv-map-comet" pathLength={1} d={arc(p.x, p.y)} style={css({ '--i': i })} />)}
          </svg>
          <span className="adv-map-pin home" style={css({ left: `${HOME.x / 9.24}%`, top: `${HOME.y / 6.3}%` })}><i /><b>India</b></span>
          {PLACES.map((p, i) => <span key={p.name} className={`adv-map-pin ${p.side}`} style={css({ left: `${p.x / 9.24}%`, top: `${p.y / 6.3}%`, '--i': i })}><i /><b>{p.name}</b></span>)}
        </div>
        <figcaption className="sr-only">Map of Heseos locations: India, Dubai, the Maldives, Sri Lanka, Seychelles, Vietnam and the Philippines.</figcaption>
      </figure>
    </section>

    {/* Hardware advantage: the real 4-module panel pulls back from its touch rings as the ten specs tick past. */}
    <section className="adv-hw" id="hardware" data-scroll="pin" data-steps="10" aria-labelledby="adv-hw-title">
      <div className="adv-hw-stage">
        <div className="adv-hw-view" role="img" aria-label="The Heseos 4-module glass touch panel">
          <div className="adv-hw-prod">
            <Image src="/media/products/touch-4m.webp" alt="" width={1600} height={1133} sizes="(max-width: 833px) 92vw, 100vw" />
            {RINGS.map(([x, y], i) => <i key={i} style={css({ '--x': `${x}%`, '--y': `${y}%`, '--i': i })} />)}
          </div>
        </div>
        <div className="adv-hw-shade" aria-hidden="true" />
        <div className="adv-hw-head">
          <p className="adv-eyebrow"><span />Hardware advantage</p>
          <h2 id="adv-hw-title" className="adv-title">Engineered past<br />the spec sheet.</h2>
        </div>
        <div className="adv-hw-readout" aria-hidden="true">{HARDWARE.map((h, i) => <div key={h.label} style={css({ '--i': i })}><b>{h.big}</b><span>{h.unit}</span></div>)}</div>
        <ol className="adv-hw-rail">{HARDWARE.map((h, i) => <li key={h.label} style={css({ '--i': i })}>
          <span className="adv-hw-ico"><h.icon aria-hidden="true" /></span>
          <span className="adv-hw-txt"><b>{h.label}</b>{h.note && <small>{h.note}</small>}</span>
        </li>)}</ol>
      </div>
    </section>

    {/* One app ecosystem: the four touch panel series, every device around the app, and the sensors. */}
    <section className="adv-sec adv-light adv-eco" id="ecosystem" aria-labelledby="adv-eco-title">
      <div className="adv-wrap">
        <header className="adv-head" data-reveal>
          <p className="adv-eyebrow"><span />One app ecosystem</p>
          <h2 id="adv-eco-title" className="adv-title">Every Heseos device.<br />One app.</h2>
          <p className="adv-text">All the products are on a single app, so there is no juggling of multiple apps.</p>
        </header>
        <div className="adv-series" data-reveal>
          <div className="adv-series-head"><h3>Touch Panel</h3><p>4 series of products, each made in a choice of Acro Glass or Glass</p><SiteLink href="/products/browse/smart-switches-panels/touch-panels">Explore touch panels <ArrowRight size={15} aria-hidden="true" /></SiteLink></div>
          <ul>{SERIES.map((s, i) => <li key={s.name} style={css({ '--i': i })}>
            <div className="adv-series-img"><Image src={s.image} alt={s.alt} fill sizes="(max-width: 734px) 45vw, 22vw" /></div>
            <h4>{s.name}</h4><p aria-label="Acro Glass or Glass"><span>Acro Glass</span><span aria-hidden="true" className="adv-series-or">or</span><span>Glass</span></p>
          </li>)}</ul>
        </div>
        <div className="adv-orbit">
          <ul className="adv-orbit-col l">{ECO_LEFT.map((e, i) => <li key={e.name} data-reveal style={css({ '--i': i })}>
            <span className="adv-orbit-txt"><b>{e.brand && <small>Heseos </small>}{e.name}</b><span>{e.detail}</span></span>
            <span className="adv-orbit-img"><Image src={e.image} alt="" width={160} height={160} sizes="80px" /></span>
          </li>)}</ul>
          <div className="adv-orbit-core" data-reveal>
            <span className="adv-orbit-ripple" aria-hidden="true"><i /><i /><i /></span>
            <Phone src="/media/advantage/app-home.webp" label="The Heseos app home screen, which controls every device in the ecosystem" />
          </div>
          <ul className="adv-orbit-col r">{ECO_RIGHT.map((e, i) => <li key={e.name} data-reveal style={css({ '--i': i })}>
            <span className="adv-orbit-img"><Image src={e.image} alt="" width={160} height={160} sizes="80px" /></span>
            <span className="adv-orbit-txt"><b>{e.brand && <small>Heseos </small>}{e.name}</b><span>{e.detail}</span></span>
          </li>)}</ul>
        </div>
        <div className="adv-sensors" data-reveal>
          <div><h3>Heseos Smart Sensors</h3><p>Motion, smoke, gas leak, presence, intrusion and sonic alarm.</p></div>
          <ul>{SENSORS.map((s, i) => <li key={s.name} style={css({ '--i': i })}>
            <span className="adv-sensors-img">{s.image ? <Image src={s.image} alt="" width={140} height={140} sizes="70px" /> : s.icon && <s.icon aria-hidden="true" />}</span>{s.name}
          </li>)}</ul>
        </div>
        <p className="adv-note">Product images are illustrative renders.</p>
      </div>
    </section>

    {/* Software features: one hub feeding the five groups from the brochure. */}
    <section className="adv-sec adv-dark adv-soft" id="software" aria-labelledby="adv-soft-title">
      <div className="adv-wrap">
        <header className="adv-head center" data-reveal>
          <p className="adv-eyebrow"><span />Software features</p>
          <h2 id="adv-soft-title" className="adv-title">Software that does<br />more than switch.</h2>
        </header>
        <div className="adv-soft-hub" data-reveal aria-hidden="true">
          <span className="adv-soft-core"><img src={MARK} alt="" width={600} height={516} /></span>
          <svg viewBox="0 0 1000 120" preserveAspectRatio="none"><path pathLength={1} d="M500 0C500 70 170 50 170 120" /><path pathLength={1} d="M500 0V120" /><path pathLength={1} d="M500 0C500 70 830 50 830 120" /><path className="pulse" pathLength={1} d="M500 0C500 70 170 50 170 120" /><path className="pulse" pathLength={1} d="M500 0V120" /><path className="pulse" pathLength={1} d="M500 0C500 70 830 50 830 120" /></svg>
        </div>
        <div className="adv-soft-grid">
          <div className="adv-soft-col">
            <article className="adv-soft-card" data-reveal><h3>Unique features</h3><ul>{UNIQUE.map((f, i) => <li key={f} style={css({ '--i': i })}><Check />{f}</li>)}</ul></article>
            <article className="adv-soft-card" data-reveal><h3>Dashboard</h3><ul>{DASHBOARD.map((f, i) => <li key={f} style={css({ '--i': i })}><Check />{f}</li>)}</ul></article>
          </div>
          <div className="adv-soft-col">
            <article className="adv-soft-card hot" data-reveal>
              <h3>Software features</h3>
              <ul className="two">{SOFTWARE.map((f, i) => <li key={f} style={css({ '--i': i })}><Check />{f}</li>)}</ul>
              <p className="adv-soft-sub">Works with</p>
              <ul className="adv-soft-voice">{VOICE.map((f) => <li key={f}>{f}</li>)}</ul>
              <p className="adv-soft-one"><b>All the products are on a single app.</b> No use of multiple apps.</p>
            </article>
          </div>
          <div className="adv-soft-col">
            <article className="adv-soft-card" data-reveal>
              <h3>Service features</h3>
              <div className="adv-soft-big"><div><b>6–8 h</b><span>TAT, within working hours</span></div><div><b>5 years</b><span>Warranty on manufacturing errors</span></div></div>
              <ul>{SERVICE.map((f, i) => <li key={f} style={css({ '--i': i })}><Check />{f}</li>)}</ul>
            </article>
            <article className="adv-soft-card" data-reveal><h3>Technology &amp; server details</h3><ul>{TECH.map((f, i) => <li key={f} style={css({ '--i': i })}><Check />{f}</li>)}</ul></article>
          </div>
        </div>
      </div>
    </section>

    {/* Heseos Connected Living: the mind map from the brochure, as a living constellation. */}
    <section className="adv-sec adv-light adv-living" id="connected" aria-labelledby="adv-living-title">
      <div className="adv-wrap">
        <h2 id="adv-living-title" className="adv-living-title" data-reveal><b>Heseos</b> Connected Living</h2>
        <p className="adv-living-key" data-reveal><span className="or">Living with Heseos</span><span className="gr">Running Heseos</span></p>
      </div>
      <div className="adv-cl" data-reveal>
        <div className="adv-cl-sweep" aria-hidden="true" />
        <svg className="adv-cl-lines" viewBox="0 0 1600 900" aria-hidden="true">
          <ellipse className="ring" cx="800" cy="450" rx="330" ry="220" /><ellipse className="ring r2" cx="800" cy="450" rx="600" ry="380" />
          {MAP.map((chain) => chain.map((n, k) => {
            const from = k ? chain[k - 1] : { x: 800, y: 450 };
            return <line key={n.name} x1={from.x} y1={from.y} x2={n.x} y2={n.y} style={css({ '--k': k })} />;
          }))}
        </svg>
        <div className="adv-cl-core"><img src={MARK} alt="" width={600} height={516} /><span><b>Heseos</b> Connected Living</span></div>
        <ul>{MAP.flat().map((n, i) => <li key={n.name} className={`adv-cl-node ${n.tone}`} style={css({ '--x': `${n.x / 16}%`, '--y': `${n.y / 9}%`, '--i': i, '--a': n.a })}><i aria-hidden="true" /><span>{n.name}</span></li>)}</ul>
      </div>
    </section>

    <DashboardDeck items={DECK}>
      <p className="adv-eyebrow"><span />Web dashboards</p>
      <h2 id="adv-dash-title" className="adv-title">Every site,<br />on one screen.</h2>
    </DashboardDeck>

    {/* Heseos data protection: six layers around a locked phone. */}
    <section className="adv-sec adv-protect" id="security" aria-labelledby="adv-protect-title">
      <div className="adv-protect-bg" aria-hidden="true"><Image src="/media/advantage/protect.webp" alt="" fill sizes="100vw" /></div>
      <div className="adv-wrap">
        <header className="adv-head center" data-reveal>
          <p className="adv-eyebrow"><span />Heseos data protection</p>
          <h2 id="adv-protect-title" className="adv-title"><span className="adv-grad">Secure at every layer.</span></h2>
        </header>
        <div className="adv-protect-grid">
          {[0, 1].map((col) => <div key={col} className={`adv-protect-col ${col ? 'r' : 'l'}`}>{PROTECTION.filter((_, i) => i % 2 === col).map((p, i) => <article key={p.title} className="adv-protect-card" data-reveal style={css({ '--i': i })}>
            <p.icon className="adv-protect-ico" aria-hidden="true" />
            <h3>{p.title}<span>{p.sub}</span></h3>
            <ul>{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
          </article>)}</div>)}
          <div className="adv-protect-phone" data-reveal>
            <Phone dark label="The Heseos app's security view: all devices protected, with device identity, TLS, AES-256, firmware and threat monitoring checks"><SecurityScreen /></Phone>
          </div>
        </div>
      </div>
      <span className="adv-cap">Illustrative imagery</span>
    </section>

    {/* Discover the future of home living: the app's capabilities around the phone. */}
    <section className="adv-sec adv-light adv-future" id="app" aria-labelledby="adv-future-title">
      <div className="adv-wrap">
        <ul className="adv-future-top">{FUTURE_TOP.map((f, i) => <li key={f.label} className={f.hot ? 'hot' : undefined} data-reveal style={css({ '--i': i })}><span><f.icon aria-hidden="true" /></span>{f.label}</li>)}</ul>
        <div className="adv-future-grid">
          <ul className="adv-future-col l">{FUTURE_LEFT.map((f, i) => <li key={f.label} className={f.hot ? 'hot' : undefined} data-reveal style={css({ '--i': i })}>{f.label}<span><f.icon aria-hidden="true" /></span></li>)}</ul>
          <div className="adv-future-phone" data-reveal><Phone src="/media/advantage/app-brand.webp" label="The Heseos app home screen with the Heseos logo, device status, scene shortcuts and switch shortcuts" /></div>
          <ul className="adv-future-col r">{FUTURE_RIGHT.map((f, i) => <li key={f.label} className={f.hot ? 'hot' : undefined} data-reveal style={css({ '--i': i })}><span><f.icon aria-hidden="true" /></span>{f.label}</li>)}</ul>
        </div>
        <div className="adv-future-foot" data-reveal>
          <h2 id="adv-future-title" className="adv-grad">Discover the future<br />of home living</h2>
          <div><p>From lighting to security, take control at your fingertips. Start your smart home journey now.</p><SiteLink className="adv-btn" href="/app">Get the Heseos app <ArrowRight size={16} aria-hidden="true" /></SiteLink></div>
        </div>
      </div>
    </section>

    {/* Back cover: the room at night, the wall display and the company's contacts. */}
    <section className="adv-close" data-scroll="view" aria-labelledby="adv-close-title">
      <Image className="adv-close-img" src="/media/advantage/closing-room.webp" alt="" fill sizes="100vw" />
      <div className="adv-close-shade" aria-hidden="true" />
      <div className="adv-close-ui">
        <div className="adv-close-phone"><Phone src="/media/advantage/app-brand.webp" label="The Heseos app: home screen with power use, scenes and switch shortcuts" /></div>
      </div>
      <div className="adv-wrap adv-close-copy" data-reveal>
        <img className="adv-close-mark" src={MARK} alt="" width={600} height={516} />
        <p className="adv-eyebrow">Heseos connected living</p>
        <h2 id="adv-close-title">Heseos Technologies Pvt. Ltd</h2>
        <dl className="adv-close-contact">
          <div><dt>Email</dt><dd><a href="mailto:support@heseos.com">support@heseos.com</a></dd></div>
          <div><dt>Web</dt><dd><a href="https://www.heseos.com">www.heseos.com</a></dd></div>
        </dl>
        <div className="adv-close-actions"><SiteLink className="adv-btn" href="/demo">Book a free demo <ArrowRight size={16} aria-hidden="true" /></SiteLink><SiteLink className="adv-btn ghost" href="/products">Explore products</SiteLink></div>
      </div>
      <span className="adv-cap">Illustrative imagery</span>
    </section>
  </div>;
}
