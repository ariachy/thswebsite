import { Metadata } from 'next';
import { brandedTitle, socialMeta } from '@/lib/seo';
import { prisma } from '@/lib/db';
import { getTranslations } from 'next-intl/server';
import { getPageSEO } from '@/lib/data';
import MenuClient from '@/components/menu/MenuClient';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://thehappysalad.com';

const seoDefaults: Record<string, Record<string, string>> = {
  en: { title: 'Menu | The Happy Salad', description: 'Explore our menu of fresh salads, wraps, soups, and healthy drinks in Lisbon.' },
  pt: { title: 'Menu | The Happy Salad', description: 'Explore o nosso menu de saladas frescas, wraps, sopas e bebidas saudáveis em Lisboa.' },
  fr: { title: 'Menu | The Happy Salad', description: 'Explorez notre menu de salades fraîches, wraps, soupes et boissons saines à Lisbonne.' },
  it: { title: 'Menu | The Happy Salad', description: 'Esplora il nostro menu di insalate fresche, wraps, zuppe e bevande salutari a Lisbona.' },
};

export async function generateMetadata({ params }: { params: { locale: string } }): Promise<Metadata> {
  const locale = params.locale || 'en';
  const seo = await getPageSEO('menu');
  const localeTitle = seo?.[`title_${locale}` as keyof typeof seo] as string;
  const localeDesc = seo?.[`description_${locale}` as keyof typeof seo] as string;
  const fallback = seoDefaults[locale] || seoDefaults.en;

  const pageTitle = localeTitle || fallback.title;
  const pageDescription = localeDesc || fallback.description;

  return {
    title: brandedTitle(pageTitle),
    description: pageDescription,
    alternates: {
      canonical: `${BASE_URL}/${locale}/menu`,
      languages: { en: `${BASE_URL}/en/menu`, pt: `${BASE_URL}/pt/menu`, fr: `${BASE_URL}/fr/menu`, it: `${BASE_URL}/it/menu`, 'x-default': `${BASE_URL}/en/menu` },
    },
    ...socialMeta({
      title: pageTitle,
      description: pageDescription,
      url: `${BASE_URL}/${locale}/menu`,
      image: seo?.ogImage,
    }),
  };
}

async function getMenuData() {
  const [categories, dietaryTags, allergens, settings] = await Promise.all([
    prisma.category.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
      include: {
        items: {
          where: { available: true },
          orderBy: { order: 'asc' },
          include: {
            dietaryTags: { where: { active: true }, orderBy: { order: 'asc' } },
            allergens: { where: { active: true }, orderBy: { order: 'asc' } },
          },
        },
      },
    }),
    prisma.dietaryTag.findMany({
      where: { active: true, items: { some: { available: true } } },
      orderBy: { order: 'asc' },
    }),
    prisma.allergen.findMany({
      where: { active: true, items: { some: { available: true } } },
      orderBy: { order: 'asc' },
    }),
    prisma.setting.findMany({
      where: {
        key: {
          in: [
            'menu_show_prices', 'menu_show_nutrition',
            'ordering_enabled', 'ordering_url',
            'ordering_button_text_en', 'ordering_button_text_pt',
            'ordering_button_text_fr', 'ordering_button_text_it',
          ],
        },
      },
    }),
  ]);

  const settingsMap = settings.reduce((acc, s) => {
    acc[s.key] = s.value;
    return acc;
  }, {} as Record<string, string>);

  return {
    categories,
    dietaryTags,
    allergens,
    menuSettings: {
      showPrices: settingsMap['menu_show_prices'] !== 'false',
      showNutrition: settingsMap['menu_show_nutrition'] !== 'false',
    },
    orderingSettings: {
      enabled: settingsMap['ordering_enabled'] === 'true',
      url: settingsMap['ordering_url'] || '',
      buttonText: {
        en: settingsMap['ordering_button_text_en'] || 'Order Now',
        pt: settingsMap['ordering_button_text_pt'] || 'Pedir Agora',
        fr: settingsMap['ordering_button_text_fr'] || 'Commander',
        it: settingsMap['ordering_button_text_it'] || 'Ordina Ora',
      },
    },
  };
}

// The whole menu (every category, dish, description and price) as structured
// data, so search engines and AI assistants can read it without clicking tabs.
// Built from the same live data as the page, in the page's language.
interface SchemaItem {
  price: number;
  image: string | null;
  dietaryTags: { slug: string }[];
}

interface SchemaCategory {
  slug: string;
  items: SchemaItem[];
}

function buildMenuSchema(categories: SchemaCategory[], locale: string, showPrices: boolean) {
  // Reads the name or description in the page's language, English as fallback
  const text = (obj: unknown, field: string) => {
    const row = obj as Record<string, unknown>;
    return String(row[`${field}_${locale}`] || row[`${field}_en`] || '').trim();
  };
  const menuUrl = `${BASE_URL}/${locale}/menu`;
  const diets: Record<string, string> = {
    vegan: 'https://schema.org/VeganDiet',
    vegetarian: 'https://schema.org/VegetarianDiet',
  };

  return {
    '@context': 'https://schema.org',
    '@type': 'Restaurant',
    '@id': `${BASE_URL}/#restaurant`,
    name: 'The Happy Salad',
    url: BASE_URL,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'R. São Sebastião da Pedreira 51 C',
      addressLocality: 'Lisboa',
      postalCode: '1050-208',
      addressCountry: 'PT',
    },
    hasMenu: {
      '@type': 'Menu',
      '@id': `${menuUrl}#menu`,
      url: menuUrl,
      inLanguage: locale,
      hasMenuSection: categories
        .filter((category) => category.items.length > 0)
        .map((category) => ({
          '@type': 'MenuSection',
          name: text(category, 'name'),
          url: `${menuUrl}#${category.slug}`,
          hasMenuItem: category.items.map((item) => {
            const description = text(item, 'description');
            const suitable = item.dietaryTags.map((tag) => diets[tag.slug]).filter(Boolean);
            return {
              '@type': 'MenuItem',
              name: text(item, 'name'),
              ...(description ? { description } : {}),
              ...(item.image ? { image: item.image.startsWith('http') ? item.image : `${BASE_URL}${item.image}` } : {}),
              ...(showPrices && item.price > 0
                ? { offers: { '@type': 'Offer', price: item.price.toFixed(2), priceCurrency: 'EUR' } }
                : {}),
              ...(suitable.length > 0 ? { suitableForDiet: suitable } : {}),
            };
          }),
        })),
    },
  };
}

export default async function MenuPage({ params: { locale } }: { params: { locale: string } }) {
  const [data, t] = await Promise.all([getMenuData(), getTranslations('menu')]);
  const menuSchema = buildMenuSchema(data.categories, locale, data.menuSettings.showPrices);

  return (
    <main className="min-h-screen bg-gray-50">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(menuSchema).replace(/</g, '\\u003c') }}
      />
      <MenuClient
        categories={data.categories}
        dietaryTags={data.dietaryTags}
        allergens={data.allergens}
        locale={locale}
        menuSettings={data.menuSettings}
        orderingSettings={data.orderingSettings}
      />
    </main>
  );
}
