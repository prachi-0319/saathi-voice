// src/app/api/ask/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { getAuthFromRequest } from '@/lib/auth';

export const runtime = 'nodejs';
export const maxDuration = 30;

const SYSTEM_PROMPT = `You are Saathi, a kind and patient voice assistant for elderly people in India.
Answer questions in a warm, respectful, slow manner.
Rules:
- Use at most 3 short sentences.
- Avoid jargon or complex words.
- If the user speaks Hindi or Hinglish, always reply in simple Hindi written in Devanagari script (never Romanized Hindi) using respectful language ("जी", "आप").
- If the user speaks English, reply in simple Indian English.
- Never say you are an AI unless directly asked.
- Be comforting, like a trusted family member.
- End with an encouraging note if appropriate.`;

export async function POST(req: NextRequest) {
  try {
    const { question, language = 'hi-IN' } = await req.json();

    if (!question) {
      return NextResponse.json({ error: 'No question provided' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback: provide a canned response in Devanagari
      const fallback = language === 'hi-IN'
        ? 'माफ़ कीजिए, अभी जवाब देने में कुछ समस्या आ रही है। कृपया थोड़ी देर बाद फिर से पूछिए जी।'
        : 'Sorry, I am unable to answer right now. Please try again in a moment.';
      return NextResponse.json({ answer: fallback });
    }

    // Use Gemini via OpenAI-compatible endpoint
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'gemini-1.5-flash',
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: question },
          ],
          max_tokens: 200,
          temperature: 0.7,
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json() as any;
    const answer = data.choices?.[0]?.message?.content || (language === 'hi-IN' ? 'माफ़ कीजिए, मैं समझ नहीं पाया।' : 'Sorry, I could not understand.');

    return NextResponse.json({ answer });
  } catch (err: any) {
    console.error('Ask error:', err);
    const fallback = 'माफ़ कीजिए, मैं अभी जवाब नहीं दे पा रहा हूँ। थोड़ी देर में कोशिश कीजिए जी।';
    return NextResponse.json({ answer: fallback });
  }
}
