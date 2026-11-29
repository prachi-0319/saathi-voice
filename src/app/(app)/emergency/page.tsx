'use client';
// src/app/(app)/emergency/page.tsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useVoice } from '@/components/voice/useVoice';
import { BigButton } from '@/components/ui/BigButton';

export default function EmergencyPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  const { speak } = useVoice({ language: profile?.language || 'hi-IN' });

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);

    const timer = setTimeout(() => {
      const msg = p?.language === 'hi-IN'
        ? 'इमरजेंसी सहायता। बड़ा लाल बटन दबाने पर परिवार को तुरंत सूचना जाएगी।'
        : 'Emergency help. Tap the red button to alert your entire family.';
      speak(msg);
    }, 400);

    return () => clearTimeout(timer);
  }, [router]);

  async function sendEmergency() {
    if (!profile?.family_id) {
      const msg = profile?.language === 'hi-IN'
        ? 'आप किसी परिवार से नहीं जुड़े हैं जी। पहले परिवार से जुड़ें।'
        : 'You are not linked to a family yet.';
      speak(msg);
      return;
    }
    setSending(true);
    try {
      await fetch('/api/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: profile.id, familyId: profile.family_id }),
      });
      setSent(true);
      const alertReply = profile?.language === 'hi-IN'
        ? 'इमरजेंसी अलर्ट भेज दिया गया है! आपका परिवार तुरंत सूचना पा चुका है। हिम्मत रखिए जी।'
        : 'Emergency alert sent! Your family has been notified.';
      speak(alertReply);
    } catch {
      speak('Alert could not be sent. Please call your family directly.');
    } finally {
      setSending(false);
    }
  }

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title="🆘 Emergency Help">
      <div className="flex flex-col items-center justify-between min-h-[calc(100vh-160px)] text-center px-2 py-4">
        {sent ? (
          <div className="w-full max-w-sm mx-auto my-auto card-mint p-6 sm:p-8 space-y-4 animate-in fade-in zoom-in duration-200">
            <div className="w-20 h-20 rounded-full bg-white text-4xl flex items-center justify-center mx-auto shadow-sm">
              📱
            </div>
            <h2 className="text-3xl font-extrabold text-saathi-success leading-tight">
              Alert भेज दिया!
            </h2>
            <p className="text-xl font-bold text-saathi-text leading-relaxed">
              आपके परिवार को सूचना मिल गई है।<br />
              वे आपसे तुरंत संपर्क कर रहे हैं। 🙏
            </p>
            <p className="text-sm text-saathi-muted font-medium">
              Alert timestamp logged to family feed.
            </p>
            <div className="pt-2">
              <BigButton onClick={() => router.push('/talk')} fullWidth>
                ← वापस जाएं (Go Home)
              </BigButton>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-sm mx-auto flex flex-col items-center justify-between min-h-[75vh]">
            {/* Top advice */}
            <div className="pt-2">
              <div className="w-16 h-16 rounded-full bg-saathi-dangerSoft text-3xl flex items-center justify-center mx-auto mb-2 text-saathi-danger shadow-sm">
                🆘
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-saathi-danger">
                इमरजेंसी मदद
              </h1>
              <p className="text-base sm:text-lg text-saathi-text font-bold mt-1 leading-snug">
                बटन दबाते ही परिवार के सभी सदस्यों को तुरंत सूचना जाएगी
              </p>
            </div>

            {/* Big circular red emergency button */}
            <div className="my-auto relative flex items-center justify-center">
              <span className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-red-400/20 animate-ping" />
              <button
                onClick={sendEmergency}
                disabled={sending}
                className={`
                  w-36 h-36 sm:w-44 sm:h-44 rounded-full text-white font-extrabold shadow-[0_12px_36px_rgba(217,66,66,0.4)]
                  flex flex-col items-center justify-center gap-1
                  transition-all active:scale-95 cursor-pointer relative z-10
                  ${sending
                    ? 'bg-red-400 cursor-wait'
                    : 'bg-gradient-to-tr from-[#D94242] to-[#F26464] hover:shadow-[0_16px_40px_rgba(217,66,66,0.5)]'
                  }
                `}
                aria-label="Send emergency alert to family"
              >
                <span className="text-4xl sm:text-5xl leading-none">🆘</span>
                <span className="text-lg sm:text-xl font-black tracking-wider uppercase">
                  {sending ? 'भेज रहे हैं...' : 'SOS HELP'}
                </span>
              </button>
            </div>

            {/* Bottom cancel / return button */}
            <div className="w-full pb-2">
              <button
                onClick={() => router.push('/talk')}
                className="w-full py-3.5 px-4 rounded-2xl bg-white border border-saathi-border text-saathi-muted text-base font-bold shadow-sm active:scale-[0.98] transition-all"
              >
                ← गलती से खुल गया? वापस जाएं (Cancel)
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
