import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET - List all allergens
export async function GET() {
  try {
    const allergens = await prisma.allergen.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    return NextResponse.json(allergens);
  } catch (error) {
    console.error('Error fetching allergens:', error);
    return NextResponse.json({ error: 'Failed to fetch allergens' }, { status: 500 });
  }
}

// POST - Create new allergen
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Get max order
    const maxOrder = await prisma.allergen.aggregate({
      _max: { order: true },
    });

    const allergen = await prisma.allergen.create({
      data: {
        slug: body.slug,
        name_en: body.name_en,
        name_pt: body.name_pt || '',
        name_fr: body.name_fr || '',
        name_it: body.name_it || '',
        icon: body.icon || null,
        active: body.active ?? true,
        order: body.order ?? (maxOrder._max.order ?? 0) + 1,
      },
    });

    return NextResponse.json(allergen, { status: 201 });
  } catch (error) {
    console.error('Error creating allergen:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to create allergen', details: errorMessage }, { status: 500 });
  }
}
