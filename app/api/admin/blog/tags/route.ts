import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const tags = await prisma.blogTag.findMany({
      include: { _count: { select: { posts: true } } },
      orderBy: { name_en: 'asc' },
    });
    return NextResponse.json(tags);
  } catch (error: any) {
    console.error('GET blog tags error:', error?.message);
    return NextResponse.json({ error: 'Failed to fetch tags' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();

    // Validate required field
    if (!body.name_en?.trim()) {
      return NextResponse.json({ error: 'English name is required' }, { status: 400 });
    }

    // Auto-generate slug if not provided
    const slug = body.slug?.trim() || body.name_en.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    // Check for duplicate slug
    const existing = await prisma.blogTag.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ error: `A tag with slug "${slug}" already exists` }, { status: 409 });
    }

    const tag = await prisma.blogTag.create({
      data: {
        slug,
        active: body.active ?? true,
        name_en: body.name_en.trim(),
        name_pt: body.name_pt?.trim() || '',
        name_fr: body.name_fr?.trim() || '',
        name_it: body.name_it?.trim() || '',
      },
    });
    return NextResponse.json(tag, { status: 201 });
  } catch (error: any) {
    console.error('POST blog tag error:', error?.message);
    return NextResponse.json({ error: error?.message || 'Failed to create tag' }, { status: 500 });
  }
}
