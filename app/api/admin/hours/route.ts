// ============================================
// FILE: app/api/admin/hours/route.ts
// API for managing business hours and holidays
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import { prisma } from '@/lib/db';

// GET - Fetch all business hours, holidays, and display settings
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch regular business hours
    const businessHours = await prisma.businessHours.findMany({
      orderBy: [
        { service: 'asc' },
        { dayOfWeek: 'asc' },
      ],
    });

    // Fetch holiday hours
    const holidayHours = await prisma.holidayHours.findMany({
      orderBy: { date: 'asc' },
    });

    // Fetch closing warning threshold setting
    let closingWarningHours = 2; // default
    try {
      const setting = await prisma.setting.findUnique({
        where: { key: 'hours_closing_warning_hours' },
      });
      if (setting?.value) {
        const parsed = parseFloat(setting.value);
        if (!isNaN(parsed) && parsed > 0) {
          closingWarningHours = parsed;
        }
      }
    } catch {
      // Use default
    }

    // Organize by service
    const dineInHours = businessHours.filter(h => h.service === 'dine_in');
    const deliveryHours = businessHours.filter(h => h.service === 'delivery');

    return NextResponse.json({
      dineIn: dineInHours,
      delivery: deliveryHours,
      holidays: holidayHours,
      closingWarningHours,
    });
  } catch (error) {
    console.error('Error fetching hours:', error);
    return NextResponse.json({ error: 'Failed to fetch hours' }, { status: 500 });
  }
}

// PUT - Update business hours or holiday
export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { type, data } = body;

    if (type === 'business') {
      // Update regular business hours
      const { service, dayOfWeek, isOpen, openTime, closeTime } = data;
      
      const updated = await prisma.businessHours.upsert({
        where: {
          service_dayOfWeek: {
            service,
            dayOfWeek,
          },
        },
        update: {
          isOpen,
          openTime,
          closeTime,
        },
        create: {
          service,
          dayOfWeek,
          isOpen,
          openTime,
          closeTime,
        },
      });

      return NextResponse.json(updated);
    }

    if (type === 'holiday') {
      // Update holiday hours
      const { id, date, service, isOpen, openTime, closeTime, label } = data;
      
      if (id) {
        // Update existing
        const updated = await prisma.holidayHours.update({
          where: { id },
          data: { date, service, isOpen, openTime, closeTime, label },
        });
        return NextResponse.json(updated);
      } else {
        // Create new
        const created = await prisma.holidayHours.create({
          data: { date, service, isOpen, openTime, closeTime, label },
        });
        return NextResponse.json(created);
      }
    }

    return NextResponse.json({ error: 'Invalid type' }, { status: 400 });
  } catch (error) {
    console.error('Error updating hours:', error);
    return NextResponse.json({ error: 'Failed to update hours' }, { status: 500 });
  }
}

// POST - Bulk update hours and display settings
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { dineIn, delivery, closingWarningHours } = body;

    // Update dine-in hours
    if (dineIn && Array.isArray(dineIn)) {
      for (const hour of dineIn) {
        await prisma.businessHours.upsert({
          where: {
            service_dayOfWeek: {
              service: 'dine_in',
              dayOfWeek: hour.dayOfWeek,
            },
          },
          update: {
            isOpen: hour.isOpen,
            openTime: hour.openTime,
            closeTime: hour.closeTime,
          },
          create: {
            service: 'dine_in',
            dayOfWeek: hour.dayOfWeek,
            isOpen: hour.isOpen,
            openTime: hour.openTime,
            closeTime: hour.closeTime,
          },
        });
      }
    }

    // Update delivery hours
    if (delivery && Array.isArray(delivery)) {
      for (const hour of delivery) {
        await prisma.businessHours.upsert({
          where: {
            service_dayOfWeek: {
              service: 'delivery',
              dayOfWeek: hour.dayOfWeek,
            },
          },
          update: {
            isOpen: hour.isOpen,
            openTime: hour.openTime,
            closeTime: hour.closeTime,
          },
          create: {
            service: 'delivery',
            dayOfWeek: hour.dayOfWeek,
            isOpen: hour.isOpen,
            openTime: hour.openTime,
            closeTime: hour.closeTime,
          },
        });
      }
    }

    // Save closing warning threshold setting
    if (closingWarningHours !== undefined) {
      const value = String(Math.max(0.5, Math.min(12, parseFloat(closingWarningHours) || 2)));
      await prisma.setting.upsert({
        where: { key: 'hours_closing_warning_hours' },
        update: { value },
        create: { key: 'hours_closing_warning_hours', value },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error saving hours:', error);
    return NextResponse.json({ error: 'Failed to save hours' }, { status: 500 });
  }
}

// DELETE - Delete a holiday
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID required' }, { status: 400 });
    }

    await prisma.holidayHours.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting holiday:', error);
    return NextResponse.json({ error: 'Failed to delete holiday' }, { status: 500 });
  }
}
