// POST /api/stripe/webhook
// Stripe calls this when a payment link is paid. Signed with STRIPE_WEBHOOK_SECRET.
// A paid link marks its catering request "Paid", adds a "Paid online" line to its
// notes and emails the team. Card and MB WAY payments arrive with
// checkout.session.completed; Multibanco references are paid later and arrive
// with checkout.session.async_payment_succeeded.
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { euro, niceEventDate } from '@/lib/catering-offer';
import { joinLeadNotes, splitLeadNotes } from '@/lib/catering-order-format';
import { sendCateringPaidEmail } from '@/lib/email';
import { verifyStripeSignature } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  const raw = await request.text();
  const secret = process.env.STRIPE_WEBHOOK_SECRET || '';
  if (!verifyStripeSignature(raw, request.headers.get('stripe-signature'), secret)) {
    return NextResponse.json({ error: 'Bad signature' }, { status: 400 });
  }

  let event: any;
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: 'Bad body' }, { status: 400 });
  }

  try {
    const session = event?.data?.object || {};
    const paidNow =
      (event.type === 'checkout.session.completed' && session.payment_status === 'paid') ||
      event.type === 'checkout.session.async_payment_succeeded';

    if (event.type === 'checkout.session.async_payment_failed') {
      console.warn('[StripeWebhook] A delayed payment failed for link', session.payment_link);
    }
    if (!paidNow || !session.payment_link) return NextResponse.json({ received: true });

    const linkId = String(session.payment_link);
    if (!/^plink_[A-Za-z0-9]+$/.test(linkId)) return NextResponse.json({ received: true });
    const lead = await prisma.cateringLead.findFirst({ where: { notes: { contains: `| ${linkId}` } } });
    if (!lead) {
      console.warn('[StripeWebhook] No catering request for link', linkId);
      return NextResponse.json({ received: true });
    }

    const notes = splitLeadNotes(lead.notes);
    if (notes.paid) return NextResponse.json({ received: true }); // already recorded (Stripe can send twice)
    const amount = euro((Number(session.amount_total) || 0) / 100);
    const at = new Date().toLocaleString('pt-PT', { timeZone: 'Europe/Lisbon', dateStyle: 'short', timeStyle: 'short' });
    notes.paid = `${at} | ${amount}${event.livemode === false ? ' | TEST' : ''}`;
    await prisma.cateringLead.update({
      where: { id: lead.id },
      data: { status: 'paid', notes: joinLeadNotes(notes) },
    });

    await Promise.race([
      sendCateringPaidEmail({
        id: lead.id,
        name: lead.name,
        amount,
        option: (lead.eventType || 'Catering').replace(/\s*\((pickup|delivery)\)$/, ''),
        people: lead.guestCount || '',
        when: niceEventDate(lead.eventDate),
        test: event.livemode === false,
      }).catch((err) => console.error('[StripeWebhook] Email failed:', err)),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ]);
    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('[StripeWebhook] error:', error?.message || error);
    // 500 so Stripe tries again later
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
