'use client';
// src/app/(auth)/login/page.tsx — Serene, refined login experience with reactive i18n
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Mail, Lock, ArrowLeft, LogIn, Sparkles, AlertCircle, Globe } from 'lucide-react';
import { BigButton } from '@/components/ui/BigButton';
import { useTranslation } from '@/contexts/LanguageContext';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectParam = params.get('redirect') || '';
  const codeParam = params.get('code') || '';
  const { language, setLanguage, supportedLanguages, t } = useTranslation();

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
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Login failed');
        return;
      }
      // If user has a single profile or existing profile language, synchronize immediately
      if (data.profiles && data.profiles.length > 0) {
        const p0 = data.profiles[0];
        if (data.profiles.length === 1 && typeof window !== 'undefined') {
          sessionStorage.setItem('activeProfile', JSON.stringify(p0));
        }
        if (p0.language) {
          if (typeof window !== 'undefined') {
            localStorage.setItem('saathi-language', p0.language);
          }
          await setLanguage(p0.language);
        }
      }
      if (redirectParam) {
        router.push(redirectParam);
      } else {
        router.push('/home');
      }
    } catch {
      setError('Something went wrong. Please check connection.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col justify-between min-h-[88vh] px-3 py-4">
      <div>
        {/* Top bar: Back link + Language Switcher */}
        <div className="flex items-center justify-between mb-4 px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B6880] hover:text-[#2B2A33] transition-colors py-1.5 px-2 rounded-full hover:bg-white/50"
          >
            <ArrowLeft size={16} />
            <span>{t('signup_back')}</span>
          </Link>

          <div className="flex items-center gap-1 p-1 rounded-full bg-white/70 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
            <Globe size={12} className="text-[#6B6880] ml-1 mr-0.5" />
            {supportedLanguages.slice(0, 3).map(l => (
              <button
                key={l.code}
                type="button"
                onClick={() => setLanguage(l.code)}
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold transition-all min-h-[28px] ${
                  language === l.code
                    ? 'bg-[#E0E7FF] text-[#4338CA] shadow-xs'
                    : 'text-[#6B6880] hover:text-[#2B2A33]'
                }`}
              >
                {l.nativeName.split(' ')[0]}
              </button>
            ))}
          </div>
        </div>

        {/* Header Hero */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#FDE68A] to-[#FDBA74] mx-auto flex items-center justify-center text-white mb-3 shadow-[0_8px_24px_rgba(253,186,116,0.25)]">
            <Sparkles size={28} />
          </div>
          <h1 className="font-display font-black text-3xl text-[#2B2A33] leading-tight">
            {t('login_title')}
          </h1>
          <p className="text-xs font-medium text-[#6B6880] mt-1">
            {t('login_sub')}
          </p>
        </div>

        {/* Fluid Form Surface — Clean, soft, no clunky borders */}
        <div className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 shadow-[0_12px_40px_rgba(43,42,51,0.04)] mb-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                <Mail size={14} className="text-[#6B6880]" />
                <span>{t('email_phone_label')}</span>
              </label>
              <input
                type="text"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder={t('email_phone_placeholder')}
                className="input bg-white/70 shadow-[0_2px_8px_rgba(43,42,51,0.03)] focus:bg-white"
                required
              />
            </div>

            <div>
              <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                <Lock size={14} className="text-[#6B6880]" />
                <span>{t('password_label')}</span>
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input bg-white/70 shadow-[0_2px_8px_rgba(43,42,51,0.03)] focus:bg-white"
                required
              />
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0 text-red-500" />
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
                {loading ? t('logging_in') : t('login_btn')}
              </BigButton>
            </div>
          </form>

          {/* Quick Demo Credentials Pill */}
          <div className="mt-5 pt-4 border-t border-black/[0.04]">
            <button
              type="button"
              onClick={() => {
                setEmail('demo@saathi.app');
                setPassword('demo1234');
              }}
              className="w-full py-2.5 px-3 rounded-full bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-[0_1px_4px_rgba(0,0,0,0.02)]"
            >
              <Sparkles size={14} />
              <span>{t('try_demo_account')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-3">
        <p className="text-xs font-medium text-[#6B6880]">{t('no_account')}</p>
        <Link
          href={codeParam ? `/signup?code=${codeParam}&redirect=${encodeURIComponent(redirectParam || `/join?code=${codeParam}`)}` : redirectParam ? `/signup?redirect=${encodeURIComponent(redirectParam)}` : '/signup'}
          className="inline-block mt-1 font-bold text-sm text-[#7C3AED] hover:underline"
        >
          {t('signup_link_text')}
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
