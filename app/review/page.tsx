// ============================================
// FILE: app/review/page.tsx
// Customer mobile review page
// thehappysalad.com/review
// ============================================

import ReviewPageClient from './ReviewPageClient';
import prisma from '@/lib/db';

export const revalidate = 60;

// Metadata is generated dynamically so it uses the real business name from DB
export async function generateMetadata() {
  const nameSetting = await prisma.setting.findUnique({ where: { key: 'business_name' } }).catch(() => null);
  const businessName = nameSetting?.value || 'The Happy Salad';
  return {
    title: `Leave a Review — ${businessName}`,
    description: `Share your experience at ${businessName}.`,
    robots: 'noindex',
  };
}

async function getData() {
  try {
    const [platforms, settingRows] = await Promise.all([
      prisma.reviewPlatform.findMany({
        where: { active: true },
        orderBy: { order: 'asc' },
      }),
      prisma.setting.findMany({
        where: {
          key: {
            in: [
              'reviews_shuffle_1',
              'reviews_shuffle_2',
              'reviews_shuffle_3',
              'business_name',
              'business_address',
            ],
          },
        },
      }),
    ]);

    const settingsMap = Object.fromEntries(settingRows.map((r) => [r.key, r.value]));

    const shuffleMessages = ['reviews_shuffle_1', 'reviews_shuffle_2', 'reviews_shuffle_3']
      .map((k) => settingsMap[k])
      .filter(Boolean) as string[];

    // Build a short location label from business_address, e.g. "Lisboa"
    // Falls back gracefully if the setting isn't set
    const businessName = settingsMap['business_name'] || 'The Happy Salad';
    const rawAddress = settingsMap['business_address'] || '';
    // Extract city from address — last meaningful segment after the last comma
    const addressParts = rawAddress.split(',').map((p: string) => p.trim()).filter(Boolean);
    const city = addressParts.length > 1 ? addressParts[addressParts.length - 1].replace(/^\d+\s*/, '').trim() : '';

    return { platforms, shuffleMessages, businessName, city };
  } catch {
    return { platforms: [], shuffleMessages: [], businessName: 'The Happy Salad', city: '' };
  }
}

export default async function ReviewPage() {
  const { platforms, shuffleMessages, businessName, city } = await getData();
  return (
    <ReviewPageClient
      initialPlatforms={platforms}
      shuffleMessages={shuffleMessages}
      businessName={businessName}
      city={city}
    />
  );
}
