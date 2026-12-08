import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

// Prisma singleton
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Helper to get ID from params (works with both Next.js 14 and 15)
async function getIdFromParams(params: { id: string } | Promise<{ id: string }>): Promise<string> {
  if (params instanceof Promise) {
    const resolved = await params;
    return resolved.id;
  }
  return params.id;
}

// GET - Get single item with relations
export async function GET(
  request: NextRequest,
  context: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const id = await getIdFromParams(context.params);
    console.log('GET /api/admin/menu/items/[id] - ID:', id);
    
    const item = await prisma.menuItem.findUnique({
      where: { id },
      include: {
        category: true,
        dietaryTags: true,
        allergens: true,
      },
    });

    if (!item) {
      console.log('Item not found:', id);
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    console.log('Found item:', item.name_en);
    return NextResponse.json(item);
  } catch (error) {
    console.error('GET Error:', error);
    const msg = error instanceof Error ? error.message : 'Unknown';
    return NextResponse.json({ error: 'Failed to fetch item', details: msg }, { status: 500 });
  }
}

// A slug identifies the dish in links and data: lowercase letters, numbers and
// hyphens, at least 3 characters, and not used by another dish.
async function slugProblem(slug: unknown, ownId?: string): Promise<string | null> {
  if (typeof slug !== 'string' || slug.length < 3 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    return 'Slug must be at least 3 characters: lowercase letters, numbers and hyphens only (for example "madre-mia").';
  }
  const other = await prisma.menuItem.findFirst({ where: { slug, ...(ownId ? { NOT: { id: ownId } } : {}) }, select: { id: true } });
  return other ? `The slug "${slug}" is already used by another item.` : null;
}

// PUT - Update menu item
export async function PUT(
  request: NextRequest,
  context: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const id = await getIdFromParams(context.params);
    const body = await request.json();

    const problem = await slugProblem(body.slug, id);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });

    console.log('PUT /api/admin/menu/items/[id] - ID:', id);

    // Extract relation IDs
    const dietaryTagIds = body.dietaryTagIds || [];
    const allergenIds = body.allergenIds || [];

    const item = await prisma.menuItem.update({
      where: { id },
      data: {
        slug: body.slug,
        categoryId: body.categoryId,
        name_en: body.name_en,
        name_pt: body.name_pt || '',
        name_fr: body.name_fr || '',
        name_it: body.name_it || '',
        description_en: body.description_en || '',
        description_pt: body.description_pt || '',
        description_fr: body.description_fr || '',
        description_it: body.description_it || '',
        price: body.price,
        discountedPrice: body.discountedPrice || null,
        upgradePrice: body.upgradePrice || null,
        image: body.image || null,
        available: body.available ?? true,
        featured: body.featured ?? false,
        isNew: body.isNew ?? false,
        order: body.order ?? 0,
        volume: body.volume || null,
        showNutrition: body.showNutrition ?? false,
        calories: body.calories || null,
        protein: body.protein || null,
        carbs: body.carbs || null,
        fat: body.fat || null,
        showCarbon: body.showCarbon ?? false,
        carbonKg: body.carbonKg || null,
        showNutritionInFeatured: body.showNutritionInFeatured ?? false,
        showCarbonInFeatured: body.showCarbonInFeatured ?? false,
        dietaryTags: {
          set: [],
          connect: dietaryTagIds.map((tagId: string) => ({ id: tagId })),
        },
        allergens: {
          set: [],
          connect: allergenIds.map((allergenId: string) => ({ id: allergenId })),
        },
      },
      include: {
        category: true,
        dietaryTags: true,
        allergens: true,
      },
    });

    console.log('Item updated:', item.id);
    return NextResponse.json(item);
  } catch (error) {
    console.error('PUT Error:', error);
    const msg = error instanceof Error ? error.message : 'Unknown';
    return NextResponse.json({ error: 'Failed to update item', details: msg }, { status: 500 });
  }
}

// DELETE - Delete menu item
export async function DELETE(
  request: NextRequest,
  context: { params: { id: string } | Promise<{ id: string }> }
) {
  try {
    const id = await getIdFromParams(context.params);
    console.log('DELETE /api/admin/menu/items/[id] - ID:', id);
    
    await prisma.menuItem.delete({ where: { id } });

    console.log('Item deleted:', id);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE Error:', error);
    const msg = error instanceof Error ? error.message : 'Unknown';
    return NextResponse.json({ error: 'Failed to delete item', details: msg }, { status: 500 });
  }
}
