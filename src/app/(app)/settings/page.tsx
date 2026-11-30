'use client';
// src/app/(app)/settings/page.tsx — Settings, Accessibility Controls & Escalation Simulator
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useAppearance, FontScale } from '@/contexts/AppearanceContext';
import { useTranslation } from '@/contexts/LanguageContext';
import { Type, Eye, HelpCircle, Check, User, Globe, KeyRound, Sun, BellRing, AlertTriangle, PhoneCall, Sparkles, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { isElderRole } from '@/lib/rbac';

export default function SettingsPage() {
  const router = useRouter();
  const { fontScale, setFontScale, highContrast, toggleHighContrast } = useAppearance();
  const { t } = useTranslation();

  const [simulating, setSimulating] = useState(false);
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  const scaleOptions: { scale: FontScale; label: string; desc: string }[] = [
    { scale: 'normal', label: t('size_normal'), desc: t('size_normal_desc') },
    { scale: 'large',  label: t('size_large'),  desc: t('size_large_desc') },
    { scale: 'xl',     label: t('size_xl'),     desc: t('size_xl_desc') },
  ];

  function handleTestCheckIn() {
    const stored = sessionStorage.getItem('activeProfile');
    const profile = stored ? JSON.parse(stored) : null;
    if (profile && !isElderRole(profile.role)) {
      setSimFeedback('Check-in is designed for elder family members (Grandparent / Parent). Switch to an elder profile (e.g. Dadu) on Home to test morning check-in.');
      return;
    }
    sessionStorage.setItem('saathi_test_checkin', 'true');
    router.push('/talk');
  }

  async function handleSimulate(type: 'missed_checkin' | 'medicine_not_confirmed' | 'sos_pressed') {
    setSimulating(true);
    setSimFeedback(null);
    try {
      const stored = sessionStorage.getItem('activeProfile');
      const profile = stored ? JSON.parse(stored) : null;

      const res = await fetch('/api/alerts/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          profileId: profile?.id,
          familyId: profile?.family_id,
        }),
      });

      if (res.ok) {
        setSimFeedback(t('simulate_success'));
      } else {
        const errData = await res.json().catch(() => null);
        setSimFeedback(errData?.error || 'Simulation failed.');
      }
    } catch {
      setSimFeedback('Network error during simulation.');
    } finally {
      setSimulating(false);
    }
  }

  return (
    <AppShell onBack={() => router.push('/talk')} title={t('settings_title')} accent="accent-powder">
      <div className="space-y-4 pb-12">
        {/* ── FEATURE 1: Test Check-in Now (Demo Trigger) ── */}
        <div className="s-card p-5 border-2 border-amber-200/80 bg-gradient-to-b from-[#FFFDF8] to-[#FFF8EC] shadow-[0_4px_18px_rgba(245,158,11,0.08)]">
          <div className="flex items-center gap-2.5 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <Sun size={18} />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#2B2A33]">
                {t('morning_checkin_title')}
              </h2>
              <p className="text-xs text-[#6B6880]">
                {t('test_checkin_desc')}
              </p>
            </div>
          </div>

          <div className="pt-2">
            <button
              onClick={handleTestCheckIn}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#FDE68A] to-[#FDBA74] hover:brightness-105 text-[#78350F] font-display font-bold text-base flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all min-h-[50px]"
            >
              <Sun size={18} />
              <span>{t('test_checkin_btn')}</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* ── FEATURE 2: Caregiver Escalation Simulator Panel ── */}
        <div className="s-card p-5 border-2 border-orange-200/80 bg-gradient-to-b from-[#FFFDF9] to-[#FFF5ED] shadow-[0_4px_18px_rgba(234,138,58,0.08)]">
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-8 h-8 rounded-full bg-[#FFEDD5] text-[#EA8A3A] flex items-center justify-center">
              <BellRing size={18} />
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#2B2A33]">
                {t('simulate_panel_title')}
              </h2>
              <p className="text-xs text-[#6B6880]">
                {t('simulate_panel_desc')}
              </p>
            </div>
          </div>

          {/* Feedback banner */}
          {simFeedback && (
            <div className="my-2.5 p-3 rounded-2xl bg-[#DCFCE7] text-[#166534] text-xs font-bold flex items-center justify-between gap-2 shadow-xs">
              <span className="flex items-center gap-1.5">
                <Check size={16} />
                <span>{simFeedback}</span>
              </span>
              <button
                onClick={() => router.push('/family')}
                className="underline text-[#15803D] hover:text-[#166534] flex-shrink-0"
              >
                View →
              </button>
            </div>
          )}

          {/* 3 Simulation Trigger Buttons */}
          <div className="space-y-2 pt-2">
            {/* 1. Elder Missed Check-in (Tier 2 Nudge) */}
            <button
              onClick={() => handleSimulate('missed_checkin')}
              disabled={simulating}
              className="w-full p-3 rounded-2xl bg-white hover:bg-amber-50/80 border border-amber-200 text-[#92400E] font-display font-bold text-sm flex items-center justify-between shadow-xs active:scale-[0.98] transition-all min-h-[48px]"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle size={17} className="text-[#D97706]" />
                <span className="text-left">{t('simulate_missed_btn')}</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E]">
                Tier 2 Nudge
              </span>
            </button>

            {/* 2. Medicine Not Confirmed (Tier 2 Nudge) */}
            <button
              onClick={() => handleSimulate('medicine_not_confirmed')}
              disabled={simulating}
              className="w-full p-3 rounded-2xl bg-white hover:bg-amber-50/80 border border-amber-200 text-[#92400E] font-display font-bold text-sm flex items-center justify-between shadow-xs active:scale-[0.98] transition-all min-h-[48px]"
            >
              <div className="flex items-center gap-2">
                <AlertTriangle size={17} className="text-[#D97706]" />
                <span className="text-left">{t('simulate_medicine_btn')}</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#92400E]">
                Tier 2 Nudge
              </span>
            </button>

            {/* 3. SOS Pressed (Tier 3 Emergency) */}
            <button
              onClick={() => handleSimulate('sos_pressed')}
              disabled={simulating}
              className="w-full p-3 rounded-2xl bg-white hover:bg-red-50/80 border border-red-200 text-[#DC2626] font-display font-bold text-sm flex items-center justify-between shadow-xs active:scale-[0.98] transition-all min-h-[48px]"
            >
              <div className="flex items-center gap-2">
                <PhoneCall size={17} className="text-[#DC2626]" />
                <span className="text-left">{t('simulate_sos_btn')}</span>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-red-100 text-[#991B1B]">
                Tier 3 Call
              </span>
            </button>
          </div>
        </div>

        {/* Text Size Scale Selector */}
        <div className="s-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
              <Type size={18} />
            </div>
            <h2 className="font-display font-bold text-lg text-[#2B2A33]">
              {t('text_size_title')}
            </h2>
          </div>
          <p className="text-xs text-[#6B6880] mb-4">
            {t('settings_text_size_desc')}
          </p>

          <div className="space-y-2">
            {scaleOptions.map(opt => (
              <button
                key={opt.scale}
                onClick={() => setFontScale(opt.scale)}
                className={`
                  w-full p-3.5 rounded-2xl flex items-center justify-between text-left transition-all min-h-[56px]
                  ${fontScale === opt.scale
                    ? 'bg-[#E0F2FE] text-[#0369A1] shadow-sm font-bold ring-2 ring-[#38BDF8]'
                    : 'bg-white/80 hover:bg-white text-[#2B2A33]'
                  }
                `}
              >
                <div>
                  <p className="text-base font-bold leading-tight">{opt.label}</p>
                  <p className="text-xs text-[#6B6880] mt-0.5">{opt.desc}</p>
                </div>
                {fontScale === opt.scale && (
                  <span className="w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center">
                    <Check size={14} strokeWidth={3} />
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* High Contrast Mode Toggle */}
        <div className="s-card p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F3E8FF] text-[#7C3AED] flex items-center justify-center">
                <Eye size={18} />
              </div>
              <div>
                <h3 className="font-display font-bold text-base text-[#2B2A33]">
                  {t('contrast_title')}
                </h3>
                <p className="text-xs text-[#6B6880]">
                  {t('settings_contrast_desc')}
                </p>
              </div>
            </div>

            <button
              onClick={toggleHighContrast}
              role="switch"
              aria-checked={highContrast}
              className={`
                w-12 h-7 rounded-full transition-colors relative flex items-center p-1
                ${highContrast ? 'bg-[#7C3AED]' : 'bg-gray-200'}
              `}
            >
              <span
                className={`
                  w-5 h-5 rounded-full bg-white shadow-md transform transition-transform
                  ${highContrast ? 'translate-x-5' : 'translate-x-0'}
                `}
              />
            </button>
          </div>
        </div>

        {/* Warnings & Advisories in Settings */}
        <div className="bg-[#FFFBEB] rounded-3xl p-4 shadow-[0_4px_16px_rgba(245,158,11,0.06)] space-y-1">
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center flex-shrink-0 mt-0.5">
              <Globe size={15} />
            </div>
            <div>
              <h4 className="font-display font-bold text-xs text-[#92400E] leading-snug">
                {t('warning_autotranslate_title')}
              </h4>
              <p className="text-xs text-[#92400E]/80 mt-0.5 leading-relaxed">
                {t('warning_autotranslate_desc')}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-[#F0F9FF] rounded-3xl p-4 shadow-[0_4px_16px_rgba(2,132,199,0.05)] space-y-1">
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center flex-shrink-0 mt-0.5">
              <KeyRound size={15} />
            </div>
            <div>
              <h4 className="font-display font-bold text-xs text-[#0369A1] leading-snug">
                {t('warning_apikey_title')}
              </h4>
              <p className="text-xs text-[#0369A1]/80 mt-0.5 leading-relaxed">
                {t('warning_apikey_desc')}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Navigation to Profile & FAQ */}
        <div className="s-card p-2 space-y-1">
          <Link
            href="/profile"
            className="flex items-center justify-between p-3.5 rounded-xl hover:bg-black/[0.02] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <User size={18} className="text-[#6B6880]" />
              <span className="text-sm font-bold text-[#2B2A33]">{t('settings_profile_link')}</span>
            </div>
            <span className="text-xs text-[#6B6880]">→</span>
          </Link>

          <Link
            href="/faq"
            className="flex items-center justify-between p-3.5 rounded-xl hover:bg-black/[0.02] transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <HelpCircle size={18} className="text-[#6B6880]" />
              <span className="text-sm font-bold text-[#2B2A33]">{t('settings_faq_link')}</span>
            </div>
            <span className="text-xs text-[#6B6880]">→</span>
          </Link>
        </div>

        {/* About Saathi info */}
        <div className="s-card p-5 text-center">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FDE68A] to-[#FDBA74] text-white flex items-center justify-center mx-auto mb-2 shadow-sm font-display font-bold text-lg">
            S
          </div>
          <h4 className="font-display font-extrabold text-base text-[#2B2A33]">Saathi Voice Companion</h4>
          <p className="text-xs text-[#6B6880] mt-0.5">{t('about_version')}</p>
          <p className="text-xs text-[#6B6880] mt-2">
            {t('about_tech')}
          </p>
        </div>
      </div>
    </AppShell>
  );
}
