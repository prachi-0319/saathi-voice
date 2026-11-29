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

  const sizeClass = size === 'giant' ? 'w-48 h-48' : size === 'large' ? 'w-36 h-36' : 'w-24 h-24';
  const iconSize = size === 'giant' ? 'text-7xl' : size === 'large' ? 'text-5xl' : 'text-3xl';
  const svgSize = size === 'giant' ? 'w-24 h-24' : size === 'large' ? 'w-16 h-16' : 'w-10 h-10';

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        onClick={onToggle}
        disabled={isProcessing || isSpeaking}
        aria-label={isListening ? 'Stop listening' : 'Start listening'}
        className={`
          ${sizeClass} rounded-full flex items-center justify-center
          transition-all duration-200 shadow-2xl active:scale-95
          ${isListening
            ? 'bg-red-500 mic-listening'
            : isSpeaking || isProcessing
            ? 'bg-saathi-secondary opacity-80 cursor-wait'
            : 'bg-saathi-primary hover:bg-saathi-primaryLight'
          }
        `}
      >
        {isProcessing ? (
          <span className={`${iconSize}`}>⏳</span>
        ) : isSpeaking ? (
          <span className={`${iconSize}`}>🔊</span>
        ) : isListening ? (
          <span className={`${iconSize}`}>⏹</span>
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

      {/* Status text */}
      <div className="text-center min-h-[2.5rem]">
        {isListening && (
          <p className="text-red-500 text-2xl font-bold animate-pulse">
            🔴 बोलिए... (Listening)
          </p>
        )}
        {isProcessing && (
          <p className="text-saathi-secondary text-2xl font-medium">⏳ एक पल...</p>
        )}
        {isSpeaking && (
          <p className="text-saathi-secondary text-2xl font-medium">🔊 साथी बोल रहा है...</p>
        )}
      </div>

      {/* Wave animation when listening */}
      {isListening && (
        <div className="flex gap-1.5 items-center h-12">
          {[1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div
              key={i}
              className="wave-bar w-2 bg-saathi-primary rounded-full"
              style={{ animationDelay: `${(i - 1) * 0.1}s` }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
