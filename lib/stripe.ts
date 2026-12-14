// ============================================
// FILE: lib/stripe.ts
// Small Stripe helper for catering payment links (server only).
// Talks to Stripe's HTTP API directly, so no extra package is needed.
//
// .env on the server (never in git):
//   STRIPE_SECRET_KEY=rk_test_... or rk_live_...   restricted key: Payment Links, Products, Prices = Write
//   STRIPE_WEBHOOK_SECRET=whsec_...                 only for marking orders "Paid" automatically
// ============================================

import crypto from 'crypto';

const API = 'https://api.stripe.com/v1';
const VERSION = '2025-07-30.basil'; // first version that creates the price inside the payment link

export function stripeStatus() {
  const key = process.env.STRIPE_SECRET_KEY || '';
  return {
    configured: key.length > 10,
    mode: (/_test_/.test(key) ? 'test' : 'live') as 'test' | 'live',
    webhook: (process.env.STRIPE_WEBHOOK_SECRET || '').length > 10,
  };
}

async function stripeRequest(path: string, params: Record<string, string>, idempotencyKey?: string) {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error('Stripe is not connected: STRIPE_SECRET_KEY is missing on the server.');
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/x-www-form-urlencoded',
      'Stripe-Version': VERSION,
      ...(idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}),
    },
    body: new URLSearchParams(params).toString(),
    cache: 'no-store',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data?.error?.message || `Stripe answered ${res.status}`;
    throw new Error(msg);
  }
  return data;
}

/** A one-payment link for a fixed amount in euros. */
export async function createPaymentLink(opts: { name: string; cents: number; leadId: string; locale: 'pt' | 'en' }) {
  const pt = opts.locale === 'pt';
  const data = await stripeRequest(
    '/payment_links',
    {
      'line_items[0][price_data][currency]': 'eur',
      'line_items[0][price_data][unit_amount]': String(opts.cents),
      'line_items[0][price_data][product_data][name]': opts.name.slice(0, 250),
      'line_items[0][quantity]': '1',
      'restrictions[completed_sessions][limit]': '1',
      inactive_message: pt
        ? 'Este link de pagamento já não está ativo. Se precisar de ajuda, contacte a The Happy Salad.'
        : 'This payment link is no longer active. If you need help, please contact The Happy Salad.',
      'after_completion[type]': 'hosted_confirmation',
      'after_completion[hosted_confirmation][custom_message]': pt
        ? 'Obrigado! Recebemos o seu pagamento. Até breve, The Happy Salad.'
        : 'Thank you! We have received your payment. See you soon, The Happy Salad.',
      'metadata[catering_lead_id]': opts.leadId,
      'payment_intent_data[metadata][catering_lead_id]': opts.leadId,
      'payment_intent_data[description]': opts.name.slice(0, 250),
    },
    `plink-${opts.leadId}-${opts.cents}-${Math.floor(Date.now() / 60000)}`,
  );
  return { id: String(data.id), url: String(data.url) };
}

/** Switches an older link off, so only the newest one can be paid. */
export async function deactivatePaymentLink(id: string) {
  if (!/^plink_[A-Za-z0-9]+$/.test(id)) return;
  await stripeRequest(`/payment_links/${id}`, { active: 'false' });
}

/** Checks the Stripe-Signature header of a webhook call (5 minutes tolerance). */
export function verifyStripeSignature(rawBody: string, header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const parts = Object.fromEntries(
    header.split(',').map((p) => {
      const i = p.indexOf('=');
      return [p.slice(0, i), p.slice(i + 1)];
    }),
  ) as Record<string, string>;
  const t = parts.t;
  const signatures = header
    .split(',')
    .filter((p) => p.startsWith('v1='))
    .map((p) => p.slice(3));
  if (!t || signatures.length === 0) return false;
  if (Math.abs(Date.now() / 1000 - Number(t)) > 300) return false;
  const expected = crypto.createHmac('sha256', secret).update(`${t}.${rawBody}`, 'utf8').digest('hex');
  return signatures.some((s) => {
    try {
      return s.length === expected.length && crypto.timingSafeEqual(Buffer.from(s, 'hex'), Buffer.from(expected, 'hex'));
    } catch {
      return false;
    }
  });
}
