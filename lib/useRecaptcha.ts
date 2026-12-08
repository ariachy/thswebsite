/**
 * React hook for reCAPTCHA v3
 * Location: lib/useRecaptcha.ts
 * 
 * Usage:
 *   import { useRecaptcha } from '@/lib/useRecaptcha';
 *   const { executeRecaptcha } = useRecaptcha();
 *   const token = await executeRecaptcha('contact');
 * 
 * Requires NEXT_PUBLIC_RECAPTCHA_SITE_KEY in .env
 */

'use client';

import { useEffect, useCallback, useState } from 'react';

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY || '6LchsPcfAAAAAKreeUK0rZoOMLadpSiT4iJn8lQ-';
const SCRIPT_ID = 'recaptcha-v3-script';

declare global {
  interface Window {
    grecaptcha: {
      ready: (cb: () => void) => void;
      execute: (siteKey: string, options: { action: string }) => Promise<string>;
    };
  }
}

export function useRecaptcha() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // No site key configured
    if (!RECAPTCHA_SITE_KEY) {
      console.warn('[reCAPTCHA] No site key configured');
      return;
    }

    // Don't load if already loaded
    if (document.getElementById(SCRIPT_ID)) {
      if (window.grecaptcha) {
        window.grecaptcha.ready(() => setIsReady(true));
      }
      return;
    }

    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    script.defer = true;

    script.onload = () => {
      window.grecaptcha.ready(() => setIsReady(true));
    };

    script.onerror = () => {
      console.error('[reCAPTCHA] Failed to load script');
    };

    document.head.appendChild(script);
  }, []);

  const executeRecaptcha = useCallback(
    async (action: string): Promise<string | null> => {
      if (!isReady || !window.grecaptcha) {
        console.warn('[reCAPTCHA] Not ready yet');
        return null;
      }

      try {
        const token = await window.grecaptcha.execute(RECAPTCHA_SITE_KEY, { action });
        return token;
      } catch (error) {
        console.error('[reCAPTCHA] Execute error:', error);
        return null;
      }
    },
    [isReady]
  );

  return { executeRecaptcha, isReady };
}
