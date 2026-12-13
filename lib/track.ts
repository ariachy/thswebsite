// ============================================
// Event tracking helper
// Sends named events to Google Tag Manager (dataLayer) or, when the
// site runs GA4 without GTM, straight to gtag. Safe to call before any
// tag has loaded and when the visitor has not given consent: nothing
// leaves the browser until TrackingScripts loads a tag.
// ============================================

export type TrackEventName =
  | 'click_directions'
  | 'click_pickup_app'
  | 'click_uber_eats'
  | 'generate_lead'
  | 'job_application';

type EventParams = Record<string, string | number | boolean>;

export function trackEvent(name: TrackEventName, params: EventParams = {}): void {
  if (typeof window === 'undefined') return;
  try {
    const w = window as any;
    if (w.__thsTracking === 'ga4' && typeof w.gtag === 'function') {
      w.gtag('event', name, params);
      return;
    }
    w.dataLayer = w.dataLayer || [];
    w.dataLayer.push({ event: name, ...params });
  } catch {
    // Tracking must never break the page
  }
}

/** Work out which tracked action, if any, a link click represents. */
export function eventForHref(href: string): TrackEventName | null {
  if (!href) return null;
  const url = href.toLowerCase();
  if (url.includes('order.thehappysalad.com')) return 'click_pickup_app';
  if (url.includes('ubereats.com')) return 'click_uber_eats';
  if (
    url.includes('goo.gl/maps') ||
    url.includes('maps.app.goo.gl') ||
    url.includes('google.com/maps') ||
    url.includes('maps.google.')
  ) {
    return 'click_directions';
  }
  return null;
}
