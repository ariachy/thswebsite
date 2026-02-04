/**
 * CLEANUP OLD IMAGE FOLDERS
 * 
 * Removes old empty folders after migration.
 * Only removes folders if they're empty or contain only empty subfolders.
 * 
 * Usage: 
 *   node scripts/cleanup-old-folders.js          # Dry run
 *   node scripts/cleanup-old-folders.js --execute  # Actually delete
 */

const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(process.cwd(), 'public', 'images');
const DRY_RUN = !process.argv.includes('--execute');

// Old folders to remove (if empty)
const OLD_FOLDERS = [
  'hero',           // moved to homepage/hero
  'index',          // moved to homepage/concept, homepage/gallery
  'menu/Salads',    // moved to menu/items/salads
  'menu/Wraps',     // moved to menu/items/wraps
  'menu/Starters',  // moved to menu/items/starters
  'menu/Soups',     // moved to menu/items/soups
  'menu/Sandwiches',// moved to menu/items/sandwiches
  'menu/Desserts',  // moved to menu/items/desserts
  'menu/Drinks',    // moved to menu/items/drinks
  'menu/Juices',    // moved to menu/items/juices
  'menu/Kombucha',  // moved to menu/items/kombucha
  'menu/Cocktails', // moved to menu/items/cocktails
  'menu/Dressings', // moved to menu/items/dressings
  'menu/Categories',// moved to menu/categories
  'menu/Allergens', // moved to menu/allergens
];

function isDirectoryEmpty(dir) {
  if (!fs.existsSync(dir)) return true;
  
  const items = fs.readdirSync(dir);
  
  for (const item of items) {
    const itemPath = path.join(dir, item);
    const stat = fs.statSync(itemPath);
    
    if (stat.isFile()) {
      return false; // Has files
    }
    
    if (stat.isDirectory() && !isDirectoryEmpty(itemPath)) {
      return false; // Has non-empty subdirectory
    }
  }
  
  return true;
}

function removeEmptyDir(dir) {
  if (!fs.existsSync(dir)) return;
  
  const items = fs.readdirSync(dir);
  
  // First remove empty subdirectories
  for (const item of items) {
    const itemPath = path.join(dir, item);
    if (fs.statSync(itemPath).isDirectory()) {
      removeEmptyDir(itemPath);
    }
  }
  
  // Then remove this directory if empty
  if (fs.readdirSync(dir).length === 0) {
    if (DRY_RUN) {
      console.log(`  Would delete: ${dir.replace(IMAGES_DIR, '')}`);
    } else {
      fs.rmdirSync(dir);
      console.log(`  ✅ Deleted: ${dir.replace(IMAGES_DIR, '')}`);
    }
  }
}

function main() {
  console.log('\n========================================');
  console.log(DRY_RUN ? '🔍 DRY RUN - Checking Old Folders' : '🗑️  Cleaning Up Old Folders');
  console.log('========================================\n');
  
  let emptyCount = 0;
  let hasFilesCount = 0;
  
  for (const folder of OLD_FOLDERS) {
    const fullPath = path.join(IMAGES_DIR, folder);
    
    if (!fs.existsSync(fullPath)) {
      console.log(`  ⏭️  Already removed: ${folder}`);
      continue;
    }
    
    if (isDirectoryEmpty(fullPath)) {
      console.log(`\n📁 ${folder} (empty)`);
      removeEmptyDir(fullPath);
      emptyCount++;
    } else {
      console.log(`\n⚠️  ${folder} still has files!`);
      
      // List files
      const files = [];
      function listFiles(dir) {
        const items = fs.readdirSync(dir);
        for (const item of items) {
          const itemPath = path.join(dir, item);
          if (fs.statSync(itemPath).isFile()) {
            files.push(itemPath.replace(IMAGES_DIR, ''));
          } else {
            listFiles(itemPath);
          }
        }
      }
      listFiles(fullPath);
      
      files.slice(0, 5).forEach(f => console.log(`     - ${f}`));
      if (files.length > 5) {
        console.log(`     ... and ${files.length - 5} more`);
      }
      
      hasFilesCount++;
    }
  }
  
  console.log('\n========================================');
  console.log('📊 SUMMARY');
  console.log('========================================');
  console.log(`  Empty folders: ${emptyCount}`);
  console.log(`  Folders with files: ${hasFilesCount}`);
  
  if (DRY_RUN) {
    console.log('\n⚠️  This was a DRY RUN. No folders were deleted.');
    console.log('   Run with --execute to actually delete:');
    console.log('   node scripts/cleanup-old-folders.js --execute\n');
  } else {
    console.log('\n✅ Cleanup complete!\n');
  }
  
  if (hasFilesCount > 0) {
    console.log('⚠️  Some folders still have files. The migration may have');
    console.log('   copied instead of moved. Check if files exist in both');
    console.log('   old and new locations, then manually delete the old ones.\n');
  }
}

main();
