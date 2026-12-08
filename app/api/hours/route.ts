// ============================================
// FILE: app/api/hours/route.ts
// Public Hours API - Returns current open/closed status
// All time comparisons use Europe/Lisbon timezone
// ============================================

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processHoursData, getDefaultHoursResponse } from '@/lib/hours-utils';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// GET - Fetch current hours status (no auth required)
export async function GET() {
  try {
    // Get today's date in Lisbon timezone for holiday lookup
    const now = new Date();
    const lisbonTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Lisbon' }));
    const todayStr = lisbonTime.toISOString().split('T')[0];

    // Fetch closing warning threshold from settings
    let closingWarningHours = 2;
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
      // Use default if setting doesn't exist
    }

    // Fetch data
    const [businessHours, holidays] = await Promise.all([
      prisma.businessHours.findMany(),
      prisma.holidayHours.findMany({ where: { date: todayStr } }),
    ]);

    // Process using shared utility
    const response = processHoursData(businessHours, holidays, closingWarningHours);

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to fetch hours status:', error);
    return NextResponse.json(getDefaultHoursResponse());
  }
}
