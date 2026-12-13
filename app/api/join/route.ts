// ============================================
// POST /api/join : job application from the "Join us" page
//
// Protection, as on the contact form: rate limit, honeypot + time check
// (silent fake success), reCAPTCHA v3. The CV is optional; when sent it must
// be a PDF, Word or image file of at most 5 MB, checked by its first bytes.
// Stored as private files (lib/job-applications.ts), emailed to the hiring
// inbox with the CV attached, and deleted automatically after 6 months.
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyRecaptcha } from '@/lib/recaptcha';
import { checkForSpam } from '@/lib/anti-spam';
import { checkRateLimit, getClientIP } from '@/lib/rate-limit';
import { sendJobApplicationEmails } from '@/lib/email';
import { CV_MAX_BYTES, checkCv, purgeExpired, saveApplication } from '@/lib/job-applications';
import { cleanPositions } from '@/lib/job-positions';

export const dynamic = 'force-dynamic';

const fieldsSchema = z.object({
  name: z.string().trim().min(2).max(100),
  // Optional: some applicants have no email. Phone is the required contact.
  email: z.union([z.literal(''), z.string().trim().email().max(255)]).optional().default(''),
  phone: z.string().trim().min(6).max(30),
  availability: z.string().trim().max(100).optional().default(''),
  message: z.string().trim().max(2000).optional().default(''),
  locale: z.enum(['en', 'pt', 'fr', 'it']).optional().default('en'),
  consent: z.literal('true'),
});

const ERRORS: Record<string, Record<string, string>> = {
  en: { tooMany: 'Too many attempts. Please try again in a few minutes.', invalid: 'Please check the form and try again.', positions: 'Please choose at least one position.', cvType: 'The CV must be a PDF, Word document or photo (JPG or PNG).', cvSize: 'The CV must be smaller than 5 MB.', failed: 'Your application could not be sent. Please try again.' },
  pt: { tooMany: 'Demasiadas tentativas. Tente novamente dentro de alguns minutos.', invalid: 'Verifique o formulário e tente novamente.', positions: 'Escolha pelo menos uma função.', cvType: 'O CV tem de ser um PDF, documento Word ou fotografia (JPG ou PNG).', cvSize: 'O CV tem de ter menos de 5 MB.', failed: 'Não foi possível enviar a candidatura. Tente novamente.' },
  fr: { tooMany: 'Trop de tentatives. Réessayez dans quelques minutes.', invalid: 'Vérifiez le formulaire et réessayez.', positions: 'Choisissez au moins un poste.', cvType: 'Le CV doit être un PDF, un document Word ou une photo (JPG ou PNG).', cvSize: 'Le CV doit faire moins de 5 Mo.', failed: "Votre candidature n'a pas pu être envoyée. Réessayez." },
  it: { tooMany: 'Troppi tentativi. Riprova tra qualche minuto.', invalid: 'Controlla il modulo e riprova.', positions: 'Scegli almeno un ruolo.', cvType: 'Il CV deve essere un PDF, un documento Word o una foto (JPG o PNG).', cvSize: 'Il CV deve essere inferiore a 5 MB.', failed: 'Non è stato possibile inviare la candidatura. Riprova.' },
};

export async function POST(request: NextRequest) {
  let locale = 'en';
  try {
    const ip = getClientIP(request);
    const limit = checkRateLimit(`join:${ip}`, { limit: 5, windowMs: 10 * 60 * 1000 });

    const form = await request.formData();
    const text = (key: string) => {
      const v = form.get(key);
      return typeof v === 'string' ? v : undefined;
    };
    locale = ['en', 'pt', 'fr', 'it'].includes(text('locale') || '') ? (text('locale') as string) : 'en';
    const msg = ERRORS[locale];

    if (!limit.allowed) {
      return NextResponse.json({ error: msg.tooMany }, { status: 429, headers: { 'Retry-After': '600' } });
    }

    // Anti-spam layer 1: honeypot + time check (fake success, so bots learn nothing)
    const ts = Number(text('_timestamp'));
    const spam = checkForSpam({ _hp: text('_hp'), _timestamp: Number.isFinite(ts) ? ts : undefined });
    if (!spam.passed) {
      console.warn(`[Join] Spam blocked (${spam.reason}) from IP: ${ip}`);
      return NextResponse.json({ success: true }, { status: 200 });
    }

    const parsed = fieldsSchema.safeParse({
      name: text('name'),
      email: (text('email') || '').trim(),
      phone: text('phone'),
      availability: text('availability'),
      message: text('message'),
      locale,
      consent: text('consent'),
    });
    if (!parsed.success) {
      return NextResponse.json({ error: msg.invalid }, { status: 400 });
    }

    const positions = cleanPositions(form.getAll('positions'));
    if (positions.length === 0) {
      return NextResponse.json({ error: msg.positions }, { status: 400 });
    }

    // Optional CV
    let cv: { bytes: Buffer; originalName: string; ext: string; mime: string } | null = null;
    const file = form.get('cv');
    if (file && typeof file !== 'string' && file.size > 0) {
      if (file.size > CV_MAX_BYTES) {
        return NextResponse.json({ error: msg.cvSize }, { status: 400 });
      }
      const bytes = Buffer.from(await file.arrayBuffer());
      const kind = checkCv(file.name || '', bytes);
      if (!kind) {
        return NextResponse.json({ error: msg.cvType }, { status: 400 });
      }
      cv = { bytes, originalName: file.name || `cv.${kind.ext}`, ext: kind.ext, mime: kind.mime };
    }

    // Anti-spam layer 2: reCAPTCHA v3
    const recaptcha = await verifyRecaptcha(text('recaptchaToken'), 'join');
    if (!recaptcha.success) {
      console.warn(`[Join] reCAPTCHA failed (score: ${recaptcha.score}) from IP: ${ip}`);
      return NextResponse.json({ error: recaptcha.error || msg.failed }, { status: 400 });
    }

    const { consent: _consent, ...rest } = parsed.data;
    const fields = { ...rest, positions: [...positions] };
    const saved = await saveApplication(fields, cv);

    // Applications past their retention date go now (cheap: a few small files)
    purgeExpired().catch((err) => console.error('[Join] Clean-up failed:', err));

    sendJobApplicationEmails({
      ...fields,
      deleteAfter: saved.deleteAfter,
      cv: cv ? { filename: `CV - ${fields.name.replace(/[^\p{L}\p{N} ._-]/gu, '')}.${cv.ext}`, content: cv.bytes, contentType: cv.mime } : null,
    }).catch((err) => console.error('[Join] Email send failed:', err));

    return NextResponse.json({ success: true }, { status: 201 });
  } catch (error: any) {
    console.error('[API] POST /api/join error:', error?.message || error);
    return NextResponse.json({ error: (ERRORS[locale] || ERRORS.en).failed }, { status: 500 });
  }
}
