'use client';
// src/app/(app)/home/page.tsx — "Who is talking?" profile selector
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileCard } from '@/components/ui/ProfileCard';
import { useTranslation } from '@/contexts/LanguageContext';
import Link from 'next/link';
import { UserPlus, LogOut, Settings, HelpCircle, Loader2 } from 'lucide-react';

interface Profile {
  id: string;
  name: string;
  role: string;
  language: string;
  photo_url?: string;
  family_id?: string;
  is_admin: boolean;
}

export default function HomePage() {
  const router = useRouter();
  const { t, setLanguage } = useTranslation();
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [familyProfiles, setFamilyProfiles] = useState<Profile[]>([]);
  const [familyName, setFamilyName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) { router.push('/login'); return; }
        const data = await res.json();
        setProfiles(data.profiles || []);

        if (data.families?.length > 0) {
          const family = data.families[0];
          setFamilyName(family.name);
          const famRes = await fetch(`/api/family?familyId=${family.id}`);
          if (famRes.ok) {
            const famData = await famRes.json();
            setFamilyProfiles(famData.members || []);
          }
        }
      } catch {
        router.push('/login');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [router]);

  async function selectProfile(profile: Profile) {
    sessionStorage.setItem('activeProfile', JSON.stringify(profile));
    if (profile.language) {
      await setLanguage(profile.language);
    }
    router.push('/talk');
  }

  async function logout() {
    await fetch('/api/auth/me', { method: 'DELETE' });
    router.push('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen relative flex items-center justify-center p-4" style={{ background: 'var(--c-canvas)' }}>
        <div className="ambient-bg" aria-hidden />
        <div className="relative z-10 text-center">
          <Loader2 size={36} className="text-[#7C3AED] animate-spin mx-auto mb-3" />
          <p className="text-base font-bold text-[#6B6880]">{t('loading')}</p>
        </div>
      </div>
    );
  }

  // Deduplicate profiles
  const allProfiles = [...familyProfiles];
  profiles.forEach(p => {
    if (!allProfiles.find(fp => fp.id === p.id)) allProfiles.push(p);
  });

  return (
    <div
      className="min-h-screen relative flex flex-col justify-between px-4 py-6 overflow-x-hidden"
      style={{ background: 'var(--c-canvas)', maxWidth: 480, margin: '0 auto' }}
    >
      <div className="ambient-bg" aria-hidden />

      <div className="relative z-10 w-full">
        {/* Top bar with Settings & FAQ shortcuts */}
        <div className="flex items-center justify-between mb-4 px-1">
          <Link
            href="/faq"
            className="flex items-center gap-1.5 text-xs font-bold text-[#6B6880] hover:text-[#2B2A33] p-2 rounded-full hover:bg-white/60 transition-all"
            aria-label="FAQ"
          >
            <HelpCircle size={16} />
            <span>{t('faq_btn_label')}</span>
          </Link>

          <Link
            href="/settings"
            className="flex items-center gap-1.5 text-xs font-bold text-[#6B6880] hover:text-[#2B2A33] p-2 rounded-full hover:bg-white/60 transition-all"
            aria-label="Settings"
          >
            <Settings size={16} />
            <span>{t('settings_btn_label')}</span>
          </Link>
        </div>

        {/* Heading */}
        <div className="text-center pt-1 mb-7">
          <h1 className="font-display font-extrabold text-3xl text-[#2B2A33] leading-tight">
            {t('namaste')}
          </h1>
          {familyName && (
            <p className="text-sm font-semibold text-[#7C3AED] mt-1">{familyName}</p>
          )}
          <p className="font-display font-bold text-2xl text-[#2B2A33] mt-2">
            {t('who_is_talking')}
          </p>
          <p className="text-sm text-[#6B6880] mt-0.5">
            {t('tap_your_name')}
          </p>
        </div>

        {/* Profiles Grid: 2 columns, large round avatars, clean names */}
        {allProfiles.length > 0 ? (
          <div className="grid grid-cols-2 gap-y-7 gap-x-4 my-6">
            {allProfiles.map(profile => (
              <ProfileCard
                key={profile.id}
                name={profile.name}
                photoUrl={profile.photo_url}
                onClick={() => selectProfile(profile)}
              />
            ))}
          </div>
        ) : (
          <div className="s-card text-center py-8 mb-8">
            <p className="text-base text-[#6B6880] mb-4">{t('no_profiles_found')}</p>
            {familyName && (
              <Link href="/family/add-member" className="btn btn-primary inline-flex">
                <UserPlus size={18} />
                <span>{t('add_profile')}</span>
              </Link>
            )}
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="relative z-10 w-full space-y-2.5 pt-2 text-center pb-4">
        {familyName && (
          <Link
            href="/family/add-member"
            className="btn btn-ghost w-full flex items-center justify-center gap-2"
          >
            <UserPlus size={18} />
            <span>{t('add_new_member')}</span>
          </Link>
        )}

        <button
          onClick={logout}
          className="inline-flex items-center justify-center gap-1.5 text-[#6B6880] hover:text-[#DC2626] text-xs font-bold py-2 transition-colors"
        >
          <LogOut size={14} />
          <span>{t('logout_btn')}</span>
        </button>
      </div>
    </div>
  );
}
