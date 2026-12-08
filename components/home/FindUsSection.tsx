'use client';

import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { MapPin, Clock, ExternalLink, AlertTriangle, UtensilsCrossed } from 'lucide-react';
import { useEffect, useState } from 'react';

interface CurrentStatus {
  isOpen: boolean;
  status: string;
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
  currentStatus: CurrentStatus;
  todayHoliday: TodayHoliday | null;
}

interface HoursData {
  dineIn: ServiceStatus;
  delivery: ServiceStatus;
  currentTime: string;
  currentDay: number;
  currentDayName: string;
}

interface Settings {
  address: string;
  businessHours: string;
  googleMapsUrl: string;
  googleMapsEmbed: string;
  googleReviewUrl: string;
  googleRating: string;
  uberEatsUrl: string;
  uberEatsRating: string;
  uberEatsReviews: string;
}

const defaultSettings: Settings = {
  address: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa',
  businessHours: 'Monday - Sunday\n12:00 - 22:00',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=The%20Happy%20Salad&query_place_id=ChIJfet2fj4GfYURsj_EmRHAK6w',
  googleMapsEmbed: '',
  googleReviewUrl: '',
  googleRating: '',
  uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
  uberEatsRating: '',
  uberEatsReviews: '',
};

// Day name translations
const dayTranslations: Record<string, Record<string, string>> = {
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

const parseNewlines = (text: string): string => {
  if (!text) return '';
  return text.replace(/\\n/g, '\n');
};

interface FindUsSectionProps {
  initialSettings?: Record<string, string>;
  initialHours?: any;
  /** Show the small "Also on Uber Eats" card under the map (default: true) */
  showDelivery?: boolean;
}

export default function FindUsSection({ initialSettings, initialHours, showDelivery = true }: FindUsSectionProps) {
  const t = useTranslations('home.findUs');
  const tDelivery = useTranslations('home.delivery');
  const locale = useLocale();
  const [settings, setSettings] = useState<Settings>(() => {
    if (!initialSettings || Object.keys(initialSettings).length === 0) return defaultSettings;
    return {
      address: initialSettings.address || initialSettings.business_address || defaultSettings.address,
      businessHours: initialSettings.businessHours || initialSettings.business_hours || defaultSettings.businessHours,
      googleMapsUrl: initialSettings.googleMapsUrl || initialSettings.google_maps_link || initialSettings.google_maps_url || defaultSettings.googleMapsUrl,
      googleMapsEmbed: initialSettings.googleMapsEmbed || initialSettings.google_maps_embed || defaultSettings.googleMapsEmbed,
      googleReviewUrl: initialSettings.googleReviewUrl || initialSettings.google_review_url || defaultSettings.googleReviewUrl,
      googleRating: initialSettings.googleRating || initialSettings.google_rating || defaultSettings.googleRating,
      uberEatsUrl: initialSettings.uberEatsUrl || initialSettings.ubereats_url || defaultSettings.uberEatsUrl,
      uberEatsRating: initialSettings.uberEatsRating || initialSettings.ubereats_rating || defaultSettings.uberEatsRating,
      uberEatsReviews: initialSettings.uberEatsReviews || initialSettings.ubereats_reviews || defaultSettings.uberEatsReviews,
    };
  });
  const [hoursData, setHoursData] = useState<HoursData | null>(initialHours || null);
  const [isLoading, setIsLoading] = useState(!(initialSettings && initialHours));

  useEffect(() => {
    if (initialSettings && initialHours) { setIsLoading(false); return; }
    const fetchData = async () => {
      try {
        const settingsRes = await fetch('/api/settings/public');
        if (settingsRes.ok) {
          const data = await settingsRes.json();
          setSettings({
            address: data.address || data.business_address || defaultSettings.address,
            businessHours: data.businessHours || data.business_hours || defaultSettings.businessHours,
            googleMapsUrl: data.googleMapsLink || data.google_maps_link || data.googleMapsUrl || defaultSettings.googleMapsUrl,
            googleMapsEmbed: data.googleMapsEmbed || data.google_maps_embed || '',
            googleReviewUrl: data.googleReviewUrl || data.google_review_url || '',
            googleRating: data.googleRating || data.google_rating || '',
            uberEatsUrl: data.uberEatsUrl || data.ubereats_url || defaultSettings.uberEatsUrl,
            uberEatsRating: data.uberEatsRating || data.ubereats_rating || '',
            uberEatsReviews: data.uberEatsReviews || data.ubereats_reviews || '',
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

  // Build localized status from structured data — no string parsing
  const getLocalizedStatus = (status: CurrentStatus): string => {
    const translateDay = (day: string | null): string => {
      if (!day) return '';
      if (locale !== 'en' && dayTranslations[locale]?.[day]) {
        return dayTranslations[locale][day];
      }
      return day;
    };

    if (status.isOpen) {
      if (status.showCloseWarning && status.closeTime) {
        if (locale === 'pt') return `Aberto · Fecha às ${status.closeTime}`;
        if (locale === 'fr') return `Ouvert · Ferme à ${status.closeTime}`;
        if (locale === 'it') return `Aperto · Chiude alle ${status.closeTime}`;
        return `Open · Closes at ${status.closeTime}`;
      }
      if (locale === 'pt') return 'Aberto';
      if (locale === 'fr') return 'Ouvert';
      if (locale === 'it') return 'Aperto';
      return 'Open';
    }

    // Closed states
    if (status.nextOpenDay && status.nextOpenTime) {
      const day = translateDay(status.nextOpenDay);
      // If next open is today, don't show day name
      const isToday = status.nextOpenDay === hoursData?.currentDayName;
      if (isToday) {
        if (locale === 'pt') return `Fechado · Abre às ${status.nextOpenTime}`;
        if (locale === 'fr') return `Fermé · Ouvre à ${status.nextOpenTime}`;
        if (locale === 'it') return `Chiuso · Apre alle ${status.nextOpenTime}`;
        return `Closed · Opens at ${status.nextOpenTime}`;
      }
      if (locale === 'pt') return `Fechado · Abre ${day} às ${status.nextOpenTime}`;
      if (locale === 'fr') return `Fermé · Ouvre ${day} à ${status.nextOpenTime}`;
      if (locale === 'it') return `Chiuso · Apre ${day} alle ${status.nextOpenTime}`;
      return `Closed · Opens ${day} at ${status.nextOpenTime}`;
    }

    if (locale === 'pt') return 'Fechado';
    if (locale === 'fr') return 'Fermé';
    if (locale === 'it') return 'Chiuso';
    return 'Closed';
  };

  const hasValidEmbed =
    settings.googleMapsEmbed &&
    (settings.googleMapsEmbed.includes('/embed') || settings.googleMapsEmbed.includes('embed?'));

  const dineInStatus = hoursData?.dineIn?.currentStatus;
  const dineInHoliday = hoursData?.dineIn?.todayHoliday;
  const hasClosureAlert = dineInHoliday?.isClosed && dineInHoliday?.reason;
  const displayHours = parseNewlines(settings.businessHours);

  return (
    <section className="page-section bg-brand-secondary pt-16 sm:pt-20 lg:pt-24">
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

          {/* Info */}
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
                  {getLocalizedStatus(dineInStatus)}
                </span>
              )}

              {/* Google rating: only shown when a value is saved in the admin settings */}
              {settings.googleRating && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full text-[10px] sm:text-xs font-semibold bg-white text-brand-primary">
                  <span>⭐</span>
                  {settings.googleRating}/5 {t('onGoogle')}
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

            {/* Contact Info */}
            <div className="space-y-4 sm:space-y-5">
              {/* Address */}
              <div className="flex items-start gap-2 sm:gap-3">
                <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-brand-accent mt-0.5 flex-shrink-0" />
                <p className="text-gray-700 text-sm sm:text-base">
                  {settings.address}{' '}
                  <a
                    href={settings.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-brand-accent hover:text-brand-accent-dark text-xs sm:text-sm font-medium"
                  >
                    {t('getDirections')} <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>

              {/* Hours */}
              <div className="flex items-start gap-2 sm:gap-3">
                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-brand-accent mt-0.5 flex-shrink-0" />
                <p className="text-gray-700 text-sm sm:text-base whitespace-pre-line">
                  {displayHours}
                </p>
              </div>

              {/* Google Review */}
              {settings.googleReviewUrl && (
                <a
                  href={settings.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 sm:gap-3 text-gray-700 hover:text-brand-accent transition-colors text-sm sm:text-base w-fit"
                >
                  <span className="text-brand-accent text-base sm:text-lg">⭐</span>
                  {locale === 'pt' ? 'Avalie-nos no Google' : locale === 'fr' ? 'Donnez-nous votre avis' : locale === 'it' ? 'Recensiscici su Google' : 'Review us on Google'}
                  <ExternalLink className="w-3 h-3 text-brand-accent" />
                </a>
              )}

            </div>

            {/* Main action: get people to the door */}
            <div className="mt-6 sm:mt-8 flex justify-center lg:justify-start">
              <a
                href={settings.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm sm:text-base px-6 py-3"
              >
                {t('getDirections')}
              </a>
            </div>
          </motion.div>
        </div>

        {/* Delivery, kept deliberately small: the restaurant comes first */}
        {showDelivery && settings.uberEatsUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="mt-8 sm:mt-10 lg:mt-12 rounded-xl sm:rounded-2xl bg-white/60 px-4 py-4 sm:px-6 sm:py-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-6"
          >
            <div className="text-center sm:text-left">
              <span className="badge badge-primary w-fit mb-1.5">{tDelivery('badge')}</span>
              <h3 className="text-base sm:text-lg font-bold text-brand-primary">
                {tDelivery('alsoTitle')}
              </h3>
              {settings.uberEatsRating && (
                <p className="mt-0.5 text-xs sm:text-sm text-gray-600">
                  <span>⭐</span>{' '}
                  <span className="font-semibold text-brand-primary">{settings.uberEatsRating}</span>
                  {settings.uberEatsReviews
                    ? ` · ${settings.uberEatsReviews} ${tDelivery('reviewsOn')}`
                    : ` · Uber Eats`}
                </p>
              )}
            </div>
            <a
              href={settings.uberEatsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 self-center px-5 py-2.5 border-2 border-brand-primary text-brand-primary text-xs sm:text-sm font-bold rounded-full hover:bg-brand-primary hover:text-white transition-colors duration-200"
            >
              {tDelivery('orderButton')}
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </motion.div>
        )}
      </div>
    </section>
  );
}
