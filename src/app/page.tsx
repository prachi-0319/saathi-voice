'use client';
// src/app/page.tsx — Landing / Onboarding
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Users, User, ChevronRight, Globe } from 'lucide-react';
import { useAppearance, FONT_SCALE_LABELS, FontScale } from '@/contexts/AppearanceContext';
import { useTranslation } from '@/contexts/LanguageContext';

const SCALE_ORDER: FontScale[] = ['normal', 'large', 'xl'];

export default function WelcomePage() {
  const router = useRouter();
  const { fontScale, setFontScale } = useAppearance();
  const { language, setLanguage, supportedLanguages, t } = useTranslation();

  useEffect(() => {
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => { if (data.user) router.replace('/home'); })
      .catch(() => {});
  }, [router]);

  function cycleScale() {
    const idx = SCALE_ORDER.indexOf(fontScale);
    setFontScale(SCALE_ORDER[(idx + 1) % SCALE_ORDER.length]);
  }

  return (
    <div
      className="relative min-h-screen w-full max-w-[480px] mx-auto flex flex-col items-center overflow-x-hidden"
      style={{ background: 'var(--c-canvas)' }}
      suppressHydrationWarning
    >
      {/* Ambient bg */}
      <div className="ambient-bg" aria-hidden />

      {/* Top Header: Language Picker + Aa toggle */}
      <div className="relative z-10 w-full flex items-center justify-between px-5 pt-5 pb-0">
        {/* Language selector pills */}
        <div className="flex items-center gap-1 p-1 rounded-full bg-white/80 backdrop-blur-md shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
          <Globe size={13} className="text-[#6B6880] ml-1.5 mr-0.5" />
          {supportedLanguages.slice(0, 3).map(lang => (
            <button
              key={lang.code}
              onClick={() => setLanguage(lang.code)}
              className={`px-2.5 py-1 rounded-full text-xs font-bold transition-all ${
                language === lang.code
                  ? 'bg-[#E0E7FF] text-[#4338CA] shadow-xs'
                  : 'text-[#6B6880] hover:text-[#2B2A33]'
              }`}
            >
              {lang.nativeName}
            </button>
          ))}
        </div>

        {/* Aa font size toggle */}
        <button
          onClick={cycleScale}
          className="btn-ghost btn-sm"
          aria-label={`Text size: ${FONT_SCALE_LABELS[fontScale].label}. Tap to change.`}
          style={{ fontSize: 12, fontWeight: 700, minHeight: 36, padding: '0 12px' }}
        >
          {FONT_SCALE_LABELS[fontScale].display}
        </button>
      </div>

      {/* Hero */}
      <div className="relative z-10 flex flex-col items-center text-center px-6 pt-7 pb-6">
        <SaathiLogoLarge />
        <h1
          className="mt-5 font-display font-black"
          style={{ fontFamily: 'Nunito, system-ui', fontSize: 'var(--t-4xl)', color: 'var(--c-ink)', lineHeight: 1.1 }}
        >
          Saathi
        </h1>
        <p
          className="mt-2 font-semibold"
          style={{ fontSize: 'var(--t-lg)', color: 'var(--c-muted)' }}
        >
          {t('tagline')}
        </p>
        <p
          className="mt-1 font-medium"
          style={{ fontSize: 'var(--t-sm)', color: 'var(--c-muted)' }}
        >
          {t('landing_hero_sub')}
        </p>
      </div>

      {/* Account type cards */}
      <div className="relative z-10 w-full px-5 space-y-4 pb-6">
        <Link
          href="/signup?type=family"
          className="block s-card active:scale-[0.98] transition-transform"
          style={{ textDecoration: 'none' }}
        >
          <div className="flex items-center gap-4">
            <div
              className="flex items-center justify-center rounded-3xl flex-shrink-0"
              style={{ width: 56, height: 56, background: 'rgba(253,186,116,0.2)' }}
            >
              <Users size={28} color="#EA8A3A" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <h2
                className="font-display font-bold leading-snug"
                style={{ fontFamily: 'Nunito, system-ui', fontSize: 'var(--t-xl)', color: 'var(--c-ink)' }}
              >
                {t('landing_family_title')}
              </h2>
              <p style={{ fontSize: 'var(--t-sm)', color: 'var(--c-muted)' }}>
                {t('landing_family_sub')}
              </p>
            </div>
            <ChevronRight size={20} color="var(--c-muted)" strokeWidth={2} />
          </div>
        </Link>

        <Link
          href="/signup?type=individual"
          className="block s-card active:scale-[0.98] transition-transform"
          style={{ textDecoration: 'none' }}
        >
          <div className="flex items-center gap-4">
            <div
              className="flex items-center justify-center rounded-3xl flex-shrink-0"
              style={{ width: 56, height: 56, background: 'rgba(186,230,253,0.25)' }}
            >
              <User size={28} color="#0EA5E9" strokeWidth={1.75} />
            </div>
            <div className="flex-1 min-w-0">
              <h2
                className="font-display font-bold leading-snug"
                style={{ fontFamily: 'Nunito, system-ui', fontSize: 'var(--t-xl)', color: 'var(--c-ink)' }}
              >
                {t('landing_individual_title')}
              </h2>
              <p style={{ fontSize: 'var(--t-sm)', color: 'var(--c-muted)' }}>
                {t('landing_individual_sub')}
              </p>
            </div>
            <ChevronRight size={20} color="var(--c-muted)" strokeWidth={2} />
          </div>
        </Link>
      </div>

      {/* Login */}
      <div className="relative z-10 w-full px-5 pb-10 text-center">
        <p style={{ fontSize: 'var(--t-sm)', color: 'var(--c-muted)' }}>
          {t('landing_already_account')}
        </p>
        <Link
          href="/login"
          className="inline-block mt-1 font-semibold"
          style={{ fontSize: 'var(--t-base)', color: '#7C3AED' }}
        >
          {t('landing_login_btn')}
        </Link>

        <div className="mt-5">
          <Link
            href="/login?demo=1"
            className="btn btn-ghost w-full"
            style={{ maxWidth: '100%', fontSize: 'var(--t-sm)', justifyContent: 'center' }}
          >
            {t('landing_try_demo')}
          </Link>
        </div>

        <div className="mt-6 pt-3">
          <Link
            href="/faq"
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6B6880] hover:text-[#2B2A33] transition-colors py-1 px-3 rounded-full bg-white/60 shadow-xs"
          >
            <span>💡 {t('warning_autotranslate_title')} • {t('faq_btn_label')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

function SaathiLogoLarge() {
  const r = 36;
  const cx = 50; const cy = 50;
  return (
    <svg width={100} height={100} viewBox="0 0 100 100" fill="none" aria-label="Saathi logo" role="img">
      <defs>
        <radialGradient id="lg-bg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FDBA74" />
        </radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={r} fill="url(#lg-bg)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        const ex = cx + (r + 10) * Math.cos(rad);
        const ey = cy + (r + 10) * Math.sin(rad);
        return (
          <ellipse
            key={i}
            cx={ex} cy={ey}
            rx={6} ry={9}
            fill="rgba(255,255,255,0.6)"
            transform={`rotate(${deg} ${ex} ${ey})`}
          />
        );
      })}
      <circle cx={cx} cy={cy} r={r * 0.75} fill="white" opacity={0.9} />
      <circle cx={cx - 7} cy={cy - 4} r={3} fill="#2B2A33" />
      <circle cx={cx + 7} cy={cy - 4} r={3} fill="#2B2A33" />
      <path
        d={`M ${cx - 9} ${cy + 6} Q ${cx} ${cy + 14} ${cx + 9} ${cy + 6}`}
        stroke="#2B2A33" strokeWidth={2.5} fill="none" strokeLinecap="round"
      />
    </svg>
  );
}
