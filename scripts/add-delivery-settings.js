// scripts/add-delivery-settings.js
// Run with: node scripts/add-delivery-settings.js

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const deliverySettings = [
  {
    key: 'deliveryRotatingText',
    value: '• FRESH DAILY • ORDER NOW • HAPPY SALAD • DELIVERED FAST',
  },
  {
    key: 'deliveryImage',
    value: '/images/homepage/delivery/bowls.webp',
  },
];

async function seed() {
  console.log('🚚 Adding delivery settings...\n');

  for (const setting of deliverySettings) {
    const existing = await prisma.setting.findUnique({
      where: { key: setting.key },
    });

    if (existing) {
      console.log(`⏭️  ${setting.key} already exists, skipping`);
    } else {
      await prisma.setting.create({ data: setting });
      console.log(`✅ Added: ${setting.key}`);
    }
  }

  console.log('\n🎉 Done!');
}

seed()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
