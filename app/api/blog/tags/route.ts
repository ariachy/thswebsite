import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// GET /api/blog/tags - Get active blog tags with post counts (public)
export async function GET(request: NextRequest) {
  try {
    const tags = await prisma.blogTag.findMany({
      where: { active: true },
      include: {
        _count: {
          select: {
            posts: {
              where: {
                published: true,
                publishedAt: { not: null },
              },
            },
          },
        },
      },
      orderBy: { name_en: 'asc' },
    });

    // Only return tags that have at least 1 published post
    const tagsWithPosts = tags
      .filter((tag) => (tag as any)._count.posts > 0)
      .map((tag) => ({
        id: tag.id,
        slug: tag.slug,
        name_en: tag.name_en,
        name_pt: tag.name_pt,
        name_fr: tag.name_fr,
        name_it: tag.name_it,
        postCount: (tag as any)._count.posts,
      }));

    return NextResponse.json(tagsWithPosts);
  } catch (error: any) {
    console.error('GET blog tags error:', error?.message);
    return NextResponse.json([]);
  }
}
