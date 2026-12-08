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

// GET - List contact messages OR get single by ?id=xxx
export async function GET(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json(
        { messages: [], counts: { total: 0, unread: 0, archived: 0 } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    // Single message by ID
    if (id) {
      const msg = await prisma.contactMessage.findUnique({ where: { id } });
      if (!msg) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      return NextResponse.json(msg);
    }

    // List messages
    const filter = searchParams.get('filter') || 'all';
    let where: any = {};
    if (filter === 'unread') {
      where = { read: false, archived: false };
    } else if (filter === 'archived') {
      where = { archived: true };
    } else {
      where = { archived: false };
    }

    const contactMessages = await prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.contactMessage.count({ where: { archived: false } }).catch(() => 0);
    const unread = await prisma.contactMessage.count({ where: { read: false, archived: false } }).catch(() => 0);
    const archived = await prisma.contactMessage.count({ where: { archived: true } }).catch(() => 0);

    return NextResponse.json({
      messages: Array.isArray(contactMessages) ? contactMessages : [],
      counts: { total, unread, archived },
    });
  } catch (error: any) {
    console.error('[API] GET /api/admin/leads/contact error:', error?.message || error);
    // Always return valid JSON with empty arrays — never let the page crash
    return NextResponse.json({
      messages: [],
      counts: { total: 0, unread: 0, archived: 0 },
    });
  }
}

// PUT - Update a contact message (id in body)
export async function PUT(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...fields } = body;

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    const updateData: any = {};
    if (typeof fields.read === 'boolean') updateData.read = fields.read;
    if (typeof fields.archived === 'boolean') updateData.archived = fields.archived;
    if (typeof fields.notes === 'string') updateData.notes = fields.notes;

    const msg = await prisma.contactMessage.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(msg);
  } catch (error: any) {
    console.error('[API] PUT /api/admin/leads/contact error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE - Delete a contact message (id in body or query)
export async function DELETE(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Try to get id from query param or body
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await request.json();
        id = body.id;
      } catch {
        // no body
      }
    }

    if (!id) {
      return NextResponse.json({ error: 'Missing id' }, { status: 400 });
    }

    await prisma.contactMessage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[API] DELETE /api/admin/leads/contact error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// POST - Create a contact message
export async function POST(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const msg = await prisma.contactMessage.create({
      data: {
        name: body.name || 'Test',
        email: body.email || 'test@example.com',
        phone: body.phone || '',
        subject: body.subject || '',
        message: body.message || '',
        read: false,
        archived: false,
      },
    });

    return NextResponse.json(msg, { status: 201 });
  } catch (error: any) {
    console.error('[API] POST /api/admin/leads/contact error:', error?.message || error);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
