// ============================================
// FILE: lib/seo.ts
// SEO utility - auto OG image fallback system
// ============================================
// 
// HOW THE AUTO-IMAGE FALLBACK WORKS:
// 
// When generating metadata for any page, the system checks in order:
// 1. Does this page have a custom OG image set in admin? → Use it
// 2. Does the page have content with an image (hero, featured)? → Use it
// 3. Is there a global default OG image in settings? → Use it
// 4. Fall back to the horizontal logo
//
// You set ONE default image in Settings > General and forget about it.
// ============================================

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Fallback logo path
const LOGO_FALLBACK = '/images/brand/Horizontal_Logo_Dark_Blue_Transparent.png';

// Page-specific content image paths (auto-detected from page content)
// These get checked if no custom OG image is set
const pageContentImages: Record<string, string[]> = {
  home: ['/images/hero/hero-main.jpg', '/images/brand/og-default.jpg'],
  menu: ['/images/menu/featured-bowl.jpg', '/images/menu/menu-overview.jpg'],
  concept: ['/images/concept/restaurant.jpg', '/images/concept/team.jpg'],
  catering: ['/images/catering/setup.jpg', '/images/catering/event.jpg'],
  blog: [], // Blog uses each post's featured image
  contact: ['/images/contact/storefront.jpg'],
};

export interface PageMeta {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  canonical?: string;
}

/**
 * Get complete page metadata with auto-fallback for OG image
 * 
 * @param pageSlug - The page identifier (home, menu, concept, etc.)
 * @param locale - The language code (en, pt, fr, it)
 * @param overrides - Optional overrides (e.g., blog post title)
 */
export async function getPageMeta(
  pageSlug: string,
  locale: string = 'en',
  overrides?: Partial<PageMeta>
): Promise<PageMeta> {
  const langSuffix = `_${locale}` as '_en' | '_pt' | '_fr' | '_it';

  // 1. Get page SEO from database
  let pageSeo: any = null;
  try {
    pageSeo = await prisma.pageSEO.findUnique({
      where: { pageSlug },
    });
  } catch {}

  // 2. Get global settings
  let globalOgImage = '';
  let siteName = 'The Happy Salad';
  try {
    const settings = await prisma.setting.findMany({
      where: {
        key: { in: ['default_og_image', 'business_name'] },
      },
    });
    settings.forEach(s => {
      try {
        const val = JSON.parse(s.value);
        if (s.key === 'default_og_image') globalOgImage = val;
        if (s.key === 'business_name') siteName = val;
      } catch {}
    });
  } catch {}

  // 3. Resolve title
  const title = overrides?.title
    || (pageSeo && pageSeo[`title${langSuffix}`])
    || (pageSeo && pageSeo.title_en)
    || `${siteName}`;

  // 4. Resolve description
  const description = overrides?.description
    || (pageSeo && pageSeo[`description${langSuffix}`])
    || (pageSeo && pageSeo.description_en)
    || '';

  // 5. Resolve OG title (falls back to regular title)
  const ogTitle = overrides?.ogTitle
    || (pageSeo && pageSeo[`ogTitle${langSuffix}`])
    || title;

  // 6. Resolve OG description (falls back to regular description)
  const ogDescription = overrides?.ogDescription
    || (pageSeo && pageSeo[`ogDescription${langSuffix}`])
    || description;

  // 7. Resolve OG image with fallback chain
  const ogImage = resolveOgImage(
    overrides?.ogImage,        // Override (e.g., blog post image)
    pageSeo?.ogImage,          // Page-specific custom image
    pageSlug,                  // For content image lookup
    globalOgImage,             // Global default from settings
  );

  return {
    title,
    description,
    ogTitle,
    ogDescription,
    ogImage,
    canonical: overrides?.canonical,
  };
}

/**
 * OG Image fallback chain:
 * 1. Override (blog post featured image, etc.)
 * 2. Page-specific custom image (set in admin SEO settings)
 * 3. Page content image (auto-detected from page content)
 * 4. Global default OG image (set in admin General settings)
 * 5. Logo fallback
 */
function resolveOgImage(
  override?: string,
  pageCustomImage?: string,
  pageSlug?: string,
  globalDefault?: string,
): string {
  // 1. Override
  if (override) return override;

  // 2. Page-specific custom
  if (pageCustomImage) return pageCustomImage;

  // 3. Page content image (first available)
  if (pageSlug && pageContentImages[pageSlug]) {
    const candidates = pageContentImages[pageSlug];
    // In a real implementation, you'd check if these files exist
    // For now, return the first candidate if available
    if (candidates.length > 0) return candidates[0];
  }

  // 4. Global default
  if (globalDefault) return globalDefault;

  // 5. Logo fallback
  return LOGO_FALLBACK;
}

/**
 * Generate Next.js Metadata object for a page
 * Use in your page.tsx files like:
 * 
 * export async function generateMetadata({ params }) {
 *   return generateNextMetadata(params.locale, 'home');
 * }
 */
export async function generateNextMetadata(locale: string, pageSlug: string, overrides?: Partial<PageMeta>) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';
  const meta = await getPageMeta(pageSlug, locale, overrides);

  return {
    title: meta.title,
    description: meta.description,
    alternates: {
      canonical: meta.canonical || `${siteUrl}/${locale === 'en' ? '' : locale}`,
      languages: {
        en: `${siteUrl}/en`,
        pt: `${siteUrl}/pt`,
      },
    },
    openGraph: {
      title: meta.ogTitle,
      description: meta.ogDescription,
      url: `${siteUrl}/${locale}/${pageSlug === 'home' ? '' : pageSlug}`,
      siteName: 'The Happy Salad',
      images: [
        {
          url: meta.ogImage.startsWith('http') ? meta.ogImage : `${siteUrl}${meta.ogImage}`,
          width: 1200,
          height: 630,
          alt: meta.ogTitle,
        },
      ],
      locale: locale === 'pt' ? 'pt_PT' : locale === 'fr' ? 'fr_FR' : locale === 'it' ? 'it_IT' : 'en_US',
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: meta.ogTitle,
      description: meta.ogDescription,
      images: [meta.ogImage.startsWith('http') ? meta.ogImage : `${siteUrl}${meta.ogImage}`],
    },
    robots: pageSlug === 'blog' ? 'index, follow' : undefined,
  };
}

// ============================================
// Title helper
// The [locale] layout appends " | The Happy Salad" to every page title.
// Titles saved in the admin usually contain the brand already, which
// produced "... | The Happy Salad | The Happy Salad". Use this for the
// `title` field so the brand appears exactly once.
// ============================================
export function brandedTitle(title: string): string | { absolute: string } {
  return /the happy salad/i.test(title) ? { absolute: title } : title;
}

// ============================================
// Share preview helper
// A page that sets its own `openGraph` replaces the layout's block, picture
// included, and would inherit the homepage's Twitter title. Spread this into
// the page metadata so every page has its own title, text and a picture when
// it is shared on WhatsApp or social networks.
// ============================================
export function socialMeta(opts: { title: string; description: string; url: string; image?: string | null }) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';
  const src = opts.image || '/images/og-image.jpg';
  const image = src.startsWith('http') ? src : `${base}${src}`;
  return {
    openGraph: {
      title: opts.title,
      description: opts.description,
      url: opts.url,
      siteName: 'The Happy Salad',
      type: 'website' as const,
      images: [{ url: image, width: 1200, height: 630, alt: opts.title }],
    },
    twitter: {
      card: 'summary_large_image' as const,
      title: opts.title,
      description: opts.description,
      images: [image],
    },
  };
}
