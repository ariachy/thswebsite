'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Utensils, Users, Truck, Clock, LucideIcon, Leaf, Calendar, Star, Heart, MapPin, Package, CheckCircle } from 'lucide-react';
import CateringForm from '@/components/catering/CateringForm';
import CateringTableOrder from '@/components/catering/CateringTableOrder';
import type { CateringOffer, CateringSalad } from '@/lib/catering-offer';

// Icon mapping for feature cards
const iconMap: Record<string, LucideIcon> = {
  Utensils, Users, Truck, Clock, Leaf, Calendar, Star, Heart, MapPin, Package,
  utensils: Utensils, users: Users, truck: Truck, clock: Clock,
  leaf: Leaf, calendar: Calendar, star: Star, heart: Heart,
};

// Types matching PageSection model
interface SectionData {
  active?: boolean;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  subtitle_en: string;
  subtitle_pt: string;
  subtitle_fr: string;
  subtitle_it: string;
  content_en: string;
  content_pt: string;
  content_fr: string;
  content_it: string;
  badge_en: string;
  badge_pt: string;
  badge_fr: string;
  badge_it: string;
  extra1_en: string;
  extra1_pt: string;
  extra1_fr: string;
  extra1_it: string;
  extra2_en: string;
  extra2_pt: string;
  extra2_fr: string;
  extra2_it: string;
  backgroundImage?: string;
  image1?: string;
}

interface FeatureCard {
  id: string;
  icon: string;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
  order: number;
}

// Props from server component
interface CateringPageClientProps {
  initialHero: any;
  initialDescription: any;
  initialFeatures: any[];
  offer?: CateringOffer | null;
  salads?: CateringSalad[];
}

// Hardcoded fallback features (used if CMS is empty)
const defaultFeatures: FeatureCard[] = [
  {
    id: '1',
    icon: 'Utensils',
    title_en: 'Fresh & Customizable',
    title_pt: 'Fresco e Personalizável',
    title_fr: 'Frais et Personnalisable',
    title_it: 'Fresco e Personalizzabile',
    description_en: 'Choose from our full menu or create a custom package tailored to your event.',
    description_pt: 'Escolha do nosso menu completo ou crie um pacote personalizado.',
    description_fr: 'Choisissez dans notre menu ou créez un forfait personnalisé.',
    description_it: 'Scegli dal nostro menu o crea un pacchetto personalizzato.',
    order: 0,
  },
  {
    id: '2',
    icon: 'Users',
    title_en: 'Any Size Event',
    title_pt: 'Eventos de Qualquer Tamanho',
    title_fr: 'Événements de Toute Taille',
    title_it: 'Eventi di Qualsiasi Dimensione',
    description_en: 'From intimate gatherings of 10 to large corporate events of 500+.',
    description_pt: 'Desde reuniões íntimas de 10 a grandes eventos corporativos de 500+.',
    description_fr: 'Des réunions intimes de 10 aux grands événements de 500+.',
    description_it: 'Da riunioni intime di 10 a grandi eventi aziendali di 500+.',
    order: 1,
  },
  {
    id: '3',
    icon: 'Truck',
    title_en: 'Delivery & Setup',
    title_pt: 'Entrega e Montagem',
    title_fr: 'Livraison et Installation',
    title_it: 'Consegna e Allestimento',
    description_en: 'We handle delivery, setup, and cleanup so you can focus on your event.',
    description_pt: 'Cuidamos da entrega, montagem e limpeza para que possa focar no seu evento.',
    description_fr: 'Nous gérons la livraison, l\'installation et le nettoyage.',
    description_it: 'Ci occupiamo di consegna, allestimento e pulizia.',
    order: 2,
  },
];

export default function CateringPageClient({
  initialHero,
  initialDescription,
  initialFeatures,
  offer = null,
  salads = [],
}: CateringPageClientProps) {
  const t = useTranslations('catering');
  const tCommon = useTranslations('common');
  const locale = useLocale();

  // Use server data as initial state, fall back to defaults
  const [hero] = useState<SectionData | null>(
    initialHero && initialHero.active !== false && (initialHero.title_en || initialHero.badge_en)
      ? initialHero
      : null
  );
  const [description] = useState<SectionData | null>(
    initialDescription && initialDescription.active !== false
      ? initialDescription
      : null
  );
  const [features] = useState<FeatureCard[]>(
    initialFeatures && initialFeatures.length > 0 ? initialFeatures : defaultFeatures
  );

  // Helper to get localized content
  const getLocalized = <T extends Record<string, any>>(obj: T, field: string): string => {
    const key = `${field}_${locale}` as keyof T;
    const fallbackKey = `${field}_en` as keyof T;
    return (obj[key] as string) || (obj[fallbackKey] as string) || '';
  };

  // While the catering offer is on (Admin > Pages > Catering offer), the page is the offer page
  if (offer) return <CateringTableOrder offer={offer} salads={salads} />;

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center bg-brand-primary overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={hero?.backgroundImage || '/images/hero/hero-1.jpg'}
            alt="Catering"
            fill
            className="object-cover opacity-20"
          />
        </div>
        <div className="section-container relative z-10 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="badge badge-accent mb-4">
              <CheckCircle className="w-4 h-4 mr-1" />
              {hero ? (getLocalized(hero, 'badge') || t('subtitle')) : t('subtitle')}
            </span>
            <h1 className="heading-xl text-white mb-6">
              {hero ? (getLocalized(hero, 'title') || t('heroTitle')) : t('heroTitle')}
            </h1>
            <p className="text-white/70 text-lg md:text-xl">
              {hero ? (getLocalized(hero, 'subtitle') || t('heroSubtitle')) : t('heroSubtitle')}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content: general quote request ("just ask us") */}
      <section id="quote" className="page-section bg-gray-50 scroll-mt-24">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Left - Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="heading-lg text-brand-primary mb-6">
                {description ? (getLocalized(description, 'title') || 'Big Events, Fresh Food') : 'Big Events, Fresh Food'}
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                {description ? (getLocalized(description, 'content') || t('description')) : t('description')}
              </p>

              {/* Features */}
              <div className="space-y-6">
                {features.sort((a, b) => a.order - b.order).map((feature, index) => {
                  const IconComponent = iconMap[feature.icon];
                  const isEmoji = !IconComponent && feature.icon;

                  return (
                    <motion.div
                      key={feature.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-4"
                    >
                      <div className="w-12 h-12 bg-brand-accent/20 rounded-xl flex items-center justify-center flex-shrink-0">
                        {isEmoji ? (
                          <span className="text-xl">{feature.icon}</span>
                        ) : (
                          <>{(() => { const IC = IconComponent || Utensils; return <IC className="w-6 h-6 text-brand-accent" />; })()}</>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-brand-primary mb-1">
                          {getLocalized(feature, 'title')}
                        </h3>
                        <p className="text-gray-600 text-sm">
                          {getLocalized(feature, 'description')}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

              {/* Visual element */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="mt-10 relative"
              >
                <div className="aspect-video rounded-2xl overflow-hidden shadow-brand">
                  <Image
                    src={description?.image1 || '/images/menu/asian-fusion.jpg'}
                    alt="Catering preview"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-white text-lg font-bold">
                      {description ? (getLocalized(description, 'extra1') || 'Perfect for any occasion') : 'Perfect for any occasion'}
                    </p>
                    <p className="text-white/70 text-sm">
                      {description ? (getLocalized(description, 'extra2') || 'Corporate events • Private parties • Office lunches') : 'Corporate events • Private parties • Office lunches'}
                    </p>
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* Right - Form */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <CateringForm />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-12 bg-brand-secondary">
        <div className="section-container text-center">
          <p className="text-brand-primary text-lg mb-4">
            {t('bottomText')}
          </p>
          <a
            href="https://www.google.com/maps/search/?api=1&query=The%20Happy%20Salad&query_place_id=ChIJfet2fj4GfYURsj_EmRHAK6w"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            {tCommon('findUs')}
          </a>
        </div>
      </section>
    </>
  );
}
