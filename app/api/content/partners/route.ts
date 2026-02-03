import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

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
