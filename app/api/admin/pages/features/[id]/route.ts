import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { prisma } from '@/lib/db';

async function isAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await isAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const card = await prisma.featureCard.findUnique({ where: { id: params.id } });
  if (!card) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(card);
}

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await isAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const body = await req.json();
    delete body.id; delete body.createdAt; delete body.updatedAt;
    const card = await prisma.featureCard.update({ where: { id: params.id }, data: body });
    return NextResponse.json(card);
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await isAuth(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  await prisma.featureCard.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
