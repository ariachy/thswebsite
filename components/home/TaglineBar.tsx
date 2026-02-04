'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { motion } from 'framer-motion';

interface TaglineData {
  text_en: string;
  text_pt: string;
  text_fr: string;
  text_it: string;
}

const defaultTagline: TaglineData = {
  text_en: 'Happiness, *positivity* & awesomeness in our *exotic options*!',
  text_pt: 'Felicidade, *positividade* e incrível nas nossas *opções exóticas*!',
  text_fr: 'Bonheur, *positivité* et excellence dans nos *options exotiques*!',
  text_it: 'Felicità, *positività* e meraviglia nelle nostre *opzioni esotiche*!',
};

export default function TaglineBar() {
  const locale = useLocale();
  const [tagline, setTagline] = useState<TaglineData>(defaultTagline);

  useEffect(() => {
    const fetchTagline = async () => {
      try {
        const res = await fetch('/api/content/blocks?page=home&section=tagline');
        if (res.ok) {
          const data = await res.json();
          if (data && data.text_en) {
            setTagline(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch tagline:', error);
      }
    };

    fetchTagline();
  }, []);

  const text = tagline[`text_${locale}` as keyof TaglineData] || tagline.text_en;

  // Parse text to add accent colors
  // Words wrapped in *asterisks* will be accent colored
  const renderColoredText = (text: string) => {
    const parts = text.split(/(\*[^*]+\*)/g);
    
    return parts.map((part, index) => {
      if (part.startsWith('*') && part.endsWith('*')) {
        return (
          <span key={index} className="text-brand-accent">
            {part.slice(1, -1)}
          </span>
        );
      }
      return (
        <span key={index} className="text-brand-primary">
          {part}
        </span>
      );
    });
  };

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
            {renderColoredText(text)}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
