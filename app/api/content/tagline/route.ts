import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// GET - Fetch tagline content (public)
export async function GET() {
  try {
    // Get tagline from ContentBlock
    const blocks = await prisma.contentBlock.findMany({
      where: {
        page: 'home',
        section: 'tagline',
      },
    });

    // Convert to object format
    const tagline: Record<string, string> = {};
    blocks.forEach((block) => {
      tagline[`${block.field}_${block.locale}`] = block.value;
    });

    // If no content, return defaults
    if (Object.keys(tagline).length === 0) {
      return NextResponse.json({
        text_en: 'Happiness, positivity & awesomeness in our exotic options!',
        text_pt: 'Felicidade, positividade e sabores incríveis nas nossas opções exóticas!',
        text_fr: 'Bonheur, positivité et saveurs incroyables dans nos options exotiques!',
        text_it: 'Felicità, positività e sapori incredibili nelle nostre opzioni esotiche!',
      });
    }

    return NextResponse.json(tagline);
  } catch (error) {
    console.error('Failed to fetch tagline:', error);
    return NextResponse.json(
      { error: 'Failed to fetch tagline' },
      { status: 500 }
    );
  }
}
