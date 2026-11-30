'use client';
// src/app/join/page.tsx — Join family via invite link with reactive i18n
import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { BigButton } from '@/components/ui/BigButton';
import { Users, User, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { useTranslation } from '@/contexts/LanguageContext';

function JoinContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { t } = useTranslation();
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
          router.push(`/signup?redirect=/join?code=${code}&code=${code}`);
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
      const data = await res.json();
      // Update sessionStorage activeProfile with family_id so it connects immediately
      const stored = sessionStorage.getItem('activeProfile');
      if (stored) {
        const p = JSON.parse(stored);
        p.family_id = data.family?.id;
        sessionStorage.setItem('activeProfile', JSON.stringify(p));
      }
      setStatus('joined');
    } else {
      const data = await res.json();
      setError(data.error || 'Failed to join');
      setStatus('error');
    }
  }

  return (
    <div className="w-full max-w-sm mx-auto flex flex-col items-center justify-center min-h-[85vh] text-center px-4">
      <div className="bg-white/80 backdrop-blur-md rounded-3xl p-6 w-full space-y-4 shadow-[0_12px_40px_rgba(43,42,51,0.04)]">
        <div className="w-14 h-14 rounded-3xl bg-[#FFF5EC] text-[#EA8A3A] flex items-center justify-center mx-auto shadow-sm">
          <Users size={28} />
        </div>
        <h1 className="font-display font-black text-2xl text-[#2B2A33]">
          {t('join_title')}
        </h1>

        {status === 'checking' && (
          <p className="text-xs font-bold text-[#6B6880]">{t('loading')}</p>
        )}

        {status === 'ready' && (
          <div className="space-y-4 pt-2">
            <div className="p-4 rounded-2xl bg-[#FFF5EC] shadow-xs">
              <p className="text-[10px] text-[#6B6880] font-bold uppercase tracking-wider">{t('invite_code_label')}</p>
              <p className="text-3xl font-black text-[#EA8A3A] tracking-widest mt-0.5">{code}</p>
            </div>
            <p className="text-sm font-bold text-[#2B2A33]">
              {t('join_which_profile')}
            </p>
            <div className="space-y-2.5">
              {profiles.map(p => (
                <button
                  key={p.id}
                  onClick={() => joinWithProfile(p.id)}
                  className="w-full p-3.5 rounded-2xl bg-white hover:bg-purple-50 text-[#2B2A33] font-bold text-base flex items-center justify-between active:scale-[0.98] transition-all min-h-[50px] shadow-[0_2px_8px_rgba(0,0,0,0.03)]"
                >
                  <span className="flex items-center gap-2">
                    <User size={18} className="text-[#7C3AED]" />
                    <span>{p.name}</span>
                  </span>
                  <span className="text-[#7C3AED] font-bold text-xs">{t('join_btn')}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {status === 'joined' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center mx-auto shadow-xs">
              <CheckCircle2 size={32} />
            </div>
            <p className="font-display font-bold text-xl text-[#166534]">{t('join_success_title')}</p>
            <p className="text-xs text-[#6B6880]">{t('join_success_sub')}</p>
            <BigButton onClick={() => router.push('/home')} fullWidth variant="sage">
              {t('go_home')}
            </BigButton>
          </div>
        )}

        {status === 'error' && (
          <div className="space-y-4 py-2">
            <div className="w-12 h-12 rounded-full bg-[#FFF1F2] text-[#DC2626] flex items-center justify-center mx-auto shadow-xs">
              <AlertCircle size={32} />
            </div>
            <p className="text-sm font-bold text-[#DC2626]">{error || 'Something went wrong'}</p>
            <BigButton onClick={() => router.push('/')} variant="outline" fullWidth>
              {t('go_home')}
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
