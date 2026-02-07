'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import Image from 'next/image';
import ContactForm from '@/components/contact/ContactForm';
import ContactInfo from '@/components/contact/ContactInfo';
import FAQSection from '@/components/contact/FAQSection';

interface ContactPageClientProps {
  initialSettings?: Record<string, string>;
  initialHours?: any;
  initialFaqs?: any[];
}

export default function ContactPageClient({
  initialSettings,
  initialHours,
  initialFaqs,
}: ContactPageClientProps) {
  const t = useTranslations('contact');

  return (
    <>
      {/* Hero Section — matches concept/catering sizing */}
      <section className="relative min-h-[50vh] flex items-center bg-brand-primary overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero/hero-1.jpg"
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
            <h1 className="heading-xl text-white mb-4 md:mb-6">
              {t('title')}
            </h1>
            <p className="text-white/70 text-lg md:text-xl">
              {t('subtitle')}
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
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3112.7838851776307!2d-9.150853!3d38.7323088!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd19339cd149e9c9%3A0x5f6f4e8f6f6f6f6f!2sR.%20S%C3%A3o%20Sebasti%C3%A3o%20da%20Pedreira%2051%20C%2C%201050-208%20Lisboa!5e0!3m2!1sen!2spt!4v1640000000000!5m2!1sen!2spt"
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
