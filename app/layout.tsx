import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import '@/styles/globals.css';
import { Providers } from './providers';

// Font configuration - Roboto as fallback for Avenir
const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-roboto',
  display: 'swap',
});

// Default metadata
export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com'),
  title: {
    default: 'The Happy Salad | Healthy Food in Lisbon',
    template: '%s | The Happy Salad',
  },
  description: 'Fresh, delicious salads and wraps delivered across Lisbon. Order online for dine-in, takeaway, or delivery via Uber Eats & Glovo.',
  keywords: ['salad', 'lisbon', 'healthy food', 'wraps', 'bowls', 'delivery', 'takeaway', 'vegan'],
  authors: [{ name: 'The Happy Salad' }],
  creator: 'The Happy Salad',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://thehappysalad.com',
    siteName: 'The Happy Salad',
    title: 'The Happy Salad | Healthy Food in Lisbon',
    description: 'Fresh, delicious salads and wraps delivered across Lisbon.',
    images: [
      {
        url: '/images/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'The Happy Salad',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'The Happy Salad | Healthy Food in Lisbon',
    description: 'Fresh, delicious salads and wraps delivered across Lisbon.',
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
  return (
    <html lang="en" className={roboto.variable}>
      <head>
        {/* Preconnect to external resources */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        
        {/* Geo tags for local SEO */}
        <meta name="geo.region" content="PT-11" />
        <meta name="geo.placename" content="Lisboa" />
        <meta name="geo.position" content="38.7267;-9.1403" />
        <meta name="ICBM" content="38.7267, -9.1403" />
      </head>
      <body className="min-h-screen flex flex-col">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
