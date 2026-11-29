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
    if (!p.is_admin) { router.push('/family'); return; }
    setProfile(p);
  }, []);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !profile?.family_id) return;
    setAdding(true);
    setError('');

    const res = await fetch('/api/profiles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name,
        role,
        language,
        familyId: profile.family_id,
      }),
    });

    setAdding(false);
    if (res.ok) {
      setSuccess(`${name} को परिवार में जोड़ दिया गया!`);
      setName('');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to add member');
    }
  }

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/family')} title="Member Add करें">
      <div className="space-y-6">
        {success && (
          <div className="card bg-green-50 border-green-300">
            <p className="text-green-800 text-2xl font-bold">✅ {success}</p>
            <BigButton onClick={() => setSuccess('')} variant="outline" fullWidth className="mt-3 min-h-[64px]">
              + और Member Add करें
            </BigButton>
            <BigButton onClick={() => router.push('/family')} fullWidth className="mt-3 min-h-[64px]">
              Done - Family देखें
            </BigButton>
          </div>
        )}

        {!success && (
          <form onSubmit={addMember} className="space-y-5">
            <div>
              <label className="text-2xl font-semibold block mb-2">नाम / Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="जैसे: Dadu या Ramesh"
                className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-2xl focus:border-saathi-primary outline-none bg-white min-h-[64px]"
                required
              />
            </div>

            <div>
              <label className="text-2xl font-semibold block mb-3">Role</label>
              <div className="grid grid-cols-2 gap-3">
                {roles.map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value)}
                    className={`py-4 rounded-2xl text-xl font-bold border-2 transition-all min-h-[64px] flex items-center justify-center
                      ${role === r.value
                        ? 'bg-saathi-primary text-white border-saathi-primary'
                        : 'bg-white border-saathi-border text-saathi-text'
                      }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-2xl font-semibold block mb-3">भाषा / Language</label>
              <div className="grid grid-cols-2 gap-3">
                {languages.map(l => (
                  <button
                    key={l.value}
                    type="button"
                    onClick={() => setLanguage(l.value)}
                    className={`py-4 rounded-2xl text-xl font-bold border-2 transition-all min-h-[64px] flex items-center justify-center
                      ${language === l.value
                        ? 'bg-saathi-secondary text-white border-saathi-secondary'
                        : 'bg-white border-saathi-border text-saathi-text'
                      }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-300 rounded-2xl p-4">
                <p className="text-red-700 text-2xl">❌ {error}</p>
              </div>
            )}

            <BigButton fullWidth disabled={adding} className="min-h-[64px] text-2xl font-bold">
              {adding ? 'जोड़ रहे हैं...' : 'Member Add करें'}
            </BigButton>
          </form>
        )}

        {/* Info box */}
        <div className="card bg-saathi-warm">
          <p className="text-xl text-saathi-muted leading-relaxed">
            बिना email के भी सदस्य जोड़े जा सकते हैं। वे प्रोफाइल चुनकर सीधे बात कर सकते हैं।
          </p>
        </div>
      </div>
    </AppShell>
  );
}
