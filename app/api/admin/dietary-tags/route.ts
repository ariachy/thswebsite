import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET - List all dietary tags
export async function GET() {
  try {
    const tags = await prisma.dietaryTag.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    return NextResponse.json(tags);
  } catch (error) {
    console.error('Error fetching dietary tags:', error);
    return NextResponse.json({ error: 'Failed to fetch dietary tags' }, { status: 500 });
  }
}

// POST - Create new dietary tag
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Get max order
    const maxOrder = await prisma.dietaryTag.aggregate({
      _max: { order: true },
    });

    const tag = await prisma.dietaryTag.create({
      data: {
        slug: body.slug,
        name_en: body.name_en,
        name_pt: body.name_pt || '',
        name_fr: body.name_fr || '',
        name_it: body.name_it || '',
        icon: body.icon || null,
        color: body.color || null,
        active: body.active ?? true,
        order: body.order ?? (maxOrder._max.order ?? 0) + 1,
      },
    });

    return NextResponse.json(tag, { status: 201 });
  } catch (error) {
    console.error('Error creating dietary tag:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to create dietary tag', details: errorMessage }, { status: 500 });
  }
}
