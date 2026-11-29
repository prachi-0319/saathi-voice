'use client';
// src/app/(app)/home/page.tsx — "Who is talking?" profile selector
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ProfileCard } from '@/components/ui/ProfileCard';
import { BigButton } from '@/components/ui/BigButton';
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
      const res = await fetch('/api/auth/me');
      if (!res.ok) { router.push('/login'); return; }
      const data = await res.json();
      setProfiles(data.profiles || []);

      // Load family profiles too
      if (data.families?.length > 0) {
        const family = data.families[0];
        setFamilyName(family.name);
        const famRes = await fetch(`/api/family?familyId=${family.id}`);
        if (famRes.ok) {
          const famData = await famRes.json();
          // Show all family members, not just the creator's profiles
          setFamilyProfiles(famData.members || []);
        }
      }
      setLoading(false);
    }
    load();
  }, []);

  function selectProfile(profile: Profile) {
    // Store in sessionStorage so app pages can read it
    sessionStorage.setItem('activeProfile', JSON.stringify(profile));
    router.push('/talk');
  }

  async function logout() {
    await fetch('/api/auth/me', { method: 'DELETE' });
    router.push('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-saathi-bg flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce-slow">🌸</div>
          <p className="text-2xl text-saathi-muted">Loading...</p>
        </div>
      </div>
    );
  }

  // Merge and deduplicate profiles
  const allProfiles = [...familyProfiles];
  profiles.forEach(p => {
    if (!allProfiles.find(fp => fp.id === p.id)) allProfiles.push(p);
  });

  return (
    <div className="min-h-screen bg-gradient-to-b from-saathi-warm to-saathi-bg px-4 py-8">
      <div className="max-w-lg mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-7xl mb-3">🌸</div>
          <h1 className="text-4xl font-bold text-saathi-primary">नमस्ते!</h1>
          {familyName && (
            <p className="text-2xl text-saathi-text mt-2 font-medium">{familyName}</p>
          )}
          <p className="text-[24px] text-saathi-muted mt-2 font-medium">
            Who is talking?
          </p>
        </div>

        {/* Profile grid */}
        {allProfiles.length > 0 ? (
          <div className="grid grid-cols-2 gap-5 mb-8">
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
          <div className="card text-center py-12 mb-8">
            <p className="text-2xl text-saathi-muted">No profiles yet</p>
          </div>
        )}

        {/* Admin options */}
        <div className="space-y-3">
          {profiles.some(p => p.is_admin) && (
            <>
              <Link href="/family" className="btn-outline w-full text-center block">
                👨‍👩‍👧 Family Dashboard
              </Link>
              <Link href="/family/add-member" className="btn-secondary w-full text-center block">
                ➕ Add Family Member
              </Link>
            </>
          )}
          <BigButton onClick={logout} variant="outline" fullWidth>
            🚪 Logout
          </BigButton>
        </div>
      </div>
    </div>
  );
}
