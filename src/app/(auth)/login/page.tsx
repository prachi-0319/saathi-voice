'use client';
// src/app/(auth)/login/page.tsx — Polished, serene login experience
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, ArrowLeft, LogIn, Sparkles, AlertCircle } from 'lucide-react';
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
      setError('Something went wrong. Please check connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col justify-between min-h-[88vh] px-2 py-4">
      <div>
        {/* Back Link */}
        <div className="mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B6880] hover:text-[#2B2A33] transition-colors"
          >
            <ArrowLeft size={16} />
            <span>वापस जाएं (Back)</span>
          </Link>
        </div>

        {/* Header Branding */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-[#FDE68A] to-[#FDBA74] mx-auto flex items-center justify-center text-white mb-3 shadow-[0_4px_16px_rgba(253,186,116,0.3)]">
            <Sparkles size={28} />
          </div>
          <h1 className="font-display font-extrabold text-3xl text-[#2B2A33] leading-tight">
            वापस आइए!
          </h1>
          <p className="text-sm font-medium text-[#6B6880] mt-1">
            Login to your Saathi account
          </p>
        </div>

        {/* Form Card */}
        <div className="s-card p-6 mb-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="input-label flex items-center gap-1.5">
                <Mail size={15} className="text-[#6B6880]" />
                <span>Email या Phone</span>
              </label>
              <input
                type="text"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="demo@saathi.app"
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
                placeholder="••••••••"
                className="input"
                required
              />
            </div>

            {error && (
              <div className="notice notice-error flex items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2">
              <BigButton
                type="submit"
                fullWidth
                disabled={loading}
                icon={LogIn}
                variant="primary"
              >
                {loading ? 'एक पल...' : 'Login करें'}
              </BigButton>
            </div>
          </form>

          {/* Quick Demo Credentials Fill */}
          <div className="mt-5 pt-4 border-t border-purple-100/60">
            <button
              type="button"
              onClick={() => {
                setEmail('demo@saathi.app');
                setPassword('demo1234');
              }}
              className="w-full py-2.5 px-3 rounded-full bg-[#FFFBEB] hover:bg-[#FDF3E7] text-[#92400E] text-xs font-bold transition-all flex items-center justify-center gap-1.5"
            >
              <Sparkles size={14} />
              <span>Use Demo Credentials (demo@saathi.app)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-3">
        <p className="text-sm font-medium text-[#6B6880]">खाता नहीं है? Need an account?</p>
        <Link
          href="/"
          className="inline-block mt-1 font-bold text-sm text-[#7C3AED] hover:underline"
        >
          Sign Up करें →
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-x-hidden" style={{ background: 'var(--c-canvas)' }}>
      <div className="ambient-bg" aria-hidden />
      <div className="relative z-10 w-full max-w-[480px]">
        <Suspense fallback={<div className="text-center p-8 text-sm text-[#6B6880]">Loading...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
