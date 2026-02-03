'use client';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';

export default function TaglineBar() {
  const t = useTranslations('home.hero');

  return (
    <section className="py-8 md:py-12 bg-brand-secondary">
      <div className="section-container">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold leading-relaxed">
            <span className="text-brand-primary">Happiness, </span>
            <span className="text-brand-accent">positivity </span>
            <span className="text-brand-primary">&amp; </span>
            <span className="text-brand-primary">awesomeness </span>
            <span className="text-brand-primary">in our </span>
            <span className="text-brand-accent">exotic options!</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}
