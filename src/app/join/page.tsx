'use client';
// src/app/join/page.tsx — Join family via invite link
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { BigButton } from '@/components/ui/BigButton';

function JoinContent() {
  const params = useSearchParams();
  const router = useRouter();
  const code = params.get('code') || '';
  const [status, setStatus] = useState<'checking' | 'ready' | 'joined' | 'error'>('checking');
  const [error, setError] = useState('');
  const [profiles, setProfiles] = useState<any[]>([]);

  useEffect(() => {
    if (!code) { setStatus('error'); setError('No invite code provided'); return; }
    fetch('/api/auth/me')
      .then(r => r.json())
      .then(data => {
        if (data.user) {
          setProfiles(data.profiles || []);
          setStatus('ready');
        } else {
          router.push(`/signup?redirect=/join?code=${code}`);
        }
      })
      .catch(() => setStatus('error'));
  }, [code, router]);

  async function joinWithProfile(profileId: string) {
    const res = await fetch('/api/invites', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, profileId }),
    });
    if (res.ok) {
      setStatus('joined');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to join');
      setStatus('error');
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center justify-center min-h-[85vh] text-center">
      <div className="card p-6 w-full space-y-4">
        <div className="w-16 h-16 rounded-full bg-saathi-warm flex items-center justify-center text-3xl mx-auto shadow-sm">
          🏠
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-saathi-primary">
          Family Join करें
        </h1>

        {status === 'checking' && (
          <p className="text-base text-saathi-muted font-bold">एक पल... Loading</p>
        )}

        {status === 'ready' && (
          <div className="space-y-4 pt-2">
            <div className="p-3.5 rounded-2xl bg-saathi-warm/80 border border-saathi-warmDark">
              <p className="text-xs text-saathi-muted font-bold uppercase tracking-wider">Invite Code</p>
              <p className="text-3xl font-black text-saathi-primary tracking-widest mt-0.5">{code}</p>
            </div>
            <p className="text-base font-bold text-saathi-text">
              किस profile से join करना चाहते हैं?
            </p>
            <div className="space-y-2.5">
              {profiles.map(p => (
                <button
                  key={p.id}
                  onClick={() => joinWithProfile(p.id)}
                  className="w-full p-3.5 rounded-2xl bg-saathi-primarySoft border border-saathi-primary/20 hover:bg-saathi-primary/20 text-saathi-text font-bold text-lg flex items-center justify-between active:scale-[0.98] transition-all min-h-[52px]"
                >
                  <span className="flex items-center gap-2">
                    <span>👤</span>
                    <span>{p.name}</span>
                  </span>
                  <span className="text-saathi-primary font-bold">जुड़ें →</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {status === 'joined' && (
          <div className="space-y-4 py-2">
            <p className="text-2xl font-bold text-saathi-success">✅ Family Join हो गई!</p>
            <p className="text-sm text-saathi-muted">You are now part of this family.</p>
            <BigButton onClick={() => router.push('/home')} fullWidth>
              🏠 Home जाएं
            </BigButton>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-2">
            <p className="text-lg font-bold text-saathi-danger">❌ {error || 'Something went wrong'}</p>
            <BigButton onClick={() => router.push('/')} variant="outline" fullWidth>
              ← वापस जाएं (Home)
            </BigButton>
          </div>
        )}
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-saathi-warm/40 to-saathi-bg px-4 py-6">
      <Suspense fallback={<div className="text-center p-8 text-lg text-saathi-muted">Loading...</div>}>
        <JoinContent />
      </Suspense>
    </div>
  );
}
