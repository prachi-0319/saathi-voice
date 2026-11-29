'use client';
// src/app/(app)/family/page.tsx — Streamlined Family Screen
// Shows ONLY members (avatar, name, role, language) and the invite action
// Clean, light, role-aware: elders see their loving family, kids/admins see management options

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { useTranslation } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { Users, UserPlus, Link2, Copy, Check, Share2, Sparkles, Languages } from 'lucide-react';
import { getLanguageMeta } from '@/lib/i18n/languages';

interface FamilyMember {
  id: string;
  name: string;
  role: string;
  language: string;
  photo_url?: string;
  is_admin?: boolean;
}

const pastelGradients = [
  'from-[#FDBA74] to-[#F472B6]', // Peach
  'from-[#BAE6FD] to-[#38BDF8]', // Sky
  'from-[#86EFAC] to-[#22C55E]', // Mint
  'from-[#C4B5FD] to-[#818CF8]', // Lavender
  'from-[#FDE68A] to-[#F59E0B]', // Amber
  'from-[#FBCFE8] to-[#EC4899]', // Rose
];

function MemberAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' | 'lg' }) {
  const code = (name.charCodeAt(0) || 65) + (name.charCodeAt(1) || 0);
  const grad = pastelGradients[code % pastelGradients.length];
  const initial = name.trim().charAt(0).toUpperCase() || 'M';
  const sizeClass = size === 'lg' ? 'w-14 h-14 text-xl' : size === 'sm' ? 'w-9 h-9 text-xs' : 'w-12 h-12 text-lg';

  return (
    <div className={`${sizeClass} rounded-full bg-gradient-to-tr ${grad} flex items-center justify-center font-bold text-white flex-shrink-0 shadow-sm`}>
      {initial}
    </div>
  );
}

export default function FamilyPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [familyId, setFamilyId] = useState('');
  const [familyName, setFamilyName] = useState('');
  const [members, setMembers] = useState<FamilyMember[]>([]);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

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
      const famRes = await fetch(`/api/family?familyId=${fid}`);
      if (famRes.ok) {
        const data = await famRes.json();
        setFamilyName(data.family?.name || '');
        setMembers(data.members || []);
      }
    } finally {
      setLoading(false);
    }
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

  // Person-specific capabilities (Rule 5)
  // If parent or grandparent: dependent/elder mode -> keep it serene and simple
  // If child or admin: caregiver mode -> show add member and granular invite options
  const isElder = profile.role === 'grandparent' || profile.role === 'parent';
  const isCaregiver = profile.role === 'child' || profile.is_admin || !isElder;

  const getRoleLabel = (roleStr: string) => {
    switch (roleStr) {
      case 'grandparent': return t('role_grandparent');
      case 'parent': return t('role_parent');
      case 'child': return t('role_child');
      default: return t('role_other');
    }
  };

  if (!familyId) {
    return (
      <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={t('family_title')} accent="accent-peach">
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
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={familyName || t('family_title')} accent="accent-peach">
      <div className="space-y-4 pb-12">
        {/* Family Header Banner */}
        <div className="s-surface-peach p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white text-[#EA8A3A] flex items-center justify-center shadow-sm flex-shrink-0">
              <Users size={22} />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-xl text-[#2B2A33] leading-tight">
                {familyName}
              </h2>
              <p className="text-xs text-[#92400E] font-medium">
                {members.length} {members.length === 1 ? 'सदस्य (Member)' : 'सदस्य (Members)'}
              </p>
            </div>
          </div>

          {/* If caregiver/child, allow adding members */}
          {isCaregiver && (
            <Link
              href="/family/add-member"
              className="btn btn-sm btn-peach flex items-center gap-1.5"
            >
              <UserPlus size={16} />
              <span>{t('add_member_btn')}</span>
            </Link>
          )}
        </div>

        {/* Family Members List: ONLY members (avatar, name, role, language) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display font-bold text-base text-[#2B2A33]">
              {t('family_members_section')}
            </h3>
          </div>

          {loading ? (
            <div className="s-card text-center py-6">
              <p className="text-xs font-bold text-[#6B6880]">एक पल... Loading</p>
            </div>
          ) : members.length === 0 ? (
            <div className="s-card text-center py-6">
              <p className="text-xs text-[#6B6880]">कोई सदस्य नहीं मिला</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {members.map(member => {
                const langMeta = getLanguageMeta(member.language);
                const isCurrentProfile = member.id === profile.id;

                return (
                  <div
                    key={member.id}
                    className={`p-3.5 rounded-[22px] transition-all flex items-center justify-between gap-3 ${
                      isCurrentProfile
                        ? 'bg-[#FFF5EC] border border-[#FDBA74]/30 shadow-sm'
                        : 's-card'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <MemberAvatar name={member.name} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-display font-bold text-base text-[#2B2A33] truncate">
                            {member.name}
                          </p>
                          {isCurrentProfile && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EA8A3A] text-white">
                              आप (You)
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6B6880] font-medium mt-0.5 truncate">
                          {getRoleLabel(member.role)}
                        </p>
                      </div>
                    </div>

                    {/* Language Badge */}
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 border border-gray-100 text-[#6B6880] text-xs font-semibold flex-shrink-0 shadow-sm">
                      <Languages size={13} className="text-[#EA8A3A]" />
                      <span>{langMeta.nativeName}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Invite Action Card (Clean and lightweight) */}
        <div className="s-card p-5 mt-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Link2 size={18} className="text-[#EA8A3A]" />
            <h3 className="font-display font-bold text-base text-[#2B2A33]">
              {t('invite_members_section')}
            </h3>
          </div>
          <p className="text-xs text-[#6B6880] mb-3">
            {t('invite_sub')}
          </p>

          {inviteCode ? (
            <div className="p-4 rounded-2xl bg-[#FFF5EC] border border-orange-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] text-[#6B6880] font-bold uppercase tracking-wider">{t('invite_code_label')}</p>
                  <p className="text-2xl font-black text-[#EA8A3A] tracking-widest">{inviteCode}</p>
                </div>
                <button
                  onClick={copyInvite}
                  className="btn btn-sm btn-peach flex items-center gap-1.5"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? t('copied') : t('copy_link')}</span>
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
                    {t('share_whatsapp')}
                  </a>
                </div>
              )}
            </div>
          ) : (
            <BigButton onClick={generateInvite} variant="outline" fullWidth>
              {t('generate_code_btn')}
            </BigButton>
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
