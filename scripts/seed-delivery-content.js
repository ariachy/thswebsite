/**
 * Seed Delivery Content to ContentBlocks
 * 
 * Run with: node scripts/seed-delivery-content.js
 * 
 * This adds the default delivery section content to the ContentBlock table.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const deliveryContent = [
  {
    page: 'home',
    section: 'delivery',
    field: 'rotatingText',
    locale: 'en',
    value: '• FRESH DAILY • ORDER NOW • HAPPY SALAD • DELIVERED FAST',
  },
  {
    page: 'home',
    section: 'delivery',
    field: 'image',
    locale: 'en',
    value: '/images/homepage/delivery/bowls.webp',
  },
];

async function main() {
  console.log('🌱 Seeding delivery content...\n');

  for (const content of deliveryContent) {
    const existing = await prisma.contentBlock.findUnique({
      where: {
        page_section_field_locale: {
          page: content.page,
          section: content.section,
          field: content.field,
          locale: content.locale,
        },
      },
    });

    if (existing) {
      console.log(`⏭️  Skipping ${content.field} (already exists)`);
    } else {
      await prisma.contentBlock.create({
        data: content,
      });
      console.log(`✅ Created ${content.field}: ${content.value.substring(0, 50)}...`);
    }
  }

  console.log('\n✨ Done!');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
