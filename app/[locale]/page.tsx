import { Metadata } from 'next';
import { getHomepageData, getPageSEO, getWeeklyHours } from '@/lib/data';
import { brandedTitle } from '@/lib/seo';
import HeroCarousel from '@/components/home/HeroCarousel';
import TaglineBar from '@/components/home/TaglineBar';
import ConceptTeaser from '@/components/home/ConceptTeaser';
import FeaturedItems from '@/components/home/FeaturedItems';
import WhyUsSection from '@/components/home/WhyUsSection';
import FindUsSection from '@/components/home/FindUsSection';

const BASE_URL = 'https://thehappysalad.com';
const locales = ['en', 'pt', 'fr', 'it'];

// Hardcoded fallbacks
const seoDefaults: Record<string, Record<string, string>> = {
  en: {
    title: 'The Happy Salad | Lifestyle Food Lisbon',
    description: 'Fresh salads, wraps & lifestyle food in Lisbon. Order for dine-in, takeaway or delivery via Uber Eats & Glovo. Crave it, Love it, Guilt-free!',
  },
  pt: {
    title: 'The Happy Salad | Comida Lifestyle em Lisboa',
    description: 'Saladas frescas, wraps e comida lifestyle em Lisboa. Peça para comer no local, takeaway ou entrega via Uber Eats e Glovo.',
  },
  fr: {
    title: 'The Happy Salad | Cuisine Lifestyle à Lisbonne',
    description: 'Salades fraîches, wraps et cuisine lifestyle à Lisbonne. Commandez sur place, à emporter ou en livraison via Uber Eats et Glovo.',
  },
  it: {
    title: 'The Happy Salad | Cibo Lifestyle a Lisbona',
    description: 'Insalate fresche, wraps e cibo lifestyle a Lisbona. Ordina per mangiare sul posto, da asporto o consegna tramite Uber Eats e Glovo.',
  },
};

// ============================================
// Page-specific metadata from database
// ============================================
export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  const locale = params.locale;
  
  // Fetch SEO from database
  const seo = await getPageSEO('home');
  
  // Get locale-specific values, fall back to hardcoded
  const localeTitle = seo?.[`title_${locale}` as keyof typeof seo] as string;
  const localeDesc = seo?.[`description_${locale}` as keyof typeof seo] as string;
  const fallback = seoDefaults[locale] || seoDefaults.en;
  
  const pageTitle = localeTitle || fallback.title;
  const pageDescription = localeDesc || fallback.description;
  const ogImage = seo?.ogImage || `${BASE_URL}/images/og-image.jpg`;

  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = `${BASE_URL}/${loc}`;
  }
  languages['x-default'] = `${BASE_URL}/en`;

  return {
    title: brandedTitle(pageTitle),
    description: pageDescription,
    alternates: {
      canonical: `${BASE_URL}/${locale}`,
      languages,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: `${BASE_URL}/${locale}`,
      images: [
        {
          url: ogImage.startsWith('http') ? ogImage : `${BASE_URL}${ogImage}`,
          width: 1200,
          height: 630,
        },
      ],
    },
  };
}

// ============================================
// JSON-LD Structured Data
// ============================================
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Turn the dine-in hours saved in the admin into schema.org opening hours. */
function buildOpeningHours(weeklyHours: any[]) {
  const openDays = (weeklyHours || []).filter(
    (h) => h.isOpen && h.openTime && h.closeTime && DAY_NAMES[h.dayOfWeek]
  );

  // No hours in the database: fall back to the long-standing default
  if (openDays.length === 0) {
    return [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: [...DAY_NAMES.slice(1), DAY_NAMES[0]],
        opens: '12:00',
        closes: '22:00',
      },
    ];
  }

  // Group days that share the same opening and closing time
  const groups = new Map<string, string[]>();
  for (const h of openDays) {
    const key = `${h.openTime}|${h.closeTime}`;
    groups.set(key, [...(groups.get(key) || []), DAY_NAMES[h.dayOfWeek]]);
  }

  return Array.from(groups.entries()).map(([key, days]) => {
    const [opens, closes] = key.split('|');
    return {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: days,
      opens,
      closes,
    };
  });
}

function StructuredData({
  settings,
  faqs,
  locale,
  weeklyHours,
}: {
  settings: Record<string, string>;
  faqs: any[];
  locale: string;
  weeklyHours: any[];
}) {
  const mapsUrl =
    settings.google_maps_link || settings.googleMapsUrl || 'https://www.google.com/maps/search/?api=1&query=The%20Happy%20Salad&query_place_id=ChIJfet2fj4GfYURsj_EmRHAK6w';

  // Restaurant / LocalBusiness schema
  const restaurantSchema = {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${BASE_URL}/#restaurant`,
    name: 'The Happy Salad',
    description:
      'Fresh salads, wraps and lifestyle food in Lisbon. Eat in or take away at R. São Sebastião da Pedreira 51 C.',
    url: BASE_URL,
    ...(settings.business_phone && { telephone: settings.business_phone }),
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      url: `${BASE_URL}/${locale}/contact`,
    },
    hasMap: mapsUrl,
    image: [`${BASE_URL}/images/og-image.jpg`, `${BASE_URL}/images/visit/entrance-51c.webp`],
    logo: `${BASE_URL}/images/brand/logo-horizontal.png`,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'R. São Sebastião da Pedreira 51 C',
      addressLocality: 'Lisboa',
      postalCode: '1050-208',
      addressCountry: 'PT',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 38.7303,
      longitude: -9.1497,
    },
    // Built from the dine-in hours saved in the admin, so it always matches the page
    openingHoursSpecification: buildOpeningHours(weeklyHours),
    servesCuisine: ['Healthy', 'Salads', 'Wraps', 'Bowls', 'Vegetarian', 'Vegan'],
    priceRange: '€€',
    acceptsReservations: false,
    currenciesAccepted: 'EUR',
    paymentAccepted: 'Cash, Credit Card',
    // No aggregateRating: Google ignores ratings a restaurant declares about
    // itself, and a third-party score (Uber Eats) must not be presented as ours.
    sameAs: [
      settings.social_instagram || '',
      settings.social_facebook || '',
      mapsUrl,
      settings.ubereats_url || '',
      settings.glovo_url || '',
    ].filter(Boolean),
    hasMenu: {
      '@type': 'Menu',
      url: `${BASE_URL}/${locale}/menu`,
      hasMenuSection: [
        {
          '@type': 'MenuSection',
          name: 'Salads',
          url: `${BASE_URL}/${locale}/menu#salads`,
        },
        {
          '@type': 'MenuSection',
          name: 'Wraps',
          url: `${BASE_URL}/${locale}/menu#wraps`,
        },
        {
          '@type': 'MenuSection',
          name: 'Soups',
          url: `${BASE_URL}/${locale}/menu#soups`,
        },
        {
          '@type': 'MenuSection',
          name: 'Drinks',
          url: `${BASE_URL}/${locale}/menu#drinks`,
        },
      ],
    },
  };

  // WebSite schema
  const websiteSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${BASE_URL}/#website`,
    name: 'The Happy Salad',
    url: BASE_URL,
    inLanguage: ['en', 'pt', 'fr', 'it'],
  };

  // BreadcrumbList schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: BASE_URL,
      },
    ],
  };

  // FAQPage schema — dynamically generated from CMS
  const faqLocaleKey = `question_${locale}` as string;
  const faqAnswerKey = `answer_${locale}` as string;

  const faqItems = faqs
    .map((faq: any) => {
      const question = faq[faqLocaleKey] || faq.question_en;
      const answer = faq[faqAnswerKey] || faq.answer_en;
      if (!question || !answer) return null;
      return {
        '@type': 'Question',
        name: question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: answer,
        },
      };
    })
    .filter(Boolean);

  const faqSchema =
    faqItems.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqItems,
        }
      : null;

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(restaurantSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
    </>
  );
}

// ============================================
// Page Component
// ============================================
export default async function HomePage({
  params,
}: {
  params: { locale: string };
}) {
  const [data, weeklyHours] = await Promise.all([
    getHomepageData(),
    getWeeklyHours('dine_in'),
  ]);

  // Get the first hero slide's image for preloading
  const heroImage =
    data.heroSlides?.[0]?.backgroundImage || '/images/homepage/hero/banner-bg.webp';

  return (
    <>
      {/* Preload hero image for faster LCP */}
      <link
        rel="preload"
        href={heroImage}
        as="image"
        type="image/webp"
      />

      {/* Structured Data for SEO & AI */}
      <StructuredData
        settings={data.settings || {}}
        faqs={data.faqs || []}
        locale={params.locale}
        weeklyHours={weeklyHours}
      />

      {/* Hero Carousel - Full screen with brand colors */}
      <HeroCarousel initialSlides={data.heroSlides} />

      {/* Tagline Bar - Colorful on light green background */}
      <TaglineBar initialData={data.tagline} />

      {/* Concept Teaser - Image grid + text */}
      <ConceptTeaser initialData={data.conceptTeaser} />

      {/* Featured Items - Horizontal carousel */}
      <FeaturedItems initialItems={data.featuredItems} />

      {/* Why Us - 4 USPs on dark background */}
      <WhyUsSection initialFeatures={data.whyUsFeatures} />

      {/* Find Us - Google Maps + contact info, with a small Uber Eats card
          underneath (replaces the old full-width delivery section) */}
      <FindUsSection
        initialSettings={data.settings}
        initialHours={data.hoursData}
        showDelivery={(data.deliveryContent as any)?.active !== false}
      />
    </>
  );
}
