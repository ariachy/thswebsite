'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Heart, Leaf, Sun, Utensils } from 'lucide-react';

// Helper to get localized field with fallback
function getLocalized(data: any, field: string, locale: string, fallback: string = ''): string {
  if (!data) return fallback;
  return data[`${field}_${locale}`] || data[`${field}_en`] || fallback;
}

// Default values icons (content comes from DB or translations)
const valueIcons = [Leaf, Heart, Sun, Utensils];

export default function ConceptPage() {
  const t = useTranslations('concept');
  const locale = useLocale();
  
  // Database content state
  const [hero, setHero] = useState<any>(null);
  const [story, setStory] = useState<any>(null);
  const [values, setValues] = useState<any[]>([]);
  
  // Section visibility
  const [hideHero, setHideHero] = useState(false);
  const [hideStory, setHideStory] = useState(false);
  const [hideValues, setHideValues] = useState(false);

  useEffect(() => {
    // Fetch hero section from database
    fetch('/api/content/pages?page=concept&section=hero')
      .then(res => res.json())
      .then(data => {
        if (data?.active === false) {
          setHideHero(true);
        } else if (data?.id) {
          setHero(data);
        }
      })
      .catch(() => {});

    // Fetch story section from database
    fetch('/api/content/pages?page=concept&section=story')
      .then(res => res.json())
      .then(data => {
        if (data?.active === false) {
          setHideStory(true);
        } else if (data?.id) {
          setStory(data);
        }
      })
      .catch(() => {});

    // Fetch values/features from database
    fetch('/api/content/features?section=concept_values')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          setValues(data);
        }
      })
      .catch(() => {});
  }, []);

  // ============================================
  // HERO CONTENT - Database → Translation fallback
  // ============================================
  const heroContent = {
    badge: hero ? getLocalized(hero, 'badge', locale, t('subtitle')) : t('subtitle'),
    title: hero ? getLocalized(hero, 'title', locale, t('heroTitle')) : t('heroTitle'),
    subtitle: hero ? getLocalized(hero, 'subtitle', locale, t('heroSubtitle')) : t('heroSubtitle'),
    backgroundImage: hero?.backgroundImage || '/images/hero/concept/banner-bg.webp',
  };

  // ============================================
  // STORY CONTENT - Database → Hardcoded fallback
  // ============================================
  const defaultStoryParagraphs = [
    'The Happy Salad was born from a simple belief: eating healthy should make you happy, not deprived. Too often, "healthy food" meant boring, tasteless meals that left you unsatisfied.',
    'We set out to change that. Starting in Lisbon, we created a menu that proves fresh, nutritious food can be exciting, flavorful, and completely crave-worthy.',
    'Every salad, bowl, and wrap is crafted with intention — bold flavors, quality ingredients, and combinations that surprise and delight. Because we believe you deserve food that\'s good for your body AND your soul.',
  ];

  const storyContent = {
    title: story ? getLocalized(story, 'title', locale, 'Our Story') : 'Our Story',
    paragraphs: story && getLocalized(story, 'content', locale, '')
      ? getLocalized(story, 'content', locale, '').split('\n\n').filter(Boolean)
      : defaultStoryParagraphs,
  };

  // ============================================
  // VALUES CONTENT - Database → Hardcoded fallback
  // ============================================
  const defaultValues = [
    { title: 'Fresh First', description: 'Every ingredient is selected for freshness. We prep daily to ensure you get the best quality in every bite.' },
    { title: 'Made with Love', description: 'We believe food tastes better when it\'s made with passion. Every bowl is crafted with care by our dedicated team.' },
    { title: 'Guilt-Free Joy', description: 'Healthy eating shouldn\'t feel like a sacrifice. We create meals that satisfy your cravings without compromise.' },
    { title: 'Real Flavors', description: 'No bland salads here. We use bold spices, creative dressings, and unexpected combinations that excite your palate.' },
  ];

  const valuesContent = values.length > 0
    ? values.map((v, i) => ({
        icon: valueIcons[i % valueIcons.length],
        title: getLocalized(v, 'title', locale, defaultValues[i % defaultValues.length]?.title || ''),
        description: getLocalized(v, 'description', locale, defaultValues[i % defaultValues.length]?.description || ''),
      }))
    : defaultValues.map((v, i) => ({
        icon: valueIcons[i],
        title: v.title,
        description: v.description,
      }));

  return (
    <>
      {/* Hero Section */}
      {!hideHero && (
        <section className="relative min-h-[50vh] flex items-center bg-brand-primary overflow-hidden">
          <div className="absolute inset-0">
            <Image
              src={heroContent.backgroundImage}
              alt="Fresh ingredients"
              fill
              className="object-cover opacity-30"
            />
          </div>
          <div className="section-container relative z-10 py-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-3xl mx-auto"
            >
              <span className="badge badge-accent mb-4">{heroContent.badge}</span>
              <h1 className="heading-xl text-white mb-6">{heroContent.title}</h1>
              <p className="text-white/70 text-lg md:text-xl">{heroContent.subtitle}</p>
            </motion.div>
          </div>
        </section>
      )}

      {/* Story Section */}
      {!hideStory && (
        <section className="page-section bg-white">
          <div className="section-container">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="heading-lg text-brand-primary mb-6">
                  {storyContent.title}
                </h2>
                <div className="space-y-4 text-gray-600 leading-relaxed">
                  {storyContent.paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="relative"
              >
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-4">
                    <div className="aspect-[4/5] relative rounded-2xl overflow-hidden shadow-brand">
                      <Image src="/images/menu/caesar-supreme.jpg" alt="Fresh salad" fill className="object-cover" />
                    </div>
                    <div className="aspect-square relative rounded-2xl overflow-hidden shadow-brand bg-brand-accent flex items-center justify-center">
                      <span className="text-6xl">🥗</span>
                    </div>
                  </div>
                  <div className="space-y-4 pt-8">
                    <div className="aspect-square relative rounded-2xl overflow-hidden shadow-brand">
                      <Image src="/images/menu/mediterranean-bowl.jpg" alt="Healthy bowl" fill className="object-cover" />
                    </div>
                    <div className="aspect-[4/5] relative rounded-2xl overflow-hidden shadow-brand">
                      <Image src="/images/menu/chicken-wrap.jpg" alt="Delicious wrap" fill className="object-cover" />
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-brand-secondary rounded-full -z-10" />
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* Values Section */}
      {!hideValues && (
        <section className="page-section bg-brand-secondary">
          <div className="section-container">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="heading-lg text-brand-primary mb-4">What We Stand For</h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                These values guide everything we do, from sourcing ingredients to crafting your meal.
              </p>
            </motion.div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {valuesContent.map((value, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-brand transition-shadow"
                >
                  <div className="w-12 h-12 bg-brand-accent/20 rounded-xl flex items-center justify-center mb-4">
                    <value.icon className="w-6 h-6 text-brand-accent" />
                  </div>
                  <h3 className="font-bold text-brand-primary mb-2">{value.title}</h3>
                  <p className="text-gray-600 text-sm">{value.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Sustainability Teaser */}
      <section className="page-section bg-brand-primary">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="badge badge-accent mb-4">🌱 Coming Soon</span>
              <h2 className="heading-lg text-white mb-4">
                Know Your Carbon Footprint
              </h2>
              <p className="text-white/70 leading-relaxed mb-6">
                We're working on bringing carbon footprint labels to every menu item. 
                Because making informed choices about what we eat is one small way we can 
                all contribute to a healthier planet.
              </p>
              <div className="flex flex-wrap gap-3">
                <span className="badge carbon-low">🌱 Low Carbon</span>
                <span className="badge carbon-medium">🌿 Medium</span>
                <span className="badge carbon-high">🍂 Higher</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-square max-w-md mx-auto"
            >
              <div className="absolute inset-0 bg-brand-secondary/20 rounded-full" />
              <div className="absolute inset-8 bg-brand-secondary/30 rounded-full" />
              <div className="absolute inset-16 bg-brand-accent/20 rounded-full flex items-center justify-center">
                <Leaf className="w-16 h-16 text-brand-accent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-brand-accent">
        <div className="section-container text-center">
          <h2 className="heading-md text-brand-primary mb-4">
            Ready to Taste the Difference?
          </h2>
          <p className="text-brand-primary/70 mb-8 max-w-xl mx-auto">
            Experience fresh, flavorful, guilt-free meals delivered right to your door.
          </p>
          <a
            href="https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            Order Now on Uber Eats
          </a>
        </div>
      </section>
    </>
  );
}
