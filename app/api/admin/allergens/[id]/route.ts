import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET - Get single allergen
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const allergen = await prisma.allergen.findUnique({
      where: { id },
      include: {
        _count: {
          select: { items: true },
        },
      },
    });

    if (!allergen) {
      return NextResponse.json({ error: 'Allergen not found' }, { status: 404 });
    }

    return NextResponse.json(allergen);
  } catch (error) {
    console.error('Error fetching allergen:', error);
    return NextResponse.json({ error: 'Failed to fetch allergen' }, { status: 500 });
  }
}

// PUT - Update allergen
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    console.log('PUT /api/admin/allergens/[id] - ID:', id);
    console.log('PUT body:', JSON.stringify(body, null, 2));

    const allergen = await prisma.allergen.update({
      where: { id },
      data: {
        slug: body.slug,
        name_en: body.name_en,
        name_pt: body.name_pt || '',
        name_fr: body.name_fr || '',
        name_it: body.name_it || '',
        icon: body.icon || null,
        active: body.active ?? true,
        order: body.order ?? 0,
      },
    });

    console.log('Allergen updated successfully:', allergen.id);
    return NextResponse.json(allergen);
  } catch (error) {
    console.error('Error updating allergen:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: 'Failed to update allergen', details: errorMessage }, { status: 500 });
  }
}

// DELETE - Delete allergen
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.allergen.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting allergen:', error);
    return NextResponse.json({ error: 'Failed to delete allergen' }, { status: 500 });
  }
}
