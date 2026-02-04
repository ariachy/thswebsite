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
    <div className="mt-6 flex items-center justify-center lg:justify-start gap-4 md:gap-6 text-sm text-gray-500 flex-wrap">
      {/* Delivery Open/Closed Status */}
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${isDeliveryOpen ? 'bg-green-500' : 'bg-red-500'}`}></span>
        <span>{isDeliveryOpen ? 'Open Now' : 'Closed'}</span>
      </div>
      
      {/* Rating Badge - just the number */}
      {rating && (
        <div className="flex items-center gap-1">
          <span>⭐</span>
          <span>{rating}</span>
        </div>
      )}
      
      {/* Review Count Badge - just the number */}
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
    // Fetch settings (Uber Eats URL, rating, reviews)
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

    // Fetch current hours status from new Hours API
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

    // Fetch delivery content from PageSection (homepage/delivery)
    const fetchDeliveryContent = async () => {
      try {
        const res = await fetch('/api/pages/sections?page=homepage&section=delivery');
        if (res.ok) {
          const data = await res.json();
          
          // Check if section is active
          if (data.active === false) {
            setShowSection(false);
            return;
          }

          // Get rotating text for current locale, fallback to English, then default
          const rotatingText = 
            data[`rotatingText_${locale}`] || 
            data.rotatingText_en || 
            defaultRotatingText[locale] ||
            defaultRotatingText.en;

          // Get description for current locale, fallback to English
          const description = 
            data[`description_${locale}`] || 
            data.description_en || 
            '';

          // Get image (stored in image1 field)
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

    // Refresh hours status every minute
    const interval = setInterval(fetchHoursStatus, 60000);
    return () => clearInterval(interval);
  }, [locale]);

  // Don't render if section is disabled
  if (!showSection) {
    return null;
  }

  // Use CMS description if available, otherwise fall back to translation
  const descriptionText = deliveryContent.description || t('description');

  return (
    <section className="page-section bg-white overflow-hidden">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center">
          {/* Visual Element */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative order-2 lg:order-1"
          >
            <div className="relative w-72 h-72 md:w-80 md:h-80 mx-auto">
              <div className="absolute inset-0 rounded-full bg-brand-secondary border-4 border-brand-secondary-dark/20" />

              {/* Rotating text - From PageSection with locale support */}
              <svg className="absolute inset-0 w-full h-full animate-spin-slow" viewBox="0 0 320 320">
                <defs>
                  <path
                    id="deliveryCirclePath"
                    d="M 160,160 m -130,0 a 130,130 0 1,1 260,0 a 130,130 0 1,1 -260,0"
                  />
                </defs>
                <text className="text-[11px] fill-brand-primary/40 uppercase tracking-[0.25em] font-medium">
                  <textPath href="#deliveryCirclePath">
                    {deliveryContent.rotatingText}
                  </textPath>
                </text>
              </svg>

              {/* Center image - From PageSection */}
              <div className="absolute inset-10 md:inset-12 rounded-full overflow-hidden shadow-brand">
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
                className="absolute -top-2 -right-2 md:-top-4 md:-right-4 bg-white rounded-2xl p-3 md:p-4 shadow-brand"
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl md:text-3xl">🥗</span>
                  <div>
                    <p className="text-[10px] md:text-xs text-gray-500">{t('freshBadge')}</p>
                    <p className="text-xs md:text-sm font-bold text-brand-primary">{t('yourWay')}</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating badge - Bottom left - Dynamic rating */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                className="absolute -bottom-2 -left-2 md:-bottom-4 md:-left-4 bg-white rounded-2xl p-3 md:p-4 shadow-brand"
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl md:text-3xl">⭐</span>
                  <div>
                    <p className="text-[10px] md:text-xs text-gray-500">{t('ratingLabel')}</p>
                    <p className="text-xs md:text-sm font-bold text-brand-primary">
                      {settings.uberEatsRating}/5
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Floating badge - Middle left - Rocket */}
              <motion.div
                animate={{ x: [0, -5, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: 1 }}
                className="absolute top-1/2 -left-6 md:-left-8 -translate-y-1/2 bg-brand-accent rounded-xl p-2.5 md:p-3 shadow-accent"
              >
                <span className="text-xl md:text-2xl">🚀</span>
              </motion.div>

              {/* Floating badge - Top left - Reviews count (only if reviews exist) */}
              {settings.uberEatsReviews && (
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.6, repeat: Infinity, delay: 0.8 }}
                  className="absolute top-4 -left-4 md:top-6 md:-left-6 bg-white rounded-2xl p-3 md:p-4 shadow-brand"
                >
                  <div className="flex items-center gap-2">
                    <span className="text-2xl md:text-3xl">💬</span>
                    <div>
                      <p className="text-[10px] md:text-xs text-gray-500">Reviews</p>
                      <p className="text-xs md:text-sm font-bold text-brand-primary">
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
            <span className="badge badge-secondary mb-4">
              {t('badge')}
            </span>

            <h2 className="heading-lg text-brand-primary mb-4">
              {t('title')}
            </h2>

            <p className="text-gray-600 text-base md:text-lg mb-8 max-w-lg mx-auto lg:mx-0">
              {descriptionText}
            </p>

            <motion.a
              href={settings.uberEatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="inline-flex items-center gap-3 px-8 py-4 bg-brand-primary text-white
                       font-bold rounded-full shadow-brand hover:bg-brand-primary-light transition-all duration-300"
            >
              {t('orderButton')}
              <ExternalLink className="w-4 h-4" />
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
