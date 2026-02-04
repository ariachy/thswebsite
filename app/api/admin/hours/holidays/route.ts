import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { prisma } from '@/lib/db';

// Helper: Normalize date to midnight UTC
function normalizeDate(dateInput: string | Date): Date {
  const date = new Date(dateInput);
  date.setUTCHours(0, 0, 0, 0);
  return date;
}

// GET - Fetch holiday hours
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const showPast = searchParams.get('past') === 'true';

    const today = new Date();
    today.setHours(0, 0, 0, 0);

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
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    if (!data.date) {
      return NextResponse.json({ error: 'Date is required' }, { status: 400 });
    }

    // Must apply to at least one
    if (!data.appliesToDineIn && !data.appliesToDelivery) {
      return NextResponse.json(
        { error: 'Must apply to at least dine-in or delivery' },
        { status: 400 }
      );
    }

    const holidayDate = normalizeDate(data.date);

    const holiday = await prisma.holidayHours.create({
      data: {
        date: holidayDate,
        reason: data.reason || null,
        
        // Dine-in
        appliesToDineIn: data.appliesToDineIn || false,
        dineInClosed: data.appliesToDineIn ? (data.dineInClosed !== false) : true,
        dineInOpenTime: data.appliesToDineIn && !data.dineInClosed ? data.dineInOpenTime : null,
        dineInCloseTime: data.appliesToDineIn && !data.dineInClosed ? data.dineInCloseTime : null,
        
        // Delivery
        appliesToDelivery: data.appliesToDelivery || false,
        deliveryClosed: data.appliesToDelivery ? (data.deliveryClosed !== false) : true,
        deliveryOpenTime: data.appliesToDelivery && !data.deliveryClosed ? data.deliveryOpenTime : null,
        deliveryCloseTime: data.appliesToDelivery && !data.deliveryClosed ? data.deliveryCloseTime : null,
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
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const data = await request.json();

    if (!data.id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const updateData: any = {};

    if (data.date !== undefined) {
      updateData.date = normalizeDate(data.date);
    }
    if (data.reason !== undefined) {
      updateData.reason = data.reason || null;
    }
    
    // Dine-in updates
    if (data.appliesToDineIn !== undefined) {
      updateData.appliesToDineIn = data.appliesToDineIn;
    }
    if (data.dineInClosed !== undefined) {
      updateData.dineInClosed = data.dineInClosed;
      if (data.dineInClosed) {
        updateData.dineInOpenTime = null;
        updateData.dineInCloseTime = null;
      }
    }
    if (data.dineInOpenTime !== undefined) {
      updateData.dineInOpenTime = data.dineInOpenTime || null;
    }
    if (data.dineInCloseTime !== undefined) {
      updateData.dineInCloseTime = data.dineInCloseTime || null;
    }
    
    // Delivery updates
    if (data.appliesToDelivery !== undefined) {
      updateData.appliesToDelivery = data.appliesToDelivery;
    }
    if (data.deliveryClosed !== undefined) {
      updateData.deliveryClosed = data.deliveryClosed;
      if (data.deliveryClosed) {
        updateData.deliveryOpenTime = null;
        updateData.deliveryCloseTime = null;
      }
    }
    if (data.deliveryOpenTime !== undefined) {
      updateData.deliveryOpenTime = data.deliveryOpenTime || null;
    }
    if (data.deliveryCloseTime !== undefined) {
      updateData.deliveryCloseTime = data.deliveryCloseTime || null;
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
    const session = await getServerSession();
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
