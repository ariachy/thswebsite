import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };
const prisma = globalForPrisma.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export async function GET() {
  try {
    const items = await prisma.menuItem.findMany({
      include: {
        category: true,
        dietaryTags: true,
        allergens: true,
      },
      orderBy: { order: 'asc' },
    });
    return NextResponse.json(items);
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json([]);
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const problem = await slugProblem(body.slug);
    if (problem) return NextResponse.json({ error: problem }, { status: 400 });
    const item = await prisma.menuItem.create({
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
        price: body.price || 0,
        image: body.image || null,
        available: body.available ?? true,
        featured: body.featured ?? false,
        isNew: body.isNew ?? false,
        order: body.order ?? 0,
        dietaryTags: body.dietaryTagIds?.length ? {
          connect: body.dietaryTagIds.map((id: string) => ({ id })),
        } : undefined,
        allergens: body.allergenIds?.length ? {
          connect: body.allergenIds.map((id: string) => ({ id })),
        } : undefined,
      },
      include: { category: true, dietaryTags: true, allergens: true },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error) {
    console.error('Error:', error);
    return NextResponse.json({ error: 'Failed' }, { status: 500 });
  }
}
