'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Settings {
  openingTime: string;
  closingTime: string;
  uberEatsUrl: string;
}

const defaultSettings: Settings = {
  openingTime: '12:00',
  closingTime: '22:00',
  uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
};

function OpenStatusIndicator({ openingTime, closingTime }: { openingTime: string; closingTime: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const checkOpen = () => {
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();
      const currentTime = hour * 60 + minute;
      
      // Parse opening and closing times
      const [openHour, openMin] = openingTime.split(':').map(Number);
      const [closeHour, closeMin] = closingTime.split(':').map(Number);
      const openTime = openHour * 60 + (openMin || 0);
      const closeTime = closeHour * 60 + (closeMin || 0);
      
      setIsOpen(currentTime >= openTime && currentTime < closeTime);
    };
    checkOpen();
    const interval = setInterval(checkOpen, 60000);
    return () => clearInterval(interval);
  }, [openingTime, closingTime]);

  if (!mounted) return null;

  return (
    <div className="mt-6 flex items-center justify-center lg:justify-start gap-6 text-sm text-gray-500">
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${isOpen ? 'bg-green-500' : 'bg-red-500'}`}></span>
        <span>{isOpen ? 'Open Now' : 'Closed'}</span>
      </div>
      <div className="flex items-center gap-1">
        <span>⭐</span>
        <span>4.8 on Uber Eats</span>
      </div>
    </div>
  );
}

export default function DeliverySection() {
  const t = useTranslations('home.delivery');
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings/public');
        if (res.ok) {
          const data = await res.json();
          setSettings({
            openingTime: data.openingTime || defaultSettings.openingTime,
            closingTime: data.closingTime || defaultSettings.closingTime,
            uberEatsUrl: data.uberEatsUrl || defaultSettings.uberEatsUrl,
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };

    fetchSettings();
  }, []);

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
              
              <svg className="absolute inset-0 w-full h-full animate-spin-slow" viewBox="0 0 320 320">
                <defs>
                  <path
                    id="deliveryCirclePath"
                    d="M 160,160 m -130,0 a 130,130 0 1,1 260,0 a 130,130 0 1,1 -260,0"
                  />
                </defs>
                <text className="text-[11px] fill-brand-primary/40 uppercase tracking-[0.25em] font-medium">
                  <textPath href="#deliveryCirclePath">
                    • FRESH DAILY • ORDER NOW • HAPPY SALAD • DELIVERED FAST 
                  </textPath>
                </text>
              </svg>

              {/* Center image */}
              <div className="absolute inset-10 md:inset-12 rounded-full overflow-hidden shadow-brand">
                <Image
                  src="/images/bowls.webp"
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

              {/* Floating badge - Bottom left */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                className="absolute -bottom-2 -left-2 md:-bottom-4 md:-left-4 bg-white rounded-2xl p-3 md:p-4 shadow-brand"
              >
                <div className="flex items-center gap-2">
                  <span className="text-2xl md:text-3xl">⭐</span>
                  <div>
                    <p className="text-[10px] md:text-xs text-gray-500">{t('ratingLabel')}</p>
                    <p className="text-xs md:text-sm font-bold text-brand-primary">4.8/5</p>
                  </div>
                </div>
              </motion.div>

              {/* Floating badge - Middle left */}
              <motion.div
                animate={{ x: [0, -5, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, delay: 1 }}
                className="absolute top-1/2 -left-6 md:-left-8 -translate-y-1/2 bg-brand-accent rounded-xl p-2.5 md:p-3 shadow-accent"
              >
                <span className="text-xl md:text-2xl">🛵</span>
              </motion.div>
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
              {t('description')}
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
              openingTime={settings.openingTime} 
              closingTime={settings.closingTime} 
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
}
