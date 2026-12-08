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
  // True when the text is too long for one line even at the smallest size (phones)
  const [wrap, setWrap] = useState(false);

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
      // Room the text really has: the line itself, not the container with its side padding
      const containerWidth = textRef.current.clientWidth;
      
      // Start from a large size and reduce until it fits in one line
      let size = 38; // start at max - bigger default
      const minSize = 13;
      
      // Always measure on one line
      textRef.current.style.whiteSpace = 'nowrap';
      textRef.current.style.fontSize = `${size}px`;
      
      while (textRef.current.scrollWidth > containerWidth && size > minSize) {
        size -= 0.5;
        textRef.current.style.fontSize = `${size}px`;
      }

      // Still too long at the smallest size: use two lines instead of cutting the text off
      const needsWrap = textRef.current.scrollWidth > containerWidth;
      if (needsWrap) size = 15;
      textRef.current.style.whiteSpace = '';
      
      setWrap(needsWrap);
      setFontSize(size);
    };

    fitText();
    window.addEventListener('resize', fitText);
    return () => window.removeEventListener('resize', fitText);
  }, [text]);

  // The whole sentence is shown in one colour. The * marks around words in the
  // text used to switch those words to the accent colour; now they are only removed.
  const renderColoredText = (text: string) => (
    <span className="text-brand-primary">{text.replace(/\*/g, '')}</span>
  );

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
            className={`font-bold leading-snug ${wrap ? 'whitespace-normal' : 'whitespace-nowrap overflow-hidden'}`}
            style={{ fontSize: `${fontSize}px` }}
          >
            {renderColoredText(text)}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
