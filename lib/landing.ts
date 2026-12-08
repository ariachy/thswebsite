// ============================================
// FILE: lib/landing.ts
// Ad landing pages ("visit" pages).
//
// These pages are built for people arriving from an ad. They show a
// slim header and footer with no site menu and no delivery links, so
// the only thing to do is come to the restaurant.
//
//   Portuguese:  /visita      (served by app/[locale]/visit, see middleware.ts)
//   English:     /en/visit
// ============================================

/** Public address of each landing page */
export const VISIT_PATHS = {
  pt: '/visita',
  en: '/en/visit',
} as const;

/** Languages the landing page is written in. Other languages are sent to English. */
export const VISIT_LOCALES = ['pt', 'en'] as const;

/** True when the address in the browser is one of the ad landing pages */
export function isLandingPath(pathname: string | null | undefined): boolean {
  if (!pathname) return false;
  const path = pathname.replace(/\/+$/, '');
  return path === '/visita' || /^\/(en|pt|fr|it)\/visit$/.test(path);
}
