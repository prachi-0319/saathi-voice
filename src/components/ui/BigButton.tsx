'use client';
// src/components/ui/BigButton.tsx

interface BigButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success' | 'pastel-peach' | 'pastel-sky' | 'pastel-mint';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  icon?: string;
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
  icon,
  type = 'button',
  ariaLabel,
}: BigButtonProps) {
  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
    danger: 'btn-danger',
    success: 'bg-saathi-success text-white rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[56px] flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all shadow-gentle',
    'pastel-peach': 'btn-pastel-peach',
    'pastel-sky': 'btn-pastel-sky',
    'pastel-mint': 'bg-saathi-successSoft text-saathi-success border border-saathi-success/25 rounded-2xl px-5 py-3.5 text-lg font-bold min-h-[56px] flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all',
  }[variant];

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={`
        ${variantClass}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed active:scale-100' : ''}
        ${className}
      `}
    >
      {icon && <span className="text-2xl leading-none flex-shrink-0">{icon}</span>}
      <span className="leading-snug">{children}</span>
    </button>
  );
}
