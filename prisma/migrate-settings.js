// ============================================
// migrate-settings.js
// Run: node prisma/migrate-settings.js
// ============================================
// This script migrates the Setting table to add
// the `id` column to existing rows.
// ============================================

const { PrismaClient } = require('@prisma/client');
const Database = require('better-sqlite3');
const path = require('path');
const crypto = require('crypto');

function cuid() {
  return 'cl' + crypto.randomBytes(12).toString('hex').slice(0, 22);
}

async function migrate() {
  const dbPath = path.join(__dirname, 'dev.db');
  console.log('📦 Opening database:', dbPath);
  
  const db = new Database(dbPath);
  
  try {
    // Check current table structure
    const tableInfo = db.pragma('table_info(Setting)');
    const columns = tableInfo.map(c => c.name);
    console.log('📋 Current Setting columns:', columns.join(', '));
    
    const hasId = columns.includes('id');
    
    if (hasId) {
      console.log('✅ Setting table already has id column. Nothing to do.');
      return;
    }
    
    // Read existing data
    const rows = db.prepare('SELECT * FROM Setting').all();
    console.log(`📊 Found ${rows.length} existing settings`);
    
    // Get column names for backup
    const keyCol = columns.includes('key') ? 'key' : columns[0];
    const valueCol = columns.includes('value') ? 'value' : columns[1];
    
    console.log('💾 Backing up settings...');
    const backup = rows.map(row => ({
      key: row[keyCol] || row.key,
      value: row[valueCol] || row.value,
      updatedAt: row.updatedAt || new Date().toISOString(),
    }));
    
    // Drop and recreate
    console.log('🗑️  Dropping old Setting table...');
    db.exec('DROP TABLE IF EXISTS Setting');
    
    console.log('🔨 Creating new Setting table with id column...');
    db.exec(`
      CREATE TABLE "Setting" (
        "id" TEXT NOT NULL PRIMARY KEY,
        "key" TEXT NOT NULL,
        "value" TEXT NOT NULL,
        "updatedAt" DATETIME NOT NULL
      );
    `);
    db.exec('CREATE UNIQUE INDEX "Setting_key_key" ON "Setting"("key");');
    
    // Re-insert data
    console.log('📥 Re-inserting settings with IDs...');
    const insert = db.prepare('INSERT INTO Setting (id, key, value, updatedAt) VALUES (?, ?, ?, ?)');
    
    const insertMany = db.transaction((settings) => {
      for (const s of settings) {
        const id = cuid();
        insert.run(id, s.key, s.value, s.updatedAt);
      }
    });
    
    insertMany(backup);
    
    // Verify
    const count = db.prepare('SELECT COUNT(*) as count FROM Setting').get();
    console.log(`\n✅ Migration complete! ${count.count} settings with id column.`);
    
    // Show first few
    const sample = db.prepare('SELECT id, key FROM Setting LIMIT 5').all();
    sample.forEach(s => console.log(`   ${s.id} → ${s.key}`));
    if (count.count > 5) console.log(`   ... and ${count.count - 5} more`);
    
  } catch (error) {
    console.error('❌ Migration error:', error.message);
    throw error;
  } finally {
    db.close();
  }
}

migrate().catch(err => {
  console.error('Failed:', err);
  process.exit(1);
});
