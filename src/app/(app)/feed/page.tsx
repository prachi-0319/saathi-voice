'use client';
// src/app/(app)/feed/page.tsx — Dedicated Family Feed Screen
// Shows messages, voice notes, updates, and emergency alerts
// Clean conversational timeline with quick voice and text post actions

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useTranslation } from '@/contexts/LanguageContext';
import { useVoice } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import { MessageSquare, Send, AlertCircle, Mic, Clock, Sparkles, Sun } from 'lucide-react';

interface Message {
  id: string;
  content: string;
  type: string;
  created_at: string;
  from_name: string;
  from_photo?: string;
  from_profile_id?: string;
}

const pastelGradients = [
  'from-[#FDBA74] to-[#F472B6]', // Peach
  'from-[#BAE6FD] to-[#38BDF8]', // Sky
  'from-[#86EFAC] to-[#22C55E]', // Mint
  'from-[#C4B5FD] to-[#818CF8]', // Lavender
  'from-[#FDE68A] to-[#F59E0B]', // Amber
  'from-[#FBCFE8] to-[#EC4899]', // Rose
];

function SenderAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const code = (name.charCodeAt(0) || 65) + (name.charCodeAt(1) || 0);
  const grad = pastelGradients[code % pastelGradients.length];
  const initial = name.trim().charAt(0).toUpperCase() || 'M';
  const sizeClass = size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';

  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-tr ${grad} flex items-center justify-center font-bold text-white flex-shrink-0 shadow-sm`}>
      {initial}
    </div>
  );
}

export default function FeedPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [familyId, setFamilyId] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [textInput, setTextInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);

  const { state, speak, toggleListening } = useVoice({
    language: profile?.language || 'hi-IN',
    onTranscript: handleVoicePost,
  });

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
    if (p.family_id) {
      setFamilyId(p.family_id);
      loadMessages(p.family_id);
    } else {
      setLoading(false);
    }
  }, [router]);

  async function loadMessages(fid: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/messages?familyId=${fid}`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVoicePost(spokenText: string) {
    if (!spokenText.trim() || !profile || !familyId) return;
    await postMessage(spokenText.trim(), 'voice');
    const reply = profile.language?.startsWith('en')
      ? 'Voice message sent to family!'
      : profile.language === 'hi-Latn'
      ? 'Voice message parivaar ko bhej diya gaya hai!'
      : 'आवाज़ संदेश परिवार को भेज दिया गया है!';
    speak(reply);
  }

  async function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!textInput.trim() || !profile || !familyId || sending) return;
    setSending(true);
    try {
      await postMessage(textInput.trim(), 'text');
      setTextInput('');
    } finally {
      setSending(false);
    }
  }

  async function postMessage(content: string, type: string) {
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromProfileId: profile.id,
          toFamilyId: familyId,
          content,
          type,
        }),
      });
      if (res.ok) {
        loadMessages(familyId);
      }
    } catch (e) {
      console.error('Error posting message:', e);
    }
  }

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={t('feed_title')} accent="accent-butter">
      <div className="space-y-4 pb-12">
        {/* Speak message banner */}
        <div className="s-surface-butter flex items-center justify-between p-3.5 rounded-2xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white text-[#D97706] flex items-center justify-center shadow-sm">
              <Mic size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#92400E] leading-tight">
                {t('speak_to_family')}
              </p>
              <p className="text-xs text-[#92400E]/70">
                {t('speak_to_family_sub')}
              </p>
            </div>
          </div>
          <MicButton state={state} onToggle={toggleListening} size="normal" />
        </div>

        {/* Text message composer */}
        <form onSubmit={handleTextSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={textInput}
            onChange={e => setTextInput(e.target.value)}
            placeholder={t('type_message_placeholder')}
            className="input flex-1 min-h-[48px] text-sm"
          />
          <button
            type="submit"
            disabled={!textInput.trim() || sending}
            className="btn btn-primary px-4 min-h-[48px] flex-shrink-0"
            aria-label={t('send_btn')}
          >
            <Send size={18} />
          </button>
        </form>

        {/* Messages Feed Timeline */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center gap-1.5 px-1">
            <MessageSquare size={16} className="text-[#6B6880]" />
            <h3 className="font-display font-bold text-base text-[#2B2A33]">
              {t('feed_title')}
            </h3>
          </div>

          {loading ? (
            <div className="s-card text-center py-8">
              <p className="text-xs font-bold text-[#6B6880]">{t('loading')}</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="s-card text-center py-10">
              <div className="w-12 h-12 rounded-full bg-[#FFFBEB] text-[#D97706] flex items-center justify-center mx-auto mb-2">
                <Sparkles size={24} />
              </div>
              <p className="font-display font-bold text-base text-[#2B2A33]">{t('no_messages')}</p>
              <p className="text-xs text-[#6B6880] mt-1">{t('no_messages_sub')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {messages.map(msg => {
                const isEmergency = msg.type === 'emergency' || /EMERGENCY SOS/i.test(msg.content);
                const isVoice = msg.type === 'voice';
                const isCheckin = msg.type === 'checkin' || /medicine and feels fine|सुबह की दवाई|morning medicine|check-in/i.test(msg.content);

                return (
                  <div
                    key={msg.id}
                    className={`p-4 rounded-[22px] transition-all ${
                      isEmergency
                        ? 'bg-[#FEF2F2] border border-red-200 shadow-[0_4px_16px_rgba(239,68,68,0.12)]'
                        : isCheckin
                        ? 'bg-[#F0FDF4] border border-emerald-200/80 shadow-[0_2px_12px_rgba(34,197,94,0.06)]'
                        : 's-card'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <SenderAvatar name={msg.from_name || 'Member'} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <p className="font-display font-bold text-sm text-[#2B2A33] truncate">
                            {msg.from_name}
                          </p>
                          <span className="text-xs text-[#6B6880] flex-shrink-0 flex items-center gap-1">
                            <Clock size={11} />
                            <span>
                              {new Date(msg.created_at).toLocaleTimeString([], {
                                hour: '2-digit', minute: '2-digit'
                              })}
                            </span>
                          </span>
                        </div>

                        {isEmergency && (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-700 text-xs font-bold mt-1">
                            <AlertCircle size={12} />
                            <span>{t('emergency_alert_badge')}</span>
                          </div>
                        )}

                        {isCheckin && !isEmergency && (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold mt-1">
                            <Sun size={12} className="text-amber-500" />
                            <span>Morning Check-in</span>
                          </div>
                        )}

                        <p className={`mt-1 text-base leading-snug ${
                          isEmergency ? 'font-bold text-red-800' : 'text-[#2B2A33]'
                        }`}>
                          {msg.content}
                        </p>

                        {isVoice && (
                          <div className="mt-1.5 flex items-center gap-1 text-xs text-[#6B6880] font-medium">
                            <Mic size={12} className="text-[#7C3AED]" />
                            <span>{t('voice_note_badge')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
