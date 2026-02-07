'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getLocalizedValue } from '@/lib/utils';

interface Category {
  id: string;
  slug: string;
  icon: string | null;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
}

interface CategoryNavProps {
  categories: Category[];
  activeCategory: string;
  onCategoryChange: (slug: string) => void;
  locale: string;
}

export default function CategoryNav({
  categories,
  activeCategory,
  onCategoryChange,
  locale,
}: CategoryNavProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const [hasPeeked, setHasPeeked] = useState(false);

  const updateScrollButtons = useCallback(() => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  }, []);

  // Initial setup + peek animation on mount
  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);

    // Peek animation: scroll right 60px then back (mobile only, one-time)
    const el = scrollRef.current;
    if (el && !hasPeeked && el.scrollWidth > el.clientWidth) {
      const peekTimeout = setTimeout(() => {
        el.scrollTo({ left: 60, behavior: 'smooth' });
        setTimeout(() => {
          el.scrollTo({ left: 0, behavior: 'smooth' });
          setTimeout(updateScrollButtons, 400);
        }, 600);
        setHasPeeked(true);
      }, 800); // Slight delay so user sees the page first

      return () => {
        clearTimeout(peekTimeout);
        window.removeEventListener('resize', updateScrollButtons);
      };
    }

    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [hasPeeked, updateScrollButtons]);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 200;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
      setTimeout(updateScrollButtons, 300);
    }
  };

  // Get icon path - icons are in /images/menu/categories/
  const getIconPath = (icon: string | null) => {
    if (!icon) return null;
    
    // If already correct path, use it
    if (icon.startsWith('/images/menu/categories/')) return icon;
    
    // Extract filename from any path format
    const filename = icon.includes('/') ? icon.split('/').pop() : icon;
    
    return `/images/menu/categories/${filename}`;
  };

  return (
    <div className="sticky top-16 md:top-20 z-30 bg-white border-b border-gray-100 shadow-sm">
      <div className="section-container relative py-4">
        {/* Gradient fade - Left edge */}
        <div
          className={cn(
            'absolute left-0 top-0 bottom-0 w-12 md:w-16 z-10 pointer-events-none transition-opacity duration-300',
            'bg-gradient-to-r from-white via-white/70 to-transparent',
            canScrollLeft ? 'opacity-100' : 'opacity-0'
          )}
        />

        {/* Gradient fade - Right edge */}
        <div
          className={cn(
            'absolute right-0 top-0 bottom-0 w-12 md:w-16 z-10 pointer-events-none transition-opacity duration-300',
            'bg-gradient-to-l from-white via-white/70 to-transparent',
            canScrollRight ? 'opacity-100' : 'opacity-0'
          )}
        />

        {/* Scroll Left Button */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 p-1.5 md:p-2 bg-white/90 shadow-lg rounded-full hover:bg-gray-50 transition-colors flex items-center justify-center"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
          </button>
        )}

        {/* Categories */}
        <div
          ref={scrollRef}
          onScroll={updateScrollButtons}
          className="flex gap-2 md:gap-3 overflow-x-auto scrollbar-hide px-2 md:px-8"
        >
          {categories.map((category) => {
            const isActive = activeCategory === category.slug;
            const iconPath = getIconPath(category.icon);

            return (
              <button
                key={category.id}
                onClick={() => onCategoryChange(category.slug)}
                className={cn(
                  'flex flex-col items-center gap-2 px-4 py-3 rounded-xl whitespace-nowrap transition-all min-w-[80px] md:min-w-[100px]',
                  isActive
                    ? 'bg-brand-accent text-brand-primary shadow-md'
                    : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                )}
              >
                {iconPath && (
                  <div className="relative w-8 h-8 md:w-10 md:h-10">
                    <Image
                      src={iconPath}
                      alt=""
                      fill
                      className={cn(
                        'object-contain transition-all',
                        isActive ? 'filter-brand-primary' : 'opacity-70'
                      )}
                    />
                  </div>
                )}
                <span className={cn(
                  'text-xs md:text-sm font-medium',
                  isActive ? 'font-bold' : ''
                )}>
                  {getLocalizedValue(category, 'name', locale)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Scroll Right Button */}
        {canScrollRight && (
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 p-1.5 md:p-2 bg-white/90 shadow-lg rounded-full hover:bg-gray-50 transition-colors flex items-center justify-center"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4 md:h-5 md:w-5 text-gray-600" />
          </button>
        )}
      </div>
    </div>
  );
}
