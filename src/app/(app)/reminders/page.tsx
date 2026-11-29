'use client';
// src/app/(app)/reminders/page.tsx — Medicine Reminders & Timeline
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { useVoice } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import { useTranslation } from '@/contexts/LanguageContext';
import { parseIntent } from '@/lib/intent';
import { Pill, Clock, Plus, X, Check, CheckCircle2, Mic } from 'lucide-react';

interface Reminder {
  id: string;
  medicine_name: string;
  dose_time: string;
  days: string;
  active: boolean;
}

interface ReminderLog {
  id: string;
  reminder_id: string;
  taken_at?: string;
  skipped: boolean;
  scheduled_at: string;
}

export default function RemindersPage() {
  const router = useRouter();
  const { t, language } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const activeLang = profile?.language || language || 'hi-IN';
  const isEnglish = activeLang.startsWith('en');
  const isHinglish = activeLang === 'hi-Latn';

  const { state, speak, toggleListening } = useVoice({
    language: activeLang,
    onTranscript: handleVoiceCommand,
  });

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
    loadReminders(p.id);
  }, [router]);

  async function loadReminders(profileId: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/reminders?profileId=${profileId}`);
      const data = await res.json();
      setReminders(data.reminders || []);
      setLogs(data.logs || []);
    } finally {
      setLoading(false);
    }
  }

  async function markTaken(reminderId: string, medicineName: string) {
    await fetch(`/api/reminders/${reminderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'taken' }),
    });
    const reply = isEnglish
      ? `Marked ${medicineName} as taken. Great job!`
      : isHinglish
      ? `${medicineName} le li. Bahut badhiya!`
      : `${medicineName} ले ली। बहुत खूब जी!`;
    setMessage(reply);
    speak(reply);
    if (profile) loadReminders(profile.id);
  }

  async function handleVoiceCommand(text: string) {
    if (!profile) return;
    const intent = parseIntent(text);
    if (intent.type === 'reminder_set') {
      const res = await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          profileId: profile.id,
          medicineName: intent.medicineName || (isEnglish ? 'Medicine' : (isHinglish ? 'Dawai' : 'दवाई')),
          doseTime: intent.time || '08:00',
        }),
      });
      if (res.ok) {
        const reply = isEnglish
          ? `Reminder for ${intent.medicineName || 'medicine'} set for ${intent.time}.`
          : isHinglish
          ? `${intent.medicineName || 'dawai'} ki reminder ${intent.time} baje ke liye laga di hai.`
          : `${intent.medicineName || 'दवाई'} की रिमाइंडर ${intent.time} बजे के लिए लगा दी है जी।`;
        setMessage(reply);
        speak(reply);
        loadReminders(profile.id);
      }
    } else if (intent.type === 'reminder_taken') {
      if (reminders.length > 0) await markTaken(reminders[0].id, reminders[0].medicine_name);
    }
  }

  function getLogForReminder(reminderId: string): ReminderLog | undefined {
    return logs.find(l => l.reminder_id === reminderId);
  }

  // Calculate daily progress
  const totalCount = reminders.length;
  const takenCount = reminders.filter(r => !!getLogForReminder(r.id)?.taken_at).length;
  const percentTaken = totalCount > 0 ? Math.round((takenCount / totalCount) * 100) : 0;

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={t('medicine_title')} accent="accent-sage">
      <div className="space-y-4 pb-12">
        {/* Voice control banner */}
        <div className="s-surface-sage flex items-center justify-between p-3.5 rounded-2xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white text-[#16A34A] flex items-center justify-center shadow-sm">
              <Mic size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#166534] leading-tight">
                {t('speak_to_add')}
              </p>
              <p className="text-[11px] text-[#166534]/70">
                {t('speak_to_add_example')}
              </p>
            </div>
          </div>
          <MicButton state={state} onToggle={toggleListening} size="normal" />
        </div>

        {/* Success message banner */}
        {message && (
          <div className="notice notice-success flex items-center gap-2">
            <CheckCircle2 size={18} className="text-[#16A34A] flex-shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Daily Summary & Progress Ring Card */}
        {totalCount > 0 && (
          <div className="s-card p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#6B6880]">
                {t('daily_progress')}
              </p>
              <h3 className="font-display font-extrabold text-xl text-[#2B2A33] mt-0.5">
                {t('taken_of', { taken: takenCount, total: totalCount })}
              </h3>
              <p className="text-xs text-[#6B6880] mt-0.5">
                {takenCount === totalCount
                  ? t('all_taken')
                  : isEnglish
                  ? 'Remember to take medicines on time'
                  : isHinglish
                  ? 'Samay par dawai lena na bhoolein'
                  : 'समय पर दवाई लेना न भूलें'}
              </p>
            </div>

            {/* Circular Progress Ring */}
            <div className="relative w-14 h-14 flex items-center justify-center flex-shrink-0">
              <svg className="w-14 h-14 transform -rotate-90" viewBox="0 0 36 36">
                <path
                  className="text-gray-100"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-[#16A34A] transition-all duration-500 ease-out"
                  strokeDasharray={`${percentTaken}, 100`}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-xs font-bold text-[#2B2A33]">
                {percentTaken}%
              </span>
            </div>
          </div>
        )}

        {/* Section Header with "+" Toggle Button */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <h2 className="font-display font-bold text-xl text-[#2B2A33]">
              {t('medicine_schedule')}
            </h2>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn btn-sm btn-sage flex items-center gap-1.5"
            aria-label="Add Reminder"
          >
            {showAddForm ? <X size={16} /> : <Plus size={16} />}
            <span>{showAddForm ? t('close_form') : t('new_medicine')}</span>
          </button>
        </div>

        {/* Add reminder expandable card */}
        {showAddForm && (
          <div className="s-card p-5 animate-in fade-in slide-in-from-top-2 duration-200">
            <AddReminderForm
              profileId={profile.id}
              onAdded={() => {
                setShowAddForm(false);
                loadReminders(profile.id);
              }}
              speak={speak}
              language={activeLang}
              t={t}
            />
          </div>
        )}

        {/* Medicine list: Timeline view with soft tonal cards */}
        {loading ? (
          <div className="s-card text-center py-8">
            <p className="text-sm font-bold text-[#6B6880]">{t('loading')}</p>
          </div>
        ) : reminders.length === 0 ? (
          <div className="s-card text-center py-10">
            <div className="w-12 h-12 rounded-full bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center mx-auto mb-2">
              <Pill size={24} />
            </div>
            <p className="font-display font-bold text-lg text-[#2B2A33]">{t('no_reminders')}</p>
            <p className="text-xs text-[#6B6880] mt-1">
              {t('no_reminders_sub')}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reminders.map(reminder => {
              const log = getLogForReminder(reminder.id);
              const taken = !!log?.taken_at;
              return (
                <div
                  key={reminder.id}
                  className={`
                    p-4 rounded-[22px] transition-all
                    ${taken
                      ? 'bg-[#F0FDF4]/80 shadow-[0_2px_12px_rgba(34,197,94,0.06)]'
                      : 's-card'
                    }
                  `}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${
                        taken ? 'bg-[#DCFCE7] text-[#16A34A]' : 'bg-[#F0FDF4] text-[#16A34A]'
                      }`}>
                        <Pill size={22} strokeWidth={2} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`font-display font-extrabold text-xl leading-tight truncate ${
                          taken ? 'text-[#166534] line-through opacity-80' : 'text-[#2B2A33]'
                        }`}>
                          {reminder.medicine_name}
                        </p>
                        <p className="text-xs text-[#6B6880] font-medium mt-1 flex items-center gap-1.5">
                          <Clock size={14} className="text-[#6B6880]" />
                          <span>{t('time_badge', { time: reminder.dose_time })}</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-1">
                      {taken ? (
                        <div className="flex items-center justify-center gap-2 bg-[#DCFCE7] text-[#166534] px-4 py-2.5 rounded-full font-bold text-sm">
                          <Check size={18} strokeWidth={2.5} />
                          <span>{t('taken')}</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => markTaken(reminder.id, reminder.medicine_name)}
                          className="w-full btn btn-sage min-h-[50px] flex items-center justify-center gap-2"
                        >
                          <Check size={18} strokeWidth={2.5} />
                          <span>{t('i_took_it')}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function AddReminderForm({
  profileId,
  onAdded,
  speak,
  language,
  t,
}: {
  profileId: string;
  onAdded: () => void;
  speak: (t: string) => Promise<void>;
  language: string;
  t: (k: any) => string;
}) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('08:00');
  const [adding, setAdding] = useState(false);
  const isEn = language.startsWith('en');

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      await fetch('/api/reminders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profileId, medicineName: name.trim(), doseTime: time }),
      });
      const reply = isEn
        ? `Reminder for ${name} added at ${time}.`
        : `${name} की रिमाइंडर ${time} बजे के लिए जोड़ दी गई है जी।`;
      speak(reply);
      setName('');
      onAdded();
    } finally {
      setAdding(false);
    }
  }

  return (
    <div>
      <h3 className="font-display font-bold text-lg text-[#2B2A33] mb-3">{t('new_medicine')}</h3>
      <form onSubmit={add} className="space-y-3.5">
        <div>
          <label className="input-label flex items-center gap-1.5">
            <Pill size={14} className="text-[#6B6880]" />
            <span>{t('medicine_name_label')}</span>
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder={t('medicine_name_placeholder')}
            className="input"
            required
          />
        </div>
        <div>
          <label className="input-label flex items-center gap-1.5">
            <Clock size={14} className="text-[#6B6880]" />
            <span>{t('time_label')}</span>
          </label>
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            className="input"
          />
        </div>
        <div className="pt-1">
          <BigButton type="submit" fullWidth disabled={adding} variant="sage">
            {adding ? (isEn ? 'Saving...' : language === 'hi-Latn' ? 'Jod rahe hain...' : 'जोड़ रहे हैं...') : t('save_medicine')}
          </BigButton>
        </div>
      </form>
    </div>
  );
}
