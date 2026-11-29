// src/app/api/profiles/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { name, role = 'other', language = 'hi-IN', familyId, photoUrl } = await req.json();

    if (!name) return NextResponse.json({ error: 'Name required' }, { status: 400 });

    const db = getDb();

    // Verify the caller is an admin of this family if familyId provided
    if (familyId) {
      const family = db.prepare('SELECT * FROM families WHERE id = ?').get(familyId) as any;
      if (!family) return NextResponse.json({ error: 'Family not found' }, { status: 404 });
      if (family.creator_user_id !== auth.userId) {
        // Check if any of their profiles is an admin of this family
        const adminProfile = db.prepare(
          'SELECT id FROM profiles WHERE family_id = ? AND user_id = ? AND is_admin = 1'
        ).get(familyId, auth.userId);
        if (!adminProfile) return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
      }
    }

    const id = uuidv4();
    db.prepare(
      'INSERT INTO profiles (id, name, role, language, photo_url, family_id, user_id, is_admin) VALUES (?, ?, ?, ?, ?, ?, ?, 0)'
    ).run(id, name, role, language, photoUrl || null, familyId || null, null);

    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(id);
    return NextResponse.json({ profile });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
