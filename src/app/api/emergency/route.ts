// src/app/api/emergency/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { profileId, familyId } = await req.json();

    if (!profileId || !familyId) {
      return NextResponse.json({ error: 'profileId and familyId required' }, { status: 400 });
    }

    const db = getDb();
    const id = uuidv4();
    db.prepare(
      'INSERT INTO emergency_alerts (id, profile_id, family_id) VALUES (?, ?, ?)'
    ).run(id, profileId, familyId);

    // Also add to family messages feed
    const msgId = uuidv4();
    const profile = db.prepare('SELECT name FROM profiles WHERE id = ?').get(profileId) as any;
    const alertMsg = `🚨 EMERGENCY ALERT: ${profile?.name || 'Someone'} needs help immediately!`;
    db.prepare(
      'INSERT INTO messages (id, from_profile_id, to_family_id, content, type) VALUES (?, ?, ?, ?, ?)'
    ).run(msgId, profileId, familyId, alertMsg, 'emergency');

    return NextResponse.json({ success: true, alertId: id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const familyId = searchParams.get('familyId');
  if (!familyId) return NextResponse.json({ error: 'familyId required' }, { status: 400 });

  const db = getDb();
  const alerts = db.prepare(`
    SELECT ea.*, p.name as profile_name
    FROM emergency_alerts ea
    JOIN profiles p ON p.id = ea.profile_id
    WHERE ea.family_id = ?
    ORDER BY ea.created_at DESC
    LIMIT 10
  `).all(familyId);

  return NextResponse.json({ alerts });
}
