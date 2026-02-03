/**
 * Seed FeatureCard Table (Why Us Section)
 * Run: node prisma/seed-features.js
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const features = [
  {
    section: 'whyus',
    icon: '🥗',
    order: 1,
    active: true,
    title_en: 'Fresh Daily',
    title_pt: 'Fresco Diariamente',
    title_fr: 'Frais Chaque Jour',
    title_it: 'Fresco Ogni Giorno',
    description_en: 'Ingredients prepared fresh every morning for maximum flavor and nutrition',
    description_pt: 'Ingredientes preparados frescos todas as manhãs para máximo sabor e nutrição',
    description_fr: 'Ingrédients préparés frais chaque matin pour un maximum de saveur et de nutrition',
    description_it: 'Ingredienti preparati freschi ogni mattina per il massimo sapore e nutrimento',
  },
  {
    section: 'whyus',
    icon: '⚡',
    order: 2,
    active: true,
    title_en: 'Fast Delivery',
    title_pt: 'Entrega Rápida',
    title_fr: 'Livraison Rapide',
    title_it: 'Consegna Veloce',
    description_en: 'From our kitchen to your door, we prioritize speed without sacrificing quality',
    description_pt: 'Da nossa cozinha até sua porta, priorizamos velocidade sem sacrificar qualidade',
    description_fr: 'De notre cuisine à votre porte, nous privilégions la rapidité sans sacrifier la qualité',
    description_it: 'Dalla nostra cucina alla tua porta, diamo priorità alla velocità senza sacrificare la qualità',
  },
  {
    section: 'whyus',
    icon: '🌱',
    order: 3,
    active: true,
    title_en: 'No Guilt',
    title_pt: 'Sem Culpa',
    title_fr: 'Sans Culpabilité',
    title_it: 'Senza Sensi di Colpa',
    description_en: 'Satisfying meals that make you feel good, no compromise needed',
    description_pt: 'Refeições satisfatórias que fazem você se sentir bem, sem compromissos',
    description_fr: 'Des repas satisfaisants qui vous font du bien, sans compromis',
    description_it: 'Pasti soddisfacenti che ti fanno sentire bene, senza compromessi',
  },
  {
    section: 'whyus',
    icon: '❤️',
    order: 4,
    active: true,
    title_en: 'Made with Love',
    title_pt: 'Feito com Amor',
    title_fr: 'Fait avec Amour',
    title_it: 'Fatto con Amore',
    description_en: 'Every bowl is crafted with care by our passionate team',
    description_pt: 'Cada tigela é preparada com carinho por nossa equipe apaixonada',
    description_fr: 'Chaque bol est préparé avec soin par notre équipe passionnée',
    description_it: 'Ogni ciotola è preparata con cura dal nostro team appassionato',
  },
];

async function main() {
  console.log('🌱 Seeding FeatureCard (Why Us section)...\n');

  const existingCount = await prisma.featureCard.count({
    where: { section: 'whyus' },
  });

  if (existingCount > 0) {
    console.log(`  ⏭️  Skipped: ${existingCount} "whyus" features already exist`);
    return;
  }

  for (const feature of features) {
    await prisma.featureCard.create({ data: feature });
    console.log(`  ✅ Created: ${feature.title_en}`);
  }

  console.log('\n✨ Done! Created 4 "Why Us" features.');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
