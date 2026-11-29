'use client';
// src/app/(app)/family/page.tsx — Family dashboard & feed
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { useVoice } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import Link from 'next/link';

interface Message {
  id: string;
  content: string;
  type: string;
  created_at: string;
  from_name: string;
  from_photo?: string;
}

interface FamilyMember {
  id: string;
  name: string;
  role: string;
  language: string;
}

interface Reminder {
  id: string;
  medicine_name: string;
  dose_time: string;
  profile_name: string;
}

// Helper for consistent avatar color and initials
const memberColors = [
  'bg-amber-100 text-amber-800 border-2 border-amber-300',
  'bg-sky-100 text-sky-800 border-2 border-sky-300',
  'bg-emerald-100 text-emerald-800 border-2 border-emerald-300',
  'bg-purple-100 text-purple-800 border-2 border-purple-300',
  'bg-rose-100 text-rose-800 border-2 border-rose-300',
  'bg-indigo-100 text-indigo-800 border-2 border-indigo-300',
];

function InitialCircle({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const colorIdx = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % memberColors.length;
  const colorClass = memberColors[colorIdx];
  const initial = name.trim().charAt(0).toUpperCase();
  const sizeClass = size === 'lg' ? 'w-16 h-16 text-3xl' : size === 'sm' ? 'w-10 h-10 text-xl' : 'w-12 h-12 text-2xl';

  return (
    <div className={`${sizeClass} rounded-full flex items-center justify-center font-bold flex-shrink-0 ${colorClass}`}>
      {initial}
    </div>
  );
}

export default function FamilyPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [familyId, setFamilyId] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [loading, setLoading] = useState(true);

  const { state, speak, toggleListening } = useVoice({
    language: profile?.language || 'hi-IN',
    onTranscript: handleVoiceMessage,
  });

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
    if (p.family_id) {
      setFamilyId(p.family_id);
      loadFamily(p.family_id);
    } else {
      setLoading(false);
    }
  }, []);

  async function loadFamily(fid: string) {
    setLoading(true);
    try {
      const [famRes, msgRes] = await Promise.all([
        fetch(`/api/family?familyId=${fid}`),
        fetch(`/api/messages?familyId=${fid}`),
      ]);
      if (famRes.ok) {
        const data = await famRes.json();
        setFamilyName(data.family?.name || '');
        setMembers(data.members || []);
        setReminders(data.reminders || []);
        setRecentLogs(data.recentLogs || []);
      }
      if (msgRes.ok) {
        const data = await msgRes.json();
        setMessages(data.messages || []);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleVoiceMessage(text: string) {
    if (!profile || !familyId) return;
    // Send as a family message
    await fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fromProfileId: profile.id,
        toFamilyId: familyId,
        content: text,
        type: 'voice',
      }),
    });
    const reply = profile.language === 'hi-IN' ? 'संदेश भेज दिया गया है जी!' : 'Message sent!';
    speak(reply);
    loadFamily(familyId);
  }

  async function generateInvite() {
    const res = await fetch('/api/invites', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ familyId }),
    });
    if (res.ok) {
      const data = await res.json();
      setInviteCode(data.code);
      setInviteLink(data.link);
    }
  }

  if (!profile) return null;

  if (!familyId) {
    return (
      <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title="परिवार / Family">
        <div className="card text-center py-10">
          <p className="text-2xl text-saathi-muted mb-4">आप किसी परिवार से जुड़े नहीं हैं</p>
          <p className="text-xl text-saathi-muted mb-6">Join a family using an invite code</p>
          <JoinFamilyForm profileId={profile.id} onJoined={() => router.push('/home')} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={familyName || 'Family'}>
      <div className="space-y-6">

        {/* Send voice message */}
        <div className="card bg-saathi-warm flex flex-col items-center py-6">
          <p className="text-2xl font-medium text-saathi-muted mb-3 text-center">
            परिवार को संदेश भेजें
          </p>
          <MicButton state={state} onToggle={toggleListening} size="normal" />
        </div>

        {/* Emergency alerts */}
        {messages.filter(m => m.type === 'emergency').length > 0 && (
          <div className="card bg-red-50 border-red-400 border-2">
            <h3 className="text-2xl font-bold text-red-700 mb-3">Emergency Alerts</h3>
            {messages.filter(m => m.type === 'emergency').map(m => (
              <div key={m.id} className="py-3 border-b border-red-200 last:border-0 flex items-start gap-3">
                <InitialCircle name={m.from_name || 'Family'} size="md" />
                <div className="flex-1">
                  <p className="text-xl text-red-700 font-semibold">{m.content}</p>
                  <p className="text-base text-red-500 mt-1">{new Date(m.created_at).toLocaleString('en-IN')}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Medicine status (admin view) */}
        {profile.is_admin && reminders.length > 0 && (
          <div className="card">
            <h3 className="text-2xl font-bold text-saathi-text mb-4">आज की दवाइयाँ</h3>
            <div className="space-y-3">
              {reminders.map(r => {
                const log = recentLogs.find(l => l.reminder_id === r.id);
                const isTaken = !!log?.taken_at;
                return (
                  <div key={r.id} className={`flex items-center justify-between p-4 rounded-2xl ${isTaken ? 'bg-green-50 border border-green-200' : 'bg-orange-50 border border-orange-200'}`}>
                    <div className="flex items-center gap-3">
                      <InitialCircle name={r.profile_name || 'Member'} size="sm" />
                      <div>
                        <p className="text-xl font-bold text-saathi-text">{r.profile_name}</p>
                        <p className="text-lg text-saathi-muted">{r.medicine_name} • {r.dose_time}</p>
                      </div>
                    </div>
                    <span className={`text-xl font-bold px-3 py-1 rounded-full ${isTaken ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'}`}>
                      {isTaken ? 'Taken ✓' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Family members (initials in colored circles, no random emoji faces) */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-2xl font-bold text-saathi-text">परिवार के लोग</h3>
            {profile.is_admin && (
              <Link href="/family/add-member" className="text-saathi-primary text-xl font-bold px-3 py-1 rounded-xl bg-saathi-warm">
                + Add
              </Link>
            )}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {members.map(m => (
              <div key={m.id} className="flex items-center gap-3 bg-saathi-warm rounded-2xl px-4 py-3 min-h-[64px]">
                <InitialCircle name={m.name} size="sm" />
                <span className="text-xl font-bold text-saathi-text truncate">{m.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Invite */}
        {profile.is_admin && (
          <div className="card">
            <h3 className="text-2xl font-bold mb-3">Invite Link</h3>
            {inviteCode ? (
              <div className="bg-saathi-warm rounded-2xl p-4">
                <p className="text-xl font-bold text-saathi-primary">Code: {inviteCode}</p>
                <p className="text-lg text-saathi-muted mt-1 break-all">{inviteLink}</p>
                <p className="text-base text-saathi-muted mt-2">Expires in 72 hours</p>
              </div>
            ) : (
              <BigButton onClick={generateInvite} variant="outline" fullWidth>
                Invite Code Generate करें
              </BigButton>
            )}
          </div>
        )}

        {/* Family feed (initials in colored circles, no random emojis) */}
        <div>
          <h3 className="text-2xl font-bold text-saathi-text mb-4">परिवार के Messages</h3>
          {loading ? (
            <div className="card text-center py-6"><p className="text-xl text-saathi-muted">Loading...</p></div>
          ) : messages.length === 0 ? (
            <div className="card text-center py-6"><p className="text-xl text-saathi-muted">कोई संदेश नहीं है</p></div>
          ) : (
            <div className="space-y-4">
              {messages.map(msg => (
                <div key={msg.id} className={`card ${msg.type === 'emergency' ? 'bg-red-50 border-red-300 border-2' : 'bg-white'}`}>
                  <div className="flex items-start gap-4">
                    <InitialCircle name={msg.from_name || 'Member'} size="md" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xl font-bold text-saathi-text">{msg.from_name}</p>
                        {msg.type === 'emergency' && (
                          <span className="bg-red-100 text-red-800 text-base font-bold px-2 py-0.5 rounded-full">
                            Emergency
                          </span>
                        )}
                      </div>
                      <p className="text-2xl text-saathi-text mt-1 leading-relaxed">{msg.content}</p>
                      <p className="text-base text-saathi-muted mt-2">
                        {new Date(msg.created_at).toLocaleString('en-IN', {
                          hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short'
                        })}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function JoinFamilyForm({ profileId, onJoined }: { profileId: string; onJoined: () => void }) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/invites', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: code.toUpperCase(), profileId }),
    });
    setLoading(false);
    if (res.ok) {
      onJoined();
    } else {
      const data = await res.json();
      setError(data.error || 'Invalid code');
    }
  }

  return (
    <form onSubmit={join} className="space-y-4 mt-4">
      <input
        type="text"
        value={code}
        onChange={e => setCode(e.target.value.toUpperCase())}
        placeholder="Invite Code (जैसे: ABC123)"
        className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl text-center tracking-widest uppercase"
        maxLength={6}
        required
      />
      {error && <p className="text-red-600 text-xl">❌ {error}</p>}
      <BigButton fullWidth disabled={loading}>
        {loading ? 'Joining...' : '✅ Family Join करें'}
      </BigButton>
    </form>
  );
}
