import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/db';

async function checkAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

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
    return NextResponse.json([]);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const tag = await prisma.blogTag.create({
      data: {
        slug: body.slug || body.name_en?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || '',
        active: body.active ?? true,
        name_en: body.name_en || '', name_pt: body.name_pt || '',
        name_fr: body.name_fr || '', name_it: body.name_it || '',
      },
    });
    return NextResponse.json(tag, { status: 201 });
  } catch (error: any) {
    console.error('POST blog tag error:', error?.message);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
