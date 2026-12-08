import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/db';

// GET - Fetch holiday hours
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const showPast = searchParams.get('past') === 'true';

    const today = new Date().toISOString().split('T')[0];

    const where = showPast ? {} : { date: { gte: today } };

    const holidays = await prisma.holidayHours.findMany({
      where,
      orderBy: { date: 'asc' },
    });

    return NextResponse.json(holidays);
  } catch (error) {
    console.error('Failed to fetch holidays:', error);
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

// POST - Add holiday hours
export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    if (!data.date) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 });
    }

    if (!data.service) {
      return NextResponse.json({ error: 'Service type is required' }, { status: 400 });
    }

    // Ensure date is a string in YYYY-MM-DD format
    const dateStr = typeof data.date === 'string'
      ? data.date.split('T')[0]
      : new Date(data.date).toISOString().split('T')[0];

    const holiday = await prisma.holidayHours.create({
      data: {
        date: dateStr,
        service: data.service,       // 'dine_in', 'delivery', or 'both'
        isOpen: data.isOpen || false,
        openTime: data.isOpen ? (data.openTime || null) : null,
        closeTime: data.isOpen ? (data.closeTime || null) : null,
        label: data.label || null,
      },
    });

    return NextResponse.json(holiday);
  } catch (error) {
    console.error('Failed to create holiday:', error);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}

// PUT - Update holiday hours
export async function PUT(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    if (!data.id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const updateData: Record<string, unknown> = {};

    if (data.date !== undefined) {
      updateData.date = typeof data.date === 'string'
        ? data.date.split('T')[0]
        : new Date(data.date).toISOString().split('T')[0];
    }
    if (data.service !== undefined) {
      updateData.service = data.service;
    }
    if (data.isOpen !== undefined) {
      updateData.isOpen = data.isOpen;
      if (!data.isOpen) {
        updateData.openTime = null;
        updateData.closeTime = null;
      }
    }
    if (data.openTime !== undefined) {
      updateData.openTime = data.openTime || null;
    }
    if (data.closeTime !== undefined) {
      updateData.closeTime = data.closeTime || null;
    }
    if (data.label !== undefined) {
      updateData.label = data.label || null;
    }

    const holiday = await prisma.holidayHours.update({
      where: { id: data.id },
      data: updateData,
    });

    return NextResponse.json(holiday);
  } catch (error) {
    console.error('Failed to update holiday:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

// DELETE - Remove holiday hours
export async function DELETE(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    await prisma.holidayHours.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete holiday:', error);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
