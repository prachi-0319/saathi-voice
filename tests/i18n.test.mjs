// tests/i18n.test.mjs
// Test suite for internationalization (i18n), fallback cascades, parameter interpolation, and key parity
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { getTranslation, translations } from '../src/lib/i18n/translations.ts';
import { SUPPORTED_LANGUAGES, getLanguageMeta } from '../src/lib/i18n/languages.ts';

describe('i18n: Language & Translation Layer', () => {
  test('returns Hindi strings by default when no language is provided', () => {
    const val = getTranslation(undefined, 'app_title');
    assert.strictEqual(val, 'साथी');
  });

  test('returns Hindi strings when hi-IN is explicitly requested', () => {
    assert.strictEqual(getTranslation('hi-IN', 'nav_talk'), 'बात करें');
    assert.strictEqual(getTranslation('hi-IN', 'nav_medicine'), 'दवाई');
    assert.strictEqual(getTranslation('hi-IN', 'signup_family_title'), 'परिवार खाता बनाएं');
  });

  test('returns English strings when en-IN is requested', () => {
    assert.strictEqual(getTranslation('en-IN', 'app_title'), 'Saathi');
    assert.strictEqual(getTranslation('en-IN', 'nav_talk'), 'Talk');
    assert.strictEqual(getTranslation('en-IN', 'nav_medicine'), 'Medicine');
    assert.strictEqual(getTranslation('en-IN', 'signup_family_title'), 'Create Family Account');
    assert.strictEqual(getTranslation('en-IN', 'signup_individual_title'), 'Create Individual Account');
  });

  test('normalizes language codes starting with en (e.g. en-US, en-GB, en) to en-IN', () => {
    assert.strictEqual(getTranslation('en-US', 'nav_medicine'), 'Medicine');
    assert.strictEqual(getTranslation('en-GB', 'nav_family'), 'Family');
    assert.strictEqual(getTranslation('en', 'tagline'), 'Your voice companion');
  });

  test('returns Hinglish strings when hi-Latn is requested', () => {
    assert.strictEqual(getTranslation('hi-Latn', 'nav_talk'), 'Baat karein');
    assert.strictEqual(getTranslation('hi-Latn', 'nav_medicine'), 'Dawai');
    assert.strictEqual(getTranslation('hi-Latn', 'signup_family_title'), 'Parivaar Account Banayein');
  });

  test('interpolates single parameter correctly', () => {
    const res = getTranslation('en-IN', 'time_badge', { time: '08:30 AM' });
    assert.strictEqual(res, 'Time: 08:30 AM');
  });

  test('interpolates multiple parameters correctly', () => {
    const resEn = getTranslation('en-IN', 'taken_of', { taken: 2, total: 3 });
    assert.strictEqual(resEn, '2 of 3 taken');

    const resHi = getTranslation('hi-IN', 'taken_of', { taken: 2, total: 3 });
    assert.strictEqual(resHi, '2 / 3 ले ली');
  });

  test('interpolates {name} in member added success message', () => {
    const res = getTranslation('en-IN', 'member_added_success', { name: 'Dadaji' });
    assert.strictEqual(res, 'Dadaji has been added to the family!');
  });

  test('missing key in regional language falls back cleanly without crash', () => {
    // mr-IN has no specific dict yet, should fall back to Hindi / English gracefully
    const res = getTranslation('mr-IN', 'app_title');
    assert.ok(res === 'साथी' || res === 'Saathi');
  });

  test('all required keys exist across hi-IN, en-IN, and hi-Latn dictionaries', () => {
    const hiKeys = Object.keys(translations['hi-IN']);
    const enDict = translations['en-IN'];
    const latnDict = translations['hi-Latn'];

    for (const key of hiKeys) {
      assert.ok(enDict[key], `Missing English translation for key: "${key}"`);
      assert.ok(latnDict[key], `Missing Hinglish translation for key: "${key}"`);
    }
  });

  test('contains required warning keys for Auto-Translate and API keys', () => {
    for (const lang of ['hi-IN', 'en-IN', 'hi-Latn']) {
      assert.ok(getTranslation(lang, 'warning_autotranslate_title').length > 0);
      assert.ok(getTranslation(lang, 'warning_autotranslate_desc').length > 0);
      assert.ok(getTranslation(lang, 'warning_apikey_title').length > 0);
      assert.ok(getTranslation(lang, 'warning_apikey_desc').length > 0);
      assert.ok(getTranslation(lang, 'faq_autotranslate_q').length > 0);
      assert.ok(getTranslation(lang, 'faq_autotranslate_a').length > 0);
      assert.ok(getTranslation(lang, 'faq_apikey_q').length > 0);
      assert.ok(getTranslation(lang, 'faq_apikey_a').length > 0);
    }
  });

  test('contains localized FAQ questions and answers in all languages', () => {
    const faqKeys = [
      'faq_title', 'faq_subtitle',
      'faq_voice_q', 'faq_voice_a',
      'faq_medicine_q', 'faq_medicine_a',
      'faq_sos_q', 'faq_sos_a',
      'faq_family_q', 'faq_family_a',
      'faq_keyless_q', 'faq_keyless_a'
    ];
    for (const key of faqKeys) {
      assert.ok(getTranslation('hi-IN', key).length > 0, `Missing hi-IN for ${key}`);
      assert.ok(getTranslation('en-IN', key).length > 0, `Missing en-IN for ${key}`);
      assert.ok(getTranslation('hi-Latn', key).length > 0, `Missing hi-Latn for ${key}`);
    }
  });

  test('home and navigation strings are localized in English without Devanagari characters', () => {
    const enHomeKeys = [
      'loading', 'faq_btn_label', 'settings_btn_label',
      'no_profiles_found', 'add_profile', 'add_new_member', 'logout_btn',
      'mic_idle', 'mic_listening', 'mic_thinking', 'mic_speaking'
    ];
    for (const key of enHomeKeys) {
      const enVal = getTranslation('en-IN', key);
      assert.ok(!/[\u0900-\u097F]/.test(enVal), `Key ${key} in en-IN contains Devanagari: "${enVal}"`);
    }
  });
});

describe('i18n: Language Meta Helper', () => {
  test('returns valid meta for supported language codes', () => {
    const hi = getLanguageMeta('hi-IN');
    assert.strictEqual(hi.name, 'Hindi');
    assert.strictEqual(hi.nativeName, 'हिंदी');

    const en = getLanguageMeta('en-IN');
    assert.strictEqual(en.name, 'English');
    assert.strictEqual(en.nativeName, 'English (India)');

    const latn = getLanguageMeta('hi-Latn');
    assert.strictEqual(latn.name, 'Hinglish');
  });

  test('falls back to default (Hindi) for invalid/undefined codes', () => {
    const fallback1 = getLanguageMeta(undefined);
    assert.strictEqual(fallback1.code, 'hi-IN');

    const fallback2 = getLanguageMeta('unknown-lang-code');
    assert.strictEqual(fallback2.code, 'hi-IN');
  });
});
