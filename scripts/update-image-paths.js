/**
 * UPDATE HARDCODED IMAGE PATHS
 * 
 * Updates component files to use the new organized image paths.
 * 
 * Usage: node scripts/update-image-paths.js
 */

const fs = require('fs');
const path = require('path');

// Path replacements: [old, new]
const REPLACEMENTS = [
  // ConceptTeaser - index/salads → homepage/concept
  ['/images/index/salads/', '/images/homepage/concept/'],
  ['/images/index/wraps/', '/images/homepage/gallery/'],
  
  // DeliverySection - root bowls → homepage/delivery
  ["src=\"/images/bowls.webp\"", "src=\"/images/homepage/delivery/bowls.webp\""],
  ["'/images/bowls.webp'", "'/images/homepage/delivery/bowls.webp'"],
  
  // FeaturedItems - Menu/Salads → menu/items/salads (case change)
  ['/images/Menu/Salads/', '/images/menu/items/salads/'],
  ['/images/Menu/Wraps/', '/images/menu/items/wraps/'],
  
  // HeroCarousel - hero/homepage → homepage/hero
  ['/images/hero/homepage/', '/images/homepage/hero/'],
  
  // Brand images - brand/ → brand/logos/
  ['/images/brand/trademark-light.png', '/images/brand/logos/trademark-light.png'],
  ['/images/brand/trademark-dark.png', '/images/brand/logos/trademark-dark.png'],
  ['/images/brand/logo-dark.png', '/images/brand/logos/logo-dark.png'],
  ['/images/brand/logo-light.png', '/images/brand/logos/logo-light.png'],
  
  // AdminSidebar - fix incorrect path
  ['/images/logos/logo.png', '/images/brand/logos/logo.png'],
  
  // Menu components - Allergens/Categories case change
  ['/images/menu/Allergens/', '/images/menu/allergens/'],
  ['/images/menu/Categories/', '/images/menu/categories/'],
  
  // Root icons → brand/icons
  ['/images/expand_icon.svg', '/images/brand/icons/expand.svg'],
  ['/images/loading-icon.png', '/images/brand/icons/loading.png'],
  ['/images/THS-loading.gif', '/images/brand/icons/loading.gif'],
  ['/images/Locate.svg', '/images/brand/icons/locate.svg'],
  ['/images/star.png', '/images/brand/icons/star.png'],
  ['/images/cart.png', '/images/brand/icons/cart.png'],
  ['/images/bolt.png', '/images/brand/icons/bolt.png'],
  
  // Social icons
  ['/images/facebook.png', '/images/brand/icons/social-facebook.png'],
  ['/images/instagaram.png', '/images/brand/icons/social-instagram.png'],
  
  // Language icons
  ['/images/english-icon.svg', '/images/brand/icons/lang-en.svg'],
  ['/images/portuguese-icon.svg', '/images/brand/icons/lang-pt.svg'],
  ['/images/french-icon.svg', '/images/brand/icons/lang-fr.svg'],
  ['/images/italian-icon.svg', '/images/brand/icons/lang-it.svg'],
  ['/images/spanish-icon.svg', '/images/brand/icons/lang-es.svg'],
  ['/images/arabic-icon.svg', '/images/brand/icons/lang-ar.svg'],
  
  // Partner logos
  ['/images/uber.png', '/images/partners/uber.png'],
  ['/images/glovo.png', '/images/partners/glovo.png'],
  ['/images/zomato.png', '/images/partners/zomato.png'],
  
  // Contact/Concept banners
  ['/images/contact-us-banner', '/images/contact/hero/banner'],
  ['/images/story-banner', '/images/concept/hero/banner'],
  ['/images/menu-banner', '/images/menu/hero/banner'],
  
  // Root images → homepage
  ['/images/girl-eating', '/images/homepage/hero/girl-eating'],
  ['/images/happy-bowl.png', '/images/homepage/hero/happy-bowl.png'],
  ['/images/bowl-hovered.png', '/images/homepage/hero/bowl-hovered.png'],
  
  // Footer logo
  ['/images/footer-logo.png', '/images/brand/logos/footer.png'],
  ['/images/logo.png', '/images/brand/logos/logo.png'],
];

// Files to process
const FILES_TO_UPDATE = [
  'components/admin/AdminSidebar.tsx',
  'components/admin/ImageUpload.tsx',
  'components/home/ConceptTeaser.tsx',
  'components/home/DeliverySection.tsx',
  'components/home/FeaturedItems.tsx',
  'components/home/HeroCarousel.tsx',
  'components/layout/Footer.tsx',
  'components/layout/Header.tsx',
  'components/menu/AllergenLegend.tsx',
  'components/menu/CategoryNav.tsx',
  'components/menu/MenuFilters.tsx',
  'components/menu/MenuHero.tsx',
  'components/menu/MenuItemRow.tsx',
  'components/ui/LoadingScreen.tsx',
];

function updateFile(filePath) {
  const fullPath = path.join(process.cwd(), filePath);
  
  if (!fs.existsSync(fullPath)) {
    console.log(`  ⚠️  File not found: ${filePath}`);
    return { updated: false, changes: 0 };
  }
  
  let content = fs.readFileSync(fullPath, 'utf8');
  let originalContent = content;
  let changes = 0;
  
  for (const [oldPath, newPath] of REPLACEMENTS) {
    if (content.includes(oldPath)) {
      const count = (content.match(new RegExp(escapeRegex(oldPath), 'g')) || []).length;
      content = content.split(oldPath).join(newPath);
      changes += count;
      console.log(`     ${oldPath} → ${newPath} (${count}x)`);
    }
  }
  
  if (changes > 0) {
    fs.writeFileSync(fullPath, content, 'utf8');
    return { updated: true, changes };
  }
  
  return { updated: false, changes: 0 };
}

function escapeRegex(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function main() {
  console.log('\n========================================');
  console.log('🔄 Updating Hardcoded Image Paths');
  console.log('========================================\n');
  
  let totalFiles = 0;
  let totalChanges = 0;
  
  for (const file of FILES_TO_UPDATE) {
    console.log(`\n📄 ${file}`);
    const result = updateFile(file);
    
    if (result.updated) {
      totalFiles++;
      totalChanges += result.changes;
      console.log(`  ✅ Updated (${result.changes} changes)`);
    } else if (result.changes === 0) {
      console.log(`  ⏭️  No changes needed`);
    }
  }
  
  console.log('\n========================================');
  console.log('📊 SUMMARY');
  console.log('========================================');
  console.log(`  Files updated: ${totalFiles}`);
  console.log(`  Total changes: ${totalChanges}`);
  console.log('\n✅ Done! Run "npm run dev" and test the site.\n');
}

main();
