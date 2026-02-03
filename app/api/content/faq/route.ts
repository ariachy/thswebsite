import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/content/faq - Get active FAQs (public)
export async function GET(request: NextRequest) {
  try {
    const faqs = await prisma.fAQ.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(faqs);
  } catch (error: any) {
    console.error('GET FAQs error:', error?.message);
    return NextResponse.json([]);
  }
}
