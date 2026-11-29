'use client';
// src/components/voice/MicButton.tsx

import React from 'react';
import { VoiceState } from './useVoice';

interface MicButtonProps {
  state: VoiceState;
  onToggle: () => void;
  size?: 'normal' | 'large' | 'giant';
}

export function MicButton({ state, onToggle, size = 'giant' }: MicButtonProps) {
  const isListening = state === 'listening';
  const isProcessing = state === 'processing';
  const isSpeaking = state === 'speaking';

  // Responsive button sizes suited for 375px+ screens
  const sizeClass = size === 'giant' ? 'w-36 h-36 sm:w-44 sm:h-44' : size === 'large' ? 'w-28 h-28 sm:w-32 sm:h-32' : 'w-20 h-20';
  const svgSize = size === 'giant' ? 'w-16 h-16 sm:w-20 sm:h-20' : size === 'large' ? 'w-12 h-12' : 'w-8 h-8';
  const emojiSize = size === 'giant' ? 'text-5xl sm:text-6xl' : size === 'large' ? 'text-3xl' : 'text-2xl';

  return (
    <div className="flex flex-col items-center justify-center my-2">
      <div className="relative flex items-center justify-center">
        {/* Soft background pulse wave when listening */}
        {isListening && (
          <span className="absolute w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-red-400/20 animate-ping" />
        )}

        <button
          onClick={onToggle}
          disabled={isProcessing || isSpeaking}
          aria-label={isListening ? 'Stop listening' : 'Start listening'}
          className={`
            ${sizeClass} rounded-full flex items-center justify-center
            transition-all duration-200 active:scale-95 cursor-pointer
            ${isListening
              ? 'bg-gradient-to-tr from-[#E05353] to-[#F27878] mic-listening shadow-[0_10px_30px_rgba(224,83,83,0.4)]'
              : isSpeaking
              ? 'bg-gradient-to-tr from-[#3A9659] to-[#6BC08B] shadow-[0_10px_30px_rgba(58,150,89,0.3)]'
              : isProcessing
              ? 'bg-gradient-to-tr from-[#4D8AB5] to-[#7EAFCE] opacity-90 cursor-wait shadow-[0_10px_30px_rgba(77,138,181,0.3)]'
              : 'bg-gradient-to-tr from-[#F07A48] via-[#F38657] to-[#FFA47D] shadow-[0_12px_32px_rgba(240,122,72,0.32)] hover:shadow-[0_14px_36px_rgba(240,122,72,0.4)]'
            }
          `}
        >
          {isProcessing ? (
            <span className={emojiSize}>⏳</span>
          ) : isSpeaking ? (
            <span className={emojiSize}>🔊</span>
          ) : isListening ? (
            <div className="w-10 h-10 bg-white rounded-xl shadow-sm" />
          ) : (
            <svg
              className={svgSize}
              fill="white"
              viewBox="0 0 24 24"
            >
              <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3zm-1-9c0-.55.45-1 1-1s1 .45 1 1v6c0 .55-.45 1-1 1s-1-.45-1-1V5zm6 6c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
            </svg>
          )}
        </button>
      </div>

      {/* Spoken voice state subtitle */}
      <div className="text-center mt-3 min-h-[2rem]">
        {isListening && (
          <p className="text-red-600 text-xl font-bold flex items-center justify-center gap-2">
            <span className="w-3 h-3 rounded-full bg-red-600 animate-pulse" />
            बोलिए... (Listening)
          </p>
        )}
        {isProcessing && (
          <p className="text-saathi-secondary text-lg font-bold">
            ⏳ एक पल... (Thinking)
          </p>
        )}
        {isSpeaking && (
          <p className="text-saathi-success text-lg font-bold">
            🔊 साथी बोल रहा है... (Speaking)
          </p>
        )}
      </div>
    </div>
  );
}
