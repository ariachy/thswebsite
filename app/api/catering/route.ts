import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { sendCateringEmails } from '@/lib/email';

// Rate limiting
const rateLimit = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 5;
const RATE_WINDOW = 60 * 1000; // 1 minute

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

// Validation schema
const cateringSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email().max(255),
  company: z.string().max(200).optional(),
  eventType: z.string().max(100).optional(),
  guestCount: z.string().max(20).optional(),
  message: z.string().max(5000).optional(),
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

    const { name, email, company, eventType, guestCount, message } = parsed.data;

    // 1. Save to database
    const lead = await prisma.cateringLead.create({
      data: {
        name,
        email,
        company: company || null,
        eventType: eventType || null,
        guestCount: guestCount || null,
        message: message || null,
        read: false,
        archived: false,
        status: 'new',
      },
    });

    // 2. Send emails (non-blocking)
    sendCateringEmails({ name, email, company, eventType, guestCount, message }).catch((err) => {
      console.error('[Catering] Email send failed:', err);
    });

    return NextResponse.json(
      { success: true, id: lead.id },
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
