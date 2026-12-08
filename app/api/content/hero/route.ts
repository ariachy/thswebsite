import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db';

// Always answer with live data. Without this line Next.js saves the response
// once, at build time, and keeps serving that copy until the next build.
export const dynamic = 'force-dynamic';

// GET /api/content/hero - Get active hero slides (public, no auth)
export async function GET(request: NextRequest) {
  try {
    const slides = await prisma.heroSlide.findMany({
      where: { active: true },
      orderBy: { order: 'asc' },
    });

    // Transform to match component interface
    const transformed = slides.map((slide) => ({
      id: slide.id,
      backgroundImage: slide.backgroundImage,
      headline_en: slide.headline_en,
      headline_pt: slide.headline_pt,
      headline_fr: slide.headline_fr,
      headline_it: slide.headline_it,
      descriptionLine1_en: slide.description1_en,
      descriptionLine1_pt: slide.description1_pt,
      descriptionLine1_fr: slide.description1_fr,
      descriptionLine1_it: slide.description1_it,
      descriptionLine2_en: slide.description2_en,
      descriptionLine2_pt: slide.description2_pt,
      descriptionLine2_fr: slide.description2_fr,
      descriptionLine2_it: slide.description2_it,
      button1Label_en: slide.button1Label_en,
      button1Label_pt: slide.button1Label_pt,
      button1Label_fr: slide.button1Label_fr,
      button1Label_it: slide.button1Label_it,
      button1Link: slide.button1Link,
      button1Active: slide.button1Active,
      button2Label_en: slide.button2Label_en,
      button2Label_pt: slide.button2Label_pt,
      button2Label_fr: slide.button2Label_fr,
      button2Label_it: slide.button2Label_it,
      button2Link: slide.button2Link,
      button2Active: slide.button2Active,
      order: slide.order,
    }));

    return NextResponse.json(transformed);
  } catch (error: any) {
    console.error('GET hero slides error:', error?.message);
    return NextResponse.json([]);
  }
}
