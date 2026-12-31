import type { Metadata, Viewport } from 'next';
import './globals.css';
import { getIntegrations } from '../lib/integrations';
import { HOME_DESCRIPTION, HOME_TITLE, KEYWORDS, OG_IMAGE, SITE_NAME, SITE_URL, TRACKING, TWITTER } from '../lib/seo';
// Site-wide defaults, from the old heseos.com. Each page sets its own title, description and canonical URL.
const BASE_METADATA: Metadata = {
 metadataBase: new URL(SITE_URL),
 title: {default:HOME_TITLE,template:`%s | ${SITE_NAME}`},
 description: HOME_DESCRIPTION,
 keywords: KEYWORDS,
 applicationName: SITE_NAME,
 authors: [{name:SITE_NAME,url:SITE_URL}],
 creator: SITE_NAME,
 publisher: SITE_NAME,
 category: 'Home automation',
 formatDetection: {telephone:false,email:false,address:false},
 robots: {index:true,follow:true,googleBot:{index:true,follow:true,'max-image-preview':'large','max-snippet':-1,'max-video-preview':-1}},
 openGraph:{title:HOME_TITLE,description:HOME_DESCRIPTION,url:'/',siteName:SITE_NAME,locale:'en_IN',type:'website',images:[OG_IMAGE]},
 twitter:{card:'summary_large_image',site:TWITTER,creator:TWITTER,title:HOME_TITLE,description:HOME_DESCRIPTION,images:[OG_IMAGE.url]},
 icons:{icon:'/favicon.ico',apple:'/apple-touch-icon.png'},
 other:{'facebook-domain-verification':TRACKING.facebookDomain},
};
// Adds the Google Search Console verification tag set in Admin → Settings → Integrations.
export async function generateMetadata(): Promise<Metadata> {
 const { gsc } = await getIntegrations();
 return gsc ? { ...BASE_METADATA, verification: { google: gsc } } : BASE_METADATA;
}
export const viewport: Viewport = {themeColor:'#000000',colorScheme:'dark light'};
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>){return <html lang="en-IN"><body suppressHydrationWarning>{children}</body></html>}
