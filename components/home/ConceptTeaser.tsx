'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { localizeHref } from '@/lib/localize-href';

interface PageSectionData {
  id: string;
  page: string;
  section: string;
  active: boolean;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  subtitle_en: string;  // Button text
  subtitle_pt: string;
  subtitle_fr: string;
  subtitle_it: string;
  content_en: string;   // Description
  content_pt: string;
  content_fr: string;
  content_it: string;
  badge_en: string;
  badge_pt: string;
  badge_fr: string;
  badge_it: string;
  extra1_en: string;    // Button URL
  image1: string | null;
  image2: string | null;
  image3: string | null;
  image4: string | null;
}

// Default data - used ONLY if database is empty or API fails
// This ensures the site NEVER shows blank content (good for SEO)
const defaultData: PageSectionData = {
  id: 'default',
  page: 'homepage',
  section: 'concept_teaser',
  active: true,
  title_en: 'Satisfy Your Cravings, Not Your Guilt',
  title_pt: 'Satisfaça Seus Desejos, Não Sua Culpa',
  title_fr: 'Satisfaites Vos Envies, Pas Votre Culpabilité',
  title_it: 'Soddisfa le Tue Voglie, Non il Tuo Senso di Colpa',
  subtitle_en: 'Discover Our Story',
  subtitle_pt: 'Descubra Nossa História',
  subtitle_fr: 'Découvrez Notre Histoire',
  subtitle_it: 'Scopri la Nostra Storia',
  content_en: 'We believe eating well should never feel like a compromise. Our meals are crafted to satisfy real hunger with real flavor: no restrictions, no guilt, just food that makes you feel amazing.',
  content_pt: 'Acreditamos que comer bem nunca deve parecer um compromisso. Nossas refeições são criadas para satisfazer a fome real com sabor real: sem restrições, sem culpa, apenas comida que faz você se sentir incrível.',
  content_fr: 'Nous croyons que bien manger ne devrait jamais ressembler à un compromis. Nos repas sont conçus pour satisfaire une vraie faim avec de vraies saveurs : sans restrictions, sans culpabilité, juste de la nourriture qui vous fait sentir incroyable.',
  content_it: 'Crediamo che mangiare bene non dovrebbe mai sembrare un compromesso. I nostri pasti sono creati per soddisfare la vera fame con vero sapore: senza restrizioni, senza sensi di colpa, solo cibo che ti fa sentire fantastico.',
  badge_en: 'Our Philosophy',
  badge_pt: 'Nossa Filosofia',
  badge_fr: 'Notre Philosophie',
  badge_it: 'La Nostra Filosofia',
  extra1_en: '/concept',
  image1: '/images/homepage/concept/1.jpg',
  image2: '/images/homepage/concept/2.jpg',
  image3: '/images/homepage/concept/3.jpg',
  image4: '/images/homepage/concept/4.jpg',
};

interface ConceptTeaserProps {
  initialData?: any;
}

export default function ConceptTeaser({ initialData }: ConceptTeaserProps) {
  const t = useTranslations('home.concept');
  const locale = useLocale() as 'en' | 'pt' | 'fr' | 'it';
  const [data, setData] = useState<PageSectionData>(
    initialData && initialData.title_en ? { ...defaultData, ...initialData } : defaultData
  );
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    if (initialData) return;
    const fetchSection = async () => {
      try {
        // Fetch from database using correct section names
        const res = await fetch('/api/content/pages?page=homepage&section=concept_teaser');
        if (res.ok) {
          const result = await res.json();
          if (result && result.id) {
            // Check if section is hidden
            if (result.active === false) {
              setIsHidden(true);
              return;
            }
            // Merge with defaults - database values take priority
            setData({
              ...defaultData,
              ...result,
            });
          }
        }
      } catch (error) {
        console.error('Failed to fetch concept section:', error);
        // Keep using defaults on error
      }
    };

    fetchSection();
  }, []);

  // Helper to get localized field from database
  const getField = (field: 'title' | 'content' | 'badge' | 'subtitle'): string => {
    const localeKey = `${field}_${locale}` as keyof PageSectionData;
    const fallbackKey = `${field}_en` as keyof PageSectionData;
    
    // Try database value first
    const dbValue = (data[localeKey] as string) || (data[fallbackKey] as string);
    
    if (dbValue) return dbValue;
    
    // Fallback to translations only if database is completely empty
    const translationMap: Record<string, string> = {
      title: 'title',
      content: 'description',
      badge: 'badge',
      subtitle: 'learnMore',
    };
    
    if (translationMap[field]) {
      try {
        return t(translationMap[field]);
      } catch {
        return '';
      }
    }
    
    return '';
  };

  // If section is hidden in admin, don't render
  if (isHidden) return null;

  // Get all content from database
  const title = getField('title');
  const description = getField('content');
  const badge = getField('badge');
  const buttonText = getField('subtitle');
  const buttonUrl = data.extra1_en || '/concept';

  // Images - database or defaults
  const image1 = data.image1 || defaultData.image1;
  const image2 = data.image2 || defaultData.image2;
  const image3 = data.image3 || defaultData.image3;
  const image4 = data.image4 || defaultData.image4;

  return (
    <section className="page-section bg-white overflow-hidden">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Images Grid */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            <div className="grid grid-cols-12 gap-3 md:gap-4">
              {/* Left column */}
              <div className="col-span-5 space-y-3 md:space-y-4">
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-brand">
                  <Image
                    src={image1!}
                    alt="Fresh salad"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 40vw, 20vw"
                  />
                </div>
                <div className="relative aspect-square rounded-2xl overflow-hidden shadow-brand">
                  <Image
                    src={image2!}
                    alt="Healthy bowl"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 40vw, 20vw"
                  />
                </div>
              </div>
              
              {/* Center column */}
              <div className="col-span-4 pt-8 md:pt-12">
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-brand">
                  <Image
                    src={image3!}
                    alt="Delicious meal"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 35vw, 18vw"
                  />
                </div>
              </div>
              
              {/* Right column */}
              <div className="col-span-3 space-y-3 md:space-y-4 pt-4">
                <div className="relative aspect-square rounded-2xl overflow-hidden shadow-brand">
                  <Image
                    src={image4!}
                    alt="Wrap"
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 25vw, 12vw"
                  />
                </div>
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-brand bg-brand-accent flex items-center justify-center">
                  <span className="text-4xl md:text-5xl">🥗</span>
                </div>
              </div>
            </div>

            {/* Decorative element */}
            <div className="absolute -bottom-4 -right-4 w-24 h-24 md:w-32 md:h-32 bg-brand-accent/20 rounded-full -z-10" />
          </motion.div>

          {/* Text Content - ALL FROM DATABASE */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="lg:pl-6"
          >
            {badge && (
              <span className="badge badge-accent mb-4">
                {badge}
              </span>
            )}
            
            <h2 className="heading-lg text-brand-primary mb-6">
              {title}
            </h2>
            
            <p className="text-gray-600 text-base md:text-lg leading-relaxed mb-8">
              {description}
            </p>
            
            {buttonText && buttonUrl && (
              <Link
                href={localizeHref(buttonUrl, locale)}
                className="inline-flex items-center gap-2 text-brand-accent font-bold hover:gap-3 transition-all duration-300 group"
              >
                {buttonText}
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
