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
    let scripts = await prisma.trackingScript.findMany({ orderBy: { name: 'asc' } });
    if (scripts.length === 0) {
      const defaults = [
        { name: 'ga4', label: 'Google Analytics 4' },
        { name: 'gtm', label: 'Google Tag Manager' },
        { name: 'meta_pixel', label: 'Meta Pixel' },
        { name: 'custom_head', label: 'Custom Head Scripts' },
        { name: 'custom_body', label: 'Custom Body Scripts' },
      ];
      for (const d of defaults) {
        await prisma.trackingScript.create({ data: { ...d, code: '', enabled: false } });
      }
      scripts = await prisma.trackingScript.findMany({ orderBy: { name: 'asc' } });
    }
    return NextResponse.json(scripts);
  } catch (error) {
    console.error('GET tracking error:', error);
    return NextResponse.json([]);
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const { name, id, createdAt, updatedAt, ...data } = body;
    if (!name && !id) return NextResponse.json({ error: 'name or id required' }, { status: 400 });
    let script;
    if (id) {
      script = await prisma.trackingScript.update({ where: { id }, data });
    } else {
      script = await prisma.trackingScript.update({ where: { name }, data });
    }
    return NextResponse.json(script);
  } catch (error) {
    console.error('PUT tracking error:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}
