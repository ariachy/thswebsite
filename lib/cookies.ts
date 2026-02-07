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
 * Remove consent cookie (revoke all consent).
 */
export function revokeConsent(): void {
  document.cookie = `${COOKIE_NAME}=; path=/; max-age=0`;
}
