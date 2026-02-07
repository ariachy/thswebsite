import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// GET /api/pages/sections?page=concept
// GET /api/pages/sections?page=concept&section=hero
// Public read-only endpoint for page sections
export async function GET(req: NextRequest) {
  try {
    const page = req.nextUrl.searchParams.get('page');
    const section = req.nextUrl.searchParams.get('section');

    if (!page) {
      return NextResponse.json({ error: 'page param required' }, { status: 400 });
    }

    // If specific section requested, return single object
    if (section) {
      const data = await prisma.pageSection.findUnique({
        where: { page_section: { page, section } },
      });
      if (!data) return NextResponse.json(null);
      return NextResponse.json(data);
    }

    // Otherwise return all sections for the page
    const sections = await prisma.pageSection.findMany({
      where: { page },
      orderBy: { section: 'asc' },
    });

    return NextResponse.json(sections);
  } catch (error) {
    console.error('Failed to fetch page sections:', error);
    return NextResponse.json({ error: 'Failed to fetch sections' }, { status: 500 });
  }
}
