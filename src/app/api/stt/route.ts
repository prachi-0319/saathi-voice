// src/app/api/stt/route.ts
// Server-side only - handles Sarvam STT with browser Speech API fallback
import { NextRequest, NextResponse } from 'next/server';
import { sarvamSTT, isSarvamConfigured } from '@/lib/sarvam';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    // If Sarvam API key is not set, immediately and gracefully signal browser fallback
    if (!isSarvamConfigured()) {
      return NextResponse.json({
        fallback: true,
        noKey: true,
        message: 'SARVAM_API_KEY is not configured. Falling back to browser speech recognition.',
      }, { status: 200 });
    }

    const formData = await req.formData();
    const audioFile = formData.get('audio') as File | null;
    const language = (formData.get('language') as string) || 'unknown';

    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    const buffer = Buffer.from(await audioFile.arrayBuffer());
    const transcript = await sarvamSTT(buffer, language);

    return NextResponse.json({ transcript, source: 'sarvam' });
  } catch (err: any) {
    console.warn('STT notice:', err.message);
    // Return a signal for the client to fall back to browser STT gracefully
    return NextResponse.json(
      { error: err.message, fallback: true, noKey: err.message === 'SARVAM_API_KEY_NOT_SET' },
      { status: 200 }
    );
  }
}
