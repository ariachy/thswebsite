import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/db';

async function isAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

// GET /api/admin/pages/features?section=why_us
export async function GET(req: NextRequest) {
  if (!(await isAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const section = req.nextUrl.searchParams.get('section');
  const where = section ? { section } : {};
  const cards = await prisma.featureCard.findMany({ where, orderBy: { order: 'asc' } });
  return NextResponse.json(cards);
}

export async function POST(req: NextRequest) {
  if (!(await isAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    if (!body.section) return NextResponse.json({ error: 'section required' }, { status: 400 });
    const count = await prisma.featureCard.count({ where: { section: body.section } });
    const card = await prisma.featureCard.create({ data: { ...body, order: body.order ?? count } });
    return NextResponse.json(card, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
