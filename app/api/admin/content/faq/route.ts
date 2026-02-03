import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/db';

async function checkAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

export async function GET(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const items = await prisma.fAQ.findMany({ orderBy: { order: 'asc' } });
    return NextResponse.json(items);
  } catch (error: any) {
    console.error('GET FAQ error:', error?.message);
    return NextResponse.json([]);
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const count = await prisma.fAQ.count();
    const item = await prisma.fAQ.create({
      data: {
        order: body.order ?? count,
        active: body.active ?? true,
        question_en: body.question_en || '', question_pt: body.question_pt || '',
        question_fr: body.question_fr || '', question_it: body.question_it || '',
        answer_en: body.answer_en || '', answer_pt: body.answer_pt || '',
        answer_fr: body.answer_fr || '', answer_it: body.answer_it || '',
      },
    });
    return NextResponse.json(item, { status: 201 });
  } catch (error: any) {
    console.error('POST FAQ error:', error?.message);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
