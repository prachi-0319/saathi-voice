// src/app/api/checkins/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { computeCheckInStatus, generateCheckInFeedMessage } from '@/lib/checkin';

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const profileId = searchParams.get('profileId');
  if (!profileId) return NextResponse.json({ error: 'profileId is required' }, { status: 400 });

  try {
    const db = getDb();
    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId) as any;
    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

    // Find today's check-ins (calendar date match)
    const checkins = db.prepare(`
      SELECT * FROM checkins
      WHERE profile_id = ?
        AND (date(created_at, 'localtime') = date('now', 'localtime') OR date(created_at) = date('now'))
      ORDER BY created_at DESC
    `).all(profileId) as any[];

    const checkinTime = profile.checkin_time || '08:00';
    const status = computeCheckInStatus({
      checkinTime,
      todayCheckIns: checkins,
      currentTime: new Date(),
    });

    return NextResponse.json({
      success: true,
      profile: {
        id: profile.id,
        name: profile.name,
        role: profile.role,
        language: profile.language,
        checkin_time: checkinTime,
      },
      checkinTime,
      status,
      todayCheckIn: checkins[0] || null,
      allTodayCheckIns: checkins,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const body = await req.json();
    const { profileId, medicineAnswer = 'yes', moodAnswer = 'fine', rawText = '' } = body;

    if (!profileId) {
      return NextResponse.json({ error: 'profileId is required' }, { status: 400 });
    }

    const db = getDb();
    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(profileId) as any;
    if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

    const checkinId = uuidv4();
    const nowIso = new Date().toISOString();
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Insert check-in record
    db.prepare(`
      INSERT INTO checkins (id, profile_id, time, medicine_answer, mood_answer, raw_text, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(checkinId, profileId, nowTime, medicineAnswer, moodAnswer, rawText, nowIso);

    let feedMessage = null;
    let alertRecord = null;

    // 2. If profile is linked to a family, post to Feed and record Tier 1 Routine Alert
    if (profile.family_id) {
      const feedText = generateCheckInFeedMessage(profile.name, medicineAnswer, moodAnswer, profile.language);
      const msgId = uuidv4();

      db.prepare(`
        INSERT INTO messages (id, from_profile_id, to_family_id, content, type, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(msgId, profile.id, profile.family_id, feedText, 'text', nowIso);

      feedMessage = {
        id: msgId,
        content: feedText,
        created_at: nowIso,
      };

      // Tier 1 Alert
      const alertId = uuidv4();
      const alertTitle = 'Routine Check-in Completed';
      const alertDesc = medicineAnswer === 'yes'
        ? `${profile.name} took morning medicine and feels fine.`
        : `${profile.name} completed check-in (Medicine: ${medicineAnswer}, Mood: ${moodAnswer}).`;

      db.prepare(`
        INSERT INTO alerts (id, family_id, profile_id, tier, title, description, preview_type, preview_content, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(alertId, profile.family_id, profile.id, 1, alertTitle, alertDesc, null, null, nowIso);

      alertRecord = {
        id: alertId,
        tier: 1,
        title: alertTitle,
        description: alertDesc,
      };
    }

    const checkin = db.prepare('SELECT * FROM checkins WHERE id = ?').get(checkinId);

    return NextResponse.json({
      success: true,
      checkin,
      feedMessage,
      alert: alertRecord,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
