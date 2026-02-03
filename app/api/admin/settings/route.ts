import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/db';

async function checkAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

const defaultSettings: Record<string, string | boolean | number> = {
  business_name: 'The Happy Salad',
  business_email: 'info@thehappysalad.com',
  business_phone: '',
  business_address: 'R. São Sebastião da Pedreira 51 C, 1050-208 Lisboa',
  business_hours: 'Monday - Sunday\n12:00 - 22:00',
  social_instagram: '', social_facebook: '', social_tiktok: '',
  ordering_enabled: false, ordering_url: '',
  ordering_button_en: 'Order Now', ordering_button_pt: 'Pedir Agora',
  ordering_button_fr: 'Commander', ordering_button_it: 'Ordina Ora',
  show_prices: true, price_format: '€0.00',
  show_new_badges: true, show_discounted_prices: true,
  show_nutrition_facts: false, show_carbon_footprint: false,
  language_en: true, language_pt: true, language_fr: false, language_it: false,
  default_language: 'en', default_og_image: '', google_maps_url: '',
};

export async function GET(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const settings = await prisma.setting.findMany();
    const settingsObj: Record<string, any> = { ...defaultSettings };
    settings.forEach(s => {
      try { settingsObj[s.key] = JSON.parse(s.value); } catch { settingsObj[s.key] = s.value; }
    });
    return NextResponse.json(settingsObj);
  } catch (error) {
    console.error('GET settings error:', error);
    return NextResponse.json(defaultSettings);
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const updates = Object.entries(body).map(([key, value]) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: JSON.stringify(value) },
        create: { key, value: JSON.stringify(value) },
      })
    );
    await Promise.all(updates);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('PUT settings error:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}
