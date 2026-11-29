'use client';
// src/components/voice/ResponseCard.tsx
// Shows spoken response and transcript as clean, conversational bubbles with high contrast

import React from 'react';
import { AlertCircle, Sparkles, MessageSquare } from 'lucide-react';

interface ResponseCardProps {
  text: string;
  isError?: boolean;
  transcript?: string;
  noKey?: boolean;
}

export function ResponseCard({ text, isError, transcript, noKey }: ResponseCardProps) {
  if (!text && !transcript) return null;

  return (
    <div className="w-full flex flex-col space-y-3 my-4 animate-in fade-in slide-in-from-bottom-2 duration-200">
      {/* User Transcript Bubble */}
      {transcript && (
        <div className="self-end max-w-[88%] bg-[#C4B5FD]/20 text-[#2B2A33] px-4 py-3 rounded-2xl rounded-br-sm shadow-sm">
          <p className="text-xs font-semibold text-[#6B6880] mb-0.5">
            आपने कहा / You said:
          </p>
          <p className="text-lg font-bold leading-snug">
            "{transcript}"
          </p>
        </div>
      )}

      {/* Saathi Voice Response Bubble */}
      {text && (
        <div
          className={`self-start max-w-[92%] p-4 rounded-3xl rounded-bl-sm shadow-[0_4px_16px_rgba(0,0,0,0.04)] transition-all ${
            isError
              ? 'bg-[#FFF1F2] text-[#991B1B] border border-red-200'
              : noKey
              ? 'bg-[#FFFBEB] text-[#92400E] border border-amber-200'
              : 'bg-white/90 backdrop-blur-sm text-[#2B2A33] border border-purple-100'
          }`}
        >
          <div className="flex items-center gap-1.5 mb-1.5">
            {isError ? (
              <AlertCircle size={18} className="text-[#DC2626]" />
            ) : (
              <Sparkles size={18} className="text-[#7C3AED]" />
            )}
            <span className="text-xs font-bold uppercase tracking-wider text-[#6B6880]">
              साथी / Saathi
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
