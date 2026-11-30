// src/lib/checkin.ts
// Core business logic for morning check-ins and caregiver alert escalation tiers

export type CheckInStatus = 'not_due' | 'due' | 'done' | 'missed';
export type CheckInIntent = 'yes' | 'no' | 'not_well' | 'unclear';
export type AlertTier = 1 | 2 | 3;

export interface CheckInRecord {
  id?: string;
  profile_id?: string;
  time?: string;
  medicine_answer?: string;
  mood_answer?: string;
  raw_text?: string;
  created_at?: string;
}

/**
 * Parses time string (e.g. "08:00", "8:30", "14:15") or Date into minutes from midnight (0..1439).
 */
export function timeToMinutes(time: string | Date): number {
  if (time instanceof Date) {
    return time.getHours() * 60 + time.getMinutes();
  }
  if (typeof time === 'string') {
    // If ISO date string
    const normalized = time.includes(' ') && !time.includes('T') && /^\d{4}-\d{2}-\d{2}/.test(time)
      ? time.replace(' ', 'T')
      : time;
    if (normalized.includes('T')) {
      const d = new Date(normalized);
      if (!isNaN(d.getTime())) {
        return d.getHours() * 60 + d.getMinutes();
      }
    }
    const match = time.match(/(\d{1,2}):(\d{2})(?:\s*([ap]m))?/i);
    if (match) {
      let hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
      const meridiem = match[3] ? match[3].toLowerCase() : null;

      if (meridiem === 'pm' && hours < 12) {
        hours += 12;
      } else if (meridiem === 'am' && hours === 12) {
        hours = 0;
      }
      return hours * 60 + minutes;
    }
  }
  return 480; // default 08:00 (480 mins)
}

/**
 * Checks whether an ISO date string falls on the same calendar day as the reference date.
 */
export function isSameDay(dateStr: string, referenceDate: Date = new Date()): boolean {
  if (!dateStr) return false;
  const normalized = dateStr.includes(' ') && !dateStr.includes('T') ? dateStr.replace(' ', 'T') : dateStr;
  const d = new Date(normalized);
  if (isNaN(d.getTime())) return false;
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}

/**
 * Computes today's check-in status for a profile:
 * - 'done': Elder has checked in today (even if answered late or answered twice).
 * - 'not_due': Current time is before scheduled check-in time.
 * - 'due': Current time is within the check-in window [checkinTime, checkinTime + windowMinutes).
 * - 'missed': Current time has passed the check-in window without any check-in.
 */
export function computeCheckInStatus(params: {
  checkinTime?: string;
  todayCheckIns?: CheckInRecord[] | CheckInRecord | null;
  currentTime?: Date | string;
  windowMinutes?: number;
}): CheckInStatus {
  const {
    checkinTime = '08:00',
    todayCheckIns,
    currentTime = new Date(),
    windowMinutes = 60,
  } = params;

  // 1. Check if valid check-in already recorded today (guards against empty {} objects)
  const hasValidCheckIn = (record: any): boolean => {
    return Boolean(
      record &&
      typeof record === 'object' &&
      Object.keys(record).length > 0 &&
      (record.id || record.time || record.medicine_answer || record.mood_answer || record.created_at)
    );
  };

  if (todayCheckIns) {
    if (Array.isArray(todayCheckIns) && todayCheckIns.some(hasValidCheckIn)) {
      return 'done';
    }
    if (!Array.isArray(todayCheckIns) && hasValidCheckIn(todayCheckIns)) {
      return 'done';
    }
  }

  // 2. Evaluate time intervals
  const scheduledMins = timeToMinutes(checkinTime);
  const currentMins = timeToMinutes(currentTime);

  if (currentMins < scheduledMins) {
    return 'not_due';
  }

  const windowEndMins = scheduledMins + windowMinutes;
  if (currentMins < windowEndMins) {
    return 'due';
  }

  return 'missed';
}

/**
 * Parses spoken or tapped answer into one of 3 check-in intents, or 'unclear'.
 * Multilingual support: English, Hindi, Hinglish, Gujarati, Marathi, Bengali, Tamil, Telugu.
 */
export function parseCheckInIntent(rawText: string, language?: string): CheckInIntent {
  if (!rawText || typeof rawText !== "string") return "unclear";
  const t = rawText.toLowerCase().trim();
  if (!t) return "unclear";

  // 0. Pre-process negated symptom assertions so "no pain", "no fever", "no headache", "not bad", "दर्द नहीं है", etc.
  // are never misinterpreted as illness/complaints (negation immunity).
  const cleaned = t
    .replace(/\b(no|not|without|zero|neither)\s+(pain|fever|headache|problem|issue|trouble|dizziness|vomiting|bad)\b/gi, 'healthy')
    .replace(/(koi\s+)?(dard|bukhar|chakkar|takleef|samasya|pareshani)\s+(nahi|nahin)\b/gi, 'healthy')
    .replace(/(कोई\s+)?(दर्द|बुखार|चक्कर|तकलीफ़|समस्या|परेशानी)\s+(नहीं|ना)(?:\s+|$)/gi, 'healthy ')
    .replace(/(કોઈ\s+)?(તકલીફ|દર્દ|તાવ)\s+(નથી)(?:\s+|$)/gi, 'healthy ')
    .replace(/(काही\s+)?(त्रास|ताप|वेदना)\s+(नाही)(?:\s+|$)/gi, 'healthy ')
    .replace(/(কোনো\s+)?(সমস্যা|জ্বর|ব্যথা)\s+(নেই)(?:\s+|$)/gi, 'healthy ')
    .replace(/(பிரச்சனை|வலி|காய்ச்சல்)\s+(இல்லை)(?:\s+|$)/gi, 'healthy ')
    .replace(/(సమస్య|నొప్పి|జ్వరం)\s+(లేదు)(?:\s+|$)/gi, 'healthy ');

  // 1. "Not feeling well" intent (highest priority so illness/complaints are never misread as positive)
  const notWellRegex = /(not feeling well|feeling unwell|not well|unwell|sick|\bbad\b|headache|dizzy|pain|fever|feeling bad|feeling sick|feeling low|weak|hurt|not good|not fine|not doing well|in pain|तबीयत ठीक नहीं|तबीयत.*खराब|खराब|बीमार|दर्द|चक्कर|कमजोरी|बुखार|अच्छा नहीं लग रहा|ठीक नहीं हूँ|ठीक नहीं|अच्छा नहीं|tabiyat kharab|tabiyat.*kharab|\bkharab\b|tabiyat theek nahi|theek nahi hoon|theek nahi|achha nahi lag raha|achha nahi|beemar|dard|chakkar|kamzori|તબિયત સારી નથી|તબિયત ખરાબ|બીમાર|સારું નથી|तब्येत बरी नाही|आजारी|छान वाटत नाही|শরীর ভালো নেই|অসুস্থ|ভালো লাগছে না|உடம்பு சரியில்லை|நலமில்லை|நோய்|ఆరోగ్యం బాగోలేదు|నీరసంగా ఉంది|బాగులేదు)/i;
  if (notWellRegex.test(cleaned)) {
    return "not_well";
  }

  // 2. "No" intent (negative response: medicine not taken or forgotten)
  const noRegex = /\b(no|nope|not yet|haven't taken|have not taken|not taken|didn't take|did not take|forgot|later|haven't|havent|nahi|nahin|na|abhi nahi|nahi li|nahi khaya|nahi liya|bhool gaya|bhool gayi|baad me)\b|(नहीं|ना|अभी नहीं|नहीं ली|नहीं खाया|नहीं लिया|भूल गया|भूल गई|बाद में|નથી લીધી|હજુ નથી|नाही|अजून नाही|নিইনি|இல்லை|లేదు)/i;
  if (noRegex.test(cleaned)) {
    return "no";
  }

  // 3. "Yes" intent (positive response: medicine taken, feeling fine)
  const yesRegex = /\b(yes|yeah|yep|taken|took it|i took it|took medicine|took my medicine|took my pills|took them|medicine taken|all good|i am good|i am fine|doing good|fine|good|done|haan|ha|haan ji|le li|kha li|le liya|kha liya|theek hoon|badhiya|ho|aam|healthy)\b|(हाँ|हा|हाँजी|हाँ जी|ले ली|खा ली|ले लिया|खा लिया|दवाई ले ली|दवा ले ली|गोली खा ली|ठीक हूँ|सब ठीक है|अच्छा हूँ|अच्छी हूँ|હા|લઈ લીધી|સારું છે|घेतली|औषध घेतले|छान आहे|নিয়েছি|ভালো আছি|ஆம்|சாப்பிட்டேன்|అవును|బాగున్నాను)/i;
  if (yesRegex.test(cleaned)) {
    return "yes";
  }

  return "unclear";
}

/**
 * Evaluates the caregiver escalation tier according to business rules:
 * - Tier 1 (routine): check-in completed.
 * - Tier 2 (nudge): medicine not confirmed 60 minutes after the scheduled time, OR no check-in by end of window.
 * - Tier 3 (emergency): SOS pressed, OR no response for 2.5 hours (150 minutes).
 */
export function evaluateAlertTier(params: {
  hasSOS?: boolean;
  checkInStatus: CheckInStatus;
  medicineAnswer?: string | null;
  minutesSinceScheduled?: number;
}): { tier: AlertTier; title: string; description: string } | null {
  const { hasSOS = false, checkInStatus, medicineAnswer, minutesSinceScheduled = 0 } = params;

  // Tier 3: SOS pressed
  if (hasSOS) {
    return {
      tier: 3,
      title: "Emergency SOS Alert",
      description: "Emergency SOS button pressed by elder",
    };
  }

  // Tier 3: No response for 2.5 hours (150 minutes)
  if (checkInStatus !== "done" && minutesSinceScheduled >= 150) {
    return {
      tier: 3,
      title: "Emergency Escalation (No Response)",
      description: "No response to morning check-in for 2.5 hours",
    };
  }

  // Tier 2: Medicine not confirmed 60 minutes after scheduled time
  if (checkInStatus === "done" && medicineAnswer && medicineAnswer !== "yes" && minutesSinceScheduled >= 60) {
    return {
      tier: 2,
      title: "Caregiver Nudge (Medicine Unconfirmed)",
      description: "Morning medicine not confirmed 60 minutes after scheduled time",
    };
  }

  // Tier 2: Missed check-in by end of window (60 minutes past scheduled)
  if (checkInStatus === "missed" || (checkInStatus !== "done" && minutesSinceScheduled >= 60)) {
    return {
      tier: 2,
      title: "Caregiver Nudge (Missed Check-in)",
      description: "Elder missed morning check-in window (no response)",
    };
  }

  // Tier 1: Routine check-in completed
  if (checkInStatus === "done") {
    return {
      tier: 1,
      title: "Routine Check-in Completed",
      description: medicineAnswer === "yes"
        ? "Morning check-in completed: Medicine confirmed and feeling fine"
        : `Morning check-in completed: Logged elder response (Medicine: ${medicineAnswer || "unconfirmed"})`,
    };
  }

  return null;
}

/**
 * Generates simulated WhatsApp/SMS text preview for Tier 2 nudges.
 * Clearly marked "simulated, not sent".
 */
export function generateTier2Preview(
  profileName: string,
  reason: "missed_checkin" | "medicine_not_confirmed" | string,
  scheduledTime: string = "8:00 AM"
): string {
  if (reason === "medicine_not_confirmed") {
    return `[Simulated WhatsApp/SMS] ⚠️ Saathi Nudge: ${profileName} completed morning check-in, but morning medicine was NOT confirmed (scheduled: ${scheduledTime}). Please send a gentle reminder or call to follow up. (Simulated, not sent)`;
  }
  return `[Simulated WhatsApp/SMS] ⚠️ Saathi Nudge: ${profileName} has not completed their morning check-in scheduled for ${scheduledTime} (60 min window ended). Please check in on them. (Simulated, not sent)`;
}

/**
 * Generates simulated phone-call script preview for Tier 3 emergencies.
 * Clearly marked "simulated, not sent".
 */
export function generateTier3Preview(
  profileName: string,
  reason: "sos_pressed" | "no_response_2_5h" | string,
  emergencyContactName: string = "Family"
): string {
  if (reason === "sos_pressed") {
    return `[Simulated Automated Call Script] 🚨 "Emergency alert from Saathi for ${emergencyContactName}. ${profileName} pressed the Emergency SOS button. Immediate caregiver attention may be required. Press 1 to acknowledge, or hang up and call ${profileName} directly." (Simulated, not sent)`;
  }
  return `[Simulated Automated Call Script] 🚨 "Urgent attention from Saathi for ${emergencyContactName}. ${profileName} has not responded to morning check-in or caregiver nudges for over 2.5 hours. Please contact ${profileName} or a nearby neighbor immediately." (Simulated, not sent)`;
}

/**
 * Generates short friendly update for family Feed across all 8 supported Indian languages.
 */
export function generateCheckInFeedMessage(
  profileName: string,
  medicineAnswer: string,
  moodAnswer: string,
  language: string = "hi-IN"
): string {
  const isEn = language.startsWith("en");
  const isHinglish = language === "hi-Latn";
  const isGujarati = language.startsWith("gu");
  const isMarathi = language.startsWith("mr");
  const isBengali = language.startsWith("bn");
  const isTamil = language.startsWith("ta");
  const isTelugu = language.startsWith("te");

  if (medicineAnswer === "yes") {
    if (isEn) return `${profileName} took morning medicine and feels fine.`;
    if (isHinglish) return `${profileName} ji ne subah ki dawai le li hai aur achha mehsus kar rahe hain.`;
    if (isGujarati) return `${profileName} એ સવારની દવા લઈ લીધી છે અને સારું અનુભવે છે.`;
    if (isMarathi) return `${profileName} यांनी सकाळचे औषध घेतले असून त्यांची तब्येत छान आहे.`;
    if (isBengali) return `${profileName} সকালের ওষুধ নিয়েছেন এবং ভালো আছেন।`;
    if (isTamil) return `${profileName} காலை மருந்து சாப்பிட்டார், நன்றாக இருக்கிறார்.`;
    if (isTelugu) return `${profileName} ఉదయం మందులు వేసుకున్నారు మరియు బాగున్నారు.`;
    return `${profileName} जी ने सुबह की दवाई ले ली है और वे अच्छा महसूस कर रहे हैं।`;
  }

  if (moodAnswer === "not_well") {
    if (isEn) return `${profileName} is not feeling well this morning.`;
    if (isHinglish) return `${profileName} ji ki aaj subah tabiyat theek nahi hai.`;
    if (isGujarati) return `${profileName} ની આજે સવારે તબિયત સારી નથી.`;
    if (isMarathi) return `${profileName} यांची आज सकाळी तब्येत बरी नाही.`;
    if (isBengali) return `${profileName} এর আজ সকালে শরীর ভালো নেই।`;
    if (isTamil) return `${profileName} இன்று காலை உடம்பு சரியில்லை.`;
    if (isTelugu) return `${profileName} గారి ఆరోగ్యం ఈ ఉదయం బాగోలేదు.`;
    return `${profileName} जी की आज सुबह तबीयत ठीक नहीं है।`;
  }

  if (medicineAnswer === "no") {
    if (isEn) return `${profileName} reported that morning medicine has not been taken yet.`;
    if (isHinglish) return `${profileName} ji ne abhi subah ki dawai nahi li hai.`;
    if (isGujarati) return `${profileName} એ હજુ સુધી સવારની દવા નથી લીધી.`;
    if (isMarathi) return `${profileName} यांनी अजून सकाळचे औषध घेतलेले नाही.`;
    if (isBengali) return `${profileName} এখনও সকালের ওষুধ নেননি।`;
    if (isTamil) return `${profileName} இன்னும் காலை மருந்து சாப்பிடவில்லை.`;
    if (isTelugu) return `${profileName} ఇంకా ఉదయం మందులు వేసుకోలేదు.`;
    return `${profileName} जी ने अभी सुबह की दवाई नहीं ली है।`;
  }

  if (isEn) return `${profileName} responded to morning check-in, but the answer was unclear.`;
  if (isHinglish) return `${profileName} ji ne subah check-in ka jawab diya, lekin baat spasht nahi thi.`;
  if (isGujarati) return `${profileName} એ સવારના ચેક-ઇનનો જવાબ આપ્યો, પણ વાત સ્પષ્ટ નહોતી.`;
  if (isMarathi) return `${profileName} यांनी सकाळच्या चेक-इनला उत्तर दिले, पण बोलणे स्पष्ट नव्हते.`;
  if (isBengali) return `${profileName} সকালের চেক-ইনে সাড়া দিয়েছেন, কিন্তু স্পষ্ট ছিল না।`;
  if (isTamil) return `${profileName} காலை சோதனைக்கு பதிலளித்தார், ஆனால் தெளிவாக இல்லை.`;
  if (isTelugu) return `${profileName} ఉదయం చెక్-ఇన్‌కు స్పందించారు, కానీ స్పష్టంగా లేదు.`;
  return `${profileName} जी ने सुबह के चेक-इन का उत्तर दिया, लेकिन बात स्पष्ट नहीं थी।`;
}

/**
 * Localized proactive morning check-in spoken prompt across all 8 supported Indian languages.
 * Voice speaks first in elder's chosen language.
 */
export function getMorningCheckinPrompt(profileName: string, language: string = 'hi-IN'): string {
  const isEn = language.startsWith('en');
  const isHinglish = language === 'hi-Latn';
  const isGujarati = language.startsWith('gu');
  const isMarathi = language.startsWith('mr');
  const isBengali = language.startsWith('bn');
  const isTamil = language.startsWith('ta');
  const isTelugu = language.startsWith('te');

  if (isEn) {
    return `Good morning ${profileName}! Did you take your morning medicine? And how are you feeling?`;
  }
  if (isHinglish) {
    return `Namaste ${profileName} ji, subah ho gayi! Kya aapne subah ki dawai le li? Aur tabiyat kaisi hai?`;
  }
  if (isGujarati) {
    return `સુપ્રભાત ${profileName} જી! શું તમે સવારની દવા લઈ લીધી? તમારી તબિયત કેવી છે?`;
  }
  if (isMarathi) {
    return `शुभप्रभात ${profileName} जी! तुम्ही सकाळचे औषध घेतले का? तुमची तब्येत कशी आहे?`;
  }
  if (isBengali) {
    return `শুভ সকাল ${profileName} জি! আপনি কি সকালের ওষুধ খেয়েছেন? শরীর কেমন আছে?`;
  }
  if (isTamil) {
    return `காலை வணக்கம் ${profileName}! காலை மருந்து சாப்பிட்டீர்களா? உடம்பு எப்படி இருக்கிறது?`;
  }
  if (isTelugu) {
    return `శుభోదయం ${profileName} గారు! మీరు ఉదయం మందులు వేసుకున్నారా? మీ ఆరోగ్యం ఎలా ఉంది?`;
  }
  return `सुप्रभात ${profileName} जी! क्या आपने सुबह की दवाई ले ली? और आपकी तबीयत कैसी है?`;
}

/**
 * Localized standard greeting when check-in is not active across all 8 supported Indian languages.
 */
export function getStandardGreeting(profileName: string, language: string = 'hi-IN'): string {
  const isEn = language.startsWith('en');
  const isHinglish = language === 'hi-Latn';
  const isGujarati = language.startsWith('gu');
  const isMarathi = language.startsWith('mr');
  const isBengali = language.startsWith('bn');
  const isTamil = language.startsWith('ta');
  const isTelugu = language.startsWith('te');

  if (isEn) {
    return `Hello ${profileName}! I am Saathi. Tap the mic and speak.`;
  }
  if (isHinglish) {
    return `Namaste ${profileName} ji! Main Saathi hoon. Mic dabaiye aur boliye.`;
  }
  if (isGujarati) {
    return `નમસ્તે ${profileName} જી! હું સાથી છું. માઇક દબાવો અને બોલો.`;
  }
  if (isMarathi) {
    return `नमस्ते ${profileName} जी! मी साथी आहे. माइक दाबा आणि बोला.`;
  }
  if (isBengali) {
    return `নমস্কার ${profileName} জি! আমি সাথী। মাইক চেপে বলুন।`;
  }
  if (isTamil) {
    return `வணக்கம் ${profileName}! நான் சாதி. மைக் அழுத்திப் பேசுங்கள்.`;
  }
  if (isTelugu) {
    return `నమస్కారం ${profileName} గారు! నేను సాథి. మైక్ నొక్కి మాట్లాడండి.`;
  }
  return `नमस्ते ${profileName} जी! मैं साथी हूँ। माइक दबाइए और बोलिए।`;
}
