import Script from 'next/script';
import { TRACKING } from '../../../lib/seo';
import { getIntegrations } from '../../../lib/integrations';

// The old site's tracking tags: Google Tag Manager, Google Ads (gtag), Meta Pixel and Microsoft Clarity.
// Google Analytics 4 and the Meta Pixel ID come from Admin → Settings → Integrations (the pixel falls back to the old site's).
// Loaded after the page is interactive so they never hold up the first paint.
const { gtm, googleAds, clarity } = TRACKING;

export default async function Analytics() {
  const { ga4, metaPixel: adminPixel } = await getIntegrations();
  const metaPixel = adminPixel || TRACKING.metaPixel;
  return <>
    <Script id="gtm" strategy="afterInteractive">{`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');`}</Script>
    <Script id="gtag-src" src={`https://www.googletagmanager.com/gtag/js?id=${googleAds}`} strategy="afterInteractive" />
    <Script id="gtag" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${googleAds}');${ga4 ? `gtag('config','${ga4}');` : ''}`}</Script>
    <Script id="meta-pixel" strategy="afterInteractive">{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixel}');fbq('track','PageView');`}</Script>
    {/* Not id="clarity": an element with that id becomes window.clarity and stops the tag from starting. */}
    <Script id="ms-clarity" strategy="lazyOnload">{`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src='https://www.clarity.ms/tag/'+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,'clarity','script','${clarity}');`}</Script>
    <noscript>
      <iframe src={`https://www.googletagmanager.com/ns.html?id=${gtm}`} height="0" width="0" style={{ display: 'none', visibility: 'hidden' }} title="Google Tag Manager" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img height="1" width="1" style={{ display: 'none' }} alt="" src={`https://www.facebook.com/tr?id=${metaPixel}&ev=PageView&noscript=1`} />
    </noscript>
  </>;
}
