import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { checkRateLimit, getClientIP, RATE_LIMITS } from '@/lib/rate-limit';

const cateringSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(255),
  company: z.string().max(200).optional(),
  eventType: z.string().max(100).optional(),
  guestCount: z.string().max(20).optional(),
  message: z.string().max(2000).optional(),
});

export async function POST(request: NextRequest) {
  try {
    // Rate limiting
    const clientIP = getClientIP(request);
    const rateLimitResult = checkRateLimit(`catering:${clientIP}`, RATE_LIMITS.contact);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    const body = await request.json();
    
    // Validate input
    const validationResult = cateringSchema.safeParse(body);
    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid form data. Please check your input.' },
        { status: 400 }
      );
    }

    const data = validationResult.data;

    // Save to database
    await prisma.cateringLead.create({
      data: {
        name: data.name,
        email: data.email,
        company: data.company || null,
        eventType: data.eventType || null,
        guestCount: data.guestCount || null,
        message: data.message || null,
      },
    });

    // TODO: Send email notification to admin
    // Implement with SendGrid, Resend, or another email service

    return NextResponse.json(
      { success: true },
      { status: 201 }
    );
  } catch (error) {
    console.error('Catering form error:', error);
    
    return NextResponse.json(
      { error: 'Failed to submit. Please try again later.' },
      { status: 500 }
    );
  }
}
