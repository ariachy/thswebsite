import { prisma } from '@/lib/db';
import { getTranslations } from 'next-intl/server';
import MenuClient from '@/components/menu/MenuClient';

// Fetch all menu data
async function getMenuData() {
  const [categories, dietaryTags, allergens, settings] = await Promise.all([
    // Categories with items (excluding "all", only active)
    prisma.category.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
      include: {
        items: {
          where: { available: true },
          orderBy: { order: 'asc' },
          include: {
            dietaryTags: {
              where: { active: true },
              orderBy: { order: 'asc' },
            },
            allergens: {
              where: { active: true },
              orderBy: { order: 'asc' },
            },
          },
        },
      },
    }),
    // Active dietary tags that are used by at least one item
    prisma.dietaryTag.findMany({
      where: { 
        active: true,
        items: { some: { available: true } }
      },
      orderBy: { order: 'asc' },
    }),
    // Active allergens that are used by at least one item
    prisma.allergen.findMany({
      where: { 
        active: true,
        items: { some: { available: true } }
      },
      orderBy: { order: 'asc' },
    }),
    // Settings
    prisma.setting.findMany({
      where: {
        key: {
          in: [
            'menu_show_prices',
            'menu_show_nutrition',
            'ordering_enabled',
            'ordering_url',
            'ordering_button_text_en',
            'ordering_button_text_pt',
            'ordering_button_text_fr',
            'ordering_button_text_it',
          ],
        },
      },
    }),
  ]);

  // Parse settings into object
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

export default async function MenuPage({
  params: { locale },
}: {
  params: { locale: string };
}) {
  const [data, t] = await Promise.all([
    getMenuData(),
    getTranslations('menu'),
  ]);

  return (
    <main className="min-h-screen bg-gray-50">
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
