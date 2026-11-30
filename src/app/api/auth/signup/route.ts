// src/app/api/auth/signup/route.ts
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, phone, password, name, language = 'hi-IN', accountType, familyName, role = 'other', inviteCode, code } = body;
    const effectiveCode = (inviteCode || code || '').trim().toUpperCase();

    if (!password || (!email && !phone)) {
      return NextResponse.json({ error: 'Email or phone and password required' }, { status: 400 });
    }
    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const db = getDb();
    const identifier = email || phone;
    const existing = email
      ? db.prepare('SELECT id FROM users WHERE email = ?').get(email)
      : db.prepare('SELECT id FROM users WHERE phone = ?').get(phone);

    if (existing) {
      return NextResponse.json({ error: 'Account already exists' }, { status: 409 });
    }

    // Check if valid invite code was provided
    let inviteFamilyId: string | null = null;
    let validInviteCode: string | null = null;
    if (effectiveCode) {
      const invite = db.prepare('SELECT * FROM invites WHERE UPPER(code) = ? AND used_at IS NULL').get(effectiveCode) as any;
      if (invite && new Date(invite.expires_at) >= new Date()) {
        inviteFamilyId = invite.family_id;
        validInviteCode = invite.code;
      }
    }

    const hash = bcrypt.hashSync(password, 10);
    const userId = uuidv4();

    db.prepare('INSERT INTO users (id, email, phone, password_hash) VALUES (?, ?, ?, ?)').run(
      userId, email || null, phone || null, hash
    );

    let familyId: string | null = null;
    let profileId = uuidv4();

    if (inviteFamilyId) {
      // Joined via invite code! Connect profile directly to target family
      familyId = inviteFamilyId;
      db.prepare(`INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
        VALUES (?, ?, ?, ?, ?, ?, 0)`).run(profileId, name, role, language, familyId, userId);

      // Mark invite as used
      if (validInviteCode) {
        db.prepare('UPDATE invites SET used_at = ?, used_by_profile_id = ? WHERE UPPER(code) = ?').run(
          new Date().toISOString(), profileId, validInviteCode
        );
      }
    } else if (accountType === 'family') {
      // Create family
      familyId = uuidv4();
      const fname = familyName || `${name} Parivar`;
      db.prepare('INSERT INTO families (id, name, creator_user_id) VALUES (?, ?, ?)').run(familyId, fname, userId);

      // Create admin profile for creator
      db.prepare(`INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
        VALUES (?, ?, ?, ?, ?, ?, 1)`).run(profileId, name, role, language, familyId, userId);
    } else {
      // Individual profile
      db.prepare(`INSERT INTO profiles (id, name, role, language, family_id, user_id, is_admin)
        VALUES (?, ?, ?, ?, ?, ?, 0)`).run(profileId, name, role, language, null, userId);
    }

    const token = signToken({ userId, email, phone });
    const response = NextResponse.json({
      success: true,
      userId,
      profileId,
      familyId,
    });
    response.cookies.set('saathi_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });
    return response;
  } catch (err: any) {
    console.error('Signup error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
