import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET - List all categories
export async function GET() {
  try {
    const categories = await prisma.category.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Failed to fetch categories' }, { status: 500 });
  }
}

// POST - Create new category
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    // Get max order
    const maxOrder = await prisma.category.aggregate({
      _max: { order: true },
    });

    const category = await prisma.category.create({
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

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to create category', details: errorMessage }, { status: 500 });
  }
}
