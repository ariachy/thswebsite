import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

/**
 * GET /api/content/pages - Get page sections (public, no auth required)
 * 
 * Query params:
 *   ?page=concept&section=hero  → Single section (returns even if inactive)
 *   ?page=concept               → All ACTIVE sections for a page
 *   (no params)                 → All ACTIVE sections
 * 
 * IMPORTANT: When requesting a specific section (page + section), we return it 
 * even if inactive. This allows the frontend to know the section exists but 
 * should be hidden. The frontend component checks `active` and hides itself.
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page');
    const section = searchParams.get('section');

    const where: any = {};
    
    if (page) where.page = page;
    if (section) where.section = section;

    const sections = await prisma.pageSection.findMany({
      where,
      orderBy: [
        { page: 'asc' },
        { section: 'asc' },
      ],
    });

    // If requesting a SPECIFIC section (both page AND section params provided)
    // Return it even if inactive - frontend will check active and hide
    if (page && section) {
      const found = sections[0] || null;
      return NextResponse.json(found);
    }

    // For listing requests (page only, or no params)
    // Only return active sections
    return NextResponse.json(sections.filter(s => s.active));
  } catch (error: any) {
    console.error('GET page sections error:', error?.message);
    return NextResponse.json([]);
  }
}
