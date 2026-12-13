import { MetadataRoute } from 'next';
import prisma from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

const BASE_URL = 'https://thehappysalad.com';
const locales = ['en', 'pt', 'fr', 'it'];
const defaultLocale = 'en';

// Static pages with their SEO settings
const staticPages = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1.0 },
  { path: '/menu', changeFrequency: 'weekly' as const, priority: 0.9 },
  { path: '/blog', changeFrequency: 'daily' as const, priority: 0.8 },
  { path: '/concept', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/contact', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/catering', changeFrequency: 'monthly' as const, priority: 0.7 },
  { path: '/join-us', changeFrequency: 'monthly' as const, priority: 0.5 },
];

// Standalone pages (not locale-based)
const standAlonePages = [
  { url: `${BASE_URL}/thehappylinks`, changeFrequency: 'weekly' as const, priority: 0.6 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];

  // ========================================
  // 1. Static pages (all locales)
  // ========================================
  for (const page of staticPages) {
    for (const locale of locales) {
      const url = `${BASE_URL}/${locale}${page.path}`;

      // Build hreflang alternates
      const languages: Record<string, string> = {};
      for (const alt of locales) {
        languages[alt] = `${BASE_URL}/${alt}${page.path}`;
      }
      languages['x-default'] = `${BASE_URL}/${defaultLocale}${page.path}`;

      entries.push({
        url,
        lastModified: new Date(),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: { languages },
      });
    }
  }

  // ========================================
  // 2. Blog posts (dynamic, all locales)
  // ========================================
  try {
    const posts = await prisma.blogPost.findMany({
      where: {
        published: true,
        publishedAt: { not: null },
      },
      select: {
        slug: true,
        updatedAt: true,
        publishedAt: true,
      },
      orderBy: { publishedAt: 'desc' },
    });

    for (const post of posts) {
      for (const locale of locales) {
        const url = `${BASE_URL}/${locale}/blog/${post.slug}`;

        const languages: Record<string, string> = {};
        for (const alt of locales) {
          languages[alt] = `${BASE_URL}/${alt}/blog/${post.slug}`;
        }
        languages['x-default'] = `${BASE_URL}/${defaultLocale}/blog/${post.slug}`;

        entries.push({
          url,
          lastModified: post.updatedAt || post.publishedAt || new Date(),
          changeFrequency: 'weekly' as const,
          priority: 0.7,
          alternates: { languages },
        });
      }
    }
  } catch (error) {
    // If database query fails, continue with static pages only
    console.error('Sitemap: Failed to fetch blog posts:', error);
  }

  // ========================================
  // 3. Standalone pages (no locale prefix)
  // ========================================
  for (const page of standAlonePages) {
    entries.push({
      url: page.url,
      lastModified: new Date(),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    });
  }

  return entries;
}
