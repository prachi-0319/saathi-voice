'use client';
// src/app/(app)/emergency/page.tsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useVoice } from '@/components/voice/useVoice';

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
    // Auto-speak warning in Devanagari
    setTimeout(() => {
      const msg = p?.language === 'hi-IN'
        ? 'इमरजेंसी सहायता। बटन दबाने पर आपके परिवार को तुरंत अलर्ट भेजा जाएगा।'
        : 'Emergency help. Tap the button to alert your entire family immediately.';
      speak(msg);
    }, 300);
  }, []);

  async function sendEmergency() {
    if (!profile?.family_id) {
      const msg = profile?.language === 'hi-IN'
        ? 'आप किसी परिवार से नहीं जुड़े हैं जी। पहले परिवार से जुड़ें।'
        : 'You are not linked to a family yet.';
      speak(msg);
      return;
    }
    setSending(true);
    await fetch('/api/emergency', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId: profile.id, familyId: profile.family_id }),
    });
    setSending(false);
    setSent(true);
    const alertReply = profile?.language === 'hi-IN'
      ? 'इमरजेंसी अलर्ट भेज दिया गया है! आपका परिवार तुरंत सूचना पा चुका है। हिम्मत रखिए जी।'
      : 'Emergency alert sent! Your family has been notified and is on their way.';
    speak(alertReply);
  }

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title="🆘 Emergency">
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        {sent ? (
          <div className="space-y-6">
            <div className="text-8xl animate-bounce-slow">📱</div>
            <h2 className="text-4xl font-bold text-green-700">Alert भेज दिया!</h2>
            <p className="text-2xl text-saathi-text leading-relaxed">
              आपके परिवार को alert मिल गया है।<br />
              वो जल्दी आएंगे। 🙏
            </p>
            <p className="text-xl text-saathi-muted">
              Your family has been notified.
            </p>
            <button
              onClick={() => router.push('/talk')}
              className="btn-outline mt-4"
            >
              ← वापस जाएं
            </button>
          </div>
        ) : (
          <div className="space-y-8">
            <div>
              <div className="text-7xl mb-4">🆘</div>
              <h1 className="text-4xl font-bold text-saathi-danger">Emergency Help</h1>
              <p className="text-2xl text-saathi-muted mt-3">
                इस button को दबाने पर<br />
                आपके सभी परिवारजनों को<br />
                तुरंत alert जाएगा
              </p>
            </div>

            {/* Big red emergency button */}
            <button
              onClick={sendEmergency}
              disabled={sending}
              className={`
                w-48 h-48 rounded-full text-white text-6xl font-bold shadow-2xl
                flex flex-col items-center justify-center gap-2
                transition-all active:scale-95
                ${sending
                  ? 'bg-red-300 cursor-wait'
                  : 'bg-saathi-danger hover:bg-red-700 animate-pulse-ring'
                }
              `}
              aria-label="Send emergency alert to family"
            >
              <span>🆘</span>
              <span className="text-2xl">{sending ? '...' : 'HELP'}</span>
            </button>

            <p className="text-xl text-saathi-muted">
              {sending ? '⏳ Bhej rahe hain...' : 'Button dabayein'}
            </p>

            <button
              onClick={() => router.push('/talk')}
              className="btn-outline"
            >
              ← वापस जाएं / Go Back
            </button>
          </div>
        )}
      </div>
    </AppShell>
  );
}
