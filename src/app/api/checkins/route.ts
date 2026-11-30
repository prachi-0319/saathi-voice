// src/app/api/checkins/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';
import { isElderRole } from '@/lib/rbac';
import {
  computeCheckInStatus,
  generateCheckInFeedMessage,
  evaluateAlertTier,
  generateTier2Preview,
  timeToMinutes,
  isSameDay,
} from '@/lib/checkin';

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

    const checkinTime = profile.checkin_time || '08:00';
    const isElder = isElderRole(profile.role);

    // Morning check-in is exclusively for elders (grandparent or parent)
    if (!isElder) {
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
        status: 'not_due',
        todayCheckIn: null,
        allTodayCheckIns: [],
        isElder: false,
      });
    }

    // Find today's check-ins using isSameDay for reliable calendar date matching
    const checkins = db.prepare(`
      SELECT * FROM checkins
      WHERE profile_id = ?
      ORDER BY created_at DESC
      LIMIT 20
    `).all(profileId) as any[];

    const todayCheckIns = checkins.filter(c => isSameDay(c.created_at, new Date()));
    const status = computeCheckInStatus({
      checkinTime,
      todayCheckIns,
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
      todayCheckIn: todayCheckIns[0] || null,
      allTodayCheckIns: todayCheckIns,
      isElder: true,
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

    // Idempotency: prevent double-submit within 5 seconds for identical answers
    const recent = db.prepare(`
      SELECT * FROM checkins
      WHERE profile_id = ?
        AND medicine_answer = ?
        AND mood_answer = ?
        AND (strftime('%s', 'now') - strftime('%s', created_at)) < 5
      ORDER BY created_at DESC
      LIMIT 1
    `).get(profileId, medicineAnswer, moodAnswer) as any;

    if (recent) {
      return NextResponse.json({
        success: true,
        checkin: recent,
        duplicatePrevented: true,
      });
    }

    const checkinId = uuidv4();
    const now = new Date();
    const nowIso = now.toISOString();
    const nowTime = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Insert check-in record
    db.prepare(`
      INSERT INTO checkins (id, profile_id, time, medicine_answer, mood_answer, raw_text, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(checkinId, profileId, nowTime, medicineAnswer, moodAnswer, rawText, nowIso);

    let feedMessage = null;
    let alertRecord = null;

    // 2. If profile is linked to a family, post to Feed and evaluate Caregiver Alert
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

      // Evaluate Caregiver Alert Tier according to business rules
      const checkinTime = profile.checkin_time || '08:00';
      const scheduledMins = timeToMinutes(checkinTime);
      const nowMins = timeToMinutes(now);
      const minutesSinceScheduled = Math.max(0, nowMins - scheduledMins);

      const evaluation = evaluateAlertTier({
        checkInStatus: 'done',
        medicineAnswer,
        minutesSinceScheduled,
      }) || {
        tier: 1 as const,
        title: 'Routine Check-in Completed',
        description: medicineAnswer === 'yes'
          ? `${profile.name} took morning medicine and feels fine.`
          : `${profile.name} completed check-in (Medicine: ${medicineAnswer}, Mood: ${moodAnswer}).`,
      };

      const alertId = uuidv4();
      let previewType: string | null = null;
      let previewContent: string | null = null;

      if (evaluation.tier === 2) {
        previewType = 'whatsapp_sms';
        previewContent = generateTier2Preview(profile.name, 'medicine_not_confirmed', checkinTime);
      }

      db.prepare(`
        INSERT INTO alerts (id, family_id, profile_id, tier, title, description, preview_type, preview_content, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(alertId, profile.family_id, profile.id, evaluation.tier, evaluation.title, evaluation.description, previewType, previewContent, nowIso);

      alertRecord = {
        id: alertId,
        tier: evaluation.tier,
        title: evaluation.title,
        description: evaluation.description,
        preview_type: previewType,
        preview_content: previewContent,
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
