// Tracking IDs the admin sets in Settings → Integrations: Google Analytics 4, Meta Pixel and the Google Search Console
// verification code. Stored in Firestore (settings/integrations) and cached for the public site; saving clears the cache.
import { unstable_cache } from 'next/cache';
import { store } from './admin/firebase';

export type Integrations = { ga4: string; metaPixel: string; gsc: string };
export const INTEGRATIONS_TAG = 'integrations';
const EMPTY: Integrations = { ga4: '', metaPixel: '', gsc: '' };

export async function readIntegrations(): Promise<Integrations> {
  const raw = (await store().collection('settings').doc('integrations').get()).get('value') as string | undefined;
  return raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
}

// For the public pages. Never throws: without Firebase (for example at build time) the site runs with no admin IDs.
export const getIntegrations = unstable_cache(async () => {
  try { return await readIntegrations(); } catch { return EMPTY; }
}, ['integrations'], { tags: [INTEGRATIONS_TAG], revalidate: 300 });

// Accepts what people paste: a bare ID, or for Search Console the whole <meta> tag. Returns '' for an empty field, null if invalid.
export function cleanIntegration(key: keyof Integrations, value: unknown): string | null {
  if (typeof value !== 'string') return null;
  let v = value.trim();
  if (!v) return '';
  if (key === 'gsc') v = v.match(/content=["']([^"']+)["']/i)?.[1] ?? v;
  if (key === 'ga4') v = v.toUpperCase();
  const pattern = { ga4: /^G-[A-Z0-9]{4,20}$/, metaPixel: /^\d{8,20}$/, gsc: /^[A-Za-z0-9_-]{10,100}$/ }[key];
  return pattern.test(v) ? v : null;
}
