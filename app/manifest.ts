import type { MetadataRoute } from 'next';
import { HOME_DESCRIPTION, SITE_NAME } from '../lib/seo';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Heseos | Smart Home Automation',
    short_name: SITE_NAME,
    description: HOME_DESCRIPTION,
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#000000',
    icons: [
      { src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' },
      { src: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  };
}
