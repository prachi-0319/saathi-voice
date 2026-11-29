'use client';
// src/app/(app)/profile/page.tsx — User Profile & Account details
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { User, Languages, Users, LogOut, Check, ArrowRight } from 'lucide-react';

interface Profile {
  id: string;
  name: string;
  role: string;
  language: string;
  family_id?: string;
  is_admin: boolean;
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [user, setUser] = useState<any>(null);
  const [familyName, setFamilyName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);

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
      setLoading(false);
    }
    fetchMe();
  }, [router]);

  async function logout() {
    await fetch('/api/auth/me', { method: 'DELETE' });
    sessionStorage.clear();
    router.push('/');
  }

  if (!profile) return null;

  const initial = profile.name.trim().charAt(0).toUpperCase() || 'U';

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/home')} title="Profile" accent="accent-butter">
      <div className="space-y-4 pb-12">
        {/* Profile Header Card */}
        <div className="s-card p-6 text-center">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#FDE68A] to-[#FDBA74] text-white text-3xl font-bold flex items-center justify-center mx-auto mb-3 shadow-[0_4px_16px_rgba(253,186,116,0.3)]">
            {initial}
          </div>
          <h2 className="font-display font-extrabold text-2xl text-[#2B2A33]">
            {profile.name} जी
          </h2>
          <p className="text-xs font-semibold text-[#6B6880] mt-0.5 uppercase tracking-wider">
            {profile.role || 'Family Member'}
          </p>

          <div className="mt-4 pt-4 border-t border-amber-100/60 flex items-center justify-center gap-2">
            <button
              onClick={() => router.push('/home')}
              className="text-xs font-bold text-[#7C3AED] px-3 py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 transition-colors flex items-center gap-1"
            >
              <span>Switch Profile</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>

        {/* Account Details Card */}
        <div className="s-card p-5 space-y-3.5">
          <h3 className="font-display font-bold text-base text-[#2B2A33]">
            खाते की जानकारी (Details)
          </h3>

          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <Languages size={18} className="text-[#6B6880]" />
              <span className="text-sm font-medium text-[#2B2A33]">प्राथमिक भाषा (Language)</span>
            </div>
            <span className="text-xs font-bold text-[#7C3AED] bg-purple-50 px-2.5 py-1 rounded-full">
              {profile.language === 'en-IN' ? 'English' : 'हिंदी (Hindi)'}
            </span>
          </div>

          <div className="flex items-center justify-between py-2 border-b border-gray-100">
            <div className="flex items-center gap-2.5">
              <Users size={18} className="text-[#6B6880]" />
              <span className="text-sm font-medium text-[#2B2A33]">परिवार (Family)</span>
            </div>
            <span className="text-xs font-bold text-[#EA8A3A] bg-orange-50 px-2.5 py-1 rounded-full">
              {familyName || 'Not Linked'}
            </span>
          </div>

          {user && (
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-2.5">
                <User size={18} className="text-[#6B6880]" />
                <span className="text-sm font-medium text-[#2B2A33]">खाता ईमेल (Email)</span>
              </div>
              <span className="text-xs font-semibold text-[#6B6880] truncate max-w-[150px]">
                {user.email}
              </span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="s-card p-4 space-y-2">
          <button
            onClick={() => router.push('/settings')}
            className="w-full btn btn-ghost justify-center"
          >
            Settings & Text Sizing
          </button>

          <button
            onClick={logout}
            className="w-full btn btn-coral justify-center flex items-center gap-1.5"
          >
            <LogOut size={16} />
            <span>Log Out (खाते से बाहर निकलें)</span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
