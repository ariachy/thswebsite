import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const item = await prisma.blogTag.findUnique({
      where: { id: params.id },
      include: { _count: { select: { posts: true } } },
    });
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error('GET blog tag error:', error?.message);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const { id: _id, createdAt, updatedAt, _count, posts, ...data } = body;

    // Check for duplicate slug if slug is being changed
    if (data.slug) {
      const existing = await prisma.blogTag.findFirst({
        where: { slug: data.slug, id: { not: params.id } },
      });
      if (existing) {
        return NextResponse.json({ error: `A tag with slug "${data.slug}" already exists` }, { status: 409 });
      }
    }

    const item = await prisma.blogTag.update({ where: { id: params.id }, data });
    return NextResponse.json(item);
  } catch (error: any) {
    console.error('PUT blog tag error:', error?.message);
    return NextResponse.json({ error: error?.message || 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Check if tag exists and count linked posts
    const tag = await prisma.blogTag.findUnique({
      where: { id: params.id },
      include: { _count: { select: { posts: true } } },
    });

    if (!tag) {
      return NextResponse.json({ error: 'Tag not found' }, { status: 404 });
    }

    // Block deletion if tag has linked posts
    const postCount = (tag as any)._count?.posts || 0;
    if (postCount > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete this tag — it is linked to ${postCount} post${postCount > 1 ? 's' : ''}. Remove the tag from all posts first.`,
          postCount,
        },
        { status: 409 }
      );
    }

    await prisma.blogTag.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE blog tag error:', error?.message);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
