'use client';
// src/components/layout/AppShell.tsx
import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface AppShellProps {
  children: React.ReactNode;
  profileName?: string;
  onBack?: () => void;
  title?: string;
}

export function AppShell({ children, profileName, onBack, title }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-saathi-bg flex flex-col safe-top">
      {/* Header */}
      <header className="bg-saathi-primary text-white px-4 py-3 flex items-center gap-3 shadow-md min-h-[72px]">
        {onBack && (
          <button
            onClick={onBack}
            className="min-h-[64px] min-w-[64px] flex items-center justify-center rounded-2xl bg-white/20 text-3xl font-bold active:scale-95 transition-all"
            aria-label="Back"
          >
            ←
          </button>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold leading-tight">
            {title || 'Saathi'}
          </h1>
          {profileName && (
            <p className="text-white/90 text-xl font-medium">{profileName} ji</p>
          )}
        </div>
        <Link
          href="/home"
          className="min-h-[64px] min-w-[64px] flex items-center justify-center rounded-2xl bg-white/20 text-3xl active:scale-95 transition-all"
          aria-label="Home"
        >
          🏠
        </Link>
      </header>

      {/* Main content */}
      <main className="flex-1 page-container pb-8">
        {children}
      </main>

      {/* Bottom nav */}
      <nav className="bg-saathi-card border-t-2 border-saathi-border safe-bottom shadow-lg">
        <div className="flex">
          {[
            { href: '/talk', icon: '🎙', label: 'बात करें' },
            { href: '/reminders', icon: '💊', label: 'दवाई' },
            { href: '/family', icon: '👥', label: 'परिवार' },
            { href: '/emergency', icon: '🆘', label: 'मदद' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`flex-1 flex flex-col items-center justify-center py-2 min-h-[72px] transition-colors
                ${pathname.includes(item.href)
                  ? 'text-saathi-primary bg-saathi-warm font-bold border-t-4 border-saathi-primary'
                  : 'text-saathi-muted font-medium'
                }`}
            >
              <span className="text-3xl">{item.icon}</span>
              <span className="text-xl leading-none mt-1">{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
