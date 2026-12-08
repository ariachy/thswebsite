import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/db';

// Helper: Normalize date to midnight UTC
function normalizeDate(dateInput: string | Date): Date {
  const date = new Date(dateInput);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

// GET - Fetch closures
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const futureOnly = searchParams.get('future') === 'true';

    const today = normalizeDate(new Date());

    const closures = await prisma.scheduledClosure.findMany({
      where: futureOnly ? { date: { gte: today } } : undefined,
      orderBy: { date: 'asc' },
    });

    return NextResponse.json(closures);
  } catch (error) {
    console.error('Failed to fetch closures:', error);
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

// POST - Add closure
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

    const closureDate = normalizeDate(data.date);

    // Check if already exists
    const existing = await prisma.scheduledClosure.findUnique({
      where: { date: closureDate },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'A closure already exists for this date' },
        { status: 400 }
      );
    }

    const closure = await prisma.scheduledClosure.create({
      data: {
        date: closureDate,
        reason: data.reason || null,
      },
    });

    return NextResponse.json(closure);
  } catch (error) {
    console.error('Failed to create closure:', error);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}

// PUT - Update closure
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

    const closure = await prisma.scheduledClosure.update({
      where: { id: data.id },
      data: {
        date: data.date ? normalizeDate(data.date) : undefined,
        reason: data.reason !== undefined ? data.reason : undefined,
      },
    });

    return NextResponse.json(closure);
  } catch (error) {
    console.error('Failed to update closure:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

// DELETE - Remove closure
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

    await prisma.scheduledClosure.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete closure:', error);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
