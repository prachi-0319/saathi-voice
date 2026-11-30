// scripts/migrate.js
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DATABASE_URL || './saathi.db';
const dir = path.dirname(dbPath);
if (dir && dir !== '.' && !fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  phone TEXT UNIQUE,
  password_hash TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS families (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  creator_user_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (creator_user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'other',
  language TEXT NOT NULL DEFAULT 'hi-IN',
  photo_url TEXT,
  family_id TEXT,
  user_id TEXT,
  is_admin INTEGER NOT NULL DEFAULT 0,
  checkin_time TEXT NOT NULL DEFAULT '08:00',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (family_id) REFERENCES families(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS invites (
  code TEXT PRIMARY KEY,
  family_id TEXT NOT NULL,
  created_by TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  used_by_profile_id TEXT,
  FOREIGN KEY (family_id) REFERENCES families(id)
);

CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  medicine_name TEXT NOT NULL,
  dose_time TEXT NOT NULL,
  days TEXT NOT NULL DEFAULT 'daily',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (profile_id) REFERENCES profiles(id)
);

CREATE TABLE IF NOT EXISTS reminder_logs (
  id TEXT PRIMARY KEY,
  reminder_id TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  taken_at TEXT,
  skipped INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (reminder_id) REFERENCES reminders(id)
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  from_profile_id TEXT NOT NULL,
  to_family_id TEXT NOT NULL,
  content TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'text',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (from_profile_id) REFERENCES profiles(id),
  FOREIGN KEY (to_family_id) REFERENCES families(id)
);

CREATE TABLE IF NOT EXISTS emergency_alerts (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  family_id TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (profile_id) REFERENCES profiles(id),
  FOREIGN KEY (family_id) REFERENCES families(id)
);

CREATE TABLE IF NOT EXISTS checkins (
  id TEXT PRIMARY KEY,
  profile_id TEXT NOT NULL,
  time TEXT NOT NULL,
  medicine_answer TEXT NOT NULL,
  mood_answer TEXT NOT NULL,
  raw_text TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (profile_id) REFERENCES profiles(id)
);

CREATE TABLE IF NOT EXISTS alerts (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL,
  profile_id TEXT NOT NULL,
  tier INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  preview_type TEXT,
  preview_content TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (family_id) REFERENCES families(id),
  FOREIGN KEY (profile_id) REFERENCES profiles(id)
);
`;

db.exec(schema);

// Migration check for existing profiles table
try {
  const profileCols = db.pragma('table_info(profiles)');
  const hasCheckinTime = profileCols.some((col) => col.name === 'checkin_time');
  if (!hasCheckinTime) {
    db.exec("ALTER TABLE profiles ADD COLUMN checkin_time TEXT NOT NULL DEFAULT '08:00'");
  }
} catch (e) {
  // Pragma or alter failed or already applied
}

console.log('✅ Database migrated successfully.');
db.close();
