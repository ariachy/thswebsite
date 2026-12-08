'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import Image from 'next/image';
import ContactForm from '@/components/contact/ContactForm';
import ContactInfo from '@/components/contact/ContactInfo';
import FAQSection from '@/components/contact/FAQSection';

interface ContactPageClientProps {
  initialHero?: any;
  initialSettings?: Record<string, string>;
  initialHours?: any;
  initialFaqs?: any[];
}

export default function ContactPageClient({
  initialHero,
  initialSettings,
  initialHours,
  initialFaqs,
}: ContactPageClientProps) {
  const t = useTranslations('contact');
  const locale = useLocale();

  // Helper to get localized content
  const getLocalized = (obj: any, field: string): string => {
    if (!obj) return '';
    const key = `${field}_${locale}`;
    const fallbackKey = `${field}_en`;
    return obj[key] || obj[fallbackKey] || '';
  };

  const hero = initialHero && initialHero.active !== false ? initialHero : null;

  return (
    <>
      {/* Hero Section — matches concept/catering sizing */}
      <section className="relative min-h-[50vh] flex items-center bg-brand-primary overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src={hero?.backgroundImage || '/images/hero/hero-1.jpg'}
            alt="Contact"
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
            {hero && getLocalized(hero, 'badge') && (
              <span className="badge badge-accent mb-4">
                {getLocalized(hero, 'badge')}
              </span>
            )}
            <h1 className="heading-xl text-white mb-4 md:mb-6">
              {hero ? (getLocalized(hero, 'title') || t('title')) : t('title')}
            </h1>
            <p className="text-white/70 text-lg md:text-xl">
              {hero ? (getLocalized(hero, 'subtitle') || t('subtitle')) : t('subtitle')}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Info & Form */}
      <section className="page-section bg-white">
        <div className="section-container">
          {/* Title + intro — mobile only (above form) */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="lg:hidden mb-6"
          >
            <h2 className="text-xl font-bold text-brand-primary mb-2">
              {t('title')}
            </h2>
            <p className="text-sm text-gray-600">
              {t('intro')}
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-5 gap-8 md:gap-12 lg:gap-16">
            {/* Contact Form — first on mobile, right on desktop */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-1 lg:order-2 lg:col-span-3"
            >
              <ContactForm />
            </motion.div>

            {/* Contact Info + Map — second on mobile, left on desktop */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1 lg:col-span-2"
            >
              <ContactInfo
                initialSettings={initialSettings}
                initialHours={initialHours}
              />

              {/* Map */}
              <div className="mt-6 md:mt-8 rounded-xl overflow-hidden h-48 shadow-sm">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3112.457941794134!2d-9.1497093!3d38.7302524!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x857d063e7e76eb7d%3A0xac2bc01199c43fb2!2sThe%20Happy%20Salad!5e0!3m2!1spt-PT!2spt!4v1795992273023!5m2!1spt-PT!2spt"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title="The Happy Salad Location"
                  className="grayscale hover:grayscale-0 transition-all"
                />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <FAQSection initialFaqs={initialFaqs} />
    </>
  );
}
