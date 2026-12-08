// ============================================
// FILE: app/api/admin/links/route.ts
// Admin API - CRUD for Happy Links + Settings
// v5: textColor support, wifi/blog as link types
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import { getSessionFromRequest } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { checkRateLimit, getClientIP, RATE_LIMITS } from '@/lib/rate-limit';

async function requireAuth(request: NextRequest) {
  const session = await getSessionFromRequest(request);
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return null;
}

// GET - Fetch all links + settings
export async function GET(request: NextRequest) {
  const err = await requireAuth(request);
  if (err) return err;

  try {
    const [links, settings] = await Promise.all([
      prisma.happyLink.findMany({ orderBy: { order: 'asc' } }),
      prisma.setting.findMany({ where: { key: { startsWith: 'links_' } } }),
    ]);

    const settingsMap: Record<string, string> = {};
    settings.forEach((s) => {
      let val = s.value;
      if (val.startsWith('"') && val.endsWith('"')) val = val.slice(1, -1);
      if (val.startsWith("'") && val.endsWith("'")) val = val.slice(1, -1);
      settingsMap[s.key] = val;
    });

    return NextResponse.json({ links, settings: settingsMap });
  } catch (error: any) {
    console.error('GET links error:', error?.message);
    return NextResponse.json({ error: 'Failed to fetch links' }, { status: 500 });
  }
}

// POST - Create a new link
export async function POST(request: NextRequest) {
  const err = await requireAuth(request);
  if (err) return err;

  const ip = getClientIP(request);
  const rateCheck = checkRateLimit(`admin-links:${ip}`, RATE_LIMITS.apiWrite);
  if (!rateCheck.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  try {
    const body = await request.json();

    const maxOrder = await prisma.happyLink.findFirst({
      orderBy: { order: 'desc' },
      select: { order: true },
    });

    const link = await prisma.happyLink.create({
      data: {
        type: body.type || 'button',
        title_en: body.title_en || '',
        title_pt: body.title_pt || '',
        title_fr: body.title_fr || '',
        title_it: body.title_it || '',
        url: body.url || '',
        icon: body.icon || null,
        color: body.color || '',
        textColor: body.textColor || '',
        order: body.order ?? (maxOrder?.order ?? 0) + 1,
        active: body.active ?? true,
        openNewTab: body.openNewTab ?? true,
      },
    });

    return NextResponse.json(link);
  } catch (error: any) {
    console.error('POST link error:', error?.message);
    return NextResponse.json({ error: 'Failed to create link' }, { status: 500 });
  }
}

// PUT - Update link, reorder, or save settings
export async function PUT(request: NextRequest) {
  const err = await requireAuth(request);
  if (err) return err;

  const ip = getClientIP(request);
  const rateCheck = checkRateLimit(`admin-links:${ip}`, RATE_LIMITS.apiWrite);
  if (!rateCheck.allowed) return NextResponse.json({ error: 'Too many requests' }, { status: 429 });

  try {
    const body = await request.json();

    // Save settings
    if (body.updateType === 'settings') {
      const { settings } = body;
      if (settings && typeof settings === 'object') {
        for (const [key, value] of Object.entries(settings)) {
          if (key.startsWith('links_')) {
            await prisma.setting.upsert({
              where: { key },
              update: { value: String(value) },
              create: { key, value: String(value) },
            });
          }
        }
      }
      return NextResponse.json({ success: true });
    }

    // Reorder links
    if (body.updateType === 'reorder' && Array.isArray(body.items)) {
      for (const item of body.items) {
        await prisma.happyLink.update({
          where: { id: item.id },
          data: { order: item.order },
        });
      }
      return NextResponse.json({ success: true });
    }

    // Update single link
    if (!body.id) return NextResponse.json({ error: 'Link ID required' }, { status: 400 });

    const link = await prisma.happyLink.update({
      where: { id: body.id },
      data: {
        ...(body.type !== undefined && { type: body.type }),
        ...(body.title_en !== undefined && { title_en: body.title_en }),
        ...(body.title_pt !== undefined && { title_pt: body.title_pt }),
        ...(body.title_fr !== undefined && { title_fr: body.title_fr }),
        ...(body.title_it !== undefined && { title_it: body.title_it }),
        ...(body.url !== undefined && { url: body.url }),
        ...(body.icon !== undefined && { icon: body.icon }),
        ...(body.color !== undefined && { color: body.color }),
        ...(body.textColor !== undefined && { textColor: body.textColor }),
        ...(body.order !== undefined && { order: body.order }),
        ...(body.active !== undefined && { active: body.active }),
        ...(body.openNewTab !== undefined && { openNewTab: body.openNewTab }),
      },
    });

    return NextResponse.json(link);
  } catch (error: any) {
    console.error('PUT link error:', error?.message);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

// DELETE - Remove a link
export async function DELETE(request: NextRequest) {
  const err = await requireAuth(request);
  if (err) return err;

  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');
    if (!id) { const body = await request.json().catch(() => ({})); id = body.id; }
    if (!id) return NextResponse.json({ error: 'Link ID required' }, { status: 400 });

    await prisma.happyLink.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('DELETE link error:', error?.message);
    return NextResponse.json({ error: 'Failed to delete link' }, { status: 500 });
  }
}
