import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/db';

async function isAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

export async function GET(req: NextRequest) {
  if (!(await isAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const faqs = await prisma.fAQ.findMany({ orderBy: { order: 'asc' } });
  return NextResponse.json(faqs);
}

export async function POST(req: NextRequest) {
  if (!(await isAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    const count = await prisma.fAQ.count();
    const faq = await prisma.fAQ.create({ data: { ...body, order: body.order ?? count } });
    return NextResponse.json(faq, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
