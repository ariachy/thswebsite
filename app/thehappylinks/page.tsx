// ============================================
// FILE: app/thehappylinks/page.tsx
// The Happy Links v5
// Unified list: buttons, separators, wifi, blog all reorderable
// ============================================

'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import HappyLinksCookieConsent from './CookieConsent';
import { revokeConsent } from '@/lib/cookies';

interface HappyLink {
  id: string; type: string;
  title_en: string; title_pt: string; title_fr: string; title_it: string;
  url: string; icon: string | null; color: string; textColor: string;
  order: number; active: boolean; openNewTab: boolean;
}

interface PageData {
  links: HappyLink[];
  appearance: { logo: string; bgColor: string; textColor: string };
  wifi: { name: string; password: string };
  tagline: { en: string; pt: string; fr: string; it: string };
  promotions: any[];
  blog: { count: number; posts: any[] };
  sister: {
    enabled: boolean; name: string; url: string;
    label_en: string; label_pt: string; label_fr: string; label_it: string;
    group_en: string; group_pt: string; group_fr: string; group_it: string;
  };
  hours: {
    dineIn: { currentStatus: { isOpen: boolean; closeTime?: string | null; nextOpenDay?: string | null; nextOpenTime?: string | null } };
    delivery: { currentStatus: { isOpen: boolean } };
  };
  settings: {
    businessName: string; address: string; city: string;
    googleMapsLink: string; temporarilyClosed: boolean;
  };
}

type Locale = 'pt' | 'en' | 'fr' | 'it';

const ui: Record<string, Record<Locale, string>> = {
  network:   { pt: 'Rede', en: 'Network', fr: 'Réseau', it: 'Rete' },
  password:  { pt: 'Senha', en: 'Password', fr: 'Mot de passe', it: 'Password' },
  copied:    { pt: 'Copiado!', en: 'Copied!', fr: 'Copié!', it: 'Copiato!' },
  tapCopy:   { pt: 'Toque para copiar', en: 'Tap to copy', fr: 'Appuyez pour copier', it: 'Tocca per copiare' },
  dineIn:    { pt: 'Dine-in', en: 'Dine-in', fr: 'Sur place', it: 'Al ristorante' },
  delivery:  { pt: 'Entrega', en: 'Delivery', fr: 'Livraison', it: 'Consegna' },
  open:      { pt: 'Aberto', en: 'Open', fr: 'Ouvert', it: 'Aperto' },
  closed:    { pt: 'Fechado', en: 'Closed', fr: 'Fermé', it: 'Chiuso' },
  openNow:   { pt: 'Aberto agora', en: 'Open now', fr: 'Ouvert', it: 'Aperto ora' },
  closesAt:  { pt: 'fecha às', en: 'closes at', fr: 'ferme à', it: 'chiude alle' },
  opens:     { pt: 'abre', en: 'opens', fr: 'ouvre', it: 'apre' },
  at:        { pt: 'às', en: 'at', fr: 'à', it: 'alle' },
  privacy:   { pt: 'Privacidade', en: 'Privacy', fr: 'Confidentialité', it: 'Privacy' },
  cookieSet: { pt: 'Cookies', en: 'Cookies', fr: 'Cookies', it: 'Cookie' },
};

const dayNames: Record<string, Record<Locale, string>> = {
  Monday:    { pt: 'segunda', en: 'Monday', fr: 'lundi', it: 'lunedì' },
  Tuesday:   { pt: 'terça', en: 'Tuesday', fr: 'mardi', it: 'martedì' },
  Wednesday: { pt: 'quarta', en: 'Wednesday', fr: 'mercredi', it: 'mercoledì' },
  Thursday:  { pt: 'quinta', en: 'Thursday', fr: 'jeudi', it: 'giovedì' },
  Friday:    { pt: 'sexta', en: 'Friday', fr: 'vendredi', it: 'venerdì' },
  Saturday:  { pt: 'sábado', en: 'Saturday', fr: 'samedi', it: 'sabato' },
  Sunday:    { pt: 'domingo', en: 'Sunday', fr: 'dimanche', it: 'domenica' },
};

const localeLabels: Record<Locale, string> = { pt: 'Português', en: 'English', fr: 'Français', it: 'Italiano' };
const localeFlags: Record<Locale, string> = { pt: '🇵🇹', en: '🇬🇧', fr: '🇫🇷', it: '🇮🇹' };

function loc(obj: any, locale: Locale, field: string): string {
  return obj?.[`${field}_${locale}`] || obj?.[`${field}_en`] || obj?.[locale] || obj?.['en'] || '';
}
function autoTextColor(hex: string): string {
  if (!hex || hex.length < 7) return '#013036';
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6 ? '#013036' : '#ffffff';
}
function rgba(hex: string, alpha: number): string {
  if (!hex || hex.length < 7) return `rgba(1,48,54,${alpha})`;
  const r = parseInt(hex.slice(1, 3), 16), g = parseInt(hex.slice(3, 5), 16), b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
function isSep(type: string) { return type === 'header' || type === 'divider'; }

export default function TheHappyLinksPage() {
  const [data, setData] = useState<PageData | null>(null);
  const [locale, setLocale] = useState<Locale>('pt');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [langOpen, setLangOpen] = useState(false);
  const [wifiOpen, setWifiOpen] = useState(false);
  const [consentKey, setConsentKey] = useState(0);
  const langRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch('/api/links').then(r => r.json()).then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, []);

  const copy = useCallback((text: string, field: string) => {
    navigator.clipboard.writeText(text).then(() => { setCopiedField(field); setTimeout(() => setCopiedField(null), 2000); });
  }, []);

  // Tell browsers and search engines which language the page is in
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);

  const handleOpenCookieSettings = useCallback(() => {
    revokeConsent();
    setConsentKey(k => k + 1);
  }, []);

  if (loading) return <div className="min-h-screen bg-white flex items-center justify-center"><div className="w-8 h-8 border-2 border-gray-200 border-t-gray-400 rounded-full animate-spin" /></div>;
  if (!data) return <div className="min-h-screen bg-white flex items-center justify-center"><p className="text-gray-400 text-sm">Unable to load.</p></div>;

  const bg = data.appearance?.bgColor || '#ffffff';
  const tc = data.appearance?.textColor || '#013036';
  const logo = data.appearance?.logo || '/images/brand/logos/trademark-dark.png';

  const dineInOpen = data.hours?.dineIn?.currentStatus?.isOpen ?? false;
  // Dine-in status with times, e.g. "Aberto agora · fecha às 22:00" / "Fechado · abre segunda às 12:00"
  const dineStatus = data.hours?.dineIn?.currentStatus;
  const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long', timeZone: 'Europe/Lisbon' });
  let dineInText = dineInOpen ? ui.openNow[locale] : ui.closed[locale];
  if (dineInOpen && dineStatus?.closeTime) {
    dineInText = `${ui.openNow[locale]} · ${ui.closesAt[locale]} ${dineStatus.closeTime}`;
  } else if (!dineInOpen && dineStatus?.nextOpenTime) {
    const day = dineStatus.nextOpenDay && dineStatus.nextOpenDay !== todayName
      ? `${dayNames[dineStatus.nextOpenDay]?.[locale] || dineStatus.nextOpenDay} ` : '';
    dineInText = `${ui.closed[locale]} · ${ui.opens[locale]} ${day}${ui.at[locale]} ${dineStatus.nextOpenTime}`;
  }
  const sortedLinks = [...data.links].sort((a, b) => a.order - b.order);
  const promos = data.promotions || [];
  const tagline = loc(data.tagline, locale, '') || '';

  const text50 = rgba(tc, 0.5);
  const text30 = rgba(tc, 0.3);
  const text15 = rgba(tc, 0.15);
  const text08 = rgba(tc, 0.08);
  const text04 = rgba(tc, 0.04);
  const cardBg = rgba(tc, 0.03);
  const cardBorder = rgba(tc, 0.06);

  return (
    <div className="min-h-screen" style={{ backgroundColor: bg, color: tc }}>
      <div className="relative max-w-[400px] mx-auto px-5 pb-8">

        {/* ─── Header ──────────────────────── */}
        <header className="pt-5 pb-6">
          <div className="flex justify-end mb-3" ref={langRef}>
            <div className="relative">
              <button onClick={() => setLangOpen(!langOpen)}
                className="flex items-center gap-1 text-[11px] py-0.5 px-1.5 rounded transition-colors" style={{ color: text30 }}>
                <span className="text-xs">{localeFlags[locale]}</span>
                <span className="font-medium">{locale.toUpperCase()}</span>
                <svg width="8" height="8" viewBox="0 0 8 8" fill="none" className={`transition-transform ${langOpen ? 'rotate-180' : ''}`}>
                  <path d="M2 3L4 5L6 3" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
              {langOpen && (
                <div className="absolute right-0 top-full mt-1 rounded-lg shadow-lg py-0.5 min-w-[130px] z-50" style={{ backgroundColor: bg, border: `1px solid ${text08}` }}>
                  {(['pt', 'en', 'fr', 'it'] as Locale[]).map(l => (
                    <button key={l} onClick={() => { setLocale(l); setLangOpen(false); }}
                      className="w-full flex items-center gap-2 px-3 py-1.5 text-[13px] transition-colors"
                      style={{ color: locale === l ? tc : text50, fontWeight: locale === l ? 600 : 400, backgroundColor: locale === l ? text04 : 'transparent' }}>
                      <span className="text-xs">{localeFlags[l]}</span><span>{localeLabels[l]}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="text-center">
            <Image src={logo} alt={data.settings.businessName || 'Logo'} width={56} height={56} className="w-14 h-14 object-contain mx-auto mb-1.5" priority />
            <h1 className="text-[16px] font-bold leading-tight">{data.settings.businessName || 'The Happy Salad'}</h1>
            {tagline && <p className="text-[12px] mt-0.5 italic" style={{ color: text30 }}>{tagline}</p>}
            <p className="flex items-center justify-center gap-1.5 mt-2.5 text-[12px] font-medium" style={{ color: dineInOpen ? '#15803d' : text50 }}>
              <span className={`w-[6px] h-[6px] rounded-full ${dineInOpen ? 'bg-green-500' : 'bg-gray-300'}`} />
              {dineInText}
            </p>
            {data.settings.address && (
              <a href={data.settings.googleMapsLink || undefined} target="_blank" rel="noopener noreferrer"
                className="block mt-1 text-[11px]" style={{ color: text50 }}>
                {data.settings.address}
              </a>
            )}
          </div>
        </header>

        {/* ─── Promotions ──────────────────── */}
        {promos.length > 0 && (
          <div className="mb-3 space-y-2">
            {promos.map((promo: any) => {
              const title = loc(promo, locale, 'title');
              if (!title) return null;
              return (
                <div key={promo.id} className="relative rounded-xl px-4 py-3 text-center" style={{ backgroundColor: 'rgba(249,175,23,0.07)', border: '1px solid rgba(249,175,23,0.15)' }}>
                  <p className="text-[13px] font-semibold">{title}</p>
                  {loc(promo, locale, 'description') && <p className="text-[11px] mt-0.5" style={{ color: text50 }}>{loc(promo, locale, 'description')}</p>}
                  {promo.url && <a href={promo.url} target="_blank" rel="noopener noreferrer" className="absolute inset-0" />}
                </div>
              );
            })}
          </div>
        )}

        {/* ─── Unified Content ─────────────── */}
        <div className="space-y-2">
          {sortedLinks.map((link) => {
            const title = loc(link, locale, 'title');

            // ── SEPARATOR ──
            if (isSep(link.type)) {
              return (
                <div key={link.id} className="pt-3 pb-1">
                  {title ? (
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-[1px]" style={{ backgroundColor: text04 }} />
                      <span className="text-[9px] font-semibold uppercase tracking-[0.15em]" style={{ color: text15 }}>{title}</span>
                      <div className="flex-1 h-[1px]" style={{ backgroundColor: text04 }} />
                    </div>
                  ) : (
                    <div className="h-[1px]" style={{ backgroundColor: text04 }} />
                  )}
                </div>
              );
            }

            // ── WIFI CARD ──
            if (link.type === 'wifi') {
              if (!data.wifi.password) return null;
              return (
                <div key={link.id}>
                  <div onClick={() => setWifiOpen(!wifiOpen)}
                    className="rounded-xl transition-all active:scale-[0.98] cursor-pointer select-none"
                    style={{ backgroundColor: cardBg, border: `1px solid ${cardBorder}` }}>
                    {/* Header — always visible */}
                    <div className="flex items-center justify-center gap-1.5 px-4 py-3">
                      <span className="text-[13px] font-medium">{title || 'WiFi'}</span>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={`transition-transform ${wifiOpen ? 'rotate-180' : ''}`} style={{ color: text15 }}>
                        <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    {/* Credentials — shown when open */}
                    {wifiOpen && (
                      <div className="px-3.5 pb-3.5 space-y-2" onClick={e => e.stopPropagation()}>
                        <button onClick={() => copy(data.wifi.name, 'name')}
                          className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-left transition-colors active:scale-[0.98]" style={{ backgroundColor: bg }}>
                          <div>
                            <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: text15 }}>{ui.network[locale]}</p>
                            <p className="text-[13px] font-semibold mt-px">{data.wifi.name}</p>
                          </div>
                          <span className="text-[10px] font-medium" style={{ color: copiedField === 'name' ? '#22c55e' : text15 }}>
                            {copiedField === 'name' ? ui.copied[locale] : ui.tapCopy[locale]}
                          </span>
                        </button>
                        <button onClick={() => copy(data.wifi.password, 'pass')}
                          className="w-full flex items-center justify-between rounded-lg px-3 py-2 text-left transition-colors active:scale-[0.98]" style={{ backgroundColor: bg }}>
                          <div>
                            <p className="text-[9px] font-medium uppercase tracking-wider" style={{ color: text15 }}>{ui.password[locale]}</p>
                            <p className="text-[13px] font-semibold mt-px font-mono tracking-wide">{data.wifi.password}</p>
                          </div>
                          <span className="text-[10px] font-medium" style={{ color: copiedField === 'pass' ? '#22c55e' : text15 }}>
                            {copiedField === 'pass' ? ui.copied[locale] : ui.tapCopy[locale]}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // ── BLOG SECTION ──
            if (link.type === 'blog') {
              const posts = (data.blog.posts || []).slice(0, data.blog.count || 2);
              if (posts.length === 0) return null;
              return (
                <div key={link.id} className="pt-2">
                  {title && (
                    <div className="flex items-center gap-3 mb-2">
                      <div className="flex-1 h-[1px]" style={{ backgroundColor: text04 }} />
                      <span className="text-[9px] font-semibold uppercase tracking-[0.15em]" style={{ color: text15 }}>{title}</span>
                      <div className="flex-1 h-[1px]" style={{ backgroundColor: text04 }} />
                    </div>
                  )}
                  <div className="space-y-1.5">
                    {posts.map((post: any) => {
                      const excerpt = loc(post, locale, 'excerpt');
                      const tags = post.tags || [];
                      return (
                        <Link key={post.id} href={`/${locale}/blog/${post.slug}`}
                          className="group flex items-start gap-3 rounded-xl p-2.5 transition-all active:scale-[0.98]"
                          style={{ backgroundColor: cardBg, border: `1px solid ${cardBorder}` }}>
                          {post.featuredImage && (
                            <img
                              src={post.featuredImage}
                              alt=""
                              className="w-14 h-14 rounded-lg object-cover flex-shrink-0"
                            />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-semibold line-clamp-2 leading-snug" style={{ color: tc }}>
                              {loc(post, locale, 'title')}
                            </p>
                            {excerpt && (
                              <p className="text-[11px] line-clamp-2 leading-snug mt-0.5" style={{ color: text30 }}>
                                {excerpt}
                              </p>
                            )}
                            {tags.length > 0 && (
                              <div className="flex flex-wrap gap-1 mt-1.5">
                                {tags.slice(0, 3).map((tag: any) => (
                                  <span key={tag.id}
                                    className="text-[9px] font-medium px-1.5 py-0.5 rounded-full"
                                    style={{ backgroundColor: text04, color: text50 }}>
                                    {loc(tag, locale, 'name')}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-1" style={{ color: text08 }}>
                            <path d="M5 3.5L8.5 7L5 10.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                          </svg>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              );
            }

            // ── BUTTON ──
            if (!title) return null;
            const hasBg = link.color && link.color.length >= 4;
            const btnTextColor = link.textColor && link.textColor.length >= 4
              ? link.textColor
              : hasBg ? autoTextColor(link.color) : tc;

            return (
              <a key={link.id} href={link.url || undefined} target={link.openNewTab ? '_blank' : '_self'}
                rel={link.openNewTab ? 'noopener noreferrer' : undefined}
                className={`group flex items-center justify-center gap-2 w-full rounded-xl text-center transition-all duration-150 active:scale-[0.98] px-4 py-3
                  ${hasBg ? 'shadow-sm hover:shadow-md hover:-translate-y-[1px]' : 'hover:-translate-y-[1px] hover:shadow-sm'}
                  ${!link.url ? 'opacity-35 pointer-events-none' : ''}`}
                style={hasBg
                  ? { backgroundColor: link.color, color: btnTextColor }
                  : { backgroundColor: cardBg, border: `1px solid ${cardBorder}`, color: btnTextColor }
                }>
                {link.icon && (
                  <span className="flex-shrink-0 text-[16px] leading-none">
                    {(link.icon.startsWith('/') || link.icon.startsWith('http'))
                      ? <Image src={link.icon} alt="" width={18} height={18} className="w-[18px] h-[18px] object-contain" />
                      : link.icon}
                  </span>
                )}
                <span className={`text-[13px] ${hasBg ? 'font-semibold' : 'font-medium'}`}>{title}</span>
              </a>
            );
          })}
        </div>

        {/* ─── Sister ──────────────────────── */}
        {data.sister.enabled && data.sister.url && (
          <div className="mt-4 text-center">
            <a href={data.sister.url} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10px] transition-colors" style={{ color: text15 }}>
              {loc(data.sister, locale, 'label')}{' '}
              <span className="font-semibold">{loc(data.sister, locale, 'group')}</span>
              <span>→</span>
            </a>
          </div>
        )}

        {/* ─── Footer ──────────────────────── */}
        <footer className="mt-8 text-center space-y-2">
          {data.settings.googleMapsLink && (
            <a href={data.settings.googleMapsLink} target="_blank" rel="noopener noreferrer"
              className="block text-[11px] underline underline-offset-2 transition-colors"
              style={{ color: text30, textDecorationColor: text08 }}>
              {data.settings.address}, {data.settings.city}
            </a>
          )}
          <div className="flex items-center justify-center gap-2">
            <a href={`/${locale}/privacy`} className="text-[10px] underline underline-offset-2 transition-colors" style={{ color: text15, textDecorationColor: text04 }}>
              {ui.privacy[locale]}
            </a>
            <span style={{ color: text08 }} className="text-[10px]">·</span>
            <button onClick={handleOpenCookieSettings} className="text-[10px] underline underline-offset-2 transition-colors" style={{ color: text15, textDecorationColor: text04 }}>
              {ui.cookieSet[locale]}
            </button>
          </div>
          <p className="text-[10px]" style={{ color: text08 }}>© {new Date().getFullYear()} {data.settings.businessName || 'The Happy Salad'}</p>
        </footer>
      </div>

      <HappyLinksCookieConsent locale={locale} key={consentKey} />
    </div>
  );
}
