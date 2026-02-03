import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET - Get single dietary tag
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const tag = await prisma.dietaryTag.findUnique({
      where: { id },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    if (!tag) {
      return NextResponse.json({ error: 'Dietary tag not found' }, { status: 404 });
    }

    return NextResponse.json(tag);
  } catch (error) {
    console.error('Error fetching dietary tag:', error);
    return NextResponse.json({ error: 'Failed to fetch dietary tag' }, { status: 500 });
  }
}

// PUT - Update dietary tag
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    console.log('PUT /api/admin/dietary-tags/[id] - ID:', id);
    console.log('PUT body:', JSON.stringify(body, null, 2));

    const tag = await prisma.dietaryTag.update({
      where: { id },
      data: {
        slug: body.slug,
        name_en: body.name_en,
        name_pt: body.name_pt || '',
        name_fr: body.name_fr || '',
        name_it: body.name_it || '',
        icon: body.icon || null,
        color: body.color || null,
        active: body.active ?? true,
        order: body.order ?? 0,
      },
    });

    console.log('Dietary tag updated successfully:', tag.id);
    return NextResponse.json(tag);
  } catch (error) {
    console.error('Error updating dietary tag:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to update dietary tag', details: errorMessage }, { status: 500 });
  }
}

// DELETE - Delete dietary tag
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.dietaryTag.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting dietary tag:', error);
    return NextResponse.json({ error: 'Failed to delete dietary tag' }, { status: 500 });
  }
}
