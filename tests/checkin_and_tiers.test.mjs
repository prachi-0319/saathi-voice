// tests/checkin_and_tiers.test.mjs
// Comprehensive test suite for morning check-in status logic, intent parsing,
// caregiver alert escalation tiers, preview generators, and required edge cases:
// check-in done late, answered twice, midnight rollover, profile in a different language, no key set.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCheckInStatus,
  parseCheckInIntent,
  evaluateAlertTier,
  generateTier2Preview,
  generateTier3Preview,
  generateCheckInFeedMessage,
  timeToMinutes,
  isSameDay,
} from '../src/lib/checkin.ts';
import { isSarvamConfigured } from '../src/lib/sarvam.ts';

describe('Feature 1: Morning Check-in Status Logic', () => {
  test('returns "not_due" when current time is earlier than scheduled check-in time', () => {
    // Scheduled for 08:00, checking at 07:30
    const status = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: null,
      currentTime: '07:30',
      windowMinutes: 60,
    });
    assert.strictEqual(status, 'not_due');
  });

  test('returns "due" when current time is within check-in window (e.g. 08:00 to 09:00)', () => {
    // Scheduled at 08:00, checked at 08:00 sharp
    const statusAtStart = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: null,
      currentTime: '08:00',
      windowMinutes: 60,
    });
    assert.strictEqual(statusAtStart, 'due');

    // Checked at 08:35 (mid-window)
    const statusMid = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: null,
      currentTime: '08:35',
      windowMinutes: 60,
    });
    assert.strictEqual(statusMid, 'due');

    // Checked at 08:59 (1 min before window close)
    const statusEnd = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: null,
      currentTime: '08:59',
      windowMinutes: 60,
    });
    assert.strictEqual(statusEnd, 'due');
  });

  test('returns "missed" when check-in window has passed with no recorded check-in', () => {
    // Scheduled at 08:00, window 60m ends at 09:00. Checking at 09:01
    const status1 = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: null,
      currentTime: '09:01',
      windowMinutes: 60,
    });
    assert.strictEqual(status1, 'missed');

    // Checking at 11:30 AM
    const status2 = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: [],
      currentTime: '11:30',
      windowMinutes: 60,
    });
    assert.strictEqual(status2, 'missed');
  });

  test('returns "done" when check-in record exists for today', () => {
    const todayCheckIn = {
      id: 'chk-1',
      profile_id: 'dadu-1',
      time: '08:15',
      medicine_answer: 'yes',
      mood_answer: 'fine',
    };
    const status = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: todayCheckIn,
      currentTime: '08:20',
    });
    assert.strictEqual(status, 'done');
  });

  test('Edge Case: "check-in done late" returns "done" even after check-in window elapsed', () => {
    // Suppose time is 11:00 AM (past 09:00 window). Without check-in it was missed,
    // but the elder checks in late at 11:00 AM:
    const lateCheckIn = {
      id: 'chk-late',
      profile_id: 'dadu-1',
      time: '11:00',
      medicine_answer: 'yes',
      mood_answer: 'fine',
    };
    const status = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: [lateCheckIn],
      currentTime: '11:05',
      windowMinutes: 60,
    });
    assert.strictEqual(status, 'done');
  });

  test('Edge Case: "answered twice" preserves "done" status and handles multiple records cleanly', () => {
    const checkin1 = {
      id: 'chk-1',
      profile_id: 'dadu-1',
      time: '08:05',
      medicine_answer: 'no',
      mood_answer: 'fine',
    };
    const checkin2 = {
      id: 'chk-2',
      profile_id: 'dadu-1',
      time: '08:25',
      medicine_answer: 'yes',
      mood_answer: 'fine',
    };
    const status = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: [checkin1, checkin2],
      currentTime: '08:30',
    });
    assert.strictEqual(status, 'done');
  });

  test('Edge Case: "midnight rollover" correctly resets check-in status across dates', () => {
    const yesterday = new Date('2026-11-29T23:45:00');
    const yesterdayCheckInIso = yesterday.toISOString();

    const todayMorning = new Date('2026-11-30T00:15:00'); // 15 mins past midnight
    assert.strictEqual(isSameDay(yesterdayCheckInIso, todayMorning), false);

    // Because yesterday's check-in is not today's check-in, todayCheckIns is null.
    // At 00:15, it is before 08:00 scheduled time -> "not_due"
    const statusRollOver = computeCheckInStatus({
      checkinTime: '08:00',
      todayCheckIns: null,
      currentTime: todayMorning,
    });
    assert.strictEqual(statusRollOver, 'not_due');
  });

  test('Time Parsing: handles 12-hour AM/PM and 24-hour times correctly', () => {
    assert.strictEqual(timeToMinutes('08:00'), 480);
    assert.strictEqual(timeToMinutes('8:00 AM'), 480);
    assert.strictEqual(timeToMinutes('8:00 PM'), 1200);
    assert.strictEqual(timeToMinutes('12:00 AM'), 0);
    assert.strictEqual(timeToMinutes('12:00 PM'), 720);
    assert.strictEqual(timeToMinutes('20:30'), 1230);
  });
});

describe('Feature 1: Check-in Voice Intent Parsing Across Languages', () => {
  test('matches "yes" in English', () => {
    assert.strictEqual(parseCheckInIntent('yes', 'en-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('Yes, I took it', 'en-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('I took my medicine', 'en-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('took medicine', 'en-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('took my pills', 'en-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('all good', 'en-IN'), 'yes');
  });

  test('matches "yes" in Hindi (Devanagari and Roman/Hinglish)', () => {
    assert.strictEqual(parseCheckInIntent('हाँ', 'hi-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('हाँजी दवाई ले ली', 'hi-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('गोली खा ली', 'hi-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('सब ठीक है', 'hi-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('haan ji le li', 'hi-Latn'), 'yes');
    assert.strictEqual(parseCheckInIntent('dawai kha li theek hoon', 'hi-Latn'), 'yes');
  });

  test('matches "yes" in other regional languages (Gujarati, Tamil, Marathi, Bengali, Telugu)', () => {
    assert.strictEqual(parseCheckInIntent('હા દવા લઈ લીધી', 'gu-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('औषध घेतले', 'mr-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('ওষুধ নিয়েছি ভালো আছি', 'bn-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('மருந்து சாப்பிட்டேன்', 'ta-IN'), 'yes');
    assert.strictEqual(parseCheckInIntent('మందులు వేసుకున్నాను బాగున్నాను', 'te-IN'), 'yes');
  });

  test('matches "no" in English', () => {
    assert.strictEqual(parseCheckInIntent('no', 'en-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('not yet', 'en-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('not taken', 'en-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('haven\'t taken yet', 'en-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('did not take', 'en-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('forgot to take it', 'en-IN'), 'no');
  });

  test('matches "no" in Hindi & Hinglish', () => {
    assert.strictEqual(parseCheckInIntent('नहीं', 'hi-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('अभी नहीं ली', 'hi-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('भूल गया', 'hi-IN'), 'no');
    assert.strictEqual(parseCheckInIntent('nahi li abhi', 'hi-Latn'), 'no');
    assert.strictEqual(parseCheckInIntent('nahin', 'hi-Latn'), 'no');
  });

  test('matches "not_well" in English without swallowing negated good/fine words', () => {
    assert.strictEqual(parseCheckInIntent('not feeling well', 'en-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('feeling sick today', 'en-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('i have a headache and feel dizzy', 'en-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('unwell', 'en-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('not good', 'en-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('not fine', 'en-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('not well', 'en-IN'), 'not_well');
  });

  test('matches "not_well" in Hindi & Hinglish', () => {
    assert.strictEqual(parseCheckInIntent('तबीयत ठीक नहीं है', 'hi-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('बुखार और दर्द है', 'hi-IN'), 'not_well');
    assert.strictEqual(parseCheckInIntent('theek nahi hoon', 'hi-Latn'), 'not_well');
    assert.strictEqual(parseCheckInIntent('achha nahi lag raha', 'hi-Latn'), 'not_well');
    assert.strictEqual(parseCheckInIntent('tabiyat kharab hai', 'hi-Latn'), 'not_well');
    assert.strictEqual(parseCheckInIntent('chakkar aa rahe hain', 'hi-Latn'), 'not_well');
  });

  test('returns "unclear" for ambiguous, empty, or unrelated input', () => {
    assert.strictEqual(parseCheckInIntent(''), 'unclear');
    assert.strictEqual(parseCheckInIntent('   '), 'unclear');
    assert.strictEqual(parseCheckInIntent('aaj mausam kaisa hai'), 'unclear');
    assert.strictEqual(parseCheckInIntent('cricket score kya hai'), 'unclear');
    assert.strictEqual(parseCheckInIntent('what is the time'), 'unclear');
  });
});

describe('Feature 2: Caregiver Alert Preview & Escalation Tiers', () => {
  test('Rule Tier 1 (Routine): Check-in completed with medicine confirmed', () => {
    const alert = evaluateAlertTier({
      checkInStatus: 'done',
      medicineAnswer: 'yes',
      minutesSinceScheduled: 10,
    });
    assert.ok(alert);
    assert.strictEqual(alert.tier, 1);
    assert.strictEqual(alert.title, 'Routine Check-in Completed');
    assert.ok(alert.description.includes('Medicine confirmed'));
  });

  test('Rule Tier 1: Check-in completed within 60m grace window even if medicine not yet taken', () => {
    const alert = evaluateAlertTier({
      checkInStatus: 'done',
      medicineAnswer: 'no',
      minutesSinceScheduled: 20, // < 60 minutes
    });
    assert.ok(alert);
    assert.strictEqual(alert.tier, 1);
    assert.strictEqual(alert.title, 'Routine Check-in Completed');
    assert.ok(alert.description.includes('Logged elder response'));
  });

  test('Rule Tier 2 (Nudge): Medicine not confirmed 60 minutes after scheduled time', () => {
    const alert = evaluateAlertTier({
      checkInStatus: 'done',
      medicineAnswer: 'no',
      minutesSinceScheduled: 65, // >= 60 minutes
    });
    assert.ok(alert);
    assert.strictEqual(alert.tier, 2);
    assert.ok(alert.title.includes('Medicine Unconfirmed'));
    assert.ok(alert.description.includes('60 minutes'));
  });

  test('Rule Tier 2 (Nudge): Missed check-in by end of check-in window (60m)', () => {
    const alert = evaluateAlertTier({
      checkInStatus: 'missed',
      minutesSinceScheduled: 70,
    });
    assert.ok(alert);
    assert.strictEqual(alert.tier, 2);
    assert.ok(alert.title.includes('Missed Check-in'));
    assert.ok(alert.description.includes('missed morning check-in'));
  });

  test('Rule Tier 3 (Emergency): SOS pressed triggers Tier 3 immediately', () => {
    const alert = evaluateAlertTier({
      hasSOS: true,
      checkInStatus: 'not_due',
    });
    assert.ok(alert);
    assert.strictEqual(alert.tier, 3);
    assert.strictEqual(alert.title, 'Emergency SOS Alert');
  });

  test('Rule Tier 3 (Emergency): No response for 2.5 hours (150 minutes)', () => {
    const alert = evaluateAlertTier({
      checkInStatus: 'missed',
      minutesSinceScheduled: 155, // > 150 mins
    });
    assert.ok(alert);
    assert.strictEqual(alert.tier, 3);
    assert.strictEqual(alert.title, 'Emergency Escalation (No Response)');
    assert.ok(alert.description.includes('2.5 hours'));
  });

  test('generates Tier 2 preview with clear "Simulated, not sent" disclaimer', () => {
    const preview1 = generateTier2Preview('Dadu', 'missed_checkin', '8:00 AM');
    assert.ok(preview1.includes('[Simulated WhatsApp/SMS]'));
    assert.ok(preview1.includes('Simulated, not sent'));
    assert.ok(preview1.includes('Dadu'));
    assert.ok(preview1.includes('8:00 AM'));

    const preview2 = generateTier2Preview('Dadu', 'medicine_not_confirmed', '8:00 AM');
    assert.ok(preview2.includes('medicine was NOT confirmed'));
    assert.ok(preview2.includes('Simulated, not sent'));
  });

  test('generates Tier 3 phone call script preview with clear "Simulated, not sent" disclaimer', () => {
    const script1 = generateTier3Preview('Dadu', 'sos_pressed', 'Sharma Family');
    assert.ok(script1.includes('[Simulated Automated Call Script]'));
    assert.ok(script1.includes('Emergency SOS'));
    assert.ok(script1.includes('Simulated, not sent'));

    const script2 = generateTier3Preview('Dadu', 'no_response_2_5h', 'Sharma Family');
    assert.ok(script2.includes('2.5 hours'));
    assert.ok(script2.includes('Simulated, not sent'));
  });
});

describe('Feature 1: Family Feed Message Formatter & Multilingual Independence', () => {
  test('Edge Case: "profile in a different language" generates feed updates in each profile language', () => {
    // English
    const msgEn = generateCheckInFeedMessage('Dadu', 'yes', 'fine', 'en-IN');
    assert.strictEqual(msgEn, 'Dadu took morning medicine and feels fine.');

    // Hindi
    const msgHi = generateCheckInFeedMessage('दादू', 'yes', 'fine', 'hi-IN');
    assert.ok(msgHi.includes('सुबह की दवाई ले ली'));

    // Hinglish
    const msgHinglish = generateCheckInFeedMessage('Dadu', 'yes', 'fine', 'hi-Latn');
    assert.ok(msgHinglish.includes('subah ki dawai le li hai'));

    // Tamil
    const msgTa = generateCheckInFeedMessage('தாத்தா', 'yes', 'fine', 'ta-IN');
    assert.ok(msgTa.includes('மருந்து சாப்பிட்டார்'));

    // Telugu
    const msgTe = generateCheckInFeedMessage('తాతగారు', 'yes', 'fine', 'te-IN');
    assert.ok(msgTe.includes('మందులు వేసుకున్నారు'));

    // Gujarati
    const msgGu = generateCheckInFeedMessage('દાદા', 'yes', 'fine', 'gu-IN');
    assert.ok(msgGu.includes('સવારની દવા લઈ લીધી'));

    // Marathi
    const msgMr = generateCheckInFeedMessage('आजोबा', 'yes', 'fine', 'mr-IN');
    assert.ok(msgMr.includes('सकाळचे औषध घेतले'));

    // Bengali
    const msgBn = generateCheckInFeedMessage('দাদু', 'yes', 'fine', 'bn-IN');
    assert.ok(msgBn.includes('সকালের ওষুধ নিয়েছেন'));
  });

  test('formats unconfirmed medicine update for family feed across languages', () => {
    const msgEn = generateCheckInFeedMessage('Dadu', 'no', 'fine', 'en-IN');
    assert.strictEqual(msgEn, 'Dadu reported that morning medicine has not been taken yet.');

    const msgTa = generateCheckInFeedMessage('தாத்தா', 'no', 'fine', 'ta-IN');
    assert.ok(msgTa.includes('இன்னும் காலை மருந்து சாப்பிடவில்லை'));
  });

  test('formats unwell mood update for family feed across languages', () => {
    const msgEn = generateCheckInFeedMessage('Dadu', 'no', 'not_well', 'en-IN');
    assert.strictEqual(msgEn, 'Dadu is not feeling well this morning.');

    const msgTe = generateCheckInFeedMessage('తాతగారు', 'no', 'not_well', 'te-IN');
    assert.ok(msgTe.includes('ఆరోగ్యం ఈ ఉదయం బాగోలేదు'));
  });
});

describe('Feature 1: Keyless Mode Fallback Handling', () => {
  test('Edge Case: "no key set" reports unconfigured and enables keyless fallback', () => {
    const prevKey = process.env.SARVAM_API_KEY;
    try {
      delete process.env.SARVAM_API_KEY;
      assert.strictEqual(isSarvamConfigured(), false);

      process.env.SARVAM_API_KEY = '';
      assert.strictEqual(isSarvamConfigured(), false);

      process.env.SARVAM_API_KEY = '   ';
      assert.strictEqual(isSarvamConfigured(), false);

      process.env.SARVAM_API_KEY = 'your_sarvam_api_key_here';
      assert.strictEqual(isSarvamConfigured(), false);
    } finally {
      process.env.SARVAM_API_KEY = prevKey;
    }
  });
});
