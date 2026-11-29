'use client';
// src/components/voice/ResponseCard.tsx
// Conversational speech bubbles with soft tonal surfaces, gentle shadows, and no harsh borders

import React from 'react';
import { AlertCircle, Sparkles } from 'lucide-react';
import { useTranslation } from '@/contexts/LanguageContext';

interface ResponseCardProps {
  text: string;
  isError?: boolean;
  transcript?: string;
  noKey?: boolean;
}

export function ResponseCard({ text, isError, transcript, noKey }: ResponseCardProps) {
  const { t } = useTranslation();
  if (!text && !transcript) return null;

  return (
    <div className="w-full flex flex-col space-y-3 my-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
      {/* User Transcript Bubble */}
      {transcript && (
        <div className="self-end max-w-[88%] bg-[#C4B5FD]/25 text-[#2B2A33] px-4 py-3 rounded-3xl rounded-br-md shadow-[0_4px_16px_rgba(196,181,253,0.15)]">
          <p className="text-xs font-semibold text-[#6B6880] mb-0.5">
            {t('you_said')}
          </p>
          <p className="text-lg font-bold leading-snug">
            "{transcript}"
          </p>
        </div>
      )}

      {/* Saathi Voice Response Bubble */}
      {text && (
        <div
          className={`self-start max-w-[92%] p-5 rounded-[28px] rounded-bl-md shadow-[0_8px_30px_rgba(0,0,0,0.04)] transition-all ${
            isError
              ? 'bg-[#FEF2F2] text-[#991B1B]'
              : noKey
              ? 'bg-[#FFFBEB] text-[#92400E]'
              : 'bg-white/95 backdrop-blur-md text-[#2B2A33]'
          }`}
        >
          <div className="flex items-center gap-1.5 mb-2">
            {isError ? (
              <AlertCircle size={18} className="text-[#DC2626]" />
            ) : (
              <Sparkles size={18} className="text-[#7C3AED]" />
            )}
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6880]">
              {t('saathi_reply')}
            </span>
          </div>

          <p className={`text-xl font-bold leading-relaxed ${isError ? 'text-[#991B1B]' : 'text-[#2B2A33]'}`}>
            {text}
          </p>
        </div>
      )}
    </div>
  );
}
