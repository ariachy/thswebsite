import prisma from './db';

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

/** Business hours rows */
export async function getBusinessHours() {
  try {
    const [hours, holidays] = await Promise.all([
      prisma.businessHours.findMany({ orderBy: [{ service: 'asc' }, { dayOfWeek: 'asc' }] }),
      prisma.holidayHours.findMany(),
    ]);
    return { hours, holidays };
  } catch {
    return { hours: [], holidays: [] };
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
    getBusinessHours(),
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
    getBusinessHours(),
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
    getBusinessHours(),
  ]);
  return { settings, hoursData };
}
