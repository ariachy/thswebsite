'use client';

import { useTranslations, useLocale } from 'next-intl';
import { MapPin, Mail, Clock } from 'lucide-react';
import { useEffect, useState, useMemo } from 'react';
import {
  HoursData,
  groupHours,
  DetailedHoursModal,
} from '@/components/shared/hours';

interface ContactSettings {
  email: string;
  address: string;
  googleMapsUrl: string;
}

const defaultSettings: ContactSettings = {
  email: 'info@thehappysalad.com',
  address: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa, Portugal',
  googleMapsUrl: 'https://maps.google.com/?q=R.+São+Sebastião+da+Pedreira+51+C+1050-208+Lisboa',
};

// Fallback hours matching real DB values (Mon–Fri 12:00, Sat–Sun 13:00)
const fallbackHoursLines = [
  { label: 'Mon–Fri', time: '12:00 – 22:00' },
  { label: 'Sat–Sun', time: '13:00 – 22:00' },
];

interface ContactInfoProps {
  initialSettings?: Record<string, string>;
  initialHours?: any;
}

export default function ContactInfo({ initialSettings, initialHours }: ContactInfoProps) {
  const t = useTranslations('contact');
  const tFooter = useTranslations('footer');
  const locale = useLocale();

  const [settings, setSettings] = useState<ContactSettings>(
    initialSettings && Object.keys(initialSettings).length > 0
      ? { ...defaultSettings, ...initialSettings } as ContactSettings
      : defaultSettings
  );
  const [hoursData, setHoursData] = useState<HoursData | null>(initialHours || null);
  const [showHoursModal, setShowHoursModal] = useState(false);

  // Fetch settings
  useEffect(() => {
    if (initialSettings) return;
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings/public');
        if (res.ok) {
          const data = await res.json();
          setSettings({
            email: data.email || defaultSettings.email,
            address: data.address || defaultSettings.address,
            googleMapsUrl: data.googleMapsLink || data.googleMapsUrl || defaultSettings.googleMapsUrl,
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };
    fetchSettings();
  }, []);

  // Fetch hours
  useEffect(() => {
    if (initialHours) return;
    const fetchHours = async () => {
      try {
        const res = await fetch('/api/hours');
        if (res.ok) {
          const data = await res.json();
          setHoursData(data);
        }
      } catch (error) {
        console.error('Failed to fetch hours:', error);
      }
    };
    fetchHours();
  }, []);

  // Smart-grouped hours from API (dine-in as primary)
  const groupedHours = useMemo(() => {
    if (!hoursData?.dineIn?.hours) return null;
    return groupHours(hoursData.dineIn.hours, locale);
  }, [hoursData, locale]);

  // Use API-grouped hours or fallback
  const displayHours = groupedHours || fallbackHoursLines;

  // Format address into lines
  const addressLines = settings.address.split(',').map((part) => part.trim());

  return (
    <>
      <div>
        <h2 className="hidden lg:block text-xl md:text-2xl font-bold text-brand-primary mb-2">
          {t('title')}
        </h2>
        <p className="hidden lg:block text-sm md:text-base text-gray-600 mb-6 md:mb-8">
          {t('intro')}
        </p>

        <div className="space-y-4 md:space-y-6">
          {/* Address */}
          <div className="flex items-start gap-3 md:gap-4">
            <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#CCE3C3]/30 border border-[#CCE3C3] flex items-center justify-center">
              <MapPin className="w-4 h-4 md:w-5 md:h-5 text-[#013036]" />
            </div>
            <div className="pt-0.5">
              <p className="font-bold text-[#013036] text-sm md:text-base">
                {t('address_label') || 'Address'}
              </p>
              <p className="text-gray-600 text-sm md:text-base mt-0.5">
                {addressLines.map((line, i) => (
                  <span key={i}>
                    {line}
                    {i < addressLines.length - 1 && <br />}
                  </span>
                ))}
              </p>
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#F9AF17] hover:text-[#013036] text-sm font-medium mt-1 transition-colors"
              >
                {t('directions') || 'Get Directions'} →
              </a>
            </div>
          </div>

          {/* Email */}
          <div className="flex items-start gap-3 md:gap-4">
            <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#CCE3C3]/30 border border-[#CCE3C3] flex items-center justify-center">
              <Mail className="w-4 h-4 md:w-5 md:h-5 text-[#013036]" />
            </div>
            <div className="pt-0.5">
              <p className="font-bold text-[#013036] text-sm md:text-base">
                {t('email_label') || 'Email'}
              </p>
              <a
                href={`mailto:${settings.email}`}
                className="text-gray-600 hover:text-[#F9AF17] text-sm md:text-base mt-0.5 block transition-colors"
              >
                {settings.email}
              </a>
            </div>
          </div>

          {/* Hours */}
          <div className="flex items-start gap-3 md:gap-4">
            <div className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full bg-[#CCE3C3]/30 border border-[#CCE3C3] flex items-center justify-center">
              <Clock className="w-4 h-4 md:w-5 md:h-5 text-[#013036]" />
            </div>
            <div className="pt-0.5">
              <p className="font-bold text-[#013036] text-sm md:text-base">
                {t('hours_label') || 'Hours'}
              </p>
              <div className="mt-0.5 space-y-0.5">
                {displayHours.map((g) => (
                  <div key={g.label} className="flex items-center gap-2 text-sm md:text-base">
                    <span className="text-gray-500 min-w-[70px]">{g.label}</span>
                    <span className={g.time === 'Closed' ? 'text-red-500' : 'text-gray-600'}>
                      {g.time === 'Closed' ? (tFooter('closed') || 'Closed') : g.time}
                    </span>
                  </div>
                ))}
              </div>
              {/* See full schedule link */}
              <button
                onClick={() => setShowHoursModal(true)}
                className="text-[#F9AF17] hover:text-[#013036] text-sm font-medium mt-1.5 transition-colors"
              >
                {tFooter('seeFullSchedule') || 'See full schedule'} →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Detailed Hours Modal (shared with Footer) */}
      {showHoursModal && hoursData && (
        <DetailedHoursModal
          hoursData={hoursData}
          locale={locale}
          onClose={() => setShowHoursModal(false)}
        />
      )}
    </>
  );
}
