// Search and social metadata for heseos.com, carried over from the old site (fetched 2026-12-04):
// homepage title, description and keywords, Twitter handle, Facebook domain verification and the tracking tags.
import type { Metadata } from 'next';
import { SOCIAL } from './site';

export const SITE_URL = 'https://www.heseos.com';
export const SITE_NAME = 'Heseos';
export const LEGAL_NAME = 'Heseos Innovations Private Limited';
export const TWITTER = '@heyheseos';
export const OG_IMAGE = { url: '/og.png', width: 1730, height: 909, alt: 'Heseos smart home automation' };

export const HOME_TITLE = 'Heseos | Leading Home Automation Solutions Provider';
export const HOME_DESCRIPTION = 'Effortlessly control lights, fans, and ACs using voice assistants like Alexa and Siri, or the Heseos App. Transform your spaces with energy-efficient, secure, and seamless IoT solutions.';
export const KEYWORDS = ['Home automation', 'IoT solutions', 'energy-efficient Home', 'smart Home solutions', 'Heseos Home', 'End-to-end automation', 'office automation', 'hospitality automation', 'smart homes', 'smart offices', 'energy-efficient automation', 'smart lighting', 'smart curtains', 'touch panels', 'smart door locks', 'security sensors', 'Nexa controller', 'Best home automation Company', 'Best home automation systems'];

// Tracking IDs from the old site.
export const TRACKING = { gtm: 'GTM-KZPHHLG', googleAds: 'AW-17740768859', metaPixel: '1289225941905811', clarity: 'tgoi4sph7i', facebookDomain: '8a4vtpl98y5z3f6cna3bkbm936hau3' };

export const abs = (path: string) => new URL(path, SITE_URL).toString();

type PageSeo = { title: string; description: string; path: string; keywords?: string[]; image?: string | { url: string; width?: number; height?: number; alt?: string }; absoluteTitle?: boolean; ogTitle?: string; ogDescription?: string; type?: 'website' | 'article' };

// Full metadata for one page: canonical URL, Open Graph and Twitter cards that keep the shared image when the page has none.
export function pageMetadata({ title, description, path, keywords = [], image, absoluteTitle, ogTitle, ogDescription, type = 'website' }: PageSeo): Metadata {
  const images = [image ? (typeof image === 'string' ? { url: image } : image) : OG_IMAGE];
  const social = { title: ogTitle ?? (absoluteTitle ? title : `${title} | ${SITE_NAME}`), description: ogDescription ?? description };
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: [...new Set([...keywords, ...KEYWORDS])],
    alternates: { canonical: path },
    openGraph: { ...social, url: path, siteName: SITE_NAME, locale: 'en_IN', type, images },
    twitter: { card: 'summary_large_image', site: TWITTER, creator: TWITTER, ...social, images: images.map(i => i.url) },
  };
}

// Structured data (schema.org JSON-LD).
export const ORG_ID = `${SITE_URL}/#organization`;
export const organizationLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORG_ID,
  name: SITE_NAME,
  legalName: LEGAL_NAME,
  url: SITE_URL,
  logo: abs('/favicon.png'),
  image: abs(OG_IMAGE.url),
  slogan: 'Lighting Ahead',
  description: HOME_DESCRIPTION,
  email: 'support@heseos.com',
  telephone: '+91-8855074471',
  address: { '@type': 'PostalAddress', streetAddress: 'Awfis, 17th Floor, C19, Mundhwa-Kharadi Bypass, Kharadi South Main Road, Kharadi', addressLocality: 'Pune', addressRegion: 'Maharashtra', postalCode: '411014', addressCountry: 'IN' },
  areaServed: 'IN',
  contactPoint: [
    { '@type': 'ContactPoint', contactType: 'customer support', telephone: '+91-8855074471', email: 'support@heseos.com', areaServed: 'IN', availableLanguage: ['en', 'hi'] },
    { '@type': 'ContactPoint', contactType: 'sales', telephone: '+91-8265077639', areaServed: 'IN', availableLanguage: ['en', 'hi'] },
  ],
  sameAs: [...SOCIAL.map(s => s.href), 'https://twitter.com/heyheseos'],
});
export const websiteLd = () => ({ '@context': 'https://schema.org', '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, alternateName: 'Heseos Smart Home Automation', url: SITE_URL, inLanguage: 'en-IN', publisher: { '@id': ORG_ID } });
export const breadcrumbLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
});
export const faqLd = (items: { q: string; a: string }[]) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
export const itemListLd = (name: string, items: { name: string; path: string }[]) => ({ '@context': 'https://schema.org', '@type': 'ItemList', name, itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, url: abs(it.path) })) });
