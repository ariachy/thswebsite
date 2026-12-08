// ============================================
// FILE: app/thehappylinks/layout.tsx
// Standalone layout — dynamic title, tracking + consent
// ============================================

import type { Metadata } from 'next';
import { prisma } from '@/lib/db';
import TrackingScripts from '@/components/shared/TrackingScripts';

export async function generateMetadata(): Promise<Metadata> {
  try {
    const settings = await prisma.setting.findMany({
      where: { key: { in: ['links_page_title', 'links_page_description'] } },
    });
    const s: Record<string, string> = {};
    settings.forEach((v) => { s[v.key] = v.value.replace(/^["']|["']$/g, ''); });

    return {
      title: s['links_page_title'] || 'The Happy Salad — Links',
      description: s['links_page_description'] || 'All our links in one place.',
      robots: { index: true, follow: true },
    };
  } catch {
    return {
      title: 'The Happy Salad — Links',
      description: 'All our links in one place.',
      robots: { index: true, follow: true },
    };
  }
}

export default function HappyLinksLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <TrackingScripts />
    </>
  );
}
