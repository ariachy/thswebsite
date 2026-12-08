import type { Metadata } from 'next';
import { socialMeta } from '@/lib/seo';

// The privacy page itself is a client component and cannot declare its own
// title, so without this file it presented itself as the homepage (same title
// and canonical address).

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';

const copy: Record<string, { title: string; description: string }> = {
  en: { title: 'Privacy Policy', description: 'How The Happy Salad collects, uses and protects your personal data, and the cookies this website uses.' },
  pt: { title: 'Política de Privacidade', description: 'Como o The Happy Salad recolhe, utiliza e protege os seus dados pessoais, e os cookies usados neste site.' },
  fr: { title: 'Politique de Confidentialité', description: 'Comment The Happy Salad collecte, utilise et protège vos données personnelles, et les cookies utilisés sur ce site.' },
  it: { title: 'Informativa sulla Privacy', description: 'Come The Happy Salad raccoglie, utilizza e protegge i tuoi dati personali, e i cookie usati su questo sito.' },
};

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const locale = params.locale || 'en';
  const page = copy[locale] || copy.en;
  const url = `${BASE_URL}/${locale}/privacy`;

  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: url,
      languages: {
        en: `${BASE_URL}/en/privacy`,
        pt: `${BASE_URL}/pt/privacy`,
        fr: `${BASE_URL}/fr/privacy`,
        it: `${BASE_URL}/it/privacy`,
        'x-default': `${BASE_URL}/en/privacy`,
      },
    },
    ...socialMeta({ title: `${page.title} | The Happy Salad`, description: page.description, url }),
  };
}

export default function PrivacyLayout({ children }: { children: React.ReactNode }) {
  return children;
}
