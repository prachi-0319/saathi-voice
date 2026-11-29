// src/app/api/stt/route.ts
// Server-side only - handles Sarvam STT with browser Speech API fallback
import { NextRequest, NextResponse } from 'next/server';
import { sarvamSTT } from '@/lib/sarvam';

export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  try {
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
    console.error('STT error:', err.message);
    // Return a signal for the client to fall back to browser STT
    return NextResponse.json(
      { error: err.message, fallback: true },
      { status: 503 }
    );
  }
}
