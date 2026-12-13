/**
 * Catering table order (the full table)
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
import { getCateringSaladItems, getPublicSettings } from '@/lib/data';
import {
  codeMatches,
  offerFromSettings,
  estimateFor,
  extraPrice,
  lisbonToday,
  maxSaladsFor,
  toCateringSalads,
  EXTRA_KEYS,
  type CateringExtra,
} from '@/lib/catering-offer';
import { sendCateringOrderEmail } from '@/lib/email';
import { buildOrderLines, type OrderInfo } from '@/lib/catering-order-format';

export const dynamic = 'force-dynamic';

const schema = z.object({
  option: z.enum(['party', 'bowls', 'bar']).optional().default('party'),
  extras: z.array(z.enum(['falafel', 'hummus', 'sweets'])).max(3).optional().default([]),
  salads: z.array(z.string().max(100)).max(10).optional().default([]),
  people: z.number().int(),
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(6).max(30),
  email: z.union([z.literal(''), z.string().trim().email().max(255)]).optional().default(''),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.union([z.literal(''), z.string().regex(/^\d{2}:\d{2}$/)]).optional().default(''),
  fulfilment: z.enum(['pickup', 'delivery']),
  address: z.string().trim().max(300).optional().default(''),
  company: z.string().trim().max(120).optional().default(''),
  nif: z.union([z.literal(''), z.string().trim().max(20).regex(/^[A-Za-z0-9 .\-]+$/)]).optional().default(''),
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
    salads: 'Please choose at least one salad.',
    failed: 'Something went wrong. Please try again.',
  },
  pt: {
    invalid: 'Verifique o formulário e tente novamente.',
    closed: 'Esta oferta não está disponível de momento. Contacte-nos, por favor.',
    people: (min: number, max: number) => `Escolha entre ${min} e ${max} pessoas.`,
    date: 'Escolha um dia a partir de hoje.',
    address: 'Indique a morada de entrega.',
    salads: 'Escolha pelo menos uma salada.',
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

    // Salads: only ones on the menu today, no repeats, up to the limit for the group
    const menuSalads = toCateringSalads(offer, await getCateringSaladItems());
    const chosen =
      d.option === 'bar'
        ? []
        : Array.from(new Set(d.salads))
            .map((slug) => menuSalads.find((s) => s.slug === slug))
            .filter((s): s is NonNullable<typeof s> => !!s)
            .slice(0, maxSaladsFor(d.people));
    if (d.option !== 'bar' && menuSalads.length > 0 && chosen.length === 0) {
      return NextResponse.json({ error: msg.salads }, { status: 400 });
    }

    const codeOk = codeMatches(offer, d.code);
    const extras = EXTRA_KEYS.filter((e) => d.extras.includes(e)) as CateringExtra[];
    const est = estimateFor(offer, d.option, d.people, extras, codeOk, chosen.map((s) => s.price));
    const optionName_en = d.option === 'party' ? offer.name_en : d.option === 'bowls' ? 'Salad bowls' : 'Salad bar';
    const optionName_pt = d.option === 'party' ? offer.name_pt : d.option === 'bowls' ? 'Taças de salada' : 'Salad bar';
    const when = d.time ? `${d.date} ${d.time}` : d.date;
    const extraNames: Record<CateringExtra, [string, string]> = {
      falafel: ['Tabuleiro de Falafel Bites', 'Falafel Bites tray'],
      hummus: ['Super Hummus para partilhar', 'Super Hummus to share'],
      sweets: ['12 docinhos', '12 sweet bites'],
    };

    // The order, described once, with the prices that applied today
    const info: OrderInfo = {
      option: d.option,
      optionName_pt,
      optionName_en,
      people: d.people,
      date: d.date,
      time: d.time,
      fulfilment: d.fulfilment,
      address: d.address,
      name: d.name,
      phone: d.phone,
      email: d.email,
      company: d.company,
      nif: d.nif.toUpperCase(),
      note: d.note,
      locale: d.locale,
      salads: chosen.map((s) => ({ name: s.name_pt, price: s.price })),
      extras: extras.map((e) => ({ name_pt: extraNames[e][0], name_en: extraNames[e][1], price: extraPrice(offer, e) })),
      partyPrice: offer.price,
      perPerson: est.perPerson,
      base: est.base,
      saladUp: est.saladUp,
      saladBarFrom: offer.saladBarFrom,
      code: { typed: d.code, ok: codeOk, code: offer.code, percent: offer.codePercent, discount: est.discount },
      total: est.total,
      quoted: est.quoted,
    };
    const lines = buildOrderLines(info);

    const lead = await prisma.cateringLead.create({
      data: {
        name: d.name,
        email: d.email || '',
        phone: d.phone,
        company: d.company || null,
        eventType: `${d.locale === 'pt' ? optionName_pt : optionName_en} (${d.fulfilment === 'delivery' ? 'delivery' : 'pickup'})`,
        eventDate: when,
        guestCount: String(d.people),
        message: lines.join('\n'),
        read: false,
        archived: false,
        status: 'new',
      },
    });

    // Email to the team (high priority). Waited for, up to 8 seconds, so it is not dropped;
    // the order is already saved, so a failed email never fails the order.
    await Promise.race([
      sendCateringOrderEmail({ id: lead.id, info }).catch((err) => console.error('[CateringOrder] Email failed:', err)),
      new Promise((resolve) => setTimeout(resolve, 8000)),
    ]);

    return NextResponse.json({ success: true, id: lead.id, total: est.total, discount: est.discount, codeOk }, { status: 201 });
  } catch (error: any) {
    console.error('[API] POST /api/catering/order error:', error?.message || error);
    return NextResponse.json({ error: msg.failed }, { status: 500 });
  }
}
