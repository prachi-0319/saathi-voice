// src/app/api/alerts/simulate/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { generateTier2Preview, generateTier3Preview } from '@/lib/checkin';

export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const body = await req.json();
    const { type, profileId: requestedProfileId, familyId: requestedFamilyId } = body;

    const db = getDb();

    // 1. Resolve profile
    let profile: any = null;
    if (requestedProfileId) {
      profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(requestedProfileId);
    }

    // If requested profile is a caregiver/child, find the elder profile in their family to simulate for
    const familyIdToSearch = requestedFamilyId || profile?.family_id;
    if (profile && profile.role !== 'grandparent' && profile.role !== 'parent' && familyIdToSearch) {
      const elderInFamily = db.prepare(`
        SELECT * FROM profiles
        WHERE family_id = ? AND role IN ('grandparent', 'parent')
        ORDER BY created_at ASC
        LIMIT 1
      `).get(familyIdToSearch);
      if (elderInFamily) {
        profile = elderInFamily;
      }
    }

    if (!profile) {
      // Find an elder profile or any profile in the database
      profile = db.prepare(`
        SELECT * FROM profiles
        ORDER BY CASE WHEN role IN ('grandparent', 'parent') THEN 0 ELSE 1 END, created_at ASC
        LIMIT 1
      `).get();
    }
    if (!profile) return NextResponse.json({ error: 'No profile found to simulate' }, { status: 404 });

    // 2. Resolve family
    let familyId = requestedFamilyId || profile.family_id;
    if (!familyId) {
      // Demo fallback: if profile has no family (e.g. solo account), resolve to the demo family & elder
      const fallbackFamily = db.prepare('SELECT id FROM families LIMIT 1').get() as any;
      if (fallbackFamily) {
        familyId = fallbackFamily.id;
        const elderInFamily = db.prepare(`
          SELECT * FROM profiles
          WHERE family_id = ? AND role IN ('grandparent', 'parent')
          ORDER BY created_at ASC
          LIMIT 1
        `).get(fallbackFamily.id) as any;
        if (elderInFamily) {
          profile = elderInFamily;
        }
      }
    }
    if (!familyId) {
      return NextResponse.json({ error: 'Profile is not linked to any family' }, { status: 400 });
    }

    const nowIso = new Date().toISOString();
    const alertId = uuidv4();
    const scheduledTime = profile.checkin_time || '8:00 AM';

    let tier: 1 | 2 | 3 = 2;
    let title = '';
    let description = '';
    let previewType: 'whatsapp_sms' | 'phone_call' | null = null;
    let previewContent: string | null = null;

    if (type === 'missed_checkin') {
      tier = 2;
      title = 'Caregiver Nudge (Missed Check-in)';
      description = `${profile.name} missed the morning check-in window (no response by end of window).`;
      previewType = 'whatsapp_sms';
      previewContent = generateTier2Preview(profile.name, 'missed_checkin', scheduledTime);
    } else if (type === 'medicine_not_confirmed') {
      tier = 2;
      title = 'Caregiver Nudge (Medicine Unconfirmed)';
      description = `Morning medicine not confirmed 60 minutes after scheduled time for ${profile.name}.`;
      previewType = 'whatsapp_sms';
      previewContent = generateTier2Preview(profile.name, 'medicine_not_confirmed', scheduledTime);
    } else if (type === 'sos_pressed') {
      tier = 3;
      title = 'Emergency SOS Alert';
      description = `Emergency SOS pressed by ${profile.name}!`;
      previewType = 'phone_call';
      previewContent = generateTier3Preview(profile.name, 'sos_pressed', 'Family');

      // Also record in emergency_alerts and feed messages
      const emergencyId = uuidv4();
      db.prepare(`
        INSERT INTO emergency_alerts (id, profile_id, family_id, created_at)
        VALUES (?, ?, ?, ?)
      `).run(emergencyId, profile.id, familyId, nowIso);

      const msgId = uuidv4();
      db.prepare(`
        INSERT INTO messages (id, from_profile_id, to_family_id, content, type, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(msgId, profile.id, familyId, `🚨 EMERGENCY SOS triggered by ${profile.name}!`, 'emergency', nowIso);
    } else {
      return NextResponse.json({ error: 'Invalid simulation type' }, { status: 400 });
    }

    // Insert alert
    db.prepare(`
      INSERT INTO alerts (id, family_id, profile_id, tier, title, description, preview_type, preview_content, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(alertId, familyId, profile.id, tier, title, description, previewType, previewContent, nowIso);

    const alert = db.prepare(`
      SELECT a.*, p.name as profile_name, p.photo_url
      FROM alerts a
      LEFT JOIN profiles p ON a.profile_id = p.id
      WHERE a.id = ?
    `).get(alertId);

    return NextResponse.json({ success: true, alert });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
