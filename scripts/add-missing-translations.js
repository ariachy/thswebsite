/**
 * ADD MISSING TRANSLATIONS
 * 
 * Run: node scripts/add-missing-translations.js
 */

const fs = require('fs');
const path = require('path');

const MESSAGES_DIR = './messages';

// Missing translations to add
const MISSING_TRANSLATIONS = {
  menu: {
    grande: {
      en: 'Grande',
      pt: 'Grande',
      fr: 'Grande',
      it: 'Grande',
    },
  },
};

function addMissingTranslations() {
  const locales = ['en', 'pt', 'fr', 'it'];

  for (const locale of locales) {
    const filePath = path.join(MESSAGES_DIR, `${locale}.json`);

    if (!fs.existsSync(filePath)) {
      console.log(`  ⏭️  ${locale}.json not found, skipping`);
      continue;
    }

    try {
      const content = fs.readFileSync(filePath, 'utf8');
      const messages = JSON.parse(content);
      let modified = false;

      for (const [section, keys] of Object.entries(MISSING_TRANSLATIONS)) {
        if (!messages[section]) {
          messages[section] = {};
        }

        for (const [key, translations] of Object.entries(keys)) {
          if (!messages[section][key]) {
            messages[section][key] = translations[locale] || translations.en;
            console.log(`  ✅ Added ${section}.${key} = "${messages[section][key]}" to ${locale}.json`);
            modified = true;
          } else {
            console.log(`  ⏭️  ${section}.${key} already exists in ${locale}.json`);
          }
        }
      }

      if (modified) {
        fs.writeFileSync(filePath, JSON.stringify(messages, null, 2) + '\n');
        console.log(`  💾 Saved ${locale}.json\n`);
      }
    } catch (error) {
      console.error(`  ❌ Error processing ${locale}.json:`, error.message);
    }
  }
}

console.log('\n📝 Adding Missing Translations\n');
addMissingTranslations();
console.log('✅ Done!\n');
