'use client';

import Image from 'next/image';
import { cn, getLocalizedValue } from '@/lib/utils';

interface Allergen {
  id: string;
  slug: string;
  icon: string | null;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
}

interface AllergenLegendProps {
  allergens: Allergen[];
  allergensInCurrentCategory: Set<string>;
  locale: string;
}

export default function AllergenLegend({
  allergens,
  allergensInCurrentCategory,
  locale,
}: AllergenLegendProps) {
  if (allergens.length === 0) return null;

  // Get icon path
  const getIconPath = (icon: string | null) => {
    if (!icon) return null;
    if (icon.startsWith('/images/menu/Allergens/')) return icon;
    const filename = icon.includes('/') ? icon.split('/').pop() : icon;
    return `/images/menu/Allergens/${filename}`;
  };

  return (
    <div className="mt-6 py-4 border-t border-gray-100">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {allergens.map((allergen) => {
          const isInCategory = allergensInCurrentCategory.has(allergen.slug);
          const iconPath = getIconPath(allergen.icon);

          return (
            <div
              key={allergen.id}
              className={cn(
                'flex items-center gap-1.5 text-xs transition-all',
                isInCategory
                  ? 'text-brand-accent'
                  : 'text-gray-300'
              )}
              title={getLocalizedValue(allergen, 'name', locale)}
            >
              {iconPath && (
                <Image
                  src={iconPath}
                  alt=""
                  width={20}
                  height={20}
                  className={cn(
                    'w-5 h-5 transition-opacity',
                    isInCategory ? 'opacity-100' : 'opacity-30'
                  )}
                />
              )}
              <span className={cn(
                'font-medium',
                isInCategory && 'text-brand-accent'
              )}>
                {getLocalizedValue(allergen, 'name', locale)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
