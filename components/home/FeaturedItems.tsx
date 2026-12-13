'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { ChevronRight, Leaf } from 'lucide-react';
import { useRef, useState, useEffect } from 'react';
import { localizeHref } from '@/lib/localize-href';

interface MenuItem {
  id: string;
  slug: string;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  description_en: string | null;
  description_pt: string | null;
  description_fr: string | null;
  description_it: string | null;
  image: string | null;
  featured: boolean;
  calories: number | null;
  protein: number | null;
  carbonKg: number | null;
  carbonLabel: 'low' | 'medium' | 'high' | null;
  category: {
    slug: string;
  };
}

interface FeaturedItem {
  id: string;
  name: string;
  description: string;
  image: string;
  category: string;
  href: string;
  showNutrition?: boolean;
  calories?: number;
  protein?: number;
  showCarbon?: boolean;
  carbonKg?: number;
  carbonLabel?: 'low' | 'medium' | 'high';
}

const fallbackItems: FeaturedItem[] = [
  {
    id: '1',
    name: 'Kalius Caesar',
    description: 'Our signature caesar salad with crispy romaine, parmesan, and homemade dressing',
    image: '/images/menu/items/salads/KALIUS-CAESAR.webp',
    category: 'salads',
    href: '/menu#salads',
  },
  {
    id: '2',
    name: 'Portobowlo',
    description: 'Hearty portobello mushrooms with fresh greens and savory toppings',
    image: '/images/menu/items/salads/Portobowlo.webp',
    category: 'salads',
    href: '/menu#salads',
  },
  {
    id: '3',
    name: 'Poke-Mon',
    description: 'Hawaiian-inspired poke bowl with fresh ingredients and bold flavors',
    image: '/images/menu/items/salads/POKE-MON.webp',
    category: 'salads',
    href: '/menu#salads',
  },
  {
    id: '4',
    name: 'A La Mexicana',
    description: 'Vibrant Mexican-style salad with spicy kick and fresh cilantro',
    image: '/images/menu/items/salads/A-LA-MEXICANA.webp',
    category: 'salads',
    href: '/menu#salads',
  },
];

function CarbonBadge({ kg, label }: { kg: number; label: 'low' | 'medium' | 'high' }) {
  const labels = {
    low: { text: 'Low Carbon', class: 'carbon-low' },
    medium: { text: 'Medium', class: 'carbon-medium' },
    high: { text: 'Higher', class: 'carbon-high' },
  };

  return (
    <span className={`badge text-xs ${labels[label].class}`}>
      <Leaf className="w-3 h-3 mr-1" />
      {labels[label].text} ({kg}kg)
    </span>
  );
}

interface FeaturedItemsProps {
  initialItems?: any[];
}

export default function FeaturedItems({ initialItems }: FeaturedItemsProps) {
  const t = useTranslations('home.featured');
  const locale = useLocale();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const mapItems = (data: any[]): FeaturedItem[] =>
    data.map((item) => ({
      id: item.id,
      name: (item[`name_${locale}`] as string) || item.name_en || item.name || '',
      description: (item[`description_${locale}`] as string) || item.description_en || item.description || '',
      image: item.image || '/images/menu/items/salads/KALIUS-CAESAR.webp',
      category: item.category?.slug || item.category || 'menu',
      href: item.href || `/menu#${item.category?.slug || item.category || 'menu'}`,
      showNutrition: !!(item.calories || item.protein),
      calories: item.calories || undefined,
      protein: item.protein || undefined,
      showCarbon: !!item.carbonKg,
      carbonKg: item.carbonKg || undefined,
      carbonLabel: item.carbonLabel || undefined,
    }));

  const [items, setItems] = useState<FeaturedItem[]>(
    initialItems && initialItems.length > 0 ? mapItems(initialItems) : fallbackItems
  );
  const [isLoading, setIsLoading] = useState(!(initialItems && initialItems.length > 0));

  useEffect(() => {
    if (initialItems && initialItems.length > 0) { setIsLoading(false); return; }
    const fetchFeaturedItems = async () => {
      try {
        const response = await fetch('/api/menu/featured');
        if (response.ok) {
          const data: MenuItem[] = await response.json();
          
          if (data && data.length > 0) {
            setItems(mapItems(data));
          }
        }
      } catch (error) {
        console.error('Failed to fetch featured items:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFeaturedItems();
  }, [locale]);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener('resize', checkScroll);
    return () => window.removeEventListener('resize', checkScroll);
  }, []);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 260;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section className="page-section bg-brand-secondary-light">
      <div className="section-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-5 sm:mb-8 md:mb-10"
        >
          <h2 className="heading-lg text-brand-primary">
            {t('title')}
          </h2>
        </motion.div>

        {/* Carousel Container */}
        <div className="relative">
          {/* Scroll Buttons */}
          {canScrollLeft && (
            <button
              onClick={() => scroll('left')}
              className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 z-10 w-12 h-12 
                       bg-white shadow-brand rounded-full flex items-center justify-center 
                       hover:bg-brand-accent hover:text-white transition-all duration-300 
                       hidden lg:flex"
              aria-label="Scroll left"
            >
              <ChevronRight className="w-6 h-6 rotate-180" />
            </button>
          )}
          
          {canScrollRight && (
            <button
              onClick={() => scroll('right')}
              className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 z-10 w-12 h-12 
                       bg-white shadow-brand rounded-full flex items-center justify-center 
                       hover:bg-brand-accent hover:text-white transition-all duration-300 
                       hidden lg:flex"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}

          {/* Loading state */}
          {isLoading && (
            <div className="flex gap-4 md:gap-6 overflow-hidden pb-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex-shrink-0 w-[220px] sm:w-[260px] md:w-[300px] lg:w-[320px] animate-pulse">
                  <div className="aspect-[4/3] rounded-2xl bg-gray-200 mb-3" />
                  <div className="h-5 bg-gray-200 rounded mb-2 w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                </div>
              ))}
            </div>
          )}

          {/* Items Carousel - FIX #6: smaller cards on mobile, centered with proper padding */}
          {!isLoading && (
            <div
              ref={scrollRef}
              onScroll={checkScroll}
              className="flex gap-4 md:gap-6 overflow-x-auto scrollbar-hide pb-4 snap-x snap-mandatory"
            >
              {items.map((item, index) => (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex-shrink-0 w-[220px] sm:w-[260px] md:w-[300px] lg:w-[320px] snap-start"
                >
                  <Link href={localizeHref(item.href, locale)} className="group block">
                    {/* Image - FIX #6: slightly smaller aspect ratio on mobile */}
                    <div className="relative aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden mb-3 sm:mb-4 shadow-brand">
                      <Image
                        src={item.image}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        sizes="(max-width: 640px) 220px, (max-width: 768px) 260px, 320px"
                      />
                      {item.showCarbon && item.carbonKg && item.carbonLabel && (
                        <div className="absolute top-2 left-2 sm:top-3 sm:left-3">
                          <CarbonBadge kg={item.carbonKg} label={item.carbonLabel} />
                        </div>
                      )}
                    </div>
                    
                    {/* Text */}
                    <h3 className="text-sm sm:text-base md:text-lg font-bold text-brand-primary mb-1 sm:mb-2 group-hover:text-brand-accent transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-gray-600 text-xs sm:text-sm md:text-base line-clamp-2 mb-2 sm:mb-3">
                      {item.description}
                    </p>

                    {item.showNutrition && item.calories && (
                      <div className="flex items-center gap-3 text-xs text-gray-500">
                        <span className="font-medium">{item.calories} kcal</span>
                        {item.protein && (
                          <>
                            <span>•</span>
                            <span>{item.protein}g protein</span>
                          </>
                        )}
                      </div>
                    )}
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* View Full Menu - FIX #7: reduced top margin */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-4 sm:mt-6 md:mt-8 text-center"
        >
          <Link
            href={localizeHref('/menu', locale)}
            className="btn-secondary text-xs sm:text-sm"
          >
            {t('viewMenu')}
            <ChevronRight className="w-4 h-4 ml-1.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
