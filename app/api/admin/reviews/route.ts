// ============================================
// FILE: app/api/admin/reviews/route.ts
// Admin API — Review Platforms
// GET: list all platforms + shuffle settings
// POST: create platform
// PUT: update platform or update settings
// DELETE: remove platform
// Rate limit: 30/min (matches all other admin routes)
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';
import { checkAuth } from '@/lib/auth';

// Simple in-memory rate limiter (matches pattern used across the project)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(key);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count++;
  return true;
}

function getIp(request: NextRequest): string {
  return (
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'anonymous'
  );
}

// Validate that a URL is safe — must be http:// or https://
// Blocks javascript:, data:, and other dangerous protocol injections
function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// GET — all platforms + shuffle messages
export async function GET(request: NextRequest) {
  if (!(await checkAuth(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!checkRateLimit(getIp(request), 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const platforms = await prisma.reviewPlatform.findMany({
      orderBy: { order: 'asc' },
    });

    const shuffleKeys = ['reviews_shuffle_1', 'reviews_shuffle_2', 'reviews_shuffle_3', 'nfc_enabled'];
    const settingRows = await prisma.setting.findMany({
      where: { key: { in: shuffleKeys } },
    });

    const settings: Record<string, string> = {};
    for (const row of settingRows) {
      settings[row.key] = row.value;
    }

    return NextResponse.json({ platforms, settings });
  } catch (error) {
    console.error('GET /api/admin/reviews error:', error);
    return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });
  }
}

// POST — create new platform
export async function POST(request: NextRequest) {
  if (!(await checkAuth(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!checkRateLimit(getIp(request), 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const {
      name, url, icon, color, active, order,
      description_en, description_pt, description_fr, description_it,
    } = body;

    if (!name || !url) {
      return NextResponse.json({ error: 'Name and URL are required' }, { status: 400 });
    }

    if (!isValidUrl(String(url))) {
      return NextResponse.json({ error: 'URL must start with https:// or http://' }, { status: 400 });
    }

    const platform = await prisma.reviewPlatform.create({
      data: {
        name: String(name).slice(0, 100),
        url: String(url).slice(0, 500),
        icon: icon ? String(icon).slice(0, 10) : null,
        color: color ? String(color).slice(0, 20) : '',
        active: active !== false,
        order: typeof order === 'number' ? order : 0,
        description_en: description_en ? String(description_en).slice(0, 300) : '',
        description_pt: description_pt ? String(description_pt).slice(0, 300) : '',
        description_fr: description_fr ? String(description_fr).slice(0, 300) : '',
        description_it: description_it ? String(description_it).slice(0, 300) : '',
      },
    });

    return NextResponse.json({ platform }, { status: 201 });
  } catch (error) {
    console.error('POST /api/admin/reviews error:', error);
    return NextResponse.json({ error: 'Failed to create' }, { status: 500 });
  }
}

// PUT — update platform or save settings
export async function PUT(request: NextRequest) {
  if (!(await checkAuth(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!checkRateLimit(getIp(request), 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const body = await request.json();

    // Update settings (shuffle messages)
    if (body.updateType === 'settings') {
      const { settings } = body;
      const allowed = ['reviews_shuffle_1', 'reviews_shuffle_2', 'reviews_shuffle_3', 'nfc_enabled'];

      for (const key of allowed) {
        if (key in settings) {
          await prisma.setting.upsert({
            where: { key },
            update: { value: String(settings[key]).slice(0, 200) },
            create: { key, value: String(settings[key]).slice(0, 200) },
          });
        }
      }

      return NextResponse.json({ success: true });
    }

    // Reorder
    if (body.updateType === 'reorder' && Array.isArray(body.items)) {
      await Promise.all(
        body.items.map((item: { id: string; order: number }) =>
          prisma.reviewPlatform.update({
            where: { id: item.id },
            data: { order: Number(item.order) },
          })
        )
      );
      return NextResponse.json({ success: true });
    }

    // Update single platform
    const {
      id, name, url, icon, color, active, order,
      description_en, description_pt, description_fr, description_it,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID required' }, { status: 400 });
    }

    if (url !== undefined && !isValidUrl(String(url))) {
      return NextResponse.json({ error: 'URL must start with https:// or http://' }, { status: 400 });
    }

    const data: Record<string, unknown> = {};
    if (name !== undefined) data.name = String(name).slice(0, 100);
    if (url !== undefined) data.url = String(url).slice(0, 500);
    if (icon !== undefined) data.icon = icon ? String(icon).slice(0, 10) : null;
    if (color !== undefined) data.color = String(color).slice(0, 20);
    if (active !== undefined) data.active = Boolean(active);
    if (order !== undefined) data.order = Number(order);
    if (description_en !== undefined) data.description_en = String(description_en).slice(0, 300);
    if (description_pt !== undefined) data.description_pt = String(description_pt).slice(0, 300);
    if (description_fr !== undefined) data.description_fr = String(description_fr).slice(0, 300);
    if (description_it !== undefined) data.description_it = String(description_it).slice(0, 300);

    const platform = await prisma.reviewPlatform.update({ where: { id }, data });
    return NextResponse.json({ platform });
  } catch (error) {
    console.error('PUT /api/admin/reviews error:', error);
    return NextResponse.json({ error: 'Failed to update' }, { status: 500 });
  }
}

// DELETE — remove platform
export async function DELETE(request: NextRequest) {
  if (!(await checkAuth(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  if (!checkRateLimit(getIp(request), 30, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID required' }, { status: 400 });
    }

    await prisma.reviewPlatform.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/admin/reviews error:', error);
    return NextResponse.json({ error: 'Failed to delete' }, { status: 500 });
  }
}
