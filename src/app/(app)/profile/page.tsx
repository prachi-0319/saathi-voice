'use client';
// src/app/(app)/profile/page.tsx — Profile & Integrated Settings
// Shows name, avatar, language picker, text size, contrast, and family role
// Person-specific capabilities (Rule 5): Elders get calm simplicity, Kids/Caregivers get granular family controls

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useTranslation } from '@/contexts/LanguageContext';
import { useAppearance, FontScale, FONT_SCALE_LABELS } from '@/contexts/AppearanceContext';
import { User, Languages, Users, Type, Eye, Check, LogOut, ArrowRight, UserPlus, Link2, Shield, Sun, Clock } from 'lucide-react';
import Link from 'next/link';

interface Profile {
  id: string;
  name: string;
  role: string;
  language: string;
  family_id?: string;
  is_admin: boolean;
  checkin_time?: string;
}

const pastelGradients = [
  'from-[#FDBA74] to-[#F472B6]', // Peach
  'from-[#BAE6FD] to-[#38BDF8]', // Sky
  'from-[#86EFAC] to-[#22C55E]', // Mint
  'from-[#C4B5FD] to-[#818CF8]', // Lavender
  'from-[#FDE68A] to-[#F59E0B]', // Amber
  'from-[#FBCFE8] to-[#EC4899]', // Rose
];

export default function ProfilePage() {
  const router = useRouter();
  const { t, language, setLanguage, supportedLanguages } = useTranslation();
  const { fontScale, setFontScale, highContrast, toggleHighContrast } = useAppearance();
  const isEn = language?.startsWith('en');

  const [profile, setProfile] = useState<Profile | null>(null);
  const [user, setUser] = useState<any>(null);
  const [familyName, setFamilyName] = useState('');
  const [updatingLang, setUpdatingLang] = useState(false);
  const [checkinTime, setCheckinTime] = useState('08:00');
  const [savingTime, setSavingTime] = useState(false);
  const [timeSaved, setTimeSaved] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
    setCheckinTime(p.checkin_time || '08:00');

    async function fetchMe() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          setUser(data.user);
          if (data.families?.length > 0) {
            setFamilyName(data.families[0].name);
          }
        }
      } catch {}
    }
    fetchMe();
  }, [router]);

  async function handleLanguageChange(newLang: string) {
    setUpdatingLang(true);
    await setLanguage(newLang);
    if (profile) {
      setProfile({ ...profile, language: newLang });
    }
    setUpdatingLang(false);
  }

  async function handleCheckinTimeChange(newTime: string) {
    setCheckinTime(newTime);
    if (!profile) return;
    setSavingTime(true);
    try {
      const res = await fetch(`/api/profiles/${profile.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ checkinTime: newTime }),
      });
      if (res.ok) {
        const updated = { ...profile, checkin_time: newTime };
        setProfile(updated);
        sessionStorage.setItem('activeProfile', JSON.stringify(updated));
        setTimeSaved(true);
        setTimeout(() => setTimeSaved(false), 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingTime(false);
    }
  }

  async function logout() {
    await fetch('/api/auth/me', { method: 'DELETE' });
    sessionStorage.clear();
    router.push('/');
  }

  if (!profile) return null;

  const initial = (profile.name.trim().charAt(0) || 'U').toUpperCase();
  const charCode = (profile.name.charCodeAt(0) || 65) + (profile.name.charCodeAt(1) || 0);
  const avatarGrad = pastelGradients[charCode % pastelGradients.length];

  // Role categorization (Rule 5)
  const isElder = profile.role === 'grandparent' || profile.role === 'parent';
  const isCaregiver = profile.role === 'child' || profile.is_admin || !isElder;

  const getRoleDisplay = (r: string) => {
    switch (r) {
      case 'grandparent': return t('role_grandparent');
      case 'parent': return t('role_parent');
      case 'child': return t('role_child');
      default: return t('role_other');
    }
  };

  const scaleOptions: { scale: FontScale; label: string; desc: string }[] = [
    { scale: 'normal', label: t('size_normal'), desc: t('size_normal_desc') },
    { scale: 'large',  label: t('size_large'),  desc: t('size_large_desc') },
    { scale: 'xl',     label: t('size_xl'),     desc: t('size_xl_desc') },
  ];

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/talk')} title={t('profile_title')} accent="accent-butter">
      <div className="space-y-4 pb-12">
        {/* Profile Card Header */}
        <div className="s-card p-6 text-center">
          <div className={`w-20 h-20 rounded-full bg-gradient-to-tr ${avatarGrad} text-white text-3xl font-extrabold flex items-center justify-center mx-auto mb-3 shadow-[0_6px_20px_rgba(0,0,0,0.1)]`}>
            {initial}
          </div>
          <h2 className="font-display font-extrabold text-2xl text-[#2B2A33]">
            {profile.name}{isEn ? '' : (' ' + t('honorific_suffix'))}
          </h2>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <span className="text-xs font-bold text-[#92400E] bg-[#FFFBEB] px-3 py-0.5 rounded-full">
              {getRoleDisplay(profile.role)}
            </span>
            {familyName && (
              <span className="text-xs font-medium text-[#6B6880]">
                • {familyName}
              </span>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-amber-100/60 flex items-center justify-center">
            <button
              onClick={() => router.push('/home')}
              className="text-xs font-bold text-[#7C3AED] px-4 py-2 rounded-full bg-purple-50 hover:bg-purple-100 transition-colors flex items-center gap-1.5 active:scale-95"
            >
              <Users size={14} />
              <span>{t('switch_profile')}</span>
              <ArrowRight size={13} />
            </button>
          </div>
        </div>

        {/* 1. Language Picker (Per-profile voice & UI language) */}
        <div className="s-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-purple-50 text-[#7C3AED] flex items-center justify-center">
              <Languages size={18} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#2B2A33]">
                {t('language_setting')}
              </h3>
              <p className="text-xs text-[#6B6880]">
                {t('language_setting_sub')}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            {supportedLanguages.map(l => {
              const isSelected = language === l.code;
              return (
                <button
                  key={l.code}
                  onClick={() => handleLanguageChange(l.code)}
                  disabled={updatingLang}
                  className={`
                    p-2.5 rounded-2xl flex items-center justify-between text-left transition-all min-h-[48px]
                    ${isSelected
                      ? 'bg-[#7C3AED] text-white shadow-sm font-bold ring-2 ring-purple-300'
                      : 'bg-white/80 hover:bg-white text-[#2B2A33]'
                    }
                  `}
                >
                  <div className="min-w-0 pr-1">
                    <p className="text-sm font-bold truncate leading-tight">{l.nativeName}</p>
                    <p className={`text-xs truncate mt-0.5 ${isSelected ? 'text-purple-100' : 'text-[#6B6880]'}`}>
                      {l.name}
                    </p>
                  </div>
                  {isSelected && <Check size={16} strokeWidth={3} className="flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Morning Check-in Time Configuration (Elders Only) */}
        {isElder && (
          <div className="s-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-50 text-[#D97706] flex items-center justify-center">
                <Sun size={18} />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-[#2B2A33]">
                  {t('checkin_time_label')}
                </h3>
                <p className="text-xs text-[#6B6880]">
                  {t('checkin_time_desc')}
                </p>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock size={18} className="text-[#D97706]" />
                <input
                  type="time"
                  value={checkinTime}
                  onChange={(e) => handleCheckinTimeChange(e.target.value)}
                  className="input text-lg font-bold min-h-[48px] max-w-[160px] text-center bg-white/90"
                />
              </div>
              {timeSaved && (
                <span className="text-xs font-bold text-[#16A34A] bg-[#DCFCE7] px-3 py-1.5 rounded-full flex items-center gap-1 shadow-xs">
                  <Check size={14} />
                  <span>Saved</span>
                </span>
              )}
              {savingTime && (
                <span className="text-xs font-bold text-[#6B6880]">{t('loading')}</span>
              )}
            </div>
          </div>
        )}

        {/* 3. Text Size Setting */}
        <div className="s-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-sky-50 text-[#0284C7] flex items-center justify-center">
              <Type size={18} />
            </div>
            <div>
              <h3 className="font-display font-bold text-base text-[#2B2A33]">
                {t('text_size_title')}
              </h3>
              <p className="text-xs text-[#6B6880]">
                {t('text_size_sub')}
              </p>
            </div>
          </div>

          <div className="space-y-1.5 pt-1">
            {scaleOptions.map(opt => (
              <button
                key={opt.scale}
                onClick={() => setFontScale(opt.scale)}
                className={`
                  w-full p-3 rounded-2xl flex items-center justify-between text-left transition-all min-h-[50px]
                  ${fontScale === opt.scale
                    ? 'bg-[#E0F2FE] text-[#0369A1] font-bold shadow-sm ring-2 ring-[#38BDF8]'
                    : 'bg-white/80 hover:bg-white text-[#2B2A33]'
                  }
                `}
              >
                <div>
                  <p className="text-sm font-bold leading-tight">{opt.label}</p>
                  <p className="text-xs text-[#6B6880] mt-0.5">{opt.desc}</p>
                </div>
                {fontScale === opt.scale && (
                  <span className="w-5 h-5 rounded-full bg-[#0284C7] text-white flex items-center justify-center">
                    <Check size={13} strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* 3. High Contrast Mode Toggle */}
        <div className="s-card p-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-purple-50 text-[#7C3AED] flex items-center justify-center">
              <Eye size={18} />
            </div>
            <div>
              <h4 className="font-display font-bold text-sm text-[#2B2A33]">
                {t('contrast_title')}
              </h4>
              <p className="text-xs text-[#6B6880]">
                {t('contrast_sub')}
              </p>
            </div>
          </div>

          <button
            onClick={toggleHighContrast}
            role="switch"
            aria-checked={highContrast}
            className={`
              w-12 h-7 rounded-full transition-colors relative flex items-center p-1
              ${highContrast ? 'bg-[#7C3AED]' : 'bg-gray-200'}
            `}
          >
            <span
              className={`
                w-5 h-5 rounded-full bg-white shadow-md transform transition-transform
                ${highContrast ? 'translate-x-5' : 'translate-x-0'}
              `}
            />
          </button>
        </div>

        {/* 4. Caregiver Controls (Only for Kid / Admin profiles - Rule 5) */}
        {isCaregiver && (
          <div className="s-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-amber-50 text-[#D97706] flex items-center justify-center">
                <Shield size={18} />
              </div>
              <h3 className="font-display font-bold text-base text-[#2B2A33]">
                {t('caregiver_controls')}
              </h3>
            </div>

            <div className="space-y-2 pt-1">
              <Link
                href="/family/add-member"
                className="w-full p-3 rounded-2xl bg-white hover:bg-orange-50 text-[#2B2A33] font-bold text-sm flex items-center justify-between shadow-sm transition-all"
              >
                <span className="flex items-center gap-2">
                  <UserPlus size={16} className="text-[#EA8A3A]" />
                  <span>{t('add_member_btn')}</span>
                </span>
                <span className="text-xs text-[#EA8A3A]">→</span>
              </Link>

              <Link
                href="/family"
                className="w-full p-3 rounded-2xl bg-white hover:bg-orange-50 text-[#2B2A33] font-bold text-sm flex items-center justify-between shadow-sm transition-all"
              >
                <span className="flex items-center gap-2">
                  <Link2 size={16} className="text-[#EA8A3A]" />
                  <span>{t('invite_members_section')}</span>
                </span>
                <span className="text-xs text-[#EA8A3A]">→</span>
              </Link>

              {user && (
                <div className="p-3 rounded-xl bg-gray-50/70 text-xs text-[#6B6880] flex items-center justify-between">
                  <span>{t('email_label')}</span>
                  <span className="font-semibold text-[#2B2A33]">{user.email}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Log Out button */}
        <div className="pt-2">
          <button
            onClick={logout}
            className="w-full btn btn-ghost text-red-600 hover:text-red-700 hover:bg-red-50 justify-center flex items-center gap-2"
          >
            <LogOut size={16} />
            <span>{t('logout')}</span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
