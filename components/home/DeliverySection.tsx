'use client';

import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Settings {
  uberEatsUrl: string;
  uberEatsRating: string;
  uberEatsReviews: string;
}

interface HoursStatus {
  dineIn: {
    isOpen: boolean;
    openTime: string | null;
    closeTime: string | null;
    isHoliday: boolean;
    holidayLabel?: string;
  };
  delivery: {
    isOpen: boolean;
    openTime: string | null;
    closeTime: string | null;
    isHoliday: boolean;
    holidayLabel?: string;
  };
}

interface DeliveryContent {
  rotatingText: string;
  image: string;
  description: string;
  active: boolean;
}

const defaultSettings: Settings = {
  uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
  uberEatsRating: '4.8',
  uberEatsReviews: '',
};

const defaultRotatingText: Record<string, string> = {
  en: '• FRESH DAILY • ORDER NOW • HAPPY SALAD • DELIVERED FAST •',
  pt: '• FRESCO DIÁRIO • PEÇA AGORA • HAPPY SALAD • ENTREGA RÁPIDA •',
  fr: '• FRAIS DU JOUR • COMMANDEZ • HAPPY SALAD • LIVRAISON RAPIDE •',
  it: '• FRESCO OGNI GIORNO • ORDINA ORA • HAPPY SALAD • CONSEGNA VELOCE •',
};

const defaultDeliveryContent: DeliveryContent = {
  rotatingText: defaultRotatingText.en,
  image: '/images/homepage/delivery/bowls.webp',
  description: '',
  active: true,
};

const defaultHoursStatus: HoursStatus = {
  dineIn: { isOpen: false, openTime: null, closeTime: null, isHoliday: false },
  delivery: { isOpen: false, openTime: null, closeTime: null, isHoliday: false },
};

interface OpenStatusIndicatorProps {
  hoursStatus: HoursStatus;
  rating: string;
  reviews: string;
}

function OpenStatusIndicator({ hoursStatus, rating, reviews }: OpenStatusIndicatorProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const isDeliveryOpen = hoursStatus.delivery.isOpen;

  return (
    <div className="mt-4 sm:mt-6 flex items-center justify-center lg:justify-start gap-3 sm:gap-4 md:gap-6 text-xs sm:text-sm text-gray-500 flex-wrap">
      {/* Delivery Open/Closed Status */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${isDeliveryOpen ? 'bg-green-500' : 'bg-red-500'}`}></span>
        <span>{isDeliveryOpen ? 'Open Now' : 'Closed'}</span>
      </div>
      
      {/* Rating Badge */}
      {rating && (
        <div className="flex items-center gap-1">
          <span>⭐</span>
          <span>{rating}</span>
        </div>
      )}
      
      {/* FIX #9: Reviews badge always visible (was hidden sm:block) */}
      {reviews && (
        <div className="flex items-center gap-1">
          <span>💬</span>
          <span>{reviews}</span>
        </div>
      )}
    </div>
  );
}

export default function DeliverySection() {
  const t = useTranslations('home.delivery');
  const locale = useLocale();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [hoursStatus, setHoursStatus] = useState<HoursStatus>(defaultHoursStatus);
  const [deliveryContent, setDeliveryContent] = useState<DeliveryContent>(defaultDeliveryContent);
  const [showSection, setShowSection] = useState(true);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings/public');
        if (res.ok) {
          const data = await res.json();
          setSettings({
            uberEatsUrl: data.uberEatsUrl || data.ubereats_url || defaultSettings.uberEatsUrl,
            uberEatsRating: data.uberEatsRating || data.ubereats_rating || defaultSettings.uberEatsRating,
            uberEatsReviews: data.uberEatsReviews || data.ubereats_reviews || defaultSettings.uberEatsReviews,
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };

    const fetchHoursStatus = async () => {
      try {
        const res = await fetch('/api/hours');
        if (res.ok) {
          const data = await res.json();
          setHoursStatus(data);
        }
      } catch (error) {
        console.error('Failed to fetch hours status:', error);
      }
    };

    const fetchDeliveryContent = async () => {
      try {
        const res = await fetch('/api/pages/sections?page=homepage&section=delivery');
        if (res.ok) {
          const data = await res.json();
          
          if (data.active === false) {
            setShowSection(false);
            return;
          }

          const rotatingText = 
            data[`rotatingText_${locale}`] || 
            data.rotatingText_en || 
            defaultRotatingText[locale] ||
            defaultRotatingText.en;

          const description = 
            data[`description_${locale}`] || 
            data.description_en || 
            '';

          const image = data.image1 || defaultDeliveryContent.image;

          setDeliveryContent({
            rotatingText,
            image,
            description,
            active: data.active !== false,
          });
        }
      } catch (error) {
        console.error('Failed to fetch delivery content:', error);
      }
    };

    fetchSettings();
    fetchHoursStatus();
    fetchDeliveryContent();

    const interval = setInterval(fetchHoursStatus, 60000);
    return () => clearInterval(interval);
  }, [locale]);

  if (!showSection) {
    return null;
  }

  const descriptionText = deliveryContent.description || t('description');

  return (
    <section className="page-section bg-white overflow-hidden">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center">
          {/* Visual Element */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative order-2 lg:order-1"
          >
            {/* FIX #9: w-56 on mobile (was w-48, now slightly bigger for rotating text readability) */}
            <div className="relative w-56 h-56 sm:w-64 sm:h-64 md:w-72 md:h-72 lg:w-80 lg:h-80 mx-auto">
              <div className="absolute inset-0 rounded-full bg-brand-secondary border-4 border-brand-secondary-dark/20" />

              {/* FIX #9: Rotating text - bigger font on mobile (was 11px, now 12px), more visible */}
              <svg className="absolute inset-0 w-full h-full animate-spin-slow" viewBox="0 0 320 320">
                <defs>
                  <path
                    id="deliveryCirclePath"
                    d="M 160,160 m -130,0 a 130,130 0 1,1 260,0 a 130,130 0 1,1 -260,0"
                  />
                </defs>
                <text className="text-[12px] sm:text-[11px] fill-brand-primary/40 uppercase tracking-[0.25em] font-medium">
                  <textPath href="#deliveryCirclePath">
                    {deliveryContent.rotatingText}
                  </textPath>
                </text>
              </svg>

              {/* Center image */}
              <div className="absolute inset-8 sm:inset-10 md:inset-12 rounded-full overflow-hidden shadow-brand">
                <Image
                  src={deliveryContent.image}
                  alt="Fresh salad bowl"
                  fill
                  className="object-cover"
                />
              </div>

              {/* Floating badge - Top right */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 md:-top-4 md:-right-4 bg-white rounded-xl sm:rounded-2xl p-2 sm:p-3 md:p-4 shadow-brand"
              >
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-lg sm:text-2xl md:text-3xl">🥗</span>
                  <div>
                    <p className="text-[8px] sm:text-[10px] md:text-xs text-gray-500">{t('freshBadge')}</p>
                    <p className="text-[10px] sm:text-xs md:text-sm font-bold text-brand-primary">{t('yourWay')}</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating badge - Bottom left - Dynamic rating */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                className="absolute -bottom-1 -left-1 sm:-bottom-2 sm:-left-2 md:-bottom-4 md:-left-4 bg-white rounded-xl sm:rounded-2xl p-2 sm:p-3 md:p-4 shadow-brand"
              >
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span className="text-lg sm:text-2xl md:text-3xl">⭐</span>
                  <div>
                    <p className="text-[8px] sm:text-[10px] md:text-xs text-gray-500">{t('ratingLabel')}</p>
                    <p className="text-[10px] sm:text-xs md:text-sm font-bold text-brand-primary">
                      {settings.uberEatsRating}/5
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Floating badge - Middle left - Rocket */}
              <motion.div
                animate={{ x: [0, -5, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: 1 }}
                className="hidden sm:block absolute top-1/2 -left-4 md:-left-8 -translate-y-1/2 bg-brand-accent rounded-lg md:rounded-xl p-2 md:p-3 shadow-accent"
              >
                <span className="text-base md:text-2xl">🚀</span>
              </motion.div>

              {/* FIX #9: Reviews badge - visible on all sizes */}
              {settings.uberEatsReviews && (
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, delay: 0.8 }}
                  className="absolute top-2 -left-2 sm:top-4 sm:-left-4 md:top-6 md:-left-6 bg-white rounded-xl md:rounded-2xl p-2 sm:p-3 md:p-4 shadow-brand"
                >
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <span className="text-lg sm:text-2xl md:text-3xl">💬</span>
                    <div>
                      <p className="text-[8px] sm:text-[10px] md:text-xs text-gray-500">Reviews</p>
                      <p className="text-[10px] sm:text-xs md:text-sm font-bold text-brand-primary">
                        {settings.uberEatsReviews}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Text Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="text-center lg:text-left order-1 lg:order-2"
          >
            <span className="badge badge-secondary mb-3 sm:mb-4">
              {t('badge')}
            </span>

            <h2 className="heading-lg text-brand-primary mb-3 sm:mb-4">
              {t('title')}
            </h2>

            <p className="text-gray-600 text-sm sm:text-base md:text-lg mb-6 sm:mb-8 max-w-lg mx-auto lg:mx-0">
              {descriptionText}
            </p>

            <motion.a
              href={settings.uberEatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-2 sm:gap-3 px-6 py-3 sm:px-8 sm:py-4 bg-brand-primary text-white
                       text-sm sm:text-base font-bold rounded-full shadow-brand hover:bg-brand-primary-light transition-all duration-300"
            >
              {t('orderButton')}
              <ExternalLink className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </motion.a>

            <OpenStatusIndicator
              hoursStatus={hoursStatus}
              rating={settings.uberEatsRating}
              reviews={settings.uberEatsReviews}
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
