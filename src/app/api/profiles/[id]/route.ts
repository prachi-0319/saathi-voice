// src/app/api/profiles/[id]/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const db = getDb();
  const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(params.id);
  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

  return NextResponse.json({ profile });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM profiles WHERE id = ?').get(params.id) as any;
    if (!existing) return NextResponse.json({ error: 'Profile not found' }, { status: 404 });

    const body = await req.json();
    const { name, role, language, photoUrl, checkinTime, checkin_time } = body;

    const updatedName = name !== undefined ? name.trim() : existing.name;
    const updatedRole = role !== undefined ? role : existing.role;
    const updatedLang = language !== undefined ? language : existing.language;
    const updatedPhoto = photoUrl !== undefined ? photoUrl : existing.photo_url;
    const updatedCheckinTime = checkinTime !== undefined
      ? checkinTime
      : (checkin_time !== undefined ? checkin_time : (existing.checkin_time || '08:00'));

    db.prepare(`
      UPDATE profiles
      SET name = ?, role = ?, language = ?, photo_url = ?, checkin_time = ?
      WHERE id = ?
    `).run(updatedName, updatedRole, updatedLang, updatedPhoto, updatedCheckinTime, params.id);

    const profile = db.prepare('SELECT * FROM profiles WHERE id = ?').get(params.id);
    return NextResponse.json({ success: true, profile });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
