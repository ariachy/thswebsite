'use client';

import { useEffect, useState, useRef } from 'react';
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

interface TaglineBarProps {
  initialData?: any;
}

export default function TaglineBar({ initialData }: TaglineBarProps) {
  const locale = useLocale();
  const [tagline, setTagline] = useState<TaglineData>(
    initialData && initialData.title_en ? { ...defaultTagline, ...initialData } : defaultTagline
  );
  const textRef = useRef<HTMLParagraphElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState(16);

  useEffect(() => {
    if (initialData) return;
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

  // Auto-fit text to container width on one line
  useEffect(() => {
    const fitText = () => {
      if (!textRef.current || !containerRef.current) return;
      const containerWidth = containerRef.current.offsetWidth;
      
      // Start from a large size and reduce until it fits in one line
      let size = 38; // start at max - bigger default
      const minSize = 13;
      
      textRef.current.style.fontSize = `${size}px`;
      
      while (textRef.current.scrollWidth > containerWidth && size > minSize) {
        size -= 0.5;
        textRef.current.style.fontSize = `${size}px`;
      }
      
      setFontSize(size);
    };

    fitText();
    window.addEventListener('resize', fitText);
    return () => window.removeEventListener('resize', fitText);
  }, [text]);

  // Parse text to add accent colors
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
    <section className="py-2.5 sm:py-4 md:py-8 bg-brand-secondary">
      <div className="section-container" ref={containerRef}>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <p
            ref={textRef}
            className="font-bold leading-snug whitespace-nowrap overflow-hidden"
            style={{ fontSize: `${fontSize}px` }}
          >
            {renderColoredText(text)}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
