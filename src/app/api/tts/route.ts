// src/app/api/tts/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { sarvamTTS } from '@/lib/sarvam';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
    const { text, language = 'hi-IN' } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'No text provided' }, { status: 400 });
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
    console.error('TTS error:', err.message);
    return NextResponse.json({ error: err.message, fallback: true }, { status: 503 });
  }
}
