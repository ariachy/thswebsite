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

// GET - List catering leads OR get single by ?id=xxx
export async function GET(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json(
        { leads: [], counts: { total: 0, unread: 0, new: 0, contacted: 0, quoted: 0, confirmed: 0, declined: 0, archived: 0 } },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    // Single lead by ID
    if (id) {
      const lead = await prisma.cateringLead.findUnique({ where: { id } });
      if (!lead) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 });
      }
      return NextResponse.json(lead);
    }

    // List leads
    const status = searchParams.get('status');
    let where: any = { archived: false };
    if (status) {
      where.status = status;
    }

    const cateringLeads = await prisma.cateringLead.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });

    const total = await prisma.cateringLead.count({ where: { archived: false } }).catch(() => 0);
    const unread = await prisma.cateringLead.count({ where: { read: false, archived: false } }).catch(() => 0);
    const newCount = await prisma.cateringLead.count({ where: { status: 'new', archived: false } }).catch(() => 0);
    const contacted = await prisma.cateringLead.count({ where: { status: 'contacted', archived: false } }).catch(() => 0);
    const quoted = await prisma.cateringLead.count({ where: { status: 'quoted', archived: false } }).catch(() => 0);
    const confirmed = await prisma.cateringLead.count({ where: { status: 'confirmed', archived: false } }).catch(() => 0);
    const declined = await prisma.cateringLead.count({ where: { status: 'declined', archived: false } }).catch(() => 0);
    const archived = await prisma.cateringLead.count({ where: { archived: true } }).catch(() => 0);

    return NextResponse.json({
      leads: Array.isArray(cateringLeads) ? cateringLeads : [],
      counts: { total, unread, new: newCount, contacted, quoted, confirmed, declined, archived },
    });
  } catch (error: any) {
    console.error('[API] GET /api/admin/leads/catering error:', error?.message || error);
    return NextResponse.json({
      leads: [],
      counts: { total: 0, unread: 0, new: 0, contacted: 0, quoted: 0, confirmed: 0, declined: 0, archived: 0 },
    });
  }
}

// PUT - Update a catering lead (id in body)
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
    if (typeof fields.status === 'string') updateData.status = fields.status;
    if (typeof fields.read === 'boolean') updateData.read = fields.read;
    if (typeof fields.archived === 'boolean') updateData.archived = fields.archived;
    if (typeof fields.notes === 'string') updateData.notes = fields.notes;

    const lead = await prisma.cateringLead.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json(lead);
  } catch (error: any) {
    console.error('[API] PUT /api/admin/leads/catering error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// DELETE - Delete a catering lead (id in body or query)
export async function DELETE(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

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

    await prisma.cateringLead.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('[API] DELETE /api/admin/leads/catering error:', error?.message || error);
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}

// POST - Create a catering lead
export async function POST(request: NextRequest) {
  try {
    const isAuth = await checkAuth(request);
    if (!isAuth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const lead = await prisma.cateringLead.create({
      data: {
        name: body.name || 'Test',
        email: body.email || 'test@example.com',
        phone: body.phone || '',
        company: body.company || '',
        eventType: body.eventType || '',
        eventDate: body.eventDate || '',
        guestCount: body.guestCount || null,
        message: body.message || '',
        status: 'new',
        read: false,
        archived: false,
      },
    });

    return NextResponse.json(lead, { status: 201 });
  } catch (error: any) {
    console.error('[API] POST /api/admin/leads/catering error:', error?.message || error);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}
