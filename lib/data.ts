import prisma from './db';
import { processHoursData, getDefaultHoursResponse, type HoursResponse } from './hours-utils';

// ============================================
// SHARED HELPERS
// ============================================

/** Convert settings rows to a key-value map */
function settingsToMap(settings: { key: string; value: string }[]): Record<string, string> {
  return settings.reduce((acc, s) => {
    acc[s.key] = s.value;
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

// ============================================
// CONTACT PAGE — ALL DATA
// ============================================

/** Fetch everything the contact page needs */
export async function getContactPageData() {
  const [settings, hoursData, faqs] = await Promise.all([
    getPublicSettings(),
    getProcessedHours(),
    getFAQs(),
  ]);
  return { settings, hoursData, faqs };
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
