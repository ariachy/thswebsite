import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/blog/posts/[slug] - Get single post by slug with related posts
export async function GET(
  request: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const preview = searchParams.get('preview') === 'true';

    const post = await prisma.blogPost.findUnique({
      where: { slug: params.slug },
      include: { tags: true },
    });

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (!post.published && !preview) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    // Get related posts by tags
    let relatedPosts: any[] = [];
    if (post.tags.length > 0) {
      const tagIds = post.tags.map(t => t.id);
      relatedPosts = await prisma.blogPost.findMany({
        where: {
          published: true,
          id: { not: post.id },
          tags: { some: { id: { in: tagIds } } }
        },
        include: { tags: true },
        orderBy: { publishedAt: 'desc' },
        take: 3,
      });
    }

    // Fill with recent posts if needed
    if (relatedPosts.length < 3) {
      const existingIds = [post.id, ...relatedPosts.map(p => p.id)];
      const morePosts = await prisma.blogPost.findMany({
        where: {
          published: true,
          id: { notIn: existingIds },
        },
        include: { tags: true },
        orderBy: { publishedAt: 'desc' },
        take: 3 - relatedPosts.length,
      });
      relatedPosts = [...relatedPosts, ...morePosts];
    }

    return NextResponse.json({ post, relatedPosts });
  } catch (error: any) {
    console.error('GET blog post error:', error?.message);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
