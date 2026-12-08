import { NextRequest, NextResponse } from 'next/server';
import { checkAuth } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET /api/admin/pages/sections?page=homepage
export async function GET(req: NextRequest) {
  if (!(await checkAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const page = req.nextUrl.searchParams.get('page');
  if (!page) return NextResponse.json({ error: 'page param required' }, { status: 400 });
  const sections = await prisma.pageSection.findMany({ where: { page }, orderBy: { section: 'asc' } });
  return NextResponse.json(sections);
}

// PUT /api/admin/pages/sections — upsert by page+section
export async function PUT(req: NextRequest) {
  if (!(await checkAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const { page, section, ...data } = body;
    if (!page || !section) return NextResponse.json({ error: 'page and section required' }, { status: 400 });
    delete data.id;
    delete data.createdAt;
    delete data.updatedAt;
    const result = await prisma.pageSection.upsert({
      where: { page_section: { page, section } },
      update: data,
      create: { page, section, ...data },
    });
    return NextResponse.json(result);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
