import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import path from 'path';
import fs from 'fs/promises';
import sharp from 'sharp';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Optimization settings per folder
const SETTINGS: Record<string, { maxWidth: number; quality: number }> = {
  blog: { maxWidth: 1200, quality: 85 },
  menu: { maxWidth: 800, quality: 85 },
  gallery: { maxWidth: 1600, quality: 90 },
  default: { maxWidth: 1200, quality: 85 },
};

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const folder = (formData.get('folder') as string) || 'uploads';

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json({ error: 'File too large (max 10MB)' }, { status: 400 });
    }

    const settings = SETTINGS[folder] || SETTINGS.default;
    const uploadDir = path.join(process.cwd(), 'public', 'images', folder);
    await fs.mkdir(uploadDir, { recursive: true });

    // Generate filename
    const timestamp = Date.now();
    const ext = path.extname(file.name);
    const sanitizedName = path.basename(file.name, ext)
      .replace(/[^a-zA-Z0-9-_]/g, '-')
      .substring(0, 50);
    const filename = `${sanitizedName}-${timestamp}.webp`;
    const filepath = path.join(uploadDir, filename);

    // Process image
    const buffer = Buffer.from(await file.arrayBuffer());
    let image = sharp(buffer);
    const metadata = await image.metadata();

    if (!metadata.width || !metadata.height) {
      return NextResponse.json({ error: 'Invalid image' }, { status: 400 });
    }

    // Resize if too large
    if (metadata.width > settings.maxWidth) {
      image = image.resize(settings.maxWidth, null, {
        withoutEnlargement: true,
        fit: 'inside',
      });
    }

    // Convert to WebP
    const optimizedBuffer = await image
      .webp({ quality: settings.quality })
      .toBuffer();

    await fs.writeFile(filepath, optimizedBuffer);

    const stats = await fs.stat(filepath);
    const savings = Math.round((1 - stats.size / file.size) * 100);

    console.log(`Optimized: ${file.name} -> ${filename} (${savings}% smaller)`);

    return NextResponse.json({
      url: `/images/${folder}/${filename}`,
      filename,
      originalSize: file.size,
      optimizedSize: stats.size,
      savings: `${savings}%`,
    });
  } catch (error: any) {
    console.error('Upload error:', error?.message);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
