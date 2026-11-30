'use client';
// src/app/(app)/emergency/page.tsx — Calm, thoughtful SOS with press-and-hold interaction
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useVoice } from '@/components/voice/useVoice';
import { useTranslation } from '@/contexts/LanguageContext';
import { BigButton } from '@/components/ui/BigButton';
import { AlertCircle, ArrowLeft, Heart, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function EmergencyPage() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0); // 0 to 100
  const holdIntervalRef = useRef<any>(null);

  const activeLang = profile?.language || language || 'hi-IN';
  const isEnglish = activeLang.startsWith('en');
  const isHinglish = activeLang === 'hi-Latn';

  const { speak } = useVoice({ language: activeLang });

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);

    const timer = setTimeout(() => {
      const msg = isEnglish
        ? 'Emergency help. Press and hold the button for 2 seconds to alert your family.'
        : isHinglish
        ? 'Emergency madad. Button 2 second dabaye rakhein, family ko alert jayega.'
        : 'इमरजेंसी सहायता। बटन 2 सेकंड दबाकर रखें, परिवार को तुरंत सूचना जाएगी।';
      speak(msg);
    }, 400);

    return () => clearTimeout(timer);
  }, [router, isEnglish, isHinglish]);

  async function triggerEmergency() {
    setSending(true);
    try {
      let fid = profile?.family_id;
      if (!fid) {
        // Fallback: check /api/auth/me for user families
        try {
          const meRes = await fetch('/api/auth/me');
          if (meRes.ok) {
            const meData = await meRes.json();
            if (meData?.families?.[0]?.id) {
              fid = meData.families[0].id;
            }
          }
        } catch {}
      }

      const res = await fetch('/api/emergency', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId: profile.id, familyId: fid }),
      });

      if (!res.ok) {
        throw new Error('Failed to trigger emergency');
      }

      setSent(true);
      const alertReply = isEnglish
        ? 'Emergency alert sent! Your family has been notified.'
        : isHinglish
        ? 'Emergency alert bhej diya gaya hai! Family ko alert mil gaya hai.'
        : 'इमरजेंसी अलर्ट भेज दिया गया है! आपका परिवार तुरंत सूचना पा चुका है। हिम्मत रखिए जी।';
      speak(alertReply);
    } catch {
      speak(
        isEnglish
          ? 'Alert could not be sent. Please call your family directly.'
          : isHinglish
          ? 'Alert nahi ja paya. Family ko direct call karein.'
          : 'अलर्ट नहीं जा पाया। परिवार को सीधे फ़ोन करें।'
      );
    } finally {
      setSending(false);
      setHoldProgress(0);
    }
  }

  function startHold() {
    if (sending || sent) return;
    setHoldProgress(0);
    const stepTime = 40; // update every 40ms
    const totalTime = 1600; // 1.6s hold
    const stepIncrement = (stepTime / totalTime) * 100;

    holdIntervalRef.current = setInterval(() => {
      setHoldProgress(prev => {
        const next = prev + stepIncrement;
        if (next >= 100) {
          clearInterval(holdIntervalRef.current);
          triggerEmergency();
          return 100;
        }
        return next;
      });
    }, stepTime);
  }

  function stopHold() {
    if (holdIntervalRef.current) {
      clearInterval(holdIntervalRef.current);
      holdIntervalRef.current = null;
    }
    if (holdProgress < 100) {
      setHoldProgress(0);
    }
  }

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={t('emergency_title')} accent="accent-coral">
      <div className="flex flex-col items-center justify-between min-h-[calc(100vh-175px)] text-center px-2 py-4">
        {sent ? (
          <div className="w-full max-w-sm mx-auto my-auto s-card p-6 sm:p-8 space-y-4 animate-in fade-in zoom-in duration-200">
            {/* Friendly Calm SVG Illustration */}
            <div className="w-20 h-20 rounded-full bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 size={44} strokeWidth={2} />
            </div>

            <h2 className="font-display font-black text-2xl text-[#166534] leading-tight">
              {t('emergency_sent_title')}
            </h2>
            <p className="text-base text-[#2B2A33] leading-relaxed">
              {t('emergency_sent_sub')}
            </p>
            <p className="text-xs text-[#6B6880]">
              Alert timestamp logged to family feed.
            </p>
            <div className="pt-2">
              <BigButton onClick={() => router.push('/talk')} fullWidth variant="sage">
                {t('go_home')}
              </BigButton>
            </div>
          </div>
        ) : (
          <div className="w-full max-w-sm mx-auto flex flex-col items-center justify-between min-h-[70vh]">
            {/* Top guidance */}
            <div className="pt-2">
              <div className="w-14 h-14 rounded-full bg-[#FFF1F2] text-[#DC2626] flex items-center justify-center mx-auto mb-2 shadow-sm">
                <ShieldAlert size={28} />
              </div>
              <h1 className="font-display font-extrabold text-2xl text-[#DC2626]">
                {t('emergency_title')}
              </h1>
              <p className="text-xs text-[#2B2A33] mt-1 leading-snug font-medium">
                {t('emergency_guidance')}
              </p>
            </div>

            {/* Press and Hold Button with Circular Progress Fill */}
            <div className="my-auto relative flex items-center justify-center select-none">
              {/* Outer Progress Ring SVG */}
              <div className="absolute w-48 h-48 -rotate-90 pointer-events-none">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#FCA5A5"
                    strokeWidth="5"
                    opacity="0.3"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="44"
                    fill="none"
                    stroke="#DC2626"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray="276.46"
                    strokeDashoffset={276.46 - (276.46 * holdProgress) / 100}
                    className="transition-all duration-75"
                  />
                </svg>
              </div>

              {/* Central Trigger Button */}
              <button
                onMouseDown={startHold}
                onMouseUp={stopHold}
                onMouseLeave={stopHold}
                onTouchStart={startHold}
                onTouchEnd={stopHold}
                disabled={sending}
                className={`
                  w-36 h-36 rounded-full text-white font-extrabold shadow-[0_12px_36px_rgba(220,38,38,0.35)]
                  flex flex-col items-center justify-center gap-1
                  transition-transform active:scale-95 cursor-pointer relative z-10 select-none
                  ${sending
                    ? 'bg-red-400 cursor-wait'
                    : 'bg-gradient-to-tr from-[#DC2626] to-[#F87171] hover:brightness-105'
                  }
                `}
                aria-label="Press and hold to send emergency alert"
              >
                <AlertCircle size={36} strokeWidth={2.5} />
                <span className="font-display font-black text-sm tracking-wider uppercase">
                  {sending ? (isEnglish ? 'Sending...' : isHinglish ? 'Bhej rahe hain...' : 'भेज रहे हैं...') : holdProgress > 0 ? t('holding') : t('hold_sos')}
                </span>
              </button>
            </div>

            {/* Bottom cancel return button */}
            <div className="w-full pb-2">
              <button
                onClick={() => router.push('/talk')}
                className="btn btn-ghost w-full flex items-center justify-center gap-1.5"
              >
                <ArrowLeft size={16} />
                <span>{t('cancel_btn')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
