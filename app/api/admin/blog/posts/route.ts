import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const posts = await prisma.blogPost.findMany({
      include: { tags: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(posts);
  } catch (error: any) {
    console.error('GET blog posts error:', error?.message);
    return NextResponse.json({ error: 'Failed to fetch posts' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const { tagIds, ...fields } = body;

    const baseData: any = {
      slug: fields.slug || '',
      published: fields.published ?? false,
      publishedAt: fields.published ? new Date() : null,
      featuredImage: fields.featuredImage || null,
      imageAlt: fields.imageAlt || '',
      title_en: fields.title_en || '', title_pt: fields.title_pt || '',
      title_fr: fields.title_fr || '', title_it: fields.title_it || '',
      excerpt_en: fields.excerpt_en || '', excerpt_pt: fields.excerpt_pt || '',
      excerpt_fr: fields.excerpt_fr || '', excerpt_it: fields.excerpt_it || '',
      content_en: fields.content_en || '', content_pt: fields.content_pt || '',
      content_fr: fields.content_fr || '', content_it: fields.content_it || '',
      author_en: fields.author_en || 'The Happy Salad',
      author_pt: fields.author_pt || 'The Happy Salad',
      author_fr: fields.author_fr || 'The Happy Salad',
      author_it: fields.author_it || 'The Happy Salad',
      metaTitle_en: fields.metaTitle_en || '', metaTitle_pt: fields.metaTitle_pt || '',
      metaTitle_fr: fields.metaTitle_fr || '', metaTitle_it: fields.metaTitle_it || '',
      metaDescription_en: fields.metaDescription_en || '',
      metaDescription_pt: fields.metaDescription_pt || '',
      metaDescription_fr: fields.metaDescription_fr || '',
      metaDescription_it: fields.metaDescription_it || '',
      ...(tagIds?.length ? { tags: { connect: tagIds.map((id: string) => ({ id })) } } : {}),
    };

    try {
      const post = await prisma.blogPost.create({ data: baseData, include: { tags: true } });
      return NextResponse.json(post, { status: 201 });
    } catch (err: any) {
      // If imageAlt field not yet in Prisma client, retry without it
      if (err?.message?.includes('imageAlt')) {
        const { imageAlt, ...dataWithout } = baseData;
        const post = await prisma.blogPost.create({ data: dataWithout, include: { tags: true } });
        return NextResponse.json(post, { status: 201 });
      }
      throw err;
    }
  } catch (error: any) {
    console.error('POST blog post error:', error?.message);
    return NextResponse.json({ error: error?.message || 'Failed to create' }, { status: 500 });
  }
}
