'use client';
// src/app/(auth)/login/page.tsx
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { BigButton } from '@/components/ui/BigButton';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (params.get('demo') === '1') {
      setEmail('demo@saathi.app');
      setPassword('demo1234');
    }
  }, [params]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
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
        <div className="text-center pt-4 mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-saathi-muted text-base font-bold mb-3 hover:text-saathi-primary"
          >
            ← वापस जाएं (Back)
          </Link>
          <div className="w-16 h-16 rounded-full bg-white shadow-gentle mx-auto flex items-center justify-center text-3xl mb-3">
            🌸
          </div>
          <h1 className="text-3xl font-extrabold text-saathi-primary">
            वापस आइए!
          </h1>
          <p className="text-base text-saathi-muted mt-1 font-medium">
            Login to your Saathi account
          </p>
        </div>

        {/* Form Card */}
        <div className="card p-5 sm:p-6 mb-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-base font-bold text-saathi-text block mb-1.5">
                📧 Email या Phone
              </label>
              <input
                type="text"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="demo@saathi.app"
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
                placeholder="••••••••"
                className="w-full border border-saathi-border rounded-2xl px-4 py-3 text-lg focus:border-saathi-primary outline-none bg-saathi-bg/40 min-h-[52px]"
                required
              />
            </div>

            {error && (
              <div className="bg-saathi-dangerSoft border border-saathi-danger/25 rounded-2xl p-3.5">
                <p className="text-saathi-danger text-base font-bold">❌ {error}</p>
              </div>
            )}

            <div className="pt-2">
              <BigButton type="submit" fullWidth disabled={loading}>
                {loading ? '⏳ एक पल...' : '✅ Login करें'}
              </BigButton>
            </div>
          </form>

          {/* Quick Demo Credentials Fill */}
          <div className="mt-5 pt-4 border-t border-saathi-border/60">
            <button
              type="button"
              onClick={() => {
                setEmail('demo@saathi.app');
                setPassword('demo1234');
              }}
              className="w-full py-2.5 px-3 rounded-xl bg-saathi-warm/60 hover:bg-saathi-warm text-saathi-text text-sm font-bold active:scale-[0.98] transition-all"
            >
              🔑 Use Demo Credentials (demo@saathi.app)
            </button>
          </div>
        </div>
      </div>

      {/* Footer link to sign up */}
      <div className="text-center py-4">
        <p className="text-saathi-muted text-base font-medium">खाता नहीं है? Need an account?</p>
        <Link href="/" className="text-saathi-primary text-lg font-bold hover:underline mt-1 inline-block">
          Sign Up करें →
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-saathi-warm/40 to-saathi-bg px-4 py-6">
      <Suspense fallback={<div className="text-center p-8 text-xl text-saathi-muted">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
