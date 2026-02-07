import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/pages/features?section=concept_values
// Public read-only endpoint for feature cards
export async function GET(req: NextRequest) {
  try {
    const section = req.nextUrl.searchParams.get('section');
    const where: any = { active: true };
    if (section) where.section = section;

    const cards = await prisma.featureCard.findMany({
      where,
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(cards);
  } catch (error) {
    console.error('Failed to fetch feature cards:', error);
    return NextResponse.json({ error: 'Failed to fetch features' }, { status: 500 });
  }
}
