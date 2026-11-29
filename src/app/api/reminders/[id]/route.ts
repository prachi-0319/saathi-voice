// src/app/api/reminders/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { action } = await req.json(); // action: 'taken' | 'skip' | 'deactivate'
  const db = getDb();
  const reminderId = params.id;

  if (action === 'taken' || action === 'skip') {
    const logId = uuidv4();
    const now = new Date().toISOString();
    const today = now.split('T')[0];
    const reminder = db.prepare('SELECT * FROM reminders WHERE id = ?').get(reminderId) as any;
    if (!reminder) return NextResponse.json({ error: 'Reminder not found' }, { status: 404 });

    const scheduledAt = `${today}T${reminder.dose_time}:00`;
    // Check if log already exists for today
    const existing = db.prepare(
      'SELECT id FROM reminder_logs WHERE reminder_id = ? AND scheduled_at = ?'
    ).get(reminderId, scheduledAt);

    if (existing) {
      db.prepare('UPDATE reminder_logs SET taken_at = ?, skipped = ? WHERE reminder_id = ? AND scheduled_at = ?').run(
        action === 'taken' ? now : null,
        action === 'skip' ? 1 : 0,
        reminderId,
        scheduledAt
      );
    } else {
      db.prepare('INSERT INTO reminder_logs (id, reminder_id, scheduled_at, taken_at, skipped) VALUES (?, ?, ?, ?, ?)').run(
        logId, reminderId, scheduledAt,
        action === 'taken' ? now : null,
        action === 'skip' ? 1 : 0
      );
    }

    return NextResponse.json({ success: true, action });
  }

  if (action === 'deactivate') {
    db.prepare('UPDATE reminders SET active = 0 WHERE id = ?').run(reminderId);
    return NextResponse.json({ success: true });
  }

  return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
}
