// ============================================
// FILE: app/[locale]/visit/page.tsx
// Ad landing page: get people to the restaurant.
//
//   Portuguese:  /visita      (middleware.ts serves this page for that address)
//   English:     /en/visit
//
// The header and footer switch to a slim version on this page
// (see lib/landing.ts), so there is no site menu and no delivery link.
//
// Everything that changes is edited in the admin panel under
// Pages → Ad landing page: the in-store offer, the pickup button,
// the entrance photo and the four dishes.
// ============================================

import Image from 'next/image';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getTranslations } from 'next-intl/server';
import { MapPin, Clock } from 'lucide-react';
import { getVisitPageData } from '@/lib/data';
import { formatPrice } from '@/lib/utils';
import { VISIT_PATHS } from '@/lib/landing';
import OpenStatus from '@/components/visit/OpenStatus';
import TaglineBar from '@/components/home/TaglineBar';

// Always read the offer, prices and hours live from the database
export const dynamic = 'force-dynamic';

const BASE_URL = 'https://thehappysalad.com';

// Photos stored on this site, saved either as "/images/..." or with the full
// address, go through the image resizer: a phone gets a small, fast version and
// the main photo is announced to the browser early.
const isOwnImage = (src: string) => src.startsWith('/') || src.startsWith(`${BASE_URL}/images/`);
const DEFAULT_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=The%20Happy%20Salad&query_place_id=ChIJfet2fj4GfYURsj_EmRHAK6w';
const DEFAULT_ADDRESS = 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa';
const DEFAULT_PICKUP_URL = 'https://order.thehappysalad.com';
const DEFAULT_HERO_IMAGE = '/images/homepage/hero/banner-bg.webp';

type VisitLocale = 'pt' | 'en';
const isVisitLocale = (locale: string): locale is VisitLocale => locale === 'pt' || locale === 'en';

// Monday first, as people read a week
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];
const DAY_NAMES: Record<VisitLocale, string[]> = {
  en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  pt: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
};

interface DayRow {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

/** Turn seven days into short lines, e.g. "Mon–Fri 12:00 – 22:00" */
function groupWeek(hours: DayRow[], locale: VisitLocale, closedLabel: string) {
  const days = WEEK_ORDER.map((d) => hours.find((h) => h.dayOfWeek === d)).filter(
    (h): h is DayRow => Boolean(h)
  );
  const timeOf = (h: DayRow) => (h.isOpen ? `${h.openTime} – ${h.closeTime}` : closedLabel);
  const nameOf = (h: DayRow) => DAY_NAMES[locale][h.dayOfWeek];

  const groups: { label: string; time: string }[] = [];
  let start = 0;
  for (let i = 1; i <= days.length; i++) {
    if (i === days.length || timeOf(days[i]) !== timeOf(days[start])) {
      const first = days[start];
      const last = days[i - 1];
      groups.push({
        label: first === last ? nameOf(first) : `${nameOf(first)}–${nameOf(last)}`,
        time: timeOf(first),
      });
      start = i;
    }
  }
  return groups;
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string };
}): Promise<Metadata> {
  if (!isVisitLocale(params.locale)) return {};

  const t = await getTranslations({ locale: params.locale, namespace: 'visit' });
  const title = t('metaTitle');
  const description = t('metaDescription');
  const url = `${BASE_URL}${VISIT_PATHS[params.locale]}`;

  return {
    title: { absolute: title },
    description,
    alternates: {
      canonical: url,
      languages: {
        pt: `${BASE_URL}${VISIT_PATHS.pt}`,
        en: `${BASE_URL}${VISIT_PATHS.en}`,
        'x-default': `${BASE_URL}${VISIT_PATHS.en}`,
      },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: 'The Happy Salad',
      locale: params.locale,
      type: 'website',
    },
    twitter: { card: 'summary', title, description },
    // Made for ads. Kept out of Google's results so it does not compete with the homepage.
    robots: { index: false, follow: true },
  };
}

export default async function VisitPage({
  params: { locale },
  searchParams,
}: {
  params: { locale: string };
  searchParams?: Record<string, string | string[] | undefined>;
}) {
  // Written in Portuguese and English only: other languages get the English page.
  // The ad parameters (utm_*, gclid) travel with the visitor.
  if (!isVisitLocale(locale)) {
    const query = new URLSearchParams();
    for (const [key, value] of Object.entries(searchParams || {})) {
      if (typeof value === 'string') query.set(key, value);
      else if (Array.isArray(value)) value.forEach((v) => query.append(key, v));
    }
    const qs = query.toString();
    redirect(`${VISIT_PATHS.en}${qs ? `?${qs}` : ''}`);
  }

  const [t, tCommon, tMenu, tFindUs, data] = await Promise.all([
    getTranslations({ locale, namespace: 'visit' }),
    getTranslations({ locale, namespace: 'common' }),
    getTranslations({ locale, namespace: 'menu' }),
    getTranslations({ locale, namespace: 'home.findUs' }),
    getVisitPageData(),
  ]);

  // ── Settings (admin panel) ──────────────────────
  const settings = data.settings as Record<string, unknown>;
  const text = (...keys: string[]): string => {
    for (const key of keys) {
      const value = settings[key];
      if (typeof value === 'string' && value.trim()) return value.trim();
      if (typeof value === 'number') return String(value);
    }
    return '';
  };
  const isOn = (key: string) => settings[key] === true || settings[key] === 'true';

  const address = text('business_address', 'address') || DEFAULT_ADDRESS;
  const mapsUrl = text('googleMapsUrl', 'google_maps_link', 'google_maps_url') || DEFAULT_MAPS_URL;
  const mapsEmbed = text('googleMapsEmbed', 'google_maps_embed');
  const hasMapEmbed = mapsEmbed.includes('/embed') || mapsEmbed.includes('embed?');

  const ratingRaw = text('googleRating', 'google_rating');
  const rating = locale === 'pt' ? ratingRaw.replace('.', ',') : ratingRaw;

  const offerText = text(`visit_offer_text_${locale}`);
  const offerCode = text('visit_offer_code');
  const showOffer = isOn('visit_offer_active') && offerText !== '';

  const showPickup = isOn('visit_pickup_active');
  const pickupUrl = text('visit_pickup_url') || DEFAULT_PICKUP_URL;

  const entranceImage = text('visit_entrance_image');
  const heroImage = text('visit_hero_image') || data.heroImage || DEFAULT_HERO_IMAGE;

  const hours = groupWeek(data.hoursData.dineIn.hours, locale, t('closed'));

  // "Open now / Closed" tag, worked out from the dine-in hours (Lisbon time)
  const { isOpen, closeTime, nextOpenDay, nextOpenTime } = data.hoursData.dineIn.currentStatus;
  const openStatus = { isOpen, closeTime, nextOpenDay, nextOpenTime };
  const todayName = data.hoursData.currentDayName;

  return (
    <>
      {/* ── Hero ─────────────────────────────────── */}
      <section className="relative min-h-[440px] sm:min-h-[500px] lg:min-h-[540px] flex items-center justify-center overflow-hidden bg-brand-primary">
        {isOwnImage(heroImage) ? (
          <Image
            src={heroImage}
            alt=""
            fill
            priority
            quality={85}
            sizes="100vw"
            className="object-cover"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-brand-primary/60 via-brand-primary/40 to-brand-primary/70" />

        <div className="relative z-10 max-w-3xl px-5 py-12 sm:py-14 flex flex-col items-center gap-5 text-center">
          <h1 className="text-[34px] sm:text-4xl md:text-5xl lg:text-[56px] font-bold leading-[1.05] text-brand-accent">
            {t('headline')}
          </h1>
          <p className="text-base sm:text-lg font-medium text-white leading-normal">
            {t('heroAddress')}
          </p>

          <div className="flex flex-wrap justify-center gap-3">
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary text-sm sm:text-base px-6 py-3 min-w-[160px]"
            >
              {tCommon('findUs')}
            </a>
            {showPickup && (
              <a
                href={pickupUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline-light text-sm sm:text-base px-6 py-3 min-w-[160px]"
              >
                {t('pickup')}
              </a>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <OpenStatus initialStatus={openStatus} initialDayName={todayName} className="shadow-lg" />
            {rating && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-brand-primary text-xs sm:text-sm font-semibold shadow-lg">
                <span aria-hidden="true">⭐</span>
                {rating}/5 {tFindUs('onGoogle')}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Tagline strip, identical to the homepage ── */}
      <TaglineBar initialData={data.tagline} />

      {/* ── In-store offer (switched on in the admin panel) ── */}
      {showOffer && (
        <section className="bg-white">
          <div className="section-container pt-8 sm:pt-10">
            <div className="rounded-2xl bg-[#FFF6DC] border-2 border-dashed border-brand-accent px-5 py-5 sm:px-8 sm:py-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 md:gap-10">
              <div className="flex flex-col items-start gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-accent text-brand-primary text-xs sm:text-sm font-bold">
                  {t('offerBadge')}
                </span>
                <p className="text-xl sm:text-2xl font-bold leading-tight text-brand-primary">
                  {offerText}
                </p>
              </div>
              <div className="flex flex-col items-start gap-1.5">
                {offerCode && (
                  <span className="px-5 py-2 rounded-xl bg-white border-2 border-brand-primary font-mono text-xl sm:text-2xl font-bold tracking-widest text-brand-primary">
                    {offerCode}
                  </span>
                )}
                <span className="text-xs sm:text-sm text-gray-600">
                  {offerCode ? t('offerNote') : t('offerNoteNoCode')}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── Find us: address, hours, map ─────────── */}
      <section className="bg-white">
        <div className="section-container py-10 sm:py-14 lg:py-16">
          <div
            className={
              entranceImage
                ? 'grid gap-6 lg:gap-10 lg:grid-cols-3'
                : 'grid gap-6 lg:gap-10 lg:grid-cols-2'
            }
          >
            {/* Details (first on a phone) */}
            <div className="flex flex-col gap-4 lg:order-2">
              <span className="badge badge-secondary w-fit">{t('badge')}</span>
              <h2 className="heading-lg text-brand-primary">{t('findTitle')}</h2>

              <div className="flex items-start gap-3 text-sm sm:text-base text-gray-800">
                <MapPin className="w-5 h-5 text-brand-accent mt-0.5 flex-shrink-0" aria-hidden="true" />
                <p className="leading-normal">
                  {address}
                  <br />
                  <span className="text-gray-600">{t('walkHint')}</span>
                </p>
              </div>

              {hours.length > 0 && (
                <div className="flex items-start gap-3 text-sm sm:text-base text-gray-800">
                  <Clock className="w-5 h-5 text-brand-accent mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <p className="leading-normal">
                    {hours.map((group) => (
                      <span key={group.label} className="block">
                        {group.label}: {group.time}
                      </span>
                    ))}
                  </p>
                </div>
              )}

              <div className="mt-1">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary text-sm sm:text-base px-6 py-3"
                >
                  {t('getDirections')}
                </a>
              </div>
            </div>

            {/* Street entrance photo (shown once one is uploaded in the admin panel) */}
            {entranceImage && (
              <div className="relative h-[240px] sm:h-[320px] lg:h-auto lg:min-h-[340px] rounded-2xl overflow-hidden shadow-brand lg:order-1">
                {isOwnImage(entranceImage) ? (
                  <Image
                    src={entranceImage}
                    alt={t('entranceAlt')}
                    fill
                    sizes="(max-width: 1024px) 100vw, 400px"
                    className="object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={entranceImage}
                    alt={t('entranceAlt')}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
              </div>
            )}

            {/* Map */}
            <div className="relative h-[240px] sm:h-[320px] lg:h-auto lg:min-h-[340px] rounded-2xl overflow-hidden shadow-brand bg-gray-200 lg:order-3">
              {hasMapEmbed ? (
                <iframe
                  src={mapsEmbed}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  title={t('mapTitle')}
                  className="absolute inset-0 w-full h-full"
                />
              ) : (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-gray-600 hover:text-brand-primary transition-colors"
                >
                  <MapPin className="w-10 h-10" aria-hidden="true" />
                  <span className="font-medium text-sm sm:text-base">{t('getDirections')}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Top sellers with in-store prices ─────── */}
      {data.topSellers.length > 0 && (
        <section className="bg-brand-secondary-light">
          <div className="section-container py-10 sm:py-14 lg:py-16">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 mb-6 sm:mb-8">
              <h2 className="heading-lg text-brand-primary">{t('topSellers')}</h2>
              <span className="text-sm text-gray-600">{t('inStorePrices')}</span>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-6 sm:gap-6">
              {data.topSellers.map((item) => {
                const name = (locale === 'pt' && item.name_pt) || item.name_en;
                const description =
                  (locale === 'pt' && item.description_pt) || item.description_en;
                return (
                  <article key={item.id} className="flex flex-col">
                    <div className="relative aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden mb-3 shadow-brand bg-white">
                      {item.image && (
                        <Image
                          src={item.image}
                          alt={name}
                          fill
                          sizes="(max-width: 1024px) 50vw, 300px"
                          className="object-cover"
                        />
                      )}
                    </div>
                    <h3 className="text-sm sm:text-base md:text-lg font-bold text-brand-primary">
                      {name}
                    </h3>
                    {description && (
                      <p className="mt-1 text-xs sm:text-sm text-gray-600 line-clamp-3 first-letter:uppercase">
                        {description}
                      </p>
                    )}
                    <p className="mt-auto pt-2 flex flex-wrap items-center gap-2 text-base sm:text-lg font-semibold text-brand-primary">
                      {formatPrice(item.price)}
                      {item.upgradePrice != null && item.upgradePrice > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-brand-secondary text-[11px] sm:text-xs font-medium">
                          {tMenu('grande')} +{formatPrice(item.upgradePrice)}
                        </span>
                      )}
                    </p>
                  </article>
                );
              })}
            </div>

            <div className="mt-8 sm:mt-10 flex flex-wrap justify-center gap-3">
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm sm:text-base px-6 py-3"
              >
                {tCommon('findUs')}
              </a>
              {showPickup && (
                <a
                  href={pickupUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary text-sm sm:text-base px-6 py-3"
                >
                  {t('pickup')}
                </a>
              )}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
