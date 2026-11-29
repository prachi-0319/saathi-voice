'use client';
// src/components/layout/AppShell.tsx
// 5-tab floating navigation: Talk, Medicine, Family, Feed, Help
// Top bar: Tapping avatar opens Profile (with settings inside) + Aa quick scale

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, Mic, Pill, Users, MessageSquare, AlertCircle } from 'lucide-react';
import { useAppearance, FONT_SCALE_LABELS, FontScale } from '@/contexts/AppearanceContext';
import { useTranslation } from '@/contexts/LanguageContext';

interface AppShellProps {
  children: React.ReactNode;
  profileName?: string;
  onBack?: () => void;
  title?: string;
  /** accent-* class to override per-screen accent color */
  accent?: 'accent-lavender' | 'accent-sage' | 'accent-peach' | 'accent-butter' | 'accent-powder' | 'accent-coral';
  /** Hide the bottom tab bar (e.g. SOS screen) */
  hideNav?: boolean;
  /** Show Aa toggle in top bar */
  showAaToggle?: boolean;
}

const SCALE_ORDER: FontScale[] = ['normal', 'large', 'xl'];

export function AppShell({
  children,
  profileName,
  onBack,
  title,
  accent = 'accent-lavender',
  hideNav = false,
  showAaToggle = true,
}: AppShellProps) {
  const pathname = usePathname();
  const { fontScale, setFontScale } = useAppearance();
  const { t, language } = useTranslation();
  const isEn = language?.startsWith('en');

  function cycleScale() {
    const idx = SCALE_ORDER.indexOf(fontScale);
    setFontScale(SCALE_ORDER[(idx + 1) % SCALE_ORDER.length]);
  }

  const initial = (profileName?.trim().charAt(0) || 'S').toUpperCase();

  const NAV_ITEMS = [
    { href: '/talk',      icon: Mic,           label: t('nav_talk')     },
    { href: '/reminders', icon: Pill,          label: t('nav_medicine') },
    { href: '/family',    icon: Users,         label: t('nav_family')   },
    { href: '/feed',      icon: MessageSquare, label: t('nav_feed')     },
    { href: '/emergency', icon: AlertCircle,   label: t('nav_help')     },
  ];

  return (
    <div className={`app-frame ${accent}`}>
      {/* Ambient background gradient */}
      <div className="ambient-bg" aria-hidden />

      {/* ── Top Bar ─────────────────────────────────────────────── */}
      <header className="top-bar min-h-[70px] py-3 px-3 sm:px-4 flex items-center justify-between">
        {/* Left: Back or Logo */}
        {onBack ? (
          <button
            onClick={onBack}
            className="top-bar-btn mr-1 flex-shrink-0"
            aria-label="Back"
          >
            <ChevronLeft size={22} strokeWidth={2} />
          </button>
        ) : (
          <div className="flex-shrink-0">
            <SaathiMark size={28} />
          </div>
        )}

        {/* Center: Title + profile badge */}
        <div className="flex-1 min-w-0 px-2 py-0.5 flex flex-col items-center justify-center text-center">
          <h1
            className="font-display font-bold leading-tight sm:leading-snug truncate max-w-full"
            style={{ fontSize: 'var(--t-lg)', color: 'var(--c-ink)' }}
          >
            {title || t('app_title')}
          </h1>
          {profileName && (
            <p
              className="truncate max-w-full font-medium"
              style={{ fontSize: 'var(--t-xs)', color: 'var(--c-muted)', lineHeight: 1.35, marginTop: '2px' }}
            >
              {profileName}{isEn ? '' : (' ' + t('honorific_suffix'))}
            </p>
          )}
        </div>

        {/* Right: Aa toggle & Profile Avatar (tapping avatar opens profile) */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {showAaToggle && (
            <button
              onClick={cycleScale}
              className="top-bar-btn font-bold"
              aria-label={`Text size: ${FONT_SCALE_LABELS[fontScale].label}. Tap to cycle.`}
              style={{ fontSize: 'var(--t-xs)', color: 'var(--c-muted)', minWidth: 38, fontWeight: 700 }}
            >
              {FONT_SCALE_LABELS[fontScale].display}
            </button>
          )}

          {/* Profile Avatar Button: Tapping opens Profile & Settings */}
          <Link
            href="/profile"
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FDBA74] to-[#F472B6] text-white flex items-center justify-center font-bold text-xs shadow-sm active:scale-95 hover:scale-105 transition-all flex-shrink-0"
            aria-label={`Open profile for ${profileName || 'user'}`}
          >
            {initial}
          </Link>
        </div>
      </header>

      {/* ── Main content ────────────────────────────────────────── */}
      <main
        className="relative z-10 flex-1 overflow-x-hidden"
        style={{ paddingBottom: hideNav ? 24 : 96 }}
      >
        <div className="page-container page-enter">
          {children}
        </div>
      </main>

      {/* ── Floating Bottom Nav (5 Tabs: Talk, Medicine, Family, Feed, Help) ── */}
      {!hideNav && (
        <nav className="tab-bar" aria-label="Main navigation">
          <div className="tab-bar-inner">
            {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
              const isActive = pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`tab-item ${isActive ? 'active' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={20} strokeWidth={1.75} />
                  <span className="truncate">{label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}

// ── Saathi logo mark (smiling sun SVG) ───────────────────────────────
function SaathiMark({ size = 32 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      aria-label="Saathi"
      role="img"
    >
      <defs>
        <radialGradient id="sm-bg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FDBA74" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#sm-bg)" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, i) => (
        <ellipse
          key={i}
          cx={24 + 16 * Math.cos((deg * Math.PI) / 180)}
          cy={24 + 16 * Math.sin((deg * Math.PI) / 180)}
          rx="4"
          ry="6"
          fill="rgba(255,255,255,0.65)"
          transform={`rotate(${deg} ${24 + 16 * Math.cos((deg * Math.PI) / 180)} ${24 + 16 * Math.sin((deg * Math.PI) / 180)})`}
        />
      ))}
      <circle cx="24" cy="24" r="12" fill="white" opacity="0.9" />
      <circle cx="20.5" cy="22" r="1.6" fill="#2B2A33" />
      <circle cx="27.5" cy="22" r="1.6" fill="#2B2A33" />
      <path d="M 19.5 26 Q 24 30 28.5 26" stroke="#2B2A33" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
