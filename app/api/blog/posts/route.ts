import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/blog/posts - Get all published posts (public)
export async function GET(request: NextRequest) {
  try {
    const posts = await prisma.blogPost.findMany({
      where: { published: true },
      include: { tags: true },
      orderBy: { publishedAt: 'desc' },
    });
    return NextResponse.json(posts);
  } catch (error: any) {
    console.error('GET public blog posts error:', error?.message);
    return NextResponse.json([]);
  }
}
