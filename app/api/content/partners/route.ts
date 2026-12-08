import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// GET /api/content/partners - Get active partners (public)
export async function GET(request: NextRequest) {
  try {
    const partners = await prisma.partner.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(partners);
  } catch (error: any) {
    console.error('GET partners error:', error?.message);
    return NextResponse.json([]);
  }
}
