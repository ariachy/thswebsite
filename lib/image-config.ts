// lib/image-config.ts
// Centralized image path configuration for the entire site
// This ensures consistency between frontend components and backend admin

export const IMAGE_PATHS = {
  // ==========================================
  // HERO IMAGES - One folder per page
  // ==========================================
  hero: {
    homepage: '/images/hero/homepage/',
    menu: '/images/hero/menu/',
    concept: '/images/hero/concept/',
    contact: '/images/hero/contact/',
    catering: '/images/hero/catering/',
    blog: '/images/hero/blog/',
  },

  // ==========================================
  // BRAND ASSETS
  // ==========================================
  brand: {
    logo: {
      dark: '/images/brand/logo-dark.png',
      light: '/images/brand/logo-light.png',
    },
    trademark: {
      dark: '/images/brand/trademark-dark.svg',
      darkPng: '/images/brand/trademark-dark.png',
      light: '/images/brand/trademark-light.png',
      onDark: '/images/brand/trademark-on-dark.png',
    },
  },

  // ==========================================
  // MENU ITEMS - Organized by category
  // ==========================================
  menu: {
    base: '/images/Menu/',
    categories: {
      salads: '/images/Menu/Salads/',
      wraps: '/images/Menu/Wraps/',
      starters: '/images/Menu/Starters/',
      soups: '/images/Menu/Soups/',
      sandwiches: '/images/Menu/Sandwiches/',
      desserts: '/images/Menu/Desserts/',
      drinks: '/images/Menu/Drinks/',
      juices: '/images/Menu/Juices/',
      cocktails: '/images/Menu/Cocktails/',
      kombucha: '/images/Menu/Kombucha/',
      dressings: '/images/Menu/Dressings/',
    },
  },

  // ==========================================
  // HOMEPAGE SECTIONS
  // ==========================================
  homepage: {
    index: {
      salads: '/images/index/salads/',  // 1.jpg, 2.jpg, 3.jpg, 4.jpg, 5.jpg
      wraps: '/images/index/wraps/',
    },
    delivery: '/images/bowls.webp',
  },

  // ==========================================
  // BANNERS (Legacy - migrating to hero/)
  // ==========================================
  banners: {
    menu: '/images/menu-banner.webp',
    contact: '/images/contact-us-banner.webp',
    story: '/images/story-banner.jpg',
  },

  // ==========================================
  // ICONS
  // ==========================================
  icons: {
    categories: {
      salads: '/images/salad-icon.svg',
      wraps: '/images/wraps-icon.svg',
      starters: '/images/starters_icon.svg',
      soups: '/images/soups-icon.svg',
      sandwiches: '/images/sandwich-icon.svg',
      desserts: '/images/desserts-icon.svg',
      drinks: '/images/beverages-icon.svg',
      juices: '/images/juices-icon.svg',
      cocktails: '/images/cocktails-icon.svg',
      kombucha: '/images/kombucha-icon.svg',
      dressings: '/images/dressing-icon.svg',
      sweetBowl: '/images/sweet-bowl-icon.svg',
    },
    allergens: {
      gluten: '/images/gluten_icon.svg',
      dairy: '/images/dairy_icon.svg',
      eggs: '/images/eggs_icon.svg',
      fish: '/images/fish_icon.svg',
      peanuts: '/images/peanuts_icon.svg',
      soy: '/images/soy_icon.svg',
      sesame: '/images/sesame_seeds_icon.svg',
      mustard: '/images/mustard_icon.svg',
    },
    flags: {
      en: '/images/english-icon.svg',
      pt: '/images/portuguese-icon.svg',
      fr: '/images/french-icon.svg',
      it: '/images/italian-icon.svg',
      es: '/images/spanish-icon.svg',
      ar: '/images/arabic-icon.svg',
    },
  },

  // ==========================================
  // DELIVERY PARTNERS
  // ==========================================
  delivery: {
    uber: '/images/uber.png',
    glovo: '/images/glovo.png',
    bolt: '/images/bolt.png',
    zomato: '/images/zomato.png',
  },

  // ==========================================
  // UPLOADS (User-uploaded content)
  // ==========================================
  uploads: '/images/uploads/',

} as const;

// Helper function to get full path for menu item
export function getMenuItemImagePath(category: string, filename: string): string {
  const categoryPath = IMAGE_PATHS.menu.categories[category as keyof typeof IMAGE_PATHS.menu.categories];
  if (categoryPath) {
    return `${categoryPath}${filename}`;
  }
  return `${IMAGE_PATHS.menu.base}${filename}`;
}

// Helper function to get hero image path for a page
export function getHeroImagePath(page: string, filename: string): string {
  const heroPath = IMAGE_PATHS.hero[page as keyof typeof IMAGE_PATHS.hero];
  if (heroPath) {
    return `${heroPath}${filename}`;
  }
  return `/images/hero/${page}/${filename}`;
}

// Type for admin image upload sections
export type ImageUploadSection = 
  | 'hero-homepage'
  | 'hero-menu'
  | 'hero-concept'
  | 'hero-contact'
  | 'hero-catering'
  | 'hero-blog'
  | 'menu-salads'
  | 'menu-wraps'
  | 'menu-starters'
  | 'menu-soups'
  | 'menu-sandwiches'
  | 'menu-desserts'
  | 'menu-drinks'
  | 'menu-juices'
  | 'menu-cocktails'
  | 'menu-kombucha'
  | 'menu-dressings'
  | 'brand'
  | 'general';

// Map section to folder path (for admin upload)
export function getSectionUploadPath(section: ImageUploadSection): string {
  const paths: Record<ImageUploadSection, string> = {
    'hero-homepage': 'hero/homepage',
    'hero-menu': 'hero/menu',
    'hero-concept': 'hero/concept',
    'hero-contact': 'hero/contact',
    'hero-catering': 'hero/catering',
    'hero-blog': 'hero/blog',
    'menu-salads': 'Menu/Salads',
    'menu-wraps': 'Menu/Wraps',
    'menu-starters': 'Menu/Starters',
    'menu-soups': 'Menu/Soups',
    'menu-sandwiches': 'Menu/Sandwiches',
    'menu-desserts': 'Menu/Desserts',
    'menu-drinks': 'Menu/Drinks',
    'menu-juices': 'Menu/Juices',
    'menu-cocktails': 'Menu/Cocktails',
    'menu-kombucha': 'Menu/Kombucha',
    'menu-dressings': 'Menu/Dressings',
    'brand': 'brand',
    'general': 'uploads',
  };
  return paths[section];
}
