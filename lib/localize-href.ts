// Internal links must carry the language ("/pt/menu", not "/menu").
// Without it every click goes through a redirect that guesses the language
// from a cookie or the browser, and a search engine following links from the
// Portuguese pages ends up on the English ones.

const HAS_LOCALE = /^\/(en|pt|fr|it)(\/|$|\?|#)/;
// Addresses that exist once, outside the language folders
const NO_LOCALE = /^\/(visita|thehappylinks|review|api|admin|images|_next|cost-tracker|employees_area)(\/|$|\?|#)/;

export function localizeHref(href: string | null | undefined, locale: string): string {
  if (!href) return `/${locale}`;
  // External addresses, mailto:, tel:, anchors inside the same page
  if (!href.startsWith('/') || href.startsWith('//')) return href;
  if (HAS_LOCALE.test(href) || NO_LOCALE.test(href)) return href;
  // Files such as /favicon.ico
  if (/^[^?#]*\.[a-z0-9]{2,5}([?#]|$)/i.test(href)) return href;
  if (href === '/') return `/${locale}`;
  if (href.startsWith('/?') || href.startsWith('/#')) return `/${locale}${href.slice(1)}`;
  return `/${locale}${href}`;
}
