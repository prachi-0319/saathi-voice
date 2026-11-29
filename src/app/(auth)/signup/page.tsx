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
  { value: 'grandparent', label: 'दादा/दादी / नाना/नानी (Grandparent)' },
  { value: 'parent', label: 'माता/पिता (Parent)' },
  { value: 'child', label: 'बेटा/बेटी (Child)' },
  { value: 'other', label: 'अन्य (Other)' },
];

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const accountType = params.get('type') || 'individual';
  const isFamily = accountType === 'family';

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState('hi-IN');
  const [role, setRole] = useState('other');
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
    <div className="min-h-screen bg-saathi-bg flex flex-col px-6 py-10">
      <div className="text-center mb-8">
        <div className="text-6xl mb-3">{isFamily ? '👨‍👩‍👧‍👦' : '👤'}</div>
        <h1 className="text-3xl font-bold text-saathi-primary">
          {isFamily ? 'परिवार Account बनाएं' : 'अपना Account बनाएं'}
        </h1>
        <p className="text-lg text-saathi-muted mt-2">
          {isFamily ? 'Create Family Account' : 'Create Individual Account'}
        </p>
      </div>

      <form onSubmit={handleSignup} className="space-y-5 max-w-sm mx-auto w-full">
        <div>
          <label className="text-xl font-medium block mb-2">👤 आपका नाम / Your Name</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="जैसे: Ramesh Kumar"
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl focus:border-saathi-primary outline-none bg-white"
            required
          />
        </div>

        {isFamily && (
          <div>
            <label className="text-xl font-medium block mb-2">🏠 परिवार का नाम / Family Name</label>
            <input
              type="text"
              value={familyName}
              onChange={e => setFamilyName(e.target.value)}
              placeholder="जैसे: Sharma Parivar"
              className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl focus:border-saathi-primary outline-none bg-white"
            />
          </div>
        )}

        <div>
          <label className="text-xl font-medium block mb-2">🌐 भाषा / Language</label>
          <div className="grid grid-cols-2 gap-3">
            {languages.map(l => (
              <button
                key={l.value}
                type="button"
                onClick={() => setLanguage(l.value)}
                className={`py-4 rounded-2xl text-xl font-bold border-2 transition-all min-h-[64px]
                  ${language === l.value
                    ? 'bg-saathi-primary text-white border-saathi-primary'
                    : 'bg-white border-saathi-border text-saathi-text'
                  }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xl font-medium block mb-2">👥 Role</label>
          <select
            value={role}
            onChange={e => setRole(e.target.value)}
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl focus:border-saathi-primary outline-none bg-white min-h-[64px]"
          >
            {roles.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xl font-medium block mb-2">📧 Email</label>
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl focus:border-saathi-primary outline-none bg-white"
            required
          />
        </div>

        <div>
          <label className="text-xl font-medium block mb-2">🔒 Password (8+ characters)</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl focus:border-saathi-primary outline-none bg-white"
            required
            minLength={8}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 rounded-2xl p-4">
            <p className="text-red-700 text-xl">❌ {error}</p>
          </div>
        )}

        <BigButton fullWidth disabled={loading}>
          {loading ? '⏳ Creating...' : '✅ Account बनाएं'}
        </BigButton>
      </form>

      <div className="text-center mt-6">
        <p className="text-saathi-muted text-xl font-medium">पहले से account है?</p>
        <Link href="/login" className="text-saathi-primary text-2xl font-bold underline mt-1 block">
          Login करें
        </Link>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-saathi-bg flex items-center justify-center p-6 text-2xl text-saathi-muted">Loading...</div>}>
      <SignupForm />
    </Suspense>
  );
}
