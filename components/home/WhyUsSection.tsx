'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

// Default USPs - Used as fallback if database is empty
const defaultPoints = [
  {
    id: '1',
    icon: '🥗',
    title_en: 'Fresh Daily',
    title_pt: 'Fresco Diariamente',
    title_fr: 'Frais Chaque Jour',
    title_it: 'Fresco Ogni Giorno',
    description_en: 'Ingredients prepared fresh every morning for maximum flavor and nutrition',
    description_pt: 'Ingredientes preparados frescos todas as manhãs para máximo sabor e nutrição',
    description_fr: 'Ingrédients préparés frais chaque matin pour un maximum de saveur et de nutrition',
    description_it: 'Ingredienti preparati freschi ogni mattina per il massimo sapore e nutrimento',
  },
  {
    id: '2',
    icon: '⚡',
    title_en: 'Fast Delivery',
    title_pt: 'Entrega Rápida',
    title_fr: 'Livraison Rapide',
    title_it: 'Consegna Veloce',
    description_en: 'From our kitchen to your door, we prioritize speed without sacrificing quality',
    description_pt: 'Da nossa cozinha até sua porta, priorizamos velocidade sem sacrificar qualidade',
    description_fr: 'De notre cuisine à votre porte, nous privilégions la rapidité sans sacrifier la qualité',
    description_it: 'Dalla nostra cucina alla tua porta, diamo priorità alla velocità senza sacrificare la qualità',
  },
  {
    id: '3',
    icon: '🌱',
    title_en: 'No Guilt',
    title_pt: 'Sem Culpa',
    title_fr: 'Sans Culpabilité',
    title_it: 'Senza Sensi di Colpa',
    description_en: 'Satisfying meals that make you feel good, no compromise needed',
    description_pt: 'Refeições satisfatórias que fazem você se sentir bem, sem compromissos',
    description_fr: 'Des repas satisfaisants qui vous font du bien, sans compromis',
    description_it: 'Pasti soddisfacenti che ti fanno sentire bene, senza compromessi',
  },
  {
    id: '4',
    icon: '❤️',
    title_en: 'Made with Love',
    title_pt: 'Feito com Amor',
    title_fr: 'Fait avec Amour',
    title_it: 'Fatto con Amore',
    description_en: 'Every bowl is crafted with care by our passionate team',
    description_pt: 'Cada tigela é preparada com carinho por nossa equipe apaixonada',
    description_fr: 'Chaque bol est préparé avec soin par notre équipe passionnée',
    description_it: 'Ogni ciotola è preparata con cura dal nostro team appassionato',
  },
];

interface Feature {
  id: string;
  icon: string | null;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
}

export default function WhyUsSection() {
  const t = useTranslations('home.whyUs');
  const locale = useLocale();
  const [features, setFeatures] = useState<Feature[]>(defaultPoints);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchFeatures = async () => {
      try {
        const res = await fetch('/api/content/features?section=whyus');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setFeatures(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch features:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeatures();
  }, []);

  const getLocalizedField = (item: Feature, field: 'title' | 'description') => {
    const key = `${field}_${locale}` as keyof Feature;
    const fallbackKey = `${field}_en` as keyof Feature;
    return (item[key] as string) || (item[fallbackKey] as string) || '';
  };

  return (
    <section className="page-section bg-brand-primary relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-brand-accent/10 rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-48 h-48 bg-brand-secondary/10 rounded-full blur-3xl" />

      <div className="section-container relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12 md:mb-16"
        >
          <h2 className="heading-lg text-white mb-4">
            {t('title')}
          </h2>
          <p className="text-white/70 max-w-2xl mx-auto text-base md:text-lg">
            {t('subtitle')}
          </p>
        </motion.div>

        {/* Loading state */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white/5 rounded-2xl p-6 md:p-8 animate-pulse">
                <div className="w-14 h-14 bg-white/10 rounded-2xl mb-5" />
                <div className="h-6 bg-white/10 rounded mb-3 w-3/4" />
                <div className="h-4 bg-white/10 rounded w-full" />
                <div className="h-4 bg-white/10 rounded w-2/3 mt-2" />
              </div>
            ))}
          </div>
        )}

        {/* Points Grid */}
        {!isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {features.map((point, index) => (
              <motion.div
                key={point.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/5 backdrop-blur-sm rounded-2xl p-6 md:p-8 border border-white/10
                         hover:bg-white/10 hover:border-brand-accent/30 transition-all duration-300 group"
              >
                {/* Icon */}
                <div className="w-14 h-14 md:w-16 md:h-16 bg-brand-accent/20 rounded-2xl flex items-center justify-center 
                             mb-5 group-hover:bg-brand-accent/30 transition-colors">
                  <span className="text-3xl md:text-4xl">{point.icon || '✨'}</span>
                </div>

                {/* Title */}
                <h3 className="text-lg md:text-xl font-bold text-white mb-3 group-hover:text-brand-accent transition-colors">
                  {getLocalizedField(point, 'title')}
                </h3>

                {/* Description */}
                <p className="text-white/60 text-sm md:text-base leading-relaxed">
                  {getLocalizedField(point, 'description')}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
