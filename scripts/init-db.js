// scripts/init-db.js
// Runs migrations and seeds demo data if the database is uninitialized
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DATABASE_URL || './saathi.db';
const dir = path.dirname(dbPath);
if (dir && dir !== '.' && !fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

console.log(`[DB Init] Initializing database at ${dbPath}...`);

// 1. Run migrations
require('./migrate.js');

// 2. Check if database has users
try {
  const db = new Database(dbPath);
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
  
  if (!userCount || userCount.count === 0) {
    console.log('[DB Init] No users found. Seeding initial demo data...');
    require('./seed.js');
  } else {
    console.log(`[DB Init] Database already initialized with ${userCount.count} user(s).`);
  }
} catch (err) {
  console.error('[DB Init] Error during database verification:', err);
}
