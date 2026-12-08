import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import { headers } from 'next/headers';
import '@/styles/globals.css';
import { Providers } from './providers';

// Font configuration - Roboto as fallback for Avenir
const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-roboto',
  display: 'swap',
});

// Languages the public site is served in
const SUPPORTED_LANGS = ['en', 'pt', 'fr', 'it'];

// Default metadata
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com'),
  title: {
    default: 'The Happy Salad | Lifestyle Food Lisbon',
    template: '%s | The Happy Salad',
  },
  description: 'Fresh salads, wraps & lifestyle food in Lisbon. Order for dine-in, takeaway or delivery via Uber Eats & Glovo. Crave it, Love it, Guilt-free!',
  keywords: ['salad', 'lisbon', 'lifestyle food', 'wraps', 'bowls', 'delivery', 'takeaway', 'vegan'],
  authors: [{ name: 'The Happy Salad' }],
  creator: 'The Happy Salad',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'The Happy Salad',
    title: 'The Happy Salad | Lifestyle Food Lisbon',
    description: 'Fresh salads, wraps & lifestyle food in Lisbon. Order for dine-in, takeaway or delivery.',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'The Happy Salad - Lifestyle Food in Lisbon',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Happy Salad | Lifestyle Food Lisbon',
    description: 'Fresh salads, wraps & lifestyle food in Lisbon. Order for dine-in, takeaway or delivery.',
    images: ['/images/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-touch-icon.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // next-intl's middleware sets this header on localized routes (/pt, /fr, ...).
  // Admin and other non-localized routes have no header and stay English.
  const headerLocale = headers().get('x-next-intl-locale') || '';
  const lang = SUPPORTED_LANGS.includes(headerLocale) ? headerLocale : 'en';

  return (
    <html lang={lang} className={roboto.variable}>
      <head>
        {/* Geo tags for local SEO */}
        <meta name="geo.region" content="PT-11" />
        <meta name="geo.placename" content="Lisboa" />
        <meta name="geo.position" content="38.7303;-9.1497" />
        <meta name="ICBM" content="38.7303, -9.1497" />
      </head>
      <body className="min-h-screen flex flex-col">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
