import type { MetadataRoute } from 'next';
import { FAMILIES, familyHref } from '../lib/products';
import { PRODUCT_DIRECTORY, directoryCategoryHref, directoryProductImage, directoryProducts, directorySubcategoryHref } from '../lib/product-directory';
import { abs } from '../lib/seo';
import { LEGAL_DOCS } from '../lib/legal';

// Every indexable page: the main pages, the product directory and each product family.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  const page = (path: string, priority: number, changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'weekly', images?: string[]) =>
    ({ url: abs(path), lastModified, changeFrequency, priority, ...(images?.length ? { images: images.map(abs) } : {}) });
  return [
    page('/', 1, 'daily', ['/og.png']),
    page('/products', 0.9),
    page('/shop', 0.9),
    page('/demo', 0.9, 'monthly'),
    page('/about', 0.8, 'monthly'),
    page('/advantage', 0.8, 'monthly'),
    page('/app', 0.8, 'monthly'),
    page('/partners', 0.8, 'monthly'),
    page('/support', 0.7, 'monthly'),
    page('/testimonials', 0.7, 'monthly'),
    page('/experience', 0.6, 'monthly'),
    page('/simulation', 0.6, 'monthly'),
    ...PRODUCT_DIRECTORY.flatMap(c => [
      page(directoryCategoryHref(c), 0.85, 'weekly', directoryProducts(c).slice(0, 10).map(directoryProductImage)),
      ...c.subcategories.map(s => page(directorySubcategoryHref(c, s), 0.8, 'weekly', s.products.slice(0, 10).map(directoryProductImage))),
    ]),
    ...LEGAL_DOCS.map(d => page(d.path, 0.3, 'yearly')),
    ...FAMILIES.map(p => page(familyHref(p), 0.75, 'weekly', [p.image, ...(p.gallery ?? [])].filter(Boolean).slice(0, 10))),
  ];
}
