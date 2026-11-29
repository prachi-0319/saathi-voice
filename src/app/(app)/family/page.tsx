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

const pastelInitialStyles = [
  'bg-[#FFE8DC] text-[#D45E28]', // Peach
  'bg-[#E3F2FD] text-[#2074B4]', // Sky
  'bg-[#E8F5E9] text-[#2E7D32]', // Mint
  'bg-[#F3E5F5] text-[#7B1FA2]', // Lavender
  'bg-[#FFF3E0] text-[#E65100]', // Amber
  'bg-[#FCE4EC] text-[#C2185B]', // Rose
];

function InitialCircle({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const colorIdx = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % pastelInitialStyles.length;
  const colorClass = pastelInitialStyles[colorIdx];
  const initial = name.trim().charAt(0).toUpperCase();
  const sizeClass = size === 'lg' ? 'w-14 h-14 text-2xl' : size === 'sm' ? 'w-10 h-10 text-base' : 'w-12 h-12 text-xl';

  return (
    <div className={`${sizeClass} rounded-2xl flex items-center justify-center font-extrabold flex-shrink-0 shadow-sm ${colorClass}`}>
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
  const [copied, setCopied] = useState(false);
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
  }, [router]);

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
    const reply = profile.language === 'hi-IN' ? 'संदेश भेज दिया गया है जी!' : 'Message sent to family!';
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

  function copyInvite() {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  }

  if (!profile) return null;

  if (!familyId) {
    return (
      <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title="परिवार / Family">
        <div className="card text-center py-8">
          <div className="text-4xl mb-3">👨‍👩‍👧‍👦</div>
          <h2 className="text-2xl font-bold text-saathi-text mb-2">परिवार से जुड़ें</h2>
          <p className="text-base text-saathi-muted mb-6">
            Enter your 6-digit family invite code
          </p>
          <JoinFamilyForm profileId={profile.id} onJoined={() => router.push('/home')} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={familyName || 'Family'}>
      <div className="space-y-4 pb-12">
        {/* Send voice message card */}
        <div className="card-peach flex flex-col items-center py-4 text-center">
          <p className="text-base sm:text-lg font-bold text-saathi-text mb-2">
            🎙️ परिवार को बोलकर संदेश भेजें
          </p>
          <MicButton state={state} onToggle={toggleListening} size="normal" />
        </div>

        {/* Emergency alerts notice */}
        {messages.filter(m => m.type === 'emergency').length > 0 && (
          <div className="p-4 rounded-3xl bg-saathi-dangerSoft border border-saathi-danger/25">
            <h3 className="text-lg font-bold text-saathi-danger mb-2 flex items-center gap-1.5">
              <span>🆘</span>
              <span>Emergency Alerts</span>
            </h3>
            {messages.filter(m => m.type === 'emergency').map(m => (
              <div key={m.id} className="py-2 border-b border-red-200/60 last:border-0 flex items-start gap-2.5">
                <InitialCircle name={m.from_name || 'Family'} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-base text-saathi-danger font-bold">{m.content}</p>
                  <p className="text-xs text-saathi-danger/80 mt-0.5">
                    {new Date(m.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Medicine status (admin / family view) */}
        {reminders.length > 0 && (
          <div className="card p-4 sm:p-5">
            <h3 className="text-xl font-bold text-saathi-text mb-3">आज की दवाइयाँ (Status)</h3>
            <div className="space-y-2.5">
              {reminders.map(r => {
                const log = recentLogs.find(l => l.reminder_id === r.id);
                const isTaken = !!log?.taken_at;
                return (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between p-3 rounded-2xl transition-all ${
                      isTaken ? 'bg-saathi-successSoft/70' : 'bg-saathi-warm/60'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <InitialCircle name={r.profile_name || 'Member'} size="sm" />
                      <div className="min-w-0">
                        <p className="text-base font-bold text-saathi-text truncate">{r.profile_name}</p>
                        <p className="text-xs text-saathi-muted font-medium truncate">{r.medicine_name} • {r.dose_time} बजे</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                        isTaken ? 'bg-saathi-success text-white' : 'bg-saathi-primary text-white'
                      }`}
                    >
                      {isTaken ? 'Taken ✓' : 'Pending'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Family members */}
        <div className="card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xl font-bold text-saathi-text">परिवार के लोग</h3>
            <Link
              href="/family/add-member"
              className="text-saathi-primary text-sm font-bold px-3 py-1.5 rounded-xl bg-saathi-primarySoft hover:bg-saathi-primary/20 transition-colors"
            >
              + Add
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            {members.map(m => (
              <div key={m.id} className="flex items-center gap-2.5 bg-saathi-warm/60 rounded-2xl p-2.5 min-h-[52px]">
                <InitialCircle name={m.name} size="sm" />
                <span className="text-base font-bold text-saathi-text truncate">{m.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Family Invite Card */}
        <div className="card p-4 sm:p-5">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-2xl">🔗</span>
            <h3 className="text-xl font-bold text-saathi-text">Invite Family Members</h3>
          </div>
          <p className="text-sm text-saathi-muted mb-3 font-medium">
            परिवार के सदस्यों को जोड़ने के लिए कोड या लिंक भेजें
          </p>

          {inviteCode ? (
            <div className="p-4 rounded-2xl bg-saathi-warm/80 border border-saathi-warmDark space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-saathi-muted font-bold uppercase tracking-wider">Invite Code</p>
                  <p className="text-2xl font-black text-saathi-primary tracking-widest">{inviteCode}</p>
                </div>
                <button
                  onClick={copyInvite}
                  className="px-3.5 py-2 rounded-xl bg-saathi-primary text-white text-sm font-bold shadow-sm active:scale-95 transition-all"
                >
                  {copied ? 'Copied ✓' : 'Copy Link'}
                </button>
              </div>

              {inviteLink && (
                <div className="pt-2 border-t border-amber-900/10 flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Join our family on Saathi! Open this link: ${inviteLink} or use invite code: ${inviteCode}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold text-center block shadow-sm active:scale-95 transition-all"
                  >
                    💬 Share on WhatsApp
                  </a>
                </div>
              )}
            </div>
          ) : (
            <BigButton onClick={generateInvite} variant="outline" fullWidth>
              ✨ Generate Family Invite Code
            </BigButton>
          )}
        </div>

        {/* Family messages feed */}
        <div className="space-y-3">
          <h3 className="text-xl font-bold text-saathi-text px-1">परिवार के संदेश (Feed)</h3>
          {loading ? (
            <div className="card text-center py-6">
              <p className="text-base text-saathi-muted font-bold">एक पल... Loading</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="card text-center py-6">
              <p className="text-base text-saathi-muted font-medium">कोई संदेश नहीं है • Say hello to family!</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`p-4 rounded-3xl shadow-gentle-card transition-all ${
                    msg.type === 'emergency'
                      ? 'bg-saathi-dangerSoft border border-saathi-danger/30'
                      : 'bg-white border border-saathi-border/60'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <InitialCircle name={msg.from_name || 'Member'} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-base font-bold text-saathi-text truncate">{msg.from_name}</p>
                        <span className="text-xs text-saathi-muted flex-shrink-0">
                          {new Date(msg.created_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-lg text-saathi-text mt-1 leading-snug font-medium">
                        {msg.content}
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
    try {
      const res = await fetch('/api/invites', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: code.toUpperCase(), profileId }),
      });
      if (res.ok) {
        onJoined();
      } else {
        const data = await res.json();
        setError(data.error || 'Invalid code');
      }
    } catch {
      setError('Connection failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={join} className="space-y-3.5 mt-2">
      <input
        type="text"
        value={code}
        onChange={e => setCode(e.target.value.toUpperCase())}
        placeholder="ABC123"
        className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-2xl font-black text-center tracking-widest uppercase bg-saathi-bg/40 min-h-[54px]"
        maxLength={6}
        required
      />
      {error && <p className="text-saathi-danger text-base font-bold">❌ {error}</p>}
      <BigButton type="submit" fullWidth disabled={loading}>
        {loading ? '⏳ Joining...' : '✅ Join Family (जुड़ें)'}
      </BigButton>
    </form>
  );
}
