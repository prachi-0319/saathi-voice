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
    if (time.includes('T')) {
      const d = new Date(time);
      if (!isNaN(d.getTime())) {
        return d.getHours() * 60 + d.getMinutes();
      }
    }
    const match = time.match(/(\d{1,2}):(\d{2})/);
    if (match) {
      const hours = parseInt(match[1], 10);
      const minutes = parseInt(match[2], 10);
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
  const d = new Date(dateStr);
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

  // 1. Check if check-in already recorded today
  if (todayCheckIns) {
    if (Array.isArray(todayCheckIns) && todayCheckIns.length > 0) {
      return 'done';
    }
    if (!Array.isArray(todayCheckIns) && typeof todayCheckIns === 'object') {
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
  if (!rawText || typeof rawText !== 'string') return 'unclear';
  const t = rawText.toLowerCase().trim();
  if (!t) return 'unclear';

  // 1. "Not feeling well" intent (highest specificity so complaints aren't swallowed)
  const notWellRegex = /(not feeling well|unwell|sick|bad|headache|dizzy|pain|fever|feeling bad|weak|hurt|तबीयत ठीक नहीं|तबीयत खराब|बीमार|दर्द|चक्कर|कमजोरी|बुखार|अच्छा नहीं लग रहा|tabiyat kharab|tabiyat theek nahi|beemar|dard|chakkar|kamzori|तબિયત સારી નથી|તબિયત ખરાબ|બીમાર|તબ્યેત બરી નાહી|शरीर ভালো নেই|অসুস্থ|உடம்பு சரியில்லை|బాగోలేదు|నీరసంగా)/i;
  if (notWellRegex.test(t)) {
    return 'not_well';
  }

  // 2. "No" intent (negative response)
  const noRegex = /\b(no|nope|not yet|haven't taken|have not taken|forgot|later|didn't take|nahi|nahin|na|abhi nahi|nahi li|nahi khaya|bhool gaya)\b|(नहीं|ना|अभी नहीं|नहीं ली|नहीं खाया|भूल गया|भूल गई|बाद में|નથી લીધી|હજુ નથી|नाही|अजून नाही|নিইনি|இல்லை|లేదు)/i;
  if (noRegex.test(t)) {
    return 'no';
  }

  // 3. "Yes" intent (positive response)
  const yesRegex = /\b(yes|yeah|yep|taken|took it|i took it|done|took medicine|fine|good|all good|haan|ha|haan ji|le li|kha li|theek hoon|badhiya|ho|aam)\b|(हाँ|हा|हाँजी|हाँ जी|ले ली|खा ली|ले लिया|खा लिया|दवाई ले ली|दवा ले ली|गोली खा ली|ठीक हूँ|सब ठीक है|अच्छा हूँ|अच्छी हूँ|હા|લઈ લીધી|સારું છે|घेतली|औषध घेतले|ছান आहे|নিয়েছি|ভালো আছি|ஆம்|சாப்பிட்டேன்|அவுను|బాగున్నాను)/i;
  if (yesRegex.test(t)) {
    return 'yes';
  }

  return 'unclear';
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
      title: 'Emergency SOS Alert',
      description: 'Emergency SOS button pressed by elder',
    };
  }

  // Tier 3: No response for 2.5 hours (150 minutes)
  if (checkInStatus !== 'done' && minutesSinceScheduled >= 150) {
    return {
      tier: 3,
      title: 'Emergency Escalation (No Response)',
      description: 'No response to morning check-in for 2.5 hours',
    };
  }

  // Tier 2: Medicine not confirmed 60 minutes after scheduled time
  if (checkInStatus === 'done' && medicineAnswer && medicineAnswer !== 'yes') {
    return {
      tier: 2,
      title: 'Caregiver Nudge (Medicine Unconfirmed)',
      description: 'Morning medicine not confirmed 60 minutes after scheduled time',
    };
  }

  // Tier 2: Missed check-in by end of window (60 minutes past scheduled)
  if (checkInStatus === 'missed' || (checkInStatus !== 'done' && minutesSinceScheduled >= 60)) {
    return {
      tier: 2,
      title: 'Caregiver Nudge (Missed Check-in)',
      description: 'Elder missed morning check-in window (no response)',
    };
  }

  // Tier 1: Routine check-in completed
  if (checkInStatus === 'done') {
    return {
      tier: 1,
      title: 'Routine Check-in Completed',
      description: medicineAnswer === 'yes'
        ? 'Morning check-in completed: Medicine confirmed and feeling fine'
        : 'Morning check-in completed: Logged elder response',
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
  reason: 'missed_checkin' | 'medicine_not_confirmed' | string,
  scheduledTime: string = '8:00 AM'
): string {
  if (reason === 'medicine_not_confirmed') {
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
  reason: 'sos_pressed' | 'no_response_2_5h' | string,
  emergencyContactName: string = 'Family'
): string {
  if (reason === 'sos_pressed') {
    return `[Simulated Automated Call Script] 🚨 "Emergency alert from Saathi for ${emergencyContactName}. ${profileName} pressed the Emergency SOS button. Immediate caregiver attention may be required. Press 1 to acknowledge, or hang up and call ${profileName} directly." (Simulated, not sent)`;
  }
  return `[Simulated Automated Call Script] 🚨 "Urgent attention from Saathi for ${emergencyContactName}. ${profileName} has not responded to morning check-in or caregiver nudges for over 2.5 hours. Please contact ${profileName} or a nearby neighbor immediately." (Simulated, not sent)`;
}

/**
 * Generates short friendly update for family Feed.
 */
export function generateCheckInFeedMessage(
  profileName: string,
  medicineAnswer: string,
  moodAnswer: string,
  language: string = 'hi-IN'
): string {
  const isEn = language.startsWith('en');
  const isHinglish = language === 'hi-Latn';

  if (medicineAnswer === 'yes') {
    if (isEn) return `${profileName} took morning medicine and feels fine.`;
    if (isHinglish) return `${profileName} ji ne subah ki dawai le li hai aur achha mehsus kar rahe hain.`;
    return `${profileName} जी ने सुबह की दवाई ले ली है और वे अच्छा महसूस कर रहे हैं।`;
  }

  if (moodAnswer === 'not_well') {
    if (isEn) return `${profileName} is not feeling well this morning.`;
    if (isHinglish) return `${profileName} ji ki aaj subah tabiyat theek nahi hai.`;
    return `${profileName} जी की आज सुबह तबीयत ठीक नहीं है।`;
  }

  if (medicineAnswer === 'no') {
    if (isEn) return `${profileName} reported that morning medicine has not been taken yet.`;
    if (isHinglish) return `${profileName} ji ne abhi subah ki dawai nahi li hai.`;
    return `${profileName} जी ने अभी सुबह की दवाई नहीं ली है।`;
  }

  if (isEn) return `${profileName} responded to morning check-in, but the answer was unclear.`;
  if (isHinglish) return `${profileName} ji ne subah check-in ka jawab diya, lekin baat spasht nahi thi.`;
  return `${profileName} जी ने सुबह के चेक-इन का उत्तर दिया, लेकिन बात स्पष्ट नहीं थी।`;
}
