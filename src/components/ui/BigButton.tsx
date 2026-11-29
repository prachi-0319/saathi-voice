'use client';
// src/components/ui/BigButton.tsx

interface BigButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'success';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
  icon?: string;
  href?: string;
}

export function BigButton({
  onClick,
  children,
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  className = '',
  icon,
}: BigButtonProps) {
  const variantClass = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
    danger: 'btn-danger',
    success: 'bg-saathi-success text-white rounded-2xl px-6 py-4 text-xl font-semibold min-h-[64px] flex items-center justify-center gap-3 active:scale-95 transition-all shadow-md',
  }[variant];

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${variantClass} ${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {icon && <span className="text-2xl">{icon}</span>}
      {children}
    </button>
  );
}
