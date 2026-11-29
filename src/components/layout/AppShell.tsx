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
    <div className="min-h-screen bg-saathi-bg flex flex-col safe-top overflow-x-hidden">
      {/* Top Header - Soft, rounded, friendly */}
      <header className="bg-gradient-to-r from-[#F07A48] to-[#F3895A] text-white px-4 py-3 shadow-gentle rounded-b-3xl">
        <div className="max-w-md mx-auto w-full flex items-center justify-between gap-2.5">
          {onBack ? (
            <button
              onClick={onBack}
              className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/20 hover:bg-white/30 text-2xl font-bold active:scale-95 transition-all flex-shrink-0"
              aria-label="Back"
            >
              ←
            </button>
          ) : (
            <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/15 text-2xl flex-shrink-0">
              🌸
            </div>
          )}

          <div className="flex-1 text-center min-w-0 px-1">
            <h1 className="text-xl sm:text-2xl font-bold leading-tight truncate">
              {title || 'Saathi'}
            </h1>
            {profileName && (
              <span className="inline-block bg-white/20 text-white text-xs sm:text-sm font-semibold px-2.5 py-0.5 rounded-full mt-0.5 truncate max-w-[180px]">
                {profileName} जी
              </span>
            )}
          </div>

          <Link
            href="/home"
            className="w-12 h-12 flex items-center justify-center rounded-2xl bg-white/20 hover:bg-white/30 text-2xl active:scale-95 transition-all flex-shrink-0"
            aria-label="Home"
          >
            🏠
          </Link>
        </div>
      </header>

      {/* Main content - 375px mobile first */}
      <main className="flex-1 page-container">
        {children}
      </main>

      {/* Bottom nav - Soft rounded navigation with pastel active indicator */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-saathi-border/60 safe-bottom shadow-[0_-4px_20px_rgba(0,0,0,0.04)] rounded-t-3xl">
        <div className="max-w-md mx-auto flex items-center justify-around px-2 py-1.5">
          {[
            { href: '/talk', icon: '🎙️', label: 'बात करें' },
            { href: '/reminders', icon: '💊', label: 'दवाई' },
            { href: '/family', icon: '👥', label: 'परिवार' },
            { href: '/emergency', icon: '🆘', label: 'मदद' },
          ].map((item) => {
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`
                  flex-1 flex flex-col items-center justify-center py-1.5 px-1 rounded-2xl min-h-[58px] transition-all
                  ${isActive
                    ? 'bg-saathi-primarySoft text-saathi-primary font-bold shadow-sm'
                    : 'text-saathi-muted hover:text-saathi-text font-medium'
                  }
                `}
              >
                <span className="text-2xl leading-none">{item.icon}</span>
                <span className="text-xs sm:text-sm font-bold mt-1 leading-tight tracking-tight">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
