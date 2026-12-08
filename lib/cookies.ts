// ============================================
// Cookie Consent Utility
// Stores consent preferences in a non-tracking cookie
// GDPR-compliant: no scripts load until consent given
// ============================================

export interface CookieConsent {
  necessary: true;       // Always on — cannot be disabled
  analytics: boolean;    // GA4, GTM
  marketing: boolean;    // Meta Pixel, etc.
  timestamp: string;     // When consent was given
  version: string;       // Policy version — bump to re-ask
}

const COOKIE_NAME = 'ths_cookie_consent';
const CONSENT_VERSION = '1.0';

/**
 * Read current consent from cookie. Returns null if no consent given yet.
 */
export function getConsent(): CookieConsent | null {
  if (typeof document === 'undefined') return null;

  const raw = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${COOKIE_NAME}=`))
    ?.split('=')[1];

  if (!raw) return null;

  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as CookieConsent;
    // If consent version changed, treat as no consent
    if (parsed.version !== CONSENT_VERSION) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Save consent preferences to cookie (1 year expiry).
 */
export function setConsent(prefs: { analytics: boolean; marketing: boolean }): void {
  const consent: CookieConsent = {
    necessary: true,
    analytics: prefs.analytics,
    marketing: prefs.marketing,
    timestamp: new Date().toISOString(),
    version: CONSENT_VERSION,
  };

  const maxAge = 365 * 24 * 60 * 60; // 1 year
  const value = encodeURIComponent(JSON.stringify(consent));
  document.cookie = `${COOKIE_NAME}=${value}; path=/; max-age=${maxAge}; SameSite=Lax; Secure`;
}

/**
 * Check if a specific category is consented.
 */
export function hasConsent(category: 'analytics' | 'marketing'): boolean {
  const consent = getConsent();
  if (!consent) return false;
  return consent[category];
}

/**
 * Delete cookies set by Google Analytics, Google Ads and Meta.
 * Called when a visitor rejects or withdraws consent, so cookies from an
 * earlier "accept" do not stay on the device.
 */
const TRACKING_COOKIES: Record<'analytics' | 'marketing', RegExp> = {
  analytics: /^(_ga|_ga_.*|_gid|_gat.*)$/,
  marketing: /^(_gcl_.*|_fbp|_fbc)$/,
};

/**
 * Tell tags already running in the open page to stop, so they do not write
 * their cookies again after we delete them (Happy Links does not reload).
 */
function stopRunningTags(categories: Array<'analytics' | 'marketing'>): void {
  const w = window as unknown as Record<string, unknown> & {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  };
  const analytics = categories.includes('analytics');
  const marketing = categories.includes('marketing');
  try {
    if (typeof w.gtag === 'function') {
      const update: Record<string, string> = {};
      if (analytics) update.analytics_storage = 'denied';
      if (marketing) {
        update.ad_storage = 'denied';
        update.ad_user_data = 'denied';
        update.ad_personalization = 'denied';
      }
      w.gtag('consent', 'update', update);
    }
    if (analytics && Array.isArray(w.dataLayer)) {
      // Switch off every GA4 property configured on this page
      w.dataLayer.forEach((entry) => {
        const e = entry as ArrayLike<unknown> | undefined;
        const id = e ? e[1] : undefined;
        if (e && e[0] === 'config' && typeof id === 'string' && id.startsWith('G-')) {
          w[`ga-disable-${id}`] = true;
        }
      });
    }
    if (marketing && typeof w.fbq === 'function') w.fbq('consent', 'revoke');
  } catch {
    // Never block the visitor's choice
  }
}

export function clearTrackingCookies(
  categories: Array<'analytics' | 'marketing'> = ['analytics', 'marketing'],
): void {
  if (typeof document === 'undefined') return;
  stopRunningTags(categories);
  const names = document.cookie
    .split(';')
    .map((c) => c.split('=')[0].trim())
    .filter((n) => n && categories.some((cat) => TRACKING_COOKIES[cat].test(n)));
  if (!names.length) return;
  // Google sets its cookies on the top domain (.thehappysalad.com), so try
  // every domain level as well as no domain.
  const parts = window.location.hostname.split('.');
  const domains = [''];
  for (let i = 0; i < parts.length - 1; i++) domains.push('.' + parts.slice(i).join('.'));
  names.forEach((name) => {
    domains.forEach((d) => {
      document.cookie = `${name}=; path=/; max-age=0${d ? `; domain=${d}` : ''}`;
    });
  });
}

/**
 * Remove consent cookie (revoke all consent) and the tracking cookies.
 */
export function revokeConsent(): void {
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
  clearTrackingCookies();
}
