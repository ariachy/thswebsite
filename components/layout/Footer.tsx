'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { Instagram, Facebook, MapPin, Mail, Clock } from 'lucide-react';
import { useEffect, useState } from 'react';

interface Settings {
  email: string;
  address: string;
  businessHours: string;
  instagramUrl: string;
  facebookUrl: string;
  googleMapsUrl: string;
  uberEatsUrl: string;
}

const defaultSettings: Settings = {
  email: 'info@thehappysalad.com',
  address: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa',
  businessHours: 'Monday - Sunday\n12:00 - 22:00',
  instagramUrl: 'https://www.instagram.com/thehappysalad.pt/',
  facebookUrl: 'https://www.facebook.com/thehappysalad.pt',
  googleMapsUrl: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8',
  uberEatsUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
};

const parseNewlines = (text: string): string => {
  if (!text) return '';
  return text.replace(/\\n/g, '\n');
};

export default function Footer() {
  const t = useTranslations('footer');
  const tNav = useTranslations('nav');
  const locale = useLocale();
  const currentYear = new Date().getFullYear();
  const [settings, setSettings] = useState<Settings>(defaultSettings);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await fetch('/api/settings/public');
        if (res.ok) {
          const data = await res.json();
          
          setSettings({
            email: data.email || defaultSettings.email,
            address: data.address || defaultSettings.address,
            businessHours: data.businessHours || data.business_hours || defaultSettings.businessHours,
            instagramUrl: data.instagramUrl || defaultSettings.instagramUrl,
            facebookUrl: data.facebookUrl || defaultSettings.facebookUrl,
            googleMapsUrl: data.googleMapsLink || data.googleMapsUrl || defaultSettings.googleMapsUrl,
            uberEatsUrl: data.uberEatsUrl || defaultSettings.uberEatsUrl,
          });
        }
      } catch (error) {
        console.error('Failed to fetch settings:', error);
      }
    };

    fetchSettings();
  }, [locale]);

  const navigationLinks = [
    { href: '/', label: tNav('home') },
    { href: '/concept', label: tNav('concept') },
    { href: '/menu', label: tNav('menu') },
    { href: '/catering', label: tNav('catering') },
    { href: '/blog', label: tNav('blog') },
    { href: '/contact', label: tNav('contact') },
  ];

  const discoverLinks = [
    { href: '/menu#salads', label: t('ourSalads') },
    { href: '/menu#wraps', label: t('ourWraps') },
    { href: settings.uberEatsUrl, label: t('orderOnline'), external: true },
  ];

  const displayHours = parseNewlines(settings.businessHours);

  return (
    <footer className="bg-brand-primary text-white">
      {/* FIX #11: Top Section - logo+name left, social icons right, always row layout */}
      <div className="section-container pt-8 sm:pt-10 md:pt-14 pb-5 sm:pb-8 md:pb-10 border-b border-white/10">
        <div className="flex items-center justify-between">
          {/* Left: Logo + Name */}
          <div className="flex items-center gap-2.5 sm:gap-4">
            <Image
              src="/images/brand/logos/trademark-light.png"
              alt="The Happy Salad"
              width={40}
              height={48}
              className="w-8 h-9 sm:w-9 sm:h-11 md:w-10 md:h-12 flex-shrink-0"
            />
            <div>
              <p className="text-sm sm:text-base md:text-lg font-bold text-white leading-tight">The Happy Salad</p>
              <p className="text-brand-secondary text-[10px] sm:text-xs md:text-sm italic leading-tight">
                {t('tagline')}
              </p>
            </div>
          </div>

          {/* Right: Social Icons - FIX #11: smaller & rounder */}
          <div className="flex items-center gap-2">
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 sm:w-9 sm:h-9 bg-white/10 rounded-full flex items-center justify-center
                         hover:bg-brand-accent hover:text-brand-primary transition-all duration-300"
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
                className="w-8 h-8 sm:w-9 sm:h-9 bg-white/10 rounded-full flex items-center justify-center
                         hover:bg-brand-accent hover:text-brand-primary transition-all duration-300"
                aria-label="Facebook"
              >
                <Facebook className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="section-container py-6 sm:py-8 md:py-12">
        {/* FIX #6: 2-col layout - Left: Navigate+Hours, Right: Discover+Contact */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-5 sm:gap-6 md:gap-10">
          {/* Column 1: Navigate + Hours stacked */}
          <div className="space-y-5 sm:space-y-6">
            {/* Navigate */}
            <div>
              <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-3 sm:mb-4 md:mb-5 text-[10px] sm:text-xs">
                {t('navigate')}
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5">
                {navigationLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-white/70 hover:text-brand-accent transition-colors duration-200 text-xs sm:text-sm"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Hours - right under Navigate */}
            <div>
              <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-3 sm:mb-4 text-[10px] sm:text-xs">
                {t('hours')}
              </h3>
              <div className="flex items-start gap-1.5 sm:gap-2">
                <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brand-accent mt-0.5 flex-shrink-0" />
                <p className="text-xs sm:text-sm text-white/70 whitespace-pre-line leading-relaxed">
                  {displayHours}
                </p>
              </div>
            </div>
          </div>

          {/* Column 2: Discover + Contact stacked */}
          <div className="space-y-5 sm:space-y-6">
            {/* Discover */}
            <div>
              <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-3 sm:mb-4 md:mb-5 text-[10px] sm:text-xs">
                {t('discover')}
              </h3>
              <ul className="space-y-1.5 sm:space-y-2.5">
                {discoverLinks.map((link) => (
                  <li key={link.href}>
                    {link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/70 hover:text-brand-accent transition-colors duration-200 text-xs sm:text-sm"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-white/70 hover:text-brand-accent transition-colors duration-200 text-xs sm:text-sm"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact - tighter spacing between email and address */}
            <div>
              <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-3 sm:mb-4 text-[10px] sm:text-xs">
                {t('contact')}
              </h3>
              <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm">
                <li className="flex items-center gap-1.5 sm:gap-2">
                  <Mail className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brand-accent flex-shrink-0" />
                  <a
                    href={`mailto:${settings.email}`}
                    className="text-white/70 hover:text-brand-accent transition-colors duration-200 break-all"
                  >
                    {settings.email}
                  </a>
                </li>
                <li className="flex items-start gap-1.5 sm:gap-2">
                  <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-brand-accent mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white/70 leading-relaxed">
                      {settings.address.split(',').map((part, i) => (
                        <span key={i}>
                          {part.trim()}
                          {i < settings.address.split(',').length - 1 && <br />}
                        </span>
                      ))}
                    </p>
                    <a
                      href={settings.googleMapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-brand-accent hover:text-brand-accent-light transition-colors duration-200 text-[10px] font-medium mt-0.5 inline-block"
                    >
                      {t('getDirections')} →
                    </a>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="section-container py-3 sm:py-4">
          <p className="text-[10px] sm:text-xs md:text-sm text-white/40 text-center md:text-left">
            © {currentYear} The Happy Salad. {t('allRightsReserved')}
          </p>
        </div>
      </div>
    </footer>
  );
}
