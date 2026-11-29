'use client';
// src/app/(app)/talk/page.tsx — Main voice interface
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useVoice } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import { ResponseCard } from '@/components/voice/ResponseCard';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { parseIntent } from '@/lib/intent';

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
  const [profile, setProfile] = useState<Profile | null>(null);
  const [response, setResponse] = useState('');
  const [currentTranscript, setCurrentTranscript] = useState('');
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
  }, []);

  const { state, speak, toggleListening } = useVoice({
    language: profile?.language || 'hi-IN',
    onTranscript: handleTranscript,
  });

  async function handleTranscript(text: string) {
    if (!text || !profile) return;
    setCurrentTranscript(text);
    setIsError(false);

    // Speak "one moment" immediately in Devanagari
    const thinking = profile.language === 'hi-IN' ? 'एक पल, सोच रहा हूँ...' : 'One moment...';
    // Don't await — it'll play while we process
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
        await handleAsk(text, profile.language);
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
      const answer = data.answer || (language === 'hi-IN' ? 'माफ़ कीजिए, मैं समझ नहीं पाया।' : 'Sorry, I could not understand.');
      setResponse(answer);
      await speak(answer);
    } catch {
      const err = language === 'hi-IN' ? 'माफ़ कीजिए, कुछ समस्या आ गई है।' : 'Sorry, something went wrong.';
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
          medicineName: intent.medicineName || 'दवाई',
          doseTime: intent.time || '08:00',
        }),
      });
      if (res.ok) {
        const reply = profile.language === 'hi-IN'
          ? `ठीक है जी! ${intent.medicineName || 'दवाई'} की रिमाइंडर ${intent.time} बजे के लिए लगा दी है। मैं आपको याद दिलाऊँगा।`
          : `Done! I've set a reminder for ${intent.medicineName || 'medicine'} at ${intent.time}.`;
        setResponse(reply);
        await speak(reply);
      }
    } catch {
      const err = profile.language === 'hi-IN' ? 'रिमाइंडर सेट नहीं हो पाया। दोबारा बोलिए जी।' : 'Could not set reminder. Please try again.';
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
        const reply = profile.language === 'hi-IN' ? 'आज के लिए कोई रिमाइंडर नहीं है जी।' : 'You have no reminders for today.';
        setResponse(reply);
        await speak(reply);
      } else {
        const list = reminders.map((r: any) => `${r.medicine_name} ${r.dose_time} बजे`).join(', ');
        const reply = profile.language === 'hi-IN' ? `आपकी दवाइयाँ: ${list}।` : `Your medicines: ${list}.`;
        setResponse(reply);
        await speak(reply);
      }
    } catch {
      const err = profile.language === 'hi-IN' ? 'रिमाइंडर नहीं देख पाया। दोबारा बोलिए जी।' : 'Could not fetch reminders.';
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
      const reply = profile.language === 'hi-IN' ? 'बहुत अच्छा जी! दवाई ले ली, यह दर्ज कर लिया है।' : 'Great! Marked your medicine as taken.';
      setResponse(reply);
      await speak(reply);
    } catch {
      const reply = profile.language === 'hi-IN' ? 'अच्छा जी! दवाई नोट कर ली है।' : 'Medicine noted.';
      setResponse(reply);
      await speak(reply);
    }
  }

  async function handleMessageFamily(intent: any, profile: Profile) {
    if (!profile.family_id) {
      const reply = profile.language === 'hi-IN' ? 'आप किसी परिवार से नहीं जुड़े हैं जी।' : 'You are not linked to a family yet.';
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
      const reply = profile.language === 'hi-IN' ? 'संदेश भेज दिया गया है जी! परिवार देख लेगा।' : 'Message sent to family!';
      setResponse(reply);
      await speak(reply);
    } catch {
      const reply = profile.language === 'hi-IN' ? 'संदेश नहीं भेज पाया जी।' : 'Could not send message.';
      setResponse(reply);
      await speak(reply);
    }
  }

  // Greet on mount
  useEffect(() => {
    if (profile) {
      const greeting = profile.language === 'hi-IN'
        ? `नमस्ते ${profile.name} जी! मैं साथी हूँ। माइक दबाइए और बोलिए।`
        : `Hello ${profile.name}! I am Saathi. Tap the mic and speak.`;
      setTimeout(() => speak(greeting), 500);
    }
  }, [profile?.id]);

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/home')} title="Saathi">
      <div className="flex flex-col items-center justify-between min-h-[75vh] py-4">
        {/* Top: Single line above the mic */}
        <div className="w-full text-center pt-2">
          <p className="text-[26px] font-bold text-saathi-text tracking-wide">
            Tap and speak
          </p>
        </div>

        {/* Center: Giant microphone button */}
        <div className="my-auto flex flex-col items-center">
          <MicButton state={state} onToggle={toggleListening} size="giant" />

          {/* Response card when active */}
          {(response || currentTranscript || state !== 'idle') && (
            <div className="w-full max-w-md px-2">
              <ResponseCard
                text={response}
                transcript={currentTranscript}
                isError={isError}
              />
            </div>
          )}
        </div>

        {/* Bottom: 3 Big Icon Buttons under the mic (Medicine, Family, Help) */}
        <div className="w-full space-y-4 pt-4">
          <BigButton
            fullWidth
            icon="💊"
            variant="primary"
            onClick={() => router.push('/reminders')}
            className="min-h-[68px] text-[24px]"
          >
            Medicine
          </BigButton>
          <BigButton
            fullWidth
            icon="👥"
            variant="secondary"
            onClick={() => router.push('/family')}
            className="min-h-[68px] text-[24px]"
          >
            Family
          </BigButton>
          <BigButton
            fullWidth
            icon="🆘"
            variant="danger"
            onClick={() => router.push('/emergency')}
            className="min-h-[68px] text-[24px]"
          >
            Help
          </BigButton>
        </div>
      </div>
    </AppShell>
  );
}
