// ============================================
// FILE: i18n/request.ts
// Fixed: Uses `await requestLocale` instead of
// the deprecated `locale` parameter
// ============================================

import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

const locales = ['en', 'pt', 'fr', 'it'] as const;

export default getRequestConfig(async ({ requestLocale }) => {
  // Await the locale from the request (new pattern)
  const locale = await requestLocale;

  // Validate that the incoming locale is supported
  if (!locale || !locales.includes(locale as any)) {
    notFound();
  }

  return {
    locale,
    // Dates and "open now" must follow Lisbon time, not the server's clock
    timeZone: 'Europe/Lisbon',
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
