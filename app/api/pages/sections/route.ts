import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Public endpoint - no auth required
// GET /api/pages/sections?page=homepage&section=delivery

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page');
    const section = searchParams.get('section');

    if (!page || !section) {
      return NextResponse.json(
        { error: 'page and section parameters are required' },
        { status: 400 }
      );
    }

    // Try to find the section in the database
    const data = await prisma.pageSection.findFirst({
      where: {
        page,
        section,
      },
    });

    if (!data) {
      // Return empty object with defaults if not found
      return NextResponse.json({
        page,
        section,
        active: true,
      });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Error fetching page section:', error);
    return NextResponse.json(
      { error: 'Failed to fetch section' },
      { status: 500 }
    );
  }
}
