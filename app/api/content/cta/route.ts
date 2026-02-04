import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';

// Default CTAs per page
const defaultCTAs: Record<string, Record<string, string>> = {
  home: {
    title_en: 'Ready to Taste the Difference?',
    title_pt: 'Pronto para Provar a Diferença?',
    title_fr: 'Prêt à Goûter la Différence?',
    title_it: 'Pronto ad Assaggiare la Differenza?',
    description_en: 'Experience fresh, flavorful, guilt-free meals delivered right to your door.',
    description_pt: 'Experimente refeições frescas e saborosas entregues à sua porta.',
    description_fr: 'Découvrez des repas frais et savoureux livrés chez vous.',
    description_it: 'Scopri pasti freschi e gustosi consegnati a casa tua.',
    buttonText_en: 'Order Now',
    buttonText_pt: 'Peça Agora',
    buttonText_fr: 'Commander',
    buttonText_it: 'Ordina Ora',
    buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
    backgroundColor: 'accent',
  },
  concept: {
    title_en: 'Ready to Taste the Difference?',
    title_pt: 'Pronto para Provar a Diferença?',
    title_fr: 'Prêt à Goûter la Différence?',
    title_it: 'Pronto ad Assaggiare la Differenza?',
    description_en: 'Experience fresh, flavorful, guilt-free meals delivered right to your door.',
    description_pt: 'Experimente refeições frescas e saborosas entregues à sua porta.',
    description_fr: 'Découvrez des repas frais et savoureux livrés chez vous.',
    description_it: 'Scopri pasti freschi e gustosi consegnati a casa tua.',
    buttonText_en: 'Order Now on Uber Eats',
    buttonText_pt: 'Peça Agora no Uber Eats',
    buttonText_fr: 'Commandez sur Uber Eats',
    buttonText_it: 'Ordina su Uber Eats',
    buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
    backgroundColor: 'accent',
  },
  menu: {
    title_en: 'Hungry Yet?',
    title_pt: 'Já Está com Fome?',
    title_fr: 'Vous Avez Faim?',
    title_it: 'Hai Fame?',
    description_en: 'Order your favorite healthy meal now and enjoy fresh flavors at home.',
    description_pt: 'Peça sua refeição saudável favorita agora.',
    description_fr: 'Commandez votre repas sain préféré maintenant.',
    description_it: 'Ordina il tuo pasto sano preferito ora.',
    buttonText_en: 'Order on Uber Eats',
    buttonText_pt: 'Peça no Uber Eats',
    buttonText_fr: 'Commander sur Uber Eats',
    buttonText_it: 'Ordina su Uber Eats',
    buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
    backgroundColor: 'primary',
  },
  catering: {
    title_en: 'Let\'s Plan Your Event',
    title_pt: 'Vamos Planear o Seu Evento',
    title_fr: 'Planifions Votre Événement',
    title_it: 'Pianifichiamo il Tuo Evento',
    description_en: 'Contact us to discuss your catering needs and get a personalized quote.',
    description_pt: 'Contacte-nos para discutir as suas necessidades de catering.',
    description_fr: 'Contactez-nous pour discuter de vos besoins de restauration.',
    description_it: 'Contattaci per discutere le tue esigenze di catering.',
    buttonText_en: 'Get a Quote',
    buttonText_pt: 'Obter Orçamento',
    buttonText_fr: 'Obtenir un Devis',
    buttonText_it: 'Richiedi un Preventivo',
    buttonUrl: '/contact',
    backgroundColor: 'secondary',
  },
  contact: {
    title_en: 'Can\'t Wait to Hear from You!',
    title_pt: 'Mal Podemos Esperar!',
    title_fr: 'Hâte de Vous Entendre!',
    title_it: 'Non Vediamo l\'Ora!',
    description_en: 'While you wait, why not check out our delicious menu?',
    description_pt: 'Enquanto espera, que tal ver o nosso menu delicioso?',
    description_fr: 'En attendant, pourquoi ne pas consulter notre menu?',
    description_it: 'Nel frattempo, perché non dai un\'occhiata al nostro menu?',
    buttonText_en: 'View Menu',
    buttonText_pt: 'Ver Menu',
    buttonText_fr: 'Voir le Menu',
    buttonText_it: 'Vedi Menu',
    buttonUrl: '/menu',
    backgroundColor: 'accent',
  },
};

// GET - Fetch CTA content for a specific page (public)
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page') || 'home';

    // Get CTA from ContentBlock
    const blocks = await prisma.contentBlock.findMany({
      where: {
        page,
        section: 'cta',
      },
    });

    // Convert to object format
    const cta: Record<string, string> = {};
    blocks.forEach((block) => {
      // Handle non-localized fields (buttonUrl, backgroundColor)
      if (block.field === 'buttonUrl' || block.field === 'backgroundColor') {
        cta[block.field] = block.value;
      } else {
        cta[`${block.field}_${block.locale}`] = block.value;
      }
    });

    // Merge with defaults
    const defaults = defaultCTAs[page] || defaultCTAs.home;
    const result = { ...defaults, ...cta };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Failed to fetch CTA:', error);
    return NextResponse.json(
      { error: 'Failed to fetch CTA' },
      { status: 500 }
    );
  }
}
