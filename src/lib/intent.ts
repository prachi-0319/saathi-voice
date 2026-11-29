// src/lib/intent.ts
// Robust intent parser for voice commands across Hindi, English, and Hinglish (Latin + Devanagari)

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

export function parseIntent(transcript: string): Intent {
  const t = transcript.toLowerCase().trim();

  if (!t) {
    return { type: 'unknown', raw: transcript };
  }

  // 1. Emergency Detection (Devanagari + English + Hinglish)
  if (/emergency|help|madad|bachao|ambulance|hospital|sos|मदद|बचाओ|अस्पताल|एम्बुलेंस|इमरजेंसी|सहायता/.test(t)) {
    return { type: 'emergency', raw: transcript };
  }

  // 2. Reminder Taken Detection
  const hasTakenAction = /took|taken|le li|le liya|kha li|kha liya|le lia|खा ली|ले ली|ले लिया|खा लिया/.test(t);
  const hasMedicineWord = /medicine|tablet|pill|dawa|dawai|goli|दवाई|दवा|गोली|कैप्सूल/.test(t);
  if (hasTakenAction && hasMedicineWord) {
    return { type: 'reminder_taken', raw: transcript };
  }

  // 3. Set Reminder Detection
  const hasReminderAction = /(remind|yaad dilao|yaad kara|reminder|alarm|set|lagao|bajao|lena hai|khana hai|याद|लगाओ|रिमाइंडर)/.test(t);
  const hasTimeIndicator = /(\d{1,2}[:.]\d{2}|\d{1,2}\s*(baje|am|pm|bajkar|o'clock|oclock|baj|बजे))/i.test(t);

  if ((hasReminderAction || hasMedicineWord) && hasTimeIndicator) {
    const colonMatch = t.match(/(\d{1,2})[:.：](\d{2})\s*(am|pm)?/);
    const ampmMatch = t.match(/(\d{1,2})\s*(am|pm)\b/);
    const bajeMatch = t.match(/(\d{1,2})\s*(baje|bajkar|o'clock|oclock|बजे)/);

    let hour = 8;
    let min = '00';
    let ampm = '';

    if (colonMatch) {
      hour = parseInt(colonMatch[1], 10);
      min = colonMatch[2];
      ampm = (colonMatch[3] || '').toLowerCase();
    } else if (ampmMatch) {
      hour = parseInt(ampmMatch[1], 10);
      min = '00';
      ampm = ampmMatch[2].toLowerCase();
    } else if (bajeMatch) {
      hour = parseInt(bajeMatch[1], 10);
      min = '00';
    }

    if (ampm === 'pm' && hour < 12) hour += 12;
    if (ampm === 'am' && hour === 12) hour = 0;
    if (/sham|shaam|evening|raat|night|dopahar|afternoon|शाम|रात|दोपहर/.test(t) && hour < 12) hour += 12;

    const time = `${String(hour).padStart(2, '0')}:${min}`;

    // Extract medicine name
    const medicinePatterns = [
      /(?:my|meri|mera|apni|apna|मेरी)?\s*([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)\s*(?:tablet|dawa|dawai|goli|medicine|capsule|दवाई|दवा|गोली)/i,
      /(?:tablet|dawa|dawai|goli|medicine|capsule|दवाई|दवा|गोली)\s+([a-zA-Z\u0900-\u097F]+(?:\s+[a-zA-Z\u0900-\u097F]+)?)/i,
    ];
    let medicineName = 'dawai';
    for (const pat of medicinePatterns) {
      const m = transcript.match(pat);
      if (m && m[1] && m[1].length > 1) {
        medicineName = m[1].trim();
        break;
      }
    }
    if (/bp|blood pressure|बीपी/.test(t)) medicineName = 'BP Tablet';
    if (/sugar|diabetes|metformin|शुगर/.test(t)) medicineName = 'Sugar ki dawai';
    if (/calcium|कैल्शियम/.test(t)) medicineName = 'Calcium tablet';

    return { type: 'reminder_set', raw: transcript, medicineName, time };
  }

  // 4. List Reminders
  if (/(reminder|yaad|dawa|dawai|tablet|medicine|schedule|list|kya kya|दवा|दवाई|शेड्यूल)/.test(t) &&
      /(list|bata|dikhao|show|kya hai|kab hai|today|aaj|बताओ|दिखाओ)/.test(t)) {
    return { type: 'reminder_list', raw: transcript };
  }

  // 5. Call Family
  if (/(call|phone|baat|milao|lagate|laga do|कॉल|फोन|बात)/.test(t) &&
      /(beta|bete|beti|son|daughter|bahu|damad|family|ghar|parivar|mummy|papa|बेटा|बेटे|बेटी|परिवार)/.test(t)) {
    const targetMatch = transcript.match(/(beta|bete|beti|son|daughter|bahu|damad|बेटा|बेटे|बेटी)/i);
    return {
      type: 'call_family',
      raw: transcript,
      targetName: targetMatch?.[1] || 'family',
    };
  }

  // 6. Message Family
  if (/(bata|tell|message|msg|bolo|kaho|likho|bhejo|send|संदेश|बोलो|कहो|भेजो)/.test(t) &&
      /(beta|bete|beti|son|daughter|bahu|damad|family|ghar|parivar|mummy|papa|बेटा|बेटे|बेटी|परिवार)/.test(t)) {
    const targetMatch = transcript.match(/(beta|bete|beti|son|daughter|bahu|damad|बेटा|बेटे|बेटी)/i);
    return {
      type: 'message_family',
      raw: transcript,
      targetName: targetMatch?.[1] || 'family',
      messageContent: transcript,
    };
  }

  // 7. General question or query → ask LLM
  return { type: 'ask', raw: transcript };
}
