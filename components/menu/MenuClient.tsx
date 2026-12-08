'use client';

import { useState, useMemo, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import MenuHero from './MenuHero';
import CategoryNav from './CategoryNav';
import MenuFilters from './MenuFilters';
import MenuItemRow from './MenuItemRow';
import AllergenLegend from './AllergenLegend';
import { getLocalizedValue, formatPrice } from '@/lib/utils';

// ============================================
// TYPES
// ============================================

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

interface Category {
  id: string;
  slug: string;
  icon: string | null;
  name_en: string;
  name_pt: string;
  name_fr: string;
  name_it: string;
  items: MenuItem[];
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

interface MenuClientProps {
  categories: Category[];
  dietaryTags: DietaryTag[];
  allergens: Allergen[];
  locale: string;
  menuSettings: MenuSettings;
  orderingSettings: OrderingSettings;
}

// ============================================
// MAIN COMPONENT
// ============================================

export default function MenuClient({
  categories,
  dietaryTags,
  allergens,
  locale,
  menuSettings,
  orderingSettings,
}: MenuClientProps) {
  const t = useTranslations('menu');
  
  // Translation helpers with fallbacks
  const getText = (key: string, fallback: string) => {
    const value = t(key);
    return value.startsWith('menu.') ? fallback : value;
  };

  const labels = {
    noItems: getText('noItems', 'No items found'),
    clearFilters: getText('clearFilters', 'Clear filters'),
    grande: getText('grande', 'Grande'),
  };
  
  // State
  const [activeCategory, setActiveCategory] = useState<string>(categories[0]?.slug || '');
  const [selectedDietaryTags, setSelectedDietaryTags] = useState<string[]>([]);
  const [excludedAllergens, setExcludedAllergens] = useState<string[]>([]);

  // A link such as /menu#salads opens that category directly
  useEffect(() => {
    const fromHash = decodeURIComponent(window.location.hash.replace('#', ''));
    if (fromHash && categories.some((c) => c.slug === fromHash)) {
      setActiveCategory(fromHash);
    }
  }, [categories]);

  // Choosing a category also puts it in the address, so the link can be shared
  const changeCategory = (slug: string) => {
    setActiveCategory(slug);
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#${slug}`);
    } catch {}
  };

  const activeCategoryData = categories.find((c) => c.slug === activeCategory);

  // Get filtered items for active category
  const activeItems = useMemo(() => {
    let items = categories.find((c) => c.slug === activeCategory)?.items || [];

    // Filter by dietary tags (AND condition - item must have ALL selected tags)
    if (selectedDietaryTags.length > 0) {
      items = items.filter((item) =>
        selectedDietaryTags.every((tagSlug) =>
          item.dietaryTags.some((t) => t.slug === tagSlug)
        )
      );
    }

    // Filter by allergens (show items WITHOUT excluded allergens)
    if (excludedAllergens.length > 0) {
      items = items.filter((item) =>
        !excludedAllergens.some((allergenSlug) =>
          item.allergens.some((a) => a.slug === allergenSlug)
        )
      );
    }

    return items;
  }, [categories, activeCategory, selectedDietaryTags, excludedAllergens]);

  // Get allergens present in current category (for legend highlighting)
  const allergensInCurrentCategory = useMemo(() => {
    const allItems = categories.find((c) => c.slug === activeCategory)?.items || [];
    const allergenSlugs = new Set<string>();
    allItems.forEach((item) => {
      item.allergens.forEach((a) => allergenSlugs.add(a.slug));
    });
    return allergenSlugs;
  }, [categories, activeCategory]);

  // Toggle handlers
  const toggleDietaryTag = (slug: string) => {
    setSelectedDietaryTags((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const toggleAllergen = (slug: string) => {
    setExcludedAllergens((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const clearFilters = () => {
    setSelectedDietaryTags([]);
    setExcludedAllergens([]);
  };

  const activeFiltersCount = selectedDietaryTags.length + excludedAllergens.length;

  return (
    <>
      {/* Hero Section - Simple text */}
      <MenuHero />

      {/* Category Navigation */}
      <CategoryNav
        categories={categories}
        activeCategory={activeCategory}
        onCategoryChange={changeCategory}
        locale={locale}
      />

      {/* Main Content */}
      <section className="py-6 md:py-8">
        <div className="section-container">
          {/* Filters */}
          {(dietaryTags.length > 0 || allergens.length > 0) && (
            <MenuFilters
              dietaryTags={dietaryTags}
              allergens={allergens}
              selectedDietaryTags={selectedDietaryTags}
              excludedAllergens={excludedAllergens}
              onDietaryTagToggle={toggleDietaryTag}
              onAllergenToggle={toggleAllergen}
              onClearFilters={clearFilters}
              locale={locale}
            />
          )}

          {/* Category name for screen readers and search engines (the tab already shows it visually) */}
          {activeCategoryData && (
            <h2 className="sr-only">
              {getLocalizedValue(activeCategoryData as unknown as Record<string, unknown>, 'name', locale)}
            </h2>
          )}

          {/* Menu Items - Single column layout */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory + selectedDietaryTags.join(',') + excludedAllergens.join(',')}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-4 md:grid md:grid-cols-1 md:auto-rows-fr md:gap-5"
            >
              {activeItems.length > 0 ? (
                activeItems.map((item, index) => (
                  <MenuItemRow
                    key={item.id}
                    item={item}
                    locale={locale}
                    index={index}
                    menuSettings={menuSettings}
                    orderingSettings={orderingSettings}
                    fallbackIcon={categories.find((c) => c.slug === activeCategory)?.icon}
                  />
                ))
              ) : (
                <div className="text-center py-12 bg-white rounded-xl border border-gray-100">
                  <p className="text-gray-500 mb-4">{labels.noItems}</p>
                  {activeFiltersCount > 0 && (
                    <button
                      onClick={clearFilters}
                      className="text-brand-primary hover:underline font-medium"
                    >
                      {labels.clearFilters}
                    </button>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* The other categories, as plain text in the page source. They are the
              content of the tabs that are not open: search engines and AI assistants
              read the whole menu, visitors see each one by choosing its tab. */}
          {categories
            .filter((category) => category.slug !== activeCategory)
            .map((category) => (
              <section key={category.id} hidden>
                <h2>{getLocalizedValue(category as unknown as Record<string, unknown>, 'name', locale)}</h2>
                <ul>
                  {category.items.map((item) => {
                    const itemDescription = getLocalizedValue(item as unknown as Record<string, unknown>, 'description', locale);
                    return (
                      <li key={item.id}>
                        <h3>{getLocalizedValue(item as unknown as Record<string, unknown>, 'name', locale)}</h3>
                        {itemDescription && <p>{itemDescription}</p>}
                        {menuSettings.showPrices && (
                          <p>
                            {formatPrice(item.price)}
                            {item.upgradePrice ? ` · ${labels.grande} +${formatPrice(item.upgradePrice)}` : ''}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </section>
            ))}

          {/* Allergen Legend */}
          {allergens.length > 0 && (
            <AllergenLegend
              allergens={allergens}
              allergensInCurrentCategory={allergensInCurrentCategory}
              locale={locale}
            />
          )}
        </div>
      </section>
    </>
  );
}
