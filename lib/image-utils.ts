/**
 * IMAGE UTILITIES
 * 
 * Shared functions for image processing:
 * - WebP conversion
 * - Size optimization
 * - Thumbnail generation
 * - Smart delete (checks usage)
 * - Path helpers
 */

import sharp from 'sharp';
import path from 'path';
import fs from 'fs';
import prisma from '@/lib/db';

// ============================================
// CONFIGURATION
// ============================================

export const IMAGE_CONFIG = {
  // Base directories
  publicDir: path.join(process.cwd(), 'public'),
  imagesDir: path.join(process.cwd(), 'public', 'images'),
  
  // Size limits by context
  sizes: {
    hero: { maxWidth: 1920, quality: 85 },
    banner: { maxWidth: 1920, quality: 85 },
    section: { maxWidth: 1200, quality: 85 },
    menu: { maxWidth: 800, quality: 85 },
    gallery: { maxWidth: 1200, quality: 85 },
    icon: { maxWidth: 200, quality: 90 },
    logo: { maxWidth: 400, quality: 90 },
    // 1920 so that hero and banner photos stored in a general folder stay wide
    // enough for a full-width desktop banner (smaller photos are never enlarged)
    default: { maxWidth: 1920, quality: 85 },
  },
  
  // Thumbnail settings
  thumbnail: {
    maxWidth: 400,
    quality: 80,
    subfolder: 'thumbnail',
  },
  
  // Allowed file types
  allowedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  allowedExtensions: ['.jpg', '.jpeg', '.png', '.webp', '.gif'],
  maxFileSize: 10 * 1024 * 1024, // 10MB
};

// ============================================
// FOLDER MAPPING
// ============================================

/**
 * Maps admin context to image folder path
 */
export const FOLDER_MAP: Record<string, Record<string, string>> = {
  homepage: {
    hero: 'homepage/hero',
    tagline: 'homepage/hero',
    concept_teaser: 'homepage/concept',
    concept: 'homepage/concept',
    delivery: 'homepage/delivery',
    gallery: 'homepage/gallery',
    whyus: 'homepage/whyus',
  },
  concept: {
    hero: 'concept/hero',
    story: 'concept/story',
    values: 'concept/values',
  },
  catering: {
    hero: 'catering/hero',
    description: 'catering/content',
  },
  contact: {
    hero: 'contact/hero',
  },
  menu: {
    hero: 'menu/hero',
    items: 'menu/items',
    categories: 'menu/categories',
    allergens: 'menu/allergens',
    // Category-specific folders
    salads: 'menu/items/salads',
    wraps: 'menu/items/wraps',
    starters: 'menu/items/starters',
    soups: 'menu/items/soups',
    sandwiches: 'menu/items/sandwiches',
    desserts: 'menu/items/desserts',
    drinks: 'menu/items/drinks',
    juices: 'menu/items/juices',
    kombucha: 'menu/items/kombucha',
    cocktails: 'menu/items/cocktails',
    dressings: 'menu/items/dressings',
  },
  blog: {
    posts: 'blog/posts',
  },
  gallery: {
    food: 'gallery/food',
    restaurant: 'gallery/restaurant',
    team: 'gallery/team',
  },
  brand: {
    logos: 'brand/logos',
    icons: 'brand/icons',
    favicons: 'brand/favicons',
  },
  partners: {
    default: 'partners',
  },
};

// ============================================
// PATH HELPERS
// ============================================

/**
 * Get the target folder for an upload based on context
 */
export function getTargetFolder(page: string, section: string, categorySlug?: string): string {
  // Menu items use category slug for subfolder
  if (page === 'menu' && section === 'items' && categorySlug) {
    return `menu/items/${categorySlug.toLowerCase()}`;
  }
  
  // Look up in folder map
  const pageMap = FOLDER_MAP[page];
  if (pageMap) {
    const folder = pageMap[section] || pageMap['default'];
    if (folder) return folder;
  }
  
  // Fallback to generic structure
  return `${page}/${section}`;
}

/**
 * Determine optimization settings based on folder/context
 */
export function getOptimizationSettings(folder: string): { maxWidth: number; quality: number } {
  if (folder.includes('hero') || folder.includes('banner')) {
    return IMAGE_CONFIG.sizes.hero;
  }
  if (folder.includes('menu/items')) {
    return IMAGE_CONFIG.sizes.menu;
  }
  if (folder.includes('icon') || folder.includes('allergen') || folder.includes('categor')) {
    return IMAGE_CONFIG.sizes.icon;
  }
  if (folder.includes('logo') || folder.includes('brand')) {
    return IMAGE_CONFIG.sizes.logo;
  }
  if (folder.includes('gallery')) {
    return IMAGE_CONFIG.sizes.gallery;
  }
  return IMAGE_CONFIG.sizes.default;
}

/**
 * Sanitize filename for safe storage
 */
export function sanitizeFilename(filename: string): string {
  // Get name without extension
  const ext = path.extname(filename);
  const name = path.basename(filename, ext);
  
  // Sanitize: lowercase, replace spaces with hyphens, remove special chars
  const sanitized = name
    .toLowerCase()
    .replace(/\s+/g, '-')           // spaces to hyphens
    .replace(/[^a-z0-9\-]/g, '')    // remove special chars
    .replace(/-+/g, '-')            // multiple hyphens to single
    .replace(/^-|-$/g, '');         // trim hyphens from ends
  
  return sanitized || 'image';
}

/**
 * Generate unique filename if file already exists
 */
export function getUniqueFilename(folder: string, baseName: string, extension: string): string {
  const dir = path.join(IMAGE_CONFIG.imagesDir, folder);
  let filename = `${baseName}${extension}`;
  let counter = 1;
  
  while (fs.existsSync(path.join(dir, filename))) {
    filename = `${baseName}-${counter}${extension}`;
    counter++;
  }
  
  return filename;
}

// ============================================
// IMAGE PROCESSING
// ============================================

/**
 * Process and optimize an image
 */
export async function processImage(
  inputBuffer: Buffer,
  options: {
    folder: string;
    filename: string;
    generateThumbnail?: boolean;
  }
): Promise<{
  mainPath: string;
  thumbnailPath?: string;
  originalSize: number;
  optimizedSize: number;
}> {
  const { folder, filename, generateThumbnail = true } = options;
  const settings = getOptimizationSettings(folder);
  
  // Ensure directories exist
  const mainDir = path.join(IMAGE_CONFIG.imagesDir, folder);
  const thumbDir = path.join(mainDir, IMAGE_CONFIG.thumbnail.subfolder);
  
  if (!fs.existsSync(mainDir)) {
    fs.mkdirSync(mainDir, { recursive: true });
  }
  
  // Sanitize filename
  const sanitizedName = sanitizeFilename(filename);
  const finalFilename = getUniqueFilename(folder, sanitizedName, '.webp');
  
  // Process main image
  const mainOutputPath = path.join(mainDir, finalFilename);
  const mainImage = sharp(inputBuffer);
  const metadata = await mainImage.metadata();
  
  // Resize if needed
  let processor = mainImage;
  if (metadata.width && metadata.width > settings.maxWidth) {
    processor = processor.resize(settings.maxWidth, null, {
      withoutEnlargement: true,
      fit: 'inside',
    });
  }
  
  // Convert to WebP
  const optimizedBuffer = await processor
    .webp({ quality: settings.quality })
    .toBuffer();
  
  fs.writeFileSync(mainOutputPath, optimizedBuffer);
  
  // Generate thumbnail if requested
  let thumbnailPath: string | undefined;
  if (generateThumbnail) {
    if (!fs.existsSync(thumbDir)) {
      fs.mkdirSync(thumbDir, { recursive: true });
    }
    
    const thumbOutputPath = path.join(thumbDir, finalFilename);
    
    const thumbBuffer = await sharp(inputBuffer)
      .resize(IMAGE_CONFIG.thumbnail.maxWidth, null, {
        withoutEnlargement: true,
        fit: 'inside',
      })
      .webp({ quality: IMAGE_CONFIG.thumbnail.quality })
      .toBuffer();
    
    fs.writeFileSync(thumbOutputPath, thumbBuffer);
    thumbnailPath = `/images/${folder}/${IMAGE_CONFIG.thumbnail.subfolder}/${finalFilename}`;
  }
  
  return {
    mainPath: `/images/${folder}/${finalFilename}`,
    thumbnailPath,
    originalSize: inputBuffer.length,
    optimizedSize: optimizedBuffer.length,
  };
}

// ============================================
// SMART DELETE
// ============================================

/**
 * Check if an image is used in multiple places
 */
export async function getImageUsageCount(imagePath: string): Promise<number> {
  let count = 0;
  
  // Check MenuItem images
  count += await prisma.menuItem.count({
    where: { image: imagePath },
  });
  
  // Check Category icons
  count += await prisma.category.count({
    where: { icon: imagePath },
  });
  
  // Check Allergen icons
  count += await prisma.allergen.count({
    where: { icon: imagePath },
  });
  
  // Check DietaryTag icons
  count += await prisma.dietaryTag.count({
    where: { icon: imagePath },
  });
  
  // Check PageSection images
  const pageSections = await prisma.pageSection.findMany({
    where: {
      OR: [
        { image1: imagePath },
        { image2: imagePath },
        { image3: imagePath },
        { image4: imagePath },
        { backgroundImage: imagePath },
      ],
    },
  });
  count += pageSections.length;
  
  // Check GalleryImage
  //count += await prisma.galleryImage.count({
  //  where: { image: imagePath },
  //});
  
  // Check Partner logos
  count += await prisma.partner.count({
    where: { logo: imagePath },
  });
  
  // Check Settings (logo, favicon, etc.)
  count += await prisma.setting.count({
    where: { value: imagePath },
  });
  
  return count;
}

/**
 * Smart delete - only deletes if used in 1 or fewer places
 */
export async function smartDelete(
  imagePath: string,
  options: { force?: boolean } = {}
): Promise<{
  deleted: boolean;
  reason: string;
  usageCount: number;
}> {
  const usageCount = await getImageUsageCount(imagePath);
  
  // Allow delete if:
  // - Force flag is set
  // - Image is used in 0 or 1 places (the one being replaced)
  if (options.force || usageCount <= 1) {
    const fullPath = path.join(IMAGE_CONFIG.publicDir, imagePath);
    
    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
      
      // Also delete thumbnail if exists
      const thumbPath = imagePath.replace(/\/([^/]+)$/, `/${IMAGE_CONFIG.thumbnail.subfolder}/$1`);
      const fullThumbPath = path.join(IMAGE_CONFIG.publicDir, thumbPath);
      if (fs.existsSync(fullThumbPath)) {
        fs.unlinkSync(fullThumbPath);
      }
      
      return {
        deleted: true,
        reason: 'Image deleted successfully',
        usageCount,
      };
    }
    
    return {
      deleted: false,
      reason: 'File not found',
      usageCount,
    };
  }
  
  return {
    deleted: false,
    reason: `Image is used in ${usageCount} places. Use force=true to delete anyway.`,
    usageCount,
  };
}

// ============================================
// VALIDATION
// ============================================

/**
 * Validate uploaded file
 */
export function validateUpload(
  file: File | { type: string; size: number; name: string }
): { valid: boolean; error?: string } {
  // Check file type
  if (!IMAGE_CONFIG.allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed: ${IMAGE_CONFIG.allowedTypes.join(', ')}`,
    };
  }
  
  // Check extension
  const ext = path.extname(file.name).toLowerCase();
  if (!IMAGE_CONFIG.allowedExtensions.includes(ext)) {
    return {
      valid: false,
      error: `Invalid extension. Allowed: ${IMAGE_CONFIG.allowedExtensions.join(', ')}`,
    };
  }
  
  // Check size
  if (file.size > IMAGE_CONFIG.maxFileSize) {
    const maxMB = IMAGE_CONFIG.maxFileSize / (1024 * 1024);
    return {
      valid: false,
      error: `File too large. Maximum size: ${maxMB}MB`,
    };
  }
  
  return { valid: true };
}
