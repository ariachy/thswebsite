'use client';

import { useEffect, useState } from 'react';
import { useLocale } from 'next-intl';
import { localizeHref } from '@/lib/localize-href';
import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import Link from 'next/link';

interface CTAData {
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
  buttonText_en: string;
  buttonText_pt: string;
  buttonText_fr: string;
  buttonText_it: string;
  buttonUrl: string;
  bgColor: 'accent' | 'primary' | 'secondary';
}

interface CTASectionProps {
  page: string; // 'home', 'concept', 'menu', 'catering', 'contact'
}

// Default CTAs per page
const defaultCTAs: Record<string, CTAData> = {
  home: {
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
    bgColor: 'accent',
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
    bgColor: 'accent',
  },
  menu: {
    title_en: 'Found Your Perfect Meal?',
    title_pt: 'Encontrou a Refeição Perfeita?',
    title_fr: 'Trouvé Votre Repas Parfait?',
    title_it: 'Hai Trovato il Pasto Perfetto?',
    description_en: 'Order now and have it delivered fresh to your door in minutes.',
    description_pt: 'Peça agora e receba fresco à sua porta em minutos.',
    description_fr: 'Commandez maintenant et recevez-le frais chez vous en quelques minutes.',
    description_it: 'Ordina ora e ricevilo fresco a casa tua in pochi minuti.',
    buttonText_en: 'Order on Uber Eats',
    buttonText_pt: 'Peça no Uber Eats',
    buttonText_fr: 'Commander sur Uber Eats',
    buttonText_it: 'Ordina su Uber Eats',
    buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
    bgColor: 'primary',
  },
  catering: {
    title_en: 'Ready to Wow Your Guests?',
    title_pt: 'Pronto para Impressionar os Convidados?',
    title_fr: 'Prêt à Impressionner Vos Invités?',
    title_it: 'Pronto a Stupire i Tuoi Ospiti?',
    description_en: 'Let us handle the food while you focus on what matters most.',
    description_pt: 'Deixe-nos cuidar da comida enquanto você se concentra no que importa.',
    description_fr: 'Laissez-nous nous occuper de la nourriture pendant que vous vous concentrez sur l\'essentiel.',
    description_it: 'Lasciaci occupare del cibo mentre ti concentri su ciò che conta di più.',
    buttonText_en: 'Get a Quote',
    buttonText_pt: 'Solicitar Orçamento',
    buttonText_fr: 'Demander un Devis',
    buttonText_it: 'Richiedi un Preventivo',
    buttonUrl: '/catering#inquiry',
    bgColor: 'secondary',
  },
  contact: {
    title_en: 'Prefer to Order Instead?',
    title_pt: 'Prefere Fazer um Pedido?',
    title_fr: 'Préférez Commander?',
    title_it: 'Preferisci Ordinare?',
    description_en: 'Skip the wait and order directly through our delivery partners.',
    description_pt: 'Pule a espera e peça diretamente através dos nossos parceiros.',
    description_fr: 'Évitez l\'attente et commandez directement via nos partenaires.',
    description_it: 'Salta l\'attesa e ordina direttamente tramite i nostri partner.',
    buttonText_en: 'Order Now',
    buttonText_pt: 'Pedir Agora',
    buttonText_fr: 'Commander Maintenant',
    buttonText_it: 'Ordina Ora',
    buttonUrl: 'https://www.ubereats.com/store/the-happy-salad/WBxVjj6yV1mNjGPf9YglZw',
    bgColor: 'accent',
  },
};

const bgClasses = {
  accent: 'bg-brand-accent',
  primary: 'bg-brand-primary',
  secondary: 'bg-brand-secondary',
};

const textClasses = {
  accent: {
    title: 'text-brand-primary',
    description: 'text-brand-primary/70',
    button: 'bg-brand-primary text-white hover:bg-brand-primary/90',
  },
  primary: {
    title: 'text-white',
    description: 'text-white/70',
    button: 'bg-brand-accent text-brand-primary hover:bg-brand-accent/90',
  },
  secondary: {
    title: 'text-brand-primary',
    description: 'text-gray-600',
    button: 'bg-brand-primary text-white hover:bg-brand-primary/90',
  },
};

export default function CTASection({ page }: CTASectionProps) {
  const locale = useLocale();
  const [data, setData] = useState<CTAData>(defaultCTAs[page] || defaultCTAs.home);

  useEffect(() => {
    const fetchCTA = async () => {
      try {
        const res = await fetch(`/api/content/cta?page=${page}`);
        if (res.ok) {
          const result = await res.json();
          if (result && result.title_en) {
            setData({ ...(defaultCTAs[page] || defaultCTAs.home), ...result });
          }
        }
      } catch (error) {
        console.error('Failed to fetch CTA:', error);
      }
    };

    fetchCTA();
  }, [page]);

  const getLocalized = (field: string) => {
    const key = `${field}_${locale}` as keyof CTAData;
    const fallbackKey = `${field}_en` as keyof CTAData;
    return (data[key] as string) || (data[fallbackKey] as string) || '';
  };

  const title = getLocalized('title');
  const description = getLocalized('description');
  const buttonText = getLocalized('buttonText');
  const isExternal = data.buttonUrl?.startsWith('http');
  const bgColor = data.bgColor || 'accent';
  const colors = textClasses[bgColor];

  return (
    <section className={`py-16 ${bgClasses[bgColor]}`}>
      <div className="section-container text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className={`heading-md ${colors.title} mb-4`}>
            {title}
          </h2>
          <p className={`${colors.description} mb-8 max-w-xl mx-auto`}>
            {description}
          </p>
          
          {isExternal ? (
            <a
              href={data.buttonUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center gap-2 px-8 py-4 rounded-full font-bold transition-all ${colors.button}`}
            >
              {buttonText}
              <ExternalLink className="w-4 h-4" />
            </a>
          ) : (
            <Link 
              href={localizeHref(data.buttonUrl, locale)} 
              className={`inline-block px-8 py-4 rounded-full font-bold transition-all ${colors.button}`}
            >
              {buttonText}
            </Link>
          )}
        </motion.div>
      </div>
    </section>
  );
}
