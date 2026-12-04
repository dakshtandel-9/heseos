import type { CSSProperties, ReactNode } from 'react';
import { Bell, Building2, CalendarDays, LayoutDashboard, Megaphone, Search, Settings, Ticket, Users, Zap } from 'lucide-react';
import { MARK } from './Screens';

// The three Heseos web dashboards, redrawn as clean product screens from the brochure's screenshots:
// the same panels and the same figures, in one palette. Charts draw in when the screen's wrapper gets .on.

const v = (vars: Record<string, string | number>) => vars as CSSProperties;
const noise = (i: number) => { const s = Math.sin(i * 12.9898) * 43758.5453; return s - Math.floor(s); };
const sum = (xs: number[]) => xs.reduce((s, x) => s + x, 0);
export type DashKind = 'tickets' | 'energy' | 'ads';

const NAV: [typeof Ticket, string, DashKind | null][] = [
  [LayoutDashboard, 'Overview', null], [Building2, 'My places', null], [Ticket, 'Tickets', 'tickets'], [Zap, 'Energy', 'energy'],
  [Megaphone, 'Advertising', 'ads'], [Users, 'Users', null], [Settings, 'Settings', null],
];

function Shell({ kind, title, sub, children }: { kind: DashKind; title: string; sub: string; children: ReactNode }) {
  return <div className="dsh">
    <aside className="dsh-side">
      <div className="dsh-brand"><img src={MARK} alt="" width={600} height={516} />HESEOS</div>
      <nav>{NAV.map(([Icon, name, k]) => <span key={name} className={k === kind ? 'on' : undefined}><Icon />{name}</span>)}</nav>
      <div className="dsh-user"><i>A</i><span>Admin<small>Residential system</small></span></div>
    </aside>
    <div className="dsh-main">
      <header className="dsh-top">
        <div><h4>{title}</h4><p>{sub}</p></div>
        <div className="dsh-tools"><span className="dsh-chip"><CalendarDays />Last 30 days</span><span className="dsh-ico"><Search /></span><span className="dsh-ico"><Bell /><em /></span></div>
      </header>
      <div className="dsh-body">{children}</div>
    </div>
  </div>;
}

const Card = ({ title, meta, className = '', children }: { title: string; meta?: ReactNode; className?: string; children: ReactNode }) =>
  <section className={`dsh-card ${className}`}><h5>{title}{meta}</h5>{children}</section>;

const Kpi = ({ label, value, unit, i, tone = '', live = false }: { label: string; value: string; unit?: string; i: number; tone?: string; live?: boolean }) =>
  <div className={`dsh-card dsh-kpi ${tone}`} style={v({ '--i': i })}><span>{live && <i className="dsh-live" />}{label}</span><b>{value}{unit && <small>{'\u00a0'}{unit}</small>}</b></div>;

const Legend = ({ items }: { items: [string, string][] }) =>
  <span className="dsh-leg">{items.map(([name, c]) => <span key={name}><i style={v({ '--c': c })} />{name}</span>)}</span>;

/* Paired vertical bars, with a y axis and a few x labels. */
function Bars({ a, b, max, ticks, xs }: { a: number[]; b: number[]; max: number; ticks: string[]; xs: string[] }) {
  const w = 100 / a.length;
  return <div className="dsh-plot">
    <div className="dsh-yax">{ticks.map((t) => <span key={t}>{t}</span>)}</div>
    <svg className="dsh-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {[0, 25, 50, 75, 100].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} />)}
      {a.map((t, i) => <g key={i} style={v({ '--i': i })}>
        <rect className="a" x={i * w + w * .16} width={w * .32} y={100 - t / max * 100} height={t / max * 100} />
        <rect className="b" x={i * w + w * .52} width={w * .32} y={100 - b[i] / max * 100} height={b[i] / max * 100} />
      </g>)}
    </svg>
    <div className="dsh-xax">{xs.map((x) => <span key={x}>{x}</span>)}</div>
  </div>;
}

/* An area chart that wipes in from the left. */
function Area({ id, pts, max, ticks, xs }: { id: string; pts: number[]; max: number; ticks: string[]; xs: string[] }) {
  const n = pts.length - 1;
  const line = 'M' + pts.map((p, i) => `${(i / n * 100).toFixed(2)},${(100 - p / max * 100).toFixed(2)}`).join('L');
  return <div className="dsh-plot">
    <div className="dsh-yax">{ticks.map((t) => <span key={t}>{t}</span>)}</div>
    <svg className="dsh-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f58a2c" stopOpacity=".32" /><stop offset="1" stopColor="#f58a2c" stopOpacity="0" /></linearGradient></defs>
      {[0, 25, 50, 75, 100].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} />)}
      <g className="dsh-area"><path d={`${line}L100,100L0,100Z`} fill={`url(#${id})`} /><path className="ln" d={line} /></g>
    </svg>
    <div className="dsh-xax">{xs.map((x) => <span key={x}>{x}</span>)}</div>
  </div>;
}

/* A donut (or a single-value ring) with its centre label. */
function Pie({ parts, size, children }: { parts: [number, string][]; size: string; children: ReactNode }) {
  const total = sum(parts.map(([p]) => p));
  const starts = parts.map((_, i) => sum(parts.slice(0, i).map(([p]) => p)) / total * 100);
  return <div className="dsh-pie-art" style={v({ '--s': size })}>
    <svg className="dsh-donut" viewBox="0 0 42 42" aria-hidden="true">
      <circle className="tr" cx="21" cy="21" r="15.915" />
      {parts.map(([p, c], i) => <circle key={i} cx="21" cy="21" r="15.915" style={v({ '--c': c, '--d': Math.max(0, p / total * 100 - (parts.length > 1 ? .8 : 0)), '--i': i, strokeDashoffset: -starts[i] })} />)}
    </svg>
    <p>{children}</p>
  </div>;
}

const Meter = ({ rows, label = '6.4em' }: { rows: [string, number, string][]; label?: string }) => {
  const max = Math.max(...rows.map(([, n]) => n));
  return <ul className="dsh-list" style={v({ '--lw': label })}>{rows.map(([name, n, c], i) =>
    <li key={name} style={v({ '--i': i, '--w': `${n / max * 100}%`, '--c': c })}><span>{name}</span><i /><b>{n}</b></li>)}</ul>;
};

const O1 = '#f05a28', O2 = '#f58a2c', O3 = '#fbb040', O4 = '#ffd7a8', K1 = '#2b2b30', K2 = '#aaa59c';

/* ── Ticket raising ── */
const T_TOTAL = [212, 248, 305, 276, 231, 96, 64, 228, 262, 318, 290, 244, 102, 71, 236, 270, 331, 297, 252, 110, 78, 241, 284, 342, 301, 259, 118, 83, 247, 291];
const T_CLOSED = T_TOTAL.map((t, i) => Math.round(t * (.86 + noise(i) * .1)));
export function TicketsDash() {
  return <Shell kind="tickets" title="Ticket raising" sub="Customer service dashboard with ticket resolution">
    <div className="dsh-row k4">
      <Kpi i={0} tone="r" label="Tickets past due" value="5" />
      <Kpi i={1} label="New tickets today" value="661" />
      <Kpi i={2} label="Tickets closed today" value="461" />
      <Kpi i={3} label="Total tickets, 30 days" value="6,852" />
    </div>
    <div className="dsh-row c31">
      <Card title="Total vs closed tickets" meta={<Legend items={[['Total', O2], ['Closed', K1]]} />}>
        <Bars a={T_TOTAL} b={T_CLOSED} max={400} ticks={['0', '100', '200', '300', '400']} xs={['1 Nov', '8 Nov', '15 Nov', '22 Nov', '30 Nov']} />
      </Card>
      <Card title="Resolution, 30 days" className="dsh-center">
        <Pie parts={[[94, O1], [6, '#0000']]} size="8.6em"><b>94%</b><small>resolved</small></Pie>
        <p className="dsh-note"><b>6,275</b> of 6,852 tickets closed</p>
      </Card>
    </div>
    <div className="dsh-row c211">
      <Card title="Ticket due times"><Meter rows={[['Overdue', 4, O1], ['Today', 6, O2], ['Tomorrow', 5, K1], ['This week', 6, K1], ['Next week', 6, K1], ['Later', 7, K1]]} /></Card>
      <Card title="Tickets by source">
        <div className="dsh-pie"><Pie parts={[[8, O3], [9, O4], [55, O1], [10, K1], [7, K2], [11, O2]]} size="7.4em"><b>6</b><small>sources</small></Pie>
          <ul>{[['Source 1', 8, O3], ['Source 2', 9, O4], ['Source 3', 55, O1], ['Source 4', 10, K1], ['Source 5', 7, K2], ['Source 6', 11, O2]].map(([n, p, c]) => <li key={n}><i style={v({ '--c': c })} />{n}<b>{p}%</b></li>)}</ul>
        </div>
      </Card>
      <Card title="Open tickets"><Meter label="4.6em" rows={[['High', 40, O1], ['Medium', 15, O3], ['Low', 10, K2]]} /></Card>
    </div>
  </Shell>;
}

/* ── SHEMS ── */
const POWER = Array.from({ length: 97 }, (_, i) => {
  const h = i / 4;
  const base = h < 6 ? 380 : h < 17.75 ? 700 + 650 * Math.abs(Math.sin(h * 1.1)) : h < 19.5 ? 6400 : h < 21.5 ? 5200 : 3300;
  return Math.round(base * (.82 + noise(i) * .36));
});
const FROM_GRID = [12, 105, 78, 92, 86, 84, 88, 61, 38, 16, 12, 14, 30, 6];
const TO_GRID = [5, 0, 0, 0, 9, 0, 14, 8, 0, 11, 0, 6, 0, 0];
const DETAIL: [string, string, string][] = [['Bill', '₹4.23', '₹189.07'], ['Income', '₹0', '₹0'], ['Exported energy', '1.2 kWh', '53.09 kWh'], ['Grid consumption', '18.4 kWh', '822.05 kWh'], ['Peak', '0 kWh', '0 kWh'], ['Off-peak', '0 kWh', '0 kWh'], ['Standard', '18.4 kWh', '822.05 kWh']];
export function EnergyDash() {
  return <Shell kind="energy" title="Power consumption analytics" sub="SHEMS: Smart Home Energy Management System">
    <div className="dsh-row k5">
      <Kpi i={0} live label="Power now" value="3.074" unit="kW" />
      <Kpi i={1} label="Today’s energy" value="18.4" unit="kWh" />
      <Kpi i={2} label="This month" value="822.05" unit="kWh" />
      <Kpi i={3} label="This year" value="3,011.26" unit="kWh" />
      <Kpi i={4} label="Total energy" value="10.69" unit="MWh" />
    </div>
    <div className="dsh-grid-e">
      <Card title="Power, today" meta={<Legend items={[['Watts', O2]]} />}>
        <Area id="dsh-pw" pts={POWER} max={8000} ticks={['0', '2k', '4k', '6k', '8k']} xs={['00:00', '06:00', '12:00', '18:00', '24:00']} />
      </Card>
      <Card title="Today's detail" className="dsh-tall">
        <table className="dsh-tbl"><thead><tr><th /><th>Today</th><th>Month</th></tr></thead>
          <tbody>{DETAIL.map(([n, d, m]) => <tr key={n}><td>{n}</td><td>{d}</td><td>{m}</td></tr>)}</tbody></table>
      </Card>
      <Card title="Grid consumption" meta={<Legend items={[['From grid', O2], ['To grid', K1]]} />}>
        <Bars a={FROM_GRID} b={TO_GRID} max={120} ticks={['0', '30', '60', '90', '120 kWh']} xs={['14 Nov', '18 Nov', '22 Nov', '27 Nov']} />
      </Card>
    </div>
  </Shell>;
}

/* ── In-app advertising ── */
const RAW = Array.from({ length: 30 }, (_, i) => 28 + i * 1.6 + 22 * Math.sin(i * 1.7) + noise(i + 50) * 14);
const CLICKS = RAW.map((r) => Math.round(r * 1633 / sum(RAW)));
export function AdsDash() {
  return <Shell kind="ads" title="In-app advertising" sub="Meta ads dashboard: overview">
    <div className="dsh-row k5">
      <Kpi i={0} label="Clicks" value="1,633" />
      <Kpi i={1} label="Impressions" value="302K" />
      <Kpi i={2} label="Reach" value="248K" />
      <Kpi i={3} label="Page likes" value="244" />
      <Kpi i={4} label="Post reactions" value="216" />
    </div>
    <div className="dsh-row c31">
      <Card title="Clicks over time" meta={<Legend items={[['Clicks', O1]]} />}>
        <Area id="dsh-ck" pts={CLICKS} max={100} ticks={['0', '25', '50', '75', '100']} xs={['1 Nov', '8 Nov', '15 Nov', '22 Nov', '30 Nov']} />
      </Card>
      <Card title="Publisher platforms" className="dsh-center">
        <Pie parts={[[196, O1], [121, O3], [27, K1], [14, K2]]} size="9em"><b>358</b><small>clicks</small></Pie>
        <ul className="dsh-keys">{[['Facebook', O1], ['Instagram', O3], ['Messenger', K1], ['Audience Network', K2]].map(([n, c]) => <li key={n}><i style={v({ '--c': c })} />{n}</li>)}</ul>
      </Card>
    </div>
    <div className="dsh-row c22">
      <Card title="Clicks by campaign"><Meter label="7.6em" rows={[['Smart switches', 159, O1], ['Door locks', 147, O2], ['Smart lights', 144, O3], ['Retrofit', 141, K1]]} /></Card>
      <Card title="Cost">
        <div className="dsh-stats">{[['Amount spent', '₹12,480'], ['Average CPC', '₹7.64'], ['Average CPM', '₹41.32'], ['CTR', '0.54%']].map(([n, x]) => <div key={n}><span>{n}</span><b>{x}</b></div>)}</div>
      </Card>
    </div>
  </Shell>;
}

export function DashScreen({ kind }: { kind: string }) {
  return kind === 'tickets' ? <TicketsDash /> : kind === 'energy' ? <EnergyDash /> : <AdsDash />;
}
