// src/lib/sarvam.ts
// Server-side only. Never import in client components.

const SARVAM_BASE = 'https://api.sarvam.ai';

export async function sarvamSTT(audioBuffer: Buffer, languageCode: string = 'unknown'): Promise<string> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) throw new Error('SARVAM_API_KEY not set');

  const formData = new FormData();
  const blob = new Blob([new Uint8Array(audioBuffer)], { type: 'audio/wav' });
  formData.append('file', blob, 'audio.wav');
  formData.append('model', 'saaras:v3');
  if (languageCode !== 'unknown') {
    formData.append('language_code', languageCode);
  }

  const response = await fetch(`${SARVAM_BASE}/speech-to-text`, {
    method: 'POST',
    headers: {
      'api-subscription-key': apiKey,
    },
    body: formData,
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Sarvam STT error: ${response.status} ${err}`);
  }

  const data = await response.json() as { transcript: string };
  return data.transcript || '';
}

export async function sarvamTTS(text: string, languageCode: string = 'hi-IN'): Promise<Buffer> {
  const apiKey = process.env.SARVAM_API_KEY;
  if (!apiKey) throw new Error('SARVAM_API_KEY not set');

  // Map language to valid Bulbul v3 / v4-flash speaker
  const speakerMap: Record<string, string> = {
    'hi-IN': 'kavya',
    'en-IN': 'simran',
    'hi': 'kavya',
    'en': 'simran',
  };
  const targetLang = languageCode === 'en-IN' ? 'en-IN' : 'hi-IN';
  const speaker = speakerMap[targetLang] || 'kavya';

  const validKey = apiKey;

  // Call Sarvam TTS with latest Bulbul model: bulbul:v4-flash
  // with fallback to bulbul:v3 if v4-flash is unavailable for the tier
  async function callBulbul(modelName: string) {
    return fetch(`${SARVAM_BASE}/text-to-speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-subscription-key': validKey,
      },
      body: JSON.stringify({
        inputs: [text],
        target_language_code: targetLang,
        speaker,
        model: modelName,
        pitch: 0,
        pace: 0.9,         // slightly slower = elder-friendly
        loudness: 1.5,
        speech_sample_rate: 22050,
        enable_preprocessing: true,
      }),
    });
  }

  let response = await callBulbul('bulbul:v4-flash');

  // If latest model returns 400/404, fallback to bulbul:v3
  if (!response.ok && response.status !== 401 && response.status !== 403) {
    console.warn(`[Sarvam TTS] bulbul:v4-flash returned status ${response.status}. Attempting bulbul:v3 fallback.`);
    response = await callBulbul('bulbul:v3');
  }

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`Sarvam TTS error: ${response.status} ${err}`);
  }

  const data = await response.json() as { audios: string[] };
  if (!data.audios || data.audios.length === 0) {
    throw new Error('No audio returned from Sarvam TTS');
  }

  // Response is base64-encoded WAV
  const base64 = data.audios[0];
  return Buffer.from(base64, 'base64');
}
