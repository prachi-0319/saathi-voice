// src/app/api/invites/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

// Check invite code
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const rawCode = searchParams.get('code');
  if (!rawCode) return NextResponse.json({ error: 'code required' }, { status: 400 });

  const code = rawCode.trim().toUpperCase();
  const db = getDb();
  const invite = db.prepare('SELECT * FROM invites WHERE UPPER(code) = ? AND used_at IS NULL').get(code) as any;

  if (!invite) return NextResponse.json({ error: 'Invalid or expired invite code' }, { status: 404 });
  if (new Date(invite.expires_at) < new Date()) {
    return NextResponse.json({ error: 'Invite code has expired' }, { status: 410 });
  }

  const family = db.prepare('SELECT id, name FROM families WHERE id = ?').get(invite.family_id) as any;
  if (!family) return NextResponse.json({ error: 'Family not found' }, { status: 404 });

  return NextResponse.json({
    valid: true,
    code,
    family: {
      id: family.id,
      name: family.name,
    },
    expiresAt: invite.expires_at,
  });
}

// Generate invite code
export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { familyId } = await req.json();
  if (!familyId) return NextResponse.json({ error: 'familyId required' }, { status: 400 });

  const db = getDb();
  // Check admin
  const family = db.prepare('SELECT * FROM families WHERE id = ?').get(familyId) as any;
  if (!family) return NextResponse.json({ error: 'Family not found' }, { status: 404 });
  if (family.creator_user_id !== auth.userId) {
    const admin = db.prepare('SELECT id FROM profiles WHERE family_id = ? AND user_id = ? AND is_admin = 1').get(familyId, auth.userId);
    if (!admin) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
  }

  // Generate a readable 6-char code
  const code = Math.random().toString(36).substring(2, 8).toUpperCase();
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString();

  db.prepare('INSERT INTO invites (code, family_id, created_by, expires_at) VALUES (?, ?, ?, ?)').run(
    code, familyId, auth.userId, expiresAt
  );

  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';
  return NextResponse.json({
    code,
    link: `${baseUrl}/join?code=${code}`,
    expiresAt,
  });
}

// Use invite code
export async function PATCH(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { code: rawCode, profileId } = await req.json();
  if (!rawCode || !profileId) return NextResponse.json({ error: 'code and profileId required' }, { status: 400 });

  const code = String(rawCode).trim().toUpperCase();
  const db = getDb();
  const invite = db.prepare('SELECT * FROM invites WHERE UPPER(code) = ? AND used_at IS NULL').get(code) as any;

  if (!invite) return NextResponse.json({ error: 'Invalid or expired code' }, { status: 404 });
  if (new Date(invite.expires_at) < new Date()) {
    return NextResponse.json({ error: 'Invite code has expired' }, { status: 410 });
  }

  // Link profile to family
  db.prepare('UPDATE profiles SET family_id = ? WHERE id = ?').run(invite.family_id, profileId);

  // Mark invite as used
  db.prepare('UPDATE invites SET used_at = ?, used_by_profile_id = ? WHERE UPPER(code) = ?').run(
    new Date().toISOString(), profileId, code
  );

  const family = db.prepare('SELECT * FROM families WHERE id = ?').get(invite.family_id);
  return NextResponse.json({ success: true, family });
}
