import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * GET /api/content/features?section=concept-values
 * 
 * Returns features filtered by section (optional)
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const section = searchParams.get('section');

    const where: any = {
      active: true,
    };

    if (section) {
      where.section = section;
    }

    const features = await prisma.featureCard.findMany({
      where,
      orderBy: { order: 'asc' },
    });

    return NextResponse.json(features);
  } catch (error) {
    console.error('Failed to fetch features:', error);
    return NextResponse.json([], { status: 200 });
  }
}
