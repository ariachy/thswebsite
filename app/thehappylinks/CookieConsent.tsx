// ============================================
// FILE: app/thehappylinks/CookieConsent.tsx
// Standalone GDPR consent banner for Happy Links
// Uses same cookie as main site (ths_cookie_consent)
// ============================================

'use client';

import { useState, useEffect, useCallback } from 'react';
import { getConsent, setConsent, clearTrackingCookies } from '@/lib/cookies';

type Locale = 'pt' | 'en' | 'fr' | 'it';

const t: Record<string, Record<Locale, string>> = {
  title:       { pt: 'Cookies', en: 'Cookies', fr: 'Cookies', it: 'Cookie' },
  desc:        {
    pt: 'Usamos cookies essenciais para o funcionamento do site. Cookies analíticos e de marketing só são ativados com o seu consentimento.',
    en: 'We use essential cookies for the site to work. Analytics and marketing cookies are only activated with your consent.',
    fr: 'Nous utilisons des cookies essentiels au fonctionnement du site. Les cookies analytiques et marketing ne sont activés qu\'avec votre consentement.',
    it: 'Utilizziamo cookie essenziali per il funzionamento del sito. I cookie analitici e di marketing vengono attivati solo con il vostro consenso.',
  },
  privacy:     { pt: 'Política de Privacidade', en: 'Privacy Policy', fr: 'Politique de Confidentialité', it: 'Informativa sulla Privacy' },
  acceptAll:   { pt: 'Aceitar Todos', en: 'Accept All', fr: 'Tout Accepter', it: 'Accetta Tutti' },
  rejectAll:   { pt: 'Rejeitar Todos', en: 'Reject All', fr: 'Tout Refuser', it: 'Rifiuta Tutti' },
  manage:      { pt: 'Gerir Preferências', en: 'Manage Preferences', fr: 'Gérer les Préférences', it: 'Gestisci Preferenze' },
  save:        { pt: 'Guardar Preferências', en: 'Save Preferences', fr: 'Enregistrer', it: 'Salva Preferenze' },
  necessary:   { pt: 'Necessários', en: 'Necessary', fr: 'Nécessaires', it: 'Necessari' },
  necessaryD:  { pt: 'Essenciais para o funcionamento do site', en: 'Essential for the site to work', fr: 'Essentiels au fonctionnement du site', it: 'Essenziali per il funzionamento del sito' },
  analytics:   { pt: 'Analíticos', en: 'Analytics', fr: 'Analytiques', it: 'Analitici' },
  analyticsD:  { pt: 'Ajudam-nos a entender como os visitantes usam o site', en: 'Help us understand how visitors use the site', fr: 'Nous aident à comprendre comment les visiteurs utilisent le site', it: 'Ci aiutano a capire come i visitatori utilizzano il sito' },
  marketing:   { pt: 'Marketing', en: 'Marketing', fr: 'Marketing', it: 'Marketing' },
  marketingD:  { pt: 'Utilizados para publicidade relevante', en: 'Used for relevant advertising', fr: 'Utilisés pour la publicité pertinente', it: 'Utilizzati per pubblicità pertinente' },
  alwaysOn:    { pt: 'Sempre Ativo', en: 'Always On', fr: 'Toujours Actif', it: 'Sempre Attivo' },
};

interface Props { locale?: Locale; }

export default function HappyLinksCookieConsent({ locale = 'pt' }: Props) {
  const [visible, setVisible] = useState(false);
  const [showPrefs, setShowPrefs] = useState(false);
  const [prefs, setPrefs] = useState({ analytics: false, marketing: false });

  useEffect(() => {
    const consent = getConsent();
    if (!consent) { const timer = setTimeout(() => setVisible(true), 600); return () => clearTimeout(timer); }
  }, []);

  const handleAcceptAll = useCallback(() => { setConsent({ analytics: true, marketing: true }); setVisible(false); window.location.reload(); }, []);
  const handleRejectAll = useCallback(() => { setConsent({ analytics: false, marketing: false }); clearTrackingCookies(); setVisible(false); }, []);
  const handleSave = useCallback(() => {
    setConsent(prefs);
    const refused: Array<'analytics' | 'marketing'> = [];
    if (!prefs.analytics) refused.push('analytics');
    if (!prefs.marketing) refused.push('marketing');
    clearTrackingCookies(refused);
    setVisible(false);
    if (prefs.analytics || prefs.marketing) window.location.reload();
  }, [prefs]);

  if (!visible) return null;
  const l = locale;

  return (
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative w-full max-w-md mx-4 mb-4 sm:mb-0 bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 pt-5 pb-3">
          <h2 className="text-base font-bold text-[#013036] mb-1.5">{t.title[l]}</h2>
          <p className="text-[13px] text-gray-500 leading-relaxed">
            {t.desc[l]}{' '}
            <a href={`/${l}/privacy`} className="text-[#F9AF17] hover:text-[#013036] font-medium underline underline-offset-2 transition-colors">{t.privacy[l]}</a>
          </p>
        </div>
        {showPrefs && (
          <div className="mx-5 mb-3 border border-gray-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <div><p className="text-[13px] font-medium text-[#013036]">{t.necessary[l]}</p><p className="text-[11px] text-gray-400">{t.necessaryD[l]}</p></div>
              <span className="text-[10px] text-green-600 font-medium bg-green-50 px-2 py-0.5 rounded-full">{t.alwaysOn[l]}</span>
            </div>
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <div><p className="text-[13px] font-medium text-[#013036]">{t.analytics[l]}</p><p className="text-[11px] text-gray-400">{t.analyticsD[l]}</p></div>
              <ToggleSwitch checked={prefs.analytics} onChange={v => setPrefs(p => ({ ...p, analytics: v }))} />
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <div><p className="text-[13px] font-medium text-[#013036]">{t.marketing[l]}</p><p className="text-[11px] text-gray-400">{t.marketingD[l]}</p></div>
              <ToggleSwitch checked={prefs.marketing} onChange={v => setPrefs(p => ({ ...p, marketing: v }))} />
            </div>
          </div>
        )}
        <div className="px-5 pb-5 space-y-2">
          <div className="flex gap-2">
            <button onClick={handleRejectAll} className="flex-1 px-4 py-2.5 text-[13px] font-semibold text-[#013036] bg-white border-2 border-[#013036] rounded-xl hover:bg-[#013036] hover:text-white transition-colors">{t.rejectAll[l]}</button>
            <button onClick={handleAcceptAll} className="flex-1 px-4 py-2.5 text-[13px] font-semibold text-white bg-[#013036] rounded-xl hover:bg-[#013036]/90 transition-colors">{t.acceptAll[l]}</button>
          </div>
          {showPrefs ? (
            <button onClick={handleSave} className="w-full px-4 py-2.5 text-[13px] font-semibold text-white bg-[#013036] rounded-xl hover:bg-[#013036]/90 transition-colors">{t.save[l]}</button>
          ) : (
            <button onClick={() => setShowPrefs(true)} className="w-full flex items-center justify-center gap-1 px-4 py-2 text-[13px] text-gray-400 hover:text-[#013036] transition-colors">
              {t.manage[l]}
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function ToggleSwitch({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} role="switch" aria-checked={checked}
      className={`relative w-10 h-[22px] rounded-full transition-colors flex-shrink-0 ${checked ? 'bg-[#013036]' : 'bg-gray-200'}`}>
      <span className={`absolute top-[2px] w-[18px] h-[18px] rounded-full bg-white shadow-sm transition-transform ${checked ? 'left-[20px]' : 'left-[2px]'}`} />
    </button>
  );
}
