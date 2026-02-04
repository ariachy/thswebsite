import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

/**
 * GET /api/content/blocks?page=concept&section=story
 * 
 * Returns content blocks as a flat object:
 * {
 *   title_en: "Our Story",
 *   title_pt: "Nossa História",
 *   paragraph1_en: "...",
 *   image1: "/images/..."
 * }
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page');
    const section = searchParams.get('section');

    if (!page || !section) {
      return NextResponse.json(
        { error: 'Missing page or section parameter' },
        { status: 400 }
      );
    }

    const blocks = await prisma.contentBlock.findMany({
      where: {
        page,
        section,
      },
    });

    // Transform to flat object with field_locale keys
    const result: Record<string, string> = {};
    
    for (const block of blocks) {
      const key = `${block.field}_${block.locale}`;
      result[key] = block.value;
      
      // For non-locale fields (like images, URLs), also set without locale suffix
      if (block.locale === 'en' && !['title', 'description', 'paragraph1', 'paragraph2', 'paragraph3', 'badge', 'buttonText', 'subtitle', 'lowLabel', 'mediumLabel', 'highLabel', 'text'].includes(block.field)) {
        result[block.field] = block.value;
      }
    }

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to fetch content blocks:', error);
    return NextResponse.json({}, { status: 200 });
  }
}
