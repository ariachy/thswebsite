/**
 * Catering form API route
 * Location: app/api/catering/route.ts
 * 
 * Protection layers:
 *   1. Rate limiting (5/min)
 *   2. Honeypot + time-based check (silent reject)
 *   3. reCAPTCHA v3 verification (error on fail)
 */
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { verifyRecaptcha } from '@/lib/recaptcha';
import { checkForSpam } from '@/lib/anti-spam';
import { sendCateringEmails } from '@/lib/email';

// Rate limiting
const rateLimit = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 5;
const RATE_WINDOW = 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimit.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  if (entry.count >= RATE_LIMIT) return false;
  entry.count++;
  return true;
}

const cateringSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().max(255),
  phone: z.string().max(20).optional(),
  company: z.string().max(200).optional(),
  eventType: z.string().max(100).optional(),
  eventDate: z.string().max(50).optional(),
  guestCount: z.union([z.number(), z.string()]).optional(),
  message: z.string().max(5000).optional(),
  // Anti-spam fields
  recaptchaToken: z.string().optional(),
  _hp: z.string().optional(),
  _timestamp: z.number().optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limit
    const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'unknown';
    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429, headers: { 'Retry-After': '60' } }
      );
    }

    const body = await request.json();
    const parsed = cateringSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid input', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      name, email, phone, company, eventType, eventDate,
      guestCount, message, recaptchaToken, _hp, _timestamp
    } = parsed.data;

    // --- Anti-spam layer 1: Honeypot + time-based check ---
    const spamCheck = checkForSpam({ _hp, _timestamp });
    if (!spamCheck.passed) {
      console.warn(`[Catering] Spam blocked (${spamCheck.reason}) from IP: ${ip}`);
      return NextResponse.json({ success: true }, { status: 200 });
    }

    // --- Anti-spam layer 2: reCAPTCHA v3 verification ---
    const recaptchaResult = await verifyRecaptcha(recaptchaToken, 'catering');
    if (!recaptchaResult.success) {
      console.warn(`[Catering] reCAPTCHA failed (score: ${recaptchaResult.score}) from IP: ${ip}`);
      return NextResponse.json(
        { error: recaptchaResult.error },
        { status: 400 }
      );
    }

    // --- All checks passed — save to database ---
    const guestCountStr = guestCount ? String(guestCount) : null;

    const cateringLead = await prisma.cateringLead.create({
      data: {
        name,
        email,
        phone: phone || null,
        company: company || null,
        eventType: eventType || null,
        eventDate: eventDate || null,
        guestCount: guestCountStr,
        message: message || null,
        read: false,
        archived: false,
        status: 'new',
      },
    });

    // Send emails (non-blocking)
    sendCateringEmails({
      name, email, phone, company, eventType, eventDate,
      guestCount: guestCountStr ?? undefined, message,
    }).catch((err) => {
      console.error('[Catering] Email send failed:', err);
    });

    return NextResponse.json(
      { success: true, id: cateringLead.id },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('[API] POST /api/catering error:', error?.message || error);
    return NextResponse.json(
      { error: 'Failed to submit inquiry. Please try again.' },
      { status: 500 }
    );
  }
}
