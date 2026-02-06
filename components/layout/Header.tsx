'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import LanguageSwitcher from './LanguageSwitcher';
import { cn } from '@/lib/utils';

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
            <Link href="/" className="flex-shrink-0 flex items-center">
              <Image
                src="/images/brand/logos/logo-dark.png"
                alt="The Happy Salad"
                width={130}
                height={36}
                className="h-7 sm:h-8 md:h-9 w-auto"
                priority
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-8 xl:gap-10">
              {navLinks.map((link) => (
                <Link
                  key={link.key}
                  href={link.href}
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
                href="https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary text-sm px-5 py-2.5"
              >
                {tCommon('orderNow')}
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
                href={link.href}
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
              href="https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary w-full text-center justify-center text-sm py-3"
            >
              {tCommon('orderNow')}
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
