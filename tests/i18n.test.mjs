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

  test('all supported regional languages have 100% complete translation dictionaries', () => {
    const hiKeys = Object.keys(translations['hi-IN']);
    const allSupportedCodes = SUPPORTED_LANGUAGES.map(l => l.code);

    for (const code of allSupportedCodes) {
      const dict = translations[code];
      assert.ok(dict, `Dictionary missing entirely for supported language: "${code}"`);
      for (const key of hiKeys) {
        assert.ok(dict[key], `Missing key "${key}" in language "${code}"`);
        assert.ok(typeof dict[key] === 'string' && dict[key].length > 0, `Empty key "${key}" in language "${code}"`);
      }
    }
  });

  test('returns native Gujarati strings when gu-IN is requested', () => {
    assert.strictEqual(getTranslation('gu-IN', 'app_title'), 'સાથી');
    assert.strictEqual(getTranslation('gu-IN', 'nav_talk'), 'વાત કરો');
    assert.strictEqual(getTranslation('gu-IN', 'nav_medicine'), 'દવા');
    assert.strictEqual(getTranslation('gu-IN', 'nav_family'), 'પરિવાર');
    assert.strictEqual(getTranslation('gu-IN', 'nav_help'), 'મદદ');
    assert.strictEqual(getTranslation('gu-IN', 'profile_title'), 'મારી પ્રોફાઇલ (Profile)');
    assert.strictEqual(getTranslation('gu-IN', 'honorific_suffix'), 'જી');
    assert.strictEqual(getTranslation('gu-IN', 'size_normal_desc'), '16px • સામાન્ય માપ');
    const interpolated = getTranslation('gu-IN', 'member_added_success', { name: 'દાદાજી' });
    assert.strictEqual(interpolated, 'દાદાજી ને પરિવારમાં ઉમેરવામાં આવ્યા!');
  });

  test('returns native Marathi strings when mr-IN is requested', () => {
    assert.strictEqual(getTranslation('mr-IN', 'app_title'), 'साथी');
    assert.strictEqual(getTranslation('mr-IN', 'nav_talk'), 'बोलूया');
    assert.strictEqual(getTranslation('mr-IN', 'nav_medicine'), 'औषध');
    assert.strictEqual(getTranslation('mr-IN', 'nav_family'), 'कुटुंब');
    assert.strictEqual(getTranslation('mr-IN', 'nav_help'), 'मदत');
    assert.strictEqual(getTranslation('mr-IN', 'profile_title'), 'माझे प्रोफाइल (Profile)');
    assert.strictEqual(getTranslation('mr-IN', 'honorific_suffix'), 'जी');
    assert.strictEqual(getTranslation('mr-IN', 'size_normal_desc'), '16px • सामान्य आकार');
  });

  test('returns native Bengali strings when bn-IN is requested', () => {
    assert.strictEqual(getTranslation('bn-IN', 'app_title'), 'সাথী');
    assert.strictEqual(getTranslation('bn-IN', 'nav_talk'), 'কথা বলুন');
    assert.strictEqual(getTranslation('bn-IN', 'nav_medicine'), 'ওষুধ');
    assert.strictEqual(getTranslation('bn-IN', 'nav_family'), 'পরিবার');
    assert.strictEqual(getTranslation('bn-IN', 'nav_help'), 'সাহায্য');
    assert.strictEqual(getTranslation('bn-IN', 'profile_title'), 'আমার প্রোফাইল (Profile)');
    assert.strictEqual(getTranslation('bn-IN', 'honorific_suffix'), 'জী');
    assert.strictEqual(getTranslation('bn-IN', 'size_normal_desc'), '16px • স্বাভাবিক আকার');
  });

  test('returns native Tamil strings when ta-IN is requested', () => {
    assert.strictEqual(getTranslation('ta-IN', 'app_title'), 'சாதி');
    assert.strictEqual(getTranslation('ta-IN', 'nav_talk'), 'பேசுங்கள்');
    assert.strictEqual(getTranslation('ta-IN', 'nav_medicine'), 'மருந்து');
    assert.strictEqual(getTranslation('ta-IN', 'nav_family'), 'குடும்பம்');
    assert.strictEqual(getTranslation('ta-IN', 'nav_help'), 'உதவி');
    assert.strictEqual(getTranslation('ta-IN', 'profile_title'), 'என் சுயவிவரம் (Profile)');
    assert.strictEqual(getTranslation('ta-IN', 'honorific_suffix'), 'அவர்கள்');
    assert.strictEqual(getTranslation('ta-IN', 'size_normal_desc'), '16px • இயல்பான அளவு');
  });

  test('returns native Telugu strings when te-IN is requested', () => {
    assert.strictEqual(getTranslation('te-IN', 'app_title'), 'సాథీ');
    assert.strictEqual(getTranslation('te-IN', 'nav_talk'), 'మాట్లాడండి');
    assert.strictEqual(getTranslation('te-IN', 'nav_medicine'), 'మందులు');
    assert.strictEqual(getTranslation('te-IN', 'nav_family'), 'కుటుంబం');
    assert.strictEqual(getTranslation('te-IN', 'nav_help'), 'సహాయం');
    assert.strictEqual(getTranslation('te-IN', 'profile_title'), 'నా ప్రొఫైల్ (Profile)');
    assert.strictEqual(getTranslation('te-IN', 'honorific_suffix'), 'గారు');
    assert.strictEqual(getTranslation('te-IN', 'size_normal_desc'), '16px • సాధారణ పరిమాణం');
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
