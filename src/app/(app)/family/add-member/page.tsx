'use client';
// src/app/(app)/family/add-member/page.tsx — Clean Add Member Screen
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { UserPlus, User, Shield, Languages, Check, ArrowLeft } from 'lucide-react';

const roles = [
  { value: 'grandparent', label: 'दादा / दादी' },
  { value: 'parent', label: 'माता / पिता' },
  { value: 'child', label: 'बेटा / बेटी' },
  { value: 'other', label: 'अन्य सदस्य' },
];

const languages = [
  { value: 'hi-IN', label: 'हिंदी' },
  { value: 'en-IN', label: 'English' },
];

export default function AddMemberPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('grandparent');
  const [language, setLanguage] = useState('hi-IN');
  const [adding, setAdding] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
  }, [router]);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !profile?.family_id) return;
    setAdding(true);
    setError('');

    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          role,
          language,
          familyId: profile.family_id,
        }),
      });

      if (res.ok) {
        setSuccess(`${name} को परिवार में जोड़ दिया गया!`);
        setName('');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add member');
      }
    } catch {
      setError('Connection error');
    } finally {
      setAdding(false);
    }
  }

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/family')} title="Member Add करें" accent="accent-peach">
      <div className="space-y-4 pb-10">
        <div className="s-card p-5 sm:p-6">
          <div className="text-center mb-5">
            <div className="w-12 h-12 rounded-full bg-[#FFF5EC] text-[#EA8A3A] flex items-center justify-center mx-auto mb-2 shadow-sm">
              <UserPlus size={24} />
            </div>
            <h2 className="font-display font-bold text-xl text-[#2B2A33]">परिवार का सदस्य जोड़ें</h2>
            <p className="text-xs text-[#6B6880] mt-0.5">
              Elders can simply tap their photo on the home screen to talk!
            </p>
          </div>

          {success ? (
            <div className="space-y-3 p-4 rounded-2xl bg-[#F0FDF4] text-center">
              <p className="text-[#166534] text-base font-bold">✓ {success}</p>
              <BigButton onClick={() => setSuccess('')} variant="outline" fullWidth>
                + और सदस्य जोड़ें (Add Another)
              </BigButton>
              <BigButton onClick={() => router.push('/family')} fullWidth variant="primary">
                Done - परिवार देखें
              </BigButton>
            </div>
          ) : (
            <form onSubmit={addMember} className="space-y-4">
              <div>
                <label className="input-label flex items-center gap-1.5">
                  <User size={15} className="text-[#6B6880]" />
                  <span>नाम / Name</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="जैसे: Dadu, Dadi, या Ramesh"
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="input-label flex items-center gap-1.5">
                  <Shield size={15} className="text-[#6B6880]" />
                  <span>परिवार में भूमिका / Role</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map(r => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      className={`
                        py-2.5 px-3 rounded-full text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1
                        ${role === r.value
                          ? 'bg-[#EA8A3A] text-white shadow-sm'
                          : 'bg-white/80 text-[#6B6880] hover:bg-white'
                        }
                      `}
                    >
                      {role === r.value && <Check size={14} strokeWidth={2.5} />}
                      <span>{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="input-label flex items-center gap-1.5">
                  <Languages size={15} className="text-[#6B6880]" />
                  <span>भाषा / Language</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map(l => (
                    <button
                      key={l.value}
                      type="button"
                      onClick={() => setLanguage(l.value)}
                      className={`
                        py-2.5 px-3 rounded-full text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1
                        ${language === l.value
                          ? 'bg-[#EA8A3A] text-white shadow-sm'
                          : 'bg-white/80 text-[#6B6880] hover:bg-white'
                        }
                      `}
                    >
                      {language === l.value && <Check size={14} strokeWidth={2.5} />}
                      <span>{l.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="notice notice-error">
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-2">
                <BigButton type="submit" fullWidth disabled={adding} variant="peach">
                  {adding ? 'जोड़ रहे हैं...' : 'सदस्य जोड़ें (Add Member)'}
                </BigButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </AppShell>
  );
}
