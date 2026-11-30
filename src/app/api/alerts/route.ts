// src/app/api/alerts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const familyId = searchParams.get('familyId');
  if (!familyId) return NextResponse.json({ error: 'familyId is required' }, { status: 400 });

  try {
    const db = getDb();
    const alerts = db.prepare(`
      SELECT a.*, p.name as profile_name, p.role as profile_role, p.photo_url
      FROM alerts a
      LEFT JOIN profiles p ON a.profile_id = p.id
      WHERE a.family_id = ?
      ORDER BY a.created_at DESC
      LIMIT 50
    `).all(familyId);

    return NextResponse.json({ success: true, alerts });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
