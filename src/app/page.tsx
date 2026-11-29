'use client';
// src/app/page.tsx - Landing / Onboarding screen
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function WelcomePage() {
  const router = useRouter();

  useEffect(() => {
    // If user already has an active session, send them to home
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (data.user) router.replace('/home');
      })
      .catch(() => {});
  }, [router]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-saathi-warm/60 via-saathi-bg to-saathi-bg flex flex-col items-center justify-between px-4 py-8 safe-top safe-bottom">
      {/* Top Header & Branding */}
      <div className="w-full max-w-sm text-center pt-4">
        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-white shadow-gentle mb-4 text-4xl">
          🌸
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-saathi-primary tracking-tight">
          Saathi
        </h1>
        <p className="text-xl sm:text-2xl text-saathi-text font-bold mt-2">
          Your voice companion
        </p>
        <p className="text-base text-saathi-muted mt-1">
          बोलकर सब कुछ करें • Daily voice assistant for elders
        </p>
      </div>

      {/* Main Options: Two Large Pastel Cards */}
      <div className="w-full max-w-sm space-y-4 my-6">
        <Link
          href="/signup?type=family"
          className="group block p-5 rounded-3xl bg-saathi-primarySoft border border-saathi-primary/25 shadow-gentle active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-3xl shadow-sm flex-shrink-0">
              👨‍👩‍👧‍👦
            </div>
            <div className="flex-1 text-left min-w-0">
              <h2 className="text-xl font-bold text-saathi-primary leading-snug">
                परिवार के लिए
              </h2>
              <p className="text-base text-saathi-muted mt-0.5 font-medium">
                Family Account (Parents, Elders)
              </p>
            </div>
            <span className="text-saathi-primary text-2xl font-bold">→</span>
          </div>
        </Link>

        <Link
          href="/signup?type=individual"
          className="group block p-5 rounded-3xl bg-saathi-secondarySoft border border-saathi-secondary/25 shadow-gentle active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-3xl shadow-sm flex-shrink-0">
              👤
            </div>
            <div className="flex-1 text-left min-w-0">
              <h2 className="text-xl font-bold text-saathi-secondary leading-snug">
                अपने लिए
              </h2>
              <p className="text-base text-saathi-muted mt-0.5 font-medium">
                Individual Account
              </p>
            </div>
            <span className="text-saathi-secondary text-2xl font-bold">→</span>
          </div>
        </Link>
      </div>

      {/* Login & Demo shortcuts */}
      <div className="w-full max-w-sm space-y-4 text-center">
        <div className="p-4 rounded-3xl bg-white border border-saathi-border/60 shadow-gentle-card">
          <p className="text-saathi-muted text-base font-medium">पहले से खाता है? Already have an account?</p>
          <Link
            href="/login"
            className="inline-block mt-2 text-saathi-primary text-xl font-bold hover:underline"
          >
            Login करें →
          </Link>
        </div>

        <Link
          href="/login?demo=1"
          className="btn-outline w-full text-center block text-lg font-bold"
        >
          ✨ 1-Click Demo Login (Sharma Parivar)
        </Link>
      </div>
    </div>
  );
}
