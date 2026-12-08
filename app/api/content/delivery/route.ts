import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// Default values if nothing in database
const defaults = {
  rotatingText: '• FRESH DAILY • ORDER NOW • HAPPY SALAD • DELIVERED FAST',
  image: '/images/homepage/delivery/bowls.webp',
};

// GET - Fetch delivery section content (public, no auth required)
export async function GET() {
  try {
    const blocks = await prisma.contentBlock.findMany({
      where: {
        page: 'home',
        section: 'delivery',
      },
    });

    // Build result with defaults
    const result: Record<string, string> = { ...defaults };

    blocks.forEach((block) => {
      if (block.field === 'rotatingText' || block.field === 'image') {
        result[block.field] = block.value;
      }
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to fetch delivery content:', error);
    // Return defaults on error so frontend still works
    return NextResponse.json(defaults);
  }
}
