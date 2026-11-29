// tests/intent.test.mjs
// Test suite for voice transcript intent parsing across Hindi, English, and Hinglish
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { parseIntent } from '../src/lib/intent.ts';

describe('Intent Parser: Emergency Detection', () => {
  test('detects emergency in English: "help me urgently"', () => {
    const res = parseIntent('help me urgently');
    assert.strictEqual(res.type, 'emergency');
  });

  test('detects emergency in English: "call ambulance"', () => {
    const res = parseIntent('call an ambulance please');
    assert.strictEqual(res.type, 'emergency');
  });

  test('detects emergency in English: "sos alert"', () => {
    const res = parseIntent('trigger sos');
    assert.strictEqual(res.type, 'emergency');
  });

  test('detects emergency in Hindi: "मदद करो"', () => {
    const res = parseIntent('मेरी मदद करो मुझे चक्कर आ रहे हैं');
    assert.strictEqual(res.type, 'emergency');
  });

  test('detects emergency in Hinglish: "bachao jaldi"', () => {
    const res = parseIntent('koi bachao mujhe hospital jana hai');
    assert.strictEqual(res.type, 'emergency');
  });
});

describe('Intent Parser: Reminder Set Detection & Entity Extraction', () => {
  test('extracts reminder with standard time: "8 baje"', () => {
    const res = parseIntent('meri BP ki goli 8 baje lagao');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '08:00');
    assert.strictEqual(res.medicineName, 'BP Tablet');
  });

  test('extracts evening time: "8 baje sham" as 20:00', () => {
    const res = parseIntent('sugar ki dawai 8 baje sham ko yaad dilao');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '20:00');
    assert.strictEqual(res.medicineName, 'Sugar ki dawai');
  });

  test('extracts 12-hour AM/PM: "9 pm" as 21:00', () => {
    const res = parseIntent('set reminder for calcium tablet at 9 pm');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '21:00');
    assert.strictEqual(res.medicineName, 'Calcium tablet');
  });

  test('extracts exact minute: "8:30 am" as 08:30', () => {
    const res = parseIntent('remind me to take my medicine at 8:30 am');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '08:30');
  });

  test('extracts midday 12 pm properly', () => {
    const res = parseIntent('dawai 12 pm baje remind karo');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '12:00');
  });

  test('extracts midnight 12 am properly as 00:00', () => {
    const res = parseIntent('set alarm for pill at 12 am');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '00:00');
  });

  test('extracts afternoon Hindi time: "dopahar 2 baje" as 14:00', () => {
    const res = parseIntent('dopahar 2 baje insulin lena hai');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '14:00');
  });

  test('extracts Devanagari Hindi reminder with evening time: "रात 8 बजे बीपी की गोली"', () => {
    const res = parseIntent('रात 8 बजे बीपी की गोली याद दिलाओ');
    assert.strictEqual(res.type, 'reminder_set');
    assert.strictEqual(res.time, '20:00');
    assert.strictEqual(res.medicineName, 'BP Tablet');
  });
});

describe('Intent Parser: Reminder Taken Detection', () => {
  test('detects taken in Hindi: "दवाई ले ली"', () => {
    const res = parseIntent('maine subah ki dawai le li');
    assert.strictEqual(res.type, 'reminder_taken');
  });

  test('detects taken in Hinglish: "goli kha li"', () => {
    const res = parseIntent('BP ki goli kha li hai');
    assert.strictEqual(res.type, 'reminder_taken');
  });

  test('detects taken in English: "took my medicine"', () => {
    const res = parseIntent('I took my medicine');
    assert.strictEqual(res.type, 'reminder_taken');
  });

  test('detects taken in English: "tablet taken"', () => {
    const res = parseIntent('tablet taken');
    assert.strictEqual(res.type, 'reminder_taken');
  });
});

describe('Intent Parser: Reminder List Queries', () => {
  test('detects list query in Hindi: "आज की दवाइयाँ बताओ"', () => {
    const res = parseIntent('aaj ki dawaiyan batao kya kya hai');
    assert.strictEqual(res.type, 'reminder_list');
  });

  test('detects list query in English: "show my medicine schedule"', () => {
    const res = parseIntent('show my medicine schedule for today');
    assert.strictEqual(res.type, 'reminder_list');
  });
});

describe('Intent Parser: Family Messaging & Calling', () => {
  test('detects message to son: "bete ko bolo sham ko aana"', () => {
    const res = parseIntent('bete ko bolo sham ko aana');
    assert.strictEqual(res.type, 'message_family');
    assert.strictEqual(res.targetName.toLowerCase(), 'bete');
  });

  test('detects message to daughter: "tell daughter I am fine"', () => {
    const res = parseIntent('tell daughter I am feeling much better today');
    assert.strictEqual(res.type, 'message_family');
    assert.strictEqual(res.targetName.toLowerCase(), 'daughter');
  });

  test('detects call to family: "beti ko call lagao"', () => {
    const res = parseIntent('meri beti ko call lagao');
    assert.strictEqual(res.type, 'call_family');
    assert.strictEqual(res.targetName.toLowerCase(), 'beti');
  });
});

describe('Intent Parser: Edge Cases & General Questions', () => {
  test('empty string defaults to unknown/ask', () => {
    const res = parseIntent('');
    assert.strictEqual(res.type, 'unknown');
  });

  test('whitespace string defaults to unknown/ask', () => {
    const res = parseIntent('   ');
    assert.strictEqual(res.type, 'unknown');
  });

  test('general weather question routed to ask', () => {
    const res = parseIntent('aaj mausam kaisa rahega?');
    assert.strictEqual(res.type, 'ask');
  });

  test('general knowledge question routed to ask', () => {
    const res = parseIntent('what is the capital of India?');
    assert.strictEqual(res.type, 'ask');
  });
});
