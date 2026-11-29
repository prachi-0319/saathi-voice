// src/app/api/auth/login/route.ts
import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { getDb } from '@/lib/db';
import { signToken } from '@/lib/auth';

export async function POST(req: NextRequest) {
  try {
    const { email, phone, password } = await req.json();

    if (!password || (!email && !phone)) {
      return NextResponse.json({ error: 'Credentials required' }, { status: 400 });
    }

    const db = getDb();
    const user = email
      ? db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any
      : db.prepare('SELECT * FROM users WHERE phone = ?').get(phone) as any;

    if (!user) {
      return NextResponse.json({ error: 'Account not found' }, { status: 401 });
    }

    const valid = bcrypt.compareSync(password, user.password_hash);
    if (!valid) {
      return NextResponse.json({ error: 'Wrong password' }, { status: 401 });
    }

    const token = signToken({ userId: user.id, email: user.email, phone: user.phone });

    // Get profiles for this user
    const profiles = db.prepare('SELECT * FROM profiles WHERE user_id = ?').all(user.id);

    // Get family if any
    const families = db.prepare('SELECT * FROM families WHERE creator_user_id = ?').all(user.id);

    const response = NextResponse.json({
      success: true,
      userId: user.id,
      profiles,
      families,
    });
    response.cookies.set('saathi_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });
    return response;
  } catch (err: any) {
    console.error('Login error:', err);
    return NextResponse.json({ error: err.message || 'Server error' }, { status: 500 });
  }
}
