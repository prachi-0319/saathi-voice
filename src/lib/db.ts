// src/lib/db.ts
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const DB_PATH = process.env.DATABASE_URL || './saathi.db';

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!_db) {
    const dir = path.dirname(DB_PATH);
    if (dir && dir !== '.' && !fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    _db = new Database(DB_PATH);
    _db.pragma('journal_mode = WAL');
    _db.pragma('foreign_keys = ON');

    // Ensure new tables and columns exist
    try {
      _db.exec(`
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
      `);

      const profileCols = _db.pragma('table_info(profiles)') as any[];
      if (Array.isArray(profileCols) && profileCols.length > 0) {
        const hasCheckinTime = profileCols.some((col: any) => col.name === 'checkin_time');
        if (!hasCheckinTime) {
          _db.exec("ALTER TABLE profiles ADD COLUMN checkin_time TEXT NOT NULL DEFAULT '08:00'");
        }
      }
    } catch {}
  }
  return _db;
}

export default getDb;
