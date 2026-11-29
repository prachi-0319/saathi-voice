'use client';
// src/components/layout/AppShell.tsx
// New design: slim top bar + floating bottom tab bar + ambient bg + font-scale Aa toggle

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronLeft, Home, Mic, Pill, Users, AlertCircle, Settings } from 'lucide-react';
import { useAppearance, FONT_SCALE_LABELS, FontScale } from '@/contexts/AppearanceContext';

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

const NAV_ITEMS = [
  { href: '/talk',      icon: Mic,         label: 'बात करें'  },
  { href: '/reminders', icon: Pill,        label: 'दवाई'       },
  { href: '/family',    icon: Users,       label: 'परिवार'     },
  { href: '/emergency', icon: AlertCircle, label: 'मदद'        },
];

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

  function cycleScale() {
    const idx = SCALE_ORDER.indexOf(fontScale);
    setFontScale(SCALE_ORDER[(idx + 1) % SCALE_ORDER.length]);
  }

  return (
    <div className={`app-frame ${accent}`}>
      {/* Ambient background gradient */}
      <div className="ambient-bg" aria-hidden />

      {/* ── Top Bar ─────────────────────────────────────────────── */}
      <header className="top-bar">
        {/* Left: Back or Logo */}
        {onBack ? (
          <button
            onClick={onBack}
            className="top-bar-btn mr-1"
            aria-label="Back"
          >
            <ChevronLeft size={22} strokeWidth={2} />
          </button>
        ) : (
          <SaathiMark size={28} />
        )}

        {/* Center: Title + profile badge */}
        <div className="flex-1 text-center min-w-0 px-2">
          <h1
            className="font-display font-bold leading-tight truncate"
            style={{ fontSize: 'var(--t-lg)', color: 'var(--c-ink)', fontFamily: 'Nunito, system-ui, sans-serif' }}
          >
            {title || 'Saathi'}
          </h1>
          {profileName && (
            <p
              className="truncate"
              style={{ fontSize: 'var(--t-xs)', color: 'var(--c-muted)', lineHeight: 1.3 }}
            >
              {profileName} जी
            </p>
          )}
        </div>

        {/* Right: Aa toggle & Settings */}
        <div className="flex items-center gap-1">
          {showAaToggle && (
            <button
              onClick={cycleScale}
              className="top-bar-btn text-xs font-bold"
              aria-label={`Text size: ${FONT_SCALE_LABELS[fontScale].label}. Tap to cycle.`}
              style={{ fontSize: 11, color: 'var(--c-muted)', minWidth: 36, fontWeight: 700 }}
            >
              {FONT_SCALE_LABELS[fontScale].display}
            </button>
          )}
          <Link
            href="/settings"
            className="top-bar-btn text-xs"
            aria-label="Settings"
          >
            <Settings size={18} strokeWidth={2} />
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

      {/* ── Floating Bottom Nav ─────────────────────────────────── */}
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
                  <Icon size={22} strokeWidth={1.75} />
                  <span>{label}</span>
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
      {/* Warm gradient bg circle */}
      <defs>
        <radialGradient id="sm-bg" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FDE68A" />
          <stop offset="100%" stopColor="#FDBA74" />
        </radialGradient>
      </defs>
      <circle cx="24" cy="24" r="22" fill="url(#sm-bg)" />
      {/* Petal ring */}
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
      {/* Face */}
      <circle cx="24" cy="24" r="12" fill="white" opacity="0.9" />
      {/* Eyes */}
      <circle cx="20.5" cy="22" r="1.6" fill="#2B2A33" />
      <circle cx="27.5" cy="22" r="1.6" fill="#2B2A33" />
      {/* Smile */}
      <path d="M 19.5 26 Q 24 30 28.5 26" stroke="#2B2A33" strokeWidth="1.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}
