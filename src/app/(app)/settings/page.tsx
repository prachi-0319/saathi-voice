'use client';
// src/app/(app)/settings/page.tsx — Settings & Accessibility Controls
import { useRouter } from 'next/navigation';
import { AppShell } from '@/components/layout/AppShell';
import { useAppearance, FontScale, FONT_SCALE_LABELS } from '@/contexts/AppearanceContext';
import { Type, Eye, Languages, HelpCircle, Shield, Info, Check, User } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const router = useRouter();
  const { fontScale, setFontScale, highContrast, toggleHighContrast } = useAppearance();

  const scaleOptions: { scale: FontScale; label: string; desc: string }[] = [
    { scale: 'normal', label: 'Aa (Normal)', desc: '16px base • Elegant default' },
    { scale: 'large',  label: 'Aa+ (Large)', desc: '19px base • Easy reading' },
    { scale: 'xl',     label: 'Aa++ (Extra Large)', desc: '22px base • Maximum clarity for elders' },
  ];

  return (
    <AppShell onBack={() => router.push('/talk')} title="Settings" accent="accent-powder">
      <div className="space-y-4 pb-12">
        {/* Text Size Scale Selector */}
        <div className="s-card p-5">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-[#E0F2FE] text-[#0284C7] flex items-center justify-center">
              <Type size={18} />
            </div>
            <h2 className="font-display font-bold text-lg text-[#2B2A33]">
              अक्षरों का आकार (Text Size)
            </h2>
          </div>
          <p className="text-xs text-[#6B6880] mb-4">
            Select the text size that feels most comfortable for you or your parents:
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
                    : 'bg-white hover:bg-gray-50 text-[#2B2A33]'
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
                  High Contrast Mode
                </h3>
                <p className="text-xs text-[#6B6880]">
                  डार्क टेक्स्ट और स्पष्ट बॉर्डर्स (WCAG AAA)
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

        {/* Quick Navigation to Profile & FAQ */}
        <div className="s-card p-2 space-y-1">
          <Link
            href="/profile"
            className="flex items-center justify-between p-3.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <User size={18} className="text-[#6B6880]" />
              <span className="text-sm font-bold text-[#2B2A33]">प्रोफ़ाइल (My Profile)</span>
            </div>
            <span className="text-xs text-[#6B6880]">→</span>
          </Link>

          <Link
            href="/faq"
            className="flex items-center justify-between p-3.5 rounded-xl hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <HelpCircle size={18} className="text-[#6B6880]" />
              <span className="text-sm font-bold text-[#2B2A33]">मदद और सवाल (FAQ)</span>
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
          <p className="text-xs text-[#6B6880] mt-0.5">Version 2.0 • Made with care for Indian families</p>
          <p className="text-[11px] text-[#6B6880] mt-2">
            Sarvam AI + Gemini AI • Built for Hindi & English code-mixing
          </p>
        </div>
      </div>
    </AppShell>
  );
}
