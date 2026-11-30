// tests/database_and_flows.test.mjs
// Test suite for end-to-end database operations, signup language propagation, invites, reminders, and emergency alerts
import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';

describe('Database & Application Flows (Isolated Test DB)', () => {
  let db;

  before(() => {
    db = new Database(':memory:');
    db.pragma('foreign_keys = ON');

    // Run schema
    db.exec(`
      CREATE TABLE users (
        id TEXT PRIMARY KEY,
        email TEXT UNIQUE,
        phone TEXT UNIQUE,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      );

      CREATE TABLE families (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        creator_user_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (creator_user_id) REFERENCES users(id)
      );

      CREATE TABLE profiles (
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

      CREATE TABLE invites (
        code TEXT PRIMARY KEY,
        family_id TEXT NOT NULL,
        created_by TEXT NOT NULL,
        expires_at TEXT NOT NULL,
        used_at TEXT,
        used_by_profile_id TEXT,
        FOREIGN KEY (family_id) REFERENCES families(id)
      );

      CREATE TABLE reminders (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        medicine_name TEXT NOT NULL,
        dose_time TEXT NOT NULL,
        days TEXT NOT NULL DEFAULT 'daily',
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (profile_id) REFERENCES profiles(id)
      );

      CREATE TABLE reminder_logs (
        id TEXT PRIMARY KEY,
        reminder_id TEXT NOT NULL,
        scheduled_at TEXT NOT NULL,
        taken_at TEXT,
        skipped INTEGER NOT NULL DEFAULT 0,
        FOREIGN KEY (reminder_id) REFERENCES reminders(id)
      );

      CREATE TABLE messages (
        id TEXT PRIMARY KEY,
        from_profile_id TEXT NOT NULL,
        to_family_id TEXT NOT NULL,
        content TEXT NOT NULL,
        type TEXT NOT NULL DEFAULT 'text',
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (from_profile_id) REFERENCES profiles(id),
        FOREIGN KEY (to_family_id) REFERENCES families(id)
      );

      CREATE TABLE emergency_alerts (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        family_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (profile_id) REFERENCES profiles(id),
        FOREIGN KEY (family_id) REFERENCES families(id)
      );

      CREATE TABLE checkins (
        id TEXT PRIMARY KEY,
        profile_id TEXT NOT NULL,
        time TEXT NOT NULL,
        medicine_answer TEXT NOT NULL,
        mood_answer TEXT NOT NULL,
        raw_text TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        FOREIGN KEY (profile_id) REFERENCES profiles(id)
      );

      CREATE TABLE alerts (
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
  });

  after(() => {
    if (db) db.close();
  });

  test('Signup Flow: Creates user and preserves English language selection', () => {
    const userId = uuidv4();
    const profileId = uuidv4();
    const familyId = uuidv4();
    const email = 'rajesh@example.com';
    const passwordHash = bcrypt.hashSync('securePass123', 8);
    const chosenLanguage = 'en-IN'; // User selected English on landing page

    // 1. Insert user
    db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(
      userId, email, passwordHash
    );

    // 2. Insert family
    db.prepare('INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)').run(
      familyId, 'Sharma Parivar', userId
    );

    // 3. Insert profile with the selected language
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?, 1)
    `).run(profileId, 'Rajesh Sharma', 'child', chosenLanguage, familyId, userId);

    // Verify
    const savedProfile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId);
    assert.ok(savedProfile);
    assert.strictEqual(savedProfile.language, 'en-IN');
    assert.strictEqual(savedProfile.is_admin, 1);
    assert.strictEqual(savedProfile.family_id, familyId);
  });

  test('Signup Flow: Prevents duplicate email registration', () => {
    assert.throws(() => {
      db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(
        uuidv4(), 'rajesh@example.com', 'anotherPass'
      );
    }, /UNIQUE constraint failed/);
  });

  test('Individual Account Signup: Creates profile without family link', () => {
    const userId = uuidv4();
    const profileId = uuidv4();
    const email = 'solo.elder@example.com';
    const hash = bcrypt.hashSync('pass123', 8);

    db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(userId, email, hash);
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `).run(profileId, 'Kavita Ji', 'grandparent', 'hi-IN', null, userId);

    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId);
    assert.strictEqual(profile.family_id, null);
    assert.strictEqual(profile.is_admin, 0);
    assert.strictEqual(profile.language, 'hi-IN');
  });

  test('Profile Update: Changing profile language persists in database', () => {
    const profileId = uuidv4();
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `).run(profileId, 'Grandpa', 'grandparent', 'hi-IN', null, null);

    // Update language to Hinglish
    db.prepare('UPDATE profiles SET language = ? WHERE id = ?').run('hi-Latn', profileId);

    const updated = db.prepare('SELECT language FROM profiles WHERE id = ?').get(profileId);
    assert.strictEqual(updated.language, 'hi-Latn');
  });

  test('Family Invite Flow: Admin creates invite code and another profile redeems it', () => {
    const family = db.prepare('SELECT id, creator_user_id FROM families LIMIT 1').get();
    const inviteCode = 'TEST01';
    const expiresAt = new Date(Date.now() + 72 * 3600 * 1000).toISOString();

    // 1. Generate invite
    db.prepare('INSERT INTO invites (code, family_id, created_by, expires_at) VALUES (?, ?, ?, ?)').run(
      inviteCode, family.id, family.creator_user_id, expiresAt
    );

    // 2. New profile joins via code
    const newProfileId = uuidv4();
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `).run(newProfileId, 'Chachi Ji', 'parent', 'hi-IN', null, null);

    // Check code validity
    const invite = db.prepare('SELECT * FROM invites WHERE code = ? AND used_at IS NULL').get(inviteCode);
    assert.ok(invite);
    assert.strictEqual(invite.family_id, family.id);

    // Claim invite
    db.prepare('UPDATE profiles SET family_id = ? WHERE id = ?').run(invite.family_id, newProfileId);
    db.prepare('UPDATE invites SET used_at = ?, used_by_profile_id = ? WHERE code = ?').run(
      new Date().toISOString(), newProfileId, inviteCode
    );

    // Verify member is now part of family
    const joined = db.prepare('SELECT family_id FROM profiles WHERE id = ?').get(newProfileId);
    assert.strictEqual(joined.family_id, family.id);

    // Verifying claimed invite cannot be reused
    const reusable = db.prepare('SELECT * FROM invites WHERE code = ? AND used_at IS NULL').get(inviteCode);
    assert.strictEqual(reusable, undefined);
  });

  test('Reminders & Logs Flow: Create reminder and log taken status', () => {
    const profile = db.prepare('SELECT id FROM profiles LIMIT 1').get();
    const reminderId = uuidv4();

    // Add reminder
    db.prepare(`
      INSERT INTO reminders (id, profile_id, medicine_name, dose_time, days, active)
      VALUES (?, ?, ?, ?, ?, 1)
    `).run(reminderId, profile.id, 'BP Tablet', '08:00', 'daily');

    const activeReminders = db.prepare('SELECT * FROM reminders WHERE profile_id = ? AND active = 1').all(profile.id);
    assert.ok(activeReminders.length >= 1);
    assert.strictEqual(activeReminders[0].medicine_name, 'BP Tablet');

    // Mark as taken
    const logId = uuidv4();
    const today = new Date().toISOString();
    db.prepare(`
      INSERT INTO reminder_logs (id, reminder_id, scheduled_at, taken_at)
      VALUES (?, ?, ?, ?)
    `).run(logId, reminderId, today, today);

    const log = db.prepare('SELECT * FROM reminder_logs WHERE reminder_id = ?').get(reminderId);
    assert.ok(log);
    assert.ok(log.taken_at !== null);
  });

  test('Emergency SOS Flow: Alert created and posted to family message feed', () => {
    const family = db.prepare('SELECT id FROM families LIMIT 1').get();
    const member = db.prepare('SELECT id, name FROM profiles WHERE family_id = ? LIMIT 1').get(family.id);

    const alertId = uuidv4();
    const msgId = uuidv4();

    // 1. Insert alert
    db.prepare('INSERT INTO emergency_alerts (id, profile_id, family_id) VALUES (?, ?, ?)').run(
      alertId, member.id, family.id
    );

    // 2. Post alert message
    const alertMsg = `🚨 EMERGENCY ALERT: ${member.name} needs help immediately!`;
    db.prepare(`
      INSERT INTO messages (id, from_profile_id, to_family_id, content, type)
      VALUES (?, ?, ?, ?, 'emergency')
    `).run(msgId, member.id, family.id, alertMsg);

    // Verify alert
    const alert = db.prepare('SELECT * FROM emergency_alerts WHERE id = ?').get(alertId);
    assert.ok(alert);
    assert.strictEqual(alert.profile_id, member.id);

    // Verify message in feed
    const feedMsg = db.prepare('SELECT * FROM messages WHERE id = ?').get(msgId);
    assert.ok(feedMsg);
    assert.strictEqual(feedMsg.type, 'emergency');
    assert.ok(feedMsg.content.includes('EMERGENCY ALERT'));
  });

  test('Family Feed Messages: Supports voice and text messages with ordering', () => {
    const family = db.prepare('SELECT id FROM families LIMIT 1').get();
    const member = db.prepare('SELECT id FROM profiles WHERE family_id = ? LIMIT 1').get(family.id);

    db.prepare(`
      INSERT INTO messages (id, from_profile_id, to_family_id, content, type)
      VALUES (?, ?, ?, ?, 'voice')
    `).run(uuidv4(), member.id, family.id, 'Audio note transcript: sab theek hai');

    db.prepare(`
      INSERT INTO messages (id, from_profile_id, to_family_id, content, type)
      VALUES (?, ?, ?, ?, 'text')
    `).run(uuidv4(), member.id, family.id, 'Namaste family!');

    const msgs = db.prepare('SELECT * FROM messages WHERE to_family_id = ? ORDER BY created_at DESC').all(family.id);
    assert.ok(msgs.length >= 2);
  });

  test('Family Feed Isolation: Messages for Family A are not visible to Family B', () => {
    // Create Family B
    const userBId = uuidv4();
    const familyBId = uuidv4();
    const profileBId = uuidv4();

    db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(
      userBId, 'familyB@example.com', 'hashB'
    );
    db.prepare('INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)').run(
      familyBId, 'Verma Parivar', userBId
    );
    db.prepare('INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin) VALUES (?, ?, ?, ?, ?, ?, 1)').run(
      profileBId, 'Anil Verma', 'child', 'en-IN', familyBId, userBId
    );

    // Post message in Family B
    db.prepare('INSERT INTO messages (id, from_profile_id, to_family_id, content, type) VALUES (?, ?, ?, ?, ?)').run(
      uuidv4(), profileBId, familyBId, 'Secret message for Verma family only', 'text'
    );

    // Query messages for Family A
    const familyA = db.prepare('SELECT id FROM families WHERE id != ? LIMIT 1').get(familyBId);
    const msgsA = db.prepare('SELECT * FROM messages WHERE to_family_id = ?').all(familyA.id);

    const hasVermaMsg = msgsA.some(m => m.content.includes('Verma family only'));
    assert.strictEqual(hasVermaMsg, false, 'Family A should not see Family B messages');
  });

  test('Invites: Rejects expired invite codes', () => {
    const family = db.prepare('SELECT id, creator_user_id FROM families LIMIT 1').get();
    const expiredCode = 'EXPIRE';
    const pastDate = new Date(Date.now() - 3600 * 1000).toISOString(); // 1 hour ago

    db.prepare('INSERT INTO invites (code, family_id, created_by, expires_at) VALUES (?, ?, ?, ?)').run(
      expiredCode, family.id, family.creator_user_id, pastDate
    );

    const invite = db.prepare('SELECT * FROM invites WHERE code = ?').get(expiredCode);
    assert.ok(invite);
    const isExpired = new Date(invite.expires_at) < new Date();
    assert.strictEqual(isExpired, true, 'Invite should be detected as expired');
  });

  test('Check-in Flow: Stores check-in in data layer and posts update to family feed', () => {
    const family = db.prepare('SELECT id FROM families LIMIT 1').get();
    const profile = db.prepare('SELECT id, name FROM profiles WHERE family_id = ? LIMIT 1').get(family.id);

    const checkinId = uuidv4();
    const nowIso = new Date().toISOString();
    const nowTime = '08:15';

    // Store check-in
    db.prepare(`
      INSERT INTO checkins (id, profile_id, time, medicine_answer, mood_answer, raw_text, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(checkinId, profile.id, nowTime, 'yes', 'fine', 'haan goli le li theek hoon', nowIso);

    const record = db.prepare('SELECT * FROM checkins WHERE id = ?').get(checkinId);
    assert.ok(record);
    assert.strictEqual(record.profile_id, profile.id);
    assert.strictEqual(record.medicine_answer, 'yes');
    assert.strictEqual(record.mood_answer, 'fine');
    assert.strictEqual(record.raw_text, 'haan goli le li theek hoon');

    // Post to family feed
    const feedText = `${profile.name} took morning medicine and feels fine.`;
    const msgId = uuidv4();
    db.prepare(`
      INSERT INTO messages (id, from_profile_id, to_family_id, content, type, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(msgId, profile.id, family.id, feedText, 'text', nowIso);

    const feedMsg = db.prepare('SELECT * FROM messages WHERE id = ?').get(msgId);
    assert.ok(feedMsg);
    assert.strictEqual(feedMsg.content, feedText);
  });

  test('Caregiver Alerts Flow: Stores Tier 1, 2, and 3 alerts with preview payloads', () => {
    const family = db.prepare('SELECT id FROM families LIMIT 1').get();
    const profile = db.prepare('SELECT id, name FROM profiles WHERE family_id = ? LIMIT 1').get(family.id);

    const nowIso = new Date().toISOString();

    // Tier 1 (Routine)
    const t1Id = uuidv4();
    db.prepare(`
      INSERT INTO alerts (id, family_id, profile_id, tier, title, description, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(t1Id, family.id, profile.id, 1, 'Routine Check-in Completed', 'Check-in completed successfully', nowIso);

    // Tier 2 (Nudge with WhatsApp/SMS preview)
    const t2Id = uuidv4();
    const t2Preview = `[Simulated WhatsApp/SMS] ⚠️ Saathi Nudge: ${profile.name} missed morning check-in. (Simulated, not sent)`;
    db.prepare(`
      INSERT INTO alerts (id, family_id, profile_id, tier, title, description, preview_type, preview_content, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(t2Id, family.id, profile.id, 2, 'Caregiver Nudge (Missed Check-in)', 'Elder missed check-in window', 'whatsapp_sms', t2Preview, nowIso);

    // Tier 3 (Emergency with call script preview)
    const t3Id = uuidv4();
    const t3Preview = `[Simulated Automated Call Script] 🚨 Emergency alert for Family. ${profile.name} pressed SOS. (Simulated, not sent)`;
    db.prepare(`
      INSERT INTO alerts (id, family_id, profile_id, tier, title, description, preview_type, preview_content, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(t3Id, family.id, profile.id, 3, 'Emergency SOS Alert', 'SOS triggered', 'phone_call', t3Preview, nowIso);

    // Query alerts
    const alerts = db.prepare('SELECT * FROM alerts WHERE family_id = ? ORDER BY tier ASC').all(family.id);
    assert.strictEqual(alerts.length >= 3, true);

    const t1 = alerts.find(a => a.tier === 1);
    const t2 = alerts.find(a => a.tier === 2);
    const t3 = alerts.find(a => a.tier === 3);

    assert.ok(t1);
    assert.ok(t2);
    assert.strictEqual(t2.preview_type, 'whatsapp_sms');
    assert.ok(t2.preview_content.includes('Simulated, not sent'));

    assert.ok(t3);
    assert.strictEqual(t3.preview_type, 'phone_call');
    assert.ok(t3.preview_content.includes('Simulated, not sent'));
  });

  test('Caregiver Simulation Profile Resolution: Prioritizes elder profile when caregiver simulates', () => {
    const testFamilyId = uuidv4();
    const user = db.prepare('SELECT id FROM users LIMIT 1').get();
    db.prepare('INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)').run(
      testFamilyId, 'Resolution Test Parivar', user.id
    );

    // Create elder profile
    const elderId = uuidv4();
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(elderId, 'Dadu Sharma', 'grandparent', 'hi-IN', testFamilyId, 0);

    // Create child profile (caregiver)
    const childId = uuidv4();
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(childId, 'Priya Sharma', 'child', 'en-IN', testFamilyId, 1);

    // When child triggers simulate, resolution finds elder in the family
    const childProfile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(childId);
    assert.strictEqual(childProfile.role, 'child');

    let resolvedProfile = childProfile;
    if (childProfile.role !== 'grandparent' && childProfile.role !== 'parent') {
      const elder = db.prepare(`
        SELECT * FROM profiles
        WHERE family_id = ? AND role IN ('grandparent', 'parent')
        ORDER BY created_at ASC
        LIMIT 1
      `).get(childProfile.family_id);
      if (elder) resolvedProfile = elder;
    }

    assert.strictEqual(resolvedProfile.id, elderId);
    assert.strictEqual(resolvedProfile.name, 'Dadu Sharma');
  });

  test('Caregiver Simulation Profile Resolution: Gracefully resolves demo family and elder when solo profile simulates', () => {
    // Create an individual profile without a family (solo user)
    const soloId = uuidv4();
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, is_admin)
      VALUES (?, ?, ?, ?, NULL, ?)
    `).run(soloId, 'Ramu Solo', 'grandparent', 'hi-IN', 0);

    const soloProfile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(soloId);
    assert.strictEqual(soloProfile.family_id, null);

    // Simulation resolution handles missing family_id by finding demo family
    let resolvedFamilyId = soloProfile.family_id;
    let resolvedProfile = soloProfile;

    if (!resolvedFamilyId) {
      const fallbackFamily = db.prepare('SELECT id FROM families LIMIT 1').get();
      if (fallbackFamily) {
        resolvedFamilyId = fallbackFamily.id;
        const elderInFamily = db.prepare(`
          SELECT * FROM profiles
          WHERE family_id = ? AND role IN ('grandparent', 'parent')
          ORDER BY created_at ASC
          LIMIT 1
        `).get(fallbackFamily.id);
        if (elderInFamily) resolvedProfile = elderInFamily;
      }
    }

    assert.ok(resolvedFamilyId);
    assert.ok(resolvedProfile);
    assert.ok(['grandparent', 'parent'].includes(resolvedProfile.role));
  });

  test('Role-Based Check-in Restriction: Non-elder profiles (child) are excluded from morning check-in', () => {
    // Elder vs Child role check-in eligibility
    function checkCheckInEligibility(role) {
      const normalized = (role || '').trim().toLowerCase();
      return normalized === 'grandparent' || normalized === 'parent';
    }

    assert.strictEqual(checkCheckInEligibility('grandparent'), true);
    assert.strictEqual(checkCheckInEligibility('parent'), true);
    assert.strictEqual(checkCheckInEligibility('child'), false);
    assert.strictEqual(checkCheckInEligibility('other'), false);
  });

  test('Family Invite Flow: Redeeming invite code via signup directly links new profile to target family', () => {
    // 1. Existing family
    const user = db.prepare('SELECT id FROM users LIMIT 1').get();
    const familyId = uuidv4();
    db.prepare('INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)').run(
      familyId, 'Sharma Parivar', user.id
    );

    // 2. Admin creates invite code
    const inviteCode = 'SHAR99';
    const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();
    db.prepare('INSERT INTO invites (code, family_id, created_by, expires_at) VALUES (?, ?, ?, ?)').run(
      inviteCode, familyId, user.id, expiresAt
    );

    // 3. New user signs up with invite code
    const newUserId = uuidv4();
    const newProfileId = uuidv4();
    const hash = bcrypt.hashSync('pass123', 10);
    db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(
      newUserId, 'chachi@example.com', hash
    );

    // Simulate signup route invite resolution
    const invite = db.prepare('SELECT * FROM invites WHERE UPPER(code) = ? AND used_at IS NULL').get(inviteCode.toUpperCase());
    assert.ok(invite);
    assert.strictEqual(invite.family_id, familyId);

    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `).run(newProfileId, 'Chachi Ji', 'parent', 'hi-IN', invite.family_id, newUserId);

    db.prepare('UPDATE invites SET used_at = ?, used_by_profile_id = ? WHERE UPPER(code) = ?').run(
      new Date().toISOString(), newProfileId, inviteCode
    );

    // 4. Verify profile is linked to Sharma Parivar
    const member = db.prepare('SELECT * FROM profiles WHERE id = ?').get(newProfileId);
    assert.strictEqual(member.family_id, familyId);
    assert.strictEqual(member.name, 'Chachi Ji');

    // 5. Verify invite is marked used
    const usedInvite = db.prepare('SELECT * FROM invites WHERE code = ?').get(inviteCode);
    assert.ok(usedInvite.used_at);
    assert.strictEqual(usedInvite.used_by_profile_id, newProfileId);
  });

  test('Emergency SOS Flow: Triggering emergency writes Tier 3 alert with script preview and posts to family feed', () => {
    const user = db.prepare('SELECT id FROM users LIMIT 1').get();
    const familyId = uuidv4();
    db.prepare('INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)').run(
      familyId, 'Emergency Family', user.id
    );

    const elderId = uuidv4();
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(elderId, 'Dadu SOS', 'grandparent', 'hi-IN', familyId, user.id, 0);

    const nowIso = new Date().toISOString();

    // 1. Insert emergency alert
    const emgId = uuidv4();
    db.prepare('INSERT INTO emergency_alerts (id, profile_id, family_id, created_at) VALUES (?, ?, ?, ?)').run(
      emgId, elderId, familyId, nowIso
    );

    // 2. Insert Tier 3 alert with preview
    const alertId = uuidv4();
    const previewContent = `[Simulated Automated Call Script] 🚨 Urgent Saathi Emergency: Dadu SOS triggered an SOS alert. (Simulated, not sent)`;
    db.prepare(`
      INSERT INTO alerts (id, family_id, profile_id, tier, title, description, preview_type, preview_content, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(alertId, familyId, elderId, 3, 'Emergency SOS Alert', 'Emergency SOS pressed by Dadu SOS!', 'phone_call', previewContent, nowIso);

    // 3. Insert feed message
    const msgId = uuidv4();
    db.prepare(`
      INSERT INTO messages (id, from_profile_id, to_family_id, content, type, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(msgId, elderId, familyId, '🚨 EMERGENCY ALERT: Dadu SOS needs help immediately!', 'emergency', nowIso);

    // Verify alerts table has Tier 3
    const alerts = db.prepare('SELECT * FROM alerts WHERE family_id = ? ORDER BY created_at DESC').all(familyId);
    assert.strictEqual(alerts.length, 1);
    assert.strictEqual(alerts[0].tier, 3);
    assert.strictEqual(alerts[0].preview_type, 'phone_call');
    assert.ok(alerts[0].preview_content.includes('🚨 Urgent Saathi Emergency'));

    // Verify messages table has emergency post
    const feed = db.prepare('SELECT * FROM messages WHERE to_family_id = ? ORDER BY created_at DESC').all(familyId);
    assert.strictEqual(feed.length, 1);
    assert.strictEqual(feed[0].type, 'emergency');
    assert.ok(feed[0].content.includes('EMERGENCY ALERT'));
  });

  test('Family Discovery: Joined members who did not create the family can discover it via auth query', () => {
    // 1. Creator creates family
    const creatorUserId = uuidv4();
    const familyId = uuidv4();
    db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(
      creatorUserId, 'creator@example.com', 'hash'
    );
    db.prepare('INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)').run(
      familyId, 'Sharma Parivar', creatorUserId
    );

    // 2. Another user joins as a member (e.g. Priya or Chachi Ji)
    const memberUserId = uuidv4();
    const memberProfileId = uuidv4();
    db.prepare('INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)').run(
      memberUserId, 'member@example.com', 'hash'
    );
    db.prepare(`
      INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `).run(memberProfileId, 'Priya Member', 'child', 'en-IN', familyId, memberUserId);

    // 3. Query families for member user (verifying our updated query logic)
    const memberFamilies = db.prepare(`
      SELECT DISTINCT f.* FROM families f
      LEFT JOIN profiles p ON p.family_id = f.id
      WHERE f.creator_user_id = ? OR p.user_id = ?
    `).all(memberUserId, memberUserId);

    assert.strictEqual(memberFamilies.length, 1);
    assert.strictEqual(memberFamilies[0].id, familyId);
    assert.strictEqual(memberFamilies[0].name, 'Sharma Parivar');
  });
});
