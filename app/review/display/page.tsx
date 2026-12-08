// ============================================
// FILE: app/review/display/page.tsx
// iPad kiosk display page
// thehappysalad.com/review/display
// ============================================

import DisplayPageClient from './DisplayPageClient';
import prisma from '@/lib/db';

export const revalidate = 60;

export const metadata = {
  title: 'Leave a Review',
  robots: 'noindex',
};

export default async function DisplayPage() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? '';
  const reviewUrl = siteUrl ? `${siteUrl}/review` : '/review';

  // Fetch NFC visibility setting — defaults to true if not set
  let showNfc = true;
  try {
    const setting = await prisma.setting.findUnique({ where: { key: 'nfc_enabled' } });
    if (setting) {
      showNfc = setting.value !== 'false';
    }
  } catch {
    // DB unavailable — keep default
  }

  return <DisplayPageClient reviewUrl={reviewUrl} showNfc={showNfc} />;
}
