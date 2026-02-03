/**
 * Seed PageSection with correct section names matching admin
 * Run: node prisma/seed-content.js
 * 
 * IMPORTANT: Uses 'homepage' / 'concept_teaser' to match admin panel!
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Page sections with correct naming to match admin
const pageSections = [
  // ============================================
  // HOMEPAGE SECTIONS
  // ============================================
  
  // Tagline Bar
  {
    page: 'homepage',
    section: 'tagline',
    active: true,
    title_en: 'Fresh • Healthy • Delicious • Made with Love',
    title_pt: 'Fresco • Saudável • Delicioso • Feito com Amor',
    title_fr: 'Frais • Sain • Délicieux • Fait avec Amour',
    title_it: 'Fresco • Sano • Delizioso • Fatto con Amore',
  },
  
  // Concept Teaser - ALL FIELDS
  {
    page: 'homepage',
    section: 'concept_teaser',
    active: true,
    // Badge
    badge_en: 'Our Philosophy',
    badge_pt: 'Nossa Filosofia',
    badge_fr: 'Notre Philosophie',
    badge_it: 'La Nostra Filosofia',
    // Title (main heading)
    title_en: 'Satisfy Your Cravings, Not Your Guilt',
    title_pt: 'Satisfaça Seus Desejos, Não Sua Culpa',
    title_fr: 'Satisfaites Vos Envies, Pas Votre Culpabilité',
    title_it: 'Soddisfa le Tue Voglie, Non il Tuo Senso di Colpa',
    // Content (description)
    content_en: 'We believe eating well should never feel like a compromise. Our meals are crafted to satisfy real hunger with real flavor — no restrictions, no guilt, just food that makes you feel amazing.',
    content_pt: 'Acreditamos que comer bem nunca deve parecer um compromisso. Nossas refeições são criadas para satisfazer a fome real com sabor real — sem restrições, sem culpa, apenas comida que faz você se sentir incrível.',
    content_fr: 'Nous croyons que bien manger ne devrait jamais ressembler à un compromis. Nos repas sont conçus pour satisfaire une vraie faim avec de vraies saveurs — sans restrictions, sans culpabilité, juste de la nourriture qui vous fait sentir incroyable.',
    content_it: 'Crediamo che mangiare bene non dovrebbe mai sembrare un compromesso. I nostri pasti sono creati per soddisfare la vera fame con vero sapore — senza restrizioni, senza sensi di colpa, solo cibo che ti fa sentire fantastico.',
    // Button text (stored in subtitle fields)
    subtitle_en: 'Discover Our Story',
    subtitle_pt: 'Descubra Nossa História',
    subtitle_fr: 'Découvrez Notre Histoire',
    subtitle_it: 'Scopri la Nostra Storia',
    // Button URL (single, stored in extra1_en)
    extra1_en: '/concept',
    // Images - CORRECT PATHS from your public folder
    image1: '/images/index/salads/1.jpg',
    image2: '/images/index/salads/2.jpg',
    image3: '/images/index/salads/3.jpg',
    image4: '/images/index/salads/4.jpg',
  },
  
  // Delivery Section
  {
    page: 'homepage',
    section: 'delivery',
    active: true,
    badge_en: 'Delivery Available',
    badge_pt: 'Entrega Disponível',
    badge_fr: 'Livraison Disponible',
    badge_it: 'Consegna Disponibile',
    title_en: 'Order Now on Uber Eats',
    title_pt: 'Peça Agora no Uber Eats',
    title_fr: 'Commandez sur Uber Eats',
    title_it: 'Ordina su Uber Eats',
    image1: '/images/bowls.webp',
  },

  // ============================================
  // CONCEPT PAGE SECTIONS
  // ============================================
  
  {
    page: 'concept',
    section: 'hero',
    active: true,
    badge_en: 'Our Story',
    badge_pt: 'Nossa História',
    badge_fr: 'Notre Histoire',
    badge_it: 'La Nostra Storia',
    title_en: 'The Happy Salad Story',
    title_pt: 'A História do The Happy Salad',
    title_fr: 'L\'Histoire de The Happy Salad',
    title_it: 'La Storia di The Happy Salad',
    subtitle_en: 'Fresh, healthy, delicious — made with love in Lisbon',
    subtitle_pt: 'Fresco, saudável, delicioso — feito com amor em Lisboa',
    subtitle_fr: 'Frais, sain, délicieux — fait avec amour à Lisbonne',
    subtitle_it: 'Fresco, sano, delizioso — fatto con amore a Lisbona',
    backgroundImage: '/images/hero/concept/banner-bg.webp',
  },
  
  {
    page: 'concept',
    section: 'story',
    active: true,
    title_en: 'Our Journey',
    title_pt: 'Nossa Jornada',
    title_fr: 'Notre Parcours',
    title_it: 'Il Nostro Percorso',
    content_en: 'The Happy Salad was born from a simple belief: healthy food should be delicious, accessible, and make you genuinely happy. We started in Lisbon with a mission to prove that eating well doesn\'t mean sacrificing flavor.',
    content_pt: 'O The Happy Salad nasceu de uma crença simples: comida saudável deve ser deliciosa, acessível e fazer você genuinamente feliz. Começamos em Lisboa com a missão de provar que comer bem não significa sacrificar o sabor.',
    content_fr: 'The Happy Salad est né d\'une croyance simple : la nourriture saine doit être délicieuse, accessible et vous rendre véritablement heureux. Nous avons commencé à Lisbonne avec la mission de prouver que bien manger ne signifie pas sacrifier la saveur.',
    content_it: 'The Happy Salad è nato da una semplice convinzione: il cibo sano deve essere delizioso, accessibile e renderti genuinamente felice. Abbiamo iniziato a Lisbona con la missione di dimostrare che mangiare bene non significa sacrificare il sapore.',
  },

  // ============================================
  // CATERING PAGE SECTIONS
  // ============================================
  
  {
    page: 'catering',
    section: 'hero',
    active: true,
    badge_en: 'Corporate & Events',
    badge_pt: 'Empresas & Eventos',
    badge_fr: 'Entreprises & Événements',
    badge_it: 'Aziende & Eventi',
    title_en: 'Catering Services',
    title_pt: 'Serviços de Catering',
    title_fr: 'Services de Traiteur',
    title_it: 'Servizi di Catering',
    subtitle_en: 'Healthy catering for your next event',
    subtitle_pt: 'Catering saudável para seu próximo evento',
    subtitle_fr: 'Traiteur sain pour votre prochain événement',
    subtitle_it: 'Catering sano per il tuo prossimo evento',
  },
  
  {
    page: 'catering',
    section: 'description',
    active: true,
    title_en: 'Feed Your Team Well',
    title_pt: 'Alimente Bem Sua Equipe',
    title_fr: 'Nourrissez Bien Votre Équipe',
    title_it: 'Nutri Bene il Tuo Team',
    content_en: 'From corporate lunches to private events, we bring fresh, healthy, and delicious food directly to you. Our catering menu is designed to impress while keeping everyone energized and satisfied.',
    content_pt: 'De almoços corporativos a eventos privados, trazemos comida fresca, saudável e deliciosa diretamente para você. Nosso menu de catering é projetado para impressionar enquanto mantém todos energizados e satisfeitos.',
    content_fr: 'Des déjeuners d\'entreprise aux événements privés, nous apportons une nourriture fraîche, saine et délicieuse directement chez vous. Notre menu traiteur est conçu pour impressionner tout en gardant tout le monde énergisé et satisfait.',
    content_it: 'Dai pranzi aziendali agli eventi privati, portiamo cibo fresco, sano e delizioso direttamente da te. Il nostro menu catering è progettato per impressionare mantenendo tutti energizzati e soddisfatti.',
  },

  // ============================================
  // CONTACT PAGE SECTIONS
  // ============================================
  
  {
    page: 'contact',
    section: 'hero',
    active: true,
    title_en: 'Get in Touch',
    title_pt: 'Entre em Contato',
    title_fr: 'Contactez-Nous',
    title_it: 'Contattaci',
    subtitle_en: 'We\'d love to hear from you',
    subtitle_pt: 'Adoraríamos ouvir de você',
    subtitle_fr: 'Nous serions ravis de vous entendre',
    subtitle_it: 'Ci piacerebbe sentirti',
  },
];

async function main() {
  console.log('🌱 Seeding PageSection with correct names...\n');

  for (const section of pageSections) {
    const existing = await prisma.pageSection.findUnique({
      where: {
        page_section: {
          page: section.page,
          section: section.section,
        },
      },
    });

    if (existing) {
      // Update existing
      await prisma.pageSection.update({
        where: { id: existing.id },
        data: section,
      });
      console.log(`  ✅ Updated: ${section.page}/${section.section}`);
    } else {
      // Create new
      await prisma.pageSection.create({ data: section });
      console.log(`  ✅ Created: ${section.page}/${section.section}`);
    }
  }

  console.log('\n✨ Done!');
  console.log('\nSeeded sections:');
  console.log('  • homepage/tagline');
  console.log('  • homepage/concept_teaser (with ALL fields)');
  console.log('  • homepage/delivery');
  console.log('  • concept/hero');
  console.log('  • concept/story');
  console.log('  • catering/hero');
  console.log('  • catering/description');
  console.log('  • contact/hero');
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
