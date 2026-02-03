/**
 * Seed Settings Table with correct URLs
 * Run: node prisma/seed-settings.js
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const settings = [
  // === General ===
  { key: 'businessName', value: 'The Happy Salad' },
  { key: 'tagline', value: 'Crave it, Love it, Guilt-free' },
  { key: 'email', value: 'info@thehappysalad.com' },
  { key: 'phone', value: '' },
  { key: 'address', value: 'R. São Sebastião da Pedreira 51 C' },
  { key: 'city', value: 'Lisboa' },
  { key: 'postalCode', value: '1050-208' },
  { key: 'country', value: 'Portugal' },
  
  // === Hours ===
  { key: 'openingTime', value: '12:00' },
  { key: 'closingTime', value: '22:00' },
  { key: 'openDays', value: 'Mon-Sun' },
  
  // === Social Media (correct working URLs) ===
  { key: 'instagramUrl', value: 'https://www.instagram.com/thehappysalad.pt/' },
  { key: 'facebookUrl', value: 'https://www.facebook.com/thehappysalad.pt' },
  { key: 'twitterUrl', value: '' },
  { key: 'linkedinUrl', value: '' },
  
  // === Ordering (correct working URLs) ===
  { key: 'orderingEnabled', value: 'true' },
  { key: 'uberEatsUrl', value: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw' },
  { key: 'glovoUrl', value: '' },
  { key: 'orderingUrl', value: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw' },
  
  // === Google Maps ===
  { key: 'googleMapsUrl', value: 'https://goo.gl/maps/dWWxBivaEnkbBoEe8' },
  { key: 'googleMapsEmbed', value: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3112.7838851776307!2d-9.150853!3d38.7323088!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0xd1933980f6d3c31%3A0x5f6f4e8f6f6f6f6f!2sR.%20S%C3%A3o%20Sebasti%C3%A3o%20da%20Pedreira%2051%20C%2C%201050-208%20Lisboa!5e0!3m2!1sen!2spt!4v1640000000000!5m2!1sen!2spt' },
  
  // === Display ===
  { key: 'showPrices', value: 'true' },
  { key: 'priceFormat', value: '€{price}' },
  { key: 'currency', value: 'EUR' },
  { key: 'currencySymbol', value: '€' },
  { key: 'showNewBadges', value: 'true' },
  { key: 'showDiscountedPrices', value: 'true' },
  
  // === Languages ===
  { key: 'enabledLanguages', value: 'en,pt,fr,it' },
  { key: 'defaultLanguage', value: 'en' },
];

async function main() {
  console.log('🌱 Seeding settings...\n');

  let created = 0;
  let skipped = 0;

  for (const setting of settings) {
    const existing = await prisma.setting.findUnique({
      where: { key: setting.key },
    });

    if (existing) {
      skipped++;
      console.log(`  ⏭️  Skipped: ${setting.key} (already exists)`);
    } else {
      await prisma.setting.create({ data: setting });
      created++;
      console.log(`  ✅ Created: ${setting.key}`);
    }
  }

  console.log(`\n✨ Done! Created: ${created}, Skipped: ${skipped}`);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
