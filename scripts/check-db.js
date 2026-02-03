// Run this file to check your database status
// Usage: node scripts/check-db.js

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Checking database connection and data...\n');

  try {
    // Test connection
    await prisma.$connect();
    console.log('✅ Database connection successful\n');

    // Check categories
    const categories = await prisma.category.findMany();
    console.log(`📁 Categories: ${categories.length}`);
    if (categories.length > 0) {
      categories.forEach(c => console.log(`   - ${c.name_en} (${c.slug})`));
    }

    // Check menu items
    const items = await prisma.menuItem.findMany({
      include: { category: true }
    });
    console.log(`\n🍽️  Menu Items: ${items.length}`);
    if (items.length > 0) {
      items.slice(0, 5).forEach(i => console.log(`   - ${i.name_en} (${i.category?.name_en || 'No category'})`));
      if (items.length > 5) console.log(`   ... and ${items.length - 5} more`);
    }

    // Check dietary tags
    const tags = await prisma.dietaryTag.findMany();
    console.log(`\n🏷️  Dietary Tags: ${tags.length}`);
    if (tags.length > 0) {
      tags.forEach(t => console.log(`   - ${t.name_en} (${t.slug})`));
    }

    // Check allergens
    const allergens = await prisma.allergen.findMany();
    console.log(`\n⚠️  Allergens: ${allergens.length}`);
    if (allergens.length > 0) {
      allergens.forEach(a => console.log(`   - ${a.name_en} (${a.slug})`));
    }

    // Check admin users
    const admins = await prisma.adminUser.findMany({
      select: { id: true, email: true, name: true, role: true, active: true }
    });
    console.log(`\n👤 Admin Users: ${admins.length}`);
    if (admins.length > 0) {
      admins.forEach(a => console.log(`   - ${a.email} (${a.role}, ${a.active ? 'active' : 'inactive'})`));
    }

    console.log('\n✅ Database check complete!');

    // Summary
    console.log('\n📊 Summary:');
    if (categories.length === 0) {
      console.log('   ⚠️  No categories found - Menu items page will be empty');
      console.log('   💡 Run: npx prisma db seed (if you have seed data)');
    }
    if (items.length === 0) {
      console.log('   ⚠️  No menu items found');
    }
    if (admins.length === 0) {
      console.log('   ⚠️  No admin users found - Run: node prisma/seed-admin.js');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n💡 Possible fixes:');
    console.log('   1. Run: npx prisma generate');
    console.log('   2. Run: npx prisma db push');
    console.log('   3. Check your DATABASE_URL in .env');
  } finally {
    await prisma.$disconnect();
  }
}

main();
