'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { Utensils, Users, Truck, Clock } from 'lucide-react';
import CateringForm from '@/components/catering/CateringForm';

const features = [
  {
    icon: Utensils,
    titleKey: 'fresh',
  },
  {
    icon: Users,
    titleKey: 'custom',
  },
  {
    icon: Truck,
    titleKey: 'delivery',
  },
];

export default function CateringPage() {
  const t = useTranslations('catering');

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-[40vh] flex items-center bg-brand-primary overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/hero/hero-1.jpg"
            alt="Catering"
            fill
            className="object-cover opacity-20"
          />
        </div>
        <div className="section-container relative z-10 py-16 md:py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="badge badge-accent mb-4">
              <Clock className="w-4 h-4 mr-1" />
              {t('subtitle')}
            </span>
            <h1 className="heading-xl text-white mb-6">{t('heroTitle')}</h1>
            <p className="text-white/70 text-lg md:text-xl">{t('heroSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Main Content */}
      <section className="page-section bg-gray-50">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
            {/* Left - Info */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="heading-lg text-brand-primary mb-6">
                Big Events, Fresh Food
              </h2>
              <p className="text-gray-600 leading-relaxed mb-8">
                {t('description')}
              </p>

              {/* Features */}
              <div className="space-y-6">
                {features.map((feature, index) => (
                  <motion.div
                    key={feature.titleKey}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-4"
                  >
                    <div className="w-12 h-12 bg-brand-accent/20 rounded-xl flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-6 h-6 text-brand-accent" />
                    </div>
                    <div>
                      <h3 className="font-bold text-brand-primary mb-1">
                        {t(`features.${feature.titleKey}.title`)}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {t(`features.${feature.titleKey}.description`)}
                      </p>
                    </div>
                  </motion.div>
                ))}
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
                    src="/images/menu/asian-fusion.jpg"
                    alt="Catering preview"
                    fill
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-primary/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="text-white text-lg font-bold">
                      Perfect for any occasion
                    </p>
                    <p className="text-white/70 text-sm">
                      Corporate events • Private parties • Office lunches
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
            Can't wait? Order for yourself right now!
          </p>
          <a
            href="https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary"
          >
            Order on Uber Eats
          </a>
        </div>
      </section>
    </>
  );
}
