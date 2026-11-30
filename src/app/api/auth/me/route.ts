// src/app/api/auth/me/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';
import { getDb } from '@/lib/db';

export async function GET(req: NextRequest) {
  const auth = getAuthFromRequest(req);
  if (!auth) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const db = getDb();
  const user = db.prepare('SELECT id, email, phone, created_at FROM users WHERE id = ?').get(auth.userId) as any;
  if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 });

  const profiles = db.prepare('SELECT * FROM profiles WHERE user_id = ?').all(auth.userId);
  const families = db.prepare(`
    SELECT DISTINCT f.* FROM families f
    LEFT JOIN profiles p ON p.family_id = f.id
    WHERE f.creator_user_id = ? OR p.user_id = ?
  `).all(auth.userId, auth.userId);

  return NextResponse.json({ user, profiles, families });
}

export async function DELETE(req: NextRequest) {
  const response = NextResponse.json({ success: true });
  response.cookies.delete('saathi_token');
  return response;
}
