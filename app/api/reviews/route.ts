// ============================================
// FILE: app/api/reviews/route.ts
// Public API — active review platforms + shuffle messages
// GET: returns active platforms ordered by display order
// Rate limit: 60/min (matches /api/hours pattern)
// ============================================

import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Simple in-memory rate limiter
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

export async function GET(request: NextRequest) {
  const ip =
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    request.headers.get('x-real-ip') ??
    'anonymous';

  if (!checkRateLimit(ip, 60, 60_000)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  try {
    const platforms = await prisma.reviewPlatform.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });

    const shuffleKeys = ['reviews_shuffle_1', 'reviews_shuffle_2', 'reviews_shuffle_3'];
    const settingRows = await prisma.setting.findMany({
      where: { key: { in: shuffleKeys } },
    });

    const shuffleMessages = shuffleKeys
      .map((k) => settingRows.find((r) => r.key === k)?.value)
      .filter(Boolean) as string[];

    return NextResponse.json(
      { platforms, shuffleMessages },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );
  } catch (error) {
    console.error('GET /api/reviews error:', error);
    return NextResponse.json({ platforms: [], shuffleMessages: [] }, { status: 500 });
  }
}
