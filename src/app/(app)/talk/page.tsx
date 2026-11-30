'use client';
// src/app/(app)/talk/page.tsx — Main voice interface with Proactive Morning Check-in
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useVoice, fetchSarvamConfig } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import { ResponseCard } from '@/components/voice/ResponseCard';
import { AppShell } from '@/components/layout/AppShell';
import { useTranslation } from '@/contexts/LanguageContext';
import { parseIntent } from '@/lib/intent';
import { parseCheckInIntent, getMorningCheckinPrompt, getStandardGreeting } from '@/lib/checkin';
import { isElderRole } from '@/lib/rbac';
import { Pill, Users, AlertCircle, ChevronRight, Mic, Sun, CheckCircle2, XCircle, HeartHandshake, Sparkles, RotateCcw } from 'lucide-react';

interface Profile {
  id: string;
  name: string;
  role: string;
  language: string;
  family_id?: string;
  is_admin: boolean;
  checkin_time?: string;
}

export default function TalkPage() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [response, setResponse] = useState('');
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [isError, setIsError] = useState(false);
  const [noKeyNotice, setNoKeyNotice] = useState(false);
  const [isNoKeyMode, setIsNoKeyMode] = useState(true);

  // Proactive Morning Check-in State
  const [checkinActive, setCheckinActive] = useState(false);
  const [checkinLoading, setCheckinLoading] = useState(true);
  const [checkinStatus, setCheckinStatus] = useState<string>('not_due');
  const [checkinAttempt, setCheckinAttempt] = useState<number>(0);
  const [checkinSubmitting, setCheckinSubmitting] = useState(false);
  const [checkinPromptSpoken, setCheckinPromptSpoken] = useState(false);

  // Synchronous submission lock to prevent rapid double-tap race conditions
  const submittingRef = useRef(false);

  // Use a ref so handleTranscript always sees latest checkinActive state without stale closure
  const checkinActiveRef = useRef(false);
  checkinActiveRef.current = checkinActive;
  const checkinAttemptRef = useRef(0);
  checkinAttemptRef.current = checkinAttempt;

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);

    // Check if running in keyless mode
    fetchSarvamConfig().then(configured => {
      setIsNoKeyMode(!configured);
    });

    // Morning Check-in is restricted exclusively to elders (Grandparent or Parent)
    const isElder = isElderRole(p.role);
    const isTestTriggered = isElder && sessionStorage.getItem('saathi_test_checkin') === 'true';
    if (sessionStorage.getItem('saathi_test_checkin')) {
      sessionStorage.removeItem('saathi_test_checkin');
    }

    if (!isElder) {
      setCheckinActive(false);
      setCheckinStatus('not_due');
      setCheckinLoading(false);
      return;
    }

    fetch(`/api/checkins?profileId=${p.id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success && data.isElder !== false) {
          setCheckinStatus(data.status);
          // If elder hasn't checked in today (due or missed), or if test check-in triggered, activate check-in
          if (data.status === 'due' || data.status === 'missed' || isTestTriggered) {
            setCheckinActive(true);
          }
        }
      })
      .catch(() => {
        if (isTestTriggered) {
          setCheckinActive(true);
        }
      })
      .finally(() => {
        setCheckinLoading(false);
      });
  }, [router]);

  const activeLang = profile?.language || language || 'hi-IN';
  const isEnglish = activeLang.startsWith('en');
  const isHinglish = activeLang === 'hi-Latn';

  const { state, speak, toggleListening } = useVoice({
    language: activeLang,
    onTranscript: handleTranscript,
  });

  // Proactive Voice Prompt: Voice speaks first once check-in status is verified!
  useEffect(() => {
    if (checkinLoading || !profile || checkinPromptSpoken) return;

    if (checkinActive) {
      setCheckinPromptSpoken(true);

      const promptText = getMorningCheckinPrompt(profile.name, activeLang);

      setResponse(promptText);
      const timer = setTimeout(() => speak(promptText), 700);
      return () => clearTimeout(timer);
    } else {
      // Standard friendly greeting when check-in is not due/done
      setCheckinPromptSpoken(true);
      const greeting = getStandardGreeting(profile.name, activeLang);
      const tTimer = setTimeout(() => speak(greeting), 600);
      return () => clearTimeout(tTimer);
    }
  }, [checkinLoading, profile?.id, profile?.name, checkinActive, checkinPromptSpoken, activeLang]);

  async function handleTranscript(text: string) {
    if (!text || !profile) return;
    setCurrentTranscript(text);
    setIsError(false);

    // If Morning Check-in is active, prioritize check-in intent parsing
    if (checkinActiveRef.current) {
      await handleCheckInResponse(text);
      return;
    }

    // Standard talk flows
    const thinking = isEnglish
      ? 'One moment...'
      : isHinglish
      ? 'Ek pal, soch raha hoon...'
      : 'एक पल, सोच रहा हूँ...';
    speak(thinking);

    const intent = parseIntent(text);

    switch (intent.type) {
      case 'reminder_set':
        await handleReminderSet(intent, profile);
        break;
      case 'reminder_list':
        await handleReminderList(profile);
        break;
      case 'reminder_taken':
        await handleReminderTaken(profile);
        break;
      case 'message_family':
        await handleMessageFamily(intent, profile);
        break;
      case 'emergency':
        router.push('/emergency');
        break;
      case 'ask':
      default:
        await handleAsk(text, activeLang);
        break;
    }
  }

  // Handle Check-in Voice Response
  async function handleCheckInResponse(spokenText: string) {
    if (!profile || checkinSubmitting || submittingRef.current) return;
    const intent = parseCheckInIntent(spokenText, activeLang);

    if (intent === 'yes') {
      submittingRef.current = true;
      await submitCheckInRecord({
        medicineAnswer: 'yes',
        moodAnswer: 'fine',
        rawText: spokenText,
      });
      const reply = t('checkin_success_yes');
      setResponse(reply);
      await speak(reply);
    } else if (intent === 'no') {
      submittingRef.current = true;
      await submitCheckInRecord({
        medicineAnswer: 'no',
        moodAnswer: 'fine',
        rawText: spokenText,
      });
      const reply = t('checkin_success_no');
      setResponse(reply);
      await speak(reply);
    } else if (intent === 'not_well') {
      submittingRef.current = true;
      await submitCheckInRecord({
        medicineAnswer: 'no',
        moodAnswer: 'not_well',
        rawText: spokenText,
      });
      const reply = t('checkin_success_not_well');
      setResponse(reply);
      await speak(reply);
    } else {
      // Unclear intent: Rule: anything unclear is asked once more, then logged as "unclear"
      if (checkinAttemptRef.current === 0) {
        setCheckinAttempt(1);
        const retryPrompt = t('checkin_unclear_retry');
        setResponse(retryPrompt);
        await speak(retryPrompt);
      } else {
        // Second unclear attempt -> log as unclear
        submittingRef.current = true;
        await submitCheckInRecord({
          medicineAnswer: 'unclear',
          moodAnswer: 'unclear',
          rawText: spokenText,
        });
        const reply = t('checkin_unclear_logged');
        setResponse(reply);
        await speak(reply);
      }
    }
  }

  // Handle Tap Button Check-in
  async function handleCheckInTap(intent: 'yes' | 'no' | 'not_well') {
    if (!profile || checkinSubmitting || submittingRef.current) return;
    submittingRef.current = true;

    if (intent === 'yes') {
      await submitCheckInRecord({
        medicineAnswer: 'yes',
        moodAnswer: 'fine',
        rawText: 'Tapped: Yes, took medicine',
      });
      const reply = t('checkin_success_yes');
      setResponse(reply);
      await speak(reply);
    } else if (intent === 'no') {
      await submitCheckInRecord({
        medicineAnswer: 'no',
        moodAnswer: 'fine',
        rawText: 'Tapped: No, not yet',
      });
      const reply = t('checkin_success_no');
      setResponse(reply);
      await speak(reply);
    } else {
      await submitCheckInRecord({
        medicineAnswer: 'no',
        moodAnswer: 'not_well',
        rawText: 'Tapped: Not feeling well',
      });
      const reply = t('checkin_success_not_well');
      setResponse(reply);
      await speak(reply);
    }
  }

  // Save check-in to API and update local status
  async function submitCheckInRecord(params: {
    medicineAnswer: string;
    moodAnswer: string;
    rawText: string;
  }) {
    if (!profile) {
      submittingRef.current = false;
      return;
    }
    setCheckinSubmitting(true);
    try {
      await fetch('/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: profile.id,
          medicineAnswer: params.medicineAnswer,
          moodAnswer: params.moodAnswer,
          rawText: params.rawText,
        }),
      });
      setCheckinActive(false);
      setCheckinStatus('done');
    } catch (err) {
      console.error('Failed to submit check-in:', err);
    } finally {
      setCheckinSubmitting(false);
      submittingRef.current = false;
    }
  }

  async function handleAsk(question: string, language: string) {
    try {
      const res = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, language }),
      });
      const data = await res.json();
      if (data.noKey) {
        setNoKeyNotice(true);
      }
      const answer = data.answer || (isEnglish ? 'Sorry, I could not understand.' : isHinglish ? 'Maaf kijiye, main samajh nahi paya.' : 'माफ़ कीजिए, मैं समझ नहीं पाया।');
      setResponse(answer);
      await speak(answer);
    } catch {
      const err = isEnglish ? 'Sorry, something went wrong.' : isHinglish ? 'Maaf kijiye, kuch problem aa gayi.' : 'माफ़ कीजिए, कुछ समस्या आ गई है।';
      setResponse(err);
      setIsError(true);
      await speak(err);
    }
  }

  async function handleReminderSet(intent: any, profile: Profile) {
    try {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: profile.id,
          medicineName: intent.medicineName || (isEnglish ? 'Medicine' : 'दवाई'),
          doseTime: intent.time || '08:00',
        }),
      });
      if (res.ok) {
        const reply = isEnglish
          ? `Done! I've set a reminder for ${intent.medicineName || 'medicine'} at ${intent.time}.`
          : isHinglish
          ? `Theek hai ji! ${intent.medicineName || 'dawai'} ki reminder ${intent.time} baje ke liye laga di hai.`
          : `ठीक है जी! ${intent.medicineName || 'दवाई'} की रिमाइंडर ${intent.time} बजे के लिए लगा दी है। मैं आपको याद दिलाऊँगा।`;
        setResponse(reply);
        await speak(reply);
      }
    } catch {
      const err = isEnglish
        ? 'Could not set reminder. Please try again.'
        : isHinglish
        ? 'Reminder set nahi ho paya. Dobara boliye ji.'
        : 'रिमाइंडर सेट नहीं हो पाया। दोबारा बोलिए जी।';
      setResponse(err);
      await speak(err);
    }
  }

  async function handleReminderList(profile: Profile) {
    try {
      const res = await fetch(`/api/reminders?profileId=${profile.id}`);
      const data = await res.json();
      const reminders = data.reminders || [];
      if (reminders.length === 0) {
        const reply = isEnglish
          ? 'You have no reminders for today.'
          : isHinglish
          ? 'Aaj ke liye koi reminder nahi hai ji.'
          : 'आज के लिए कोई रिमाइंडर नहीं है जी।';
        setResponse(reply);
        await speak(reply);
      } else {
        const list = reminders.map((r: any) => `${r.medicine_name} ${r.dose_time} ${isEnglish ? '' : 'बजे'}`).join(', ');
        const reply = isEnglish
          ? `Your medicines: ${list}.`
          : isHinglish
          ? `Aapki dawaiyan: ${list}.`
          : `आपकी दवाइयाँ: ${list}।`;
        setResponse(reply);
        await speak(reply);
      }
    } catch {
      const err = isEnglish
        ? 'Could not fetch reminders.'
        : isHinglish
        ? 'Reminders nahi dekh paya.'
        : 'रिमाइंडर नहीं देख पाया। दोबारा बोलिए जी।';
      setResponse(err);
      await speak(err);
    }
  }

  async function handleReminderTaken(profile: Profile) {
    try {
      const res = await fetch(`/api/reminders?profileId=${profile.id}`);
      const data = await res.json();
      const reminders = data.reminders || [];
      if (reminders.length > 0) {
        await fetch(`/api/reminders/${reminders[0].id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'taken' }),
        });
      }
      const reply = isEnglish
        ? 'Great! Marked your medicine as taken.'
        : isHinglish
        ? 'Bahut achha ji! Dawai le li, note kar liya hai.'
        : 'बहुत अच्छा जी! दवाई ले ली, यह दर्ज कर लिया है।';
      setResponse(reply);
      await speak(reply);
    } catch {
      const reply = isEnglish
        ? 'Medicine noted.'
        : isHinglish
        ? 'Dawai note kar li hai.'
        : 'अच्छा जी! दवाई नोट कर ली है।';
      setResponse(reply);
      await speak(reply);
    }
  }

  async function handleMessageFamily(intent: any, profile: Profile) {
    if (!profile.family_id) {
      const reply = isEnglish
        ? 'You are not linked to a family yet.'
        : isHinglish
        ? 'Aap kisi parivaar se nahi jude hain ji.'
        : 'आप किसी परिवार से नहीं जुड़े हैं जी।';
      setResponse(reply);
      await speak(reply);
      return;
    }
    try {
      await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromProfileId: profile.id,
          toFamilyId: profile.family_id,
          content: intent.messageContent || intent.raw,
          type: 'voice',
        }),
      });
      const reply = isEnglish
        ? 'Message sent to family!'
        : isHinglish
        ? 'Sandesh parivaar ko bhej diya gaya hai!'
        : 'संदेश भेज दिया गया है जी! परिवार देख लेगा।';
      setResponse(reply);
      await speak(reply);
    } catch {
      const reply = isEnglish
        ? 'Could not send message.'
        : isHinglish
        ? 'Sandesh nahi bhej paya ji.'
        : 'संदेश नहीं भेज पाया जी।';
      setResponse(reply);
      await speak(reply);
    }
  }

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/home')} title={t('app_title')} accent="accent-lavender">
      <div className="flex flex-col items-center justify-between min-h-[calc(100vh-175px)] pb-2">
        {/* Top: Notice, Proactive Banner or "Tap and speak" */}
        <div className="w-full text-center pt-1 mb-2">
          {/* Keyless Mode Friendly Notice */}
          {isNoKeyMode && (
            <div className="mb-2 p-2 rounded-full bg-[#FFFBEB] text-[#92400E] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm">
              <Mic size={14} />
              <span>{t('browser_speech_mode')}</span>
            </div>
          )}

          {/* ── FEATURE 1: Gentle Morning Check-in Banner & 3 Big Tap Buttons ── */}
          {checkinActive ? (
            <div className="w-full p-4 mb-3 rounded-[26px] bg-gradient-to-b from-[#FFFDF7] to-[#FFF6E6] border-2 border-[#FED7AA] shadow-[0_6px_24px_rgba(234,138,58,0.12)] text-left transition-all">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shadow-xs">
                    <Sun size={18} className="animate-pulse" />
                  </div>
                  <div>
                    <h2 className="font-display font-extrabold text-base text-[#2B2A33] leading-tight">
                      {t('morning_checkin_title')}
                    </h2>
                    <p className="text-[11px] text-[#92400E] font-bold">
                      {profile.name} • {checkinStatus === 'missed' ? t('checkin_status_missed') : t('checkin_status_due')}
                    </p>
                  </div>
                </div>

                {isNoKeyMode && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100/90 text-[#92400E] border border-amber-200">
                    Voice key not set
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#4A4754] font-medium leading-relaxed my-2">
                {t('morning_checkin_banner_sub')}
              </p>

              {checkinAttempt === 1 && (
                <div className="mb-2 p-2 rounded-xl bg-[#FEF3C7] text-[#92400E] text-xs font-semibold">
                  ⚠️ {t('checkin_unclear_retry')}
                </div>
              )}

              {/* 3 Big Tap Buttons: Yes / No / Not feeling well */}
              <div className="space-y-2 pt-1">
                {/* 1. Big Yes Button (Sage) */}
                <button
                  onClick={() => handleCheckInTap('yes')}
                  disabled={checkinSubmitting}
                  className="w-full p-3 rounded-2xl bg-[#DCFCE7] hover:bg-[#BBF7D0] text-[#166534] font-display font-bold text-base flex items-center justify-between shadow-sm active:scale-[0.98] transition-all min-h-[52px]"
                >
                  <span className="flex items-center gap-2.5">
                    <CheckCircle2 size={22} className="text-[#16A34A]" />
                    <span>{t('checkin_btn_yes')}</span>
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#166534]">
                    Tap / Voice
                  </span>
                </button>

                {/* 2. Big No Button (Peach / Butter) */}
                <button
                  onClick={() => handleCheckInTap('no')}
                  disabled={checkinSubmitting}
                  className="w-full p-3 rounded-2xl bg-[#FEF3C7] hover:bg-[#FDE68A] text-[#92400E] font-display font-bold text-base flex items-center justify-between shadow-sm active:scale-[0.98] transition-all min-h-[52px]"
                >
                  <span className="flex items-center gap-2.5">
                    <XCircle size={22} className="text-[#D97706]" />
                    <span>{t('checkin_btn_no')}</span>
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#92400E]">
                    Tap / Voice
                  </span>
                </button>

                {/* 3. Big Not Feeling Well Button (Coral / Lavender) */}
                <button
                  onClick={() => handleCheckInTap('not_well')}
                  disabled={checkinSubmitting}
                  className="w-full p-3 rounded-2xl bg-[#FEE2E2] hover:bg-[#FECACA] text-[#991B1B] font-display font-bold text-base flex items-center justify-between shadow-sm active:scale-[0.98] transition-all min-h-[52px]"
                >
                  <span className="flex items-center gap-2.5">
                    <HeartHandshake size={22} className="text-[#DC2626]" />
                    <span>{t('checkin_btn_not_well')}</span>
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-white/80 text-[#991B1B]">
                    Tap / Voice
                  </span>
                </button>
              </div>

              {/* Keyless Mode Clear Indicator (CHK-03) */}
              {isNoKeyMode && (
                <div className="mt-3 pt-2.5 border-t border-amber-200/70 text-center">
                  <span className="text-xs font-semibold text-[#92400E] inline-flex items-center gap-1.5 bg-amber-50/90 px-3 py-1.5 rounded-full border border-amber-200 shadow-xs">
                    <Sparkles size={13} className="text-[#D97706]" />
                    Voice key not set • Tap buttons below or use device mic
                  </span>
                </div>
              )}
            </div>
          ) : (
            <>
              {checkinStatus === 'done' && (
                <div className="mb-2 px-3 py-1.5 rounded-full bg-[#F0FDF4] text-[#16A34A] text-xs font-bold inline-flex items-center gap-1.5 shadow-xs">
                  <CheckCircle2 size={14} />
                  <span>{t('checkin_status_done')}</span>
                </div>
              )}

              <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#2B2A33] tracking-tight">
                {t('tap_and_speak')}
              </p>
              <p className="text-xs sm:text-sm text-[#6B6880] font-medium mt-0.5">
                {t('tap_mic_sub')}
              </p>
            </>
          )}
        </div>

        {/* Center: Giant Microphone Button & Spoken Response */}
        <div className="my-auto w-full flex flex-col items-center py-2">
          <MicButton state={state} onToggle={toggleListening} size="giant" />

          {/* Spoken Response bubble */}
          {(response || currentTranscript || state !== 'idle') && (
            <div className="w-full max-w-sm px-1 mt-6">
              <ResponseCard
                text={response}
                transcript={currentTranscript}
                isError={isError}
                noKey={noKeyNotice}
              />
            </div>
          )}
        </div>

        {/* Bottom: 3 Big Icon Buttons under the mic */}
        <div className="w-full max-w-sm space-y-2.5 pt-3">
          {/* Medicine Button (Sage) */}
          <button
            onClick={() => router.push('/reminders')}
            className="w-full p-3.5 rounded-[22px] bg-[#F0FDF4] hover:bg-[#DCFCE7] shadow-[0_2px_12px_rgba(34,197,94,0.08)] flex items-center justify-between active:scale-[0.98] transition-all min-h-[58px]"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#16A34A] flex-shrink-0">
                <Pill size={22} strokeWidth={2} />
              </div>
              <div className="text-left">
                <span className="font-display font-bold text-lg text-[#2B2A33] block leading-tight">
                  {t('shortcut_medicine')}
                </span>
                <span className="text-xs text-[#6B6880] font-medium">
                  {t('shortcut_medicine_sub')}
                </span>
              </div>
            </div>
            <ChevronRight size={20} className="text-[#16A34A]" strokeWidth={2.5} />
          </button>

          {/* Family Button (Peach) */}
          <button
            onClick={() => router.push('/family')}
            className="w-full p-3.5 rounded-[22px] bg-[#FFF5EC] hover:bg-[#FED7AA]/40 shadow-[0_2px_12px_rgba(253,186,116,0.1)] flex items-center justify-between active:scale-[0.98] transition-all min-h-[58px]"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#EA8A3A] flex-shrink-0">
                <Users size={22} strokeWidth={2} />
              </div>
              <div className="text-left">
                <span className="font-display font-bold text-lg text-[#2B2A33] block leading-tight">
                  {t('shortcut_family')}
                </span>
                <span className="text-xs text-[#6B6880] font-medium">
                  {t('shortcut_family_sub')}
                </span>
              </div>
            </div>
            <ChevronRight size={20} className="text-[#EA8A3A]" strokeWidth={2.5} />
          </button>

          {/* Help/Emergency Button (Coral) */}
          <button
            onClick={() => router.push('/emergency')}
            className="w-full p-3.5 rounded-[22px] bg-[#FFF1F2] hover:bg-[#FFE4E6] shadow-[0_2px_12px_rgba(239,68,68,0.08)] flex items-center justify-between active:scale-[0.98] transition-all min-h-[58px]"
          >
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-white shadow-sm flex items-center justify-center text-[#DC2626] flex-shrink-0">
                <AlertCircle size={22} strokeWidth={2} />
              </div>
              <div className="text-left">
                <span className="font-display font-bold text-lg text-[#DC2626] block leading-tight">
                  {t('shortcut_help')}
                </span>
                <span className="text-xs text-[#991B1B]/70 font-medium">
                  {t('shortcut_help_sub')}
                </span>
              </div>
            </div>
            <ChevronRight size={20} className="text-[#DC2626]" strokeWidth={2.5} />
          </button>
        </div>
      </div>
    </AppShell>
  );
}
