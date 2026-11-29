'use client';
// src/components/ui/ProfileCard.tsx
// Pure circular avatar buttons without enclosing card boxes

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
  'from-[#BAE6FD] to-[#818CF8]', // Sky to Lavender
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
      className="flex flex-col items-center justify-center p-2 transition-all duration-200 active:scale-[0.95] w-full text-center relative group focus:outline-none"
    >
      {/* Soft gradient circular avatar */}
      <div
        className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center bg-gradient-to-tr ${grad} text-white text-4xl font-extrabold flex-shrink-0 mb-2.5 shadow-[0_8px_24px_rgba(0,0,0,0.08)] group-hover:scale-105 group-hover:shadow-[0_12px_30px_rgba(0,0,0,0.12)] transition-all`}
      >
        {photoUrl && !photoUrl.includes('.png') ? (
          <img src={photoUrl} alt={name} className="w-full h-full rounded-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>

      {/* Name below avatar in single line at 24px, no clipping */}
      <div className="w-full px-1">
        <p className="font-display font-extrabold text-[#2B2A33] text-[24px] truncate leading-tight tracking-tight group-hover:text-[#7C3AED] transition-colors">
          {name}
        </p>
      </div>

      {selected && (
        <span className="absolute top-1 right-6 w-7 h-7 rounded-full bg-purple-600 text-white flex items-center justify-center shadow-md">
          <Check size={16} strokeWidth={3} />
        </span>
      )}
    </button>
  );
}
