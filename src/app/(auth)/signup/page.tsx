'use client';
// src/app/(auth)/signup/page.tsx — Serene, accessible onboarding with reactive i18n
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Users, User, ArrowLeft, Mail, Lock, Languages, Shield, AlertCircle, Check, Globe } from 'lucide-react';
import { BigButton } from '@/components/ui/BigButton';
import { useTranslation } from '@/contexts/LanguageContext';

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const redirectParam = params.get('redirect') || '';
  const directCode = params.get('code') || params.get('inviteCode') || '';
  const redirectCodeMatch = redirectParam.match(/code=([A-Za-z0-9]+)/i);
  const inviteCode = (directCode || (redirectCodeMatch ? redirectCodeMatch[1] : '')).toUpperCase();

  const accountType = params.get('type') || 'individual';
  const isFamily = accountType === 'family';

  const { language: currentLang, setLanguage: setAppLanguage, t, supportedLanguages } = useTranslation();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [language, setLanguage] = useState(currentLang || 'hi-IN');
  const [role, setRole] = useState(isFamily ? 'child' : inviteCode ? 'parent' : 'grandparent');
  const [familyName, setFamilyName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync state if context loads saved language preference
  useEffect(() => {
    if (currentLang) {
      setLanguage(currentLang);
    }
  }, [currentLang]);

  function handleLanguageChange(langCode: string) {
    setLanguage(langCode);
    setAppLanguage(langCode);
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password,
          language,
          role,
          accountType,
          inviteCode: inviteCode || undefined,
          familyName: isFamily ? (familyName.trim() || `${name.trim()} Parivar`) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Signup failed');
        return;
      }
      // Persist active profile & selected language immediately into session & local storage
      const activeProfile = {
        id: data.profileId,
        name: name.trim(),
        role,
        language,
        family_id: data.familyId || null,
        is_admin: isFamily ? 1 : 0,
      };
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('activeProfile', JSON.stringify(activeProfile));
        localStorage.setItem('saathi-language', language);
      }
      await setAppLanguage(language);

      if (redirectParam && !data.familyId) {
        router.push(redirectParam);
      } else {
        router.push('/home');
      }
    } catch {
      setError('Something went wrong. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }

  const roleOptions = [
    { value: 'grandparent', label: t('role_grandparent') },
    { value: 'parent', label: t('role_parent') },
    { value: 'child', label: t('role_child') },
    { value: 'other', label: t('role_other') },
  ];

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col justify-between min-h-[90vh] px-3 py-4">
      <div>
        {/* Top Bar: Back Link + Quick Language Toggle */}
        <div className="flex items-center justify-between mb-4 px-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6B6880] hover:text-[#2B2A33] transition-colors py-1.5 px-2 rounded-full hover:bg-white/50"
          >
            <ArrowLeft size={16} />
            <span>{t('signup_back')}</span>
          </Link>

          {/* Compact language switcher */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-white/70 backdrop-blur-md shadow-[0_2px_8px_rgba(0,0,0,0.03)]">
            <Globe size={12} className="text-[#6B6880] ml-1 mr-0.5" />
            {supportedLanguages.slice(0, 3).map(l => (
              <button
                key={l.code}
                type="button"
                onClick={() => handleLanguageChange(l.code)}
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
        <div className="text-center mb-5">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] mx-auto flex items-center justify-center text-white mb-3 shadow-[0_8px_24px_rgba(253,186,116,0.25)]">
            {isFamily ? <Users size={28} /> : <User size={28} />}
          </div>
          <h1 className="font-display font-black text-2xl text-[#2B2A33] leading-tight">
            {isFamily ? t('signup_family_title') : t('signup_individual_title')}
          </h1>
          <p className="text-xs font-medium text-[#6B6880] mt-1 max-w-[280px] mx-auto">
            {isFamily ? t('signup_family_sub') : t('signup_individual_sub')}
          </p>
        </div>

        {/* Fluid Form Surface — Clean, soft, no clunky borders */}
        <div className="bg-white/80 backdrop-blur-xl rounded-[28px] p-6 shadow-[0_12px_40px_rgba(43,42,51,0.04)] mb-6">
          {inviteCode && (
            <div className="mb-4 p-3 rounded-2xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs font-semibold flex items-center gap-2 shadow-xs">
              <Users size={16} className="text-[#EA8A3A] flex-shrink-0" />
              <span>Joining family via invite code: <strong className="font-mono text-sm tracking-wider text-[#EA8A3A] font-extrabold">{inviteCode}</strong></span>
            </div>
          )}
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                <User size={14} className="text-[#6B6880]" />
                <span>{t('name_label')}</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder={t('name_placeholder')}
                className="input bg-white/70 shadow-[0_2px_8px_rgba(43,42,51,0.03)] focus:bg-white"
                required
              />
            </div>

            {isFamily && (
              <div>
                <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                  <Users size={14} className="text-[#6B6880]" />
                  <span>{t('family_name_label')}</span>
                </label>
                <input
                  type="text"
                  value={familyName}
                  onChange={e => setFamilyName(e.target.value)}
                  placeholder={t('family_name_placeholder')}
                  className="input bg-white/70 shadow-[0_2px_8px_rgba(43,42,51,0.03)] focus:bg-white"
                />
              </div>
            )}

            <div>
              <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                <Mail size={14} className="text-[#6B6880]" />
                <span>{t('email_label')}</span>
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="ramesh@example.com"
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
                placeholder={t('password_placeholder')}
                className="input bg-white/70 shadow-[0_2px_8px_rgba(43,42,51,0.03)] focus:bg-white"
                required
                minLength={6}
              />
            </div>

            {/* Language Selection Pills */}
            <div>
              <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                <Languages size={14} className="text-[#6B6880]" />
                <span>{t('pref_lang_label')}</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {supportedLanguages.slice(0, 4).map(l => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => handleLanguageChange(l.code)}
                    className={`
                      py-2.5 px-3 rounded-2xl text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1.5
                      ${language === l.code
                        ? 'bg-[#7C3AED] text-white shadow-[0_4px_14px_rgba(124,58,237,0.25)]'
                        : 'bg-white/80 text-[#6B6880] hover:bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)]'
                      }
                    `}
                  >
                    {language === l.code && <Check size={14} strokeWidth={3} />}
                    <span className="truncate">{l.nativeName}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                <Shield size={14} className="text-[#6B6880]" />
                <span>{t('role_label')}</span>
              </label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="input cursor-pointer bg-white/70 shadow-[0_2px_8px_rgba(43,42,51,0.03)] focus:bg-white"
              >
                {roleOptions.map(r => (
                  <option key={r.value} value={r.value}>{r.label}</option>
                ))}
              </select>
            </div>

            {error && (
              <div className="p-3 rounded-2xl bg-red-50 text-red-700 text-xs font-semibold flex items-center gap-2">
                <AlertCircle size={16} className="flex-shrink-0 text-red-500" />
                <span>{error}</span>
              </div>
            )}

            <div className="pt-2">
              <BigButton type="submit" fullWidth disabled={loading} variant="primary">
                {loading ? t('signing_up') : t('signup_btn')}
              </BigButton>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="text-center py-3">
        <p className="text-xs font-medium text-[#6B6880]">{t('already_have_account')}</p>
        <Link
          href={inviteCode ? `/login?code=${inviteCode}&redirect=${encodeURIComponent(redirectParam || `/join?code=${inviteCode}`)}` : redirectParam ? `/login?redirect=${encodeURIComponent(redirectParam)}` : '/login'}
          className="font-bold text-sm text-[#7C3AED] hover:underline mt-1 inline-block"
        >
          {t('login_link_text')}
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
