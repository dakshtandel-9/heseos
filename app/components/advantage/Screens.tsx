import type { CSSProperties, ReactNode } from 'react';
import { Fingerprint, KeyRound, Power, Radar, RefreshCw, Settings, ShieldCheck } from 'lucide-react';

// The devices and app views on the Heseos Advantage page. Phones are a photographed device frame
// (phone-frame.webp, its screen keyed out) over the real Heseos app screens taken from the brochure.

const v = (vars: Record<string, string | number>) => vars as CSSProperties;
export const MARK = '/media/advantage/heseos-mark.webp';

/* A real phone: the app screen sits under the device photo, whose screen is transparent.
   Pass src for a real app screenshot, or children for a coded screen. */
export function Phone({ children, label, src, dark = false, className = '' }: { children?: ReactNode; label: string; src?: string; dark?: boolean; className?: string }) {
  return <div className={`adv-phone${dark ? ' dark' : ''} ${className}`} role="img" aria-label={label}>
    <div className="adv-phone-screen" aria-hidden="true">
      {src ? <img className="adv-phone-shot" src={src} alt="" /> : children}
      <div className="adv-ph-status"><span>9:41</span><span className="adv-ph-sig"><b /><b /><b /><em /></span></div>
      <span className="adv-phone-glare" />
    </div>
    <img className="adv-phone-frame" src="/media/advantage/phone-frame-v2.webp" alt="" aria-hidden="true" width={760} height={1569} />
  </div>;
}

const CHECKS: [typeof ShieldCheck, string, string][] = [
  [Fingerprint, 'Device identity', 'Verified'], [ShieldCheck, 'TLS encryption', 'Active'], [KeyRound, 'AES-256 at rest', 'On'],
  [RefreshCw, 'Firmware (OTA)', 'Up to date'], [Radar, 'Threat monitor', 'Watching'],
];

/* The app's security view, in the app's dark style: the padlock locks, then each layer checks in. */
export function SecurityScreen() {
  return <div className="adv-secapp">
    <div className="adv-secapp-top"><b>Security</b><ShieldCheck /></div>
    <div className="adv-secapp-hero">
      <svg className="adv-lock" viewBox="0 0 200 250">
        <g className="adv-lock-glow"><path className="adv-lock-shackle" d="M58 112V78a42 42 0 0 1 84 0v34" /><rect x="34" y="110" width="132" height="112" rx="16" /></g>
        <g className="adv-lock-wire">
          <path className="adv-lock-shackle" d="M58 112V78a42 42 0 0 1 84 0v34M70 112V78a30 30 0 0 1 60 0v34" />
          <rect x="34" y="110" width="132" height="112" rx="16" />
          <path d="M34 138H166M34 166H166M34 194H166M62 110V222M90 110V222M110 110V222M138 110V222" />
          <path className="adv-lock-hole" d="M100 150a11 11 0 0 1 6 20l4 22H90l4-22a11 11 0 0 1 6-20Z" />
        </g>
        <rect className="adv-lock-scan" x="26" y="108" width="148" height="3" rx="1.5" />
      </svg>
      <p><b>All devices protected</b><span>Every layer checked</span></p>
    </div>
    <ul className="adv-secapp-list">{CHECKS.map(([Icon, name, state], i) => <li key={name} style={v({ '--i': i })}><i><Icon /></i><span>{name}</span><em>{state}</em></li>)}</ul>
    <div className="adv-secapp-scan"><span>Monitoring 24/7</span><i /></div>
    <div className="adv-secapp-nav"><span className="on"><ShieldCheck />Security</span><span><Power />Devices</span><span><Settings />Settings</span></div>
  </div>;
}
