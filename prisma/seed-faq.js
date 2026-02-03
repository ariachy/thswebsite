/**
 * Seed FAQ Table
 * Run: node prisma/seed-faq.js
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const faqs = [
  {
    order: 1,
    active: true,
    question_en: 'Where are you located?',
    question_pt: 'Onde vocês estão localizados?',
    question_fr: 'Où êtes-vous situés?',
    question_it: 'Dove siete situati?',
    answer_en: 'We are located at R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa. We offer dine-in service and deliver to most areas of Lisbon via Uber Eats.',
    answer_pt: 'Estamos localizados na R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa. Oferecemos serviço de refeições no local e entregamos na maioria das áreas de Lisboa via Uber Eats.',
    answer_fr: 'Nous sommes situés au R. São Sebastião da Pedreira 51 C, 1050-208 Lisbonne. Nous offrons un service sur place et livrons dans la plupart des zones de Lisbonne via Uber Eats.',
    answer_it: 'Siamo situati in R. São Sebastião da Pedreira 51 C, 1050-208 Lisbona. Offriamo servizio sul posto e consegniamo nella maggior parte delle zone di Lisbona tramite Uber Eats.',
  },
  {
    order: 2,
    active: true,
    question_en: 'What are your opening hours?',
    question_pt: 'Qual é o horário de funcionamento?',
    question_fr: 'Quels sont vos horaires d\'ouverture?',
    question_it: 'Quali sono i vostri orari di apertura?',
    answer_en: 'We are open Monday through Sunday from 12:00 to 22:00. Orders are prepared fresh throughout the day.',
    answer_pt: 'Estamos abertos de segunda a domingo das 12:00 às 22:00. Os pedidos são preparados frescos durante todo o dia.',
    answer_fr: 'Nous sommes ouverts du lundi au dimanche de 12h00 à 22h00. Les commandes sont préparées fraîches tout au long de la journée.',
    answer_it: 'Siamo aperti dal lunedì alla domenica dalle 12:00 alle 22:00. Gli ordini vengono preparati freschi durante tutto il giorno.',
  },
  {
    order: 3,
    active: true,
    question_en: 'Do you have vegetarian or vegan options?',
    question_pt: 'Vocês têm opções vegetarianas ou veganas?',
    question_fr: 'Avez-vous des options végétariennes ou véganes?',
    question_it: 'Avete opzioni vegetariane o vegane?',
    answer_en: 'Yes! Many of our salads and bowls are vegetarian, and we offer several vegan options. Each item on our menu is clearly labeled with dietary information.',
    answer_pt: 'Sim! Muitas de nossas saladas e tigelas são vegetarianas, e oferecemos várias opções veganas. Cada item em nosso menu está claramente identificado com informações dietéticas.',
    answer_fr: 'Oui! Beaucoup de nos salades et bols sont végétariens, et nous proposons plusieurs options véganes. Chaque article de notre menu est clairement étiqueté avec les informations diététiques.',
    answer_it: 'Sì! Molte delle nostre insalate e ciotole sono vegetariane, e offriamo diverse opzioni vegane. Ogni articolo del nostro menu è chiaramente etichettato con informazioni dietetiche.',
  },
  {
    order: 4,
    active: true,
    question_en: 'Can I customize my order?',
    question_pt: 'Posso personalizar meu pedido?',
    question_fr: 'Puis-je personnaliser ma commande?',
    question_it: 'Posso personalizzare il mio ordine?',
    answer_en: 'Absolutely! You can customize your salad or wrap through Uber Eats or when ordering in-store. Add or remove ingredients to create your perfect meal.',
    answer_pt: 'Com certeza! Você pode personalizar sua salada ou wrap através do Uber Eats ou ao fazer pedido na loja. Adicione ou remova ingredientes para criar sua refeição perfeita.',
    answer_fr: 'Absolument! Vous pouvez personnaliser votre salade ou wrap via Uber Eats ou lors de la commande en magasin. Ajoutez ou supprimez des ingrédients pour créer votre repas parfait.',
    answer_it: 'Assolutamente! Puoi personalizzare la tua insalata o wrap tramite Uber Eats o quando ordini in negozio. Aggiungi o rimuovi ingredienti per creare il tuo pasto perfetto.',
  },
  {
    order: 5,
    active: true,
    question_en: 'Do you offer catering services?',
    question_pt: 'Vocês oferecem serviços de catering?',
    question_fr: 'Proposez-vous des services de traiteur?',
    question_it: 'Offrite servizi di catering?',
    answer_en: 'We are launching catering services soon! Sign up on our Catering page to be the first to know when it becomes available.',
    answer_pt: 'Estamos lançando serviços de catering em breve! Cadastre-se em nossa página de Catering para ser o primeiro a saber quando estiver disponível.',
    answer_fr: 'Nous lançons bientôt des services de traiteur! Inscrivez-vous sur notre page Traiteur pour être le premier informé de sa disponibilité.',
    answer_it: 'Stiamo lanciando presto servizi di catering! Iscriviti alla nostra pagina Catering per essere il primo a sapere quando sarà disponibile.',
  },
  {
    order: 6,
    active: true,
    question_en: 'How can I contact you for a partnership or business inquiry?',
    question_pt: 'Como posso entrar em contato para parceria ou consulta comercial?',
    question_fr: 'Comment puis-je vous contacter pour un partenariat ou une demande commerciale?',
    question_it: 'Come posso contattarvi per una partnership o una richiesta commerciale?',
    answer_en: 'For business inquiries, please email us at info@thehappysalad.com or use the contact form on this page. We typically respond within 24-48 hours.',
    answer_pt: 'Para consultas comerciais, envie um email para info@thehappysalad.com ou use o formulário de contato nesta página. Normalmente respondemos em 24-48 horas.',
    answer_fr: 'Pour les demandes commerciales, veuillez nous envoyer un email à info@thehappysalad.com ou utiliser le formulaire de contact sur cette page. Nous répondons généralement sous 24-48 heures.',
    answer_it: 'Per richieste commerciali, inviaci un\'email a info@thehappysalad.com o usa il modulo di contatto in questa pagina. Di solito rispondiamo entro 24-48 ore.',
  },
];

async function main() {
  console.log('🌱 Seeding FAQs...\n');

  const existingCount = await prisma.fAQ.count();

  if (existingCount > 0) {
    console.log(`  ⏭️  Skipped: ${existingCount} FAQs already exist`);
    return;
  }

  for (const faq of faqs) {
    await prisma.fAQ.create({ data: faq });
    console.log(`  ✅ Created: ${faq.question_en.substring(0, 40)}...`);
  }

  console.log('\n✨ Done! Created 6 FAQs.');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
