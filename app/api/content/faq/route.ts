import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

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
