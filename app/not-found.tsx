'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Home, UtensilsCrossed, Phone, ArrowLeft, MapPin } from 'lucide-react';

// ── Supported locales ──
type Locale = 'en' | 'pt' | 'fr' | 'it';
const SUPPORTED_LOCALES: Locale[] = ['en', 'pt', 'fr', 'it'];
const DEFAULT_LOCALE: Locale = 'en';

// ── Image & accent per variant index ──
const variantStyles = [
  { image: '/images/bowls.webp', accentColor: '#CCE3C3' },
  { image: '/images/contact-us-banner.webp', accentColor: '#F9AF17' },
  { image: '/images/drink.webp', accentColor: '#FFE162' },
];

// ── Translations (all inline) ──
const translations: Record<Locale, {
  variants: { headline: string; subtitle: string; funLine: string }[];
  nav: { home: string; menu: string; contact: string; findUs: string };
  goBack: string;
  footer: string;
}> = {
  en: {
    variants: [
      {
        headline: 'Oops! This page went off-menu.',
        subtitle: "Looks like this dish hasn't been added yet. But don't worry! We've got plenty of delicious options waiting for you.",
        funLine: '🥗 Maybe try our food instead?',
      },
      {
        headline: "We can't find that page!",
        subtitle: "It seems this page has been tossed out of our bowl. Let's get you back to something fresh and tasty.",
        funLine: '🍃 Fresh starts are just one click away.',
      },
      {
        headline: 'You cannot make your own page, but you can make your own salad!',
        subtitle: "This page doesn't exist, but our kitchen is open and ready to make your day a little happier.",
        funLine: '🥤 How about a fresh juice on the side to make it better?',
      },
    ],
    nav: { home: 'Home', menu: 'Our Menu', contact: 'Contact Us', findUs: 'Find Us' },
    goBack: 'Go back to previous page',
    footer: 'Crave it ‧ Love it ‧ Guilt-free',
  },
  pt: {
    variants: [
      {
        headline: 'Ops! Esta página saiu do menu.',
        subtitle: 'Parece que este prato ainda não foi adicionado. Mas não se preocupe! Temos muitas opções deliciosas à sua espera.',
        funLine: '🥗 Que tal experimentar a nossa comida?',
      },
      {
        headline: 'Não encontrámos esta página!',
        subtitle: 'Parece que esta página foi retirada da nossa bowl. Vamos levá-lo de volta a algo fresco e saboroso.',
        funLine: '🍃 Novos começos estão a um clique de distância.',
      },
      {
        headline: 'Não pode criar a sua própria página, mas pode criar a sua própria salada!',
        subtitle: 'Esta página não existe, mas a nossa cozinha está aberta e pronta para tornar o seu dia um pouco mais feliz.',
        funLine: '🥤 Que tal um sumo fresco para acompanhar?',
      },
    ],
    nav: { home: 'Início', menu: 'Menu', contact: 'Contacto', findUs: 'Encontre-nos' },
    goBack: 'Voltar à página anterior',
    footer: 'Crave it ‧ Love it ‧ Guilt-free',
  },
  fr: {
    variants: [
      {
        headline: 'Oups ! Cette page est hors menu.',
        subtitle: "On dirait que ce plat n'a pas encore été ajouté. Mais ne vous inquiétez pas ! Nous avons plein d'options délicieuses qui vous attendent.",
        funLine: '🥗 Pourquoi ne pas essayer notre cuisine ?',
      },
      {
        headline: 'Page introuvable !',
        subtitle: 'Il semble que cette page ait été retirée de notre bol. Ramenons-vous vers quelque chose de frais et savoureux.',
        funLine: '🍃 Un nouveau départ est à un clic.',
      },
      {
        headline: 'Vous ne pouvez pas créer votre propre page, mais vous pouvez créer votre propre salade !',
        subtitle: "Cette page n'existe pas, mais notre cuisine est ouverte et prête à rendre votre journée un peu plus heureuse.",
        funLine: '🥤 Un jus frais en accompagnement pour se remonter le moral ?',
      },
    ],
    nav: { home: 'Accueil', menu: 'Notre Menu', contact: 'Contact', findUs: 'Nous Trouver' },
    goBack: 'Retour à la page précédente',
    footer: 'Crave it ‧ Love it ‧ Guilt-free',
  },
  it: {
    variants: [
      {
        headline: 'Ops! Questa pagina è fuori menù.',
        subtitle: 'Sembra che questo piatto non sia ancora stato aggiunto. Ma non preoccuparti! Abbiamo tante opzioni deliziose che ti aspettano.',
        funLine: '🥗 Che ne dici di provare la nostra cucina?',
      },
      {
        headline: 'Non troviamo questa pagina!',
        subtitle: 'Sembra che questa pagina sia stata tolta dalla nostra bowl. Riportiamoti verso qualcosa di fresco e gustoso.',
        funLine: '🍃 Nuovi inizi sono a un clic di distanza.',
      },
      {
        headline: 'Non puoi creare la tua pagina, ma puoi creare la tua insalata!',
        subtitle: 'Questa pagina non esiste, ma la nostra cucina è aperta e pronta a rendere la tua giornata un po\' più felice.',
        funLine: '🥤 Che ne dici di un succo fresco come accompagnamento?',
      },
    ],
    nav: { home: 'Home', menu: 'Il Nostro Menù', contact: 'Contatti', findUs: 'Trovaci' },
    goBack: 'Torna alla pagina precedente',
    footer: 'Crave it ‧ Love it ‧ Guilt-free',
  },
};

function detectLocale(): Locale {
  if (typeof window === 'undefined') return DEFAULT_LOCALE;
  const firstSegment = window.location.pathname.split('/')[1];
  if (SUPPORTED_LOCALES.includes(firstSegment as Locale)) {
    return firstSegment as Locale;
  }
  return DEFAULT_LOCALE;
}

export default function NotFound() {
  const [variantIndex, setVariantIndex] = useState<number | null>(null);
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    setVariantIndex(Math.floor(Math.random() * 3));
    setLocale(detectLocale());
  }, []);

  if (variantIndex === null) {
    return (
      <div className="min-h-screen bg-[#013036] flex items-center justify-center">
        <div className="animate-spin h-8 w-8 border-4 border-[#F9AF17] border-t-transparent rounded-full" />
      </div>
    );
  }

  const t = translations[locale];
  const content = t.variants[variantIndex];
  const style = variantStyles[variantIndex];

  const navLinks = [
    { href: `/${locale}`, label: t.nav.home, icon: Home },
    { href: `/${locale}/menu`, label: t.nav.menu, icon: UtensilsCrossed },
    { href: `/${locale}/contact`, label: t.nav.contact, icon: Phone },
    { href: `/${locale}/concept`, label: t.nav.findUs, icon: MapPin },
  ];

  return (
    <div className="min-h-screen bg-[#013036] flex items-center justify-center p-4 sm:p-6 overflow-hidden relative">

      {/* ── Full-page background image (very subtle) ── */}
      <div className="absolute inset-0 z-0">
        <Image
          src={style.image}
          alt=""
          fill
          className="object-cover blur-2xl scale-110"
          priority
        />
        {/* Heavy dark overlay to keep it very subtle */}
        <div className="absolute inset-0 bg-[#013036]/85" />
        {/* Extra gradient fade at edges */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#013036] via-transparent to-[#013036]" />
      </div>

      {/* Decorative orbs */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div 
          className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full opacity-[0.06] blur-3xl"
          style={{ backgroundColor: style.accentColor }}
        />
        <div 
          className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full opacity-[0.04] blur-3xl"
          style={{ backgroundColor: style.accentColor }}
        />
      </div>

      <div className="max-w-5xl w-full mx-auto relative z-10">
        <div className="flex flex-col lg:flex-row items-center gap-8 lg:gap-16">

          {/* ── Image side ── */}
          <div className="w-full lg:w-1/2 flex justify-center">
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 lg:w-[400px] lg:h-[400px]">
              
              {/* Soft glow behind image */}
              <div 
                className="absolute inset-4 rounded-3xl blur-[60px] opacity-30"
                style={{ backgroundColor: style.accentColor }}
              />

              {/* Image container with rounded corners */}
              <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl">
                <Image
                  src={style.image}
                  alt="The Happy Salad"
                  fill
                  className="object-cover"
                  priority
                />

                {/* ── Blending overlays ON the image ── */}

                {/* Color tint overlay — ties image to page palette */}
                <div className="absolute inset-0 bg-[#013036]/25 mix-blend-multiply" />

                {/* Vignette — darkens edges, keeps center bright */}
                <div className="absolute inset-0" style={{
                  background: 'radial-gradient(ellipse at center, transparent 40%, rgba(1,48,54,0.6) 100%)'
                }} />

                {/* Bottom fade — blends image bottom into background */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#013036] via-transparent to-transparent opacity-80" />

                {/* Top fade — subtle */}
                <div className="absolute inset-0 bg-gradient-to-b from-[#013036]/40 via-transparent to-transparent" />

                {/* Side fades */}
                <div className="absolute inset-0 bg-gradient-to-r from-[#013036]/30 via-transparent to-[#013036]/30" />

                {/* Subtle accent color wash */}
                <div 
                  className="absolute inset-0 opacity-[0.08] mix-blend-soft-light"
                  style={{ backgroundColor: style.accentColor }}
                />
              </div>

              {/* Decorative ring around image */}
              <div 
                className="absolute -inset-[2px] rounded-3xl pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, ${style.accentColor}30, transparent 50%, ${style.accentColor}15)`,
                }}
              />

              {/* 404 badge */}
              <div 
                className="absolute -top-3 -right-3 sm:-top-4 sm:-right-4 w-18 h-18 sm:w-22 sm:h-22 rounded-full flex items-center justify-center shadow-xl border-4 border-[#013036]"
                style={{ 
                  backgroundColor: style.accentColor,
                  width: '5rem',
                  height: '5rem',
                }}
              >
                <span className="text-[#013036] font-black text-2xl">404</span>
              </div>
            </div>
          </div>

          {/* ── Content side ── */}
          <div className="w-full lg:w-1/2 text-center lg:text-left">
            <h1 
              className="text-3xl sm:text-4xl lg:text-5xl font-black leading-tight mb-4"
              style={{ color: style.accentColor }}
            >
              {content.headline}
            </h1>

            <p className="text-white/70 text-base sm:text-lg mb-3 max-w-md mx-auto lg:mx-0">
              {content.subtitle}
            </p>

            <p className="text-white/50 text-sm sm:text-base mb-8">
              {content.funLine}
            </p>

            {/* Navigation links */}
            <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto lg:mx-0">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-center gap-3 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/[0.15] transition-all duration-300"
                  >
                    <div 
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all duration-300 group-hover:scale-105"
                      style={{ backgroundColor: `${style.accentColor}18` }}
                    >
                      <Icon 
                        className="w-4 h-4 transition-colors duration-300" 
                        style={{ color: style.accentColor }} 
                      />
                    </div>
                    <span className="text-white/70 text-sm font-medium group-hover:text-white transition-colors">
                      {link.label}
                    </span>
                  </Link>
                );
              })}
            </div>

            {/* Go back */}
            <button
              onClick={() => window.history.back()}
              className="mt-6 inline-flex items-center gap-2 text-white/30 hover:text-white/60 text-sm transition-colors duration-300 mx-auto lg:mx-0"
            >
              <ArrowLeft className="w-4 h-4" />
              {t.goBack}
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-16 text-center">
          <p className="text-white/15 text-xs">
            © {new Date().getFullYear()} The Happy Salad · {t.footer}
          </p>
        </div>
      </div>
    </div>
  );
}
