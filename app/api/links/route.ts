// ============================================
// FILE: app/api/links/route.ts
// Public API - Happy Links page data
// ============================================

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { processHoursData, getDefaultHoursResponse } from '@/lib/hours-utils';
import { checkRateLimit, getClientIP, RATE_LIMITS } from '@/lib/rate-limit';

export async function GET(request: Request) {
  const ip = getClientIP(request);
  const rateCheck = checkRateLimit(`links:${ip}`, RATE_LIMITS.apiRead);
  if (!rateCheck.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  try {
    const [links, settings, businessHours, holidays, blogPosts] = await Promise.all([
      prisma.happyLink.findMany({ where: { active: true }, orderBy: { order: 'asc' } }),
      prisma.setting.findMany(),
      prisma.businessHours.findMany(),
      (() => {
        const now = new Date();
        const lisbonTime = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/Lisbon' }));
        return prisma.holidayHours.findMany({ where: { date: lisbonTime.toISOString().split('T')[0] } });
      })(),
      prisma.blogPost.findMany({
        where: { published: true, publishedAt: { not: null } },
        include: { tags: { where: { active: true }, orderBy: { name_en: 'asc' } } },
        orderBy: { publishedAt: 'desc' },
        take: 5,
      }),
    ]);

    const s: Record<string, string> = {};
    settings.forEach((setting) => {
      let val = setting.value;
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
      s[setting.key] = val;
    });

    let closingWarningHours = 2;
    const cw = s['hours_closing_warning_hours'];
    if (cw) { const p = parseFloat(cw); if (!isNaN(p) && p > 0) closingWarningHours = p; }

    let hoursData;
    try { hoursData = processHoursData(businessHours, holidays, closingWarningHours); }
    catch { hoursData = getDefaultHoursResponse(); }

    return NextResponse.json({
      links,

      appearance: {
        logo: s['links_logo'] || '/images/brand/logos/trademark-dark.png',
        bgColor: s['links_bg_color'] || '#ffffff',
        textColor: s['links_text_color'] || '#013036',
      },

      pageMeta: {
        title: s['links_page_title'] || 'The Happy Salad — Links',
        description: s['links_page_description'] || '',
      },

      tagline: {
        en: s['links_tagline_en'] || '', pt: s['links_tagline_pt'] || '',
        fr: s['links_tagline_fr'] || '', it: s['links_tagline_it'] || '',
      },

      wifi: {
        name: s['links_wifi_name'] || '',
        password: s['links_wifi_password'] || '',
      },

      promotions: [],

      blog: {
        count: parseInt(s['links_blog_count'] || '2'),
        posts: blogPosts,
      },

      sister: {
        enabled: s['links_sister_enabled'] === 'true',
        name: s['links_sister_name'] || '', url: s['links_sister_url'] || '',
        label_en: s['links_sister_label_en'] || 'Part of', label_pt: s['links_sister_label_pt'] || 'Parte de',
        label_fr: s['links_sister_label_fr'] || 'Fait partie de', label_it: s['links_sister_label_it'] || 'Parte di',
        group_en: s['links_sister_group_en'] || 'The Happy Conceito', group_pt: s['links_sister_group_pt'] || 'The Happy Conceito',
        group_fr: s['links_sister_group_fr'] || 'The Happy Conceito', group_it: s['links_sister_group_it'] || 'The Happy Conceito',
      },

      hours: hoursData,

      settings: {
        businessName: s['business_name'] || 'The Happy Salad',
        address: s['business_address'] || 'R. São Sebastião da Pedreira 51 C',
        city: s['city'] || 'Lisboa',
        googleMapsLink: s['google_maps_link'] || s['googleMapsUrl'] || '',
        temporarilyClosed: s['temporarily_closed'] === 'true',
      },
    });
  } catch (error) {
    console.error('Failed to fetch links data:', error);
    return NextResponse.json({ error: 'Failed to load' }, { status: 500 });
  }
}
