'use client';
// src/components/ui/ProfileCard.tsx

interface ProfileCardProps {
  name: string;
  role?: string;
  photoUrl?: string;
  onClick?: () => void;
  selected?: boolean;
}

const pastelAvatarStyles = [
  { bg: 'bg-[#FFE8DC]', text: 'text-[#D45E28]', ring: 'ring-4 ring-[#FFE8DC]/60' }, // Peach
  { bg: 'bg-[#E3F2FD]', text: 'text-[#2074B4]', ring: 'ring-4 ring-[#E3F2FD]/60' }, // Sky
  { bg: 'bg-[#E8F5E9]', text: 'text-[#2E7D32]', ring: 'ring-4 ring-[#E8F5E9]/60' }, // Mint
  { bg: 'bg-[#F3E5F5]', text: 'text-[#7B1FA2]', ring: 'ring-4 ring-[#F3E5F5]/60' }, // Lavender
  { bg: 'bg-[#FFF3E0]', text: 'text-[#E65100]', ring: 'ring-4 ring-[#FFF3E0]/60' }, // Amber
  { bg: 'bg-[#FCE4EC]', text: 'text-[#C2185B]', ring: 'ring-4 ring-[#FCE4EC]/60' }, // Rose
];

export function ProfileCard({ name, photoUrl, onClick, selected }: ProfileCardProps) {
  const colorIdx = (name.charCodeAt(0) + (name.charCodeAt(1) || 0)) % pastelAvatarStyles.length;
  const style = pastelAvatarStyles[colorIdx];
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <button
      onClick={onClick}
      className={`
        flex flex-col items-center justify-center p-4 rounded-3xl transition-all duration-150 active:scale-[0.97]
        w-full min-h-[160px] text-center
        ${selected
          ? 'bg-saathi-primarySoft shadow-gentle border border-saathi-primary/40'
          : 'bg-white shadow-gentle-card border border-saathi-border/60 hover:shadow-gentle'
        }
      `}
    >
      {/* Soft rounded pastel avatar */}
      <div
        className={`w-20 h-20 rounded-full flex items-center justify-center ${style.bg} ${style.text} ${style.ring} text-3xl font-extrabold flex-shrink-0 mb-3 shadow-inner`}
      >
        {photoUrl && !photoUrl.includes('.png') ? (
          <img src={photoUrl} alt={name} className="w-full h-full rounded-full object-cover" />
        ) : (
          <span>{initial}</span>
        )}
      </div>

      {/* Name below it in a single line at 22px-24px, no clipped text */}
      <div className="w-full px-1">
        <p className="text-[22px] font-bold text-saathi-text truncate leading-tight">
          {name}
        </p>
      </div>

      {selected && (
        <span className="mt-2 text-xs font-bold text-saathi-primary bg-white/90 px-2.5 py-0.5 rounded-full shadow-sm">
          चुना हुआ ✓
        </span>
      )}
    </button>
  );
}
