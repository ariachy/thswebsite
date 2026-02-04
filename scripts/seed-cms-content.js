/**
 * Seed script for TaglineBar, CTA sections, and Concept page content
 * Run with: node scripts/seed-cms-content.js
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function seedContentBlocks() {
  console.log('🌱 Seeding CMS content...\n');

  // ============================================
  // 1. TAGLINE BAR (Homepage)
  // ============================================
  console.log('📝 Seeding Tagline...');
  
  const taglineContent = [
    { page: 'home', section: 'tagline', field: 'text', locale: 'en', value: 'Happiness, *positivity* & awesomeness in our *exotic options*!' },
    { page: 'home', section: 'tagline', field: 'text', locale: 'pt', value: 'Felicidade, *positividade* e incrível nas nossas *opções exóticas*!' },
    { page: 'home', section: 'tagline', field: 'text', locale: 'fr', value: 'Bonheur, *positivité* et excellence dans nos *options exotiques*!' },
    { page: 'home', section: 'tagline', field: 'text', locale: 'it', value: 'Felicità, *positività* e meraviglia nelle nostre *opzioni esotiche*!' },
  ];

  for (const block of taglineContent) {
    await prisma.contentBlock.upsert({
      where: {
        page_section_field_locale: {
          page: block.page,
          section: block.section,
          field: block.field,
          locale: block.locale,
        },
      },
      update: { value: block.value },
      create: block,
    });
  }
  console.log('  ✅ Tagline seeded');

  // ============================================
  // 2. CTA SECTIONS (Per-page)
  // ============================================
  console.log('📝 Seeding CTA sections...');

  const ctaPages = ['home', 'concept', 'menu', 'catering', 'contact'];
  const ctaDefaults = {
    home: {
      title: { en: 'Ready to Taste the Difference?', pt: 'Pronto para Provar a Diferença?', fr: 'Prêt à Goûter la Différence?', it: 'Pronto ad Assaggiare la Differenza?' },
      description: { en: 'Experience fresh, flavorful, guilt-free meals delivered right to your door.', pt: 'Experimente refeições frescas e saborosas entregues à sua porta.', fr: 'Découvrez des repas frais et savoureux livrés chez vous.', it: 'Scopri pasti freschi e gustosi consegnati a casa tua.' },
      buttonText: { en: 'Order Now on Uber Eats', pt: 'Peça Agora no Uber Eats', fr: 'Commandez sur Uber Eats', it: 'Ordina su Uber Eats' },
      buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
      bgColor: 'accent',
    },
    concept: {
      title: { en: 'Ready to Taste the Difference?', pt: 'Pronto para Provar a Diferença?', fr: 'Prêt à Goûter la Différence?', it: 'Pronto ad Assaggiare la Differenza?' },
      description: { en: 'Experience fresh, flavorful, guilt-free meals delivered right to your door.', pt: 'Experimente refeições frescas e saborosas entregues à sua porta.', fr: 'Découvrez des repas frais et savoureux livrés chez vous.', it: 'Scopri pasti freschi e gustosi consegnati a casa tua.' },
      buttonText: { en: 'Order Now on Uber Eats', pt: 'Peça Agora no Uber Eats', fr: 'Commandez sur Uber Eats', it: 'Ordina su Uber Eats' },
      buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
      bgColor: 'accent',
    },
    menu: {
      title: { en: 'Found Your Perfect Meal?', pt: 'Encontrou a Refeição Perfeita?', fr: 'Trouvé Votre Repas Parfait?', it: 'Hai Trovato il Pasto Perfetto?' },
      description: { en: 'Order now and have it delivered fresh to your door in minutes.', pt: 'Peça agora e receba fresco à sua porta em minutos.', fr: 'Commandez maintenant et recevez-le frais chez vous.', it: 'Ordina ora e ricevilo fresco a casa tua.' },
      buttonText: { en: 'Order on Uber Eats', pt: 'Peça no Uber Eats', fr: 'Commander sur Uber Eats', it: 'Ordina su Uber Eats' },
      buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
      bgColor: 'primary',
    },
    catering: {
      title: { en: 'Ready to Wow Your Guests?', pt: 'Pronto para Impressionar os Convidados?', fr: 'Prêt à Impressionner Vos Invités?', it: 'Pronto a Stupire i Tuoi Ospiti?' },
      description: { en: 'Let us handle the food while you focus on what matters most.', pt: 'Deixe-nos cuidar da comida enquanto se concentra no que importa.', fr: 'Laissez-nous nous occuper de la nourriture.', it: 'Lasciaci occupare del cibo.' },
      buttonText: { en: 'Get a Quote', pt: 'Solicitar Orçamento', fr: 'Demander un Devis', it: 'Richiedi un Preventivo' },
      buttonUrl: '/catering#inquiry',
      bgColor: 'secondary',
    },
    contact: {
      title: { en: 'Prefer to Order Instead?', pt: 'Prefere Fazer um Pedido?', fr: 'Préférez Commander?', it: 'Preferisci Ordinare?' },
      description: { en: 'Skip the wait and order directly through our delivery partners.', pt: 'Pule a espera e peça diretamente.', fr: 'Évitez l\'attente et commandez directement.', it: 'Salta l\'attesa e ordina direttamente.' },
      buttonText: { en: 'Order Now', pt: 'Pedir Agora', fr: 'Commander', it: 'Ordina Ora' },
      buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
      bgColor: 'accent',
    },
  };

  for (const pageName of ctaPages) {
    const cta = ctaDefaults[pageName];
    const locales = ['en', 'pt', 'fr', 'it'];

    for (const locale of locales) {
      // Title
      await prisma.contentBlock.upsert({
        where: { page_section_field_locale: { page: pageName, section: 'cta', field: 'title', locale } },
        update: { value: cta.title[locale] },
        create: { page: pageName, section: 'cta', field: 'title', locale, value: cta.title[locale] },
      });
      // Description
      await prisma.contentBlock.upsert({
        where: { page_section_field_locale: { page: pageName, section: 'cta', field: 'description', locale } },
        update: { value: cta.description[locale] },
        create: { page: pageName, section: 'cta', field: 'description', locale, value: cta.description[locale] },
      });
      // Button text
      await prisma.contentBlock.upsert({
        where: { page_section_field_locale: { page: pageName, section: 'cta', field: 'buttonText', locale } },
        update: { value: cta.buttonText[locale] },
        create: { page: pageName, section: 'cta', field: 'buttonText', locale, value: cta.buttonText[locale] },
      });
    }

    // Non-locale fields
    await prisma.contentBlock.upsert({
      where: { page_section_field_locale: { page: pageName, section: 'cta', field: 'buttonUrl', locale: 'en' } },
      update: { value: cta.buttonUrl },
      create: { page: pageName, section: 'cta', field: 'buttonUrl', locale: 'en', value: cta.buttonUrl },
    });
    await prisma.contentBlock.upsert({
      where: { page_section_field_locale: { page: pageName, section: 'cta', field: 'bgColor', locale: 'en' } },
      update: { value: cta.bgColor },
      create: { page: pageName, section: 'cta', field: 'bgColor', locale: 'en', value: cta.bgColor },
    });

    console.log(`  ✅ CTA for "${pageName}" seeded`);
  }

  // ============================================
  // 3. CONCEPT PAGE - Story Section
  // ============================================
  console.log('📝 Seeding Concept Page - Story...');

  const storyContent = {
    title: { en: 'Our Story', pt: 'Nossa História', fr: 'Notre Histoire', it: 'La Nostra Storia' },
    paragraph1: {
      en: 'The Happy Salad was born from a simple belief: eating healthy should make you happy, not deprived. Too often, "healthy food" meant boring, tasteless meals that left you unsatisfied.',
      pt: 'O Happy Salad nasceu de uma crença simples: comer saudável deve fazer você feliz, não privado. Muitas vezes, "comida saudável" significava refeições sem graça.',
      fr: 'The Happy Salad est né d\'une croyance simple: manger sainement devrait vous rendre heureux. Trop souvent, la "nourriture saine" signifiait des repas ennuyeux.',
      it: 'The Happy Salad è nato da una semplice convinzione: mangiare sano dovrebbe renderti felice. Troppo spesso, il "cibo sano" significava pasti noiosi.',
    },
    paragraph2: {
      en: 'We set out to change that. Starting in Lisbon, we created a menu that proves fresh, nutritious food can be exciting, flavorful, and completely crave-worthy.',
      pt: 'Decidimos mudar isso. Começando em Lisboa, criamos um menu que prova que comida fresca e nutritiva pode ser emocionante e saborosa.',
      fr: 'Nous avons décidé de changer cela. En commençant à Lisbonne, nous avons créé un menu qui prouve que la nourriture fraîche peut être excitante.',
      it: 'Abbiamo deciso di cambiare questo. Partendo da Lisbona, abbiamo creato un menu che dimostra che il cibo fresco può essere emozionante.',
    },
    paragraph3: {
      en: 'Every salad, bowl, and wrap is crafted with intention — bold flavors, quality ingredients, and combinations that surprise and delight.',
      pt: 'Cada salada, bowl e wrap é feito com intenção — sabores ousados, ingredientes de qualidade, e combinações que surpreendem.',
      fr: 'Chaque salade, bowl et wrap est créé avec intention — des saveurs audacieuses, des ingrédients de qualité.',
      it: 'Ogni insalata, bowl e wrap è creato con intenzione — sapori audaci, ingredienti di qualità.',
    },
  };

  for (const [field, translations] of Object.entries(storyContent)) {
    for (const [locale, value] of Object.entries(translations)) {
      await prisma.contentBlock.upsert({
        where: { page_section_field_locale: { page: 'concept', section: 'story', field, locale } },
        update: { value },
        create: { page: 'concept', section: 'story', field, locale, value },
      });
    }
  }

  // Story images (non-locale)
  const storyImages = {
    image1: '/images/concept/story-1.jpg',
    image2: '/images/concept/story-2.jpg',
    image3: '/images/concept/story-3.jpg',
  };
  for (const [field, value] of Object.entries(storyImages)) {
    await prisma.contentBlock.upsert({
      where: { page_section_field_locale: { page: 'concept', section: 'story', field, locale: 'en' } },
      update: { value },
      create: { page: 'concept', section: 'story', field, locale: 'en', value },
    });
  }
  console.log('  ✅ Story section seeded');

  // ============================================
  // 4. CONCEPT PAGE - Carbon Section
  // ============================================
  console.log('📝 Seeding Concept Page - Carbon...');

  const carbonContent = {
    badge: { en: '🌱 Coming Soon', pt: '🌱 Em Breve', fr: '🌱 Bientôt', it: '🌱 Prossimamente' },
    title: { en: 'Know Your Carbon Footprint', pt: 'Conheça Sua Pegada de Carbono', fr: 'Connaissez Votre Empreinte Carbone', it: 'Conosci la Tua Impronta di Carbonio' },
    description: {
      en: 'We\'re working on bringing carbon footprint labels to every menu item. Because making informed choices about what we eat is one small way we can all contribute to a healthier planet.',
      pt: 'Estamos trabalhando para trazer rótulos de pegada de carbono para cada item do menu.',
      fr: 'Nous travaillons à apporter des étiquettes d\'empreinte carbone à chaque article du menu.',
      it: 'Stiamo lavorando per portare etichette di impronta di carbonio a ogni articolo del menu.',
    },
    lowLabel: { en: '🌱 Low Carbon', pt: '🌱 Baixo Carbono', fr: '🌱 Faible Carbone', it: '🌱 Basso Carbonio' },
    mediumLabel: { en: '🌿 Medium', pt: '🌿 Médio', fr: '🌿 Moyen', it: '🌿 Medio' },
    highLabel: { en: '🍂 Higher', pt: '🍂 Mais Alto', fr: '🍂 Plus Élevé', it: '🍂 Più Alto' },
  };

  for (const [field, translations] of Object.entries(carbonContent)) {
    for (const [locale, value] of Object.entries(translations)) {
      await prisma.contentBlock.upsert({
        where: { page_section_field_locale: { page: 'concept', section: 'carbon', field, locale } },
        update: { value },
        create: { page: 'concept', section: 'carbon', field, locale, value },
      });
    }
  }
  console.log('  ✅ Carbon section seeded');

  // ============================================
  // 5. CONCEPT PAGE - Values Header
  // ============================================
  console.log('📝 Seeding Concept Page - Values Header...');

  const valuesHeader = {
    title: { en: 'What We Stand For', pt: 'O Que Defendemos', fr: 'Ce Que Nous Défendons', it: 'Cosa Rappresentiamo' },
    subtitle: {
      en: 'These values guide everything we do, from sourcing ingredients to crafting your meal.',
      pt: 'Estes valores guiam tudo o que fazemos.',
      fr: 'Ces valeurs guident tout ce que nous faisons.',
      it: 'Questi valori guidano tutto ciò che facciamo.',
    },
  };

  for (const [field, translations] of Object.entries(valuesHeader)) {
    for (const [locale, value] of Object.entries(translations)) {
      await prisma.contentBlock.upsert({
        where: { page_section_field_locale: { page: 'concept', section: 'values-header', field, locale } },
        update: { value },
        create: { page: 'concept', section: 'values-header', field, locale, value },
      });
    }
  }
  console.log('  ✅ Values header seeded');

  // ============================================
  // 6. CONCEPT PAGE - Values Cards (Features)
  // ============================================
  console.log('📝 Seeding Concept Page - Values Cards...');

  const valuesCards = [
    {
      section: 'concept-values',
      icon: 'Leaf',
      order: 0,
      title_en: 'Fresh First', title_pt: 'Frescura Primeiro', title_fr: 'Fraîcheur d\'Abord', title_it: 'Prima la Freschezza',
      description_en: 'Every ingredient is selected for freshness. We prep daily to ensure you get the best quality in every bite.',
      description_pt: 'Cada ingrediente é selecionado pela frescura. Preparamos diariamente para garantir a melhor qualidade.',
      description_fr: 'Chaque ingrédient est sélectionné pour sa fraîcheur. Nous préparons quotidiennement.',
      description_it: 'Ogni ingrediente è selezionato per la freschezza. Prepariamo ogni giorno.',
    },
    {
      section: 'concept-values',
      icon: 'Heart',
      order: 1,
      title_en: 'Made with Love', title_pt: 'Feito com Amor', title_fr: 'Fait avec Amour', title_it: 'Fatto con Amore',
      description_en: 'We believe food tastes better when it\'s made with passion. Every bowl is crafted with care.',
      description_pt: 'Acreditamos que a comida sabe melhor quando feita com paixão.',
      description_fr: 'Nous croyons que la nourriture est meilleure quand elle est faite avec passion.',
      description_it: 'Crediamo che il cibo sia più buono quando fatto con passione.',
    },
    {
      section: 'concept-values',
      icon: 'Sun',
      order: 2,
      title_en: 'Guilt-Free Joy', title_pt: 'Alegria sem Culpa', title_fr: 'Joie sans Culpabilité', title_it: 'Gioia senza Sensi di Colpa',
      description_en: 'Healthy eating shouldn\'t feel like a sacrifice. We create meals that satisfy without compromise.',
      description_pt: 'Comer saudável não deve ser um sacrifício. Criamos refeições que satisfazem.',
      description_fr: 'Manger sainement ne devrait pas être un sacrifice.',
      description_it: 'Mangiare sano non dovrebbe essere un sacrificio.',
    },
    {
      section: 'concept-values',
      icon: 'Utensils',
      order: 3,
      title_en: 'Real Flavors', title_pt: 'Sabores Reais', title_fr: 'Vraies Saveurs', title_it: 'Sapori Veri',
      description_en: 'No bland salads here. We use bold spices and creative combinations that excite your palate.',
      description_pt: 'Nada de saladas sem graça. Usamos especiarias ousadas e combinações criativas.',
      description_fr: 'Pas de salades fades ici. Nous utilisons des épices audacieuses.',
      description_it: 'Niente insalate insipide qui. Usiamo spezie audaci e combinazioni creative.',
    },
  ];

  for (const card of valuesCards) {
    // Check if already exists by section + order
    const existing = await prisma.feature.findFirst({
      where: { section: card.section, order: card.order },
    });

    if (existing) {
      await prisma.feature.update({
        where: { id: existing.id },
        data: card,
      });
    } else {
      await prisma.feature.create({
        data: card,
      });
    }
  }
  console.log('  ✅ Values cards seeded');

  console.log('\n✅ All CMS content seeded successfully!\n');
}

seedContentBlocks()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
