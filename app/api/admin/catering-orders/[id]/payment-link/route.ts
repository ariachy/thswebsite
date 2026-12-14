// POST /api/admin/catering-orders/:id/payment-link  { amount: 185.5 }
// Creates a Stripe payment link for one catering request (one payment only),
// switches off the request's previous link, and saves the new one in its notes.
import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { z } from 'zod';
import prisma from '@/lib/db';
import { euro, niceEventDate } from '@/lib/catering-offer';
import { joinLeadNotes, parseOrderMessage, splitLeadNotes } from '@/lib/catering-order-format';
import { createPaymentLink, deactivatePaymentLink, stripeStatus } from '@/lib/stripe';

export const dynamic = 'force-dynamic';

async function checkAuth(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: request.cookies.has('__Secure-next-auth.session-token')
      ? '__Secure-next-auth.session-token'
      : 'next-auth.session-token',
  });
  return !!token;
}

const schema = z.object({ amount: z.number().min(0.5).max(20000) });

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (!stripeStatus().configured) {
      return NextResponse.json({ error: 'Stripe is not connected yet: add STRIPE_SECRET_KEY to the server .env and restart the app.' }, { status: 503 });
    }
    const parsed = schema.safeParse(await request.json().catch(() => ({})));
    if (!parsed.success) return NextResponse.json({ error: 'Enter an amount between 0,50 € and 20 000 €.' }, { status: 400 });
    const cents = Math.round(parsed.data.amount * 100);

    const lead = await prisma.cateringLead.findUnique({ where: { id: params.id } });
    if (!lead) return NextResponse.json({ error: 'Request not found.' }, { status: 404 });

    const order = parseOrderMessage(lead.message);
    const option = (lead.eventType || 'Catering').replace(/\s*\((pickup|delivery)\)$/, '');
    const day = niceEventDate(lead.eventDate);
    const pt = !order.language || order.language.toUpperCase() === 'PT';
    const name = `The Happy Salad · ${option}${lead.guestCount ? `, ${lead.guestCount} ${pt ? 'pessoas' : 'people'}` : ''}${day ? `, ${day}` : ''}`;

    const notes = splitLeadNotes(lead.notes);
    if (notes.payment?.id) {
      await deactivatePaymentLink(notes.payment.id).catch((err) => console.warn('[PaymentLink] Could not switch off the old link:', err?.message));
    }

    const link = await createPaymentLink({ name, cents, leadId: lead.id, locale: pt ? 'pt' : 'en' });
    const amountText = euro(cents / 100);
    notes.payment = { url: link.url, amount: amountText, id: link.id };
    const saved = await prisma.cateringLead.update({
      where: { id: lead.id },
      data: { notes: joinLeadNotes(notes), status: ['new', 'contacted', 'quoted'].includes(lead.status) ? 'confirmed' : lead.status, read: true },
    });

    return NextResponse.json({ url: link.url, id: link.id, amount: amountText, notes: saved.notes, status: saved.status });
  } catch (error: any) {
    console.error('[PaymentLink] error:', error?.message || error);
    return NextResponse.json({ error: `Stripe: ${error?.message || 'something went wrong'}` }, { status: 502 });
  }
}
