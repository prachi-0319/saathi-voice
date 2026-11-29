'use client';
// src/app/(app)/family/add-member/page.tsx — Clean, accessible Add Member screen with reactive i18n
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { BigButton } from '@/components/ui/BigButton';
import { useTranslation } from '@/contexts/LanguageContext';
import { UserPlus, User, Shield, Languages, Check, ArrowLeft } from 'lucide-react';

export default function AddMemberPage() {
  const router = useRouter();
  const { t, language: currentLang, supportedLanguages } = useTranslation();
  const [profile, setProfile] = useState<any>(null);
  const [name, setName] = useState('');
  const [role, setRole] = useState('grandparent');
  const [language, setLanguage] = useState(currentLang || 'hi-IN');
  const [adding, setAdding] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = sessionStorage.getItem('activeProfile');
    if (!stored) { router.push('/home'); return; }
    const p = JSON.parse(stored);
    setProfile(p);
    if (!p.family_id) {
      router.push('/home');
      return;
    }
    if (p.language) {
      setLanguage(p.language);
    }
  }, [router]);

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !profile?.family_id) return;
    setAdding(true);
    setError('');

    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          role,
          language,
          familyId: profile.family_id,
        }),
      });

      if (res.ok) {
        setSuccess(t('member_added_success', { name: name.trim() }));
        setName('');
      } else {
        const data = await res.json();
        setError(data.error || 'Failed to add member');
      }
    } catch {
      setError('Connection error');
    } finally {
      setAdding(false);
    }
  }

  const roleOptions = [
    { value: 'grandparent', label: t('role_grandparent') },
    { value: 'parent', label: t('role_parent') },
    { value: 'child', label: t('role_child') },
    { value: 'other', label: t('role_other') },
  ];

  if (!profile) return null;

  return (
    <AppShell profileName={profile.name} onBack={() => router.push('/family')} title={t('add_member_btn')} accent="accent-peach">
      <div className="space-y-4 pb-10">
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 sm:p-6 shadow-[0_8px_30px_rgba(0,0,0,0.04)]">
          <div className="text-center mb-5">
            <div className="w-12 h-12 rounded-full bg-[#FFF5EC] text-[#EA8A3A] flex items-center justify-center mx-auto mb-2 shadow-sm">
              <UserPlus size={24} />
            </div>
            <h2 className="font-display font-black text-xl text-[#2B2A33]">
              {t('add_member_screen_title')}
            </h2>
            <p className="text-xs text-[#6B6880] mt-0.5">
              {t('add_member_screen_sub')}
            </p>
          </div>

          {success ? (
            <div className="space-y-3 p-5 rounded-2xl bg-[#F0FDF4] text-center shadow-xs">
              <p className="text-[#166534] text-base font-bold">✓ {success}</p>
              <BigButton onClick={() => setSuccess('')} variant="outline" fullWidth>
                {t('add_another')}
              </BigButton>
              <BigButton onClick={() => router.push('/family')} fullWidth variant="primary">
                {t('view_family')}
              </BigButton>
            </div>
          ) : (
            <form onSubmit={addMember} className="space-y-4">
              <div>
                <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                  <User size={14} className="text-[#6B6880]" />
                  <span>{t('name_label')}</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={t('member_name_placeholder')}
                  className="input bg-white/70 shadow-[0_2px_8px_rgba(43,42,51,0.03)] focus:bg-white"
                  required
                />
              </div>

              <div>
                <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                  <Shield size={14} className="text-[#6B6880]" />
                  <span>{t('role_label')}</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {roleOptions.map(r => (
                    <button
                      key={r.value}
                      type="button"
                      onClick={() => setRole(r.value)}
                      className={`
                        py-2.5 px-3 rounded-2xl text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1
                        ${role === r.value
                          ? 'bg-[#EA8A3A] text-white shadow-[0_4px_12px_rgba(234,138,58,0.25)]'
                          : 'bg-white/80 text-[#6B6880] hover:bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)]'
                        }
                      `}
                    >
                      {role === r.value && <Check size={14} strokeWidth={2.5} />}
                      <span className="truncate">{r.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="input-label flex items-center gap-1.5 text-xs font-semibold text-[#6B6880] mb-1.5">
                  <Languages size={14} className="text-[#6B6880]" />
                  <span>{t('pref_lang_label')}</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {supportedLanguages.slice(0, 4).map(l => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLanguage(l.code)}
                      className={`
                        py-2.5 px-3 rounded-2xl text-xs font-bold transition-all min-h-[44px] flex items-center justify-center gap-1
                        ${language === l.code
                          ? 'bg-[#EA8A3A] text-white shadow-[0_4px_12px_rgba(234,138,58,0.25)]'
                          : 'bg-white/80 text-[#6B6880] hover:bg-white shadow-[0_1px_4px_rgba(0,0,0,0.02)]'
                        }
                      `}
                    >
                      {language === l.code && <Check size={14} strokeWidth={2.5} />}
                      <span className="truncate">{l.nativeName}</span>
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-2xl bg-red-50 text-red-700 text-xs font-semibold">
                  <span>{error}</span>
                </div>
              )}

              <div className="pt-2">
                <BigButton type="submit" fullWidth disabled={adding} variant="peach">
                  {adding ? t('adding_member') : t('add_member_btn')}
                </BigButton>
              </div>
            </form>
          )}
        </div>
      </div>
    </AppShell>
  );
}
