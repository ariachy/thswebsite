import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// GET /api/menu/featured - Get featured menu items
export async function GET() {
  try {
    const featuredItems = await prisma.menuItem.findMany({
      where: {
        featured: true,
        available: true,
      },
      include: {
        category: {
          select: {
            slug: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 8,
    });

    return NextResponse.json(featuredItems);
  } catch (error) {
    console.error('Failed to fetch featured items:', error);
    return NextResponse.json([]);
  }
}
