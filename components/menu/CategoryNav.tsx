'use client';

import { useRef, useState, useEffect } from 'react';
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

  const updateScrollButtons = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, []);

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

  // Get icon path - icons are in /images/menu/Categories/
  const getIconPath = (icon: string | null) => {
    if (!icon) return null;
    
    // If already correct path, use it
    if (icon.startsWith('/images/menu/Categories/')) return icon;
    
    // Extract filename from any path format
    const filename = icon.includes('/') ? icon.split('/').pop() : icon;
    
    return `/images/menu/Categories/${filename}`;
  };

  return (
    <div className="sticky top-16 md:top-20 z-30 bg-white border-b border-gray-100 shadow-sm">
      <div className="section-container relative py-4">
        {/* Scroll Left Button */}
        {canScrollLeft && (
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white shadow-lg rounded-full hover:bg-gray-50 transition-colors hidden md:flex"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-5 w-5 text-gray-600" />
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
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 p-2 bg-white shadow-lg rounded-full hover:bg-gray-50 transition-colors hidden md:flex"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-5 w-5 text-gray-600" />
          </button>
        )}
      </div>
    </div>
  );
}
