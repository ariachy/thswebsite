import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/db';

async function checkAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const post = await prisma.blogPost.findUnique({ where: { id: params.id }, include: { tags: true } });
    if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(post);
  } catch (error: any) {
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
    const post = await prisma.blogPost.update({
      where: { id: params.id },
      data: {
        ...data,
        ...(tagIds !== undefined ? { tags: { set: tagIds.map((id: string) => ({ id })) } } : {}),
      },
      include: { tags: true },
    });
    return NextResponse.json(post);
  } catch (error: any) {
    console.error('PUT blog post error:', error?.message);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    await prisma.blogPost.delete({ where: { id: params.id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
