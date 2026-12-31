import type { Metadata } from 'next';
import { pageMetadata } from '../../../lib/seo';
import { CALENDLY_URL } from '../../../lib/site';
import DemoHero from '../../components/virtual-demo/DemoHero';
import Scheduler from '../../components/virtual-demo/Scheduler';
import './virtual-demo.css';

// Hidden from search engines (and left out of the sitemap) until real booking is connected.
export const metadata: Metadata = {
 ...pageMetadata({ title: 'Book a virtual demo', description: 'See Heseos smart home products live on a video call. Pick a date and time, and our team will show you the products from our side of the screen.', path: '/virtual-demo', keywords: ['virtual home automation demo', 'smart home video demo'] }),
 ...(CALENDLY_URL ? {} : { robots: { index: false, follow: true } }),
};

export default function VirtualDemoPage() {
 return <><DemoHero /><Scheduler embed={CALENDLY_URL} /></>;
}
