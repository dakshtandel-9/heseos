import { Fragment } from 'react';
import SiteLink from '../site/SiteLink';
import JsonLd from '../seo/JsonLd';
import { LEGAL_DOCS, type Inline, type LegalDoc } from '../../../lib/legal';
import { abs, breadcrumbLd } from '../../../lib/seo';
import './legal.css';

const Text = ({ parts }: { parts: Inline[] }) => <>{parts.map((x, i) =>
  typeof x === 'string' ? <Fragment key={i}>{x}</Fragment>
  : 'b' in x ? <strong key={i}>{x.b}</strong>
  : <a key={i} href={x.href}>{x.a}</a>)}</>;

// One policy page: its title, links to the other policies, then the policy text.
export default function LegalPage({ doc }: { doc: LegalDoc }) {
  const ld = [
    { '@context': 'https://schema.org', '@type': 'WebPage', name: doc.title, url: abs(doc.path), inLanguage: 'en-IN', isPartOf: { '@id': abs('/#website') } },
    breadcrumbLd([{ name: doc.title, path: doc.path }]),
  ];
  return <article className="legal-page">
    <JsonLd data={ld} />
    <header className="legal-head">
      <span className="eyebrow">Legal</span>
      <h1>{doc.title}</h1>
      {doc.meta && <p className="legal-meta">{doc.meta}</p>}
      <nav aria-label="Policies"><ul>{LEGAL_DOCS.map(d => <li key={d.path}>
        <SiteLink href={d.path} aria-current={d.path === doc.path ? 'page' : undefined}>{d.title}</SiteLink>
      </li>)}</ul></nav>
    </header>
    <div className="legal-body">{doc.blocks.map((b, i) =>
      'h' in b ? <h2 key={i}>{b.h}</h2>
      : 'h3' in b ? <h3 key={i}>{b.h3}</h3>
      : 'table' in b ? <table key={i}>
        <thead><tr>{b.table[0].map(c => <th key={c} scope="col">{c}</th>)}</tr></thead>
        <tbody>{b.table.slice(1).map(([first, ...rest]) => <tr key={first}><th scope="row">{first}</th>{rest.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
      </table>
      : 'p' in b ? <p key={i}><Text parts={b.p} /></p>
      : <ul key={i}>{b.ul.map((item, j) => <li key={j}><Text parts={item} /></li>)}</ul>)}
    </div>
  </article>;
}
