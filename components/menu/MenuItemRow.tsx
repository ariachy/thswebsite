'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import { cn, getLocalizedValue, formatPrice } from '@/lib/utils';
import IconDisplay from '@/components/ui/IconDisplay';

interface DietaryTag {
  id: string;
  slug: string;
  icon: string | null;
  color: string | null;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
}

interface Allergen {
  id: string;
  slug: string;
  icon: string | null;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
}

interface MenuItem {
  id: string;
  slug: string;
  price: number;
  upgradePrice: number | null;
  image: string | null;
  showNutrition: boolean;
  calories: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
  dietaryTags: DietaryTag[];
  allergens: Allergen[];
}

interface MenuSettings {
  showPrices: boolean;
  showNutrition: boolean;
}

interface OrderingSettings {
  enabled: boolean;
  url: string;
  buttonText: Record<string, string>;
}

interface MenuItemRowProps {
  item: MenuItem;
  locale: string;
  index: number;
  menuSettings: MenuSettings;
  orderingSettings: OrderingSettings;
  /** Icon of the item's category, shown when the item has no photo */
  fallbackIcon?: string | null;
}

export default function MenuItemRow({
  item,
  locale,
  index,
  menuSettings,
  orderingSettings,
  fallbackIcon,
}: MenuItemRowProps) {
  const t = useTranslations('menu');
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const name = getLocalizedValue(item as unknown as Record<string, unknown>, 'name', locale);
  const description = getLocalizedValue(item as unknown as Record<string, unknown>, 'description', locale);

  // Safe translation getter with fallback
  const getText = (key: string, fallback: string) => {
    try {
      const value = t(key);
      // If translation returns the key itself, use fallback
      if (!value || value === key || value.startsWith('menu.')) {
        return fallback;
      }
      return value;
    } catch {
      return fallback;
    }
  };

  const labels = {
    orderNow: getText('orderNow', 'Order Now'),
    kcal: getText('kcal', 'kcal'),
    protein: getText('protein', 'protein'),
    carbs: getText('carbs', 'carbs'),
    fat: getText('fat', 'fat'),
    grande: getText('grande', 'Grande'),
  };

  const showNutritionFacts =
    menuSettings.showNutrition &&
    item.showNutrition &&
    (item.calories || item.protein || item.carbs || item.fat);

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-xl border border-gray-100 overflow-hidden md:h-full"
    >
      {/* From tablet width up, every card in a category has the height of the tallest one
          (the list is a grid with equal rows) and the photo fills the card top to bottom */}
      <div className="flex flex-col md:flex-row md:h-full">
        {/* Image */}
        <div className="relative w-full md:w-64 lg:w-72 flex-shrink-0 md:flex">
          <div className="aspect-[4/3] md:aspect-auto md:flex-1 md:min-h-[12rem] lg:min-h-[13.5rem] relative overflow-hidden bg-gray-50">
            {item.image && !imageError ? (
              <>
                {!imageLoaded && (
                  <div className="absolute inset-0 bg-gradient-to-br from-gray-100 to-gray-200 animate-pulse" />
                )}
                <Image
                  src={item.image}
                  alt={name}
                  fill
                  className={cn(
                    'object-cover transition-all duration-500',
                    imageLoaded ? 'opacity-100' : 'opacity-0'
                  )}
                  sizes="(max-width: 768px) 100vw, 288px"
                  onLoad={() => setImageLoaded(true)}
                  onError={() => setImageError(true)}
                />
              </>
            ) : (
              // No photo: show the category's icon (a cup for hot drinks, a glass
              // for wines...) over a faint salad bowl, instead of an empty box
              <div className="relative w-full h-full bg-gradient-to-br from-brand-secondary/30 to-brand-secondary/10 flex items-center justify-center overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/menu/Categories/salad-icon.svg"
                  alt=""
                  aria-hidden="true"
                  className="absolute -right-8 -bottom-8 w-44 h-44 opacity-[0.08] pointer-events-none select-none"
                />
                {fallbackIcon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={fallbackIcon} alt="" aria-hidden="true" className="relative w-20 h-20 md:w-24 md:h-24 opacity-80" />
                ) : (
                  <span className="relative text-5xl">🥗</span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 p-5 flex flex-col">
          {/* Title Row - Name + Allergen Icons */}
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-2xl md:text-3xl font-bold text-brand-primary uppercase tracking-wide">
              {name}
            </h3>

            {/* Allergen Icons - inline with title */}
            {item.allergens.length > 0 && (
              <div className="flex items-center gap-1.5">
                {item.allergens.map((allergen) => (
                  <div 
                    key={allergen.id}
                    className="opacity-70 hover:opacity-100 transition-opacity"
                  >
                    <IconDisplay
                      icon={allergen.icon}
                      alt={getLocalizedValue(allergen as unknown as Record<string, unknown>, 'name', locale)}
                      size={20}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Dietary Tags - Badges below title */}
          {item.dietaryTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-3">
              {item.dietaryTags.map((tag) => (
                <span
                  key={tag.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium"
                  style={{
                    backgroundColor: tag.color ? `${tag.color}20` : '#e8f5e9',
                    color: tag.color || '#2e7d32',
                  }}
                >
                  {/* Show icon if it's an emoji, otherwise just show name */}
                  {tag.icon && !tag.icon.startsWith('/') && !tag.icon.startsWith('http') && (
                    <span>{tag.icon}</span>
                  )}
                  {getLocalizedValue(tag as unknown as Record<string, unknown>, 'name', locale)}
                </span>
              ))}
            </div>
          )}

          {/* Price Line */}
          <div className="flex items-center gap-3 mb-4">
            {menuSettings.showPrices && (
              <span className="text-lg font-semibold text-brand-primary">
                {formatPrice(item.price)}
              </span>
            )}

            {/* Upgrade Price Badge */}
            {item.upgradePrice && menuSettings.showPrices && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-brand-secondary/60 text-brand-primary text-xs font-medium rounded-md">
                <svg 
                  className="w-3.5 h-3.5" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" 
                  />
                </svg>
                {labels.grande} +{formatPrice(item.upgradePrice)}
              </span>
            )}
          </div>

          {/* Description */}
          {description && (
            <p className="text-gray-500 text-sm mb-4 flex-grow line-clamp-2">
              {description}
            </p>
          )}

          {/* Bottom Section: Nutrition Circles + Order Button */}
          <div className="flex flex-col gap-4 mt-auto">
            {/* Nutrition Facts - Circle Cards */}
            {showNutritionFacts && (
              <div className="flex items-center gap-2">
                {item.calories && (
                  <div className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-gray-50 border border-gray-100">
                    <span className="text-sm font-bold text-gray-700">{item.calories}</span>
                    <span className="text-[10px] text-gray-500">{labels.kcal}</span>
                  </div>
                )}
                {item.protein && (
                  <div className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-gray-50 border border-gray-100">
                    <span className="text-sm font-bold text-gray-700">{item.protein}g</span>
                    <span className="text-[10px] text-gray-500">{labels.protein}</span>
                  </div>
                )}
                {item.carbs && (
                  <div className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-gray-50 border border-gray-100">
                    <span className="text-sm font-bold text-gray-700">{item.carbs}g</span>
                    <span className="text-[10px] text-gray-500">{labels.carbs}</span>
                  </div>
                )}
                {item.fat && (
                  <div className="flex flex-col items-center justify-center w-14 h-14 rounded-full bg-gray-50 border border-gray-100">
                    <span className="text-sm font-bold text-gray-700">{item.fat}g</span>
                    <span className="text-[10px] text-gray-500">{labels.fat}</span>
                  </div>
                )}

                {/* Order Button - inline on desktop */}
                {orderingSettings.enabled && orderingSettings.url && (
                  <a
                    href={orderingSettings.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-auto hidden md:inline-flex items-center justify-center px-5 py-2 border border-brand-primary text-brand-primary text-sm font-medium rounded-full hover:bg-brand-primary hover:text-white transition-colors"
                  >
                    {orderingSettings.buttonText[locale] || labels.orderNow}
                  </a>
                )}
              </div>
            )}

            {/* Order Button - full width on mobile, or if no nutrition */}
            {orderingSettings.enabled && orderingSettings.url && (
              <a
                href={orderingSettings.url}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(
                  'inline-flex items-center justify-center px-5 py-2 border border-brand-primary text-brand-primary text-sm font-medium rounded-full hover:bg-brand-primary hover:text-white transition-colors',
                  showNutritionFacts ? 'md:hidden' : ''
                )}
              >
                {orderingSettings.buttonText[locale] || labels.orderNow}
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}
