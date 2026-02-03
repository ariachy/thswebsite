import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Combine Tailwind classes safely
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format price with Euro symbol
export function formatPrice(price: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
  }).format(price);
}

// Slugify text
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');
}

// Parse JSON safely
export function parseJSON<T>(json: string | null | undefined, fallback: T): T {
  if (!json) return fallback;
  try {
    return JSON.parse(json) as T;
  } catch {
    return fallback;
  }
}

// Get localized field value
export function getLocalizedValue<T extends Record<string, unknown>>(
  obj: T,
  field: string,
  locale: string,
  fallbackLocale: string = 'en'
): string {
  const key = `${field}_${locale}` as keyof T;
  const fallbackKey = `${field}_${fallbackLocale}` as keyof T;
  
  return (obj[key] as string) || (obj[fallbackKey] as string) || '';
}

// Truncate text
export function truncate(text: string, length: number): string {
  if (text.length <= length) return text;
  return text.slice(0, length).trim() + '...';
}

// Validate email
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

// Generate structured data for SEO
export function generateMenuStructuredData(items: any[], locale: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Menu',
    name: 'The Happy Salad Menu',
    hasMenuSection: items.map((category) => ({
      '@type': 'MenuSection',
      name: getLocalizedValue(category, 'name', locale),
      hasMenuItem: category.items?.map((item: any) => ({
        '@type': 'MenuItem',
        name: getLocalizedValue(item, 'name', locale),
        description: getLocalizedValue(item, 'description', locale),
        offers: {
          '@type': 'Offer',
          price: item.price,
          priceCurrency: 'EUR',
        },
        nutrition: item.calories
          ? {
              '@type': 'NutritionInformation',
              calories: `${item.calories} calories`,
            }
          : undefined,
      })),
    })),
  };
}

// Generate restaurant structured data
export function generateRestaurantStructuredData() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    name: 'The Happy Salad',
    image: 'https://thehappysalad.com/images/logo.png',
    url: 'https://thehappysalad.com',
    telephone: '+351961111383',
    email: 'info@thehappysalad.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'R. São Sebastião da Pedreira 51 C',
      addressLocality: 'Lisboa',
      postalCode: '1050-208',
      addressCountry: 'PT',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: 38.7267,
      longitude: -9.1403,
    },
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '12:00',
      closes: '22:00',
    },
    servesCuisine: ['Salads', 'Healthy Food', 'Wraps', 'Bowls'],
    priceRange: '€€',
    acceptsReservations: 'No',
    menu: 'https://thehappysalad.com/menu',
  };
}
