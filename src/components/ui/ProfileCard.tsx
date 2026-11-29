'use client';
// src/components/ui/ProfileCard.tsx

interface ProfileCardProps {
  name: string;
  role?: string;
  photoUrl?: string;
  onClick?: () => void;
  selected?: boolean;
}

const avatarColors = [
  'bg-amber-100 text-amber-800 border-2 border-amber-300',
  'bg-sky-100 text-sky-800 border-2 border-sky-300',
  'bg-emerald-100 text-emerald-800 border-2 border-emerald-300',
  'bg-purple-100 text-purple-800 border-2 border-purple-300',
  'bg-rose-100 text-rose-800 border-2 border-rose-300',
  'bg-indigo-100 text-indigo-800 border-2 border-indigo-300',
];

export function ProfileCard({ name, photoUrl, onClick, selected }: ProfileCardProps) {
  const colorIdx = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % avatarColors.length;
  const colorClass = avatarColors[colorIdx];
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <button
      onClick={onClick}
      className={`
        card flex flex-col items-center justify-center p-6 transition-all active:scale-95 w-full min-h-[200px]
        ${selected ? 'border-saathi-primary border-4 bg-saathi-warm shadow-lg' : 'hover:border-saathi-primaryLight shadow-sm'}
      `}
    >
      {/* Large circular avatar */}
      <div className={`w-28 h-28 rounded-full overflow-hidden flex items-center justify-center ${colorClass} text-5xl font-bold flex-shrink-0 shadow-inner mb-4`}>
        {photoUrl && !photoUrl.includes('.png') ? (
          <img src={photoUrl} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>

      {/* Name below it in a single line at 24px, no clipped text, no role subtitle */}
      <div className="w-full text-center px-1">
        <p className="text-[24px] font-bold text-saathi-text whitespace-nowrap overflow-visible leading-tight">
          {name}
        </p>
      </div>

      {selected && (
        <div className="mt-3 bg-saathi-primary text-white rounded-full px-4 py-1 text-[22px] font-medium">
          ✓ Selected
        </div>
      )}
    </button>
  );
}
