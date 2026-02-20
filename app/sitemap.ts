import { MetadataRoute } from 'next';

const BASE_URL = 'https://thehappysalad.com';
const locales = ['en', 'pt', 'fr', 'it'];
const defaultLocale = 'en';

// All public pages
const pages = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1.0 },
  { path: '/menu', changeFrequency: 'weekly' as const, priority: 0.9 },
  { path: '/concept', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/contact', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/catering', changeFrequency: 'monthly' as const, priority: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    for (const locale of locales) {
      const url = `${BASE_URL}/${locale}${page.path}`;

      // Build alternates for hreflang
      const languages: Record<string, string> = {};
      for (const alt of locales) {
        languages[alt] = `${BASE_URL}/${alt}${page.path}`;
      }
      // x-default points to the default locale
      languages['x-default'] = `${BASE_URL}/${defaultLocale}${page.path}`;

      entries.push({
        url,
        lastModified: new Date(),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages,
        },
      });
    }
  }

  return entries;
}
