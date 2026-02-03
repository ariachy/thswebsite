import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import prisma from '@/lib/db';

async function checkAuth(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET, cookieName: 'next-auth.session-token' });
  return !!token;
}

const pageDefaults: Record<string, any> = {
  home: {
    title_en: 'The Happy Salad - Healthy Food Delivery in Lisbon',
    title_pt: 'The Happy Salad - Entrega de Comida Saudável em Lisboa',
    description_en: 'Fresh, healthy salads, wraps, and bowls delivered to your door in Lisbon. Made with locally sourced ingredients.',
    description_pt: 'Saladas frescas, wraps e bowls saudáveis entregues à sua porta em Lisboa. Feitos com ingredientes locais.',
  },
  menu: {
    title_en: 'Menu - The Happy Salad',
    title_pt: 'Menu - The Happy Salad',
    description_en: 'Explore our menu of fresh salads, wraps, soups, and healthy drinks. Something for everyone.',
    description_pt: 'Explore o nosso menu de saladas frescas, wraps, sopas e bebidas saudáveis.',
  },
  concept: {
    title_en: 'Our Concept - The Happy Salad',
    title_pt: 'O Nosso Conceito - The Happy Salad',
    description_en: 'Learn about our mission to bring healthy, sustainable food to Lisbon.',
    description_pt: 'Conheça a nossa missão de trazer comida saudável e sustentável a Lisboa.',
  },
  catering: {
    title_en: 'Catering - The Happy Salad',
    title_pt: 'Catering - The Happy Salad',
    description_en: 'Healthy catering for your events. Fresh salads and wraps for corporate and private gatherings.',
    description_pt: 'Catering saudável para os seus eventos. Saladas frescas e wraps para eventos corporativos e privados.',
  },
  blog: {
    title_en: 'Blog - The Happy Salad',
    title_pt: 'Blog - The Happy Salad',
    description_en: 'Tips, recipes, and news about healthy eating and sustainable living.',
    description_pt: 'Dicas, receitas e novidades sobre alimentação saudável e vida sustentável.',
  },
  contact: {
    title_en: 'Contact Us - The Happy Salad',
    title_pt: 'Contacte-nos - The Happy Salad',
    description_en: 'Get in touch with The Happy Salad. Visit us in Lisbon or send us a message.',
    description_pt: 'Entre em contacto com The Happy Salad. Visite-nos em Lisboa ou envie-nos uma mensagem.',
  },
};

export async function GET(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const seoEntries = await prisma.pageSEO.findMany();
    const globalOgSetting = await prisma.setting.findUnique({ where: { key: 'default_og_image' } }).catch(() => null);
    const globalOgImage = globalOgSetting ? JSON.parse(globalOgSetting.value) : '';

    const pages = Object.keys(pageDefaults).map(slug => {
      const existing = seoEntries.find(e => e.pageSlug === slug);
      const defaults = pageDefaults[slug];
      if (existing) {
        return { ...existing, _defaults: { ...defaults, ogImage: globalOgImage } };
      }
      return {
        id: '',
        pageSlug: slug,
        title_en: '', title_pt: '', title_fr: '', title_it: '',
        description_en: '', description_pt: '', description_fr: '', description_it: '',
        ogTitle_en: '', ogTitle_pt: '', ogTitle_fr: '', ogTitle_it: '',
        ogDescription_en: '', ogDescription_pt: '', ogDescription_fr: '', ogDescription_it: '',
        ogImage: '',
        _defaults: { ...defaults, ogImage: globalOgImage },
      };
    });

    return NextResponse.json({ pages, globalOgImage });
  } catch (error) {
    console.error('GET seo error:', error);
    return NextResponse.json({ pages: [], globalOgImage: '' });
  }
}

export async function PUT(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const body = await request.json();
    const { pageSlug, id: _id, _defaults, updatedAt, ...data } = body;
    if (!pageSlug) return NextResponse.json({ error: 'pageSlug required' }, { status: 400 });
    const seo = await prisma.pageSEO.upsert({
      where: { pageSlug },
      update: data,
      create: { pageSlug, ...data },
    });
    return NextResponse.json(seo);
  } catch (error) {
    console.error('PUT seo error:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!(await checkAuth(request))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    for (const [slug, defaults] of Object.entries(pageDefaults)) {
      const existing = await prisma.pageSEO.findUnique({ where: { pageSlug: slug } });
      if (!existing) {
        await prisma.pageSEO.create({
          data: {
            pageSlug: slug,
            title_en: (defaults as any).title_en || '',
            title_pt: (defaults as any).title_pt || '',
            description_en: (defaults as any).description_en || '',
            description_pt: (defaults as any).description_pt || '',
          },
        });
      }
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('POST seo init error:', error);
    return NextResponse.json({ error: 'Failed to initialize' }, { status: 500 });
  }
}
