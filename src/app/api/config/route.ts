// src/app/api/config/route.ts
import { NextResponse } from 'next/server';
import { isSarvamConfigured } from '@/lib/sarvam';

export const runtime = 'nodejs';

export async function GET() {
  const geminiKey = process.env.GEMINI_API_KEY;
  const isGeminiConfigured = Boolean(
    geminiKey && geminiKey.trim() !== '' && geminiKey !== 'your_gemini_api_key_here'
  );

  return NextResponse.json({
    sarvamConfigured: isSarvamConfigured(),
    geminiConfigured: isGeminiConfigured,
    browserVoiceFallback: true,
  });
}
