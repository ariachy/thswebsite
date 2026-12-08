'use client';

import { useState, useEffect, useCallback } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { X, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import Link from 'next/link';
import { getConsent, setConsent, clearTrackingCookies, revokeConsent } from '@/lib/cookies';

// ============================================
// Types
// ============================================

interface CookieCategory {
  key: 'necessary' | 'analytics' | 'marketing';
  locked: boolean; // Cannot be toggled off
}

const CATEGORIES: CookieCategory[] = [
  { key: 'necessary', locked: true },
  { key: 'analytics', locked: false },
  { key: 'marketing', locked: false },
];

// ============================================
// Component
// ============================================

export default function CookieConsent() {
  const t = useTranslations('cookies');
  const locale = useLocale();
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState({ analytics: false, marketing: false });

  // Check if consent already given
  useEffect(() => {
    const consent = getConsent();
    if (!consent) {
      // Small delay so page renders first
      const timer = setTimeout(() => setVisible(true), 800);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAcceptAll = useCallback(() => {
    setConsent({ analytics: true, marketing: true });
    setVisible(false);
    // Reload to activate tracking scripts
    window.location.reload();
  }, []);

  const handleRejectAll = useCallback(() => {
    setConsent({ analytics: false, marketing: false });
    clearTrackingCookies();
    setVisible(false);
  }, []);

  const handleSavePrefs = useCallback(() => {
    setConsent(prefs);
    const refused: Array<'analytics' | 'marketing'> = [];
    if (!prefs.analytics) refused.push('analytics');
    if (!prefs.marketing) refused.push('marketing');
    clearTrackingCookies(refused);
    setVisible(false);
    if (prefs.analytics || prefs.marketing) {
      window.location.reload();
    }
  }, [prefs]);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={t('title')}
    >
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />

      {/* Banner */}
      <div className="relative w-full max-w-lg mx-4 sm:mx-auto mb-4 sm:mb-0 bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-up">

        {/* Header */}
        <div className="flex items-center gap-3 px-5 sm:px-6 pt-5 sm:pt-6 pb-3">
          <div className="w-9 h-9 rounded-full bg-[#CCE3C3]/40 border border-[#CCE3C3] flex items-center justify-center flex-shrink-0">
            <Shield className="w-4 h-4 text-[#013036]" />
          </div>
          <div className="flex-1">
            <h2 className="text-base sm:text-lg font-bold text-[#013036]">{t('title')}</h2>
          </div>
        </div>

        {/* Description */}
        <div className="px-5 sm:px-6 pb-4">
          <p className="text-sm text-gray-600 leading-relaxed">
            {t('description')}{' '}
            <Link
              href={`/${locale}/privacy`}
              className="text-[#F9AF17] hover:text-[#013036] font-medium underline underline-offset-2 transition-colors"
            >
              {t('privacyLink')}
            </Link>
          </p>
        </div>

        {/* Preferences Panel (expandable) */}
        {showPrefs && (
          <div className="mx-5 sm:mx-6 mb-4 border border-gray-200 rounded-xl overflow-hidden">
            {CATEGORIES.map((cat) => {
              const isOn = cat.key === 'necessary' ? true : prefs[cat.key as 'analytics' | 'marketing'];
              return (
                <div
                  key={cat.key}
                  className="flex items-center justify-between px-4 py-3 border-b border-gray-100 last:border-0"
                >
                  <div className="flex-1">
                    <p className="text-sm font-medium text-[#013036]">{t(`categories.${cat.key}.title`)}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{t(`categories.${cat.key}.description`)}</p>
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    {cat.locked ? (
                      <span className="text-xs font-medium text-green-700 bg-green-100 px-2.5 py-1 rounded-full">
                        {t('alwaysOn')}
                      </span>
                    ) : (
                      <button
                        onClick={() =>
                          setPrefs((prev) => ({
                            ...prev,
                            [cat.key]: !prev[cat.key as 'analytics' | 'marketing'],
                          }))
                        }
                        className={`relative w-11 h-6 rounded-full transition-colors duration-200 ${
                          isOn ? 'bg-[#013036]' : 'bg-gray-300'
                        }`}
                        role="switch"
                        aria-checked={isOn}
                        aria-label={t(`categories.${cat.key}.title`)}
                      >
                        <span
                          className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform duration-200 ${
                            isOn ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Action Buttons */}
        <div className="px-5 sm:px-6 pb-5 sm:pb-6 space-y-2.5">
          {/* Primary row: Accept All + Reject All (equal prominence) */}
          <div className="flex gap-2.5">
            <button
              onClick={handleRejectAll}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-[#013036] border-2 border-[#013036] rounded-xl
                         hover:bg-[#013036] hover:text-white transition-all duration-200"
            >
              {t('rejectAll')}
            </button>
            <button
              onClick={handleAcceptAll}
              className="flex-1 px-4 py-2.5 text-sm font-semibold text-[#013036] bg-[#F9AF17] rounded-xl
                         hover:bg-[#FFE162] transition-all duration-200"
            >
              {t('acceptAll')}
            </button>
          </div>

          {/* Secondary row: Manage / Save */}
          {showPrefs ? (
            <button
              onClick={handleSavePrefs}
              className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-[#013036] rounded-xl
                         hover:bg-[#013036]/90 transition-all duration-200"
            >
              {t('savePreferences')}
            </button>
          ) : (
            <button
              onClick={() => setShowPrefs(true)}
              className="w-full flex items-center justify-center gap-1.5 px-4 py-2 text-sm text-gray-500
                         hover:text-[#013036] transition-colors"
            >
              {t('managePreferences')}
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================
// Standalone "Reopen" Button
// Use this in footer or settings page
// ============================================

export function CookieSettingsButton() {
  const t = useTranslations('cookies');

  const handleClick = () => {
    // Remove existing consent (and tracking cookies) to re-show banner
    revokeConsent();
    window.location.reload();
  };

  return (
    <button
      onClick={handleClick}
      className="text-white/55 hover:text-brand-accent transition-colors duration-200 text-xs sm:text-sm"
    >
      {t('settingsLink')}
    </button>
  );
}
