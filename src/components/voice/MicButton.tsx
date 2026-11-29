'use client';
// src/components/voice/MicButton.tsx
// Redesigned mic orb with breathing animation, wave rings, and clear state feedback.

import { Mic, MicOff, Loader2, Volume2 } from 'lucide-react';
import type { VoiceState } from './useVoice';
import { useTranslation } from '@/contexts/LanguageContext';

interface MicButtonProps {
  state: VoiceState;
  onToggle: () => void;
  size?: 'normal' | 'giant';
  disabled?: boolean;
}

const ORB_SIZE = {
  normal: { orb: 80,  ring: 110, icon: 28 },
  giant:  { orb: 140, ring: 200, icon: 44 },
};

const STATE_COLORS = {
  idle:       { from: '#B49BF8', to: '#8B5CF6', glow: 'rgba(139,92,246,0.35)' },
  listening:  { from: '#F472B6', to: '#C084FC', glow: 'rgba(192,132,252,0.55)' },
  processing: { from: '#60A5FA', to: '#3B82F6', glow: 'rgba(59,130,246,0.4)'  },
  speaking:   { from: '#4ADE80', to: '#22C55E', glow: 'rgba(34,197,94,0.4)'   },
};


export function MicButton({ state, onToggle, size = 'giant', disabled }: MicButtonProps) {
  const { t } = useTranslation();
  const dim = ORB_SIZE[size];
  const colors = STATE_COLORS[state];
  const isActive = state !== 'idle';

  const stateLabels = {
    idle:       t('mic_idle'),
    listening:  t('mic_listening'),
    processing: t('mic_thinking'),
    speaking:   t('mic_speaking'),
  };

  return (
    <div className="orb-wrap" style={{ width: dim.ring, height: dim.ring }}>
      {/* Wave rings — only when listening */}
      {state === 'listening' && (
        <>
          <span
            className="orb-ring"
            style={{
              width:  dim.ring,
              height: dim.ring,
              background: `radial-gradient(circle, rgba(192,132,252,0.18) 0%, transparent 70%)`,
            }}
          />
          <span
            className="orb-ring orb-ring-2"
            style={{
              width:  dim.ring * 0.8,
              height: dim.ring * 0.8,
              background: `radial-gradient(circle, rgba(192,132,252,0.22) 0%, transparent 70%)`,
            }}
          />
          <span
            className="orb-ring orb-ring-3"
            style={{
              width:  dim.ring * 0.6,
              height: dim.ring * 0.6,
              background: `radial-gradient(circle, rgba(192,132,252,0.28) 0%, transparent 70%)`,
            }}
          />
        </>
      )}

      {/* The orb itself */}
      <button
        onClick={onToggle}
        disabled={disabled}
        aria-label={state === 'idle' ? 'Start listening' : 'Stop'}
        aria-live="polite"
        className="orb"
        style={{
          width:  dim.orb,
          height: dim.orb,
          background: `linear-gradient(135deg, ${colors.from} 0%, ${colors.to} 100%)`,
          boxShadow: `0 ${size === 'giant' ? 24 : 12}px ${size === 'giant' ? 60 : 32}px ${colors.glow}, 0 4px 16px rgba(0,0,0,0.08)`,
          animation: state === 'idle'
            ? 'orb-breathe 3s ease-in-out infinite'
            : state === 'listening'
            ? 'orb-listen 1.2s ease-in-out infinite'
            : 'none',
        }}
      >
        {state === 'idle' && (
          <Mic size={dim.icon} color="white" strokeWidth={2} />
        )}
        {state === 'listening' && (
          <MicOff size={dim.icon} color="white" strokeWidth={2} />
        )}
        {state === 'processing' && (
          <Loader2 size={dim.icon} color="white" strokeWidth={2} className="animate-spin" />
        )}
        {state === 'speaking' && (
          <Volume2 size={dim.icon} color="white" strokeWidth={2} />
        )}
      </button>

      {/* State label below (giant only) */}
      {size === 'giant' && (
        <p
          className="absolute -bottom-8 left-0 right-0 text-center font-semibold"
          style={{ fontSize: 'var(--t-sm)', color: 'var(--c-muted)', lineHeight: 1.3 }}
        >
          {stateLabels[state]}
        </p>
      )}
    </div>
  );
}
