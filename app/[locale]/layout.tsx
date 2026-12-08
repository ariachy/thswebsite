import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales } from '@/i18n/config';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/shared/CookieConsent';
import TrackingScripts from '@/components/shared/TrackingScripts';
import { getLayoutData, getPageSEO } from '@/lib/data';

const BASE_URL = 'https://thehappysalad.com';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

// Hardcoded fallbacks (used if DB has no data)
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

export async function generateMetadata({ params }: { params: { locale: string } }) {
  const locale = params.locale;
  const t = await getTranslations({ locale, namespace: 'common' });

  // Fetch SEO from database for homepage (layout default)
  const seo = await getPageSEO('home');
  
  // Get locale-specific values from DB, fall back to hardcoded defaults
  const localeTitle = seo?.[`title_${locale}` as keyof typeof seo] as string;
  const localeDesc = seo?.[`description_${locale}` as keyof typeof seo] as string;
  const fallback = seoDefaults[locale] || seoDefaults.en;
  
  const pageTitle = localeTitle || fallback.title;
  const pageDescription = localeDesc || fallback.description;
  const ogImage = seo?.ogImage || `${BASE_URL}/images/og-image.jpg`;

  // Build hreflang alternates
  const languages: Record<string, string> = {};
  for (const loc of locales) {
    languages[loc] = `${BASE_URL}/${loc}`;
  }
  languages['x-default'] = `${BASE_URL}/en`;

  return {
    title: {
      default: pageTitle,
      template: '%s | The Happy Salad',
    },
    description: pageDescription,
    keywords: ['salad', 'lifestyle food', 'lisbon', 'restaurant', 'dine-in', 'takeaway', 'fresh', 'wraps', 'bowls', 'vegan'],
    alternates: {
      canonical: `${BASE_URL}/${locale}`,
      languages,
    },
    openGraph: {
      title: pageTitle,
      description: pageDescription,
      url: `${BASE_URL}/${locale}`,
      siteName: 'The Happy Salad',
      locale,
      type: 'website',
      images: [
        {
          url: ogImage.startsWith('http') ? ogImage : `${BASE_URL}${ogImage}`,
          width: 1200,
          height: 630,
          alt: 'The Happy Salad - Lifestyle Food in Lisbon',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: pageDescription,
      images: [ogImage.startsWith('http') ? ogImage : `${BASE_URL}${ogImage}`],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!locales.includes(locale as any)) {
    notFound();
  }

  const [messages, layoutData] = await Promise.all([
    getMessages(),
    getLayoutData(),
  ]);

  return (
    <NextIntlClientProvider messages={messages} timeZone="Europe/Lisbon">
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-16 md:pt-20">{children}</main>
        <Footer
          initialSettings={layoutData.settings}
          initialHours={layoutData.hoursData}
        />
      </div>
      <CookieConsent />
      <TrackingScripts />
    </NextIntlClientProvider>
  );
}
