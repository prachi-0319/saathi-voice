'use client';
// src/app/(app)/faq/page.tsx — Frequently Asked Questions, Warnings & Guidance
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useTranslation } from '@/contexts/LanguageContext';
import {
  HelpCircle,
  ChevronDown,
  Mic,
  Pill,
  Users,
  AlertCircle,
  ShieldCheck,
  Globe,
  KeyRound,
  AlertTriangle,
} from 'lucide-react';

export default function FAQPage() {
  const router = useRouter();
  const { t } = useTranslation();

  const faqs = [
    {
      q: t('faq_autotranslate_q'),
      icon: Globe,
      a: t('faq_autotranslate_a'),
      badge: 'Important',
      badgeColor: 'bg-amber-100 text-amber-800',
    },
    {
      q: t('faq_apikey_q'),
      icon: KeyRound,
      a: t('faq_apikey_a'),
      badge: 'Voice Setup',
      badgeColor: 'bg-purple-100 text-purple-800',
    },
    {
      q: t('faq_voice_q'),
      icon: Mic,
      a: t('faq_voice_a'),
    },
    {
      q: t('faq_medicine_q'),
      icon: Pill,
      a: t('faq_medicine_a'),
    },
    {
      q: t('faq_sos_q'),
      icon: AlertCircle,
      a: t('faq_sos_a'),
    },
    {
      q: t('faq_family_q'),
      icon: Users,
      a: t('faq_family_a'),
    },
    {
      q: t('faq_keyless_q'),
      icon: ShieldCheck,
      a: t('faq_keyless_a'),
    },
  ];

  return (
    <AppShell onBack={() => router.push('/home')} title={t('nav_help') + ' & FAQ'} accent="accent-sage">
      <div className="space-y-4 pb-12">
        {/* Header Hero */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-5 text-center shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          <div className="w-12 h-12 rounded-full bg-[#F0FDF4] text-[#16A34A] flex items-center justify-center mx-auto mb-2 shadow-sm">
            <HelpCircle size={24} />
          </div>
          <h2 className="font-display font-black text-xl text-[#2B2A33]">
            {t('faq_title')}
          </h2>
          <p className="text-xs text-[#6B6880] mt-1 font-medium">
            {t('faq_subtitle')}
          </p>
        </div>

        {/* ── MANDATORY ADVISORY WARNING 1: Turn off Browser Auto-Translate ── */}
        <div className="bg-[#FFFBEB] rounded-3xl p-4.5 shadow-[0_4px_16px_rgba(245,158,11,0.06)] space-y-2">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FEF3C7] text-[#D97706] flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertTriangle size={18} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-[#92400E] leading-snug">
                ⚠️ {t('warning_autotranslate_title')}
              </h3>
              <p className="text-xs text-[#92400E]/80 mt-1 leading-relaxed">
                {t('warning_autotranslate_desc')}
              </p>
            </div>
          </div>
        </div>

        {/* ── MANDATORY ADVISORY WARNING 2: API Keys & Keyless Fallback ── */}
        <div className="bg-[#F0F9FF] rounded-3xl p-4.5 shadow-[0_4px_16px_rgba(2,132,199,0.05)] space-y-2">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center flex-shrink-0 mt-0.5">
              <KeyRound size={18} />
            </div>
            <div>
              <h3 className="font-display font-bold text-sm text-[#0369A1] leading-snug">
                💡 {t('warning_apikey_title')}
              </h3>
              <p className="text-xs text-[#0369A1]/80 mt-1 leading-relaxed">
                {t('warning_apikey_desc')}
              </p>
            </div>
          </div>
        </div>

        {/* FAQ Accordion List — Soft surfaces, no clunky borders */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-4 space-y-1 shadow-[0_4px_20px_rgba(0,0,0,0.03)]">
          {faqs.map((faq, i) => {
            const Icon = faq.icon;
            return (
              <details key={i} className="faq-item group">
                <summary className="flex items-center justify-between py-3 px-2 cursor-pointer select-none rounded-2xl hover:bg-black/[0.02] transition-colors">
                  <div className="flex items-center gap-2.5 text-left pr-2">
                    <div className="w-8 h-8 rounded-full bg-purple-50 text-[#7C3AED] flex items-center justify-center flex-shrink-0 shadow-xs">
                      <Icon size={16} />
                    </div>
                    <div className="min-w-0">
                      <span className="font-display font-bold text-sm text-[#2B2A33] block leading-snug">
                        {faq.q}
                      </span>
                      {faq.badge && (
                        <span className={`inline-block text-[10px] font-bold px-2 py-0.2 rounded-full mt-0.5 ${faq.badgeColor}`}>
                          {faq.badge}
                        </span>
                      )}
                    </div>
                  </div>
                  <ChevronDown size={18} className="faq-chevron text-[#6B6880] flex-shrink-0 ml-1" />
                </summary>
                <div className="faq-body px-3 pb-3 pt-1 text-xs text-[#6B6880] leading-relaxed">
                  {faq.a}
                </div>
              </details>
            );
          })}
        </div>

        {/* Contact Note */}
        <div className="bg-[#FAF5FF] rounded-2xl p-4 text-center shadow-[0_2px_12px_rgba(124,58,237,0.04)]">
          <p className="text-xs font-semibold text-[#6B21A8]">
            {t('faq_contact_note')}
          </p>
        </div>
      </div>
    </AppShell>
  );
}
