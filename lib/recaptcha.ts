/**
 * Server-side reCAPTCHA v3 verification
 * Location: lib/recaptcha.ts
 * 
 * Usage in API routes:
 *   import { verifyRecaptcha } from '@/lib/recaptcha';
 *   const result = await verifyRecaptcha(token, 'contact');
 */

const RECAPTCHA_VERIFY_URL = 'https://www.google.com/recaptcha/api/siteverify';
const SCORE_THRESHOLD = 0.5;

interface RecaptchaResult {
  success: boolean;
  score?: number;
  error?: string;
}

export async function verifyRecaptcha(
  token: string | undefined | null,
  expectedAction?: string
): Promise<RecaptchaResult> {
  const secretKey = process.env.RECAPTCHA_SECRET_KEY;
  if (!secretKey) {
    console.warn('[reCAPTCHA] No RECAPTCHA_SECRET_KEY configured — skipping verification');
    return { success: true, score: 1.0 };
  }

  if (!token) {
    return { success: false, error: 'reCAPTCHA verification failed. Please try again.' };
  }

  try {
    const response = await fetch(RECAPTCHA_VERIFY_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret: secretKey,
        response: token,
      }),
    });

    const data = await response.json();

    if (!data.success) {
      console.warn('[reCAPTCHA] Verification failed:', data['error-codes']);
      return { success: false, error: 'reCAPTCHA verification failed. Please try again.' };
    }

    if (typeof data.score === 'number' && data.score < SCORE_THRESHOLD) {
      console.warn(`[reCAPTCHA] Low score: ${data.score} (threshold: ${SCORE_THRESHOLD})`);
      return { success: false, score: data.score, error: 'Submission blocked by spam protection.' };
    }

    if (expectedAction && data.action !== expectedAction) {
      console.warn(`[reCAPTCHA] Action mismatch: expected "${expectedAction}", got "${data.action}"`);
      return { success: false, error: 'reCAPTCHA verification failed. Please try again.' };
    }

    return { success: true, score: data.score };
  } catch (error) {
    console.error('[reCAPTCHA] Verification error:', error);
    // Don't block submissions if reCAPTCHA service is down
    return { success: true, score: 0.5 };
  }
}
