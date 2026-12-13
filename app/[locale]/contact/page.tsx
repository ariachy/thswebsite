import { Metadata } from 'next';
import { brandedTitle, socialMeta } from '@/lib/seo';
import { getContactPageData, getPageSEO } from '@/lib/data';
import ContactPageClient from '@/components/contact/ContactPageClient';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';

const seoDefaults: Record<string, Record<string, string>> = {
  en: { title: 'Contact Us | The Happy Salad', description: 'Get in touch with The Happy Salad in Lisbon. Find our location, hours, and send us a message.' },
  pt: { title: 'Contacte-nos | The Happy Salad', description: 'Entre em contacto com The Happy Salad em Lisboa. Encontre a nossa localização, horário e envie-nos uma mensagem.' },
  fr: { title: 'Contactez-nous | The Happy Salad', description: 'Contactez The Happy Salad à Lisbonne. Trouvez notre emplacement, nos horaires et envoyez-nous un message.' },
  it: { title: 'Contattaci | The Happy Salad', description: 'Contatta The Happy Salad a Lisbona. Trova la nostra posizione, gli orari e inviaci un messaggio.' },
};

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = params.locale || 'en';
  const seo = await getPageSEO('contact');
  const localeTitle = seo?.[`title_${locale}` as keyof typeof seo] as string;
  const localeDesc = seo?.[`description_${locale}` as keyof typeof seo] as string;
  const fallback = seoDefaults[locale] || seoDefaults.en;

  const pageTitle = localeTitle || fallback.title;
  const pageDescription = localeDesc || fallback.description;

  return {
    title: brandedTitle(pageTitle),
    description: pageDescription,
    alternates: {
      canonical: `${BASE_URL}/${locale}/contact`,
      languages: { en: `${BASE_URL}/en/contact`, pt: `${BASE_URL}/pt/contact`, fr: `${BASE_URL}/fr/contact`, it: `${BASE_URL}/it/contact`, 'x-default': `${BASE_URL}/en/contact` },
    },
    ...socialMeta({
      title: pageTitle,
      description: pageDescription,
      url: `${BASE_URL}/${locale}/contact`,
      image: seo?.ogImage,
    }),
  };
}

export default async function ContactPage({ params }: { params: { locale: string } }) {
  const locale = params.locale || 'en';
  const { hero, settings, hoursData, faqs } = await getContactPageData();

  // FAQ markup for search engines and AI assistants: the same questions and
  // answers that are shown at the bottom of this page.
  const faqItems = (faqs || [])
    .map((faq: any) => {
      const question = faq[`question_${locale}`] || faq.question_en;
      const answer = faq[`answer_${locale}`] || faq.answer_en;
      if (!question || !answer) return null;
      return {
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      };
    })
    .filter(Boolean);

  const faqSchema =
    faqItems.length > 0
      ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqItems }
      : null;

  return (
    <>
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
        />
      )}
      <ContactPageClient
        initialHero={hero}
        initialSettings={settings}
        initialHours={hoursData}
        initialFaqs={faqs}
      />
    </>
  );
}
