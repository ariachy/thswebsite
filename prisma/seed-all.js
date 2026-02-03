/**
 * Master Seed Script - Seeds all CMS content
 * Run: node prisma/seed-all.js
 * 
 * This runs all seed scripts in order:
 * 1. Settings (business info, URLs, hours)
 * 2. Features (FeatureCard - Why Us section)
 * 3. FAQs
 * 4. Content (PageSection + HeroSlide with correct image paths)
 */

const { execSync } = require('child_process');
const path = require('path');

const scripts = [
  'seed-settings.js',
  'seed-features.js',
  'seed-faq.js',
  'seed-content.js',
];

console.log('🌱 Running all CMS seeds...\n');
console.log('='.repeat(50));

for (const script of scripts) {
  console.log(`\n📦 Running ${script}...\n`);
  try {
    // Quote the path to handle spaces in folder names
    const scriptPath = path.join(__dirname, script);
    execSync(`node "${scriptPath}"`, { stdio: 'inherit' });
  } catch (error) {
    console.error(`❌ Error running ${script}`);
    process.exit(1);
  }
  console.log('\n' + '='.repeat(50));
}

console.log('\n✨ All seeds completed!\n');
console.log('Next steps:');
console.log('  1. Check Admin → Settings to verify values');
console.log('  2. Check Admin → Content → Features');
console.log('  3. Check Admin → Content → FAQ');
console.log('  4. Check Admin → Content → Pages for images');
console.log('  5. Refresh the public site to see changes\n');
