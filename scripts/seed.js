// scripts/seed.js
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DATABASE_URL || './saathi.db';
const dir = path.dirname(dbPath);
if (dir && dir !== '.' && !fs.existsSync(dir)) {
  fs.mkdirSync(dir, { recursive: true });
}

const db = new Database(dbPath);
db.pragma('foreign_keys = ON');

// Clear existing demo data
db.exec(`
  DELETE FROM emergency_alerts;
  DELETE FROM messages;
  DELETE FROM reminder_logs;
  DELETE FROM reminders;
  DELETE FROM invites;
  DELETE FROM profiles;
  DELETE FROM families;
  DELETE FROM users;
`);

const hash = bcrypt.hashSync('demo1234', 10);

// Seed users
const creatorId = uuidv4();
const sonId = uuidv4();
const daughterId = uuidv4();
const soloUserId = uuidv4();

db.prepare(`INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)`).run(creatorId, 'demo@saathi.app', hash);
db.prepare(`INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)`).run(sonId, 'arjun@saathi.app', hash);
db.prepare(`INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)`).run(daughterId, 'priya@saathi.app', hash);
db.prepare(`INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)`).run(soloUserId, 'ramu@saathi.app', hash);

// Seed family
const familyId = uuidv4();
db.prepare(`INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)`).run(familyId, 'Sharma Parivar', creatorId);

// Seed profiles (family members)
const daduId = uuidv4();
const dadiId = uuidv4();
const arjunId = uuidv4();
const priyaId = uuidv4();
const soloProfileId = uuidv4();

db.prepare(`INSERT INTO profiles (id, name, role, language, photo_url, family_id, user_id, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
  daduId, 'Dadu', 'grandparent', 'hi-IN', null, familyId, null, 0
);
db.prepare(`INSERT INTO profiles (id, name, role, language, photo_url, family_id, user_id, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
  dadiId, 'Dadi', 'grandparent', 'hi-IN', null, familyId, null, 0
);
db.prepare(`INSERT INTO profiles (id, name, role, language, photo_url, family_id, user_id, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
  arjunId, 'Arjun', 'child', 'en-IN', null, familyId, creatorId, 1
);
db.prepare(`INSERT INTO profiles (id, name, role, language, photo_url, family_id, user_id, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
  priyaId, 'Priya', 'child', 'en-IN', null, familyId, daughterId, 0
);
db.prepare(`INSERT INTO profiles (id, name, role, language, photo_url, family_id, user_id, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(
  soloProfileId, 'Ramu Kaka', 'other', 'hi-IN', null, null, soloUserId, 0
);

// Seed reminders for Dadu & Dadi
const rem1Id = uuidv4();
const rem2Id = uuidv4();
const rem3Id = uuidv4();

db.prepare(`INSERT INTO reminders (id, profile_id, medicine_name, dose_time, days, active) VALUES (?, ?, ?, ?, ?, ?)`).run(
  rem1Id, daduId, 'बीपी की गोली', '08:00', 'daily', 1
);
db.prepare(`INSERT INTO reminders (id, profile_id, medicine_name, dose_time, days, active) VALUES (?, ?, ?, ?, ?, ?)`).run(
  rem2Id, daduId, 'शुगर की दवाई', '20:00', 'daily', 1
);
db.prepare(`INSERT INTO reminders (id, profile_id, medicine_name, dose_time, days, active) VALUES (?, ?, ?, ?, ?, ?)`).run(
  rem3Id, dadiId, 'कैल्शियम की गोली', '12:00', 'daily', 1
);

// Seed a couple of reminder logs
const log1Id = uuidv4();
const log2Id = uuidv4();
const today = new Date().toISOString().split('T')[0];
db.prepare(`INSERT INTO reminder_logs (id, reminder_id, scheduled_at, taken_at) VALUES (?, ?, ?, ?)`).run(
  log1Id, rem1Id, `${today}T08:00:00`, `${today}T08:05:00`
);
db.prepare(`INSERT INTO reminder_logs (id, reminder_id, scheduled_at, skipped) VALUES (?, ?, ?, ?)`).run(
  log2Id, rem2Id, `${today}T20:00:00`, 0
);

// Seed messages in family feed
const msg1Id = uuidv4();
const msg2Id = uuidv4();
const msg3Id = uuidv4();
db.prepare(`INSERT INTO messages (id, from_profile_id, to_family_id, content, type) VALUES (?, ?, ?, ?, ?)`).run(
  msg1Id, daduId, familyId, 'मैं ठीक हूँ, आप चिंता मत करो बेटा 🙏', 'voice'
);
db.prepare(`INSERT INTO messages (id, from_profile_id, to_family_id, content, type) VALUES (?, ?, ?, ?, ?)`).run(
  msg2Id, arjunId, familyId, 'दादू और दादी, आज डॉक्टर के पास जाना मत भूलना!', 'text'
);
db.prepare(`INSERT INTO messages (id, from_profile_id, to_family_id, content, type) VALUES (?, ?, ?, ?, ?)`).run(
  msg3Id, dadiId, familyId, 'प्रिया बेटी, कल आना घर पे, खाना बनाऊँगी', 'voice'
);

console.log('✅ Demo data seeded successfully!');
console.log('');
console.log('📧 Login credentials (all use password: demo1234)');
console.log('  Family Creator : demo@saathi.app');
console.log('  Son (Arjun)   : arjun@saathi.app');
console.log('  Daughter (Priya): priya@saathi.app');
console.log('  Solo user     : ramu@saathi.app');
console.log('');
console.log('👨‍👩‍👧‍👦 Family: Sharma Parivar');
console.log('  - Dadu');
console.log('  - Dadi');
console.log('  - Arjun');
console.log('  - Priya');

db.close();
