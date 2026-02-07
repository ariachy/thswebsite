import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// GET /api/blog/posts - Get published blog posts (public)
// Query params:
//   ?tag=slug        - Filter by tag slug
//   ?search=keyword  - Search in title/excerpt
//   ?limit=10        - Limit results
//   ?offset=0        - Pagination offset
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const limit = Math.min(parseInt(searchParams.get('limit') || '50'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');

    // Build where clause
    const where: any = {
      published: true,
      publishedAt: { not: null },
    };

    // Tag filter
    if (tag) {
      where.tags = {
        some: { slug: tag },
      };
    }

    // Search filter (searches across all locale titles and excerpts)
    if (search) {
      where.OR = [
        { title_en: { contains: search } },
        { title_pt: { contains: search } },
        { excerpt_en: { contains: search } },
        { excerpt_pt: { contains: search } },
      ];
    }

    const [posts, total] = await Promise.all([
      prisma.blogPost.findMany({
        where,
        include: {
          tags: {
            where: { active: true },
            orderBy: { name_en: 'asc' },
          },
        },
        orderBy: { publishedAt: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.blogPost.count({ where }),
    ]);

    return NextResponse.json({
      posts,
      total,
      limit,
      offset,
      hasMore: offset + limit < total,
    });
  } catch (error: any) {
    console.error('GET blog posts error:', error?.message);
    return NextResponse.json({ posts: [], total: 0, limit: 50, offset: 0, hasMore: false });
  }
}
