'use client';
// src/app/(app)/family/page.tsx — Streamlined Family Screen with Caregiver Alerts Timeline
// Shows members, invite actions, and Caregiver Alert Escalation Timeline (Tier 1, 2, 3)

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { useTranslation } from '@/contexts/LanguageContext';
import Link from 'next/link';
import {
  Users,
  UserPlus,
  Link2,
  Copy,
  Check,
  Languages,
  BellRing,
  Clock,
  AlertTriangle,
  PhoneCall,
  CheckCircle2,
  MessageSquare,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { getLanguageMeta } from '@/lib/i18n/languages';
import { isElderRole, isCaregiverRole } from '@/lib/rbac';

interface FamilyMember {
  id: string;
  name: string;
  role: string;
  language: string;
  photo_url?: string;
  is_admin?: boolean;
}

interface AlertItem {
  id: string;
  family_id: string;
  profile_id: string;
  tier: 1 | 2 | 3;
  title: string;
  description: string;
  preview_type?: string;
  preview_content?: string;
  created_at: string;
  profile_name?: string;
  profile_role?: string;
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
  const sizeClass = size === 'lg' ? 'w-14 h-14 text-xl' : size === 'sm' ? 'w-8 h-8 text-xs' : 'w-12 h-12 text-lg';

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
  const [alerts, setAlerts] = useState<AlertItem[]>([]);
  const [inviteCode, setInviteCode] = useState('');
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingAlerts, setLoadingAlerts] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
    if (p.family_id) {
      setFamilyId(p.family_id);
      loadFamily(p.family_id);
      loadAlerts(p.family_id);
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

  async function loadAlerts(fid: string) {
    setLoadingAlerts(true);
    try {
      const res = await fetch(`/api/alerts?familyId=${fid}`);
      if (res.ok) {
        const data = await res.json();
        setAlerts(data.alerts || []);
      }
    } finally {
      setLoadingAlerts(false);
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

  const isCaregiver = isCaregiverRole(profile.role, profile.is_admin);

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
          <h2 className="font-display font-bold text-2xl text-[#2B2A33] mb-1">{t('join_family_title')}</h2>
          <p className="text-xs text-[#6B6880] mb-6">
            {t('enter_invite_code')}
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
                {members.length === 1 ? t('member_count_single', { count: members.length }) : t('member_count_multi', { count: members.length })}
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

        {/* ── FEATURE 2: Caregiver Alerts & Escalations Timeline (Members' View) ── */}
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <BellRing size={18} className="text-[#EA8A3A]" />
              <h3 className="font-display font-bold text-base text-[#2B2A33]">
                {t('alerts_section_title')}
              </h3>
            </div>
            <button
              onClick={() => familyId && loadAlerts(familyId)}
              className="p-1 rounded-lg hover:bg-black/[0.04] text-[#6B6880] transition-colors"
              title="Refresh alerts"
              aria-label="Refresh alerts"
            >
              <RefreshCw size={14} className={loadingAlerts ? 'animate-spin' : ''} />
            </button>
          </div>
          <p className="text-xs text-[#6B6880] px-1">
            {t('alerts_section_sub')}
          </p>

          {loadingAlerts ? (
            <div className="s-card text-center py-6">
              <p className="text-xs font-bold text-[#6B6880]">{t('loading')}</p>
            </div>
          ) : alerts.length === 0 ? (
            <div className="s-card text-center py-6 bg-white/70">
              <Sparkles size={20} className="text-[#EA8A3A] mx-auto mb-1" />
              <p className="text-sm font-bold text-[#2B2A33]">{t('alerts_no_alerts')}</p>
              <p className="text-xs text-[#6B6880] mt-0.5">{t('alerts_no_alerts_sub')}</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert) => {
                const isTier1 = alert.tier === 1;
                const isTier2 = alert.tier === 2;
                const isTier3 = alert.tier === 3;

                const colorStyles = isTier1
                  ? {
                      cardBg: 'bg-[#F0FDF4] border-[#BBF7D0]',
                      badgeBg: 'bg-[#DCFCE7] text-[#166534]',
                      badgeText: t('alerts_tier_1'),
                      icon: <CheckCircle2 size={15} className="text-[#16A34A]" />,
                    }
                  : isTier2
                  ? {
                      cardBg: 'bg-[#FFFBEB] border-[#FDE68A]',
                      badgeBg: 'bg-[#FEF3C7] text-[#92400E]',
                      badgeText: t('alerts_tier_2'),
                      icon: <AlertTriangle size={15} className="text-[#D97706]" />,
                    }
                  : {
                      cardBg: 'bg-[#FEF2F2] border-[#FECACA]',
                      badgeBg: 'bg-[#FEE2E2] text-[#991B1B]',
                      badgeText: t('alerts_tier_3'),
                      icon: <PhoneCall size={15} className="text-[#DC2626]" />,
                    };

                return (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-[22px] border ${colorStyles.cardBg} shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2.5 transition-all`}
                  >
                    {/* Header: Tier badge, Who, and Time */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <MemberAvatar name={alert.profile_name || 'Member'} size="sm" />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${colorStyles.badgeBg}`}>
                              {colorStyles.icon}
                              <span>{colorStyles.badgeText}</span>
                            </span>
                            <span className="font-display font-bold text-sm text-[#2B2A33]">
                              {alert.profile_name || 'Member'}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span className="text-xs text-[#6B6880] flex items-center gap-1 flex-shrink-0">
                        <Clock size={12} />
                        <span>
                          {new Date(alert.created_at).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </span>
                    </div>

                    {/* What happened */}
                    <div>
                      <h4 className="font-display font-bold text-sm text-[#2B2A33]">
                        {alert.title}
                      </h4>
                      <p className="text-xs text-[#4A4754] font-medium mt-0.5 leading-relaxed">
                        {alert.description}
                      </p>
                    </div>

                    {/* For Tier 2 and 3: Simulated message preview */}
                    {(isTier2 || isTier3) && alert.preview_content && (
                      <div className="mt-2 p-3 rounded-2xl bg-white/95 border border-black/[0.06] shadow-xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-[#6B6880] flex items-center gap-1">
                            {isTier2 ? (
                              <>
                                <MessageSquare size={13} className="text-[#D97706]" />
                                <span>{t('alerts_preview_whatsapp')}</span>
                              </>
                            ) : (
                              <>
                                <PhoneCall size={13} className="text-[#DC2626]" />
                                <span>{t('alerts_preview_call')}</span>
                              </>
                            )}
                          </span>

                          <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E] border border-amber-200">
                            {t('alerts_simulated_tag')}
                          </span>
                        </div>

                        <p className="text-xs font-mono text-[#374151] bg-[#F9FAFB] p-2.5 rounded-xl leading-relaxed whitespace-pre-wrap break-words">
                          {alert.preview_content}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Family Members List: ONLY members (avatar, name, role, language) */}
        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="font-display font-bold text-base text-[#2B2A33]">
              {t('family_members_section')}
            </h3>
          </div>

          {loading ? (
            <div className="s-card text-center py-6">
              <p className="text-xs font-bold text-[#6B6880]">{t('loading')}</p>
            </div>
          ) : members.length === 0 ? (
            <div className="s-card text-center py-6">
              <p className="text-xs text-[#6B6880]">{t('no_members_found')}</p>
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
                        ? 'bg-[#FFF5EC] shadow-[0_4px_16px_rgba(253,186,116,0.18)]'
                        : 's-card shadow-[0_2px_12px_rgba(0,0,0,0.03)]'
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
                            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-[#EA8A3A] text-white">
                              {t('you_tag')}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#6B6880] font-medium mt-0.5 truncate">
                          {getRoleLabel(member.role)}
                        </p>
                      </div>
                    </div>

                    {/* Language Badge */}
                    <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/90 text-[#6B6880] text-xs font-semibold flex-shrink-0 shadow-xs">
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
            <div className="p-4 rounded-2xl bg-[#FFF5EC] shadow-xs space-y-3">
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
                <div className="pt-2 border-t border-black/[0.04] flex items-center gap-2">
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
  const { t } = useTranslation();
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
        const data = await res.json();
        // Update activeProfile in sessionStorage so caller immediately connects to family
        const stored = sessionStorage.getItem('activeProfile');
        if (stored) {
          const p = JSON.parse(stored);
          p.family_id = data.family?.id;
          sessionStorage.setItem('activeProfile', JSON.stringify(p));
        }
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
        {loading ? t('joining') : t('join_family_btn')}
      </BigButton>
    </form>
  );
}
