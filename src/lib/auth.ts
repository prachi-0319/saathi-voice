// src/lib/auth.ts
import jwt from 'jsonwebtoken';
import { NextRequest } from 'next/server';

const JWT_SECRET = process.env.JWT_SECRET || 'saathi-dev-secret-change-in-production';

export interface AuthPayload {
  userId: string;
  email?: string;
  phone?: string;
}

export function signToken(payload: AuthPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '30d' });
}

export function verifyToken(token: string): AuthPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as AuthPayload;
  } catch {
    return null;
  }
}

export function getAuthFromRequest(req: NextRequest): AuthPayload | null {
  const cookie = req.cookies.get('saathi_token');
  if (!cookie) return null;
  return verifyToken(cookie.value);
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const cookie = req.cookies.get('saathi_token');
  return cookie?.value ?? null;
}
