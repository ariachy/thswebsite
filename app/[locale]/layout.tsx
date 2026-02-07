import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { locales } from '@/i18n/config';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CookieConsent from '@/components/shared/CookieConsent';
import TrackingScripts from '@/components/shared/TrackingScripts';
import { getLayoutData } from '@/lib/data';

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: { locale: string } }) {
  const t = await getTranslations({ locale: params.locale, namespace: 'common' });
  
  return {
    title: {
      default: 'The Happy Salad | Fresh, Healthy, Delicious',
      template: '%s | The Happy Salad',
    },
    description: 'Fresh salads and healthy meals delivered to your door in Lisbon. Crave it, Love it, Guilt-free.',
    keywords: ['salad', 'healthy food', 'lisbon', 'delivery', 'fresh', 'uber eats'],
    openGraph: {
      title: 'The Happy Salad',
      description: 'Fresh salads and healthy meals delivered to your door in Lisbon.',
      url: 'https://thehappysalad.com',
      siteName: 'The Happy Salad',
      locale: params.locale,
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: 'The Happy Salad',
      description: 'Fresh salads and healthy meals delivered to your door in Lisbon.',
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({
  children,
  params: { locale },
}: {
  children: React.ReactNode;
  params: { locale: string };
}) {
  if (!locales.includes(locale as any)) {
    notFound();
  }

  const [messages, layoutData] = await Promise.all([
    getMessages(),
    getLayoutData(),
  ]);

  return (
    <NextIntlClientProvider messages={messages}>
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 pt-16 md:pt-20">{children}</main>
        <Footer
          initialSettings={layoutData.settings}
          initialHours={layoutData.hoursData}
        />
      </div>
      <CookieConsent />
      <TrackingScripts />
    </NextIntlClientProvider>
  );
}
