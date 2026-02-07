'use client';

import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { X } from 'lucide-react';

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

export interface ServiceData {
  hours: DayHours[];
  currentStatus: CurrentStatus;
}

export interface HoursData {
  dineIn: ServiceData;
  delivery: ServiceData;
  currentTime: string;
  currentDay: number;
  currentDayName: string;
}

export interface GroupedHoursEntry {
  label: string;
  time: string;
}

// ============================================
// Day Name Translations
// ============================================

export const dayTranslations: Record<string, Record<string, string>> = {
  pt: {
    Sunday: 'Dom', Monday: 'Seg', Tuesday: 'Ter',
    Wednesday: 'Qua', Thursday: 'Qui', Friday: 'Sex', Saturday: 'Sáb',
  },
  fr: {
    Sunday: 'Dim', Monday: 'Lun', Tuesday: 'Mar',
    Wednesday: 'Mer', Thursday: 'Jeu', Friday: 'Ven', Saturday: 'Sam',
  },
  it: {
    Sunday: 'Dom', Monday: 'Lun', Tuesday: 'Mar',
    Wednesday: 'Mer', Thursday: 'Gio', Friday: 'Ven', Saturday: 'Sab',
  },
};

export const dayTranslationsFull: Record<string, Record<string, string>> = {
  pt: {
    Sunday: 'Domingo', Monday: 'Segunda', Tuesday: 'Terça',
    Wednesday: 'Quarta', Thursday: 'Quinta', Friday: 'Sexta', Saturday: 'Sábado',
  },
  fr: {
    Sunday: 'Dimanche', Monday: 'Lundi', Tuesday: 'Mardi',
    Wednesday: 'Mercredi', Thursday: 'Jeudi', Friday: 'Vendredi', Saturday: 'Samedi',
  },
  it: {
    Sunday: 'Domenica', Monday: 'Lunedì', Tuesday: 'Martedì',
    Wednesday: 'Mercoledì', Thursday: 'Giovedì', Friday: 'Venerdì', Saturday: 'Sabato',
  },
};

// ============================================
// Helpers
// ============================================

/**
 * Smart-group consecutive days with identical hours into compact ranges.
 * e.g. Mon-Fri: 12:00 – 22:00, Sat-Sun: 13:00 – 22:00
 */
export function groupHours(hours: DayHours[], locale: string): GroupedHoursEntry[] {
  if (!hours || hours.length === 0) return [];

  const sorted = [...hours].sort((a, b) => {
    const aDay = a.dayOfWeek === 0 ? 7 : a.dayOfWeek;
    const bDay = b.dayOfWeek === 0 ? 7 : b.dayOfWeek;
    return aDay - bDay;
  });

  const getShortName = (dayName: string) => {
    if (locale !== 'en' && dayTranslations[locale]?.[dayName]) {
      return dayTranslations[locale][dayName];
    }
    return dayName.slice(0, 3);
  };

  const getTimeString = (day: DayHours): string => {
    if (!day.isOpen) return 'Closed';
    return `${day.openTime} – ${day.closeTime}`;
  };

  const groups: GroupedHoursEntry[] = [];
  let groupStart = sorted[0];
  let groupEnd = sorted[0];
  let currentTime = getTimeString(sorted[0]);

  for (let i = 1; i < sorted.length; i++) {
    const dayTime = getTimeString(sorted[i]);
    if (dayTime === currentTime) {
      groupEnd = sorted[i];
    } else {
      const startName = getShortName(groupStart.dayName);
      const endName = getShortName(groupEnd.dayName);
      groups.push({
        label: groupStart === groupEnd ? startName : `${startName}–${endName}`,
        time: currentTime,
      });
      groupStart = sorted[i];
      groupEnd = sorted[i];
      currentTime = dayTime;
    }
  }

  const startName = getShortName(groupStart.dayName);
  const endName = getShortName(groupEnd.dayName);
  groups.push({
    label: groupStart === groupEnd ? startName : `${startName}–${endName}`,
    time: currentTime,
  });

  return groups;
}

// ============================================
// StatusDot Component
// ============================================

export function StatusDot({ isOpen, size = 6 }: { isOpen: boolean; size?: number }) {
  return (
    <span
      className={`inline-block rounded-full flex-shrink-0 ${
        isOpen
          ? 'bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.4)]'
          : 'bg-red-400 shadow-[0_0_6px_rgba(248,113,113,0.4)]'
      }`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    />
  );
}

// ============================================
// DetailedHoursModal Component
// ============================================

interface DetailedHoursModalProps {
  hoursData: HoursData;
  locale: string;
  onClose: () => void;
}

export function DetailedHoursModal({ hoursData, locale, onClose }: DetailedHoursModalProps) {
  const t = useTranslations('footer');
  const { dineIn, delivery, currentDay } = hoursData;

  const sortByDay = (hours: DayHours[]) =>
    [...hours].sort((a, b) => {
      const aDay = a.dayOfWeek === 0 ? 7 : a.dayOfWeek;
      const bDay = b.dayOfWeek === 0 ? 7 : b.dayOfWeek;
      return aDay - bDay;
    });

  const dineInSorted = sortByDay(dineIn.hours);
  const deliverySorted = sortByDay(delivery.hours);

  const getDayName = (dayName: string) => {
    if (locale !== 'en' && dayTranslationsFull[locale]?.[dayName]) {
      return dayTranslationsFull[locale][dayName];
    }
    return dayName;
  };

  const formatTime = (day: DayHours) => {
    if (!day.isOpen) return t('closed') || 'Closed';
    return `${day.openTime} – ${day.closeTime}`;
  };

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={t('weeklyHours') || 'Weekly Hours'}
    >
      <div
        className="bg-brand-primary border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 sm:px-6 pt-5 pb-4 border-b border-white/8">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-bold text-sm sm:text-base tracking-tight">
              {t('weeklyHours') || 'Weekly Hours'}
            </h3>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full bg-white/5 hover:bg-white/10 text-white/40 hover:text-white/70
                         flex items-center justify-center transition-all duration-200"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Live status indicators */}
          <div className="flex gap-4 mt-3">
            <div className="flex items-center gap-1.5 text-[11px]">
              <StatusDot isOpen={dineIn.currentStatus.isOpen} />
              <span className="text-white/70">
                {t('dineIn') || 'Dine-in'}{' '}
                {dineIn.currentStatus.isOpen ? (t('open') || 'Open') : (t('closed') || 'Closed')}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px]">
              <StatusDot isOpen={delivery.currentStatus.isOpen} />
              <span className="text-white/70">
                {t('delivery') || 'Delivery'}{' '}
                {delivery.currentStatus.isOpen
                  ? delivery.currentStatus.showCloseWarning && delivery.currentStatus.closeTime
                    ? `· ${t('closesAt') || 'Closes'} ${delivery.currentStatus.closeTime}`
                    : (t('open') || 'Open')
                  : (t('closed') || 'Closed')}
              </span>
            </div>
          </div>
        </div>

        {/* Hours Table */}
        <div className="px-5 sm:px-6 py-2">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="text-white/30">
                <th className="text-left py-2.5 font-medium text-[10px] uppercase tracking-wider">
                  {t('day') || 'Day'}
                </th>
                <th className="text-center py-2.5 font-medium text-[10px] uppercase tracking-wider">
                  {t('dineIn') || 'Dine-in'}
                </th>
                <th className="text-center py-2.5 font-medium text-[10px] uppercase tracking-wider">
                  {t('delivery') || 'Delivery'}
                </th>
              </tr>
            </thead>
            <tbody>
              {dineInSorted.map((dineInDay, i) => {
                const deliveryDay = deliverySorted[i];
                const isToday = dineInDay.dayOfWeek === currentDay;
                const deliveryClosed = !deliveryDay.isOpen;

                return (
                  <tr
                    key={dineInDay.dayOfWeek}
                    className={`border-t border-white/[0.04] ${isToday ? 'bg-white/[0.04]' : ''}`}
                  >
                    <td className={`py-2.5 ${isToday ? 'text-white font-semibold' : 'text-white/50'}`}>
                      <span className="flex items-center gap-1.5">
                        {getDayName(dineInDay.dayName)}
                        {isToday && (
                          <span className="text-[8px] font-semibold px-1.5 py-0.5 rounded-full bg-brand-accent/15 text-brand-accent">
                            {t('today') || 'TODAY'}
                          </span>
                        )}
                      </span>
                    </td>
                    <td className={`text-center py-2.5 ${isToday ? 'text-white' : 'text-white/50'}`}>
                      {formatTime(dineInDay)}
                    </td>
                    <td className={`text-center py-2.5 ${
                      deliveryClosed ? 'text-red-400 font-medium' : isToday ? 'text-white' : 'text-white/50'
                    }`}>
                      {formatTime(deliveryDay)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Footer note */}
        <div className="px-5 sm:px-6 pb-4 pt-1 text-center">
          <p className="text-[9px] text-white/25">
            {t('hoursNote') || 'Hours may vary on holidays · Lisbon timezone (WET/WEST)'}
          </p>
        </div>
      </div>
    </div>
  );
}
