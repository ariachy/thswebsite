'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, X, Filter } from 'lucide-react';
import { cn, getLocalizedValue } from '@/lib/utils';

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

interface MenuFiltersProps {
  dietaryTags: DietaryTag[];
  allergens: Allergen[];
  selectedDietaryTags: string[];
  excludedAllergens: string[];
  onDietaryTagToggle: (slug: string) => void;
  onAllergenToggle: (slug: string) => void;
  onClearFilters: () => void;
  locale: string;
}

export default function MenuFilters({
  dietaryTags,
  allergens,
  selectedDietaryTags,
  excludedAllergens,
  onDietaryTagToggle,
  onAllergenToggle,
  onClearFilters,
  locale,
}: MenuFiltersProps) {
  const t = useTranslations('menu');
  const [showAllergenDropdown, setShowAllergenDropdown] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const activeFiltersCount = selectedDietaryTags.length + excludedAllergens.length;

  // Translation helpers with fallbacks
  const getText = (key: string, fallback: string) => {
    const value = t(key);
    return value.startsWith('menu.') ? fallback : value;
  };

  const labels = {
    freeFrom: getText('freeFrom', 'Free from...'),
    clearFilters: getText('clearFilters', 'Clear filters'),
    filters: getText('filters', 'Filters'),
    dietary: getText('dietary', 'Dietary'),
    applyFilters: getText('applyFilters', 'Apply'),
  };

  // Get icon path for dietary/allergen icons
  const getIconPath = (icon: string | null, type: 'dietary' | 'allergen') => {
    if (!icon) return null;
    
    // If already correct path, use it
    if (icon.startsWith('/images/menu/Allergens/')) return icon;
    
    // Extract filename from any path format
    const filename = icon.includes('/') ? icon.split('/').pop() : icon;
    
    return `/images/menu/Allergens/${filename}`;
  };

  return (
    <>
      {/* Desktop Filters */}
      <div className="hidden md:flex items-center gap-4 py-4 flex-wrap">
        {/* Dietary Tags */}
        <div className="flex items-center gap-2 flex-wrap">
          {dietaryTags.map((tag) => {
            const isSelected = selectedDietaryTags.includes(tag.slug);
            const iconPath = getIconPath(tag.icon, 'dietary');

            return (
              <button
                key={tag.id}
                onClick={() => onDietaryTagToggle(tag.slug)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all',
                  isSelected
                    ? 'bg-brand-primary text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {iconPath && (
                  <Image
                    src={iconPath}
                    alt=""
                    width={20}
                    height={20}
                    className={cn('w-5 h-5', isSelected && 'brightness-0 invert')}
                  />
                )}
                {getLocalizedValue(tag, 'name', locale)}
              </button>
            );
          })}
        </div>

        {/* Allergen Dropdown */}
        {allergens.length > 0 && (
          <div className="relative">
            <button
              onClick={() => setShowAllergenDropdown(!showAllergenDropdown)}
              className={cn(
                'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all',
                excludedAllergens.length > 0
                  ? 'bg-red-100 text-red-700'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              {labels.freeFrom}
              {excludedAllergens.length > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">
                  {excludedAllergens.length}
                </span>
              )}
              <ChevronDown
                className={cn('h-4 w-4 transition-transform', showAllergenDropdown && 'rotate-180')}
              />
            </button>

            <AnimatePresence>
              {showAllergenDropdown && (
                <>
                  {/* Backdrop */}
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowAllergenDropdown(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-lg p-4 z-20 min-w-[220px]"
                  >
                    {allergens.map((allergen) => {
                      const isExcluded = excludedAllergens.includes(allergen.slug);
                      const iconPath = getIconPath(allergen.icon, 'allergen');

                      return (
                        <label
                          key={allergen.id}
                          className="flex items-center gap-3 py-2 cursor-pointer hover:bg-gray-50 px-2 rounded-lg"
                        >
                          <input
                            type="checkbox"
                            checked={isExcluded}
                            onChange={() => onAllergenToggle(allergen.slug)}
                            className="w-4 h-4 rounded border-gray-300 text-red-500 focus:ring-red-500"
                          />
                          {iconPath && (
                            <Image
                              src={iconPath}
                              alt=""
                              width={20}
                              height={20}
                              className="w-5 h-5"
                            />
                          )}
                          <span className="text-sm">{getLocalizedValue(allergen, 'name', locale)}</span>
                        </label>
                      );
                    })}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Clear Filters */}
        {activeFiltersCount > 0 && (
          <button
            onClick={onClearFilters}
            className="text-sm text-gray-500 hover:text-gray-700 underline"
          >
            {labels.clearFilters}
          </button>
        )}
      </div>

      {/* Mobile Filter Button */}
      <div className="md:hidden py-3">
        <button
          onClick={() => setShowMobileFilters(true)}
          className={cn(
            'flex items-center gap-2 px-4 py-3 rounded-full text-sm font-medium w-full justify-center',
            activeFiltersCount > 0 ? 'bg-brand-primary text-white' : 'bg-gray-100 text-gray-700'
          )}
        >
          <Filter className="h-4 w-4" />
          {labels.filters}
          {activeFiltersCount > 0 && (
            <span className="bg-white text-brand-primary text-xs px-2 py-0.5 rounded-full">
              {activeFiltersCount}
            </span>
          )}
        </button>
      </div>

      {/* Mobile Filter Modal */}
      <AnimatePresence>
        {showMobileFilters && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 md:hidden"
            onClick={() => setShowMobileFilters(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold">{labels.filters}</h3>
                <button onClick={() => setShowMobileFilters(false)}>
                  <X className="h-6 w-6" />
                </button>
              </div>

              {/* Dietary */}
              {dietaryTags.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium mb-3">{labels.dietary}</h4>
                  <div className="flex flex-wrap gap-2">
                    {dietaryTags.map((tag) => {
                      const isSelected = selectedDietaryTags.includes(tag.slug);
                      const iconPath = getIconPath(tag.icon, 'dietary');

                      return (
                        <button
                          key={tag.id}
                          onClick={() => onDietaryTagToggle(tag.slug)}
                          className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all',
                            isSelected
                              ? 'bg-brand-primary text-white'
                              : 'bg-gray-100 text-gray-700'
                          )}
                        >
                          {iconPath && (
                            <Image
                              src={iconPath}
                              alt=""
                              width={20}
                              height={20}
                              className={cn('w-5 h-5', isSelected && 'brightness-0 invert')}
                            />
                          )}
                          {getLocalizedValue(tag, 'name', locale)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Allergens */}
              {allergens.length > 0 && (
                <div className="mb-6">
                  <h4 className="font-medium mb-3">{labels.freeFrom}</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {allergens.map((allergen) => {
                      const isExcluded = excludedAllergens.includes(allergen.slug);
                      const iconPath = getIconPath(allergen.icon, 'allergen');

                      return (
                        <button
                          key={allergen.id}
                          onClick={() => onAllergenToggle(allergen.slug)}
                          className={cn(
                            'flex items-center gap-2 p-3 rounded-lg text-sm transition-all',
                            isExcluded ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                          )}
                        >
                          {iconPath && (
                            <Image
                              src={iconPath}
                              alt=""
                              width={20}
                              height={20}
                              className="w-5 h-5"
                            />
                          )}
                          {getLocalizedValue(allergen, 'name', locale)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={onClearFilters}
                  className="flex-1 py-3 border border-gray-300 rounded-full font-medium"
                >
                  {labels.clearFilters}
                </button>
                <button
                  onClick={() => setShowMobileFilters(false)}
                  className="flex-1 py-3 bg-brand-primary text-white rounded-full font-medium"
                >
                  {labels.applyFilters}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
