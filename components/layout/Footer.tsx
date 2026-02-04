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

// Helper to convert literal \n to actual newlines
const parseNewlines = (text: string): string => {
  if (!text) return '';
  // Replace literal \n (backslash + n) with actual newline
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

  // Parse business hours to handle literal \n
  const displayHours = parseNewlines(settings.businessHours);

  return (
    <footer className="bg-brand-primary text-white">
      {/* Top Section */}
      <div className="section-container pt-12 md:pt-16 pb-8 md:pb-10 border-b border-white/10">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          {/* Trademark */}
          <div className="flex items-center gap-4">
            <Image
              src="/images/brand/logos/trademark-light.png"
              alt="The Happy Salad"
              width={48}
              height={56}
              className="w-10 h-12 md:h-14 flex-shrink-0"
            />
            <div>
              <p className="text-lg md:text-xl font-bold text-white">The Happy Salad</p>
              <p className="text-brand-secondary text-sm md:text-base italic">
                {t('tagline')}
              </p>
            </div>
          </div>

          {/* Social Icons */}
          <div className="flex items-center gap-3">
            {settings.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 border-2 border-white/20 rounded-full flex items-center justify-center
                         hover:bg-brand-accent hover:border-brand-accent hover:text-brand-primary transition-all duration-300"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5" />
              </a>
            )}
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-11 h-11 border-2 border-white/20 rounded-full flex items-center justify-center
                         hover:bg-brand-accent hover:border-brand-accent hover:text-brand-primary transition-all duration-300"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5" />
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="section-container py-10 md:py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-10">
          {/* Navigate Column */}
          <div>
            <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-5">
              {t('navigate')}
            </h3>
            <ul className="space-y-3">
              {navigationLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-white/70 hover:text-brand-accent transition-colors duration-200 text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Discover Column */}
          <div>
            <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-5">
              {t('discover')}
            </h3>
            <ul className="space-y-3">
              {discoverLinks.map((link) => (
                <li key={link.href}>
                  {link.external ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/70 hover:text-brand-accent transition-colors duration-200 text-sm"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-white/70 hover:text-brand-accent transition-colors duration-200 text-sm"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Hours Column - using whitespace-pre-line for proper newlines */}
          <div>
            <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-5">
              {t('hours')}
            </h3>
            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-brand-accent mt-1 flex-shrink-0" />
              <p className="text-sm text-white/70 whitespace-pre-line leading-relaxed">
                {displayHours}
              </p>
            </div>
          </div>

          {/* Contact Column */}
          <div>
            <h3 className="text-brand-accent font-bold tracking-widest uppercase mb-5">
              {t('contact')}
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-brand-accent mt-1 flex-shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="text-white/70 hover:text-brand-accent transition-colors duration-200"
                >
                  {settings.email}
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-brand-accent mt-1 flex-shrink-0" />
                <div>
                  <p className="text-white/70 leading-relaxed">
                    {/* Split address by comma for nice formatting */}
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
                    className="text-brand-accent hover:text-brand-accent-light transition-colors duration-200 text-xs font-medium mt-1 inline-block"
                  >
                    {t('getDirections')} →
                  </a>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-white/10">
        <div className="section-container py-5">
          <p className="text-xs md:text-sm text-white/40 text-center md:text-left">
            © {currentYear} The Happy Salad. {t('allRightsReserved')}
          </p>
        </div>
      </div>
    </footer>
  );
}
