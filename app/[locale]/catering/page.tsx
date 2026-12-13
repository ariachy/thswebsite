import { Metadata } from 'next';
import { brandedTitle, socialMeta } from '@/lib/seo';
import { getCateringPageData, getCateringSaladItems, getPageSEO, getPublicSettings } from '@/lib/data';
import { offerFromSettings, toCateringSalads } from '@/lib/catering-offer';
import CateringPageClient from '@/components/catering/CateringPageClient';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';

// Prices and the offer are edited in the admin: always read them fresh
export const dynamic = 'force-dynamic';

const seoDefaults: Record<string, Record<string, string>> = {
  en: { title: 'Catering | The Happy Salad', description: 'Fresh and healthy catering for your events in Lisbon. Salads, wraps, and more for any occasion.' },
  pt: { title: 'Catering | The Happy Salad', description: 'Catering fresco e saudável para os seus eventos em Lisboa. Saladas, wraps e muito mais.' },
  fr: { title: 'Traiteur | The Happy Salad', description: 'Traiteur frais et sain pour vos événements à Lisbonne. Salades, wraps et plus encore.' },
  it: { title: 'Catering | The Happy Salad', description: 'Catering fresco e salutare per i tuoi eventi a Lisbona. Insalate, wraps e molto altro.' },
};

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = params.locale || 'en';
  const seo = await getPageSEO('catering');
  const localeTitle = seo?.[`title_${locale}` as keyof typeof seo] as string;
  const localeDesc = seo?.[`description_${locale}` as keyof typeof seo] as string;
  const fallback = seoDefaults[locale] || seoDefaults.en;

  const pageTitle = localeTitle || fallback.title;
  const pageDescription = localeDesc || fallback.description;

  return {
    title: brandedTitle(pageTitle),
    description: pageDescription,
    alternates: {
      canonical: `${BASE_URL}/${locale}/catering`,
      languages: { en: `${BASE_URL}/en/catering`, pt: `${BASE_URL}/pt/catering`, fr: `${BASE_URL}/fr/catering`, it: `${BASE_URL}/it/catering`, 'x-default': `${BASE_URL}/en/catering` },
    },
    ...socialMeta({
      title: pageTitle,
      description: pageDescription,
      url: `${BASE_URL}/${locale}/catering`,
      image: seo?.ogImage,
    }),
  };
}

export default async function CateringPage() {
  const [{ hero, description, features }, settings, saladItems] = await Promise.all([
    getCateringPageData(),
    getPublicSettings(),
    getCateringSaladItems(),
  ]);
  const offer = offerFromSettings(settings);
  const salads = toCateringSalads(offer, saladItems);

  return (
    <CateringPageClient
      initialHero={hero}
      initialDescription={description}
      initialFeatures={features}
      offer={offer.active ? offer : null}
      salads={salads}
    />
  );
}
