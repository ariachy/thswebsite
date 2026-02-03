// ============================================
// Seed default page content
// Run: node scripts/seed-pages.js
// ============================================

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('Seeding page sections...\n');

  // ============================================
  // PAGE SECTIONS (single-instance content)
  // ============================================

  const sections = [
    // HOMEPAGE
    {
      page: 'homepage',
      section: 'tagline',
      title_en: 'Happiness, positivity and health for everyone',
      title_pt: 'Felicidade, positividade e saúde para todos',
    },
    {
      page: 'homepage',
      section: 'concept_teaser',
      badge_en: 'Our Philosophy',
      badge_pt: 'Nossa Filosofia',
      image1: '/images/home/concept-1.jpg',
      image2: '/images/home/concept-2.jpg',
      image3: '/images/home/concept-3.jpg',
      image4: '/images/home/concept-4.jpg',
    },
    {
      page: 'homepage',
      section: 'delivery',
      image1: '/images/home/happy-bowl.png',
    },

    // CONCEPT PAGE
    {
      page: 'concept',
      section: 'hero',
      backgroundImage: '/images/hero/hero-1.jpg',
      badge_en: 'Our Story',
      badge_pt: 'Nossa História',
      title_en: 'More Than Just Salads',
      title_pt: 'Mais do que Saladas',
      subtitle_en: 'A journey of health, happiness and flavor',
      subtitle_pt: 'Uma jornada de saúde, felicidade e sabor',
    },
    {
      page: 'concept',
      section: 'story',
      title_en: 'Our Story',
      title_pt: 'Nossa História',
      content_en: 'At The Happy Salad, we believe that eating healthy should be a joyful experience. Founded in Lisbon, our mission is to bring happiness through nutritious, delicious food that makes you feel good inside and out.\n\nWe source the freshest ingredients from local producers and craft every bowl with love and care. Our team is passionate about creating meals that are not only good for you but also incredibly satisfying.\n\nWhether you\'re grabbing a quick lunch or planning a corporate event, we\'re here to make your day a little brighter — one salad at a time.',
      content_pt: 'Na The Happy Salad, acreditamos que comer saudável deve ser uma experiência alegre. Fundada em Lisboa, a nossa missão é trazer felicidade através de comida nutritiva e deliciosa que faz sentir-se bem por dentro e por fora.',
      image1: '/images/concept/story-1.jpg',
      image2: '/images/concept/story-2.jpg',
      image3: '/images/concept/story-3.jpg',
      image4: '/images/concept/story-4.jpg',
    },
    {
      page: 'concept',
      section: 'values_header',
      title_en: 'Our Values',
      title_pt: 'Nossos Valores',
      subtitle_en: 'The principles that guide everything we do',
      subtitle_pt: 'Os princípios que guiam tudo o que fazemos',
    },

    // CONTACT PAGE
    {
      page: 'contact',
      section: 'hero',
      title_en: 'Get in Touch',
      title_pt: 'Entre em Contacto',
      subtitle_en: 'We\'d love to hear from you',
      subtitle_pt: 'Adoramos ouvir a sua opinião',
    },

    // CATERING PAGE
    {
      page: 'catering',
      section: 'hero',
      backgroundImage: '/images/catering/hero.jpg',
      badge_en: 'Catering',
      badge_pt: 'Catering',
      title_en: 'Healthy Catering for Your Events',
      title_pt: 'Catering Saudável para os Seus Eventos',
      subtitle_en: 'Fresh, delicious food for groups of any size',
      subtitle_pt: 'Comida fresca e deliciosa para grupos de qualquer tamanho',
    },
    {
      page: 'catering',
      section: 'description',
      title_en: 'Perfect for Every Occasion',
      title_pt: 'Perfeito para Todas as Ocasiões',
      content_en: 'From corporate lunches to private events, we bring the same quality and freshness you love from our restaurant directly to your event. Our catering menu is fully customizable to meet your dietary needs and preferences.',
      content_pt: 'De almoços corporativos a eventos privados, trazemos a mesma qualidade e frescura que adora do nosso restaurante diretamente para o seu evento.',
      image1: '/images/catering/preview.jpg',
      extra1_en: 'Customize Your Menu',
      extra1_pt: 'Personalize o Seu Menu',
      extra2_en: 'Starting from €15 per person',
      extra2_pt: 'A partir de €15 por pessoa',
    },
  ];

  for (const s of sections) {
    await prisma.pageSection.upsert({
      where: { page_section: { page: s.page, section: s.section } },
      update: s,
      create: { ...s, active: true },
    });
    console.log(`  ✓ ${s.page}/${s.section}`);
  }

  // ============================================
  // FEATURE CARDS
  // ============================================

  console.log('\nSeeding feature cards...\n');

  const featureCards = [
    // WHY US
    { section: 'why_us', icon: '🥗', order: 0, title_en: 'Fresh Ingredients', title_pt: 'Ingredientes Frescos', description_en: 'Locally sourced, premium quality ingredients every day', description_pt: 'Ingredientes de qualidade premium, de origem local, todos os dias' },
    { section: 'why_us', icon: '💚', order: 1, title_en: 'Healthy & Delicious', title_pt: 'Saudável e Delicioso', description_en: 'Nutritious meals that never compromise on taste', description_pt: 'Refeições nutritivas que nunca comprometem o sabor' },
    { section: 'why_us', icon: '⚡', order: 2, title_en: 'Fast Delivery', title_pt: 'Entrega Rápida', description_en: 'From our kitchen to your door in under 30 minutes', description_pt: 'Da nossa cozinha à sua porta em menos de 30 minutos' },
    { section: 'why_us', icon: '🌍', order: 3, title_en: 'Eco-Friendly', title_pt: 'Ecológico', description_en: 'Sustainable packaging and carbon-conscious operations', description_pt: 'Embalagens sustentáveis e operações conscientes de carbono' },

    // CONCEPT VALUES
    { section: 'concept_values', icon: '🌱', order: 0, title_en: 'Sustainability', title_pt: 'Sustentabilidade', description_en: 'We minimize waste and choose eco-friendly packaging', description_pt: 'Minimizamos o desperdício e escolhemos embalagens ecológicas' },
    { section: 'concept_values', icon: '❤️', order: 1, title_en: 'Community', title_pt: 'Comunidade', description_en: 'Supporting local producers and giving back to Lisbon', description_pt: 'Apoiar produtores locais e retribuir a Lisboa' },
    { section: 'concept_values', icon: '✨', order: 2, title_en: 'Quality', title_pt: 'Qualidade', description_en: 'Only the freshest, highest quality ingredients make it into our kitchen', description_pt: 'Apenas os ingredientes mais frescos e de mais alta qualidade entram na nossa cozinha' },
    { section: 'concept_values', icon: '😊', order: 3, title_en: 'Happiness', title_pt: 'Felicidade', description_en: 'Food that makes you smile — that\'s our promise', description_pt: 'Comida que faz sorrir — essa é a nossa promessa' },

    // CATERING FEATURES
    { section: 'catering_features', icon: 'Utensils', order: 0, title_en: 'Custom Menus', title_pt: 'Menus Personalizados', description_en: 'Tailored to your event, dietary needs and preferences', description_pt: 'Adaptados ao seu evento, necessidades e preferências alimentares' },
    { section: 'catering_features', icon: 'Users', order: 1, title_en: 'Any Group Size', title_pt: 'Qualquer Tamanho', description_en: 'From intimate gatherings to large corporate events', description_pt: 'De reuniões íntimas a grandes eventos corporativos' },
    { section: 'catering_features', icon: 'Truck', order: 2, title_en: 'Full Service', title_pt: 'Serviço Completo', description_en: 'Delivery, setup, and cleanup — we handle everything', description_pt: 'Entrega, montagem e limpeza — tratamos de tudo' },
  ];

  // Clear existing feature cards and reseed
  await prisma.featureCard.deleteMany({});
  for (const card of featureCards) {
    await prisma.featureCard.create({ data: { ...card, active: true } });
    console.log(`  ✓ ${card.section}: ${card.title_en}`);
  }

  // ============================================
  // DEFAULT TRACKING SCRIPTS
  // ============================================

  console.log('\nSeeding tracking scripts...\n');

  const scripts = [
    { name: 'gtm', label: 'Google Tag Manager' },
    { name: 'ga4', label: 'Google Analytics 4' },
    { name: 'meta_pixel', label: 'Meta Pixel' },
    { name: 'custom_head', label: 'Custom Head Scripts' },
    { name: 'custom_body', label: 'Custom Body Scripts' },
  ];

  for (const s of scripts) {
    await prisma.trackingScript.upsert({
      where: { name: s.name },
      update: {},
      create: { ...s, code: '', enabled: false },
    });
    console.log(`  ✓ ${s.label}`);
  }

  // ============================================
  // DEFAULT SETTINGS (business info)
  // ============================================

  console.log('\nSeeding default settings...\n');

  const settings = [
    { key: 'business_name', value: 'The Happy Salad' },
    { key: 'business_address', value: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa' },
    { key: 'business_email', value: 'info@thehappysalad.com' },
    { key: 'business_phone', value: '' },
    { key: 'business_hours', value: '12:00 - 22:00' },
    { key: 'google_maps_url', value: 'https://maps.google.com/?q=R.+São+Sebastião+da+Pedreira+51+C,+1050-208+Lisboa' },
    { key: 'google_maps_embed', value: '' },
    { key: 'ubereats_url', value: '' },
    { key: 'ubereats_rating', value: '4.8' },
    { key: 'instagram_url', value: '' },
    { key: 'facebook_url', value: '' },
    { key: 'show_prices', value: 'true' },
    { key: 'price_format', value: '€{price}' },
    { key: 'show_new_badges', value: 'true' },
    { key: 'show_discounted_prices', value: 'true' },
    { key: 'enable_ordering', value: 'false' },
    { key: 'order_url', value: '' },
    { key: 'languages_enabled', value: 'en,pt' },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: {},
      create: s,
    });
    console.log(`  ✓ ${s.key}`);
  }

  console.log('\n✅ Seeding complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
