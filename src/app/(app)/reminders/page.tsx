'use client';
// src/app/(app)/reminders/page.tsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { useVoice } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import { parseIntent } from '@/lib/intent';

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
  const [profile, setProfile] = useState<any>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [logs, setLogs] = useState<ReminderLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const { state, speak, toggleListening } = useVoice({
    language: profile?.language || 'hi-IN',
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
    const reply = profile?.language === 'hi-IN'
      ? `${medicineName} ले ली। बहुत खूब जी!`
      : `Marked ${medicineName} as taken. Great job!`;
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
          medicineName: intent.medicineName || 'दवाई',
          doseTime: intent.time || '08:00',
        }),
      });
      if (res.ok) {
        const reply = profile.language === 'hi-IN'
          ? `${intent.medicineName || 'दवाई'} की रिमाइंडर ${intent.time} बजे के लिए लगा दी है जी।`
          : `Reminder for ${intent.medicineName || 'medicine'} set for ${intent.time}.`;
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

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title="दवाई Reminders">
      <div className="space-y-4 pb-12">
        {/* Voice control banner */}
        <div className="card-peach flex flex-col items-center py-4 text-center">
          <p className="text-base sm:text-lg font-bold text-saathi-text mb-2">
            🎙️ बोलकर दवाई लगाएं: "बीपी की गोली 8 बजे लगाओ"
          </p>
          <MicButton state={state} onToggle={toggleListening} size="normal" />
        </div>

        {/* Success message banner */}
        {message && (
          <div className="p-3.5 rounded-2xl bg-saathi-successSoft border border-saathi-success/25 text-saathi-success text-base font-bold flex items-center gap-2">
            <span>✅</span>
            <span>{message}</span>
          </div>
        )}

        {/* Section Header with "+" Toggle Button */}
        <div className="flex items-center justify-between pt-1">
          <div>
            <h2 className="text-2xl font-extrabold text-saathi-text">दवाइयाँ</h2>
            <p className="text-sm text-saathi-muted font-medium">Daily Medicine Schedule</p>
          </div>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="min-h-[48px] px-4 py-2 rounded-2xl bg-saathi-primary text-white text-base font-bold flex items-center gap-2 shadow-gentle active:scale-95 transition-all"
            aria-label="Add Reminder"
          >
            <span className="text-xl font-bold">{showAddForm ? '✕' : '+'}</span>
            <span>{showAddForm ? 'बंद करें' : 'नई दवाई'}</span>
          </button>
        </div>

        {/* Add reminder card behind "+" button */}
        {showAddForm && (
          <div className="card p-5 border border-saathi-primary/30 shadow-gentle bg-white animate-in fade-in duration-200">
            <AddReminderForm
              profileId={profile.id}
              onAdded={() => {
                setShowAddForm(false);
                loadReminders(profile.id);
              }}
              speak={speak}
              language={profile.language}
            />
          </div>
        )}

        {/* Medicine list: Large pastel card for each medicine */}
        {loading ? (
          <div className="card text-center py-8">
            <p className="text-lg text-saathi-muted font-bold">एक पल... Loading</p>
          </div>
        ) : reminders.length === 0 ? (
          <div className="card text-center py-10">
            <div className="text-4xl mb-2">💊</div>
            <p className="text-xl font-bold text-saathi-text">कोई रिमाइंडर नहीं है</p>
            <p className="text-base text-saathi-muted mt-1">
              माइक दबाकर बोलें या ऊपर "+" बटन दबाएं
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            {reminders.map(reminder => {
              const log = getLogForReminder(reminder.id);
              const taken = !!log?.taken_at;
              return (
                <div
                  key={reminder.id}
                  className={`
                    p-4 sm:p-5 rounded-3xl transition-all shadow-gentle-card border
                    ${taken
                      ? 'bg-saathi-successSoft/70 border-saathi-success/20'
                      : 'bg-white border-saathi-border/60 hover:shadow-gentle'
                    }
                  `}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-saathi-warm flex items-center justify-center text-2xl flex-shrink-0 shadow-sm">
                        💊
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xl sm:text-2xl font-extrabold text-saathi-text leading-tight truncate">
                          {reminder.medicine_name}
                        </p>
                        <p className="text-base text-saathi-muted font-semibold mt-1 flex items-center gap-1.5">
                          <span>⏰</span>
                          <span>समय: {reminder.dose_time} बजे</span>
                        </p>
                      </div>
                    </div>

                    <div className="pt-1">
                      {taken ? (
                        <div className="flex items-center justify-center gap-2 bg-saathi-successSoft text-saathi-success px-4 py-3 rounded-2xl min-h-[52px] border border-saathi-success/30 font-bold text-lg">
                          <span className="text-xl">✓</span>
                          <span>Taken (ले ली)</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => markTaken(reminder.id, reminder.medicine_name)}
                          className="w-full min-h-[52px] py-3 px-5 rounded-2xl bg-saathi-success hover:bg-emerald-600 text-white font-bold text-lg shadow-gentle active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                        >
                          <span>✓</span>
                          <span>I took it (दवाई ले ली)</span>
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
}: {
  profileId: string;
  onAdded: () => void;
  speak: (t: string) => Promise<void>;
  language: string;
}) {
  const [name, setName] = useState('');
  const [time, setTime] = useState('08:00');
  const [adding, setAdding] = useState(false);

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
      const reply = language === 'hi-IN'
        ? `${name} की रिमाइंडर ${time} बजे के लिए जोड़ दी गई है जी।`
        : `Reminder for ${name} added at ${time}.`;
      speak(reply);
      setName('');
      onAdded();
    } finally {
      setAdding(false);
    }
  }

  return (
    <div>
      <h3 className="text-xl font-bold text-saathi-text mb-3">नई दवाई जोड़ें (Add Medicine)</h3>
      <form onSubmit={add} className="space-y-3.5">
        <div>
          <label className="text-base font-bold text-saathi-text block mb-1">
            💊 दवाई का नाम / Medicine Name
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="जैसे: बीपी की गोली"
            className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[50px]"
            required
          />
        </div>
        <div>
          <label className="text-base font-bold text-saathi-text block mb-1">
            ⏰ समय / Time
          </label>
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[50px]"
          />
        </div>
        <div className="pt-1">
          <BigButton type="submit" fullWidth disabled={adding}>
            {adding ? 'जोड़ रहे हैं...' : '✅ दवाई जोड़ें (Save)'}
          </BigButton>
        </div>
      </form>
    </div>
  );
}
