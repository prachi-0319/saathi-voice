'use client';
// src/app/join/page.tsx — Join family via invite link
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { BigButton } from '@/components/ui/BigButton';
import { Users, User, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';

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
    <div className="w-full max-w-sm mx-auto flex flex-col items-center justify-center min-h-[85vh] text-center px-4">
      <div className="s-card p-6 w-full space-y-4">
        <div className="w-14 h-14 rounded-full bg-[#FFF5EC] text-[#EA8A3A] flex items-center justify-center mx-auto shadow-sm">
          <Users size={28} />
        </div>
        <h1 className="font-display font-extrabold text-2xl text-[#2B2A33]">
          Family Join करें
        </h1>

        {status === 'checking' && (
          <p className="text-xs font-bold text-[#6B6880]">एक पल... Loading</p>
        )}

        {status === 'ready' && (
          <div className="space-y-4 pt-2">
            <div className="p-3.5 rounded-2xl bg-[#FFF5EC] border border-orange-100">
              <p className="text-[10px] text-[#6B6880] font-bold uppercase tracking-wider">Invite Code</p>
              <p className="text-3xl font-black text-[#EA8A3A] tracking-widest mt-0.5">{code}</p>
            </div>
            <p className="text-sm font-bold text-[#2B2A33]">
              किस profile से join करना चाहते हैं?
            </p>
            <div className="space-y-2.5">
              {profiles.map(p => (
                <button
                  key={p.id}
                  onClick={() => joinWithProfile(p.id)}
                  className="w-full p-3.5 rounded-2xl bg-white hover:bg-purple-50 text-[#2B2A33] font-bold text-base flex items-center justify-between active:scale-[0.98] transition-all min-h-[50px] shadow-sm"
                >
                  <span className="flex items-center gap-2">
                    <User size={18} className="text-[#7C3AED]" />
                    <span>{p.name}</span>
                  </span>
                  <span className="text-[#7C3AED] font-bold text-xs">जुड़ें →</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {status === 'joined' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center mx-auto">
              <CheckCircle2 size={32} />
            </div>
            <p className="font-display font-bold text-xl text-[#166534]">Family Join हो गई!</p>
            <p className="text-xs text-[#6B6880]">You are now part of this family.</p>
            <BigButton onClick={() => router.push('/home')} fullWidth variant="sage">
              Home जाएं
            </BigButton>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-[#FFF1F2] text-[#DC2626] flex items-center justify-center mx-auto">
              <AlertCircle size={32} />
            </div>
            <p className="text-sm font-bold text-[#DC2626]">{error || 'Something went wrong'}</p>
            <BigButton onClick={() => router.push('/')} variant="outline" fullWidth>
              वापस जाएं (Home)
            </BigButton>
          </div>
        )}
      </div>
    </div>
  );
}

export default function JoinPage() {
  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-x-hidden" style={{ background: 'var(--c-canvas)' }}>
      <div className="ambient-bg" aria-hidden />
      <div className="relative z-10 w-full max-w-[480px]">
        <Suspense fallback={<div className="text-center p-8 text-sm text-[#6B6880]">Loading...</div>}>
          <JoinContent />
        </Suspense>
      </div>
    </div>
  );
}
