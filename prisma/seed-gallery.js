/**
 * Seed Gallery with correct image URLs
 * Run: node prisma/seed-gallery.js
 * 
 * These are the ACTUAL working image paths from the frontend.
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const galleryImages = [
  // === Salads Gallery (from ConceptTeaser) ===
  { section: 'salads', image: '/images/index/salads/1.jpg', caption: 'Fresh Salad', order: 1, active: true },
  { section: 'salads', image: '/images/index/salads/2.jpg', caption: 'Healthy Bowl', order: 2, active: true },
  { section: 'salads', image: '/images/index/salads/3.jpg', caption: 'Delicious Meal', order: 3, active: true },
  { section: 'salads', image: '/images/index/salads/4.jpg', caption: 'Wrap', order: 4, active: true },

  // === Menu Salads (from FeaturedItems fallback) ===
  { section: 'menu-salads', image: '/images/Menu/Salads/KALIUS-CAESAR.webp', caption: 'Kalius Caesar', order: 1, active: true },
  { section: 'menu-salads', image: '/images/Menu/Salads/Portobowlo.webp', caption: 'Portobowlo', order: 2, active: true },
  { section: 'menu-salads', image: '/images/Menu/Salads/POKE-MON.webp', caption: 'Poke-Mon', order: 3, active: true },
  { section: 'menu-salads', image: '/images/Menu/Salads/A-LA-MEXICANA.webp', caption: 'A La Mexicana', order: 4, active: true },

  // === Hero ===
  { section: 'hero', image: '/images/hero/homepage/banner-bg.webp', caption: 'Homepage Hero', order: 1, active: true },

  // === Delivery ===
  { section: 'delivery', image: '/images/bowls.webp', caption: 'Fresh Bowls', order: 1, active: true },
];

async function main() {
  console.log('🌱 Seeding gallery with correct image URLs...\n');

  const existingCount = await prisma.galleryImage.count();

  if (existingCount > 0) {
    console.log(`  ⏭️  Skipped: ${existingCount} gallery images already exist`);
    console.log('  💡 To reset, delete existing images first');
    return;
  }

  for (const img of galleryImages) {
    await prisma.galleryImage.create({ data: img });
    console.log(`  ✅ Created: ${img.section} - ${img.caption}`);
  }

  console.log('\n✨ Done! Gallery seeded with correct image paths.');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
