'use client';

// ============================================
// FILE: components/visit/OpenStatus.tsx
// "Open now / Closed" tag for the ad landing pages (dine-in hours).
// Green when open, red when closed. The words carry the meaning too,
// so it still reads without colour.
//
// The page fills it in on load; it then checks again every minute so a
// page left open does not keep showing "Open" after closing time.
// ============================================

import { useEffect, useState } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { dayTranslationsFull } from '@/components/shared/hours';

interface Status {
  isOpen: boolean;
  closeTime: string | null;
  nextOpenDay: string | null;
  nextOpenTime: string | null;
}

interface OpenStatusProps {
  initialStatus: Status;
  /** Today's weekday name in English, as the hours data gives it (e.g. "Saturday") */
  initialDayName: string;
  className?: string;
}

export default function OpenStatus({ initialStatus, initialDayName, className = '' }: OpenStatusProps) {
  const t = useTranslations('visit');
  const locale = useLocale();
  const [status, setStatus] = useState<Status>(initialStatus);
  const [today, setToday] = useState(initialDayName);

  useEffect(() => {
    const refresh = async () => {
      try {
        const res = await fetch('/api/hours', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.dineIn?.currentStatus) {
          setStatus(data.dineIn.currentStatus);
          if (data.currentDayName) setToday(data.currentDayName);
        }
      } catch {
        // Keep showing the last known status
      }
    };
    const timer = setInterval(refresh, 60000);
    return () => clearInterval(timer);
  }, []);

  let detail = '';
  if (status.isOpen) {
    if (status.closeTime) detail = t('closesAt', { time: status.closeTime });
  } else if (status.nextOpenTime) {
    if (!status.nextOpenDay || status.nextOpenDay === today) {
      detail = t('opensAt', { time: status.nextOpenTime });
    } else {
      const translated = dayTranslationsFull[locale]?.[status.nextOpenDay];
      // Portuguese writes weekdays in lower case mid-sentence
      const day = translated ? translated.toLowerCase() : status.nextOpenDay;
      detail = t('opensDayAt', { day, time: status.nextOpenTime });
    }
  }

  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs sm:text-sm font-semibold ${
        status.isOpen ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`w-2 h-2 rounded-full flex-shrink-0 ${status.isOpen ? 'bg-green-500' : 'bg-red-500'}`}
      />
      <span>
        {status.isOpen ? t('openNow') : t('closedNow')}
        {detail && <span className="font-medium"> · {detail}</span>}
      </span>
    </span>
  );
}
