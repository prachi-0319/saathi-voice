'use client';
// src/components/ui/BigButton.tsx
// Redesigned with pill shapes, tonal pastel fills, smooth active press, and Lucide icons

import React from 'react';
import { LucideIcon } from 'lucide-react';

interface BigButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'sage' | 'peach' | 'powder' | 'ghost';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  icon?: LucideIcon | React.ReactNode;
  type?: 'button' | 'submit' | 'reset';
  ariaLabel?: string;
}

export function BigButton({
  onClick,
  children,
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  className = '',
  icon: Icon,
  type = 'button',
  ariaLabel,
}: BigButtonProps) {
  const variantClass = {
    primary:   'btn-primary',
    secondary: 'btn-ghost',
    outline:   'btn-outline',
    danger:    'btn-coral',
    success:   'btn-sage',
    sage:      'btn-sage',
    peach:     'btn-pastel-peach',
    powder:    'btn-pastel-sky',
    ghost:     'btn-ghost',
  }[variant] || 'btn-primary';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`
        btn
        ${variantClass}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed active:scale-100' : ''}
        ${className}
      `}
    >
      {Icon && (
        <span className="flex-shrink-0 flex items-center justify-center">
          {React.isValidElement(Icon)
            ? Icon
            : React.createElement(Icon as any, { size: 20, strokeWidth: 2 })}
        </span>
      )}
      <span className="leading-snug">{children}</span>
    </button>
  );
}
