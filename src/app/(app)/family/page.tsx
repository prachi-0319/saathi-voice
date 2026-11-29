'use client';
// src/app/(app)/family/page.tsx — Family dashboard & feed
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { useVoice } from '@/components/voice/useVoice';
import { MicButton } from '@/components/voice/MicButton';
import Link from 'next/link';
import { Users, UserPlus, Mic, AlertCircle, Copy, Check, Share2, Link2, MessageSquare, Clock } from 'lucide-react';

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

const pastelGradients = [
  'from-[#FDBA74] to-[#F472B6]', // Peach
  'from-[#BAE6FD] to-[#38BDF8]', // Sky
  'from-[#86EFAC] to-[#22C55E]', // Mint
  'from-[#C4B5FD] to-[#818CF8]', // Lavender
  'from-[#FDE68A] to-[#F59E0B]', // Amber
  'from-[#FBCFE8] to-[#EC4899]', // Rose
];

function InitialCircle({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const code = (name.charCodeAt(0) || 65) + (name.charCodeAt(1) || 0);
  const grad = pastelGradients[code % pastelGradients.length];
  const initial = name.trim().charAt(0).toUpperCase() || 'M';
  const sizeClass = size === 'lg' ? 'w-12 h-12 text-lg' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-10 h-10 text-sm';

  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-tr ${grad} flex items-center justify-center font-bold text-white flex-shrink-0 shadow-sm`}>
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
      <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title="परिवार / Family" accent="accent-peach">
        <div className="s-card text-center py-8">
          <div className="w-14 h-14 rounded-full bg-[#FFF5EC] text-[#EA8A3A] flex items-center justify-center mx-auto mb-3 shadow-sm">
            <Users size={28} />
          </div>
          <h2 className="font-display font-bold text-2xl text-[#2B2A33] mb-1">परिवार से जुड़ें</h2>
          <p className="text-xs text-[#6B6880] mb-6">
            Enter your 6-digit family invite code
          </p>
          <JoinFamilyForm profileId={profile.id} onJoined={() => router.push('/home')} />
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={familyName || 'Family'} accent="accent-peach">
      <div className="space-y-4 pb-12">
        {/* Send voice message card */}
        <div className="s-surface-peach flex items-center justify-between p-3.5 rounded-2xl">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-white text-[#EA8A3A] flex items-center justify-center shadow-sm">
              <Mic size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-[#92400E] leading-tight">
                परिवार को संदेश भेजें
              </p>
              <p className="text-[11px] text-[#92400E]/70">
                बोलकर संदेश भेजें
              </p>
            </div>
          </div>
          <MicButton state={state} onToggle={toggleListening} size="normal" />
        </div>

        {/* Emergency alerts notice */}
        {messages.filter(m => m.type === 'emergency').length > 0 && (
          <div className="p-4 rounded-3xl bg-[#FFF1F2] border border-red-200 shadow-sm">
            <h3 className="text-sm font-bold text-[#DC2626] mb-2 flex items-center gap-1.5">
              <AlertCircle size={18} />
              <span>Emergency Alerts</span>
            </h3>
            {messages.filter(m => m.type === 'emergency').map(m => (
              <div key={m.id} className="py-2 border-b border-red-200/60 last:border-0 flex items-start gap-2.5">
                <InitialCircle name={m.from_name || 'Family'} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-[#991B1B]">{m.content}</p>
                  <p className="text-[11px] text-[#DC2626]/80 mt-0.5">
                    {new Date(m.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Medicine status (family view) */}
        {reminders.length > 0 && (
          <div className="s-card p-4">
            <h3 className="font-display font-bold text-base text-[#2B2A33] mb-3">
              दवाइयाँ (Family Status)
            </h3>
            <div className="space-y-2">
              {reminders.map(r => {
                const log = recentLogs.find(l => l.reminder_id === r.id);
                const isTaken = !!log?.taken_at;
                return (
                  <div
                    key={r.id}
                    className={`flex items-center justify-between p-2.5 rounded-2xl transition-all ${
                      isTaken ? 'bg-[#F0FDF4]' : 'bg-[#FFFBEB]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <InitialCircle name={r.profile_name || 'Member'} size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#2B2A33] truncate">{r.profile_name}</p>
                        <p className="text-xs text-[#6B6880] truncate">{r.medicine_name} • {r.dose_time} बजे</p>
                      </div>
                    </div>
                    <span
                      className={`text-xs font-bold px-2.5 py-1 rounded-full flex-shrink-0 ${
                        isTaken ? 'bg-[#16A34A] text-white' : 'bg-[#EA8A3A] text-white'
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

        {/* Family members list */}
        <div className="s-card p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display font-bold text-base text-[#2B2A33]">परिवार के लोग</h3>
            <Link
              href="/family/add-member"
              className="text-[#EA8A3A] text-xs font-bold px-3 py-1.5 rounded-full bg-[#FFF5EC] hover:bg-[#FED7AA]/50 transition-colors flex items-center gap-1"
            >
              <UserPlus size={14} />
              <span>Add</span>
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {members.map(m => (
              <div key={m.id} className="flex items-center gap-2.5 bg-white/60 rounded-2xl p-2.5 shadow-sm min-h-[48px]">
                <InitialCircle name={m.name} size="sm" />
                <span className="text-sm font-bold text-[#2B2A33] truncate">{m.name}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Family Invite Card */}
        <div className="s-card p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Link2 size={18} className="text-[#EA8A3A]" />
            <h3 className="font-display font-bold text-base text-[#2B2A33]">Invite Family Members</h3>
          </div>
          <p className="text-xs text-[#6B6880] mb-3">
            परिवार के सदस्यों को जोड़ने के लिए कोड या लिंक भेजें
          </p>

          {inviteCode ? (
            <div className="p-3.5 rounded-2xl bg-[#FFF5EC] border border-orange-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-[#6B6880] font-bold uppercase tracking-wider">Invite Code</p>
                  <p className="text-2xl font-black text-[#EA8A3A] tracking-widest">{inviteCode}</p>
                </div>
                <button
                  onClick={copyInvite}
                  className="btn btn-sm btn-peach flex items-center gap-1.5"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? 'Copied ✓' : 'Copy Link'}</span>
                </button>
              </div>

              {inviteLink && (
                <div className="pt-2 border-t border-orange-200/50 flex items-center gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Join our family on Saathi! Open this link: ${inviteLink} or use invite code: ${inviteCode}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-3 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold text-center block shadow-sm transition-all"
                  >
                    Share on WhatsApp
                  </a>
                </div>
              )}
            </div>
          ) : (
            <BigButton onClick={generateInvite} variant="outline" fullWidth>
              Generate Family Invite Code
            </BigButton>
          )}
        </div>

        {/* Family messages feed */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 px-1">
            <MessageSquare size={16} className="text-[#6B6880]" />
            <h3 className="font-display font-bold text-base text-[#2B2A33]">
              परिवार के संदेश (Feed)
            </h3>
          </div>

          {loading ? (
            <div className="s-card text-center py-6">
              <p className="text-xs font-bold text-[#6B6880]">एक पल... Loading</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="s-card text-center py-6">
              <p className="text-xs text-[#6B6880]">कोई संदेश नहीं है • Say hello to family!</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map(msg => (
                <div
                  key={msg.id}
                  className={`p-3.5 rounded-3xl transition-all ${
                    msg.type === 'emergency'
                      ? 'bg-[#FFF1F2] border border-red-200'
                      : 's-card'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <InitialCircle name={msg.from_name || 'Member'} size="sm" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-sm font-bold text-[#2B2A33] truncate">{msg.from_name}</p>
                        <span className="text-[10px] text-[#6B6880] flex-shrink-0">
                          {new Date(msg.created_at).toLocaleTimeString('en-IN', {
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </span>
                      </div>
                      <p className="text-base text-[#2B2A33] mt-0.5 leading-snug">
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
        className="input text-center text-2xl font-black tracking-widest uppercase min-h-[54px]"
        maxLength={6}
        required
      />
      {error && <p className="text-xs font-bold text-[#DC2626]">❌ {error}</p>}
      <BigButton type="submit" fullWidth disabled={loading}>
        {loading ? 'Joining...' : 'Join Family (जुड़ें)'}
      </BigButton>
    </form>
  );
}
