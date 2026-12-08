import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const post = await prisma.blogPost.findUnique({ where: { id: params.id }, include: { tags: true } });
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(post);
  } catch (error: any) {
    console.error('GET blog post error:', error?.message);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const { id: _id, createdAt, updatedAt, tags, tagIds, ...data } = body;

    if (data.published && !data.publishedAt) data.publishedAt = new Date();
    if (!data.published) data.publishedAt = null;

    const updateData: any = {
      ...data,
      ...(tagIds !== undefined ? { tags: { set: tagIds.map((id: string) => ({ id })) } } : {}),
    };

    try {
      const post = await prisma.blogPost.update({
        where: { id: params.id },
        data: updateData,
        include: { tags: true },
      });
      return NextResponse.json(post);
    } catch (err: any) {
      // If imageAlt field not yet in Prisma client, retry without it
      if (err?.message?.includes('imageAlt')) {
        const { imageAlt, ...dataWithout } = updateData;
        const post = await prisma.blogPost.update({
          where: { id: params.id },
          data: dataWithout,
          include: { tags: true },
        });
        return NextResponse.json(post);
      }
      throw err;
    }
  } catch (error: any) {
    console.error('PUT blog post error:', error?.message);
    return NextResponse.json({ error: error?.message || 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // Verify post exists
    const post = await prisma.blogPost.findUnique({ where: { id: params.id } });
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    // Disconnect tags first, then delete
    await prisma.blogPost.update({
      where: { id: params.id },
      data: { tags: { set: [] } },
    });
    await prisma.blogPost.delete({ where: { id: params.id } });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE blog post error:', error?.message);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
