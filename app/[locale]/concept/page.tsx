'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useTranslations, useLocale } from 'next-intl';
import { motion } from 'framer-motion';
import { Heart, Leaf, Sun, Utensils, LucideIcon } from 'lucide-react';
import CTASection from '@/components/shared/CTASection';

// Icon mapping for values cards
const iconMap: Record<string, LucideIcon> = {
  Leaf,
  Heart,
  Sun,
  Utensils,
  leaf: Leaf,
  heart: Heart,
  sun: Sun,
  utensils: Utensils,
};

// Types
interface ValueCard {
  id: string;
  icon: string;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
  order: number;
}

interface StoryContent {
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  paragraph1_en: string;
  paragraph1_pt: string;
  paragraph1_fr: string;
  paragraph1_it: string;
  paragraph2_en: string;
  paragraph2_pt: string;
  paragraph2_fr: string;
  paragraph2_it: string;
  paragraph3_en: string;
  paragraph3_pt: string;
  paragraph3_fr: string;
  paragraph3_it: string;
  image1: string;
  image2: string;
  image3: string;
}

interface CarbonContent {
  badge_en: string;
  badge_pt: string;
  badge_fr: string;
  badge_it: string;
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  description_en: string;
  description_pt: string;
  description_fr: string;
  description_it: string;
  lowLabel_en: string;
  lowLabel_pt: string;
  lowLabel_fr: string;
  lowLabel_it: string;
  mediumLabel_en: string;
  mediumLabel_pt: string;
  mediumLabel_fr: string;
  mediumLabel_it: string;
  highLabel_en: string;
  highLabel_pt: string;
  highLabel_fr: string;
  highLabel_it: string;
}

interface ValuesHeader {
  title_en: string;
  title_pt: string;
  title_fr: string;
  title_it: string;
  subtitle_en: string;
  subtitle_pt: string;
  subtitle_fr: string;
  subtitle_it: string;
}

// Default content (fallbacks)
const defaultValues: ValueCard[] = [
  {
    id: '1',
    icon: 'Leaf',
    title_en: 'Fresh First',
    title_pt: 'Frescura Primeiro',
    title_fr: 'Fraîcheur d\'Abord',
    title_it: 'Prima la Freschezza',
    description_en: 'Every ingredient is selected for freshness. We prep daily to ensure you get the best quality in every bite.',
    description_pt: 'Cada ingrediente é selecionado pela frescura. Preparamos diariamente para garantir a melhor qualidade.',
    description_fr: 'Chaque ingrédient est sélectionné pour sa fraîcheur. Nous préparons quotidiennement pour la meilleure qualité.',
    description_it: 'Ogni ingrediente è selezionato per la freschezza. Prepariamo ogni giorno per la migliore qualità.',
    order: 0,
  },
  {
    id: '2',
    icon: 'Heart',
    title_en: 'Made with Love',
    title_pt: 'Feito com Amor',
    title_fr: 'Fait avec Amour',
    title_it: 'Fatto con Amore',
    description_en: 'We believe food tastes better when it\'s made with passion. Every bowl is crafted with care by our dedicated team.',
    description_pt: 'Acreditamos que a comida sabe melhor quando feita com paixão. Cada bowl é preparado com carinho.',
    description_fr: 'Nous croyons que la nourriture est meilleure quand elle est faite avec passion.',
    description_it: 'Crediamo che il cibo sia più buono quando fatto con passione.',
    order: 1,
  },
  {
    id: '3',
    icon: 'Sun',
    title_en: 'Guilt-Free Joy',
    title_pt: 'Alegria sem Culpa',
    title_fr: 'Joie sans Culpabilité',
    title_it: 'Gioia senza Sensi di Colpa',
    description_en: 'Healthy eating shouldn\'t feel like a sacrifice. We create meals that satisfy your cravings without compromise.',
    description_pt: 'Comer saudável não deve ser um sacrifício. Criamos refeições que satisfazem sem comprometer.',
    description_fr: 'Manger sainement ne devrait pas être un sacrifice. Nous créons des repas qui satisfont.',
    description_it: 'Mangiare sano non dovrebbe essere un sacrificio. Creiamo pasti che soddisfano.',
    order: 2,
  },
  {
    id: '4',
    icon: 'Utensils',
    title_en: 'Real Flavors',
    title_pt: 'Sabores Reais',
    title_fr: 'Vraies Saveurs',
    title_it: 'Sapori Veri',
    description_en: 'No bland salads here. We use bold spices, creative dressings, and unexpected combinations that excite your palate.',
    description_pt: 'Nada de saladas sem graça. Usamos especiarias ousadas e combinações criativas que encantam.',
    description_fr: 'Pas de salades fades ici. Nous utilisons des épices audacieuses et des combinaisons créatives.',
    description_it: 'Niente insalate insipide qui. Usiamo spezie audaci e combinazioni creative.',
    order: 3,
  },
];

const defaultStory: StoryContent = {
  title_en: 'Our Story',
  title_pt: 'Nossa História',
  title_fr: 'Notre Histoire',
  title_it: 'La Nostra Storia',
  paragraph1_en: 'The Happy Salad was born from a simple belief: eating healthy should make you happy, not deprived. Too often, "healthy food" meant boring, tasteless meals that left you unsatisfied.',
  paragraph1_pt: 'O Happy Salad nasceu de uma crença simples: comer saudável deve fazer você feliz, não privado. Muitas vezes, "comida saudável" significava refeições sem graça e sem sabor.',
  paragraph1_fr: 'The Happy Salad est né d\'une croyance simple: manger sainement devrait vous rendre heureux, pas privé. Trop souvent, la "nourriture saine" signifiait des repas ennuyeux.',
  paragraph1_it: 'The Happy Salad è nato da una semplice convinzione: mangiare sano dovrebbe renderti felice, non privato. Troppo spesso, il "cibo sano" significava pasti noiosi.',
  paragraph2_en: 'We set out to change that. Starting in Lisbon, we created a menu that proves fresh, nutritious food can be exciting, flavorful, and completely crave-worthy.',
  paragraph2_pt: 'Decidimos mudar isso. Começando em Lisboa, criamos um menu que prova que comida fresca e nutritiva pode ser emocionante e saborosa.',
  paragraph2_fr: 'Nous avons décidé de changer cela. En commençant à Lisbonne, nous avons créé un menu qui prouve que la nourriture fraîche peut être excitante.',
  paragraph2_it: 'Abbiamo deciso di cambiare questo. Partendo da Lisbona, abbiamo creato un menu che dimostra che il cibo fresco può essere emozionante.',
  paragraph3_en: 'Every salad, bowl, and wrap is crafted with intention — bold flavors, quality ingredients, and combinations that surprise and delight. Because you deserve food that\'s good for your body AND your soul.',
  paragraph3_pt: 'Cada salada, bowl e wrap é feito com intenção — sabores ousados, ingredientes de qualidade, e combinações que surpreendem. Porque você merece comida boa para o corpo E para a alma.',
  paragraph3_fr: 'Chaque salade, bowl et wrap est créé avec intention — des saveurs audacieuses, des ingrédients de qualité. Parce que vous méritez de la nourriture bonne pour le corps ET l\'âme.',
  paragraph3_it: 'Ogni insalata, bowl e wrap è creato con intenzione — sapori audaci, ingredienti di qualità. Perché meriti cibo buono per il corpo E l\'anima.',
  image1: '/images/concept/story-1.jpg',
  image2: '/images/concept/story-2.jpg',
  image3: '/images/concept/story-3.jpg',
};

const defaultCarbon: CarbonContent = {
  badge_en: '🌱 Coming Soon',
  badge_pt: '🌱 Em Breve',
  badge_fr: '🌱 Bientôt',
  badge_it: '🌱 Prossimamente',
  title_en: 'Know Your Carbon Footprint',
  title_pt: 'Conheça Sua Pegada de Carbono',
  title_fr: 'Connaissez Votre Empreinte Carbone',
  title_it: 'Conosci la Tua Impronta di Carbonio',
  description_en: 'We\'re working on bringing carbon footprint labels to every menu item. Because making informed choices about what we eat is one small way we can all contribute to a healthier planet.',
  description_pt: 'Estamos trabalhando para trazer rótulos de pegada de carbono para cada item do menu. Porque fazer escolhas informadas sobre o que comemos é uma pequena forma de contribuir para um planeta mais saudável.',
  description_fr: 'Nous travaillons à apporter des étiquettes d\'empreinte carbone à chaque article du menu. Parce que faire des choix éclairés sur ce que nous mangeons est une petite façon de contribuer à une planète plus saine.',
  description_it: 'Stiamo lavorando per portare etichette di impronta di carbonio a ogni articolo del menu. Perché fare scelte informate su ciò che mangiamo è un piccolo modo per contribuire a un pianeta più sano.',
  lowLabel_en: '🌱 Low Carbon',
  lowLabel_pt: '🌱 Baixo Carbono',
  lowLabel_fr: '🌱 Faible Carbone',
  lowLabel_it: '🌱 Basso Carbonio',
  mediumLabel_en: '🌿 Medium',
  mediumLabel_pt: '🌿 Médio',
  mediumLabel_fr: '🌿 Moyen',
  mediumLabel_it: '🌿 Medio',
  highLabel_en: '🍂 Higher',
  highLabel_pt: '🍂 Mais Alto',
  highLabel_fr: '🍂 Plus Élevé',
  highLabel_it: '🍂 Più Alto',
};

const defaultValuesHeader: ValuesHeader = {
  title_en: 'What We Stand For',
  title_pt: 'O Que Defendemos',
  title_fr: 'Ce Que Nous Défendons',
  title_it: 'Cosa Rappresentiamo',
  subtitle_en: 'These values guide everything we do, from sourcing ingredients to crafting your meal.',
  subtitle_pt: 'Estes valores guiam tudo o que fazemos, desde a seleção de ingredientes até a criação da sua refeição.',
  subtitle_fr: 'Ces valeurs guident tout ce que nous faisons, de la sélection des ingrédients à la création de votre repas.',
  subtitle_it: 'Questi valori guidano tutto ciò che facciamo, dalla selezione degli ingredienti alla creazione del tuo pasto.',
};

export default function ConceptPage() {
  const t = useTranslations('concept');
  const locale = useLocale();
  
  const [values, setValues] = useState<ValueCard[]>(defaultValues);
  const [story, setStory] = useState<StoryContent>(defaultStory);
  const [carbon, setCarbon] = useState<CarbonContent>(defaultCarbon);
  const [valuesHeader, setValuesHeader] = useState<ValuesHeader>(defaultValuesHeader);

  useEffect(() => {
    // Fetch values cards
    const fetchValues = async () => {
      try {
        const res = await fetch('/api/content/features?section=concept-values');
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            setValues(data);
          }
        }
      } catch (error) {
        console.error('Failed to fetch values:', error);
      }
    };

    // Fetch story content
    const fetchStory = async () => {
      try {
        const res = await fetch('/api/content/blocks?page=concept&section=story');
        if (res.ok) {
          const data = await res.json();
          if (data && data.title_en) {
            setStory({ ...defaultStory, ...data });
          }
        }
      } catch (error) {
        console.error('Failed to fetch story:', error);
      }
    };

    // Fetch carbon content
    const fetchCarbon = async () => {
      try {
        const res = await fetch('/api/content/blocks?page=concept&section=carbon');
        if (res.ok) {
          const data = await res.json();
          if (data && data.title_en) {
            setCarbon({ ...defaultCarbon, ...data });
          }
        }
      } catch (error) {
        console.error('Failed to fetch carbon:', error);
      }
    };

    // Fetch values header
    const fetchValuesHeader = async () => {
      try {
        const res = await fetch('/api/content/blocks?page=concept&section=values-header');
        if (res.ok) {
          const data = await res.json();
          if (data && data.title_en) {
            setValuesHeader({ ...defaultValuesHeader, ...data });
          }
        }
      } catch (error) {
        console.error('Failed to fetch values header:', error);
      }
    };

    fetchValues();
    fetchStory();
    fetchCarbon();
    fetchValuesHeader();
  }, []);

  // Helper to get localized content
  const getLocalized = <T extends Record<string, any>>(obj: T, field: string): string => {
    const key = `${field}_${locale}` as keyof T;
    const fallbackKey = `${field}_en` as keyof T;
    return (obj[key] as string) || (obj[fallbackKey] as string) || '';
  };

  return (
    <>
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center bg-brand-primary overflow-hidden">
        <div className="absolute inset-0">
          <Image
            src="/images/homepage/hero/hero-1.jpg"
            alt="Fresh ingredients"
            fill
            className="object-cover opacity-30"
          />
        </div>
        <div className="section-container relative z-10 py-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="badge badge-accent mb-4">{t('subtitle')}</span>
            <h1 className="heading-xl text-white mb-6">{t('heroTitle')}</h1>
            <p className="text-white/70 text-lg md:text-xl">{t('heroSubtitle')}</p>
          </motion.div>
        </div>
      </section>

      {/* Story Section */}
      <section className="page-section bg-white">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="heading-lg text-brand-primary mb-6">
                {getLocalized(story, 'title')}
              </h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>{getLocalized(story, 'paragraph1')}</p>
                <p>{getLocalized(story, 'paragraph2')}</p>
                <p>{getLocalized(story, 'paragraph3')}</p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div className="aspect-[4/5] relative rounded-2xl overflow-hidden shadow-brand">
                    <Image 
                      src={story.image1} 
                      alt="Fresh salad" 
                      fill 
                      className="object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/images/placeholder.jpg';
                      }}
                    />
                  </div>
                  <div className="aspect-square relative rounded-2xl overflow-hidden shadow-brand bg-brand-accent flex items-center justify-center">
                    <span className="text-6xl">🥗</span>
                  </div>
                </div>
                <div className="space-y-4 pt-8">
                  <div className="aspect-square relative rounded-2xl overflow-hidden shadow-brand">
                    <Image 
                      src={story.image2} 
                      alt="Healthy bowl" 
                      fill 
                      className="object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/images/placeholder.jpg';
                      }}
                    />
                  </div>
                  <div className="aspect-[4/5] relative rounded-2xl overflow-hidden shadow-brand">
                    <Image 
                      src={story.image3} 
                      alt="Delicious wrap" 
                      fill 
                      className="object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = '/images/placeholder.jpg';
                      }}
                    />
                  </div>
                </div>
              </div>
              <div className="absolute -bottom-6 -right-6 w-32 h-32 bg-brand-secondary rounded-full -z-10" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="page-section bg-brand-secondary">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="heading-lg text-brand-primary mb-4">
              {getLocalized(valuesHeader, 'title')}
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              {getLocalized(valuesHeader, 'subtitle')}
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.sort((a, b) => a.order - b.order).map((value, index) => {
              const IconComponent = iconMap[value.icon] || Leaf;
              
              return (
                <motion.div
                  key={value.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-brand transition-shadow"
                >
                  <div className="w-12 h-12 bg-brand-accent/20 rounded-xl flex items-center justify-center mb-4">
                    <IconComponent className="w-6 h-6 text-brand-accent" />
                  </div>
                  <h3 className="font-bold text-brand-primary mb-2">
                    {getLocalized(value, 'title')}
                  </h3>
                  <p className="text-gray-600 text-sm">
                    {getLocalized(value, 'description')}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Carbon Footprint Section */}
      <section className="page-section bg-brand-primary">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="badge badge-accent mb-4">
                {getLocalized(carbon, 'badge')}
              </span>
              <h2 className="heading-lg text-white mb-4">
                {getLocalized(carbon, 'title')}
              </h2>
              <p className="text-white/70 leading-relaxed mb-6">
                {getLocalized(carbon, 'description')}
              </p>
              <div className="flex flex-wrap gap-3">
                <span className="badge carbon-low">{getLocalized(carbon, 'lowLabel')}</span>
                <span className="badge carbon-medium">{getLocalized(carbon, 'mediumLabel')}</span>
                <span className="badge carbon-high">{getLocalized(carbon, 'highLabel')}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-square max-w-md mx-auto"
            >
              <div className="absolute inset-0 bg-brand-secondary/20 rounded-full" />
              <div className="absolute inset-8 bg-brand-secondary/30 rounded-full" />
              <div className="absolute inset-16 bg-brand-accent/20 rounded-full flex items-center justify-center">
                <Leaf className="w-16 h-16 text-brand-accent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section - Fetches content specific to concept page */}
      <CTASection page="concept" />
    </>
  );
}
