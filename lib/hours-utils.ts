// ============================================
// FILE: lib/hours-utils.ts
// Shared hours processing logic — used by both
// the public /api/hours route and getHomepageData()
// ============================================

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DEFAULT_CLOSING_WARNING_HOURS = 2;

// ============================================
// Types
// ============================================

export interface DayHours {
  dayOfWeek: number;
  dayName: string;
  dayNameShort: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface CurrentStatus {
  isOpen: boolean;
  status: 'open' | 'closed';
  message: string;
  closeTime: string | null;
  openTime: string | null;
  showCloseWarning: boolean;
  nextOpenDay: string | null;
  nextOpenTime: string | null;
}

export interface TodayHoliday {
  reason: string | null;
  isClosed: boolean;
  openTime: string | null;
  closeTime: string | null;
}

export interface ServiceStatus {
  hours: DayHours[];
  currentStatus: CurrentStatus;
  todayHoliday: TodayHoliday | null;
}

export interface HoursResponse {
  dineIn: ServiceStatus;
  delivery: ServiceStatus;
  currentTime: string;
  currentDay: number;
  currentDayName: string;
  timezone: string;
}

// Raw DB row types
interface BusinessHoursRow {
  id: string;
  service: string;
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  createdAt: Date;
  updatedAt: Date;
}

interface HolidayHoursRow {
  id: string;
  date: string;
  service: string;
  isOpen: boolean;
  openTime: string | null;
  closeTime: string | null;
  label: string | null;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Main Processing Function
// ============================================

/**
 * Process raw business hours + holiday rows into the full
 * HoursResponse structure with live open/closed status.
 *
 * @param businessHours  - rows from BusinessHours table
 * @param holidays       - rows from HolidayHours matching today's date
 * @param closingWarningHours - hours before close to show warning (default 2)
 */
export function processHoursData(
  businessHours: BusinessHoursRow[],
  holidays: HolidayHoursRow[],
  closingWarningHours: number = DEFAULT_CLOSING_WARNING_HOURS
): HoursResponse {
  // Get current time in Lisbon timezone
  const now = new Date();
  const lisbonTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Lisbon' }));
  const currentDay = lisbonTime.getDay(); // 0 = Sunday
  const currentHour = lisbonTime.getHours();
  const currentMinute = lisbonTime.getMinutes();
  const currentTimeMinutes = currentHour * 60 + currentMinute;
  const currentTimeStr = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;

  const closingWarningMinutes = closingWarningHours * 60;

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
      if (nextOpenDay === DAYS[currentDay]) {
        return `Closed · Opens at ${nextOpenTime}`;
      }
      return `Closed · Opens ${nextOpenDay} at ${nextOpenTime}`;
    }

    return 'Closed';
  };

  // Build service status
  const buildServiceStatus = (service: 'dine_in' | 'delivery'): ServiceStatus => {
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
      if (holiday.isOpen && holiday.openTime && holiday.closeTime) {
        openTime = holiday.openTime;
        closeTime = holiday.closeTime;
        isOpen = checkOpen(openTime, closeTime);
      } else {
        todayIsClosed = true;
      }
    } else {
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

  return {
    dineIn: buildServiceStatus('dine_in'),
    delivery: buildServiceStatus('delivery'),
    currentTime: currentTimeStr,
    currentDay,
    currentDayName: DAYS[currentDay],
    timezone: 'Europe/Lisbon',
  };
}

// ============================================
// Default fallback response
// ============================================

export function getDefaultHoursResponse(): HoursResponse {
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

  return {
    dineIn: defaultServiceStatus,
    delivery: defaultServiceStatus,
    currentTime: '00:00',
    currentDay: 0,
    currentDayName: 'Sunday',
    timezone: 'Europe/Lisbon',
  };
}
