'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { MapPin, Mail, Clock, ExternalLink, AlertTriangle, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CurrentStatus {
  isOpen: boolean;
  status: string;
  message: string;
}

interface TodayHoliday {
  reason: string | null;
  isClosed: boolean;
  openTime: string | null;
  closeTime: string | null;
}

interface ServiceStatus {
  currentStatus: CurrentStatus;
  todayHoliday: TodayHoliday | null;
}

interface HoursData {
  dineIn: ServiceStatus;
  delivery: ServiceStatus;
  currentTime: string;
}

interface Settings {
  email: string;
  address: string;
  businessHours: string;
  googleMapsUrl: string;
  googleMapsEmbed: string;
}

const defaultSettings: Settings = {
  email: 'info@thehappysalad.com',
  address: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa',
  businessHours: 'Monday - Sunday\n12:00 - 22:00',
  googleMapsUrl: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
  googleMapsEmbed: '',
};

const parseNewlines = (text: string): string => {
  if (!text) return '';
  return text.replace(/\\n/g, '\n');
};

export default function FindUsSection() {
  const t = useTranslations('home.findUs');
  const locale = useLocale();
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [hoursData, setHoursData] = useState<HoursData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const settingsRes = await fetch('/api/settings/public');
        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setSettings({
            email: data.email || data.business_email || defaultSettings.email,
            address: data.address || data.business_address || defaultSettings.address,
            businessHours: data.businessHours || data.business_hours || defaultSettings.businessHours,
            googleMapsUrl: data.googleMapsLink || data.google_maps_link || data.googleMapsUrl || defaultSettings.googleMapsUrl,
            googleMapsEmbed: data.googleMapsEmbed || data.google_maps_embed || '',
          });
        }

        const hoursRes = await fetch('/api/hours');
        if (hoursRes.ok) {
          const data = await hoursRes.json();
          setHoursData(data);
        }
      } catch (error) {
        console.error('Failed to fetch:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/hours');
        if (res.ok) setHoursData(await res.json());
      } catch {}
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  const getLocalizedStatus = (message: string) => {
    if (locale === 'pt') {
      if (message === 'Open now') return 'Aberto';
      if (message.includes('Closes at')) return message.replace('Open · Closes at', 'Aberto · Fecha às');
      if (message.includes('Opens at')) return message.replace('Closed · Opens at', 'Fechado · Abre às');
      if (message === 'Closed today') return 'Fechado hoje';
      if (message === 'Closed') return 'Fechado';
    }
    return message;
  };

  const hasValidEmbed =
    settings.googleMapsEmbed &&
    (settings.googleMapsEmbed.includes('/embed') || settings.googleMapsEmbed.includes('embed?'));

  const dineInStatus = hoursData?.dineIn?.currentStatus;
  const dineInHoliday = hoursData?.dineIn?.todayHoliday;
  const hasClosureAlert = dineInHoliday?.isClosed && dineInHoliday?.reason;
  const displayHours = parseNewlines(settings.businessHours);

  return (
    <section className="page-section bg-brand-secondary">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-16">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative h-[200px] sm:h-[260px] md:h-[350px] lg:h-[400px] rounded-xl sm:rounded-2xl overflow-hidden shadow-brand"
          >
            {isLoading ? (
              <div className="w-full h-full bg-gray-200 animate-pulse" />
            ) : hasValidEmbed ? (
              <iframe
                src={settings.googleMapsEmbed}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="The Happy Salad Location"
                className="grayscale hover:grayscale-0 transition-all duration-500"
              />
            ) : (
              <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                <a
                  href={settings.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 sm:gap-3 text-gray-500 hover:text-brand-primary transition-colors"
                >
                  <MapPin className="w-8 h-8 sm:w-12 sm:h-12" />
                  <span className="font-medium text-sm sm:text-base">View on Google Maps</span>
                </a>
              </div>
            )}
          </motion.div>

          {/* Info - FIX #10: clean centered mobile layout */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex flex-col justify-center"
          >
            {/* Badges - centered on mobile */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-3 sm:mb-4">
              <span className="badge badge-primary w-fit">🍽️ {t('dineIn')}</span>

              {dineInStatus && (
                <span
                  className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-medium ${
                    dineInStatus.isOpen 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <UtensilsCrossed className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  <span
                    className={`w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full ${
                      dineInStatus.isOpen ? 'bg-green-500' : 'bg-gray-400'
                    }`}
                  />
                  {getLocalizedStatus(dineInStatus.message)}
                </span>
              )}
            </div>

            {/* Title & Description - centered on mobile */}
            <div className="text-center lg:text-left">
              <h2 className="heading-lg text-brand-primary mb-2 sm:mb-4">{t('title')}</h2>
              <p className="text-gray-600 mb-5 sm:mb-8 text-sm sm:text-base md:text-lg">{t('description')}</p>
            </div>

            {/* Holiday Alert */}
            {hasClosureAlert && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-start gap-2 sm:gap-3">
                  <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-800 text-sm sm:text-base">
                      {dineInHoliday?.reason}
                    </p>
                    <div className="text-xs sm:text-sm text-amber-700 mt-1 space-y-0.5">
                      <p className="flex items-center gap-1.5">
                        <UtensilsCrossed className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                        {locale === 'pt' ? 'Dine-in fechado' : 'Dine-in closed'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* FIX #4: Contact Info - left-aligned on mobile, icons inline */}
            <div className="space-y-4 sm:space-y-5">
              {/* Address */}
              <div className="flex items-start gap-2 sm:gap-3">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-brand-accent mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-700 text-sm sm:text-base">{settings.address}</p>
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-accent hover:text-brand-accent-dark text-xs sm:text-sm font-medium mt-1"
                  >
                    Get directions <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-2 sm:gap-3">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-brand-accent mt-0.5 flex-shrink-0" />
                <p className="text-gray-700 text-sm sm:text-base whitespace-pre-line">
                  {displayHours}
                </p>
              </div>

              {/* Email - icon aligned center with text */}
              <div className="flex items-center gap-2 sm:gap-3">
                <Mail className="w-4 h-4 sm:w-5 sm:h-5 text-brand-accent flex-shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="text-gray-700 hover:text-brand-accent transition-colors text-sm sm:text-base"
                >
                  {settings.email}
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
