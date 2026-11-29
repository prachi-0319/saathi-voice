// tests/keyless_mode.test.mjs
// Test suite for zero-key mode vs keyed mode, graceful degradation, and browser fallbacks
import { test, describe, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { isSarvamConfigured, sarvamSTT, sarvamTTS } from '../src/lib/sarvam.ts';

describe('Keyless vs Keyed Mode: Sarvam AI Configuration', () => {
  const originalSarvamKey = process.env.SARVAM_API_KEY;

  afterEach(() => {
    process.env.SARVAM_API_KEY = originalSarvamKey;
  });

  test('reports unconfigured when SARVAM_API_KEY is not defined', () => {
    delete process.env.SARVAM_API_KEY;
    assert.strictEqual(isSarvamConfigured(), false);
  });

  test('reports unconfigured when SARVAM_API_KEY is empty string or whitespace', () => {
    process.env.SARVAM_API_KEY = '';
    assert.strictEqual(isSarvamConfigured(), false);

    process.env.SARVAM_API_KEY = '   ';
    assert.strictEqual(isSarvamConfigured(), false);
  });

  test('reports unconfigured when SARVAM_API_KEY is dummy placeholder', () => {
    process.env.SARVAM_API_KEY = 'your_sarvam_api_key_here';
    assert.strictEqual(isSarvamConfigured(), false);
  });

  test('reports configured when SARVAM_API_KEY has a non-dummy key', () => {
    process.env.SARVAM_API_KEY = 'sk-sarvam-live-test-key-12345';
    assert.strictEqual(isSarvamConfigured(), true);
  });
});

describe('Keyless Fallback Handling: Exceptions & Signal Codes', () => {
  const originalSarvamKey = process.env.SARVAM_API_KEY;

  beforeEach(() => {
    delete process.env.SARVAM_API_KEY;
  });

  afterEach(() => {
    process.env.SARVAM_API_KEY = originalSarvamKey;
  });

  test('sarvamSTT throws SARVAM_API_KEY_NOT_SET for route to catch gracefully', async () => {
    const fakeBuffer = Buffer.from('RIFF....WAVE');
    await assert.rejects(
      async () => {
        await sarvamSTT(fakeBuffer, 'hi-IN');
      },
      {
        message: 'SARVAM_API_KEY_NOT_SET',
      }
    );
  });

  test('sarvamTTS throws SARVAM_API_KEY_NOT_SET for route to catch gracefully', async () => {
    await assert.rejects(
      async () => {
        await sarvamTTS('नमस्ते', 'hi-IN');
      },
      {
        message: 'SARVAM_API_KEY_NOT_SET',
      }
    );
  });
});

describe('Keyless Fallback Handling: Gemini / Ask Fallback Logic', () => {
  function getAskFallback(language, apiKey) {
    if (!apiKey || apiKey.trim() === '' || apiKey === 'your_gemini_api_key_here') {
      const fallback = language?.startsWith('en')
        ? 'AI answering key (GEMINI_API_KEY) is not set. Medicine reminders and family messages work fully without keys!'
        : language === 'hi-Latn'
        ? 'AI question-answer key (GEMINI_API_KEY) set nahi hai. Aap bina key ke dawai reminder aur family messages chala sakte hain!'
        : 'AI प्रश्न-उत्तर कुंजी (GEMINI_API_KEY) सेट नहीं है। आप बिना कुंजी के दवाई रिमाइंडर और परिवार संदेश सभी फीचर्स चला सकते हैं!';
      return { answer: fallback, noKey: true };
    }
    return { noKey: false };
  }

  test('returns polite Hindi explanation without key in Hindi mode', () => {
    const res = getAskFallback('hi-IN', undefined);
    assert.strictEqual(res.noKey, true);
    assert.ok(res.answer.includes('GEMINI_API_KEY'));
    assert.ok(res.answer.includes('दवाई रिमाइंडर'));
  });

  test('returns polite English explanation without key in English mode', () => {
    const res = getAskFallback('en-IN', '');
    assert.strictEqual(res.noKey, true);
    assert.ok(res.answer.includes('GEMINI_API_KEY'));
    assert.ok(res.answer.includes('Medicine reminders'));
  });

  test('returns polite Hinglish explanation without key in Hinglish mode', () => {
    const res = getAskFallback('hi-Latn', '');
    assert.strictEqual(res.noKey, true);
    assert.ok(res.answer.includes('GEMINI_API_KEY'));
    assert.ok(res.answer.includes('dawai reminder'));
  });

  test('detects dummy placeholder key and avoids crashing', () => {
    const res = getAskFallback('en-IN', 'your_gemini_api_key_here');
    assert.strictEqual(res.noKey, true);
  });
});
