'use client';

import { cn, getLocalizedValue } from '@/lib/utils';
import IconDisplay from '@/components/ui/IconDisplay';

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

  return (
    <div className="mt-6 py-4 border-t border-gray-100">
      <div className="flex flex-wrap items-center justify-center gap-4">
        {allergens.map((allergen) => {
          const isInCategory = allergensInCurrentCategory.has(allergen.slug);

          return (
            <div
              key={allergen.id}
              className={cn(
                'flex items-center gap-1.5 text-xs transition-all',
                isInCategory
                  ? 'text-brand-accent'
                  : 'text-gray-300'
              )}
              title={getLocalizedValue(allergen as unknown as Record<string, unknown>, 'name', locale)}
            >
              <div className={cn(
                'transition-opacity',
                isInCategory ? 'opacity-100' : 'opacity-30'
              )}>
                <IconDisplay
                  icon={allergen.icon}
                  alt={getLocalizedValue(allergen as unknown as Record<string, unknown>, 'name', locale)}
                  size={20}
                />
              </div>
              <span className={cn(
                'font-medium',
                isInCategory && 'text-brand-accent'
              )}>
                {getLocalizedValue(allergen as unknown as Record<string, unknown>, 'name', locale)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
