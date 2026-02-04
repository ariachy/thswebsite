/**
 * UPDATE DATABASE IMAGE PATHS
 * 
 * Updates all image paths in the database to match the new folder structure.
 * Run after migrating image files.
 * 
 * Usage: node scripts/update-db-image-paths.js
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Path replacements: [oldPattern, newPattern]
const PATH_REPLACEMENTS = [
  // Menu items - category folders moved under /items/
  ['/images/menu/Salads/', '/images/menu/items/salads/'],
  ['/images/menu/Wraps/', '/images/menu/items/wraps/'],
  ['/images/menu/Starters/', '/images/menu/items/starters/'],
  ['/images/menu/Soups/', '/images/menu/items/soups/'],
  ['/images/menu/Sandwiches/', '/images/menu/items/sandwiches/'],
  ['/images/menu/Desserts/', '/images/menu/items/desserts/'],
  ['/images/menu/Drinks/', '/images/menu/items/drinks/'],
  ['/images/menu/Juices/', '/images/menu/items/juices/'],
  ['/images/menu/Kombucha/', '/images/menu/items/kombucha/'],
  ['/images/menu/Cocktails/', '/images/menu/items/cocktails/'],
  ['/images/menu/Dressings/', '/images/menu/items/dressings/'],
  
  // Also handle lowercase versions (in case)
  ['/images/Menu/Salads/', '/images/menu/items/salads/'],
  ['/images/Menu/Wraps/', '/images/menu/items/wraps/'],
  ['/images/Menu/Starters/', '/images/menu/items/starters/'],
  ['/images/Menu/Soups/', '/images/menu/items/soups/'],
  ['/images/Menu/Sandwiches/', '/images/menu/items/sandwiches/'],
  ['/images/Menu/Desserts/', '/images/menu/items/desserts/'],
  ['/images/Menu/Drinks/', '/images/menu/items/drinks/'],
  ['/images/Menu/Juices/', '/images/menu/items/juices/'],
  ['/images/Menu/Kombucha/', '/images/menu/items/kombucha/'],
  ['/images/Menu/Cocktails/', '/images/menu/items/cocktails/'],
  ['/images/Menu/Dressings/', '/images/menu/items/dressings/'],
  
  // Categories and Allergens - just lowercase
  ['/images/menu/Categories/', '/images/menu/categories/'],
  ['/images/menu/Allergens/', '/images/menu/allergens/'],
  
  // Hero images
  ['/images/hero/homepage/', '/images/homepage/hero/'],
  
  // Index images (homepage sections)
  ['/images/index/salads/', '/images/homepage/concept/'],
  ['/images/index/wraps/', '/images/homepage/gallery/'],
  
  // Brand
  ['/images/brand/logo', '/images/brand/logos/logo'],
  ['/images/brand/trademark', '/images/brand/logos/trademark'],
];

async function updateMenuItems() {
  console.log('\n📦 Updating MenuItem images...');
  
  const items = await prisma.menuItem.findMany({
    where: { image: { not: null } },
    select: { id: true, slug: true, image: true },
  });
  
  let updated = 0;
  
  for (const item of items) {
    let newImage = item.image;
    
    for (const [oldPath, newPath] of PATH_REPLACEMENTS) {
      if (newImage && newImage.includes(oldPath)) {
        newImage = newImage.replace(oldPath, newPath);
      }
    }
    
    if (newImage !== item.image) {
      await prisma.menuItem.update({
        where: { id: item.id },
        data: { image: newImage },
      });
      console.log(`  ✅ ${item.slug}: ${item.image} → ${newImage}`);
      updated++;
    }
  }
  
  console.log(`  Updated: ${updated} items`);
  return updated;
}

async function updateCategories() {
  console.log('\n📁 Updating Category icons...');
  
  const categories = await prisma.category.findMany({
    where: { icon: { not: null } },
    select: { id: true, slug: true, icon: true },
  });
  
  let updated = 0;
  
  for (const cat of categories) {
    let newIcon = cat.icon;
    
    for (const [oldPath, newPath] of PATH_REPLACEMENTS) {
      if (newIcon && newIcon.includes(oldPath)) {
        newIcon = newIcon.replace(oldPath, newPath);
      }
    }
    
    if (newIcon !== cat.icon) {
      await prisma.category.update({
        where: { id: cat.id },
        data: { icon: newIcon },
      });
      console.log(`  ✅ ${cat.slug}: ${cat.icon} → ${newIcon}`);
      updated++;
    }
  }
  
  console.log(`  Updated: ${updated} categories`);
  return updated;
}

async function updateAllergens() {
  console.log('\n⚠️  Updating Allergen icons...');
  
  const allergens = await prisma.allergen.findMany({
    where: { icon: { not: null } },
    select: { id: true, slug: true, icon: true },
  });
  
  let updated = 0;
  
  for (const allergen of allergens) {
    let newIcon = allergen.icon;
    
    for (const [oldPath, newPath] of PATH_REPLACEMENTS) {
      if (newIcon && newIcon.includes(oldPath)) {
        newIcon = newIcon.replace(oldPath, newPath);
      }
    }
    
    if (newIcon !== allergen.icon) {
      await prisma.allergen.update({
        where: { id: allergen.id },
        data: { icon: newIcon },
      });
      console.log(`  ✅ ${allergen.slug}: ${allergen.icon} → ${newIcon}`);
      updated++;
    }
  }
  
  console.log(`  Updated: ${updated} allergens`);
  return updated;
}

async function updateDietaryTags() {
  console.log('\n🏷️  Updating DietaryTag icons...');
  
  const tags = await prisma.dietaryTag.findMany({
    where: { icon: { not: null } },
    select: { id: true, slug: true, icon: true },
  });
  
  let updated = 0;
  
  for (const tag of tags) {
    let newIcon = tag.icon;
    
    for (const [oldPath, newPath] of PATH_REPLACEMENTS) {
      if (newIcon && newIcon.includes(oldPath)) {
        newIcon = newIcon.replace(oldPath, newPath);
      }
    }
    
    if (newIcon !== tag.icon) {
      await prisma.dietaryTag.update({
        where: { id: tag.id },
        data: { icon: newIcon },
      });
      console.log(`  ✅ ${tag.slug}: ${tag.icon} → ${newIcon}`);
      updated++;
    }
  }
  
  console.log(`  Updated: ${updated} dietary tags`);
  return updated;
}

async function updateGalleryImages() {
  console.log('\n🖼️  Updating GalleryImage paths...');
  
  const images = await prisma.galleryImage.findMany({
    select: { id: true, image: true },
  });
  
  let updated = 0;
  
  for (const img of images) {
    let newImage = img.image;
    
    for (const [oldPath, newPath] of PATH_REPLACEMENTS) {
      if (newImage && newImage.includes(oldPath)) {
        newImage = newImage.replace(oldPath, newPath);
      }
    }
    
    if (newImage !== img.image) {
      await prisma.galleryImage.update({
        where: { id: img.id },
        data: { image: newImage },
      });
      console.log(`  ✅ ${img.image} → ${newImage}`);
      updated++;
    }
  }
  
  console.log(`  Updated: ${updated} gallery images`);
  return updated;
}

async function updatePartners() {
  console.log('\n🤝 Updating Partner logos...');
  
  const partners = await prisma.partner.findMany({
    where: { logo: { not: null } },
    select: { id: true, name: true, logo: true },
  });
  
  let updated = 0;
  
  for (const partner of partners) {
    let newLogo = partner.logo;
    
    for (const [oldPath, newPath] of PATH_REPLACEMENTS) {
      if (newLogo && newLogo.includes(oldPath)) {
        newLogo = newLogo.replace(oldPath, newPath);
      }
    }
    
    if (newLogo !== partner.logo) {
      await prisma.partner.update({
        where: { id: partner.id },
        data: { logo: newLogo },
      });
      console.log(`  ✅ ${partner.name}: ${partner.logo} → ${newLogo}`);
      updated++;
    }
  }
  
  console.log(`  Updated: ${updated} partners`);
  return updated;
}

async function updateSettings() {
  console.log('\n⚙️  Updating Settings...');
  
  const settings = await prisma.setting.findMany();
  
  let updated = 0;
  
  for (const setting of settings) {
    let newValue = setting.value;
    
    for (const [oldPath, newPath] of PATH_REPLACEMENTS) {
      if (newValue && newValue.includes(oldPath)) {
        newValue = newValue.replace(oldPath, newPath);
      }
    }
    
    if (newValue !== setting.value) {
      await prisma.setting.update({
        where: { id: setting.id },
        data: { value: newValue },
      });
      console.log(`  ✅ ${setting.key}: ${setting.value} → ${newValue}`);
      updated++;
    }
  }
  
  console.log(`  Updated: ${updated} settings`);
  return updated;
}

async function main() {
  console.log('\n========================================');
  console.log('🔄 Updating Database Image Paths');
  console.log('========================================');
  
  let totalUpdated = 0;
  
  totalUpdated += await updateMenuItems();
  totalUpdated += await updateCategories();
  totalUpdated += await updateAllergens();
  totalUpdated += await updateDietaryTags();
  totalUpdated += await updateGalleryImages();
  totalUpdated += await updatePartners();
  totalUpdated += await updateSettings();
  
  console.log('\n========================================');
  console.log('📊 SUMMARY');
  console.log('========================================');
  console.log(`  Total records updated: ${totalUpdated}`);
  console.log('\n✅ Done! Restart your dev server to see changes.\n');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
