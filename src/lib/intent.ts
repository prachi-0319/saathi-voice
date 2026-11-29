// src/lib/intent.ts
// Parse voice transcript into structured actions

export type IntentType =
  | 'reminder_set'
  | 'reminder_list'
  | 'reminder_taken'
  | 'ask'
  | 'message_family'
  | 'call_family'
  | 'emergency'
  | 'unknown';

export interface Intent {
  type: IntentType;
  raw: string;
  // For reminders
  medicineName?: string;
  time?: string;
  // For messages
  targetName?: string;
  messageContent?: string;
}

// Simple keyword-based intent parser for Hindi/English/Hinglish
export function parseIntent(transcript: string): Intent {
  const t = transcript.toLowerCase().trim();

  // Emergency
  if (/emergency|help|madad|bachao|ambulance|hospital|sos/.test(t)) {
    return { type: 'emergency', raw: transcript };
  }

  // Reminder taken
  if (/(le li|le liya|kha li|kha liya|took|taken|lia|liya|le lia)\s*(dawa|dawai|tablet|medicine|goli)/.test(t) ||
      /(dawa|dawai|tablet|medicine|goli)\s*(le li|le liya|kha li|kha liya|took|taken)/.test(t)) {
    return { type: 'reminder_taken', raw: transcript };
  }

  // Set reminder
  if (/(remind|yaad dilao|yaad kara|reminder|alarm|set|lagao|bajao|dawa|dawai|tablet|medicine|goli|lena hai|khana hai)/.test(t) &&
      /(\d{1,2}[:.]\d{2}|\d{1,2}\s*(baje|am|pm|bajkar|o'clock|oclock|baj))/.test(t)) {
    const timeMatch = t.match(/(\d{1,2})[:.：](\d{2})\s*(am|pm)?/) ||
                      t.match(/(\d{1,2})\s*(baje|am|pm|bajkar)/);

    let time = '08:00';
    if (timeMatch) {
      let hour = parseInt(timeMatch[1]);
      const min = timeMatch[2] && timeMatch[2].length === 2 ? timeMatch[2] : '00';
      const ampm = (timeMatch[3] || '').toLowerCase();
      if (ampm === 'pm' && hour !== 12) hour += 12;
      if (ampm === 'am' && hour === 12) hour = 0;
      // "8 baje sham" → evening = pm
      if (/sham|shaam|evening|raat|night/.test(t) && hour < 12) hour += 12;
      time = `${String(hour).padStart(2, '0')}:${min}`;
    }

    // Extract medicine name
    const medicinePatterns = [
      /(?:my|meri|mera|apni|apna)?\s*([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s*(?:tablet|dawa|dawai|goli|medicine|capsule)/i,
      /(?:tablet|dawa|dawai|goli|medicine|capsule)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i,
    ];
    let medicineName = 'dawai';
    for (const pat of medicinePatterns) {
      const m = transcript.match(pat);
      if (m && m[1] && m[1].length > 1) {
        medicineName = m[1].trim();
        break;
      }
    }
    if (/bp|blood pressure/.test(t)) medicineName = 'BP Tablet';
    if (/sugar|diabetes|metformin/.test(t)) medicineName = 'Sugar ki dawai';
    if (/calcium/.test(t)) medicineName = 'Calcium tablet';

    return { type: 'reminder_set', raw: transcript, medicineName, time };
  }

  // List reminders
  if (/(reminder|yaad|dawa|dawai|tablet|medicine|schedule|list|kya kya)/.test(t) &&
      /(list|bata|dikhao|show|kya hai|kab hai|today|aaj)/.test(t)) {
    return { type: 'reminder_list', raw: transcript };
  }

  // Message family
  if (/(bata|tell|message|msg|bolo|kaho|likho|bhejo|send)\s+.*(beta|beti|son|daughter|bahu|damad|family|ghar|parivar)/.test(t) ||
      /(beta|beti|son|daughter|bahu|damad|family|ghar|parivar)\s+.*(bata|tell|message|msg|bolo|kaho)/.test(t)) {
    const targetMatch = transcript.match(/(beta|beti|son|daughter|bahu|damad)/i);
    return {
      type: 'message_family',
      raw: transcript,
      targetName: targetMatch?.[1] || 'family',
      messageContent: transcript,
    };
  }

  // Call family
  if (/(call|phone|baat|milao|lagate|laga do)\s+.*(beta|beti|son|daughter|bahu|damad|family|ghar)/.test(t)) {
    const targetMatch = transcript.match(/(beta|beti|son|daughter|bahu|damad)/i);
    return {
      type: 'call_family',
      raw: transcript,
      targetName: targetMatch?.[1] || 'family',
    };
  }

  // General question → ask LLM
  return { type: 'ask', raw: transcript };
}
