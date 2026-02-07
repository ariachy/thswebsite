'use client';

import { useEffect, useState } from 'react';
import Script from 'next/script';
import { getConsent } from '@/lib/cookies';

// ============================================
// TrackingScripts
// Conditionally loads GTM, GA4, Meta Pixel
// based on cookie consent + admin settings
// ============================================

interface TrackingSettings {
  gtmId: string;
  ga4Id: string;
  metaPixelId: string;
  customHead: string;
  customBody: string;
}

export default function TrackingScripts() {
  const [settings, setSettings] = useState<TrackingSettings | null>(null);
  const [consent, setConsent] = useState<{ analytics: boolean; marketing: boolean } | null>(null);

  // Load tracking settings from admin
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings/public');
        if (res.ok) {
          const data = await res.json();
          setSettings({
            gtmId: data.gtm_id || data.gtmId || '',
            ga4Id: data.ga4_id || data.ga4Id || '',
            metaPixelId: data.meta_pixel_id || data.metaPixelId || '',
            customHead: data.custom_head_scripts || data.customHead || '',
            customBody: data.custom_body_scripts || data.customBody || '',
          });
        }
      } catch {
        // Silent fail — no tracking
      }
    };
    fetchSettings();
  }, []);

  // Read consent
  useEffect(() => {
    const c = getConsent();
    if (c) {
      setConsent({ analytics: c.analytics, marketing: c.marketing });
    }
  }, []);

  // No settings loaded yet or no consent
  if (!settings || !consent) return null;

  const hasAnalytics = consent.analytics;
  const hasMarketing = consent.marketing;

  return (
    <>
      {/* ===== Google Tag Manager (Analytics) ===== */}
      {hasAnalytics && settings.gtmId && (
        <>
          <Script
            id="gtm-script"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
                new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
                j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
                'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
                })(window,document,'script','dataLayer','${settings.gtmId}');
              `,
            }}
          />
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${settings.gtmId}`}
              height="0"
              width="0"
              style={{ display: 'none', visibility: 'hidden' }}
            />
          </noscript>
        </>
      )}

      {/* ===== Google Analytics 4 (Analytics) ===== */}
      {hasAnalytics && settings.ga4Id && !settings.gtmId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${settings.ga4Id}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga4-config"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${settings.ga4Id}', {
                  anonymize_ip: true,
                  cookie_flags: 'SameSite=Lax;Secure'
                });
              `,
            }}
          />
        </>
      )}

      {/* ===== Meta Pixel (Marketing) ===== */}
      {hasMarketing && settings.metaPixelId && (
        <Script
          id="meta-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${settings.metaPixelId}');
              fbq('track', 'PageView');
            `,
          }}
        />
      )}
    </>
  );
}
