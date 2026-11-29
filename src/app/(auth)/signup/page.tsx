'use client';
// src/app/(auth)/signup/page.tsx
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BigButton } from '@/components/ui/BigButton';

const languages = [
  { value: 'hi-IN', label: 'हिंदी (Hindi)' },
  { value: 'en-IN', label: 'English (Indian)' },
];

const roles = [
  { value: 'grandparent', label: 'दादा/दादी • नाना/नानी (Grandparent)' },
  { value: 'parent', label: 'माता/पिता (Parent)' },
  { value: 'child', label: 'बेटा/बेटी (Child)' },
  { value: 'other', label: 'अन्य (Other)' },
];

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const accountType = params.get('type') || 'individual';
  const isFamily = accountType === 'family';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState('hi-IN');
  const [role, setRole] = useState(isFamily ? 'child' : 'grandparent');
  const [familyName, setFamilyName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          language,
          role,
          accountType,
          familyName: isFamily ? (familyName || `${name} Parivar`) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Signup failed');
        return;
      }
      router.push('/home');
    } catch {
      setError('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col justify-between min-h-[90vh]">
      <div>
        {/* Header */}
        <div className="text-center pt-2 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-saathi-muted text-base font-bold mb-3 hover:text-saathi-primary"
          >
            ← वापस जाएं (Back)
          </Link>
          <div className="w-16 h-16 rounded-full bg-white shadow-gentle mx-auto flex items-center justify-center text-3xl mb-3">
            {isFamily ? '👨‍👩‍👧‍👦' : '👤'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-saathi-primary leading-tight">
            {isFamily ? 'परिवार खाता बनाएं' : 'अपना खाता बनाएं'}
          </h1>
          <p className="text-base text-saathi-muted mt-1 font-medium">
            {isFamily ? 'Set up family account for your elders' : 'Create individual voice account'}
          </p>
        </div>

        {/* Card Form */}
        <div className="card p-5 sm:p-6 mb-6">
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="text-base font-bold text-saathi-text block mb-1.5">
                👤 आपका नाम / Your Name
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="जैसे: Ramesh Sharma"
                className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[52px]"
                required
              />
            </div>

            {isFamily && (
              <div>
                <label className="text-base font-bold text-saathi-text block mb-1.5">
                  🏠 परिवार का नाम / Family Name
                </label>
                <input
                  type="text"
                  value={familyName}
                  onChange={e => setFamilyName(e.target.value)}
                  placeholder="जैसे: Sharma Parivar"
                  className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[52px]"
                />
              </div>
            )}

            <div>
              <label className="text-base font-bold text-saathi-text block mb-1.5">
                📧 Email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ramesh@example.com"
                className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[52px]"
                required
              />
            </div>

            <div>
              <label className="text-base font-bold text-saathi-text block mb-1.5">
                🔒 Password
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="कम से कम 6 अक्षर"
                className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[52px]"
                required
                minLength={6}
              />
            </div>

            {/* Language Selection */}
            <div>
              <label className="text-base font-bold text-saathi-text block mb-1.5">
                🗣️ भाषा / Preferred Language
              </label>
              <div className="grid grid-cols-2 gap-2">
                {languages.map(l => (
                  <button
                    key={l.value}
                    type="button"
                    onClick={() => setLanguage(l.value)}
                    className={`
                      py-2.5 px-3 rounded-2xl text-base font-bold border transition-all min-h-[48px]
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

            {/* Role Selection */}
            <div>
              <label className="text-base font-bold text-saathi-text block mb-1.5">
                🏷️ परिवार में भूमिका / Role
              </label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="w-full border border-saathi-border rounded-2xl px-3 py-3 text-base focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[52px]"
              >
                {roles.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            {error && (
              <div className="bg-saathi-dangerSoft border border-saathi-danger/25 rounded-2xl p-3.5">
                <p className="text-saathi-danger text-base font-bold">❌ {error}</p>
              </div>
            )}

            <div className="pt-2">
              <BigButton type="submit" fullWidth disabled={loading}>
                {loading ? '⏳ खाता बन रहा है...' : '✅ खाता बनाएं (Sign Up)'}
              </BigButton>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-4">
        <p className="text-saathi-muted text-base font-medium">पहले से खाता है?</p>
        <Link href="/login" className="text-saathi-primary text-lg font-bold hover:underline mt-1 inline-block">
          Login करें →
        </Link>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-saathi-warm/40 to-saathi-bg px-4 py-6">
      <Suspense fallback={<div className="text-center p-8 text-xl text-saathi-muted">Loading...</div>}>
        <SignupForm />
      </Suspense>
    </div>
  );
}
