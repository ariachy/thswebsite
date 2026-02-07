const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function dump() {
  const settings = await prisma.setting.findMany();
  const features = await prisma.feature.findMany({ where: { active: true }, orderBy: { order: 'asc' } });
  const blocks = await prisma.contentBlock.findMany();

  // FAQ model name varies - try both
  let faqs = [];
  try {
    if (prisma.fAQ) faqs = await prisma.fAQ.findMany({ where: { active: true }, orderBy: { order: 'asc' } });
    else if (prisma.faq) faqs = await prisma.faq.findMany({ where: { active: true }, orderBy: { order: 'asc' } });
  } catch(e) {
    console.log('FAQ fetch skipped:', e.message);
  }

  console.log('=== SETTINGS ===');
  console.log(JSON.stringify(settings, null, 2));
  console.log('\n=== FEATURES ===');
  console.log(JSON.stringify(features, null, 2));
  console.log('\n=== FAQS ===');
  console.log(JSON.stringify(faqs, null, 2));
  console.log('\n=== CONTENT BLOCKS ===');
  console.log(JSON.stringify(blocks, null, 2));

  await prisma.$disconnect();
}
dump().catch(console.error);