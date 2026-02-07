import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/db';

// GET - Fetch all sections content (admin)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type'); // 'tagline', 'delivery', 'cta', 'story', 'carbon', 'concept-hero'
    const page = searchParams.get('page'); // For CTAs: 'home', 'concept', 'menu', etc.

    let whereClause: any = {};

    if (type === 'tagline') {
      whereClause = { page: 'home', section: 'tagline' };
    } else if (type === 'delivery') {
      whereClause = { page: 'home', section: 'delivery' };
    } else if (type === 'cta' && page) {
      whereClause = { page, section: 'cta' };
    } else if (type === 'story') {
      whereClause = { page: 'concept', section: 'story' };
    } else if (type === 'carbon') {
      whereClause = { page: 'concept', section: 'carbon' };
    } else if (type === 'concept-hero') {
      whereClause = { page: 'concept', section: 'hero' };
    } else {
      return NextResponse.json({ error: 'Invalid type parameter' }, { status: 400 });
    }

    const blocks = await prisma.contentBlock.findMany({
      where: whereClause,
    });

    // Convert to object format grouped by field and locale
    const content: Record<string, string> = {};
    blocks.forEach((block) => {
      // Non-localized fields (stored with locale='en' but used as single value)
      if (block.field === 'buttonUrl' || block.field === 'backgroundColor' ||
          block.field === 'image1' || block.field === 'image2' || block.field === 'image3' ||
          block.field === 'rotatingText' || block.field === 'image' || block.field === 'backgroundImage') {
        content[block.field] = block.value;
      } else {
        content[`${block.field}_${block.locale}`] = block.value;
      }
    });

    return NextResponse.json(content);
  } catch (error) {
    console.error('Failed to fetch sections:', error);
    return NextResponse.json(
      { error: 'Failed to fetch sections' },
      { status: 500 }
    );
  }
}

// PUT - Update section content (admin)
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, page, content } = body;

    if (!type || !content) {
      return NextResponse.json({ error: 'Missing type or content' }, { status: 400 });
    }

    let targetPage = 'home';
    let targetSection = 'tagline';

    if (type === 'tagline') {
      targetPage = 'home';
      targetSection = 'tagline';
    } else if (type === 'delivery') {
      targetPage = 'home';
      targetSection = 'delivery';
    } else if (type === 'cta') {
      if (!page) {
        return NextResponse.json({ error: 'Page required for CTA' }, { status: 400 });
      }
      targetPage = page;
      targetSection = 'cta';
    } else if (type === 'story') {
      targetPage = 'concept';
      targetSection = 'story';
    } else if (type === 'carbon') {
      targetPage = 'concept';
      targetSection = 'carbon';
    } else if (type === 'concept-hero') {
      targetPage = 'concept';
      targetSection = 'hero';
    } else {
      return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
    }

    // Fields that don't need localization
    const nonLocalizedFields = [
      'buttonUrl', 'backgroundColor', 
      'image1', 'image2', 'image3',
      'rotatingText', 'image', 'backgroundImage'
    ];

    // Process each field in content
    for (const [key, value] of Object.entries(content)) {
      if (typeof value !== 'string') continue;

      // Check if it's a non-localized field
      if (nonLocalizedFields.includes(key)) {
        await prisma.contentBlock.upsert({
          where: {
            page_section_field_locale: {
              page: targetPage,
              section: targetSection,
              field: key,
              locale: 'en', // Use 'en' as default for non-localized
            },
          },
          update: { value },
          create: {
            page: targetPage,
            section: targetSection,
            field: key,
            locale: 'en',
            value,
          },
        });
      } else {
        // Parse localized field (e.g., title_en -> field: title, locale: en)
        const match = key.match(/^(.+)_(en|pt|fr|it)$/);
        if (match) {
          const [, field, locale] = match;
          await prisma.contentBlock.upsert({
            where: {
              page_section_field_locale: {
                page: targetPage,
                section: targetSection,
                field,
                locale,
              },
            },
            update: { value },
            create: {
              page: targetPage,
              section: targetSection,
              field,
              locale,
              value,
            },
          });
        }
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to update sections:', error);
    return NextResponse.json(
      { error: 'Failed to update sections' },
      { status: 500 }
    );
  }
}
