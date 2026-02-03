import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/content/features - Get active features (public, no auth)
// Query params: ?section=whyus|catering|delivery
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const section = searchParams.get('section');

    const where: any = { active: true };
    if (section) {
      where.section = section;
    }

    const features = await prisma.featureCard.findMany({
      where,
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(features);
  } catch (error: any) {
    console.error('GET features error:', error?.message);
    return NextResponse.json([]);
  }
}
