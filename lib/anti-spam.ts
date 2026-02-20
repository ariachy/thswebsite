/**
 * Server-side anti-spam checks (honeypot + time-based)
 * Location: lib/anti-spam.ts
 * 
 * Usage in API routes:
 *   import { checkForSpam } from '@/lib/anti-spam';
 *   const spamCheck = checkForSpam(body);
 *   if (!spamCheck.passed) {
 *     return NextResponse.json({ success: true }); // fake success
 *   }
 */

const MIN_SUBMISSION_TIME_MS = 3000; // 3 seconds minimum

interface SpamCheckResult {
  passed: boolean;
  reason?: string;
}

export function checkForSpam(body: {
  _hp?: string;
  _timestamp?: number;
}): SpamCheckResult {
  // 1. Honeypot check — if filled, it's a bot
  if (body._hp && body._hp.trim() !== '') {
    console.warn('[Anti-spam] Honeypot triggered');
    return { passed: false, reason: 'honeypot' };
  }

  // 2. Time-based check — if submitted too fast, it's a bot
  if (body._timestamp) {
    const elapsed = Date.now() - body._timestamp;
    if (elapsed < MIN_SUBMISSION_TIME_MS) {
      console.warn(`[Anti-spam] Too fast: ${elapsed}ms (min: ${MIN_SUBMISSION_TIME_MS}ms)`);
      return { passed: false, reason: 'too_fast' };
    }
  }

  return { passed: true };
}
