'use client';
// src/app/(auth)/signup/page.tsx — Clean, accessible onboarding
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Users, User, ArrowLeft, Mail, Lock, Languages, Shield, AlertCircle, Check } from 'lucide-react';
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
      setError('Something went wrong. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col justify-between min-h-[90vh] px-2 py-4">
      <div>
        {/* Back link */}
        <div className="mb-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B6880] hover:text-[#2B2A33] transition-colors"
          >
            <ArrowLeft size={16} />
            <span>वापस जाएं (Back)</span>
          </Link>
        </div>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] mx-auto flex items-center justify-center text-white mb-3 shadow-[0_4px_16px_rgba(253,186,116,0.3)]">
            {isFamily ? <Users size={28} /> : <User size={28} />}
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#2B2A33] leading-tight">
            {isFamily ? 'परिवार खाता बनाएं' : 'अपना खाता बनाएं'}
          </h1>
          <p className="text-xs font-medium text-[#6B6880] mt-1">
            {isFamily ? 'Set up family account for your elders' : 'Create individual voice account'}
          </p>
        </div>

        {/* Form Card */}
        <div className="s-card p-6 mb-6">
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="input-label flex items-center gap-1.5">
                <User size={15} className="text-[#6B6880]" />
                <span>आपका नाम / Your Name</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="जैसे: Ramesh Sharma"
                className="input"
                required
              />
            </div>

            {isFamily && (
              <div>
                <label className="input-label flex items-center gap-1.5">
                  <Users size={15} className="text-[#6B6880]" />
                  <span>परिवार का नाम / Family Name</span>
                </label>
                <input
                  type="text"
                  value={familyName}
                  onChange={e => setFamilyName(e.target.value)}
                  placeholder="जैसे: Sharma Parivar"
                  className="input"
                />
              </div>
            )}

            <div>
              <label className="input-label flex items-center gap-1.5">
                <Mail size={15} className="text-[#6B6880]" />
                <span>Email</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ramesh@example.com"
                className="input"
                required
              />
            </div>

            <div>
              <label className="input-label flex items-center gap-1.5">
                <Lock size={15} className="text-[#6B6880]" />
                <span>Password</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="कम से कम 6 अक्षर"
                className="input"
                required
                minLength={6}
              />
            </div>

            {/* Language Selection */}
            <div>
              <label className="input-label flex items-center gap-1.5">
                <Languages size={15} className="text-[#6B6880]" />
                <span>भाषा / Preferred Language</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {languages.map(l => (
                  <button
                    key={l.value}
                    type="button"
                    onClick={() => setLanguage(l.value)}
                    className={`
                      py-2.5 px-3 rounded-full text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1.5
                      ${language === l.value
                        ? 'bg-[#7C3AED] text-white shadow-sm'
                        : 'bg-white/80 text-[#6B6880] hover:bg-white'
                      }
                    `}
                  >
                    {language === l.value && <Check size={14} strokeWidth={3} />}
                    <span>{l.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="input-label flex items-center gap-1.5">
                <Shield size={15} className="text-[#6B6880]" />
                <span>भूमिका / Role</span>
              </label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="input cursor-pointer"
              >
                {roles.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            {error && (
              <div className="notice notice-error flex items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2">
              <BigButton type="submit" fullWidth disabled={loading} variant="primary">
                {loading ? 'खाता बन रहा है...' : 'खाता बनाएं (Sign Up)'}
              </BigButton>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-3">
        <p className="text-sm font-medium text-[#6B6880]">पहले से खाता है?</p>
        <Link href="/login" className="font-bold text-sm text-[#7C3AED] hover:underline mt-1 inline-block">
          Login करें →
        </Link>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-x-hidden" style={{ background: 'var(--c-canvas)' }}>
      <div className="ambient-bg" aria-hidden />
      <div className="relative z-10 w-full max-w-[480px]">
        <Suspense fallback={<div className="text-center p-8 text-sm text-[#6B6880]">Loading...</div>}>
          <SignupForm />
        </Suspense>
      </div>
    </div>
  );
}
