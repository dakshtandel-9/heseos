import type { NextConfig } from 'next';

// Media and 3D models live in the heseos-media R2 bucket at the same paths as public/.
// With NEXT_PUBLIC_MEDIA_URL set, /media/* and /assets/* that aren't on disk are served from it, so CSS, JSON data and next/image keep their plain paths.
const MEDIA_URL = process.env.NEXT_PUBLIC_MEDIA_URL?.replace(/\/$/, '');

// Old heseos.com URLs (Django site) → their pages on this site, so links and search rankings carry over.
// /privacy-policies, /terms-condition and /return-refund-cancellation-policies keep their old addresses (app/(site)/<slug>).
const P = {
  touch: '/products/smart-switches/touch-panels/touch-panel-series',
  modular: '/products/smart-switches/modular-switches/modular-smart-switch',
  retrofit: '/products/smart-switches/retrofit-modules/retrofit-module',
  plug: '/products/home-automation/smart-plugs/smart-plug-16a',
  ir: '/products/home-automation/ir-blasters/ir-blaster',
  curtain: '/products/home-automation/curtain-blind-motors/curtain-blind-motor',
  doorPhone: '/products/smart-security/video-door-phones/ip-video-door-phone',
  switches: '/products/browse/smart-switches-panels',
  locks: '/products/browse/smart-door-locks',
  lighting: '/products/browse/smart-lighting',
  fans: '/products/browse/bldc-fans',
  security: '/products/browse/security-sensors',
  accessories: '/products/browse/smart-home-accessories',
};
const OLD_PRODUCTS: Record<string, string> = {
  '2m-touch': P.touch, '4m-touch': P.touch, '6m-touch': P.touch, '8m-touch': P.touch, '12m-touch': P.touch, '16m-touch': P.touch,
  '1-modular-switch': P.modular, '2-modular-switch': P.modular, '4-modular-switch': P.modular,
  '1-sync-switch': P.retrofit, '2-sync-switch': P.retrofit, '3-sync-switch': P.retrofit, '4-sync-switch': P.retrofit, '5-sync-switch': P.retrofit,
  '3-switch': P.retrofit, '4-switch': P.retrofit, '5-switch': P.retrofit,
  'nexa-switch-controller': P.retrofit, 'nexa-11-controller': P.retrofit, 'nexa-heavy-duty-controller': P.retrofit,
  'smart-switches': P.switches, '16a-plug': P.plug, 'ir-blaster': P.ir,
  'curtain-controller': P.curtain, 'smart-curtain-controller': P.curtain,
  'heseos-smart-lock': P.locks, 'ip-video-door-bell': P.doorPhone, 'surveillance': P.security,
  'colors-light-strip': P.lighting, 'colors-smart-bulb': P.lighting, 'light-dimmer': P.lighting, 'fan-dimmer': P.fans,
  'smart-circuit-breaker': P.accessories, 'smart-aerator-motor-panel': P.accessories, 'smart-agriculture-motor-panel': P.accessories, 'travel-adapter': P.accessories,
};
const OLD_SITE_REDIRECTS = [
  ...Object.entries(OLD_PRODUCTS).flatMap(([slug, destination]) => [
    { source: `/product-info/${slug}`, destination, permanent: true },
    { source: `/product/${slug}`, destination, permanent: true },
  ]),
  { source: '/product-info/:slug', destination: '/products', permanent: true },
  { source: '/product/:slug', destination: '/products', permanent: true },
  // The Bezel Panel Series was first published with the misspelt slug “bezzel”.
  { source: '/products/:cat/:sub/bezzel-panel-series', destination: '/products/:cat/:sub/bezel-panel-series', permanent: true },
  { source: '/home', destination: '/', permanent: true },
  { source: '/cancellation-policies', destination: '/return-refund-cancellation-policies', permanent: true },
  { source: '/contact', destination: '/support', permanent: true },
  { source: '/faq', destination: '/support', permanent: true },
  { source: '/heseos-app', destination: '/app', permanent: true },
  { source: '/channel-partner', destination: '/partners', permanent: true },
  { source: '/solution/:slug', destination: '/about#spaces', permanent: true },
  { source: '/diy', destination: '/shop', permanent: true },
  { source: '/landing-page', destination: '/demo', permanent: true },
  { source: '/blogs', destination: '/', permanent: true },
  { source: '/blog-detail/:slug', destination: '/', permanent: true },
  { source: '/cart', destination: '/shop', permanent: true },
  { source: '/wishlist', destination: '/shop', permanent: true },
  { source: '/login', destination: '/shop', permanent: true },
  { source: '/login-checkout', destination: '/shop', permanent: true },
  { source: '/my-account', destination: '/support', permanent: true },
  { source: '/track-order', destination: '/support', permanent: true },
  { source: '/thankyou', destination: '/', permanent: true },
  { source: '/thankyou-order', destination: '/', permanent: true },
];

const nextConfig: NextConfig = {
  async rewrites() {
    return MEDIA_URL ? [
      { source: '/media/:path*', destination: `${MEDIA_URL}/media/:path*` },
      { source: '/assets/:path*', destination: `${MEDIA_URL}/assets/:path*` },
    ] : [];
  },
  // The admin data lives in Firebase (lib/admin/firebase.ts); keep its Admin SDK out of the bundle.
  serverExternalPackages: ['firebase-admin'],
  async redirects() {
    return [
      { source: '/products/browse/automation-controls/screen-control-panels', destination: '/products/browse/smart-switches-panels/screen-control-panels', permanent: true },
      { source: '/packages', destination: '/demo', permanent: true },
      { source: '/compare', destination: '/products', permanent: true },
      // The online store is retired: bag and checkout links go to the shop or a demo.
      { source: '/store', destination: '/shop', permanent: true },
      { source: '/store/:path*', destination: '/shop', permanent: true },
      { source: '/bag', destination: '/shop', permanent: true },
      { source: '/build', destination: '/demo', permanent: true },
      { source: '/checkout', destination: '/demo', permanent: true },
      { source: '/solutions', destination: '/about#spaces', permanent: true },
      { source: '/solutions/:slug', destination: '/demo', permanent: true },
      ...OLD_SITE_REDIRECTS,
    ];
  },
};

export default nextConfig;