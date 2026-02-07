'use client';

import { useState, useEffect } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

// Default FAQs - Used as fallback if database is empty
const defaultFAQs = [
  {
    id: '1',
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
    id: '2',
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
    id: '3',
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
    id: '4',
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
    id: '5',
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
    id: '6',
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

interface FAQ {
  id: string;
  question_en: string;
  question_pt: string;
  question_fr: string;
  question_it: string;
  answer_en: string;
  answer_pt: string;
  answer_fr: string;
  answer_it: string;
}

interface FAQSectionProps {
  initialFaqs?: any[];
}

export default function FAQSection({ initialFaqs }: FAQSectionProps) {
  const t = useTranslations('contact.faq');
  const locale = useLocale();
  const [openId, setOpenId] = useState<string | null>(null);
  const [faqs, setFaqs] = useState<FAQ[]>(
    initialFaqs && initialFaqs.length > 0 ? initialFaqs : defaultFAQs
  );
  const [isLoading, setIsLoading] = useState(!(initialFaqs && initialFaqs.length > 0));

  useEffect(() => {
    if (initialFaqs && initialFaqs.length > 0) { setIsLoading(false); return; }
    const fetchFAQs = async () => {
      try {
        const res = await fetch('/api/content/faq');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setFaqs(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch FAQs:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFAQs();
  }, []);

  const toggleFAQ = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  const getLocalizedField = (item: FAQ, field: 'question' | 'answer') => {
    const key = `${field}_${locale}` as keyof FAQ;
    const fallbackKey = `${field}_en` as keyof FAQ;
    return (item[key] as string) || (item[fallbackKey] as string) || '';
  };

  return (
    <section className="page-section bg-brand-secondary-light">
      <div className="section-container">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8 md:mb-12"
        >
          {/* MOBILE FIX: Smaller heading on mobile */}
          <h2 className="text-xl md:text-2xl lg:text-3xl font-bold text-brand-primary mb-3 md:mb-4">
            {t('title')}
          </h2>
          <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto">
            {t('subtitle')}
          </p>
        </motion.div>

        {/* Loading state */}
        {isLoading && (
          <div className="max-w-3xl mx-auto space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="bg-white rounded-xl p-4 md:p-6 animate-pulse">
                <div className="h-5 bg-gray-200 rounded w-3/4" />
              </div>
            ))}
          </div>
        )}

        {/* FAQ List */}
        {!isLoading && (
          <div className="max-w-3xl mx-auto space-y-2.5 md:space-y-3">
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-white rounded-xl shadow-sm overflow-hidden"
              >
                <button
                  onClick={() => toggleFAQ(faq.id)}
                  className="w-full flex items-center justify-between p-4 md:p-6 text-left hover:bg-gray-50 transition-colors"
                  aria-expanded={openId === faq.id}
                >
                  {/* MOBILE FIX: Smaller question text on mobile */}
                  <span className="text-sm md:text-base font-semibold text-brand-primary pr-4 leading-snug">
                    {getLocalizedField(faq, 'question')}
                  </span>
                  <ChevronDown
                    className={cn(
                      'w-4 h-4 md:w-5 md:h-5 text-brand-accent flex-shrink-0 transition-transform duration-300',
                      openId === faq.id && 'rotate-180'
                    )}
                  />
                </button>
                
                <AnimatePresence>
                  {openId === faq.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <div className="px-4 md:px-6 pb-4 md:pb-6 pt-0">
                        <div className="pt-2 border-t border-gray-100">
                          {/* MOBILE FIX: Smaller answer text on mobile */}
                          <p className="text-sm md:text-base text-gray-600 leading-relaxed pt-3 md:pt-4">
                            {getLocalizedField(faq, 'answer')}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
