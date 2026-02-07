// ============================================
// FILE: app/api/hours/route.ts
// Public Hours API - Returns current open/closed status
// All time comparisons use Europe/Lisbon timezone (server-side only)
// ============================================

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DEFAULT_CLOSING_WARNING_HOURS = 2;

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
  closeTime: string | null;
  openTime: string | null;
  showCloseWarning: boolean;
  nextOpenDay: string | null;
  nextOpenTime: string | null;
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
  currentDayName: string;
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

    // Fetch closing warning threshold from settings
    let closingWarningHours = DEFAULT_CLOSING_WARNING_HOURS;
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

    const closingWarningMinutes = closingWarningHours * 60;

    // Check for holiday hours first
    const holidays = await prisma.holidayHours.findMany({
      where: { date: todayStr },
    });

    // Get regular business hours
    const businessHours = await prisma.businessHours.findMany();

    // Helper: parse time string to minutes since midnight
    const timeToMinutes = (time: string): number => {
      const [h, m] = time.split(':').map(Number);
      return h * 60 + (m || 0);
    };

    // Helper: check if currently within open hours
    const checkOpen = (openTime: string | null, closeTime: string | null): boolean => {
      if (!openTime || !closeTime) return false;
      const openMinutes = timeToMinutes(openTime);
      const closeMinutes = timeToMinutes(closeTime);
      return currentTimeMinutes >= openMinutes && currentTimeMinutes < closeMinutes;
    };

    // Helper: check if close time is within warning threshold
    const isCloseWarning = (closeTime: string | null): boolean => {
      if (!closeTime) return false;
      const closeMinutes = timeToMinutes(closeTime);
      const minutesUntilClose = closeMinutes - currentTimeMinutes;
      return minutesUntilClose > 0 && minutesUntilClose <= closingWarningMinutes;
    };

    // Helper: find next open day/time for a service
    const findNextOpen = (
      service: 'dine_in' | 'delivery',
      todayOpenTime: string | null,
      todayIsClosed: boolean
    ): { nextOpenDay: string | null; nextOpenTime: string | null } => {
      // If still before today's opening time, next open is today
      if (!todayIsClosed && todayOpenTime) {
        const openMinutes = timeToMinutes(todayOpenTime);
        if (currentTimeMinutes < openMinutes) {
          return { nextOpenDay: DAYS[currentDay], nextOpenTime: todayOpenTime };
        }
      }

      // Look through the next 7 days
      const serviceHours = businessHours.filter(h => h.service === service);
      for (let i = 1; i <= 7; i++) {
        const checkDay = (currentDay + i) % 7;
        const dayHours = serviceHours.find(h => h.dayOfWeek === checkDay);
        if (dayHours && dayHours.isOpen) {
          return { nextOpenDay: DAYS[checkDay], nextOpenTime: dayHours.openTime };
        }
      }

      return { nextOpenDay: null, nextOpenTime: null };
    };

    // Helper: build status message from structured data
    const buildMessage = (
      isOpen: boolean,
      closeTime: string | null,
      showCloseWarning: boolean,
      todayIsClosed: boolean,
      nextOpenDay: string | null,
      nextOpenTime: string | null
    ): string => {
      if (isOpen) {
        if (showCloseWarning && closeTime) {
          return `Open · Closes at ${closeTime}`;
        }
        return 'Open';
      }

      if (todayIsClosed && !nextOpenDay) return 'Closed';

      if (nextOpenDay && nextOpenTime) {
        // If next open is today (before opening), just show time
        if (nextOpenDay === DAYS[currentDay]) {
          return `Closed · Opens at ${nextOpenTime}`;
        }
        return `Closed · Opens ${nextOpenDay} at ${nextOpenTime}`;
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
      let todayIsClosed = false;

      if (holiday) {
        // Holiday overrides regular hours
        if (holiday.isOpen && holiday.openTime && holiday.closeTime) {
          openTime = holiday.openTime;
          closeTime = holiday.closeTime;
          isOpen = checkOpen(openTime, closeTime);
        } else {
          todayIsClosed = true;
        }
      } else {
        // Use regular hours
        const todayHours = serviceHours.find(h => h.dayOfWeek === currentDay);
        if (todayHours && todayHours.isOpen) {
          openTime = todayHours.openTime;
          closeTime = todayHours.closeTime;
          isOpen = checkOpen(openTime, closeTime);
        } else {
          todayIsClosed = true;
        }
      }

      const showCloseWarning = isOpen && isCloseWarning(closeTime);
      const { nextOpenDay, nextOpenTime } = isOpen
        ? { nextOpenDay: null, nextOpenTime: null }
        : findNextOpen(service, openTime, todayIsClosed);

      const message = buildMessage(isOpen, closeTime, showCloseWarning, todayIsClosed, nextOpenDay, nextOpenTime);

      return {
        hours,
        currentStatus: {
          isOpen,
          status: isOpen ? 'open' : 'closed',
          message,
          closeTime: isOpen ? closeTime : null,
          openTime: isOpen ? openTime : null,
          showCloseWarning,
          nextOpenDay,
          nextOpenTime,
        },
        todayHoliday,
      };
    };

    const response: HoursResponse = {
      dineIn: buildServiceStatus('dine_in'),
      delivery: buildServiceStatus('delivery'),
      currentTime: currentTimeStr,
      currentDay,
      currentDayName: DAYS[currentDay],
      timezone: 'Europe/Lisbon',
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error('Failed to fetch hours status:', error);

    // Return default status on error
    const defaultCurrentStatus: CurrentStatus = {
      isOpen: false,
      status: 'closed',
      message: 'Closed',
      closeTime: null,
      openTime: null,
      showCloseWarning: false,
      nextOpenDay: null,
      nextOpenTime: null,
    };

    const defaultServiceStatus: ServiceStatus = {
      hours: DAYS.map((dayName, dayOfWeek) => ({
        dayOfWeek,
        dayName,
        dayNameShort: DAYS_SHORT[dayOfWeek],
        isOpen: true,
        openTime: '12:00',
        closeTime: '22:00',
      })),
      currentStatus: defaultCurrentStatus,
      todayHoliday: null,
    };

    return NextResponse.json({
      dineIn: defaultServiceStatus,
      delivery: defaultServiceStatus,
      currentTime: '00:00',
      currentDay: 0,
      currentDayName: 'Sunday',
      timezone: 'Europe/Lisbon',
    });
  }
}
