// src/app/api/messages/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';
import { v4 as uuidv4 } from 'uuid';

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const familyId = searchParams.get('familyId');
  if (!familyId) return NextResponse.json({ error: 'familyId required' }, { status: 400 });

  const db = getDb();
  const messages = db.prepare(`
    SELECT m.*, p.name as from_name, p.photo_url as from_photo
    FROM messages m
    JOIN profiles p ON p.id = m.from_profile_id
    WHERE m.to_family_id = ?
    ORDER BY m.created_at DESC
    LIMIT 50
  `).all(familyId);

  return NextResponse.json({ messages });
}

export async function POST(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  try {
    const { fromProfileId, toFamilyId, content, type = 'text' } = await req.json();

    if (!fromProfileId || !toFamilyId || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = getDb();
    const id = uuidv4();
    db.prepare(
      'INSERT INTO messages (id, from_profile_id, to_family_id, content, type) VALUES (?, ?, ?, ?, ?)'
    ).run(id, fromProfileId, toFamilyId, content, type);

    return NextResponse.json({ success: true, messageId: id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
