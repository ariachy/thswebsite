import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/db';

async function checkAuth(request: NextRequest) {
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    cookieName: request.cookies.has('__Secure-next-auth.session-token')
      ? '__Secure-next-auth.session-token'
      : 'next-auth.session-token',
  });
  return !!token;
}

// GET single contact message
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const msg = await prisma.contactMessage.findUnique({
      where: { id: params.id },
    });

    if (!msg) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }

    return NextResponse.json(msg);
  } catch (error: any) {
    console.error('GET contact message error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// PUT - Update contact message
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const updateData: any = {};

    if (typeof body.read === 'boolean') updateData.read = body.read;
    if (typeof body.archived === 'boolean') updateData.archived = body.archived;
    if (typeof body.notes === 'string') updateData.notes = body.notes;

    const msg = await prisma.contactMessage.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json(msg);
  } catch (error: any) {
    console.error('PUT contact message error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await prisma.contactMessage.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE contact message error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}
