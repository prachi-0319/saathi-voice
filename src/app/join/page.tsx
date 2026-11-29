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
    if (!code) { setStatus('error'); setError('No invite code'); return; }
    // Check if logged in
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
  }, [code]);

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
    <div className="min-h-screen bg-saathi-bg px-6 py-10 max-w-sm mx-auto">
      <div className="text-center mb-8">
        <div className="text-6xl mb-4">🏠</div>
        <h1 className="text-3xl font-bold text-saathi-primary">Family Join करें</h1>
      </div>

      {status === 'checking' && (
        <div className="text-center"><p className="text-2xl text-saathi-muted">Loading...</p></div>
      )}

      {status === 'ready' && (
        <div className="space-y-4">
          <p className="text-xl text-saathi-text text-center">
            Invite Code: <strong className="text-saathi-primary">{code}</strong>
          </p>
          <p className="text-xl text-saathi-muted text-center">किस profile से join करें?</p>
          {profiles.map(p => (
            <BigButton key={p.id} onClick={() => joinWithProfile(p.id)} fullWidth>
              👤 {p.name}
            </BigButton>
          ))}
        </div>
      )}

      {status === 'joined' && (
        <div className="text-center space-y-4">
          <p className="text-3xl font-bold text-green-700">✅ Family Join हो गई!</p>
          <BigButton onClick={() => router.push('/home')} fullWidth>
            🏠 Home जाएं
          </BigButton>
        </div>
      )}

      {status === 'error' && (
        <div className="text-center space-y-4">
          <p className="text-2xl text-red-600">❌ {error || 'Something went wrong'}</p>
          <BigButton onClick={() => router.push('/')} variant="outline" fullWidth>
            ← Home
          </BigButton>
        </div>
      )}
    </div>
  );
}

export default function JoinPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-saathi-bg flex items-center justify-center p-6 text-2xl text-saathi-muted">Loading...</div>}>
      <JoinContent />
    </Suspense>
  );
}
