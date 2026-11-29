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
  }, []);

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
      <div className="space-y-6 pb-8">
        {/* Voice control banner */}
        <div className="card bg-saathi-warm flex flex-col items-center py-5">
          <p className="text-2xl font-medium text-saathi-muted mb-3 text-center">
            माइक दबाकर बोलें: "बीपी की गोली 8 बजे लगाओ"
          </p>
          <MicButton state={state} onToggle={toggleListening} size="normal" />
        </div>

        {/* Success message banner */}
        {message && (
          <div className="card bg-green-50 border-green-300">
            <p className="text-green-800 text-2xl font-semibold">✅ {message}</p>
          </div>
        )}

        {/* Header + Add reminder "+" button */}
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold text-saathi-text">दवाइयाँ</h2>
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="btn-primary min-h-[64px] px-6 text-2xl font-bold flex items-center gap-2"
            aria-label="Add Reminder"
          >
            <span className="text-3xl font-bold">{showAddForm ? '✕' : '+'}</span>
            <span>{showAddForm ? 'बंद करें' : 'नई दवाई'}</span>
          </button>
        </div>

        {/* Add reminder modal / form behind "+" button */}
        {showAddForm && (
          <div className="card border-2 border-saathi-primary shadow-lg bg-white animate-in fade-in duration-200">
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

        {/* Medicine list: Large card for each medicine */}
        {loading ? (
          <div className="card text-center py-8">
            <p className="text-2xl text-saathi-muted">Loading...</p>
          </div>
        ) : reminders.length === 0 ? (
          <div className="card text-center py-10">
            <p className="text-2xl text-saathi-muted">कोई रिमाइंडर नहीं है</p>
            <p className="text-xl text-saathi-muted mt-2">माइक दबाकर बोलें या ऊपर "+" बटन दबाएं</p>
          </div>
        ) : (
          <div className="space-y-5">
            {reminders.map(reminder => {
              const log = getLogForReminder(reminder.id);
              const taken = !!log?.taken_at;
              return (
                <div
                  key={reminder.id}
                  className={`card p-6 border-2 transition-all shadow-sm ${
                    taken
                      ? 'bg-green-50/70 border-green-300'
                      : 'bg-white border-saathi-border'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-[26px] font-bold text-saathi-text leading-tight">
                        💊 {reminder.medicine_name}
                      </p>
                      <p className="text-[22px] font-medium text-saathi-muted mt-2">
                        समय: {reminder.dose_time} बजे
                      </p>
                    </div>

                    <div className="pt-2 sm:pt-0">
                      {taken ? (
                        <div className="flex items-center gap-3 bg-green-100 text-green-800 px-6 py-3 rounded-2xl min-h-[64px] border border-green-300">
                          <span className="text-3xl font-extrabold text-green-700">✓</span>
                          <span className="text-[24px] font-bold">Taken</span>
                        </div>
                      ) : (
                        <BigButton
                          onClick={() => markTaken(reminder.id, reminder.medicine_name)}
                          variant="success"
                          className="w-full sm:w-auto min-h-[64px] px-8 text-[22px] font-bold"
                        >
                          I took it
                        </BigButton>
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
    if (!name) return;
    setAdding(true);
    await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ profileId, medicineName: name, doseTime: time }),
    });
    const reply = language === 'hi-IN'
      ? `${name} की रिमाइंडर ${time} बजे के लिए जोड़ दी गई है जी।`
      : `Reminder for ${name} added at ${time}.`;
    speak(reply);
    setName('');
    setAdding(false);
    onAdded();
  }

  return (
    <div>
      <h3 className="text-2xl font-bold text-saathi-text mb-4">नई दवाई जोड़ें</h3>
      <form onSubmit={add} className="space-y-4">
        <div>
          <label className="text-[22px] font-medium block mb-2">दवाई का नाम / Medicine Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="जैसे: बीपी की गोली"
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-[22px] focus:border-saathi-primary outline-none"
            required
          />
        </div>
        <div>
          <label className="text-[22px] font-medium block mb-2">समय / Time</label>
          <input
            type="time"
            value={time}
            onChange={e => setTime(e.target.value)}
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-[22px] focus:border-saathi-primary outline-none min-h-[64px]"
          />
        </div>
        <BigButton fullWidth disabled={adding} className="min-h-[64px] text-[22px]">
          {adding ? 'जोड़ रहे हैं...' : 'दवाई जोड़ें'}
        </BigButton>
      </form>
    </div>
  );
}
