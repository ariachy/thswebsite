import { NextRequest, NextResponse } from 'next/server';
import path from 'path';
import { promises as fs } from 'fs';

// Serves photos that were uploaded through the admin AFTER the app started.
//
// Why this exists: the app only knows the files that were in /public when it
// last started. The web server (LiteSpeed) serves any file directly, but the
// image resizer (/_next/image) asks the app itself for relative paths, got
// "not found" for a new upload and answered "isn't a valid image". Files that
// existed at start-up never reach this route (the static file wins); a file
// added later falls through to here and is read from disk.

export const dynamic = 'force-dynamic';

const IMAGES_DIR = path.join(process.cwd(), 'public', 'images');

const TYPES: Record<string, string> = {
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

export async function GET(_request: NextRequest, { params }: { params: { path: string[] } }) {
  const parts = params.path || [];
  // Only plain file names inside public/images: no "..", no hidden files
  if (parts.length === 0 || parts.some((p) => !p || p.startsWith('.') || p.includes('..') || p.includes('/') || p.includes('\\'))) {
    return new NextResponse('Not found', { status: 404 });
  }

  const filePath = path.join(IMAGES_DIR, ...parts);
  const type = TYPES[path.extname(filePath).toLowerCase()];
  if (!type || !filePath.startsWith(IMAGES_DIR + path.sep)) {
    return new NextResponse('Not found', { status: 404 });
  }

  try {
    const data = await fs.readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        'Content-Type': type,
        'Content-Length': String(data.length),
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch {
    return new NextResponse('Not found', { status: 404 });
  }
}
