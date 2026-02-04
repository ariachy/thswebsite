// ============================================
// FILE: app/api/hours/route.ts
// Public Hours API - Returns current open/closed status
// ============================================

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DayHours {
  dayOfWeek: number;
  dayName: string;
  dayNameShort: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

interface CurrentStatus {
  isOpen: boolean;
  status: 'open' | 'closed';
  message: string;
}

interface TodayHoliday {
  reason: string | null;
  isClosed: boolean;
  openTime: string | null;
  closeTime: string | null;
}

interface ServiceStatus {
  hours: DayHours[];
  currentStatus: CurrentStatus;
  todayHoliday: TodayHoliday | null;
}

interface HoursResponse {
  dineIn: ServiceStatus;
  delivery: ServiceStatus;
  currentTime: string;
  currentDay: number;
  timezone: string;
}

// GET - Fetch current hours status (no auth required)
export async function GET() {
  try {
    // Get current time in Lisbon timezone
    const now = new Date();
    const lisbonTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Lisbon' }));
    const currentDay = lisbonTime.getDay(); // 0 = Sunday
    const currentHour = lisbonTime.getHours();
    const currentMinute = lisbonTime.getMinutes();
    const currentTimeMinutes = currentHour * 60 + currentMinute;
    const currentTimeStr = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    
    // Get today's date in YYYY-MM-DD format
    const todayStr = lisbonTime.toISOString().split('T')[0];

    // Check for holiday hours first
    const holidays = await prisma.holidayHours.findMany({
      where: {
        date: todayStr,
      },
    });

    // Get regular business hours
    const businessHours = await prisma.businessHours.findMany();

    // Helper to check if currently open
    const checkOpen = (openTime: string | null, closeTime: string | null): boolean => {
      if (!openTime || !closeTime) return false;
      
      const [openHour, openMin] = openTime.split(':').map(Number);
      const [closeHour, closeMin] = closeTime.split(':').map(Number);
      const openMinutes = openHour * 60 + (openMin || 0);
      const closeMinutes = closeHour * 60 + (closeMin || 0);
      
      return currentTimeMinutes >= openMinutes && currentTimeMinutes < closeMinutes;
    };

    // Helper to generate status message
    const getStatusMessage = (isOpen: boolean, openTime: string | null, closeTime: string | null, isClosed: boolean): string => {
      if (isClosed) return 'Closed today';
      if (!openTime || !closeTime) return 'Closed';
      if (isOpen) return `Open · Closes at ${closeTime}`;
      
      // Check if opens later today
      const [openHour, openMin] = openTime.split(':').map(Number);
      const openMinutes = openHour * 60 + (openMin || 0);
      
      if (currentTimeMinutes < openMinutes) {
        return `Closed · Opens at ${openTime}`;
      }
      
      return 'Closed';
    };

    // Build service status
    const buildServiceStatus = (service: 'dine_in' | 'delivery'): ServiceStatus => {
      // Get all hours for this service
      const serviceHours = businessHours.filter(h => h.service === service);
      
      // Build hours array
      const hours: DayHours[] = DAYS.map((dayName, dayOfWeek) => {
        const dayHours = serviceHours.find(h => h.dayOfWeek === dayOfWeek);
        return {
          dayOfWeek,
          dayName,
          dayNameShort: DAYS_SHORT[dayOfWeek],
          isOpen: dayHours?.isOpen ?? false,
          openTime: dayHours?.openTime ?? '12:00',
          closeTime: dayHours?.closeTime ?? '22:00',
        };
      });

      // Check for holiday
      const holiday = holidays.find(h => h.service === service || h.service === 'both');
      let todayHoliday: TodayHoliday | null = null;
      
      if (holiday) {
        todayHoliday = {
          reason: holiday.label,
          isClosed: !holiday.isOpen,
          openTime: holiday.openTime,
          closeTime: holiday.closeTime,
        };
      }

      // Calculate current status
      let isOpen = false;
      let openTime: string | null = null;
      let closeTime: string | null = null;
      let isClosed = false;

      if (holiday) {
        // Holiday overrides regular hours
        if (holiday.isOpen && holiday.openTime && holiday.closeTime) {
          openTime = holiday.openTime;
          closeTime = holiday.closeTime;
          isOpen = checkOpen(openTime, closeTime);
        } else {
          isClosed = true;
        }
      } else {
        // Use regular hours
        const todayHours = serviceHours.find(h => h.dayOfWeek === currentDay);
        if (todayHours && todayHours.isOpen) {
          openTime = todayHours.openTime;
          closeTime = todayHours.closeTime;
          isOpen = checkOpen(openTime, closeTime);
        } else {
          isClosed = true;
        }
      }

      const message = getStatusMessage(isOpen, openTime, closeTime, isClosed);

      return {
        hours,
        currentStatus: {
          isOpen,
          status: isOpen ? 'open' : 'closed',
          message,
        },
        todayHoliday,
      };
    };

    const response: HoursResponse = {
      dineIn: buildServiceStatus('dine_in'),
      delivery: buildServiceStatus('delivery'),
      currentTime: currentTimeStr,
      currentDay,
      timezone: 'Europe/Lisbon',
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to fetch hours status:', error);
    
    // Return default status on error
    const defaultServiceStatus: ServiceStatus = {
      hours: DAYS.map((dayName, dayOfWeek) => ({
        dayOfWeek,
        dayName,
        dayNameShort: DAYS_SHORT[dayOfWeek],
        isOpen: true,
        openTime: '12:00',
        closeTime: '22:00',
      })),
      currentStatus: {
        isOpen: false,
        status: 'closed',
        message: 'Closed',
      },
      todayHoliday: null,
    };

    return NextResponse.json({
      dineIn: defaultServiceStatus,
      delivery: defaultServiceStatus,
      currentTime: '00:00',
      currentDay: 0,
      timezone: 'Europe/Lisbon',
    });
  }
}
