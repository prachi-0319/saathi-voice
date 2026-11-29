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
    <div className="min-h-screen bg-saathi-bg flex flex-col px-6 py-10">
      <div className="text-center mb-8">
        <div className="text-6xl mb-3">🌸</div>
        <h1 className="text-4xl font-bold text-saathi-primary">वापस आइए!</h1>
        <p className="text-xl text-saathi-muted mt-2">Welcome back</p>
      </div>

      <form onSubmit={handleLogin} className="space-y-5 max-w-sm mx-auto w-full">
        <div>
          <label className="text-xl font-medium text-saathi-text block mb-2">
            📧 Email या Phone
          </label>
          <input
            type="text"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="demo@saathi.app"
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl focus:border-saathi-primary outline-none bg-white"
            required
          />
        </div>

        <div>
          <label className="text-xl font-medium text-saathi-text block mb-2">
            🔒 Password
          </label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full border-2 border-saathi-border rounded-2xl px-4 py-4 text-xl focus:border-saathi-primary outline-none bg-white"
            required
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 rounded-2xl p-4">
            <p className="text-red-700 text-xl">❌ {error}</p>
          </div>
        )}

        <BigButton fullWidth disabled={loading}>
          {loading ? '⏳ Please wait...' : '✅ Login करें'}
        </BigButton>
      </form>

      <div className="text-center mt-8">
        <p className="text-saathi-muted text-xl font-medium">नया account बनाएं?</p>
        <Link href="/" className="text-saathi-primary text-2xl font-bold underline mt-1 block">
          Sign Up करें
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-saathi-bg flex items-center justify-center p-6 text-2xl text-saathi-muted">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
