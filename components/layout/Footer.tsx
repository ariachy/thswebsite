'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { Instagram, Facebook, MapPin, Clock, ExternalLink } from 'lucide-react';
import { useEffect, useState, useMemo, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { localizeHref } from '@/lib/localize-href';
import {
  type HoursData,
  groupHours,
  StatusDot,
  DetailedHoursModal,
} from '@/components/shared/hours';
import { CookieSettingsButton } from '@/components/shared/CookieConsent';
import { isLandingPath } from '@/lib/landing';
import FestiveHat from '@/components/shared/FestiveHat';

// ============================================
// Footer-specific Types
// ============================================

interface Settings {
  address: string;
  instagramUrl: string;
  facebookUrl: string;
  googleMapsUrl: string;
  googleReviewUrl: string;
  uberEatsEnabled: boolean;
  uberEatsUrl: string;
  glovoEnabled: boolean;
  glovoUrl: string;
}

// ============================================
// Constants
// ============================================

const defaultSettings: Settings = {
  address: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa',
  instagramUrl: 'https://www.instagram.com/thehappysalad.pt/',
  facebookUrl: 'https://www.facebook.com/thehappysalad.pt',
  googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=The%20Happy%20Salad&query_place_id=ChIJfet2fj4GfYURsj_EmRHAK6w',
  googleReviewUrl: '',
  uberEatsEnabled: true,
  uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
  glovoEnabled: true,
  glovoUrl: '',
};

// ============================================
// Helpers (groupHours, dayTranslations, StatusDot,
// DetailedHoursModal imported from @/components/shared/hours)
// ============================================

// ============================================
// Main Footer Component
// ============================================

interface FooterProps {
  initialSettings?: Record<string, string>;
  initialHours?: any;
}

export default function Footer({ initialSettings, initialHours }: FooterProps) {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const pathname = usePathname();
  const currentYear = new Date().getFullYear();

  const [settings, setSettings] = useState<Settings>(
    initialSettings && Object.keys(initialSettings).length > 0
      ? { ...defaultSettings, ...initialSettings } as Settings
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
            address: data.address || defaultSettings.address,
            instagramUrl: data.instagramUrl || defaultSettings.instagramUrl,
            facebookUrl: data.facebookUrl || defaultSettings.facebookUrl,
            googleMapsUrl: data.googleMapsLink || data.googleMapsUrl || defaultSettings.googleMapsUrl,
            googleReviewUrl: data.googleReviewUrl || data.google_review_url || '',
            uberEatsEnabled: data.uberEatsEnabled !== false && data.ubereats_enabled !== 'false',
            uberEatsUrl: data.uberEatsUrl || data.ubereats_url || defaultSettings.uberEatsUrl,
            glovoEnabled: data.glovoEnabled !== false && data.glovo_enabled !== 'false',
            glovoUrl: data.glovoUrl || data.glovo_url || defaultSettings.glovoUrl,
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };
    fetchSettings();
  }, [locale]);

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

  // Smart-grouped hours for compact display (uses dine-in schedule as primary)
  const groupedHours = useMemo(() => {
    if (!hoursData?.dineIn?.hours) return [];
    return groupHours(hoursData.dineIn.hours, locale);
  }, [hoursData, locale]);

  // Delivery status helpers
  const deliveryStatus = hoursData?.delivery?.currentStatus;
  const dineInStatus = hoursData?.dineIn?.currentStatus;

  const getDeliveryTimeText = useCallback((): string => {
    if (!deliveryStatus) return '';
    if (deliveryStatus.isOpen && deliveryStatus.showCloseWarning && deliveryStatus.closeTime) {
      return `· ${t('closesAt') || 'Closes'} ${deliveryStatus.closeTime}`;
    }
    if (!deliveryStatus.isOpen && deliveryStatus.nextOpenTime) {
      return `· ${t('opensAt') || 'Opens'} ${deliveryStatus.nextOpenTime}`;
    }
    return '';
  }, [deliveryStatus, t]);

  const getDineInTimeText = useCallback((): string => {
    if (!dineInStatus) return '';
    if (dineInStatus.isOpen && dineInStatus.showCloseWarning && dineInStatus.closeTime) {
      return `· ${t('closesAt') || 'Closes'} ${dineInStatus.closeTime}`;
    }
    if (!dineInStatus.isOpen && dineInStatus.nextOpenTime) {
      return `· ${t('opensAt') || 'Opens'} ${dineInStatus.nextOpenTime}`;
    }
    return '';
  }, [dineInStatus, t]);

  // Navigation links
  const navigateLinks = [
    { href: '/', label: tNav('home') },
    { href: '/concept', label: tNav('concept') },
    { href: '/contact', label: tNav('contact') },
    { href: '/join-us', label: tNav('join') },
  ];

  const discoverLinks = [
    { href: '/menu', label: tNav('menu') },
    { href: '/catering', label: tNav('catering') },
    { href: '/blog', label: tNav('blog') },
  ];

  // Build delivery platform entries (only enabled ones)
  const deliveryPlatforms = useMemo(() => {
    const platforms: { name: string; url: string }[] = [];
    if (settings.uberEatsEnabled && settings.uberEatsUrl) {
      platforms.push({ name: 'Uber Eats', url: settings.uberEatsUrl });
    }
    if (settings.glovoEnabled && settings.glovoUrl) {
      platforms.push({ name: 'Glovo', url: settings.glovoUrl });
    }
    return platforms;
  }, [settings]);

  // Copyright line, privacy link and cookie settings (same in both footers)
  const copyrightBar = (
    <div className="border-t border-white/10">
      <div className="section-container py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
        <p className="text-[10px] sm:text-xs text-white/25 text-center sm:text-left">
          © {currentYear} The Happy Salad. {t('allRightsReserved')}
        </p>
        <div className="flex items-center gap-3 text-[10px] sm:text-xs text-white/25">
          <Link
            href={`/${locale}/privacy`}
            className="hover:text-brand-accent transition-colors duration-200"
          >
            {t('privacyPolicy') || 'Privacy Policy'}
          </Link>
          <span>·</span>
          <CookieSettingsButton />
        </div>
      </div>
    </div>
  );

  // Ad landing pages: brand, address and hours only. No site menu, no delivery links.
  if (isLandingPath(pathname)) {
    return (
      <footer className="site-footer bg-brand-primary text-white">
        <div className="section-container py-7 sm:py-9">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 sm:gap-10">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <span className="relative inline-flex flex-shrink-0">
                <Image
                  src="/images/brand/logos/trademark-light.png"
                  alt=""
                  width={40}
                  height={48}
                  className="w-auto h-10 sm:h-12 flex-shrink-0"
                />
                <FestiveHat variant="mark" />
              </span>
              <div>
                <p className="text-base sm:text-lg font-bold text-white leading-tight">The Happy Salad</p>
                <p className="text-brand-secondary text-xs sm:text-sm italic leading-tight">{t('tagline')}</p>
              </div>
            </div>
            <div className="text-xs sm:text-sm text-white/70 leading-relaxed sm:text-right">
              <p>{settings.address}</p>
              {groupedHours.length > 0 && (
                <p>
                  {groupedHours
                    .map((g) => `${g.label} ${g.time === 'Closed' ? (t('closed') || 'Closed') : g.time}`)
                    .join(' · ')}
                </p>
              )}
            </div>
          </div>
        </div>
        {copyrightBar}
      </footer>
    );
  }

  return (
    <>
      <footer className="site-footer bg-brand-primary text-white">
        {/* ===== Top Bar: Logo + Social ===== */}
        <div className="section-container pt-8 sm:pt-10 md:pt-14 pb-5 sm:pb-8 md:pb-10 border-b border-white/10">
          <div className="flex items-center justify-between">
            {/* Logo + Name */}
            <div className="flex items-center gap-2.5 sm:gap-4">
              <span className="relative inline-flex flex-shrink-0">
                <Image
                  src="/images/brand/logos/trademark-light.png"
                  alt="The Happy Salad"
                  width={40}
                  height={48}
                  className="w-auto h-9 sm:h-11 md:h-12 flex-shrink-0"
                />
                <FestiveHat variant="mark" />
              </span>
              <div>
                <p className="text-sm sm:text-base md:text-lg font-bold text-white leading-tight">
                  The Happy Salad
                </p>
                <p className="text-brand-secondary text-[10px] sm:text-xs md:text-sm italic leading-tight">
                  {t('tagline')}
                </p>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-2">
              {settings.instagramUrl && (
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 sm:w-9 sm:h-9 bg-brand-secondary text-brand-primary rounded-full
                             flex items-center justify-center hover:bg-brand-accent transition-all duration-300"
                  aria-label="Instagram"
                >
                  <Instagram className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              )}
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 sm:w-9 sm:h-9 bg-brand-secondary text-brand-primary rounded-full
                             flex items-center justify-center hover:bg-brand-accent transition-all duration-300"
                  aria-label="Facebook"
                >
                  <Facebook className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* ===== Main 4-Column Content ===== */}
        <div className="section-container py-6 sm:py-8 md:py-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 sm:gap-6 lg:gap-10">

            {/* Left group on mobile (Navigate + Contact), flat on desktop */}
            <div className="space-y-6 lg:space-y-0 lg:contents">

              {/* Column 1: Navigate */}
              <div className="lg:order-1">
                <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-1.5 sm:mb-3 md:mb-4 text-[11px] sm:text-[13px]">
                  {t('navigate')}
                </h3>
                <ul className="space-y-0.5 sm:space-y-2">
                  {navigateLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={localizeHref(link.href, locale)}
                        className="text-white/55 hover:text-brand-accent transition-colors duration-200 text-xs sm:text-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 3: Contact */}
              <div className="lg:order-3">
                <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-1.5 sm:mb-3 md:mb-4 text-[11px] sm:text-[13px]">
                  {t('visitUs') || 'Visit Us'}
                </h3>
                <div className="space-y-1 sm:space-y-2">
                  {/* Address */}
                  <div className="flex items-start gap-1.5 sm:gap-2">
                    <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brand-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-xs sm:text-sm text-white/55 leading-relaxed">
                        {settings.address.split(',').map((part, i, arr) => (
                          <span key={i}>
                            {part.trim()}
                            {i < arr.length - 1 && <br />}
                          </span>
                        ))}
                      </p>
                      <a
                        href={settings.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-brand-accent hover:text-brand-highlight transition-colors duration-200
                                   text-[10px] font-semibold mt-0.5 inline-block"
                      >
                        {t('getDirections')} →
                      </a>
                      {/* Google Review */}
                      {settings.googleReviewUrl && (
                        <a
                          href={settings.googleReviewUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-brand-accent hover:text-brand-highlight transition-colors duration-200
                                     text-[10px] font-semibold mt-1 inline-flex items-center gap-1"
                        >
                          ⭐ {t('reviewUs') || 'Review us on Google'} →
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right group on mobile (Discover + Eat Happy), flat on desktop */}
            <div className="space-y-6 pl-4 sm:pl-6 lg:pl-0 lg:space-y-0 lg:contents">

              {/* Column 2: Discover */}
              <div className="lg:order-2">
                <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-1.5 sm:mb-3 md:mb-4 text-[11px] sm:text-[13px]">
                  {t('discover')}
                </h3>
                <ul className="space-y-0.5 sm:space-y-2">
                  {discoverLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={localizeHref(link.href, locale)}
                        className="text-white/55 hover:text-brand-accent transition-colors duration-200 text-xs sm:text-sm"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 4: Eat Happy */}
              <div className="lg:order-4">
                <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-1.5 sm:mb-3 md:mb-4 text-[11px] sm:text-[13px]">
                  {t('eatHappy') || 'Eat Happy'}
                </h3>

                {/* Dine-in status, then the delivery apps */}
                <div className="flex flex-col gap-1 sm:gap-1.5">
                  {/* Dine-in first: the restaurant comes before the delivery apps */}
                  {dineInStatus && (
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-white/55">
                        <StatusDot isOpen={dineInStatus.isOpen} />
                        <span>{t('dineIn') || 'Dine-in'}</span>
                        {/* Desktop: status inline */}
                        {getDineInTimeText() && (
                          <span className="hidden sm:inline text-white/30 text-[10px] sm:text-[11px]">
                            {getDineInTimeText()}
                          </span>
                        )}
                      </div>
                      {/* Mobile: status on new line */}
                      {getDineInTimeText() && (
                        <span className="sm:hidden text-white/30 text-[10px] pl-[14px] block leading-tight">
                          {getDineInTimeText()}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Uber Eats / Glovo with delivery status dots + time */}
                  {deliveryPlatforms.map((platform) => (
                    <div key={platform.name}>
                      <a
                        href={platform.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-white/55 hover:text-brand-accent
                                   transition-colors duration-200 text-xs sm:text-sm group"
                      >
                        {deliveryStatus && <StatusDot isOpen={deliveryStatus.isOpen} />}
                        <span>{platform.name}</span>
                        {/* Desktop: status inline */}
                        {deliveryStatus && getDeliveryTimeText() && (
                          <span className="hidden sm:inline text-white/30 text-[10px] sm:text-[11px]">
                            {getDeliveryTimeText()}
                          </span>
                        )}
                        <ExternalLink className="w-2.5 h-2.5 opacity-30 group-hover:opacity-60 transition-opacity flex-shrink-0" />
                      </a>
                      {/* Mobile: status on new line */}
                      {deliveryStatus && getDeliveryTimeText() && (
                        <span className="sm:hidden text-white/30 text-[10px] pl-[14px] block leading-tight">
                          {getDeliveryTimeText()}
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {/* Separator */}
                <div className="mt-3 pt-3">
                  <div className="border-t border-white/[0.06] w-3/4 mb-3" />
                  {/* Smart-grouped hours with clock icon */}
                  {groupedHours.length > 0 && (
                    <div className="flex items-start gap-1.5">
                      <Clock className="w-3 h-3 text-brand-accent mt-0.5 flex-shrink-0" />
                      <div className="flex flex-col gap-0.5">
                        {groupedHours.map((g) => (
                          <div key={g.label} className="flex items-center gap-1.5 text-[10.5px] sm:text-[11px]">
                            <span className="text-white/40 min-w-[44px]">{g.label}</span>
                            <span className={g.time === 'Closed' ? 'text-red-400' : 'text-white/60'}>
                              {g.time === 'Closed' ? (t('closed') || 'Closed') : g.time}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Full schedule CTA */}
                  {hoursData && (
                    <button
                      onClick={() => setShowHoursModal(true)}
                      className="mt-2.5 text-brand-accent hover:text-brand-highlight text-[9.5px] sm:text-[10px]
                                 font-semibold transition-colors duration-200 flex items-center gap-1"
                    >
                      {t('seeFullSchedule') || 'See full schedule'} →
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {copyrightBar}
      </footer>

      {/* ===== Detailed Hours Modal ===== */}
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
