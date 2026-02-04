/**
 * SMART IMAGE UPLOAD API
 * 
 * POST /api/admin/upload
 * 
 * Features:
 * - Auto-detects folder based on context (page, section, category)
 * - Converts to WebP
 * - Optimizes size based on image type
 * - Generates thumbnails
 * - Smart delete of replaced images
 * 
 * Request (multipart/form-data):
 *   - file: The image file
 *   - page: Page context (homepage, concept, menu, etc.)
 *   - section: Section context (hero, items, etc.)
 *   - category: Optional category slug (for menu items)
 *   - replaceImage: Optional path of image to replace
 * 
 * Response:
 *   {
 *     success: true,
 *     path: "/images/homepage/hero/banner.webp",
 *     thumbnailPath: "/images/homepage/hero/thumbnail/banner.webp",
 *     originalSize: 2048000,
 *     optimizedSize: 150000,
 *     folder: "homepage/hero"
 *   }
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import sharp from 'sharp';
import {
  validateUpload,
  getTargetFolder,
  processImage,
  smartDelete,
} from '@/lib/image-utils';

export async function POST(request: NextRequest) {
  try {
    // 1. Check authentication
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // 2. Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const page = formData.get('page') as string || 'uploads';
    const section = formData.get('section') as string || 'general';
    const category = formData.get('category') as string | null;
    const replaceImage = formData.get('replaceImage') as string | null;

    // 3. Validate file
    if (!file) {
      return NextResponse.json(
        { success: false, error: 'No file provided' },
        { status: 400 }
      );
    }

    const validation = validateUpload(file);
    if (!validation.valid) {
      return NextResponse.json(
        { success: false, error: validation.error },
        { status: 400 }
      );
    }

    // 4. Verify it's actually an image using Sharp
    const buffer = Buffer.from(await file.arrayBuffer());
    try {
      await sharp(buffer).metadata();
    } catch {
      return NextResponse.json(
        { success: false, error: 'Invalid image file' },
        { status: 400 }
      );
    }

    // 5. Determine target folder
    const folder = getTargetFolder(page, section, category || undefined);

    // 6. Process and optimize image
    const result = await processImage(buffer, {
      folder,
      filename: file.name,
      generateThumbnail: true,
    });

    // 7. Handle replacement (smart delete old image)
    let deletionResult = null;
    if (replaceImage && replaceImage !== result.mainPath) {
      deletionResult = await smartDelete(replaceImage);
    }

    // 8. Return success response
    return NextResponse.json({
      success: true,
      path: result.mainPath,
      thumbnailPath: result.thumbnailPath,
      originalSize: result.originalSize,
      optimizedSize: result.optimizedSize,
      compressionRatio: Math.round((1 - result.optimizedSize / result.originalSize) * 100),
      folder,
      replaced: deletionResult ? {
        deleted: deletionResult.deleted,
        reason: deletionResult.reason,
      } : null,
    });

  } catch (error: any) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Upload failed' },
      { status: 500 }
    );
  }
}

// GET: List images in a folder
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = searchParams.get('page');
    const section = searchParams.get('section');
    const category = searchParams.get('category');

    if (!page || !section) {
      return NextResponse.json(
        { error: 'page and section are required' },
        { status: 400 }
      );
    }

    const folder = getTargetFolder(page, section, category || undefined);
    const fs = require('fs');
    const path = require('path');
    const imagesDir = path.join(process.cwd(), 'public', 'images', folder);

    if (!fs.existsSync(imagesDir)) {
      return NextResponse.json({ images: [], folder });
    }

    const files = fs.readdirSync(imagesDir).filter((f: string) => {
      const filePath = path.join(imagesDir, f);
      return fs.statSync(filePath).isFile() && !f.startsWith('.');
    });

    const images = files.map((filename: string) => ({
      name: filename,
      path: `/images/${folder}/${filename}`,
      thumbnailPath: `/images/${folder}/thumbnail/${filename}`,
    }));

    return NextResponse.json({ images, folder });

  } catch (error: any) {
    console.error('List images error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE: Remove an image
export async function DELETE(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const imagePath = searchParams.get('path');
    const force = searchParams.get('force') === 'true';

    if (!imagePath) {
      return NextResponse.json(
        { error: 'Image path is required' },
        { status: 400 }
      );
    }

    const result = await smartDelete(imagePath, { force });

    if (result.deleted) {
      return NextResponse.json({
        success: true,
        message: result.reason,
      });
    } else {
      return NextResponse.json({
        success: false,
        error: result.reason,
        usageCount: result.usageCount,
      }, { status: 400 });
    }

  } catch (error: any) {
    console.error('Delete error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
