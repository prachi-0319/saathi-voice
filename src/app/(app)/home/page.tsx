'use client';
// src/app/(app)/home/page.tsx — "Who is talking?" profile selector
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileCard } from '@/components/ui/ProfileCard';
import Link from 'next/link';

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

  function selectProfile(profile: Profile) {
    sessionStorage.setItem('activeProfile', JSON.stringify(profile));
    router.push('/talk');
  }

  async function logout() {
    await fetch('/api/auth/me', { method: 'DELETE' });
    router.push('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-saathi-bg flex items-center justify-center p-4">
        <div className="text-center">
          <div className="text-5xl mb-3 animate-bounce-slow">🌸</div>
          <p className="text-xl text-saathi-muted font-bold">एक पल... Loading</p>
        </div>
      </div>
    );
  }

  // Deduplicate and combine profiles
  const allProfiles = [...familyProfiles];
  profiles.forEach(p => {
    if (!allProfiles.find(fp => fp.id === p.id)) allProfiles.push(p);
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-saathi-warm/50 via-saathi-bg to-saathi-bg px-4 py-6 safe-top safe-bottom">
      <div className="max-w-md mx-auto w-full">
        {/* Top Header Card */}
        <div className="text-center pt-2 mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white shadow-gentle mb-3 text-3xl">
            🌸
          </div>
          <h1 className="text-3xl font-extrabold text-saathi-primary">
            नमस्ते!
          </h1>
          {familyName && (
            <p className="text-xl font-bold text-saathi-text mt-1">{familyName}</p>
          )}
          <p className="text-2xl font-bold text-saathi-text mt-2">
            Who is talking?
          </p>
          <p className="text-base text-saathi-muted mt-0.5">
            अपनी फोटो या नाम पर टैप करें
          </p>
        </div>

        {/* Profiles Grid - Optimized for 375px screens */}
        {allProfiles.length > 0 ? (
          <div className="grid grid-cols-2 gap-3.5 mb-8">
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
          <div className="card text-center py-8 mb-8">
            <p className="text-lg text-saathi-muted mb-4">कोई प्रोफ़ाइल नहीं मिली</p>
            <Link href="/family/add-member" className="btn-primary inline-flex">
              + प्रोफ़ाइल जोड़ें
            </Link>
          </div>
        )}

        {/* Bottom Actions */}
        <div className="space-y-3 pt-2 text-center">
          <Link
            href="/family/add-member"
            className="block py-3.5 px-4 rounded-2xl bg-white border border-saathi-border text-saathi-primary text-base font-bold shadow-sm active:scale-[0.98] transition-all"
          >
            + परिवार का नया सदस्य जोड़ें (Add Member)
          </Link>

          <button
            onClick={logout}
            className="text-saathi-muted text-base font-bold py-2 hover:text-saathi-danger transition-colors"
          >
            Log Out (बाहर निकलें)
          </button>
        </div>
      </div>
    </div>
  );
}
