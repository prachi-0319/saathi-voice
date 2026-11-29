'use client';
// src/app/page.tsx - Landing / Welcome screen
import Link from 'next/link';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function WelcomePage() {
  const router = useRouter();

  useEffect(() => {
    // Check if already logged in
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (data.user) router.replace('/home');
      })
      .catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-b from-saathi-warm to-saathi-bg flex flex-col items-center justify-center px-6 py-12">
      {/* Logo area */}
      <div className="text-center mb-10">
        <div className="text-8xl mb-4">🌸</div>
        <h1 className="text-5xl font-bold text-saathi-primary mb-2">Saathi</h1>
        <p className="text-2xl text-saathi-muted mt-3 font-medium">
          Your voice companion
        </p>
      </div>

      {/* Sign up options */}
      <div className="w-full max-w-sm space-y-4">
        <Link href="/signup?type=family" className="btn-primary w-full text-center block min-h-[68px]">
          <span className="text-3xl">👨‍👩‍👧‍👦</span>
          <span className="ml-3 font-bold text-2xl">परिवार के लिए<br /><span className="text-[22px] font-normal">Family Account</span></span>
        </Link>

        <Link href="/signup?type=individual" className="btn-secondary w-full text-center block min-h-[68px]">
          <span className="text-3xl">👤</span>
          <span className="ml-3 font-bold text-2xl">अपने लिए<br /><span className="text-[22px] font-normal">Individual Account</span></span>
        </Link>

        <div className="text-center pt-2">
          <p className="text-saathi-muted text-xl">पहले से account है?</p>
          <Link href="/login" className="text-saathi-primary text-2xl font-bold underline mt-1 block">
            Login करें
          </Link>
        </div>

        {/* Demo shortcut */}
        <div className="border-t-2 border-saathi-border pt-4 text-center">
          <p className="text-saathi-muted text-xl mb-2 font-medium">Demo Account</p>
          <Link href="/login?demo=1" className="btn-outline w-full block text-center min-h-[64px] text-2xl font-bold">
            Demo Login
          </Link>
        </div>
      </div>
    </div>
  );
}
