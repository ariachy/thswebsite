'use client';

import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import FestiveHat from '@/components/shared/FestiveHat';

export default function MenuHero() {
  const t = useTranslations('menu');

  // Get translation with fallback
  const title = t('title') !== 'menu.title' ? t('title') : 'Our Menu';
  const tagline = t('tagline') !== 'menu.tagline' ? t('tagline') : 'Crave it, Love it, Guilt-free';

  return (
    <section className="bg-white py-12 md:py-16 border-b border-gray-100">
      <div className="section-container text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl md:text-5xl lg:text-6xl font-bold text-brand-primary mb-4"
          style={{ fontFamily: 'var(--font-heading, serif)', fontStyle: 'italic' }}
        >
          {title}
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-gray-600 text-lg md:text-xl mb-6"
        >
          {tagline}
        </motion.p>

        {/* Decorative divider with trademark */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-center gap-4"
        >
          <span className="w-12 h-px bg-brand-accent"></span>
          <span className="relative inline-flex">
            <Image
              src="/images/brand/logos/trademark-dark.png"
              alt="The Happy Salad"
              width={32}
              height={32}
              className="w-8 h-8 object-contain"
            />
            <FestiveHat variant="markSquare" />
          </span>
          <span className="w-12 h-px bg-brand-accent"></span>
        </motion.div>
      </div>
    </section>
  );
}
