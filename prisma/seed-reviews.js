// ============================================
// FILE: prisma/seed-reviews.js
// Seeds Google Maps as the first review platform
// Run: node prisma/seed-reviews.js
// ============================================

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding review platforms...');

  // Seed Google Maps
  const existing = await prisma.reviewPlatform.findFirst({
    where: { name: 'Google' },
  });

  if (!existing) {
    await prisma.reviewPlatform.create({
      data: {
        name: 'Google',
        url: 'https://g.page/r/CbI_xJkRwCusEAE/review',
        icon: 'G',
        color: '#4285F4',
        active: true,
        order: 0,
        description_en: 'Help others discover us on Google',
        description_pt: 'Ajude outros a descobrir-nos no Google',
        description_fr: 'Aidez les autres à nous découvrir sur Google',
        description_it: 'Aiuta gli altri a scoprirci su Google',
      },
    });
    console.log('✅ Created Google review platform');
  } else {
    console.log('ℹ️  Google platform already exists, skipping');
  }

  // Seed default shuffle messages in Settings
  const shuffleDefaults = [
    { key: 'reviews_shuffle_1', value: 'More ways to review coming soon 🌿' },
    { key: 'reviews_shuffle_2', value: 'Your kind words help us grow 🌱' },
    { key: 'reviews_shuffle_3', value: "We're always working to do better ✨" },
  ];

  for (const item of shuffleDefaults) {
    await prisma.setting.upsert({
      where: { key: item.key },
      update: {},
      create: { key: item.key, value: item.value },
    });
  }
  console.log('✅ Seeded shuffle messages');

  console.log('Done!');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
