'use client';

import { useState, useEffect, type MouseEvent } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { cn } from '@/lib/utils';
import { isLandingPath, VISIT_PATHS } from '@/lib/landing';
import { localizeHref } from '@/lib/localize-href';
import FestiveHat from '@/components/shared/FestiveHat';

// Main call to action: send visitors to the restaurant, not to a delivery app
const FIND_US_URL = 'https://www.google.com/maps/search/?api=1&query=The%20Happy%20Salad&query_place_id=ChIJfet2fj4GfYURsj_EmRHAK6w';

const navLinks = [
  { href: '/', key: 'home' },
  { href: '/menu', key: 'menu' },
  { href: '/concept', key: 'concept' },
  { href: '/catering', key: 'catering' },
  { href: '/blog', key: 'blog' },
  { href: '/contact', key: 'contact' },
];

export default function Header() {
  const t = useTranslations('nav');
  const tCommon = useTranslations('common');
  const pathname = usePathname();
  const locale = useLocale();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/' || pathname === '/en' || pathname === '/pt' || pathname === '/fr' || pathname === '/it';
    return pathname.includes(href);
  };

  // Ad landing pages: logo, language choice and one button. No site menu.
  if (isLandingPath(pathname)) {
    const switchTo = (path: string) => (e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      // Keep the ad parameters (utm_*, gclid) when changing language
      window.location.href = path + window.location.search;
    };
    const langClass = (active: boolean) =>
      cn(
        'inline-flex items-center justify-center min-w-[34px] sm:min-w-[40px] min-h-[36px] px-2 sm:px-2.5 rounded-full text-sm font-semibold transition-colors',
        active ? 'bg-brand-primary text-white' : 'text-brand-primary hover:text-brand-accent'
      );

    return (
      <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-16 md:h-20">
            <span className="relative inline-flex min-w-0 flex-shrink">
              <Image
                src="/images/brand/logos/logo-dark.png"
                alt="The Happy Salad"
                width={130}
                height={36}
                className="h-5 min-[400px]:h-6 sm:h-8 md:h-9 w-auto min-w-0 flex-shrink object-contain object-left"
                priority
              />
              <FestiveHat variant="wordmark" />
            </span>
            <div className="flex items-center gap-1.5 sm:gap-4 flex-shrink-0 pl-2">
              <div className="flex items-center gap-0.5">
                <a
                  href={VISIT_PATHS.pt}
                  onClick={switchTo(VISIT_PATHS.pt)}
                  lang="pt"
                  aria-label="Português"
                  aria-current={locale === 'pt' ? 'page' : undefined}
                  className={langClass(locale === 'pt')}
                >
                  PT
                </a>
                <a
                  href={VISIT_PATHS.en}
                  onClick={switchTo(VISIT_PATHS.en)}
                  lang="en"
                  aria-label="English"
                  aria-current={locale === 'en' ? 'page' : undefined}
                  className={langClass(locale === 'en')}
                >
                  EN
                </a>
              </div>
              <a
                href={FIND_US_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary whitespace-nowrap text-xs sm:text-sm px-3 sm:px-5 py-2 sm:py-2.5"
              >
                {tCommon('findUs')}
              </a>
            </div>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled ? 'bg-white shadow-lg' : 'bg-white/95 backdrop-blur-sm shadow-md'
        )}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <nav className="flex items-center justify-between h-14 sm:h-16 md:h-20">
            {/* Logo - FIX #1: smaller, flush left */}
            <Link href={localizeHref('/', locale)} className="flex-shrink-0 flex items-center">
              <span className="relative inline-flex">
                <Image
                  src="/images/brand/logos/logo-dark.png"
                  alt="The Happy Salad"
                  width={130}
                  height={36}
                  className="h-7 sm:h-8 md:h-9 w-auto"
                  priority
                />
                <FestiveHat variant="wordmark" />
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8 xl:gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.key}
                  href={localizeHref(link.href, locale)}
                  className={cn(
                    'text-base font-semibold tracking-wide transition-colors relative py-2',
                    isActive(link.href)
                      ? 'text-brand-accent'
                      : 'text-brand-primary hover:text-brand-accent'
                  )}
                >
                  {t(link.key)}
                  {isActive(link.href) && (
                    <motion.div
                      layoutId="activeNav"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-accent rounded-full"
                    />
                  )}
                </Link>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden lg:flex items-center gap-4">
              <LanguageSwitcher />
              <a
                href={FIND_US_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm px-5 py-2.5"
              >
                {tCommon('findUs')}
              </a>
            </div>

            {/* Mobile: Language Switcher + Hamburger */}
            {/* FIX #2: smaller switcher, #3: hamburger with right margin */}
            <div className="flex lg:hidden items-center gap-0.5">
              <div className="scale-90">
                <LanguageSwitcher />
              </div>
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-1.5 mr-1"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X className="h-5 w-5 text-brand-primary" />
                ) : (
                  <Menu className="h-5 w-5 text-brand-primary" />
                )}
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* FIX #4: Mobile Menu - OUTSIDE header, uses CSS transitions instead of AnimatePresence */}
      {/* Backdrop */}
      <div
        className={cn(
          'lg:hidden fixed inset-0 bg-black/30 z-[60] transition-opacity duration-200',
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      {/* Menu Panel */}
      <div
        className={cn(
          'lg:hidden fixed left-0 right-0 top-14 sm:top-16 bottom-0 bg-white z-[61] overflow-y-auto transition-all duration-300',
          isMobileMenuOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-3 pointer-events-none'
        )}
      >
        <div className="flex flex-col p-5 min-h-full">
          <div className="flex-1 space-y-0.5">
            {navLinks.map((link) => (
              <Link
                key={link.key}
                href={localizeHref(link.href, locale)}
                onClick={() => setIsMobileMenuOpen(false)}
                className={cn(
                  'text-base font-semibold block py-3.5 border-b border-gray-100 transition-colors',
                  isActive(link.href)
                    ? 'text-brand-accent'
                    : 'text-brand-primary'
                )}
              >
                {t(link.key)}
              </Link>
            ))}
          </div>

          <div className="pt-5 mt-3 border-t border-gray-100">
            <a
              href={FIND_US_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full text-center justify-center text-sm py-3"
            >
              {tCommon('findUs')}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
