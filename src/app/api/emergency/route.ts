// src/app/api/emergency/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { generateTier3Preview } from '@/lib/checkin';

export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { profileId, familyId: requestedFamilyId } = await req.json();

    if (!profileId) {
      return NextResponse.json({ error: 'profileId required' }, { status: 400 });
    }

    const db = getDb();
    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId) as any;
    if (!profile) {
      return NextResponse.json({ error: 'Profile not found' }, { status: 404 });
    }

    // Resolve family ID: from body, profile record, or fallback to first family
    let familyId = requestedFamilyId || profile.family_id;
    if (!familyId) {
      const fallbackFamily = db.prepare('SELECT id FROM families LIMIT 1').get() as any;
      if (fallbackFamily) {
        familyId = fallbackFamily.id;
      }
    }

    if (!familyId) {
      return NextResponse.json({ error: 'No family found to broadcast emergency' }, { status: 400 });
    }

    const now = new Date();
    const nowIso = now.toISOString();

    // 1. Insert into emergency_alerts table
    const emergencyAlertId = uuidv4();
    db.prepare(`
      INSERT INTO emergency_alerts (id, profile_id, family_id, created_at)
      VALUES (?, ?, ?, ?)
    `).run(emergencyAlertId, profile.id, familyId, nowIso);

    // 2. Insert Tier 3 Emergency into alerts table (with automated phone-call preview)
    const alertId = uuidv4();
    const previewContent = generateTier3Preview(profile.name, 'sos_pressed', 'Family');
    db.prepare(`
      INSERT INTO alerts (id, family_id, profile_id, tier, title, description, preview_type, preview_content, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      alertId,
      familyId,
      profile.id,
      3,
      'Emergency SOS Alert',
      `Emergency SOS pressed by ${profile.name}!`,
      'phone_call',
      previewContent,
      nowIso
    );

    // 3. Post emergency alert message to family messages feed
    const msgId = uuidv4();
    const alertMsg = `🚨 EMERGENCY ALERT: ${profile.name} needs help immediately!`;
    db.prepare(`
      INSERT INTO messages (id, from_profile_id, to_family_id, content, type, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(msgId, profile.id, familyId, alertMsg, 'emergency', nowIso);

    return NextResponse.json({
      success: true,
      alertId,
      emergencyAlertId,
      messageId: msgId,
    });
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
