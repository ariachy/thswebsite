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

// Helper to convert literal \n to actual newlines
const parseNewlines = (text: string): string => {
  if (!text) return '';
  // Replace literal \n (backslash + n) with actual newline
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
        // Fetch settings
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

        // Fetch hours from API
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

    // Refresh status every minute
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/hours');
        if (res.ok) setHoursData(await res.json());
      } catch {}
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Localize status message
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

  // Get dine-in status from API
  const dineInStatus = hoursData?.dineIn?.currentStatus;
  const dineInHoliday = hoursData?.dineIn?.todayHoliday;

  // Check if there's any closure to show
  const hasClosureAlert = dineInHoliday?.isClosed && dineInHoliday?.reason;

  // Parse business hours to handle literal \n
  const displayHours = parseNewlines(settings.businessHours);

  return (
    <section className="page-section bg-brand-secondary">
      <div className="section-container">
        <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
          {/* Map */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="relative h-[300px] md:h-[400px] rounded-2xl overflow-hidden shadow-brand"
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
                  className="flex flex-col items-center gap-3 text-gray-500 hover:text-brand-primary transition-colors"
                >
                  <MapPin className="w-12 h-12" />
                  <span className="font-medium">View on Google Maps</span>
                </a>
              </div>
            )}
          </motion.div>

          {/* Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="flex flex-col justify-center"
          >
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="badge badge-primary w-fit">🍽️ {t('dineIn')}</span>

              {/* Dine-In Open/Closed Badge */}
              {dineInStatus && (
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                    dineInStatus.isOpen 
                      ? 'bg-green-100 text-green-700' 
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  <UtensilsCrossed className="w-3.5 h-3.5" />
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      dineInStatus.isOpen ? 'bg-green-500' : 'bg-gray-400'
                    }`}
                  />
                  {getLocalizedStatus(dineInStatus.message)}
                </span>
              )}
            </div>

            <h2 className="heading-lg text-brand-primary mb-4">{t('title')}</h2>
            <p className="text-gray-600 mb-8 text-base md:text-lg">{t('description')}</p>

            {/* Holiday Alert */}
            {hasClosureAlert && (
              <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-amber-800">
                      {dineInHoliday?.reason}
                    </p>
                    <div className="text-sm text-amber-700 mt-1 space-y-0.5">
                      <p className="flex items-center gap-1.5">
                        <UtensilsCrossed className="w-3.5 h-3.5" />
                        {locale === 'pt' ? 'Dine-in fechado' : 'Dine-in closed'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Contact Info */}
            <div className="space-y-4">
              {/* Address */}
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-brand-accent mt-0.5 flex-shrink-0" />
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <p className="text-gray-700">{settings.address}</p>
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-accent hover:text-brand-accent-dark text-sm font-medium"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              {/* Hours - Display text from settings with proper line breaks */}
              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-brand-accent mt-0.5 flex-shrink-0" />
                <p className="text-gray-700 whitespace-pre-line">
                  {displayHours}
                </p>
              </div>

              {/* Email */}
              <div className="flex items-center gap-3">
                <Mail className="w-5 h-5 text-brand-accent flex-shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="text-gray-700 hover:text-brand-accent transition-colors"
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
