import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import sharp from 'sharp';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { checkRateLimit, getClientIP, RATE_LIMITS } from '@/lib/rate-limit';

// Maximum file size: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Allowed file types (whitelist approach)
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Allowed file extensions
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

// Image optimization settings
const OPTIMIZATION_CONFIG = {
  menu: { width: 800, height: 800, quality: 85 },
  gallery: { width: 1200, height: 1200, quality: 85 },
  thumbnail: { width: 400, height: 400, quality: 80 },
};

/**
 * Sanitize filename to prevent path traversal and other attacks
 */
function sanitizeFilename(filename: string): string {
  // Remove path components
  const baseName = path.basename(filename);
  
  // Remove special characters, keep only alphanumeric, dash, underscore, dot
  const sanitized = baseName.replace(/[^a-zA-Z0-9.-]/g, '-');
  
  // Remove multiple consecutive dashes
  return sanitized.replace(/-+/g, '-').toLowerCase();
}

/**
 * Validate file extension
 */
function isValidExtension(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return ALLOWED_EXTENSIONS.includes(ext);
}

export async function POST(request: NextRequest) {
  try {
    // ========================================
    // 1. AUTHENTICATION CHECK
    // ========================================
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // ========================================
    // 2. RATE LIMITING
    // ========================================
    const clientIP = getClientIP(request);
    const rateLimitResult = checkRateLimit(`upload:${clientIP}`, RATE_LIMITS.upload);
    
    if (!rateLimitResult.allowed) {
      return NextResponse.json(
        { error: 'Too many uploads. Please try again later.' },
        { 
          status: 429,
          headers: {
            'Retry-After': Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000).toString(),
          },
        }
      );
    }

    // ========================================
    // 3. PARSE FORM DATA
    // ========================================
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const type = (formData.get('type') as string) || 'menu';
    const folder = (formData.get('folder') as string) || 'uploads';

    // ========================================
    // 4. VALIDATE FILE EXISTS
    // ========================================
    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    // ========================================
    // 5. VALIDATE FILE TYPE (MIME)
    // ========================================
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Allowed: JPEG, PNG, WebP, GIF' },
        { status: 400 }
      );
    }

    // ========================================
    // 6. VALIDATE FILE EXTENSION
    // ========================================
    if (!isValidExtension(file.name)) {
      return NextResponse.json(
        { error: 'Invalid file extension' },
        { status: 400 }
      );
    }

    // ========================================
    // 7. VALIDATE FILE SIZE
    // ========================================
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'File too large. Maximum size: 10MB' },
        { status: 400 }
      );
    }

    // ========================================
    // 8. SANITIZE FOLDER NAME (prevent path traversal)
    // ========================================
    const safeFolder = folder.replace(/[^a-zA-Z0-9-_]/g, '');
    
    // Create upload directory if needed
    const uploadDir = path.join(process.cwd(), 'public', 'images', safeFolder);
    if (!existsSync(uploadDir)) {
      await mkdir(uploadDir, { recursive: true });
    }

    // ========================================
    // 9. GENERATE SAFE FILENAME
    // ========================================
    const timestamp = Date.now();
    const sanitizedName = sanitizeFilename(path.parse(file.name).name);
    const filename = `${sanitizedName}-${timestamp}.webp`;

    // ========================================
    // 10. READ AND VALIDATE IMAGE DATA
    // ========================================
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Verify image is valid by reading metadata
    try {
      await sharp(buffer).metadata();
    } catch {
      return NextResponse.json(
        { error: 'Invalid or corrupted image file' },
        { status: 400 }
      );
    }

    // ========================================
    // 11. OPTIMIZE AND SAVE IMAGE
    // ========================================
    const config = OPTIMIZATION_CONFIG[type as keyof typeof OPTIMIZATION_CONFIG] || OPTIMIZATION_CONFIG.menu;

    const optimizedBuffer = await sharp(buffer)
      .resize(config.width, config.height, {
        fit: 'cover',
        position: 'center',
      })
      .webp({ quality: config.quality })
      .toBuffer();

    const filePath = path.join(uploadDir, filename);
    await writeFile(filePath, optimizedBuffer);

    // Create thumbnail
    const thumbnailFilename = `${sanitizedName}-${timestamp}-thumb.webp`;
    const thumbnailBuffer = await sharp(buffer)
      .resize(OPTIMIZATION_CONFIG.thumbnail.width, OPTIMIZATION_CONFIG.thumbnail.height, {
        fit: 'cover',
        position: 'center',
      })
      .webp({ quality: OPTIMIZATION_CONFIG.thumbnail.quality })
      .toBuffer();

    const thumbnailPath = path.join(uploadDir, thumbnailFilename);
    await writeFile(thumbnailPath, thumbnailBuffer);

    // ========================================
    // 12. RETURN PUBLIC URLS (no internal paths)
    // ========================================
    return NextResponse.json({
      success: true,
      url: `/images/${safeFolder}/${filename}`,
      thumbnail: `/images/${safeFolder}/${thumbnailFilename}`,
    });

  } catch (error) {
    // Log error server-side only (never expose to client)
    console.error('Upload error:', error);
    
    // Return generic error message
    return NextResponse.json(
      { error: 'Failed to upload file. Please try again.' },
      { status: 500 }
    );
  }
}
