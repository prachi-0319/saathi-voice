// src/app/api/reminders/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const profileId = searchParams.get('profileId');

  if (!profileId) return NextResponse.json({ error: 'profileId required' }, { status: 400 });

  const db = getDb();
  const reminders = db.prepare('SELECT * FROM reminders WHERE profile_id = ? AND active = 1 ORDER BY dose_time').all(profileId);

  // Get today's logs
  const today = new Date().toISOString().split('T')[0];
  const logs = db.prepare(
    `SELECT rl.* FROM reminder_logs rl
     JOIN reminders r ON r.id = rl.reminder_id
     WHERE r.profile_id = ? AND rl.scheduled_at LIKE ?`
  ).all(profileId, `${today}%`);

  return NextResponse.json({ reminders, logs });
}

export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { profileId, medicineName, doseTime, days = 'daily' } = await req.json();

    if (!profileId || !medicineName || !doseTime) {
      return NextResponse.json({ error: 'profileId, medicineName, doseTime required' }, { status: 400 });
    }

    const db = getDb();
    const id = uuidv4();
    db.prepare(
      'INSERT INTO reminders (id, profile_id, medicine_name, dose_time, days, active) VALUES (?, ?, ?, ?, ?, 1)'
    ).run(id, profileId, medicineName, doseTime, days);

    const reminder = db.prepare('SELECT * FROM reminders WHERE id = ?').get(id);
    return NextResponse.json({ reminder });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
