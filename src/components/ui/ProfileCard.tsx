'use client';
// src/components/ui/ProfileCard.tsx
// Redesigned: Large soft gradient avatar with initials, clean typography, no emojis, 8px grid

import React from 'react';
import { Check } from 'lucide-react';

interface ProfileCardProps {
  name: string;
  role?: string;
  photoUrl?: string;
  onClick?: () => void;
  selected?: boolean;
}

// Deterministic gentle pastel gradients for avatars
const AVATAR_GRADIENTS = [
  'from-[#FDBA74] to-[#F472B6]', // Peach to Pink
  'from-[#BAE6FD] to-[#A78BFA]', // Sky to Lavender
  'from-[#86EFAC] to-[#38BDF8]', // Sage to Sky
  'from-[#C4B5FD] to-[#F472B6]', // Lavender to Rose
  'from-[#FDE68A] to-[#FDBA74]', // Butter to Peach
  'from-[#FBCFE8] to-[#C4B5FD]', // Pink to Lavender
];

export function ProfileCard({ name, photoUrl, onClick, selected }: ProfileCardProps) {
  const charCode = (name.charCodeAt(0) || 65) + (name.charCodeAt(1) || 0);
  const grad = AVATAR_GRADIENTS[charCode % AVATAR_GRADIENTS.length];
  const initial = (name.trim().charAt(0) || 'S').toUpperCase();

  return (
    <button
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center p-5 rounded-[24px] transition-all duration-200 active:scale-[0.97]
        w-full min-h-[170px] text-center relative
        ${selected
          ? 'bg-purple-50/80 shadow-[0_8px_24px_rgba(196,181,253,0.3)] ring-2 ring-purple-300'
          : 'bg-white/80 backdrop-blur-sm shadow-[0_4px_20px_rgba(0,0,0,0.04)] hover:shadow-[0_8px_28px_rgba(0,0,0,0.07)] hover:bg-white'
        }
      `}
    >
      {/* Soft gradient circular avatar */}
      <div
        className={`w-20 h-20 rounded-full flex items-center justify-center bg-gradient-to-tr ${grad} text-white text-3xl font-bold flex-shrink-0 mb-3 shadow-[0_4px_16px_rgba(0,0,0,0.08)]`}
      >
        {photoUrl && !photoUrl.includes('.png') ? (
          <img src={photoUrl} alt={name} className="w-full h-full rounded-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>

      {/* Name below avatar in single line at 22-24px, no clipping */}
      <div className="w-full px-1">
        <p className="font-display font-extrabold text-[#2B2A33] text-[22px] truncate leading-tight tracking-tight">
          {name}
        </p>
      </div>

      {selected && (
        <span className="absolute top-3 right-3 w-6 h-6 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-sm">
          <Check size={14} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
