'use client';
// src/app/(app)/family/add-member/page.tsx
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';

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
    <AppShell profileName={profile.name} onBack={() => router.push('/family')} title="Member Add करें">
      <div className="space-y-4 pb-10">
        <div className="card p-5 sm:p-6">
          <div className="text-center mb-4">
            <span className="text-4xl">👨‍👩‍👦</span>
            <h2 className="text-2xl font-extrabold text-saathi-text mt-1">परिवार का सदस्य जोड़ें</h2>
            <p className="text-sm text-saathi-muted font-medium">
              Elders can simply tap their photo on the home screen to talk!
            </p>
          </div>

          {success ? (
            <div className="space-y-3 p-4 rounded-2xl bg-saathi-successSoft border border-saathi-success/20 text-center">
              <p className="text-saathi-success text-lg font-bold">✅ {success}</p>
              <BigButton onClick={() => setSuccess('')} variant="outline" fullWidth>
                + और सदस्य जोड़ें (Add Another)
              </BigButton>
              <BigButton onClick={() => router.push('/family')} fullWidth>
                Done - परिवार देखें
              </BigButton>
            </div>
          ) : (
            <form onSubmit={addMember} className="space-y-4">
              <div>
                <label className="text-base font-bold text-saathi-text block mb-1.5">
                  👤 नाम / Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="जैसे: Dadu, Dadi, या Ramesh"
                  className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[52px]"
                  required
                />
              </div>

              <div>
                <label className="text-base font-bold text-saathi-text block mb-1.5">
                  🏷️ परिवार में भूमिका / Role
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map(r => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      className={`
                        py-2.5 px-3 rounded-2xl text-sm font-bold border transition-all min-h-[48px]
                        ${role === r.value
                          ? 'bg-saathi-primary text-white border-saathi-primary shadow-sm'
                          : 'bg-white border-saathi-border text-saathi-muted hover:border-saathi-primary/40'
                        }
                      `}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-base font-bold text-saathi-text block mb-1.5">
                  🗣️ भाषा / Language
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map(l => (
                    <button
                      key={l.value}
                      type="button"
                      onClick={() => setLanguage(l.value)}
                      className={`
                        py-2.5 px-3 rounded-2xl text-sm font-bold border transition-all min-h-[48px]
                        ${language === l.value
                          ? 'bg-saathi-primary text-white border-saathi-primary shadow-sm'
                          : 'bg-white border-saathi-border text-saathi-muted hover:border-saathi-primary/40'
                        }
                      `}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-saathi-dangerSoft border border-saathi-danger/25 text-saathi-danger text-sm font-bold">
                  ❌ {error}
                </div>
              )}

              <div className="pt-2">
                <BigButton type="submit" fullWidth disabled={adding}>
                  {adding ? '⏳ जोड़ रहे हैं...' : '✅ सदस्य जोड़ें (Add Member)'}
                </BigButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </AppShell>
  );
}
