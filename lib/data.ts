import prisma from './db';
import { processHoursData, getDefaultHoursResponse, type HoursResponse } from './hours-utils';

// ============================================
// SHARED HELPERS
// ============================================

/** Convert settings rows to a key-value map (parse JSON-encoded values) */
function settingsToMap(settings: { key: string; value: string }[]): Record<string, string> {
  return settings.reduce((acc, s) => {
    try { acc[s.key] = JSON.parse(s.value); } catch { acc[s.key] = s.value; }
    return acc;
  }, {} as Record<string, string>);
}

// ============================================
// HOMEPAGE DATA
// ============================================

/** Hero carousel slides */
export async function getHeroSlides() {
  try {
    return await prisma.heroSlide.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });
  } catch {
    return [];
  }
}

/** Tagline bar (from pageSection model) */
export async function getTagline() {
  try {
    return await prisma.pageSection.findFirst({
      where: { page: 'home', section: 'tagline' },
    });
  } catch {
    return null;
  }
}

/** Concept teaser section */
export async function getConceptTeaser() {
  try {
    return await prisma.pageSection.findFirst({
      where: { page: 'homepage', section: 'concept_teaser' },
    });
  } catch {
    return null;
  }
}

/** Featured menu items */
export async function getFeaturedItems() {
  try {
    return await prisma.menuItem.findMany({
      where: { featured: true, available: true },
      include: {
        category: true,
        dietaryTags: { where: { active: true } },
        allergens: { where: { active: true } },
      },
      orderBy: { order: 'asc' },
      take: 8,
    });
  } catch {
    return [];
  }
}

/** Feature cards by section (whyus, catering_features, concept_values, delivery) */
export async function getFeatureCards(section: string) {
  try {
    return await prisma.featureCard.findMany({
      where: { section, active: true },
      orderBy: { order: 'asc' },
    });
  } catch {
    return [];
  }
}

/** Public settings (for Footer, FindUs, Delivery, etc.) */
export async function getPublicSettings() {
  try {
    const settings = await prisma.setting.findMany();
    return settingsToMap(settings);
  } catch {
    return {} as Record<string, string>;
  }
}

/**
 * Business hours — processed into the same format as /api/hours
 * so components receive consistent data whether from SSR or client fetch.
 */
export async function getProcessedHours(): Promise<HoursResponse> {
  try {
    // Get today's date in Lisbon timezone for holiday lookup
    const now = new Date();
    const lisbonTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Lisbon' }));
    const todayStr = lisbonTime.toISOString().split('T')[0];

    // Fetch closing warning threshold
    let closingWarningHours = 2;
    try {
      const setting = await prisma.setting.findUnique({
        where: { key: 'hours_closing_warning_hours' },
      });
      if (setting?.value) {
        const parsed = parseFloat(setting.value);
        if (!isNaN(parsed) && parsed > 0) {
          closingWarningHours = parsed;
        }
      }
    } catch {
      // Use default
    }

    const [hours, holidays] = await Promise.all([
      prisma.businessHours.findMany(),
      prisma.holidayHours.findMany({ where: { date: todayStr } }),
    ]);

    return processHoursData(hours, holidays, closingWarningHours);
  } catch {
    return getDefaultHoursResponse();
  }
}

/** Raw weekly opening hours for one service (used for structured data) */
export async function getWeeklyHours(service: 'dine_in' | 'delivery' = 'dine_in') {
  try {
    return await prisma.businessHours.findMany({
      where: { service },
      orderBy: { dayOfWeek: 'asc' },
    });
  } catch {
    return [];
  }
}

/** Page section by page+section key */
export async function getPageSection(page: string, section: string) {
  try {
    return await prisma.pageSection.findFirst({
      where: { page, section },
    });
  } catch {
    return null;
  }
}

/** Delivery section data */
export async function getDeliverySection() {
  try {
    return await prisma.pageSection.findFirst({
      where: { page: 'homepage', section: 'delivery' },
    });
  } catch {
    return null;
  }
}

// ============================================
// CONTACT PAGE DATA
// ============================================

/** FAQs for contact page */
export async function getFAQs() {
  try {
    return await prisma.fAQ.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });
  } catch {
    return [];
  }
}

// ============================================
// CONCEPT PAGE DATA
// ============================================

/** All concept page sections in one call */
export async function getConceptPageData() {
  try {
    const [hero, story, carbon, valuesHeader, values] = await Promise.all([
      prisma.pageSection.findFirst({ where: { page: 'concept', section: 'hero' } }),
      prisma.pageSection.findFirst({ where: { page: 'concept', section: 'story' } }),
      prisma.pageSection.findFirst({ where: { page: 'concept', section: 'carbon' } }),
      prisma.pageSection.findFirst({ where: { page: 'concept', section: 'values_header' } }),
      prisma.featureCard.findMany({
        where: { section: 'concept_values', active: true },
        orderBy: { order: 'asc' },
      }),
    ]);
    return { hero, story, carbon, valuesHeader, values };
  } catch {
    return { hero: null, story: null, carbon: null, valuesHeader: null, values: [] };
  }
}

// ============================================
// CATERING PAGE DATA
// ============================================

/** All catering page data in one call */
export async function getCateringPageData() {
  try {
    const [hero, description, features] = await Promise.all([
      prisma.pageSection.findFirst({ where: { page: 'catering', section: 'hero' } }),
      prisma.pageSection.findFirst({ where: { page: 'catering', section: 'description' } }),
      prisma.featureCard.findMany({
        where: { section: 'catering_features', active: true },
        orderBy: { order: 'asc' },
      }),
    ]);
    return { hero, description, features };
  } catch {
    return { hero: null, description: null, features: [] };
  }
}

/** Salads a group can order: the menu's available salads, without Make Your Own, in menu order. */
export async function getCateringSaladItems() {
  try {
    return await prisma.menuItem.findMany({
      where: { available: true, category: { slug: 'salads' }, slug: { notIn: ['make-your-own-salad'] } },
      orderBy: { order: 'asc' },
      select: { slug: true, name_en: true, name_pt: true, image: true, price: true },
    });
  } catch {
    return [];
  }
}

// ============================================
// CONTACT PAGE — ALL DATA
// ============================================

/** Fetch everything the contact page needs */
export async function getContactPageData() {
  try {
    const [hero, settings, hoursData, faqs] = await Promise.all([
      prisma.pageSection.findFirst({ where: { page: 'contact', section: 'hero' } }),
      getPublicSettings(),
      getProcessedHours(),
      getFAQs(),
    ]);
    return { hero, settings, hoursData, faqs };
  } catch {
    return { hero: null, settings: {} as Record<string, string>, hoursData: getDefaultHoursResponse(), faqs: [] };
  }
}

// ============================================
// HOMEPAGE — ALL DATA IN ONE CALL
// ============================================

/** Fetch everything the homepage needs in parallel */
export async function getHomepageData() {
  const [
    heroSlides,
    tagline,
    conceptTeaser,
    featuredItems,
    whyUsFeatures,
    deliveryContent,
    deliveryFeatures,
    settings,
    hoursData,
    faqs,
  ] = await Promise.all([
    getHeroSlides(),
    getTagline(),
    getConceptTeaser(),
    getFeaturedItems(),
    getFeatureCards('whyus'),
    getDeliverySection(),
    getFeatureCards('delivery'),
    getPublicSettings(),
    getProcessedHours(),
    getFAQs(),
  ]);

  return {
    heroSlides,
    tagline,
    conceptTeaser,
    featuredItems,
    whyUsFeatures,
    deliveryContent,
    deliveryFeatures,
    settings,
    hoursData,
    faqs,
  };
}

// ============================================
// AD LANDING PAGE (/visita and /en/visit)
// ============================================

/** Shown when no dishes have been picked in the admin panel */
const DEFAULT_TOP_SELLER_SLUGS = [
  'make-your-own-salad',
  'kalius-caesar',
  'kalius-caesar-wrap',
  'make-your-own-wrap',
];

/** Up to four dishes for the landing page, in the order chosen in the admin panel */
export async function getVisitTopSellers(ids: string[]) {
  try {
    if (ids.length > 0) {
      const found = await prisma.menuItem.findMany({
        where: { id: { in: ids }, available: true },
      });
      const picked = ids
        .map((id) => found.find((item) => item.id === id))
        .filter((item): item is (typeof found)[number] => Boolean(item));
      if (picked.length > 0) return picked.slice(0, 4);
    }

    const defaults = await prisma.menuItem.findMany({
      where: { slug: { in: DEFAULT_TOP_SELLER_SLUGS }, available: true },
    });
    const ordered = DEFAULT_TOP_SELLER_SLUGS
      .map((slug) => defaults.find((item) => item.slug === slug))
      .filter((item): item is (typeof defaults)[number] => Boolean(item));
    if (ordered.length > 0) return ordered;

    return await prisma.menuItem.findMany({
      where: { featured: true, available: true },
      orderBy: { order: 'asc' },
      take: 4,
    });
  } catch {
    return [];
  }
}

/** Everything the ad landing page needs */
export async function getVisitPageData() {
  const [settings, hoursData, heroSlides, tagline] = await Promise.all([
    getPublicSettings(),
    getProcessedHours(),
    getHeroSlides(),
    getTagline(),
  ]);

  const rawIds: unknown = (settings as Record<string, unknown>).visit_top_seller_ids;
  const ids = Array.isArray(rawIds)
    ? rawIds.filter((id): id is string => typeof id === 'string')
    : [];
  const topSellers = await getVisitTopSellers(ids);

  return {
    settings,
    hoursData,
    heroImage: heroSlides[0]?.backgroundImage || '',
    tagline,
    topSellers,
  };
}

// ============================================
// LAYOUT — FOOTER DATA
// ============================================

/** Settings + hours for Footer (used in layout) */
export async function getLayoutData() {
  const [settings, hoursData] = await Promise.all([
    getPublicSettings(),
    getProcessedHours(),
  ]);
  return { settings, hoursData };
}

// ============================================
// SEO DATA
// ============================================

/** Fetch SEO data for a specific page */
export async function getPageSEO(pageSlug: string) {
  try {
    const seo = await prisma.pageSEO.findUnique({
      where: { pageSlug },
    });
    return seo;
  } catch {
    return null;
  }
}
