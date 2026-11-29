// src/app/api/tts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { sarvamTTS, isSarvamConfigured } from '@/lib/sarvam';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { text, language = 'hi-IN' } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
    }

    // If Sarvam API key is not set, gracefully signal browser SpeechSynthesis fallback
    if (!isSarvamConfigured()) {
      return NextResponse.json({
        fallback: true,
        noKey: true,
        message: 'SARVAM_API_KEY is not configured. Falling back to browser speech synthesis.',
      }, { status: 200 });
    }

    const audioBuffer = await sarvamTTS(text, language);

    return new NextResponse(new Uint8Array(audioBuffer), {
      headers: {
        'Content-Type': 'audio/wav',
        'Content-Length': String(audioBuffer.length),
        'Cache-Control': 'no-store',
      },
    });
  } catch (err: any) {
    console.warn('TTS notice:', err.message);
    return NextResponse.json({
      error: err.message,
      fallback: true,
      noKey: err.message === 'SARVAM_API_KEY_NOT_SET',
    }, { status: 200 });
  }
}
