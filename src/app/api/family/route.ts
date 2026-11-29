// src/app/api/family/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const familyId = searchParams.get('familyId');
  if (!familyId) return NextResponse.json({ error: 'familyId required' }, { status: 400 });

  const db = getDb();
  const family = db.prepare('SELECT * FROM families WHERE id = ?').get(familyId) as any;
  if (!family) return NextResponse.json({ error: 'Family not found' }, { status: 404 });

  const members = db.prepare('SELECT * FROM profiles WHERE family_id = ?').all(familyId);

  // Get reminders for all family members (dashboard)
  const memberIds = (members as any[]).map(m => m.id);
  let reminders: any[] = [];
  let recentLogs: any[] = [];
  if (memberIds.length > 0) {
    const placeholders = memberIds.map(() => '?').join(',');
    reminders = db.prepare(
      `SELECT r.*, p.name as profile_name FROM reminders r
       JOIN profiles p ON p.id = r.profile_id
       WHERE r.profile_id IN (${placeholders}) AND r.active = 1
       ORDER BY r.dose_time`
    ).all(...memberIds);

    const today = new Date().toISOString().split('T')[0];
    recentLogs = db.prepare(
      `SELECT rl.*, r.medicine_name, p.name as profile_name
       FROM reminder_logs rl
       JOIN reminders r ON r.id = rl.reminder_id
       JOIN profiles p ON p.id = r.profile_id
       WHERE r.profile_id IN (${placeholders}) AND rl.scheduled_at LIKE ?
       ORDER BY rl.scheduled_at`
    ).all(...memberIds, `${today}%`);
  }

  return NextResponse.json({ family, members, reminders, recentLogs });
}
