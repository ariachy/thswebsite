'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { localizeHref } from '@/lib/localize-href';

interface HeroSlideData {
  id: string;
  backgroundImage: string;
  headline_en: string;
  headline_pt: string;
  headline_fr: string;
  headline_it: string;
  descriptionLine1_en: string;
  descriptionLine1_pt: string;
  descriptionLine1_fr: string;
  descriptionLine1_it: string;
  descriptionLine2_en: string;
  descriptionLine2_pt: string;
  descriptionLine2_fr: string;
  descriptionLine2_it: string;
  button1Label_en: string;
  button1Label_pt: string;
  button1Label_fr: string;
  button1Label_it: string;
  button1Link: string;
  button1Active: boolean;
  button2Label_en: string;
  button2Label_pt: string;
  button2Label_fr: string;
  button2Label_it: string;
  button2Link: string;
  button2Active: boolean;
  order: number;
}

// Default slide with correct working image path
const defaultSlides: HeroSlideData[] = [
  {
    id: '1',
    backgroundImage: '/images/homepage/hero/banner-bg.webp',
    headline_en: 'Crave it, Love it, Guilt-free',
    headline_pt: 'Deseje, Ame, Sem Culpa',
    headline_fr: 'Désirez-le, Aimez-le, Sans Culpabilité',
    headline_it: 'Desideralo, Amalo, Senza Sensi di Colpa',
    descriptionLine1_en: 'Where fresh meets flavor.',
    descriptionLine1_pt: 'Onde frescor encontra sabor.',
    descriptionLine1_fr: 'Où la fraîcheur rencontre la saveur.',
    descriptionLine1_it: 'Dove la freschezza incontra il sapore.',
    descriptionLine2_en: 'Healthy food that makes you feel as good as it tastes.',
    descriptionLine2_pt: 'Comida saudável que faz você se sentir tão bem quanto seu sabor.',
    descriptionLine2_fr: 'Une nourriture saine qui vous fait vous sentir aussi bien qu\'elle est bonne.',
    descriptionLine2_it: 'Cibo sano che ti fa sentire bene come il suo sapore.',
    button1Label_en: 'Explore Menu',
    button1Label_pt: 'Ver Menu',
    button1Label_fr: 'Voir le Menu',
    button1Label_it: 'Vedi Menu',
    button1Link: '/menu',
    button1Active: true,
    button2Label_en: 'Order Now',
    button2Label_pt: 'Pedir Agora',
    button2Label_fr: 'Commander',
    button2Label_it: 'Ordina Ora',
    button2Link: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
    button2Active: true,
    order: 1,
  },
];

interface HeroCarouselProps {
  initialSlides?: any[];
}

export default function HeroCarousel({ initialSlides }: HeroCarouselProps) {
  const locale = useLocale() as 'en' | 'pt' | 'fr' | 'it';
  const [slides, setSlides] = useState<HeroSlideData[]>(
     initialSlides && initialSlides.length > 0 ? initialSlides : defaultSlides
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const autoPlayInterval = 4500;
  const minSwipeDistance = 50;

  // Fetch slides from database
  useEffect(() => {
      if (initialSlides && initialSlides.length > 0) return; // Skip if server data provided
      const fetchSlides = async () => {
      try {
        const res = await fetch('/api/content/hero');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setSlides(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch hero slides:', error);
      }
    };

    fetchSlides();
  }, []);

  // Helper to get localized field
  const getLocalizedField = (slide: HeroSlideData, field: string) => {
    const key = `${field}_${locale}` as keyof HeroSlideData;
    const fallbackKey = `${field}_en` as keyof HeroSlideData;
    return (slide[key] as string) || (slide[fallbackKey] as string) || '';
  };

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
    setIsAutoPlaying(false);
    setTimeout(() => setIsAutoPlaying(true), 10000);
  };

  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return;
    const interval = setInterval(goToNext, autoPlayInterval);
    return () => clearInterval(interval);
  }, [isAutoPlaying, goToNext, slides.length]);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    if (distance > minSwipeDistance) {
      goToNext();
      setIsAutoPlaying(false);
      setTimeout(() => setIsAutoPlaying(true), 10000);
    } else if (distance < -minSwipeDistance) {
      goToPrev();
      setIsAutoPlaying(false);
      setTimeout(() => setIsAutoPlaying(true), 10000);
    }
  };

  if (slides.length === 0) return null;

  const currentSlide = slides[currentIndex];
  const headline = getLocalizedField(currentSlide, 'headline');
  // The database stores these as description1/description2; the public API
  // renames them to descriptionLine1/2. Read both, so the lines show whether
  // the slides came from the server render or from the API.
  const descriptionLine1 =
    getLocalizedField(currentSlide, 'description1') || getLocalizedField(currentSlide, 'descriptionLine1');
  const descriptionLine2 =
    getLocalizedField(currentSlide, 'description2') || getLocalizedField(currentSlide, 'descriptionLine2');
  const button1Label = getLocalizedField(currentSlide, 'button1Label');
  const button2Label = getLocalizedField(currentSlide, 'button2Label');

  /* FIX: Smaller buttons on mobile, consistent sizing */
  const buttonBase = "inline-flex items-center justify-center px-5 py-2.5 sm:px-6 sm:py-3 text-xs sm:text-sm md:text-base font-bold rounded-full min-w-[130px] sm:min-w-[160px] transition-all duration-300";

  return (
    <section 
      className="relative h-[50vh] min-h-[380px] max-h-[500px] sm:h-[55vh] sm:max-h-[550px] md:h-[70vh] md:max-h-[700px] overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0"
        >
          {/* Background Image */}
          <div className="absolute inset-0">
            <Image
              src={currentSlide.backgroundImage}
              alt={headline}
              fill
              className="object-cover"
              priority
              quality={85}
            />
            <div className="absolute inset-0 bg-gradient-to-b from-brand-primary/60 via-brand-primary/40 to-brand-primary/70" />
          </div>

          {/* Content - FIX: tighter spacing on mobile */}
          <div className="relative z-10 h-full flex items-center justify-center px-5 pt-14 sm:pt-16">
            <div className="text-center text-white max-w-3xl mx-auto">
              {/* Headline - FIX: smaller on mobile, no word-break */}
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.5 }}
                className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-5 sm:mb-8 md:mb-10 leading-tight text-brand-accent"
                style={{ wordBreak: 'keep-all' }}
              >
                {headline}
              </motion.h1>

              {/* Description - FIX #3: bigger, bolder, tighter line spacing */}
              {(descriptionLine1 || descriptionLine2) && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.35, duration: 0.5 }}
                  className="mb-6 sm:mb-10 md:mb-14 space-y-1"
                >
                  {descriptionLine1 && (
                    <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-white/90 font-semibold leading-snug">
                      {descriptionLine1}
                    </p>
                  )}
                  {descriptionLine2 && (
                    <p className="text-sm sm:text-base md:text-lg lg:text-xl text-white/80 font-medium leading-snug">
                      {descriptionLine2}
                    </p>
                  )}
                </motion.div>
              )}

              {/* Buttons - FIX: smaller on mobile, row layout */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.5 }}
                className="flex flex-row items-center justify-center gap-3 sm:gap-4"
              >
                {currentSlide.button1Active && currentSlide.button1Link && (
                  <>
                    {currentSlide.button1Link.startsWith('http') ? (
                      <a
                        href={currentSlide.button1Link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${buttonBase} bg-brand-accent text-brand-primary hover:bg-brand-accent-dark`}
                      >
                        {button1Label}
                      </a>
                    ) : (
                      <Link href={localizeHref(currentSlide.button1Link, locale)} className={`${buttonBase} bg-brand-accent text-brand-primary hover:bg-brand-accent-dark`}>
                        {button1Label}
                      </Link>
                    )}
                  </>
                )}

                {currentSlide.button2Active && currentSlide.button2Link && (
                  <>
                    {currentSlide.button2Link.startsWith('http') ? (
                      <a
                        href={currentSlide.button2Link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`${buttonBase} bg-transparent border-2 border-white text-white hover:bg-white hover:text-brand-primary`}
                      >
                        {button2Label}
                      </a>
                    ) : (
                      <Link href={localizeHref(currentSlide.button2Link, locale)} className={`${buttonBase} bg-transparent border-2 border-white text-white hover:bg-white hover:text-brand-primary`}>
                        {button2Label}
                      </Link>
                    )}
                  </>
                )}
              </motion.div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dot Indicators */}
      {slides.length > 1 && (
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 sm:h-2.5 rounded-full transition-all duration-300 ${
                index === currentIndex
                  ? 'bg-brand-accent w-6 sm:w-8'
                  : 'bg-white/50 hover:bg-white/80 w-2 sm:w-2.5'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
