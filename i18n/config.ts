// Supported locales
export const locales = ['en', 'pt', 'fr', 'it'] as const;
export type Locale = (typeof locales)[number];

// Default locale
export const defaultLocale: Locale = 'en';

// Locale names for display
export const localeNames: Record<Locale, string> = {
  en: 'English',
  pt: 'Português',
  fr: 'Français',
  it: 'Italiano',
};

// Locale flags (emoji or icon names)
export const localeFlags: Record<Locale, string> = {
  en: '🇬🇧',
  pt: '🇵🇹',
  fr: '🇫🇷',
  it: '🇮🇹',
};
