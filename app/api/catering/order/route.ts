/**
 * Catering table order (e.g. the Christmas table)
 * Location: app/api/catering/order/route.ts
 *
 * Saves the order as a catering lead (Admin > Leads > Catering) and emails
 * the catering inbox. The price is worked out HERE from the admin settings,
 * never taken from the browser, so a changed page cannot change the price.
 *
 * Protection: rate limit, honeypot + time check (silent), reCAPTCHA v3.
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { verifyRecaptcha } from '@/lib/recaptcha';
import { checkForSpam } from '@/lib/anti-spam';
import { checkRateLimit } from '@/lib/rate-limit';
import { getPublicSettings } from '@/lib/data';
import { codeMatches, euro, offerFromSettings, priceFor, lisbonToday } from '@/lib/catering-offer';
import { sendCateringOrderEmail } from '@/lib/email';

export const dynamic = 'force-dynamic';

const schema = z.object({
  people: z.number().int(),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  email: z.union([z.literal(''), z.string().trim().email().max(255)]).optional().default(''),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.union([z.literal(''), z.string().regex(/^\d{2}:\d{2}$/)]).optional().default(''),
  fulfilment: z.enum(['pickup', 'delivery']),
  address: z.string().trim().max(300).optional().default(''),
  code: z.string().trim().max(40).optional().default(''),
  note: z.string().trim().max(2000).optional().default(''),
  locale: z.string().max(5).optional().default('en'),
  recaptchaToken: z.string().optional(),
  _hp: z.string().optional(),
  _timestamp: z.number().optional(),
});

const MESSAGES = {
  en: {
    invalid: 'Please check the form and try again.',
    closed: 'This offer is not available at the moment. Please contact us.',
    people: (min: number, max: number) => `Please choose between ${min} and ${max} people.`,
    date: 'Please choose a day from today onwards.',
    address: 'Please add the delivery address.',
    failed: 'Something went wrong. Please try again.',
  },
  pt: {
    invalid: 'Verifique o formulário e tente novamente.',
    closed: 'Esta oferta não está disponível de momento. Contacte-nos, por favor.',
    people: (min: number, max: number) => `Escolha entre ${min} e ${max} pessoas.`,
    date: 'Escolha um dia a partir de hoje.',
    address: 'Indique a morada de entrega.',
    failed: 'Ocorreu um erro. Tente novamente.',
  },
};

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'unknown';
  let msg = MESSAGES.en;
  try {
    const rate = checkRateLimit(`catering-order:${ip}`, { limit: 8, windowMs: 10 * 60 * 1000 });
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const parsed = schema.safeParse(await request.json());
    if (!parsed.success) return NextResponse.json({ error: msg.invalid }, { status: 400 });
    const d = parsed.data;
    msg = d.locale === 'pt' ? MESSAGES.pt : MESSAGES.en;

    // Spam: silent success, nothing saved
    const spam = checkForSpam({ _hp: d._hp, _timestamp: d._timestamp });
    if (!spam.passed) {
      console.warn(`[CateringOrder] Spam blocked (${spam.reason}) from IP: ${ip}`);
      return NextResponse.json({ success: true }, { status: 200 });
    }
    const captcha = await verifyRecaptcha(d.recaptchaToken, 'catering_order');
    if (!captcha.success) return NextResponse.json({ error: captcha.error || msg.invalid }, { status: 400 });

    const offer = offerFromSettings(await getPublicSettings());
    if (!offer.active) return NextResponse.json({ error: msg.closed }, { status: 400 });
    if (d.people < offer.min || d.people > offer.max) {
      return NextResponse.json({ error: msg.people(offer.min, offer.max) }, { status: 400 });
    }
    if (d.date < lisbonToday()) return NextResponse.json({ error: msg.date }, { status: 400 });
    if (d.fulfilment === 'delivery' && d.address.length < 5) {
      return NextResponse.json({ error: msg.address }, { status: 400 });
    }

    const codeOk = codeMatches(offer, d.code);
    const price = priceFor(offer, d.people, codeOk);
    const offerName = d.locale === 'pt' ? offer.name_pt : offer.name_en;
    const when = d.time ? `${d.date} ${d.time}` : d.date;

    // Everything the team needs, saved with the price that applied today
    const lines = [
      `ORDER: ${offer.name_en} for ${d.people} people`,
      `Price: ${euro(offer.price)} per person = ${euro(price.subtotal)}`,
      codeOk
        ? `Code ${offer.code}: -${offer.codePercent}% (-${euro(price.discount)})`
        : d.code
          ? `Code typed "${d.code}": not valid, no discount applied`
          : null,
      `TOTAL: ${euro(price.total)}${d.fulfilment === 'delivery' ? ' + delivery and setup (to confirm)' : ''}`,
      d.fulfilment === 'delivery' ? `Delivery and setup to: ${d.address}` : 'Pickup at the restaurant',
      d.note ? `Note: ${d.note}` : null,
      `Language: ${d.locale.toUpperCase()}`,
    ].filter(Boolean) as string[];

    const lead = await prisma.cateringLead.create({
      data: {
        name: d.name,
        email: d.email || '',
        phone: d.phone,
        company: null,
        eventType: `${offerName} (${d.fulfilment === 'delivery' ? 'delivery' : 'pickup'})`,
        eventDate: when,
        guestCount: String(d.people),
        message: lines.join('\n'),
        read: false,
        archived: false,
        status: 'new',
      },
    });

    sendCateringOrderEmail({
      name: d.name,
      phone: d.phone,
      email: d.email,
      when,
      people: d.people,
      lines,
      offerName: offer.name_en,
    }).catch((err) => console.error('[CateringOrder] Email failed:', err));

    return NextResponse.json({ success: true, id: lead.id, total: price.total, discount: price.discount }, { status: 201 });
  } catch (error: any) {
    console.error('[API] POST /api/catering/order error:', error?.message || error);
    return NextResponse.json({ error: msg.failed }, { status: 500 });
  }
}
