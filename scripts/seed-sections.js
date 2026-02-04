// scripts/seed-sections.js
// Run with: node scripts/seed-sections.js

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const sections = [
  // Tagline
  { page: 'home', section: 'tagline', field: 'text', locale: 'en', value: 'Happiness, positivity & awesomeness in our exotic options!' },
  { page: 'home', section: 'tagline', field: 'text', locale: 'pt', value: 'Felicidade, positividade e sabores incríveis nas nossas opções exóticas!' },
  { page: 'home', section: 'tagline', field: 'text', locale: 'fr', value: 'Bonheur, positivité et saveurs incroyables dans nos options exotiques!' },
  { page: 'home', section: 'tagline', field: 'text', locale: 'it', value: 'Felicità, positività e sapori incredibili nelle nostre opzioni esotiche!' },

  // Home CTA
  { page: 'home', section: 'cta', field: 'title', locale: 'en', value: 'Ready to Taste the Difference?' },
  { page: 'home', section: 'cta', field: 'title', locale: 'pt', value: 'Pronto para Provar a Diferença?' },
  { page: 'home', section: 'cta', field: 'title', locale: 'fr', value: 'Prêt à Goûter la Différence?' },
  { page: 'home', section: 'cta', field: 'title', locale: 'it', value: 'Pronto ad Assaggiare la Differenza?' },
  { page: 'home', section: 'cta', field: 'description', locale: 'en', value: 'Experience fresh, flavorful, guilt-free meals delivered right to your door.' },
  { page: 'home', section: 'cta', field: 'description', locale: 'pt', value: 'Experimente refeições frescas e saborosas entregues à sua porta.' },
  { page: 'home', section: 'cta', field: 'description', locale: 'fr', value: 'Découvrez des repas frais et savoureux livrés chez vous.' },
  { page: 'home', section: 'cta', field: 'description', locale: 'it', value: 'Scopri pasti freschi e gustosi consegnati a casa tua.' },
  { page: 'home', section: 'cta', field: 'buttonText', locale: 'en', value: 'Order Now' },
  { page: 'home', section: 'cta', field: 'buttonText', locale: 'pt', value: 'Peça Agora' },
  { page: 'home', section: 'cta', field: 'buttonText', locale: 'fr', value: 'Commander' },
  { page: 'home', section: 'cta', field: 'buttonText', locale: 'it', value: 'Ordina Ora' },
  { page: 'home', section: 'cta', field: 'buttonUrl', locale: 'en', value: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw' },
  { page: 'home', section: 'cta', field: 'backgroundColor', locale: 'en', value: 'accent' },

  // Concept CTA
  { page: 'concept', section: 'cta', field: 'title', locale: 'en', value: 'Ready to Taste the Difference?' },
  { page: 'concept', section: 'cta', field: 'title', locale: 'pt', value: 'Pronto para Provar a Diferença?' },
  { page: 'concept', section: 'cta', field: 'title', locale: 'fr', value: 'Prêt à Goûter la Différence?' },
  { page: 'concept', section: 'cta', field: 'title', locale: 'it', value: 'Pronto ad Assaggiare la Differenza?' },
  { page: 'concept', section: 'cta', field: 'description', locale: 'en', value: 'Experience fresh, flavorful, guilt-free meals delivered right to your door.' },
  { page: 'concept', section: 'cta', field: 'description', locale: 'pt', value: 'Experimente refeições frescas e saborosas entregues à sua porta.' },
  { page: 'concept', section: 'cta', field: 'description', locale: 'fr', value: 'Découvrez des repas frais et savoureux livrés chez vous.' },
  { page: 'concept', section: 'cta', field: 'description', locale: 'it', value: 'Scopri pasti freschi e gustosi consegnati a casa tua.' },
  { page: 'concept', section: 'cta', field: 'buttonText', locale: 'en', value: 'Order Now on Uber Eats' },
  { page: 'concept', section: 'cta', field: 'buttonText', locale: 'pt', value: 'Peça Agora no Uber Eats' },
  { page: 'concept', section: 'cta', field: 'buttonText', locale: 'fr', value: 'Commandez sur Uber Eats' },
  { page: 'concept', section: 'cta', field: 'buttonText', locale: 'it', value: 'Ordina su Uber Eats' },
  { page: 'concept', section: 'cta', field: 'buttonUrl', locale: 'en', value: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw' },
  { page: 'concept', section: 'cta', field: 'backgroundColor', locale: 'en', value: 'accent' },

  // Menu CTA
  { page: 'menu', section: 'cta', field: 'title', locale: 'en', value: 'Hungry Yet?' },
  { page: 'menu', section: 'cta', field: 'title', locale: 'pt', value: 'Já Está com Fome?' },
  { page: 'menu', section: 'cta', field: 'title', locale: 'fr', value: 'Vous Avez Faim?' },
  { page: 'menu', section: 'cta', field: 'title', locale: 'it', value: 'Hai Fame?' },
  { page: 'menu', section: 'cta', field: 'description', locale: 'en', value: 'Order your favorite healthy meal now and enjoy fresh flavors at home.' },
  { page: 'menu', section: 'cta', field: 'description', locale: 'pt', value: 'Peça sua refeição saudável favorita agora.' },
  { page: 'menu', section: 'cta', field: 'description', locale: 'fr', value: 'Commandez votre repas sain préféré maintenant.' },
  { page: 'menu', section: 'cta', field: 'description', locale: 'it', value: 'Ordina il tuo pasto sano preferito ora.' },
  { page: 'menu', section: 'cta', field: 'buttonText', locale: 'en', value: 'Order on Uber Eats' },
  { page: 'menu', section: 'cta', field: 'buttonText', locale: 'pt', value: 'Peça no Uber Eats' },
  { page: 'menu', section: 'cta', field: 'buttonText', locale: 'fr', value: 'Commander sur Uber Eats' },
  { page: 'menu', section: 'cta', field: 'buttonText', locale: 'it', value: 'Ordina su Uber Eats' },
  { page: 'menu', section: 'cta', field: 'buttonUrl', locale: 'en', value: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw' },
  { page: 'menu', section: 'cta', field: 'backgroundColor', locale: 'en', value: 'primary' },

  // Story Section (Concept page)
  { page: 'concept', section: 'story', field: 'title', locale: 'en', value: 'Our Story' },
  { page: 'concept', section: 'story', field: 'title', locale: 'pt', value: 'Nossa História' },
  { page: 'concept', section: 'story', field: 'title', locale: 'fr', value: 'Notre Histoire' },
  { page: 'concept', section: 'story', field: 'title', locale: 'it', value: 'La Nostra Storia' },
  { page: 'concept', section: 'story', field: 'paragraph1', locale: 'en', value: 'The Happy Salad was born from a simple belief: eating healthy should make you happy, not deprived. Too often, "healthy food" meant boring, tasteless meals that left you unsatisfied.' },
  { page: 'concept', section: 'story', field: 'paragraph1', locale: 'pt', value: 'O Happy Salad nasceu de uma crença simples: comer saudável deve fazer você feliz, não privado. Muitas vezes, "comida saudável" significava refeições sem graça.' },
  { page: 'concept', section: 'story', field: 'paragraph1', locale: 'fr', value: 'The Happy Salad est né d\'une croyance simple: manger sainement devrait vous rendre heureux, pas privé.' },
  { page: 'concept', section: 'story', field: 'paragraph1', locale: 'it', value: 'The Happy Salad è nato da una semplice convinzione: mangiare sano dovrebbe renderti felice, non privato.' },
  { page: 'concept', section: 'story', field: 'paragraph2', locale: 'en', value: 'We set out to change that. Starting in Lisbon, we created a menu that proves fresh, nutritious food can be exciting, flavorful, and completely crave-worthy.' },
  { page: 'concept', section: 'story', field: 'paragraph2', locale: 'pt', value: 'Decidimos mudar isso. Começando em Lisboa, criamos um menu que prova que comida fresca pode ser emocionante e deliciosa.' },
  { page: 'concept', section: 'story', field: 'paragraph2', locale: 'fr', value: 'Nous avons décidé de changer cela. À partir de Lisbonne, nous avons créé un menu qui prouve que la nourriture fraîche peut être excitante.' },
  { page: 'concept', section: 'story', field: 'paragraph2', locale: 'it', value: 'Abbiamo deciso di cambiare questo. Partendo da Lisbona, abbiamo creato un menu che dimostra che il cibo fresco può essere emozionante.' },
  { page: 'concept', section: 'story', field: 'paragraph3', locale: 'en', value: 'Every salad, bowl, and wrap is crafted with intention — bold flavors, quality ingredients, and combinations that surprise and delight. Because you deserve food that\'s good for your body AND your soul.' },
  { page: 'concept', section: 'story', field: 'paragraph3', locale: 'pt', value: 'Cada salada, bowl e wrap é feito com intenção — sabores ousados, ingredientes de qualidade e combinações que surpreendem.' },
  { page: 'concept', section: 'story', field: 'paragraph3', locale: 'fr', value: 'Chaque salade, bowl et wrap est créé avec intention — des saveurs audacieuses, des ingrédients de qualité.' },
  { page: 'concept', section: 'story', field: 'paragraph3', locale: 'it', value: 'Ogni insalata, bowl e wrap è creato con intenzione — sapori audaci, ingredienti di qualità.' },
  { page: 'concept', section: 'story', field: 'image1', locale: 'en', value: '/images/concept/story-1.jpg' },
  { page: 'concept', section: 'story', field: 'image2', locale: 'en', value: '/images/concept/story-2.jpg' },
  { page: 'concept', section: 'story', field: 'image3', locale: 'en', value: '/images/concept/story-3.jpg' },

  // Carbon Section (Concept page)
  { page: 'concept', section: 'carbon', field: 'badge', locale: 'en', value: '🌱 Coming Soon' },
  { page: 'concept', section: 'carbon', field: 'badge', locale: 'pt', value: '🌱 Em Breve' },
  { page: 'concept', section: 'carbon', field: 'badge', locale: 'fr', value: '🌱 Bientôt' },
  { page: 'concept', section: 'carbon', field: 'badge', locale: 'it', value: '🌱 Prossimamente' },
  { page: 'concept', section: 'carbon', field: 'title', locale: 'en', value: 'Know Your Carbon Footprint' },
  { page: 'concept', section: 'carbon', field: 'title', locale: 'pt', value: 'Conheça Sua Pegada de Carbono' },
  { page: 'concept', section: 'carbon', field: 'title', locale: 'fr', value: 'Connaissez Votre Empreinte Carbone' },
  { page: 'concept', section: 'carbon', field: 'title', locale: 'it', value: 'Conosci la Tua Impronta di Carbonio' },
  { page: 'concept', section: 'carbon', field: 'description', locale: 'en', value: 'We\'re working on bringing carbon footprint labels to every menu item. Because making informed choices about what we eat is one small way we can all contribute to a healthier planet.' },
  { page: 'concept', section: 'carbon', field: 'description', locale: 'pt', value: 'Estamos trabalhando para trazer rótulos de pegada de carbono para cada item do menu. Porque fazer escolhas informadas é uma pequena forma de contribuir para um planeta mais saudável.' },
  { page: 'concept', section: 'carbon', field: 'description', locale: 'fr', value: 'Nous travaillons à apporter des étiquettes d\'empreinte carbone à chaque article du menu. Parce que faire des choix éclairés est une façon de contribuer à une planète plus saine.' },
  { page: 'concept', section: 'carbon', field: 'description', locale: 'it', value: 'Stiamo lavorando per portare etichette di impronta di carbonio a ogni articolo del menu. Perché fare scelte informate è un modo per contribuire a un pianeta più sano.' },
  { page: 'concept', section: 'carbon', field: 'lowLabel', locale: 'en', value: '🌱 Low Carbon' },
  { page: 'concept', section: 'carbon', field: 'lowLabel', locale: 'pt', value: '🌱 Baixo Carbono' },
  { page: 'concept', section: 'carbon', field: 'lowLabel', locale: 'fr', value: '🌱 Faible Carbone' },
  { page: 'concept', section: 'carbon', field: 'lowLabel', locale: 'it', value: '🌱 Basso Carbonio' },
  { page: 'concept', section: 'carbon', field: 'mediumLabel', locale: 'en', value: '🌿 Medium' },
  { page: 'concept', section: 'carbon', field: 'mediumLabel', locale: 'pt', value: '🌿 Médio' },
  { page: 'concept', section: 'carbon', field: 'mediumLabel', locale: 'fr', value: '🌿 Moyen' },
  { page: 'concept', section: 'carbon', field: 'mediumLabel', locale: 'it', value: '🌿 Medio' },
  { page: 'concept', section: 'carbon', field: 'highLabel', locale: 'en', value: '🍂 Higher' },
  { page: 'concept', section: 'carbon', field: 'highLabel', locale: 'pt', value: '🍂 Mais Alto' },
  { page: 'concept', section: 'carbon', field: 'highLabel', locale: 'fr', value: '🍂 Plus Élevé' },
  { page: 'concept', section: 'carbon', field: 'highLabel', locale: 'it', value: '🍂 Più Alto' },
];

async function seed() {
  console.log('🌱 Seeding page sections...\n');

  let created = 0;
  let skipped = 0;

  for (const section of sections) {
    try {
      // Check if exists
      const existing = await prisma.contentBlock.findUnique({
        where: {
          page_section_field_locale: {
            page: section.page,
            section: section.section,
            field: section.field,
            locale: section.locale,
          },
        },
      });

      if (existing) {
        skipped++;
        continue;
      }

      // Create new
      await prisma.contentBlock.create({
        data: section,
      });
      created++;
    } catch (error) {
      console.error(`Failed to seed ${section.page}/${section.section}/${section.field}:`, error.message);
    }
  }

  console.log(`✅ Created: ${created}`);
  console.log(`⏭️  Skipped (already exists): ${skipped}`);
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
