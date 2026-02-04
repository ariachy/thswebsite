/**
 * INITIALIZE FOLDER STRUCTURE
 * 
 * Creates the new organized folder structure for images.
 * Run this BEFORE the migration to ensure all folders exist.
 * 
 * Usage: node scripts/init-image-folders.js
 */

const fs = require('fs');
const path = require('path');

const IMAGES_DIR = path.join(process.cwd(), 'public', 'images');

const FOLDERS = [
  // Homepage
  'homepage/hero',
  'homepage/hero/thumbnail',
  'homepage/concept',
  'homepage/concept/thumbnail',
  'homepage/delivery',
  'homepage/delivery/thumbnail',
  'homepage/gallery',
  'homepage/gallery/thumbnail',
  'homepage/whyus',
  'homepage/whyus/thumbnail',
  
  // Concept
  'concept/hero',
  'concept/hero/thumbnail',
  'concept/story',
  'concept/story/thumbnail',
  'concept/values',
  'concept/values/thumbnail',
  
  // Catering
  'catering/hero',
  'catering/hero/thumbnail',
  'catering/content',
  'catering/content/thumbnail',
  
  // Contact
  'contact/hero',
  'contact/hero/thumbnail',
  
  // Menu
  'menu/hero',
  'menu/hero/thumbnail',
  'menu/categories',
  'menu/allergens',
  'menu/items/salads',
  'menu/items/salads/thumbnail',
  'menu/items/wraps',
  'menu/items/wraps/thumbnail',
  'menu/items/starters',
  'menu/items/starters/thumbnail',
  'menu/items/soups',
  'menu/items/soups/thumbnail',
  'menu/items/sandwiches',
  'menu/items/sandwiches/thumbnail',
  'menu/items/desserts',
  'menu/items/desserts/thumbnail',
  'menu/items/drinks',
  'menu/items/drinks/thumbnail',
  'menu/items/juices',
  'menu/items/juices/thumbnail',
  'menu/items/kombucha',
  'menu/items/kombucha/thumbnail',
  'menu/items/cocktails',
  'menu/items/cocktails/thumbnail',
  'menu/items/dressings',
  'menu/items/dressings/thumbnail',
  
  // Blog
  'blog/posts',
  'blog/posts/thumbnail',
  
  // Gallery
  'gallery/food',
  'gallery/food/thumbnail',
  'gallery/restaurant',
  'gallery/restaurant/thumbnail',
  'gallery/team',
  'gallery/team/thumbnail',
  
  // Brand
  'brand/logos',
  'brand/icons',
  'brand/favicons',
  
  // Partners
  'partners',
  
  // Archive (for old/unused files)
  '_archive',
];

function initFolders() {
  console.log('\n📁 Creating folder structure...\n');
  
  let created = 0;
  let existing = 0;
  
  for (const folder of FOLDERS) {
    const fullPath = path.join(IMAGES_DIR, folder);
    
    if (fs.existsSync(fullPath)) {
      existing++;
    } else {
      fs.mkdirSync(fullPath, { recursive: true });
      console.log(`  ✅ Created: ${folder}`);
      created++;
    }
  }
  
  console.log(`\n📊 Summary:`);
  console.log(`   Created: ${created} folders`);
  console.log(`   Already existed: ${existing} folders`);
  console.log(`   Total: ${FOLDERS.length} folders\n`);
}

initFolders();
