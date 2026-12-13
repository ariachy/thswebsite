// ============================================
// FILE: app/[locale]/join-us/page.tsx
// "Join us": open job application with an optional CV.
// Applications land in the admin panel (Job applications) and by email in
// the hiring inbox; they are deleted automatically after 6 months.
// ============================================

import type { Metadata } from 'next';
import Image from 'next/image';
import { getTranslations } from 'next-intl/server';
import { MapPin } from 'lucide-react';
import { brandedTitle, socialMeta } from '@/lib/seo';
import JoinForm from '@/components/join/JoinForm';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';
const HERO_IMAGE = 'https://thehappysalad.com/images/homepage/hero/hero-table.webp';
// The shop front at no. 51 C (same photo as on the Visit page)
const SHOPFRONT_IMAGE = '/images/visit/entrance-51c.webp';

const SEO: Record<string, { title: string; description: string }> = {
  en: { title: 'Join the team | The Happy Salad Lisbon', description: 'Work at The Happy Salad in Lisbon. Apply for kitchen, front of house, bar, cleaning or admin roles, with or without a CV.' },
  pt: { title: 'Trabalhe connosco | The Happy Salad Lisboa', description: 'Trabalhe no The Happy Salad em Lisboa. Candidate-se para cozinha, sala, bar, limpeza ou administração, com ou sem CV.' },
  fr: { title: 'Rejoignez-nous | The Happy Salad Lisbonne', description: 'Travaillez chez The Happy Salad à Lisbonne. Postulez en cuisine, en salle, au bar, au nettoyage ou à l\'administration, avec ou sans CV.' },
  it: { title: 'Lavora con noi | The Happy Salad Lisbona', description: 'Lavora da The Happy Salad a Lisbona. Candidati per cucina, sala, bar, pulizie o amministrazione, con o senza CV.' },
};

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = params.locale || 'en';
  const seo = SEO[locale] || SEO.en;
  return {
    title: brandedTitle(seo.title),
    description: seo.description,
    alternates: {
      canonical: `${BASE_URL}/${locale}/join-us`,
      languages: { en: `${BASE_URL}/en/join-us`, pt: `${BASE_URL}/pt/join-us`, fr: `${BASE_URL}/fr/join-us`, it: `${BASE_URL}/it/join-us`, 'x-default': `${BASE_URL}/en/join-us` },
    },
    ...socialMeta({ title: seo.title, description: seo.description, url: `${BASE_URL}/${locale}/join-us` }),
  };
}

export default async function JoinUsPage({ params }: { params: { locale: string } }) {
  const locale = params.locale || 'en';
  const t = await getTranslations({ locale, namespace: 'join' });

  return (
    <>
      {/* Hero */}
      <section className="relative min-h-[42vh] flex items-center bg-brand-primary overflow-hidden">
        <div className="absolute inset-0">
          <Image src={HERO_IMAGE} alt="" fill priority sizes="100vw" className="object-cover opacity-20" />
        </div>
        <div className="section-container relative z-10 py-20 text-center max-w-3xl mx-auto">
          <h1 className="heading-xl text-white mb-4 md:mb-6">{t('title')}</h1>
          <p className="text-white/75 text-lg md:text-xl">{t('subtitle')}</p>
        </div>
      </section>

      {/* Form */}
      <section className="page-section bg-white">
        <div className="section-container">
          <div className="grid lg:grid-cols-5 gap-8 md:gap-12 lg:gap-16">
            <div className="lg:col-span-3 order-1 lg:order-2">
              <h2 className="text-xl md:text-2xl font-bold text-brand-primary mb-2">{t('formTitle')}</h2>
              <p className="text-gray-600 mb-6">{t('formIntro')}</p>
              <JoinForm />
            </div>

            <aside className="lg:col-span-2 order-2 lg:order-1">
              <div className="overflow-hidden rounded-2xl bg-brand-secondary/30">
                <Image
                  src={SHOPFRONT_IMAGE}
                  alt={t('shopfrontAlt')}
                  width={764}
                  height={860}
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="h-auto w-full"
                />
                <div className="p-6">
                  <h3 className="font-bold text-brand-primary mb-2 flex items-center gap-2">
                    <MapPin className="w-5 h-5" />
                    {t('whereTitle')}
                  </h3>
                  <p className="text-gray-700">R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa</p>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
