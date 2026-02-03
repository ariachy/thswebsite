// Image paths matching actual files in /public/images/
// All paths verified against directory listing

export const IMAGES = {
  // ==========================================
  // BRAND & LOGOS
  // ==========================================
  logo: '/images/logo.png',
  footerLogo: '/images/footer-logo.png',
  yIcon: '/images/Y.png',
  loading: '/images/THS-loading.gif',

  // ==========================================
  // BANNERS
  // ==========================================
  heroBanner: '/images/banner-bg.webp',
  heroBanner2: '/images/banner-bg2.jpg',
  menuBanner: '/images/menu-banner.webp',
  contactBanner: '/images/contact-us-banner.webp',
  storyBanner: '/images/story-banner.jpg',

  // ==========================================
  // HOMEPAGE IMAGES
  // ==========================================
  bowls: '/images/bowls.webp',
  girlEating: '/images/girl-eating.webp',
  wraps: '/images/wraps.jpg',
  happyBowl: '/images/happy-bowl.png',
  falafull1: '/images/falafull-1.jpg',
  falafull2: '/images/falafull-2.jpg',

  // Homepage gallery
  indexSalads: [
    '/images/index/salads/1.jpg',
    '/images/index/salads/2.jpg',
    '/images/index/salads/3.jpg',
    '/images/index/salads/4.jpg',
    '/images/index/salads/5.jpg',
  ],
  indexWraps: [
    '/images/index/wraps/1.jpg',
    '/images/index/wraps/2.jpg',
    '/images/index/wraps/3.jpg',
    '/images/index/wraps/4.jpg',
    '/images/index/wraps/5.jpg',
  ],

  // Kitchen/Recipe
  kitchen: [
    '/images/kitchen1.png',
    '/images/kitchen2.png',
    '/images/kitchen3.png',
  ],
  recipes: [
    '/images/recipe1.png',
    '/images/recipe2.png',
  ],

  // ==========================================
  // CATEGORY ICONS
  // ==========================================
  categoryIcons: {
    starters: '/images/starters_icon.svg',
    soups: '/images/soups-icon.svg',
    salads: '/images/salad-icon.svg',
    wraps: '/images/wraps-icon.svg',
    sandwiches: '/images/sandwich-icon.svg',
    desserts: '/images/desserts-icon.svg',
    drinks: '/images/beverages-icon.svg',
    juices: '/images/juices-icon.svg',
    kombucha: '/images/kombucha-icon.svg',
    dressings: '/images/dressing-icon.svg',
    cocktails: '/images/cocktails-icon.svg',
    sweetBowl: '/images/sweet-bowl-icon.svg',
  },

  // ==========================================
  // ALLERGEN ICONS
  // ==========================================
  allergenIcons: {
    nuts: '/images/peanuts_icon.svg',
    peanuts: '/images/peanuts_icon.svg',
    soy: '/images/soy_icon.svg',
    dairy: '/images/dairy_icon.svg',
    gluten: '/images/gluten_icon.svg',
    eggs: '/images/eggs_icon.svg',
    sesame: '/images/sesame_seeds_icon.svg',
    fish: '/images/fish_icon.svg',
    mustard: '/images/mustard_icon.svg',
  },

  // ==========================================
  // OTHER ICONS
  // ==========================================
  vegetarian: '/images/vegetarian_icon.svg',
  newIcon: '/images/new_icon.svg',
  expandIcon: '/images/expand_icon.svg',
  locateIcon: '/images/Locate.svg',
  cart: '/images/cart.png',
  star: '/images/star.png',

  // ==========================================
  // SOCIAL ICONS
  // ==========================================
  facebook: '/images/facebook.png',
  instagram: '/images/instagaram.png', // Note: typo in original filename

  // ==========================================
  // DELIVERY PARTNERS
  // ==========================================
  delivery: {
    uber: '/images/uber.png',
    glovo: '/images/glovo.png',
    zomato: '/images/zomato.png',
    bolt: '/images/bolt.png',
  },

  // ==========================================
  // LANGUAGE FLAGS
  // ==========================================
  flags: {
    en: '/images/english-icon.svg',
    pt: '/images/portuguese-icon.svg',
    fr: '/images/french-icon.svg',
    it: '/images/italian-icon.svg',
    es: '/images/spanish-icon.svg',
    ar: '/images/arabic-icon.svg',
  },
} as const;

// Type for image keys
export type ImageKey = keyof typeof IMAGES;
