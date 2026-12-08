import { Metadata } from 'next';
import { brandedTitle, socialMeta } from '@/lib/seo';
import { getConceptPageData, getPageSEO } from '@/lib/data';
import ConceptPageClient from '@/components/concept/ConceptPageClient';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';

const seoDefaults: Record<string, Record<string, string>> = {
  en: { title: 'Our Concept | The Happy Salad', description: 'Discover our philosophy of fresh, sustainable lifestyle food in the heart of Lisbon.' },
  pt: { title: 'O Nosso Conceito | The Happy Salad', description: 'Descubra a nossa filosofia de comida lifestyle fresca e sustentável no coração de Lisboa.' },
  fr: { title: 'Notre Concept | The Happy Salad', description: 'Découvrez notre philosophie de cuisine lifestyle fraîche et durable au cœur de Lisbonne.' },
  it: { title: 'Il Nostro Concetto | The Happy Salad', description: 'Scopri la nostra filosofia di cibo lifestyle fresco e sostenibile nel cuore di Lisbona.' },
};

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = params.locale || 'en';
  const seo = await getPageSEO('concept');
  const localeTitle = seo?.[`title_${locale}` as keyof typeof seo] as string;
  const localeDesc = seo?.[`description_${locale}` as keyof typeof seo] as string;
  const fallback = seoDefaults[locale] || seoDefaults.en;

  const pageTitle = localeTitle || fallback.title;
  const pageDescription = localeDesc || fallback.description;

  return {
    title: brandedTitle(pageTitle),
    description: pageDescription,
    alternates: {
      canonical: `${BASE_URL}/${locale}/concept`,
      languages: { en: `${BASE_URL}/en/concept`, pt: `${BASE_URL}/pt/concept`, fr: `${BASE_URL}/fr/concept`, it: `${BASE_URL}/it/concept`, 'x-default': `${BASE_URL}/en/concept` },
    },
    ...socialMeta({
      title: pageTitle,
      description: pageDescription,
      url: `${BASE_URL}/${locale}/concept`,
      image: seo?.ogImage,
    }),
  };
}

export default async function ConceptPage() {
  const { hero, story, carbon, valuesHeader, values } = await getConceptPageData();

  return (
    <ConceptPageClient
      initialHero={hero}
      initialStory={story}
      initialCarbon={carbon}
      initialValuesHeader={valuesHeader}
      initialValues={values}
    />
  );
}
