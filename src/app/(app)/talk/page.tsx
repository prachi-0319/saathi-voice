'use client';
// src/app/(app)/talk/page.tsx — Main voice interface
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useVoice } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import { ResponseCard } from '@/components/voice/ResponseCard';
import { AppShell } from '@/components/layout/AppShell';
import { useTranslation } from '@/contexts/LanguageContext';
import { parseIntent } from '@/lib/intent';
import { Pill, Users, AlertCircle, ChevronRight, Mic } from 'lucide-react';

interface Profile {
  id: string;
  name: string;
  role: string;
  language: string;
  family_id?: string;
  is_admin: boolean;
}

export default function TalkPage() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [response, setResponse] = useState('');
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [isError, setIsError] = useState(false);
  const [noKeyNotice, setNoKeyNotice] = useState(false);
  const [isNoKeyMode, setIsNoKeyMode] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);

    // Check if running in keyless mode
    fetch('/api/config')
      .then(res => res.json())
      .then(cfg => {
        if (!cfg.sarvamConfigured) {
          setIsNoKeyMode(true);
        }
      })
      .catch(() => {});
  }, [router]);

  const activeLang = profile?.language || language || 'hi-IN';
  const isEnglish = activeLang.startsWith('en');
  const isHinglish = activeLang === 'hi-Latn';

  const { state, speak, toggleListening } = useVoice({
    language: activeLang,
    onTranscript: handleTranscript,
  });

  async function handleTranscript(text: string) {
    if (!text || !profile) return;
    setCurrentTranscript(text);
    setIsError(false);

    // Speak "one moment" immediately in appropriate language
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

  // Friendly greeting on mount
  useEffect(() => {
    if (profile) {
      const greeting = isEnglish
        ? `Hello ${profile.name}! I am Saathi. Tap the mic and speak.`
        : isHinglish
        ? `Namaste ${profile.name} ji! Main Saathi hoon. Mic dabaiye aur boliye.`
        : `नमस्ते ${profile.name} जी! मैं साथी हूँ। माइक दबाइए और बोलिए।`;
      const tTimer = setTimeout(() => speak(greeting), 600);
      return () => clearTimeout(tTimer);
    }
  }, [profile?.id, isEnglish, isHinglish]);

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/home')} title={t('app_title')} accent="accent-lavender">
      <div className="flex flex-col items-center justify-between min-h-[calc(100vh-175px)] pb-2">
        {/* Top: Notice & "Tap and speak" */}
        <div className="w-full text-center pt-1 mb-2">
          {/* Keyless Mode Friendly Notice */}
          {isNoKeyMode && (
            <div className="mb-2 p-2 rounded-full bg-[#FFFBEB] text-[#92400E] text-xs font-semibold flex items-center justify-center gap-1.5 shadow-sm">
              <Mic size={14} />
              <span>{t('browser_speech_mode')}</span>
            </div>
          )}

          <p className="font-display font-extrabold text-2xl sm:text-3xl text-[#2B2A33] tracking-tight">
            {t('tap_and_speak')}
          </p>
          <p className="text-xs sm:text-sm text-[#6B6880] font-medium mt-0.5">
            {t('tap_mic_sub')}
          </p>
        </div>

        {/* Center: Giant Microphone Button & Spoken Response */}
        <div className="my-auto w-full flex flex-col items-center py-2">
          <MicButton state={state} onToggle={toggleListening} size="giant" />

          {/* Response bubble when speaking/processing/transcribing */}
          {(response || currentTranscript || state !== 'idle') && (
            <div className="w-full max-w-sm px-1 mt-7">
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
