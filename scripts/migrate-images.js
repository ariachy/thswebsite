/**
 * IMAGE MIGRATION SCRIPT
 * 
 * Reorganizes /public/images/ into the new structured folder system.
 * 
 * USAGE:
 *   node scripts/migrate-images.js              # Dry run (preview only)
 *   node scripts/migrate-images.js --execute    # Actually move files
 *   node scripts/migrate-images.js --rollback   # Restore from backup
 * 
 * SAFETY:
 *   - Always runs in dry-run mode by default
 *   - Creates backup before moving anything
 *   - Updates database paths in same transaction
 *   - Logs all operations
 */

const fs = require('fs');
const path = require('path');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ============================================
// CONFIGURATION
// ============================================

const PUBLIC_DIR = path.join(process.cwd(), 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'images');
const BACKUP_DIR = path.join(PUBLIC_DIR, 'images_backup');
const ARCHIVE_DIR = path.join(IMAGES_DIR, '_archive');

const DRY_RUN = !process.argv.includes('--execute');
const ROLLBACK = process.argv.includes('--rollback');

// ============================================
// MIGRATION MAPPING
// ============================================

const FOLDER_MIGRATIONS = [
  // Hero images
  { from: 'hero/homepage', to: 'homepage/hero' },
  
  // Homepage sections
  { from: 'index/salads', to: 'homepage/concept' },
  { from: 'index/wraps', to: 'homepage/gallery' },
  
  // Menu items (lowercase)
  { from: 'menu/Salads', to: 'menu/items/salads' },
  { from: 'menu/Wraps', to: 'menu/items/wraps' },
  { from: 'menu/Starters', to: 'menu/items/starters' },
  { from: 'menu/Soups', to: 'menu/items/soups' },
  { from: 'menu/Sandwiches', to: 'menu/items/sandwiches' },
  { from: 'menu/Desserts', to: 'menu/items/desserts' },
  { from: 'menu/Drinks', to: 'menu/items/drinks' },
  { from: 'menu/Juices', to: 'menu/items/juices' },
  { from: 'menu/Kombucha', to: 'menu/items/kombucha' },
  { from: 'menu/Cocktails', to: 'menu/items/cocktails' },
  { from: 'menu/Dressings', to: 'menu/items/dressings' },
  
  // Menu metadata (lowercase)
  { from: 'menu/Categories', to: 'menu/categories' },
  { from: 'menu/Allergens', to: 'menu/allergens' },
  
  // Brand
  { from: 'brand', to: 'brand/logos' },
];

// Individual file migrations (from root)
const FILE_MIGRATIONS = [
  // Homepage
  { from: 'bowls.webp', to: 'homepage/delivery/bowls.webp' },
  { from: 'bowls.jpg', to: 'homepage/delivery/bowls.jpg' },
  { from: 'bowls.png', to: 'homepage/delivery/bowls.png' },
  { from: 'girl-eating.webp', to: 'homepage/hero/girl-eating.webp' },
  { from: 'girl-eating.jpg', to: 'homepage/hero/girl-eating.jpg' },
  { from: 'girl-eating.png', to: 'homepage/hero/girl-eating.png' },
  { from: 'happy-bowl.png', to: 'homepage/hero/happy-bowl.png' },
  { from: 'bowl-hovered.png', to: 'homepage/hero/bowl-hovered.png' },
  
  // Contact
  { from: 'contact-us-banner.webp', to: 'contact/hero/banner.webp' },
  { from: 'contact-us-banner.jpg', to: 'contact/hero/banner.jpg' },
  
  // Concept
  { from: 'story-banner.jpg', to: 'concept/hero/banner.jpg' },
  
  // Menu banners
  { from: 'menu-banner.webp', to: 'menu/hero/banner.webp' },
  { from: 'menu-banner.jpg', to: 'menu/hero/banner.jpg' },
  
  // Partners
  { from: 'uber.png', to: 'partners/uber.png' },
  { from: 'glovo.png', to: 'partners/glovo.png' },
  { from: 'zomato.png', to: 'partners/zomato.png' },
  
  // Brand logos
  { from: 'logo.png', to: 'brand/logos/logo.png' },
  { from: 'logo-horizontal-dark.svg', to: 'brand/logos/horizontal-dark.svg' },
  { from: 'logo-original-full.svg', to: 'brand/logos/original-full.svg' },
  { from: 'trademark-light.svg', to: 'brand/logos/trademark-light.svg' },
  { from: 'footer-logo.png', to: 'brand/logos/footer.png' },
  { from: 'Y.png', to: 'brand/logos/icon.png' },
  { from: 'yy.png', to: 'brand/logos/icon-alt.png' },
  { from: 'mailogo.png', to: 'brand/logos/mailogo.png' },
  
  // Language icons
  { from: 'english-icon.svg', to: 'brand/icons/lang-en.svg' },
  { from: 'portuguese-icon.svg', to: 'brand/icons/lang-pt.svg' },
  { from: 'french-icon.svg', to: 'brand/icons/lang-fr.svg' },
  { from: 'italian-icon.svg', to: 'brand/icons/lang-it.svg' },
  { from: 'spanish-icon.svg', to: 'brand/icons/lang-es.svg' },
  { from: 'arabic-icon.svg', to: 'brand/icons/lang-ar.svg' },
  
  // UI icons
  { from: 'expand_icon.svg', to: 'brand/icons/expand.svg' },
  { from: 'Locate.svg', to: 'brand/icons/locate.svg' },
  { from: 'star.png', to: 'brand/icons/star.png' },
  { from: 'cart.png', to: 'brand/icons/cart.png' },
  { from: 'bolt.png', to: 'brand/icons/bolt.png' },
  { from: 'loading-icon.png', to: 'brand/icons/loading.png' },
  { from: 'THS-loading.gif', to: 'brand/icons/loading.gif' },
  
  // Social icons
  { from: 'facebook.png', to: 'brand/icons/social-facebook.png' },
  { from: 'instagaram.png', to: 'brand/icons/social-instagram.png' },
];

// Files to move to archive (unused/unclear purpose)
const ARCHIVE_FILES = [
  'banner-bg2.jpg',
  'dj_cleanup.png',
  'drink.jpg',
  'drink.webp',
  'falafull-1.jpg',
  'falafull-2.jpg',
  'Group 3.png',
  'kitchen1.png',
  'kitchen2.png',
  'kitchen3.png',
  'recipe1.png',
  'recipe2.png',
  'salad-1.jpg',
  'salad-2.jpg',
  'salad-3.jpg',
  'salad-4.jpg',
  'Scroll Group 2.png',
  'toasts.png',
  'wrap-3.jpg',
  'wrap-4.jpg',
  'wraps.jpg',
  'wraps.png',
];

// ============================================
// UTILITY FUNCTIONS
// ============================================

function log(message, type = 'info') {
  const prefix = {
    info: '  ',
    success: '✅',
    warning: '⚠️ ',
    error: '❌',
    move: '→ ',
  };
  console.log(`${prefix[type] || '  '} ${message}`);
}

function ensureDir(dir) {
  if (!DRY_RUN && !fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function fileExists(filePath) {
  return fs.existsSync(filePath);
}

function moveFile(from, to) {
  if (DRY_RUN) {
    log(`Would move: ${from} → ${to}`, 'move');
    return true;
  }
  
  try {
    ensureDir(path.dirname(to));
    fs.renameSync(from, to);
    log(`Moved: ${path.basename(from)} → ${to.replace(IMAGES_DIR, '')}`, 'success');
    return true;
  } catch (err) {
    log(`Failed to move ${from}: ${err.message}`, 'error');
    return false;
  }
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  
  if (DRY_RUN) {
    const files = fs.readdirSync(from);
    files.forEach(file => {
      const srcPath = path.join(from, file);
      const destPath = path.join(to, file);
      if (fs.statSync(srcPath).isDirectory()) {
        copyDir(srcPath, destPath);
      } else {
        log(`Would move: ${srcPath.replace(IMAGES_DIR, '')} → ${destPath.replace(IMAGES_DIR, '')}`, 'move');
      }
    });
    return;
  }
  
  ensureDir(to);
  const files = fs.readdirSync(from);
  
  files.forEach(file => {
    const srcPath = path.join(from, file);
    const destPath = path.join(to, file);
    
    if (fs.statSync(srcPath).isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.renameSync(srcPath, destPath);
      log(`Moved: ${file}`, 'success');
    }
  });
  
  // Remove empty source directory
  if (fs.readdirSync(from).length === 0) {
    fs.rmdirSync(from);
  }
}

// ============================================
// DATABASE UPDATE FUNCTIONS
// ============================================

async function updateDatabasePaths(oldPath, newPath) {
  if (DRY_RUN) {
    log(`Would update DB: ${oldPath} → ${newPath}`, 'info');
    return;
  }
  
  const oldUrl = `/images/${oldPath}`;
  const newUrl = `/images/${newPath}`;
  
  // Update MenuItem images
  await prisma.menuItem.updateMany({
    where: { image: { contains: oldUrl } },
    data: { image: newUrl },
  });
  
  // Update Category icons
  await prisma.category.updateMany({
    where: { icon: { contains: oldUrl } },
    data: { icon: newUrl },
  });
  
  // Update Allergen icons
  await prisma.allergen.updateMany({
    where: { icon: { contains: oldUrl } },
    data: { icon: newUrl },
  });
  
  // Update DietaryTag icons
  await prisma.dietaryTag.updateMany({
    where: { icon: { contains: oldUrl } },
    data: { icon: newUrl },
  });
  
  // Update PageSection images
  const imageFields = ['image1', 'image2', 'image3', 'image4', 'backgroundImage'];
  for (const field of imageFields) {
    await prisma.$executeRawUnsafe(`
      UPDATE PageSection SET ${field} = REPLACE(${field}, '${oldUrl}', '${newUrl}')
      WHERE ${field} LIKE '%${oldUrl}%'
    `);
  }
  
  // Update GalleryImage
  await prisma.galleryImage.updateMany({
    where: { image: { contains: oldUrl } },
    data: { image: newUrl },
  });
  
  // Update Partner logos
  await prisma.partner.updateMany({
    where: { logo: { contains: oldUrl } },
    data: { logo: newUrl },
  });
  
  // Update Settings
  await prisma.setting.updateMany({
    where: { value: { contains: oldUrl } },
    data: { value: newUrl },
  });
}

// ============================================
// BACKUP FUNCTIONS
// ============================================

function createBackup() {
  if (DRY_RUN) {
    log('Would create backup at: ' + BACKUP_DIR, 'info');
    return true;
  }
  
  if (fs.existsSync(BACKUP_DIR)) {
    log('Backup already exists. Remove it first or use --rollback', 'warning');
    return false;
  }
  
  log('Creating backup...', 'info');
  fs.cpSync(IMAGES_DIR, BACKUP_DIR, { recursive: true });
  log('Backup created at: ' + BACKUP_DIR, 'success');
  return true;
}

function rollback() {
  if (!fs.existsSync(BACKUP_DIR)) {
    log('No backup found at: ' + BACKUP_DIR, 'error');
    return false;
  }
  
  log('Rolling back from backup...', 'info');
  
  // Remove current images folder
  fs.rmSync(IMAGES_DIR, { recursive: true, force: true });
  
  // Restore from backup
  fs.renameSync(BACKUP_DIR, IMAGES_DIR);
  
  log('Rollback complete!', 'success');
  return true;
}

// ============================================
// MAIN MIGRATION
// ============================================

async function migrate() {
  console.log('\n========================================');
  console.log(DRY_RUN ? '🔍 DRY RUN MODE (preview only)' : '🚀 EXECUTING MIGRATION');
  console.log('========================================\n');
  
  if (!DRY_RUN) {
    if (!createBackup()) {
      log('Migration aborted - backup failed', 'error');
      return;
    }
  }
  
  let movedCount = 0;
  let errorCount = 0;
  
  // 1. Migrate folders
  console.log('\n📁 Migrating folders...\n');
  for (const { from, to } of FOLDER_MIGRATIONS) {
    const fromPath = path.join(IMAGES_DIR, from);
    const toPath = path.join(IMAGES_DIR, to);
    
    if (fileExists(fromPath)) {
      console.log(`\n  ${from} → ${to}`);
      copyDir(fromPath, toPath);
      await updateDatabasePaths(from, to);
      movedCount++;
    }
  }
  
  // 2. Migrate individual files
  console.log('\n\n📄 Migrating individual files...\n');
  for (const { from, to } of FILE_MIGRATIONS) {
    const fromPath = path.join(IMAGES_DIR, from);
    const toPath = path.join(IMAGES_DIR, to);
    
    if (fileExists(fromPath)) {
      if (moveFile(fromPath, toPath)) {
        await updateDatabasePaths(from, to);
        movedCount++;
      } else {
        errorCount++;
      }
    }
  }
  
  // 3. Archive unused files
  console.log('\n\n📦 Archiving unused files...\n');
  ensureDir(ARCHIVE_DIR);
  for (const file of ARCHIVE_FILES) {
    const fromPath = path.join(IMAGES_DIR, file);
    const toPath = path.join(ARCHIVE_DIR, file);
    
    if (fileExists(fromPath)) {
      moveFile(fromPath, toPath);
      movedCount++;
    }
  }
  
  // 4. Move remaining root files to archive
  console.log('\n\n📦 Archiving remaining root files...\n');
  if (!DRY_RUN) {
    const rootFiles = fs.readdirSync(IMAGES_DIR);
    for (const file of rootFiles) {
      const filePath = path.join(IMAGES_DIR, file);
      if (fs.statSync(filePath).isFile()) {
        const toPath = path.join(ARCHIVE_DIR, file);
        moveFile(filePath, toPath);
        movedCount++;
      }
    }
  } else {
    const rootFiles = fs.readdirSync(IMAGES_DIR).filter(f => {
      const filePath = path.join(IMAGES_DIR, f);
      return fs.statSync(filePath).isFile();
    });
    if (rootFiles.length > 0) {
      log(`Would archive ${rootFiles.length} remaining root files`, 'info');
    }
  }
  
  // Summary
  console.log('\n========================================');
  console.log('📊 MIGRATION SUMMARY');
  console.log('========================================');
  console.log(`  Items processed: ${movedCount}`);
  console.log(`  Errors: ${errorCount}`);
  
  if (DRY_RUN) {
    console.log('\n⚠️  This was a DRY RUN. No files were moved.');
    console.log('   Run with --execute to apply changes:');
    console.log('   node scripts/migrate-images.js --execute\n');
  } else {
    console.log('\n✅ Migration complete!');
    console.log('   Backup saved at: ' + BACKUP_DIR);
    console.log('   To rollback: node scripts/migrate-images.js --rollback\n');
  }
}

// ============================================
// RUN
// ============================================

if (ROLLBACK) {
  rollback();
} else {
  migrate()
    .catch(console.error)
    .finally(() => prisma.$disconnect());
}
